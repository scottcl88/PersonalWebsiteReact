'use strict';

// Server-side proxy between the public Schedule page and the TidyCal API.
//
// The TidyCal personal access token can create bookings and read every booking
// on the account, so it must never reach the browser. This proxy keeps it on the
// server and exposes only what the booking page needs:
//
//   GET  /booking-types                       public, enabled booking types
//   GET  /booking-types/:id/timeslots         open times (starts_at, ends_at in UTC)
//   GET  /booking-types/:id/questions         the booking form's questions
//   POST /booking-types/:id/bookings          book a time
//
// It only serves booking types that are public, enabled and free, and it only
// forwards the fields a visitor may set.

const TIDYCAL_API = 'https://tidycal.com/api';
const DEFAULT_ORIGINS = ['https://www.scottcl.com', 'https://scottcl.com'];
const MAX_RANGE_DAYS = 45;
const TYPES_TTL_MS = 5 * 60 * 1000;
const SLOTS_TTL_MS = 60 * 1000;
const DAY_MS = 86400000;
const DEFAULT_HORIZON_DAYS = 180;
const MAX_CACHE_ENTRIES = 200;
// Upstream timeslot lookups allowed per minute per instance (TidyCal allows 60/min per account).
const SLOT_LOOKUPS_PER_MINUTE = 30;
// ...and per client, so one caller can't use up the shared budget.
const CLIENT_LOOKUPS_PER_MINUTE = 8;
const MAX_TRACKED_CLIENTS = 1000;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?[0-9 ().\-]{7,30}$/;

// \bmeet\b is Google Meet, not the "meet" in "Phone meeting".
const VIDEO_RE = /video|zoom|\bmeet\b|online|google|teams/i;

// How the guest wants to meet. The page offers exactly these.
const MEETING_METHODS = {
  video: { label: 'Video meeting', needsPhone: false, option: VIDEO_RE },
  // `caller` spots an option that names who calls, so the two are never mixed up.
  scott_calls: {
    label: 'Phone call: Scott will call me', needsPhone: true, option: /phone|call/i,
    caller: /scott (will )?calls?\b(?! scott)|host (will )?calls?|calls? me\b|(we|i)('ll| will) call you/i,
  },
  guest_calls: {
    label: 'Phone call: I will call Scott', needsPhone: true, option: /phone|call/i,
    caller: /calls? scott|(guest|attendee|you)( will)? calls?|calls? (the )?host|(i|i'll|i will) call\b(?! you)/i,
  },
};
// Which methods each kind of meeting type allows.
const KIND_METHODS = {
  video: ['video'],
  phone: ['scott_calls', 'guest_calls'],
};

// Whether a TidyCal booking type is a phone call or a video meeting. TidyCal's
// API doesn't document the location, so use one if the response carries it and
// otherwise go by how the type is named. null means it can't tell.
function meetingKind(t) {
  const loc = [t.location, t.location_type, ...(Array.isArray(t.locations) ? t.locations : [])]
    .map((l) => (l && typeof l === 'object' ? [l.type, l.kind, l.name, l.label].join(' ') : String(l || '')))
    .join(' ');
  // A recognised location wins over how the type is named.
  return kindFromText(loc) || kindFromText([t.title, t.url_slug].join(' '));
}

function kindFromText(text) {
  const video = VIDEO_RE.test(text);
  const phone = /phone|\bcall\b/i.test(text.replace(/video call/gi, 'video'));
  if (video && !phone) return 'video';
  if (phone && !video) return 'phone';
  return null;
}

const hasMethod = (m) => typeof m === 'string' && Object.prototype.hasOwnProperty.call(MEETING_METHODS, m);

function createHandler(options = {}) {
  const env = options.env || process.env;
  const fetchImpl = options.fetch || globalThis.fetch;
  const now = options.now || (() => Date.now());
  const token = env.TIDYCAL_TOKEN;
  const allowedOrigins = (env.ALLOWED_ORIGINS || DEFAULT_ORIGINS.join(','))
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);
  const recaptchaSecret = env.RECAPTCHA_SECRET;
  // Bookings fail closed without a reCAPTCHA secret unless this is explicitly set (local dev only).
  const recaptchaDisabled = env.RECAPTCHA_DISABLED === 'true';
  const recaptchaMinScore = Number(env.RECAPTCHA_MIN_SCORE || 0.5);
  // Proxies of our own (e.g. a load balancer) between Google's front end and this function.
  const trustedProxyHops = Math.max(0, Number(env.TRUSTED_PROXY_HOPS || 0) | 0);

  // key -> { promise, expires }. The pending promise is stored right away so concurrent
  // misses share one upstream call; invalidation removes the entry, so a load that was
  // already in flight can't put stale data back.
  const cache = new Map();
  let slotLookups = [];
  const clientLookups = new Map();

  function cached(key, ttl, load) {
    const t = now();
    const hit = cache.get(key);
    if (hit && hit.expires > t) return hit.promise;
    if (cache.size >= MAX_CACHE_ENTRIES) {
      for (const [k, v] of cache) if (v.expires <= t) cache.delete(k);
      // Still full: drop the oldest entries (Map keeps insertion order).
      for (const k of cache.keys()) {
        if (cache.size < MAX_CACHE_ENTRIES) break;
        cache.delete(k);
      }
    }
    const entry = { promise: null, expires: t + ttl };
    entry.promise = Promise.resolve().then(load);
    entry.promise.catch(() => {
      if (cache.get(key) === entry) cache.delete(key);
    });
    cache.set(key, entry);
    return entry.promise;
  }

  // All meeting types share one calendar, so a booking of any type can close slots
  // in every other type: clear them all.
  function invalidateSlots() {
    for (const key of Array.from(cache.keys())) if (key.startsWith('slots:')) cache.delete(key);
  }

  function takeSlotLookup(ip) {
    const t = now();
    const client = ip || 'unknown';
    const mine = (clientLookups.get(client) || []).filter((x) => x > t - 60000);
    if (mine.length >= CLIENT_LOOKUPS_PER_MINUTE) return false;
    slotLookups = slotLookups.filter((x) => x > t - 60000);
    if (slotLookups.length >= SLOT_LOOKUPS_PER_MINUTE) return false;
    slotLookups.push(t);
    mine.push(t);
    clientLookups.delete(client);
    clientLookups.set(client, mine);
    // Forget the least recently seen clients (Map keeps insertion order).
    while (clientLookups.size > MAX_TRACKED_CLIENTS) clientLookups.delete(clientLookups.keys().next().value);
    return true;
  }

  async function tidycal(path, init = {}) {
    const res = await fetchImpl(TIDYCAL_API + path, {
      ...init,
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + token,
        ...(init.headers || {}),
      },
    });
    let body = null;
    try {
      body = await res.json();
    } catch (e) {
      body = null;
    }
    return { status: res.status, ok: res.ok, body };
  }

  async function loadBookingTypes() {
    return cached('types', TYPES_TTL_MS, async () => {
      const all = [];
      for (let page = 1; page <= 10; page++) {
        const r = await tidycal('/booking-types?page=' + page);
        if (!r.ok) throw upstreamError(r);
        all.push(...((r.body && r.body.data) || []));
        if (!r.body || !r.body.next_page_url) break;
      }
      return all
        .filter((t) => !t.private && !t.disabled_at && !(Number(t.price) > 0))
        .map((t) => ({
          id: t.id,
          title: t.title,
          description: htmlToText(t.description || ''),
          duration_minutes: t.duration_minutes,
          url_slug: t.url_slug,
          latest_availability_days: t.latest_availability_days ?? null,
          // Unknown stays null so the page assumes approval; only an explicit false means instant.
          approval_required: typeof t.approval_required === 'boolean' ? t.approval_required : null,
          kind: meetingKind(t),
        }))
        .sort((a, b) => (a.duration_minutes || 0) - (b.duration_minutes || 0) || String(a.title).localeCompare(String(b.title)));
    });
  }

  async function findType(id) {
    const types = await loadBookingTypes();
    return types.find((t) => String(t.id) === String(id)) || null;
  }

  async function loadQuestions(id) {
    return cached('questions:' + id, TYPES_TTL_MS, async () => {
      const r = await tidycal('/booking-types/' + id + '/questions');
      if (!r.ok) throw upstreamError(r);
      return ((r.body && r.body.data) || [])
        .slice()
        .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))
        .map((q) => ({
          id: q.id,
          question: q.question,
          question_type: q.question_type,
          required: !!q.required,
          question_answers: Array.isArray(q.question_answers) ? q.question_answers : [],
        }));
    });
  }

  async function getTimeslots(type, query, ip) {
    const id = type.id;
    const start = parseDate(query.starts_at);
    const end = parseDate(query.ends_at);
    if (!start || !end || end <= start) {
      return [400, { message: 'starts_at and ends_at must be valid times, with ends_at after starts_at.' }];
    }
    const t = now();
    const from = new Date(Math.max(start.getTime(), t));
    if (end - from > MAX_RANGE_DAYS * DAY_MS) {
      return [400, { message: 'The range can be at most ' + MAX_RANGE_DAYS + ' days.' }];
    }
    // Only look as far ahead as the booking type can be booked.
    const horizonDays = Number(type.latest_availability_days) > 0
      ? Number(type.latest_availability_days) + 1
      : DEFAULT_HORIZON_DAYS;
    const until = new Date(Math.min(end.getTime(), t + horizonDays * DAY_MS));
    if (until <= from) return [200, { data: [] }];
    // Widen the range to whole UTC days so visitors share cache keys and
    // arbitrary ranges can't mint many distinct upstream requests.
    const fromIso = new Date(Math.floor(from.getTime() / DAY_MS) * DAY_MS).toISOString();
    const toIso = new Date(Math.ceil(until.getTime() / DAY_MS) * DAY_MS).toISOString();
    const key = 'slots:' + id + ':' + fromIso + ':' + toIso;
    const hit = cache.get(key);
    if (!(hit && hit.expires > t) && !takeSlotLookup(ip)) {
      const err = new Error('Timeslot lookup budget exceeded');
      err.status = 429;
      throw err;
    }
    // Never ask TidyCal about the past; the cache key stays day-aligned.
    const upstreamFrom = new Date(Math.max(Date.parse(fromIso), Math.floor(t / 60000) * 60000)).toISOString();
    const slots = await cached(key, SLOTS_TTL_MS, async () => {
      const r = await tidycal(
        '/booking-types/' + id + '/timeslots?starts_at=' + encodeURIComponent(upstreamFrom) + '&ends_at=' + encodeURIComponent(toIso)
      );
      if (!r.ok) throw upstreamError(r);
      return ((r.body && r.body.data) || []).map((s) => ({
        starts_at: s.starts_at,
        ends_at: s.ends_at,
        available_bookings: s.available_bookings,
      }));
    });
    // The upstream range was widened, so trim back to what was asked for.
    const lo = from.getTime();
    const hi = until.getTime();
    // Read the clock again: slots may have started while we waited on TidyCal.
    const after = now();
    return [200, {
      data: slots.filter((s) => {
        const st = Date.parse(s.starts_at);
        return st > after && st >= lo && st < hi;
      }),
    }];
  }

  async function verifyRecaptcha(tokenValue, ip) {
    if (!recaptchaSecret) return recaptchaDisabled;
    if (!tokenValue || typeof tokenValue !== 'string') return false;
    const params = new URLSearchParams({ secret: recaptchaSecret, response: tokenValue });
    if (ip) params.set('remoteip', ip);
    const res = await fetchImpl('https://www.google.com/recaptcha/api/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params.toString(),
    });
    const body = await res.json().catch(() => ({}));
    return !!body.success && (body.score === undefined || body.score >= recaptchaMinScore)
      && (!body.action || body.action === 'schedule');
  }

  async function createBooking(type, body, ip) {
    if (!body || typeof body !== 'object') return [400, { message: 'Invalid request body.' }];
    const errors = {};
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const timezone = typeof body.timezone === 'string' ? body.timezone.trim() : '';
    const startsAt = parseDate(body.starts_at);

    if (!name || name.length > 191) errors.name = ['Please enter your name.'];
    if (!email || email.length > 191 || !EMAIL_RE.test(email)) errors.email = ['Please enter a valid email address.'];
    if (!timezone || !isValidTimeZone(timezone)) errors.timezone = ['Please choose a valid time zone.'];
    if (!startsAt || startsAt.getTime() <= now()) errors.starts_at = ['Please choose a time in the future.'];

    // A video type is always a video meeting; a phone type needs who calls whom.
    const allowed = KIND_METHODS[type.kind] || Object.keys(MEETING_METHODS);
    const method = type.kind === 'video'
      ? 'video'
      : hasMethod(body.meeting_method) && allowed.includes(body.meeting_method) ? body.meeting_method : '';
    // Only call options use a phone number; ignore one sent with a video booking.
    const phone = method && MEETING_METHODS[method].needsPhone && typeof body.phone === 'string' ? body.phone.trim() : '';
    const notes = typeof body.notes === 'string' ? body.notes.trim().slice(0, 2000) : '';
    if (!method) errors.meeting_method = ['Please choose how you would like to meet.'];
    if (method && MEETING_METHODS[method].needsPhone) {
      if (!phone) errors.phone = ['Please enter a phone number for the call.'];
      else if (!isValidPhone(phone)) errors.phone = ['Please enter a valid phone number.'];
    }

    const questions = await loadQuestions(type.id);
    const answers = method ? answerQuestions(questions, MEETING_METHODS[method], phone, notes) : [];

    if (Object.keys(errors).length) {
      return [422, { message: 'Please check the highlighted fields.', errors }];
    }
    if (!answers) {
      // Booking anyway would lose the call details, so send the guest to TidyCal.
      console.error('schedule-api: booking type ' + type.id + ' has questions the booking form cannot answer');
      return [503, { message: 'This meeting type can’t be booked here right now. Please book it on TidyCal instead.' }];
    }

    if (!(await verifyRecaptcha(body.recaptcha_token, ip))) {
      return [403, { message: 'We could not verify this request. Please try again.' }];
    }

    const payload = {
      starts_at: startsAt.toISOString().replace(/\.\d{3}Z$/, 'Z'),
      name,
      email,
      timezone,
    };
    if (answers.length) payload.booking_questions = answers;

    const r = await tidycal('/booking-types/' + type.id + '/bookings', {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    if (r.status === 409) {
      invalidateSlots();
      return [409, { message: 'That time was just taken. Please pick another time.' }];
    }
    if (r.status === 422) {
      const upstream = (r.body && r.body.errors) || {};
      if (upstream.starts_at) invalidateSlots();
      // Only pass on errors the guest can fix on the form; anything else (such
      // as a booking question) is a setup problem, so send them to TidyCal.
      const fixable = ['starts_at', 'name', 'email', 'timezone'];
      const keys = Object.keys(upstream);
      if (keys.length && keys.every((k) => fixable.includes(k))) {
        return [422, { message: (r.body && r.body.message) || 'Please check the highlighted fields.', errors: upstream }];
      }
      console.error('schedule-api: TidyCal rejected a booking for type ' + type.id + ': ' + keys.join(', '));
      return [503, { message: 'This meeting type can’t be booked here right now. Please book it on TidyCal instead.' }];
    }
    if (!r.ok) throw upstreamError(r);

    // Times changed: drop cached slots so the next visitor sees fresh ones.
    invalidateSlots();

    const booking = (r.body && r.body.data) || {};
    return [201, {
      data: {
        starts_at: booking.starts_at || payload.starts_at,
        ends_at: booking.ends_at || null,
        timezone: booking.timezone || timezone,
        meeting_url: booking.meeting_url || null,
        booking_type: { id: type.id, title: type.title, duration_minutes: type.duration_minutes },
      },
    }];
  }

  async function route(method, path, query, body, ip) {
    const parts = path.split('/').filter(Boolean);
    if (parts[0] !== 'booking-types') return [404, { message: 'Not found.' }];

    if (parts.length === 1 && method === 'GET') {
      return [200, { data: await loadBookingTypes() }];
    }

    if (!/^\d+$/.test(parts[1] || '')) return [404, { message: 'Not found.' }];
    const type = await findType(parts[1]);
    if (!type) return [404, { message: 'That meeting type is not available.' }];

    if (parts.length === 2 && method === 'GET') return [200, { data: type }];
    if (parts.length === 3 && parts[2] === 'timeslots' && method === 'GET') return getTimeslots(type, query, ip);
    if (parts.length === 3 && parts[2] === 'questions' && method === 'GET') {
      return [200, { data: await loadQuestions(type.id) }];
    }
    if (parts.length === 3 && parts[2] === 'bookings' && method === 'POST') return createBooking(type, body, ip);
    return [405, { message: 'Method not allowed.' }];
  }

  // Express-style (req, res) handler, as Google Cloud Functions and most Node hosts provide.
  return async function scheduleApi(req, res) {
    const origin = req.headers && req.headers.origin;
    if (origin && allowedOrigins.includes(origin)) {
      res.set('Access-Control-Allow-Origin', origin);
      res.set('Vary', 'Origin');
    }
    res.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.set('Access-Control-Allow-Headers', 'Content-Type');
    res.set('Access-Control-Max-Age', '3600');

    if (req.method === 'OPTIONS') {
      res.status(204).send('');
      return;
    }
    if (origin && !allowedOrigins.includes(origin)) {
      res.status(403).json({ message: 'Origin not allowed.' });
      return;
    }
    if (!token) {
      res.status(503).json({ message: 'Scheduling is not configured.' });
      return;
    }

    try {
      const path = (req.path || new URL(req.url, 'http://local').pathname || '/');
      // Google's front end appends the real client IP to X-Forwarded-For; entries before
      // it come from the caller and can be forged. Count back past any proxies we run.
      const xff = String((req.headers && req.headers['x-forwarded-for']) || '')
        .split(',')
        .map((x) => x.trim())
        .filter(Boolean);
      const ip = xff[xff.length - 1 - trustedProxyHops] || req.ip;
      const [status, payload] = await route(req.method, path, req.query || {}, req.body, ip);
      if (req.method === 'GET' && status === 200) {
        // Open times change as people book, so never let the browser reuse them.
        res.set('Cache-Control', /\/timeslots$/.test(path) ? 'no-store' : 'public, max-age=30');
      } else {
        res.set('Cache-Control', 'no-store');
      }
      res.status(status).json(payload);
    } catch (err) {
      const status = err && err.status === 429 ? 429 : 502;
      if (typeof console !== 'undefined') console.error('schedule-api error', err && err.message);
      res.status(status).json({
        message: status === 429
          ? 'The calendar is busy right now. Please try again in a minute.'
          : 'The calendar is unavailable right now. Please try again later.',
      });
    }
  };
}

// Fit the guest's answers into whatever questions the TidyCal booking type has:
// a phone question gets the number, a "how do you want to meet" question gets the
// method (or the matching option), and the first free-text question gets the notes
// plus anything that had nowhere else to go, so nothing the guest entered is lost.
function answerQuestions(questions, method, phone, notes) {
  const answers = new Map();
  let phonePlaced = !phone;
  let methodPlaced = false;
  let methodAsked = false;
  let detailsQ = null;
  for (const q of questions) {
    const text = String(q.question || '').toLowerCase();
    const options = Array.isArray(q.question_answers) ? q.question_answers : [];
    if (!phonePlaced && options.length === 0 && /phone|number|mobile|cell/.test(text)) {
      answers.set(q.id, phone);
      phonePlaced = true;
    } else if (!methodAsked && /how|method|prefer|call|video|meet|location|contact/.test(text)) {
      if (options.length) {
        // A call option must not be a video one ("Video call"), and an option
        // can't say who calls whom, so call methods also keep their full label
        // for the free-text answer below.
        const match = pickOption(options, method);
        if (match) {
          answers.set(q.id, String(match));
          methodPlaced = !method.needsPhone;
          methodAsked = true;
        }
      } else {
        answers.set(q.id, method.label);
        methodPlaced = true;
        methodAsked = true;
      }
    } else if (!detailsQ && options.length === 0) {
      detailsQ = q;
    }
  }
  const leftover = [];
  if (!methodPlaced) leftover.push('Meeting: ' + method.label);
  if (!phonePlaced) leftover.push('Phone: ' + phone);
  if (notes) leftover.push(leftover.length ? 'Notes: ' + notes : notes);
  if (leftover.length) {
    const target = detailsQ || questions.find((q) => !(q.question_answers || []).length);
    if (target) {
      const before = answers.get(target.id);
      answers.set(target.id, [before, ...leftover].filter(Boolean).join('\n').slice(0, 2000));
    } else if (method.needsPhone || notes) {
      // Nowhere to put who calls whom, the number or the guest's notes: the
      // caller must not book. (A video booking with no notes can go ahead; its
      // link comes from the TidyCal location.)
      return null;
    }
  }
  // TidyCal rejects a booking that leaves a required question blank, and the
  // guest has no field for it. A free-text one gets the meeting summary; a
  // required choice we can't match must not be guessed (it could contradict
  // the guest), so the caller sends the guest to TidyCal to answer it there.
  for (const q of questions) {
    if (!q.required || answers.has(q.id)) continue;
    const options = Array.isArray(q.question_answers) ? q.question_answers : [];
    if (options.length) {
      console.warn('schedule-api: required question ' + q.id + ' has no option matching the guest\'s choice');
      return null;
    } else {
      answers.set(q.id, 'Meeting: ' + method.label + (phone ? '\nPhone: ' + phone : ''));
    }
  }
  return Array.from(answers, ([id, answer]) => ({ booking_type_question_id: id, answer }));
}

// The option for a method: a call never picks a video option, and when options
// say who calls, only the one naming the chosen caller is used. Anything
// ambiguous returns undefined rather than a guess.
function pickOption(options, method) {
  const fits = options.map(String).filter((o) => method.option.test(o) && (!method.needsPhone || !VIDEO_RE.test(o)));
  if (!method.needsPhone) return fits[0];
  const others = Object.values(MEETING_METHODS).filter((m) => m !== method && m.caller);
  // An option that reads as either caller ("You call me") is skipped as ambiguous.
  const named = fits.filter((o) => method.caller.test(o) && !others.some((m) => m.caller.test(o)));
  if (named.length) return named[0];
  const generic = fits.filter((o) => !others.some((m) => m.caller.test(o)));
  return generic.length === 1 ? generic[0] : undefined;
}

function isValidPhone(value) {
  const digits = value.replace(/\D/g, '');
  return PHONE_RE.test(value) && digits.length >= 7 && digits.length <= 15;
}

function htmlToText(html) {
  return String(html)
    .replace(/<\s*br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li|h[1-6])>/gi, '\n')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function upstreamError(r) {
  const err = new Error('TidyCal responded ' + r.status);
  err.status = r.status;
  return err;
}

function parseDate(value) {
  if (typeof value !== 'string' || !value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

function isValidTimeZone(tz) {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: tz });
    return true;
  } catch (e) {
    return false;
  }
}

module.exports = { createHandler, answerQuestions, htmlToText, meetingKind, MEETING_METHODS };
