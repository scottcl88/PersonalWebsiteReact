// @vitest-environment node
import { describe, expect, test, vi } from 'vitest';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { createHandler } = require('./handler.js');

const NOW = Date.parse('2027-01-10T12:00:00Z');
const TYPES = [
  { id: 1, title: '30 Minute Meeting', duration_minutes: 30, url_slug: '30-minute-meeting', private: false, disabled_at: null, price: 0 },
  { id: 2, title: 'Secret', duration_minutes: 30, url_slug: 'secret', private: true, disabled_at: null, price: 0 },
  { id: 3, title: 'Paid', duration_minutes: 30, url_slug: 'paid', private: false, disabled_at: null, price: 50 },
];

function json(status, body) {
  return { status, ok: status >= 200 && status < 300, json: async () => body };
}

function setup(routes = {}, env = {}) {
  const calls = [];
  const fetch = vi.fn(async (url, init = {}) => {
    calls.push({ url, init });
    const path = url.replace('https://tidycal.com/api', '');
    for (const [prefix, fn] of Object.entries(routes)) {
      if (path.startsWith(prefix)) return fn(path, init);
    }
    if (path.startsWith('/booking-types?page=')) return json(200, { data: TYPES, next_page_url: null });
    if (/\/questions$/.test(path)) return json(200, { data: [] });
    if (url.startsWith('https://www.google.com/recaptcha/api/siteverify')) {
      const token = new URLSearchParams(init.body).get('response');
      return json(200, token === 'good' ? { success: true, score: 0.9, action: 'schedule' } : { success: false });
    }
    return json(404, {});
  });
  const handler = createHandler({ env: { TIDYCAL_TOKEN: 'tok', RECAPTCHA_DISABLED: 'true', ...env }, fetch, now: () => NOW });
  return { handler, fetch, calls };
}

async function call(handler, { method = 'GET', path, query = {}, body, origin = 'https://www.scottcl.com', ip = '203.0.113.1' }) {
  const headers = {};
  let status = 0;
  let payload;
  const res = {
    set: (k, v) => { headers[k] = v; },
    status(s) { status = s; return this; },
    json(p) { payload = p; },
    send(p) { payload = p; },
  };
  await handler({ method, path, query, body, headers: { origin, 'x-forwarded-for': ip } }, res);
  return { status, payload, headers };
}

describe('schedule-api', () => {
  test('lists only public, enabled, free booking types and never leaks the token', async () => {
    const { handler, calls } = setup();
    const r = await call(handler, { path: '/booking-types' });
    expect(r.status).toBe(200);
    expect(r.payload.data.map((t) => t.id)).toEqual([1]);
    expect(r.headers['Access-Control-Allow-Origin']).toBe('https://www.scottcl.com');
    expect(calls[0].init.headers.Authorization).toBe('Bearer tok');
    expect(JSON.stringify(r.payload)).not.toContain('tok');
  });

  test('rejects other origins', async () => {
    const { handler } = setup();
    const r = await call(handler, { path: '/booking-types', origin: 'https://evil.example' });
    expect(r.status).toBe(403);
  });

  test('hides private booking types', async () => {
    const { handler } = setup();
    const r = await call(handler, { path: '/booking-types/2/timeslots', query: { starts_at: '2027-01-11T00:00:00Z', ends_at: '2027-01-20T00:00:00Z' } });
    expect(r.status).toBe(404);
  });

  test('clamps timeslot ranges to the future', async () => {
    const { handler, calls } = setup({
      '/booking-types/1/timeslots': () => json(200, { data: [{ starts_at: '2027-01-11T15:00:00Z', ends_at: '2027-01-11T15:30:00Z', available_bookings: 1 }] }),
    });
    const r = await call(handler, { path: '/booking-types/1/timeslots', query: { starts_at: '2026-12-31T00:00:00Z', ends_at: '2027-02-02T00:00:00Z' } });
    expect(r.status).toBe(200);
    expect(r.payload.data).toHaveLength(1);
    const slotCall = calls.find((c) => c.url.includes('/timeslots'));
    expect(slotCall.url).toContain(encodeURIComponent('2027-01-10T12:00:00.000Z'));
    expect(slotCall.url).toContain(encodeURIComponent('2027-02-02T00:00:00.000Z'));
  });

  test('rounds ranges to whole hours so similar requests share one upstream call', async () => {
    const { handler, calls } = setup({
      '/booking-types/1/timeslots': () => json(200, { data: [{ starts_at: '2027-01-10T12:10:00Z', ends_at: '2027-01-10T12:40:00Z' }] }),
    });
    for (const end of ['2027-01-20T05:00:00.001Z', '2027-01-20T05:30:00Z', '2027-01-20T05:59:59Z']) {
      const r = await call(handler, { path: '/booking-types/1/timeslots', query: { starts_at: '2027-01-11T00:00:00Z', ends_at: end } });
      expect(r.status).toBe(200);
    }
    expect(calls.filter((c) => c.url.includes('/timeslots'))).toHaveLength(1);
  });

  test('trims the widened upstream range back to the requested window', async () => {
    const { handler } = setup({
      '/booking-types/1/timeslots': () => json(200, { data: [
        { starts_at: '2027-01-11T09:00:00Z', ends_at: '2027-01-11T09:30:00Z' },
        { starts_at: '2027-01-11T09:45:00Z', ends_at: '2027-01-11T10:15:00Z' },
        { starts_at: '2027-01-11T10:45:00Z', ends_at: '2027-01-11T11:15:00Z' },
      ] }),
    });
    const r = await call(handler, { path: '/booking-types/1/timeslots', query: { starts_at: '2027-01-11T09:30:00Z', ends_at: '2027-01-11T10:30:00Z' } });
    expect(r.payload.data.map((s) => s.starts_at)).toEqual(['2027-01-11T09:45:00Z']);
  });

  test('drops slots that have already started', async () => {
    const { handler } = setup({
      '/booking-types/1/timeslots': () => json(200, { data: [
        { starts_at: '2027-01-10T11:30:00Z', ends_at: '2027-01-10T12:00:00Z' },
        { starts_at: '2027-01-10T13:00:00Z', ends_at: '2027-01-10T13:30:00Z' },
      ] }),
    });
    const r = await call(handler, { path: '/booking-types/1/timeslots', query: { starts_at: '2027-01-10T00:00:00Z', ends_at: '2027-01-11T00:00:00Z' } });
    expect(r.payload.data.map((s) => s.starts_at)).toEqual(['2027-01-10T13:00:00Z']);
  });

  test('rejects ranges over 45 days', async () => {
    const { handler } = setup();
    const r = await call(handler, { path: '/booking-types/1/timeslots', query: { starts_at: '2027-01-11T00:00:00Z', ends_at: '2027-04-11T00:00:00Z' } });
    expect(r.status).toBe(400);
  });

  test('creates a booking with only the allowed fields', async () => {
    let sent;
    const { handler } = setup({
      '/booking-types/1/questions': () => json(200, { data: [{ id: 9, question: 'Topic?', question_type: 'text', required: true, question_answers: [], sort_order: 1 }] }),
      '/booking-types/1/bookings': (p, init) => {
        sent = JSON.parse(init.body);
        return json(201, { data: { id: 5, starts_at: '2027-01-11T15:00:00Z', ends_at: '2027-01-11T15:30:00Z', timezone: 'America/New_York', meeting_url: 'https://meet.example/x', contact: { email: 'a@b.co' } } });
      },
    });
    const r = await call(handler, {
      method: 'POST',
      path: '/booking-types/1/bookings',
      body: {
        starts_at: '2027-01-11T15:00:00Z', name: 'Ada', email: 'a@b.co', timezone: 'America/New_York',
        meeting_method: 'scott_calls', phone: '+1 (919) 555-0100', notes: 'Hi',
        booking_questions: [{ booking_type_question_id: 9, answer: 'ignored' }],
        allow_outside_hours: true, allow_conflict: true,
      },
    });
    expect(r.status).toBe(201);
    expect(sent).toEqual({
      starts_at: '2027-01-11T15:00:00Z', name: 'Ada', email: 'a@b.co', timezone: 'America/New_York',
      booking_questions: [{ booking_type_question_id: 9, answer: 'Meeting: Phone call: Scott will call me\nPhone: +1 (919) 555-0100\nNotes: Hi' }],
    });
    expect(r.payload.data.meeting_url).toBe('https://meet.example/x');
    expect(r.payload.data.contact).toBeUndefined();
  });

  test('validates fields and required questions before calling TidyCal', async () => {
    const { handler, calls } = setup({
      '/booking-types/1/questions': () => json(200, { data: [{ id: 9, question: 'Topic?', question_type: 'text', required: true, question_answers: [], sort_order: 1 }] }),
    });
    const r = await call(handler, { method: 'POST', path: '/booking-types/1/bookings', body: { starts_at: '2020-01-01T00:00:00Z', name: '', email: 'nope', timezone: 'Mars/Base' } });
    expect(r.status).toBe(422);
    expect(Object.keys(r.payload.errors).sort()).toEqual(['email', 'meeting_method', 'name', 'starts_at', 'timezone']);
    expect(calls.some((c) => c.url.includes('/bookings'))).toBe(false);
  });

  test('a TidyCal error the guest cannot fix becomes the TidyCal fallback', async () => {
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { handler } = setup({
      '/booking-types/1/bookings': () => json(422, { message: 'Invalid', errors: { 'booking_questions.0.answer': ['required'] } }),
    });
    const r = await call(handler, { method: 'POST', path: '/booking-types/1/bookings', body: { starts_at: '2027-01-11T15:00:00Z', name: 'Ada', email: 'a@b.co', timezone: 'UTC', meeting_method: 'video' } });
    expect(r.status).toBe(503);
    expect(err).toHaveBeenCalled();
    err.mockRestore();
  });

  test('passes on whether a meeting type needs approval', async () => {
    const { handler } = setup({
      '/booking-types?page=': () => json(200, { next_page_url: null, data: [{ ...TYPES[0], approval_required: true }] }),
    });
    const r = await call(handler, { path: '/booking-types' });
    expect(r.payload.data[0].approval_required).toBe(true);
  });

  test('tags meeting types as phone or video from TidyCal data', async () => {
    const { handler } = setup({
      '/booking-types?page=': () => json(200, { next_page_url: null, data: [
        { ...TYPES[0], id: 11, title: '15 Minute Phone Call', url_slug: 'p15' },
        { ...TYPES[0], id: 12, title: '30 Minute Video Meeting', url_slug: 'v30' },
        { ...TYPES[0], id: 13, title: 'Chat', url_slug: 'chat', locations: [{ type: 'google_meet' }] },
        { ...TYPES[0], id: 14, title: '15 Minute Meeting', url_slug: 'm15' },
        // A known location beats an old name.
        { ...TYPES[0], id: 15, title: 'Phone Call', url_slug: 'phone-call', locations: [{ type: 'google_meet' }] },
      ] }),
    });
    const r = await call(handler, { path: '/booking-types' });
    expect(Object.fromEntries(r.payload.data.map((t) => [t.id, t.kind]))).toEqual({ 11: 'phone', 12: 'video', 13: 'video', 14: null, 15: 'video' });
    // Approval is unknown (null) unless TidyCal says true or false.
    expect(r.payload.data[0].approval_required).toBeNull();
  });

  test('a video type books as video and a phone type needs who calls', async () => {
    const { handler, calls } = setup({
      '/booking-types?page=': () => json(200, { next_page_url: null, data: [
        { ...TYPES[0], id: 11, title: '15 Minute Phone Call', url_slug: 'p15' },
        { ...TYPES[0], id: 12, title: '30 Minute Video Meeting', url_slug: 'v30' },
      ] }),
      '/booking-types/11/questions': () => json(200, { data: [{ id: 9, question: 'Notes', question_answers: [] }] }),
      '/booking-types/12/bookings': () => json(201, { data: { id: 1, starts_at: '2027-01-11T15:00:00Z', ends_at: '2027-01-11T15:30:00Z' } }),
    });
    const base = { starts_at: '2027-01-11T15:00:00Z', name: 'Ada', email: 'a@b.co', timezone: 'UTC' };
    const phoneAsVideo = await call(handler, { method: 'POST', path: '/booking-types/11/bookings', body: { ...base, meeting_method: 'video' } });
    expect(phoneAsVideo.status).toBe(422);
    expect(phoneAsVideo.payload.errors.meeting_method).toBeTruthy();
    const video = await call(handler, { method: 'POST', path: '/booking-types/12/bookings', body: { ...base, meeting_method: 'guest_calls', phone: '919-555-0100' } });
    expect(video.status).toBe(201);
    const sent = calls.find((c) => c.url.includes('/booking-types/12/bookings'));
    expect(String(sent.init.body)).not.toContain('919');
  });

  test('maps a taken slot to 409', async () => {
    const { handler } = setup({ '/booking-types/1/bookings': () => json(409, {}) });
    const r = await call(handler, { method: 'POST', path: '/booking-types/1/bookings', body: { starts_at: '2027-01-11T15:00:00Z', name: 'Ada', email: 'a@b.co', timezone: 'UTC', meeting_method: 'video' } });
    expect(r.status).toBe(409);
  });

  test('requires a passing reCAPTCHA token when a secret is set', async () => {
    const { handler } = setup({}, { RECAPTCHA_SECRET: 's' });
    const r = await call(handler, { method: 'POST', path: '/booking-types/1/bookings', body: { starts_at: '2027-01-11T15:00:00Z', name: 'Ada', email: 'a@b.co', timezone: 'UTC', meeting_method: 'video' } });
    expect(r.status).toBe(403);
  });

  test('fails closed when no reCAPTCHA secret is configured', async () => {
    const { handler, calls } = setup({}, { RECAPTCHA_DISABLED: undefined });
    const r = await call(handler, { method: 'POST', path: '/booking-types/1/bookings', body: { starts_at: '2027-01-11T15:00:00Z', name: 'Ada', email: 'a@b.co', timezone: 'UTC', meeting_method: 'video' } });
    expect(r.status).toBe(403);
    expect(calls.some((c) => c.url.includes('/bookings'))).toBe(false);
  });

  test('books when the reCAPTCHA token verifies', async () => {
    const { handler } = setup({ '/booking-types/1/bookings': () => json(201, { data: { starts_at: '2027-01-11T15:00:00Z' } }) }, { RECAPTCHA_SECRET: 's', RECAPTCHA_DISABLED: undefined });
    const r = await call(handler, { method: 'POST', path: '/booking-types/1/bookings', body: { starts_at: '2027-01-11T15:00:00Z', name: 'Ada', email: 'a@b.co', timezone: 'UTC', meeting_method: 'video', recaptcha_token: 'good' } });
    expect(r.status).toBe(201);
  });

  test('limits timeslot lookups to the booking horizon', async () => {
    const { handler, calls } = setup();
    const r = await call(handler, { path: '/booking-types/1/timeslots', query: { starts_at: '2030-01-01T00:00:00Z', ends_at: '2030-01-20T00:00:00Z' } });
    expect(r.status).toBe(200);
    expect(r.payload.data).toEqual([]);
    expect(calls.some((c) => c.url.includes('/timeslots'))).toBe(false);
  });

  test('shares one upstream call between concurrent requests', async () => {
    let release;
    const gate = new Promise((res) => { release = res; });
    const { handler, calls } = setup({
      '/booking-types/1/timeslots': async () => { await gate; return json(200, { data: [] }); },
    });
    const q = { starts_at: '2027-01-11T00:00:00Z', ends_at: '2027-01-20T00:00:00Z' };
    const a = call(handler, { path: '/booking-types/1/timeslots', query: q });
    const b = call(handler, { path: '/booking-types/1/timeslots', query: q });
    await new Promise((res) => setTimeout(res, 0));
    release();
    await Promise.all([a, b]);
    expect(calls.filter((c) => c.url.includes('/timeslots'))).toHaveLength(1);
  });

  test('a conflict clears cached times so the taken slot is not offered again', async () => {
    let n = 0;
    const { handler, calls } = setup({
      '/booking-types/1/timeslots': () => { n++; return json(200, { data: [] }); },
      '/booking-types/1/bookings': () => json(409, {}),
    });
    const q = { starts_at: '2027-01-11T00:00:00Z', ends_at: '2027-01-20T00:00:00Z' };
    const first = await call(handler, { path: '/booking-types/1/timeslots', query: q });
    expect(first.headers['Cache-Control']).toBe('no-store');
    await call(handler, { method: 'POST', path: '/booking-types/1/bookings', body: { starts_at: '2027-01-11T15:00:00Z', name: 'Ada', email: 'a@b.co', timezone: 'UTC', meeting_method: 'video' } });
    await call(handler, { path: '/booking-types/1/timeslots', query: q });
    expect(n).toBe(2);
    expect(calls.length).toBeGreaterThan(0);
  });

  test('limits uncached lookups per client without blocking other visitors', async () => {
    const { handler } = setup({ '/booking-types/1/timeslots': () => json(200, { data: [] }) });
    const statuses = [];
    for (let d = 11; d < 21; d++) {
      const r = await call(handler, { path: '/booking-types/1/timeslots', query: { starts_at: `2027-01-${d}T00:00:00Z`, ends_at: '2027-02-01T00:00:00Z' }, ip: '198.51.100.7' });
      statuses.push(r.status);
    }
    expect(statuses.filter((x) => x === 429)).toHaveLength(2);
    const other = await call(handler, { path: '/booking-types/1/timeslots', query: { starts_at: '2027-01-25T00:00:00Z', ends_at: '2027-02-01T00:00:00Z' }, ip: '192.0.2.9' });
    expect(other.status).toBe(200);
    // Forging extra X-Forwarded-For entries doesn't make the same client look new.
    const forged = await call(handler, { path: '/booking-types/1/timeslots', query: { starts_at: '2027-01-26T00:00:00Z', ends_at: '2027-02-01T00:00:00Z' }, ip: '10.9.9.9, 198.51.100.7' });
    expect(forged.status).toBe(429);
  });

  test('checks the 45-day limit after clamping a past start to now', async () => {
    const { handler } = setup({ '/booking-types/1/timeslots': () => json(200, { data: [] }) });
    const r = await call(handler, { path: '/booking-types/1/timeslots', query: { starts_at: '2026-12-01T00:00:00Z', ends_at: '2027-01-20T00:00:00Z' } });
    expect(r.status).toBe(200);
  });

  test('an unavailable-time 422 clears cached times for every meeting type', async () => {
    const TYPES2 = [...TYPES, { id: 4, title: '1 Hour', duration_minutes: 60, url_slug: '1-hour', private: false, disabled_at: null, price: 0 }];
    let n = 0;
    const { handler } = setup({
      '/booking-types?page=': () => json(200, { data: TYPES2, next_page_url: null }),
      '/booking-types/4/timeslots': () => { n++; return json(200, { data: [] }); },
      '/booking-types/1/bookings': () => json(422, { message: 'Invalid', errors: { starts_at: ['unavailable'] } }),
    });
    const q = { starts_at: '2027-01-11T00:00:00Z', ends_at: '2027-01-20T00:00:00Z' };
    await call(handler, { path: '/booking-types/4/timeslots', query: q });
    const b = await call(handler, { method: 'POST', path: '/booking-types/1/bookings', body: { starts_at: '2027-01-11T15:00:00Z', name: 'Ada', email: 'a@b.co', timezone: 'UTC', meeting_method: 'video' } });
    expect(b.status).toBe(422);
    await call(handler, { path: '/booking-types/4/timeslots', query: q });
    expect(n).toBe(2);
  });

  test('call options need a valid phone number', async () => {
    const { handler, calls } = setup();
    const base = { starts_at: '2027-01-11T15:00:00Z', name: 'Ada', email: 'a@b.co', timezone: 'UTC' };
    const missing = await call(handler, { method: 'POST', path: '/booking-types/1/bookings', body: { ...base, meeting_method: 'guest_calls' } });
    expect(missing.payload.errors.phone).toBeTruthy();
    const bad = await call(handler, { method: 'POST', path: '/booking-types/1/bookings', body: { ...base, meeting_method: 'scott_calls', phone: 'call me maybe' } });
    expect(bad.payload.errors.phone).toBeTruthy();
    const unknown = await call(handler, { method: 'POST', path: '/booking-types/1/bookings', body: { ...base, meeting_method: 'carrier_pigeon' } });
    expect(unknown.payload.errors.meeting_method).toBeTruthy();
    for (const inherited of ['constructor', 'toString', '__proto__']) {
      const r = await call(handler, { method: 'POST', path: '/booking-types/1/bookings', body: { ...base, meeting_method: inherited } });
      expect(r.status).toBe(422);
      expect(r.payload.errors.meeting_method).toBeTruthy();
    }
    expect(calls.some((c) => c.url.includes('/bookings'))).toBe(false);
  });

  test('a call is not booked when the meeting type cannot record its details', async () => {
    const { handler, calls } = setup();
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    const r = await call(handler, { method: 'POST', path: '/booking-types/1/bookings', body: {
      starts_at: '2027-01-11T15:00:00Z', name: 'Ada', email: 'a@b.co', timezone: 'UTC',
      meeting_method: 'guest_calls', phone: '919-555-0100', recaptcha_token: 't',
    } });
    expect(r.status).toBe(503);
    expect(calls.some((c) => c.url.includes('/bookings'))).toBe(false);
    err.mockRestore();
  });

  test('a phone number sent with a video booking is ignored', async () => {
    const { handler, calls } = setup();
    const r = await call(handler, { method: 'POST', path: '/booking-types/1/bookings', body: {
      starts_at: '2027-01-11T15:00:00Z', name: 'Ada', email: 'a@b.co', timezone: 'UTC',
      meeting_method: 'video', phone: 'not a number', recaptcha_token: 't',
    } });
    expect(r.payload.errors && r.payload.errors.phone).toBeFalsy();
    const booking = calls.find((c) => c.url.includes('/bookings'));
    expect(booking).toBeTruthy();
    expect(String(booking.init.body)).not.toContain('not a number');
  });

  test('lists booking types shortest first with plain-text descriptions', async () => {
    const { handler } = setup({
      '/booking-types?page=': () => json(200, { next_page_url: null, data: [
        { id: 7, title: '2 Hour Meeting', duration_minutes: 120, url_slug: 'b', description: '<p>Long</p>' },
        { id: 8, title: '15 Minute Meeting', duration_minutes: 15, url_slug: 'a', description: '<p>A <strong>quick</strong> chat &amp; more</p>' },
      ] }),
    });
    const r = await call(handler, { path: '/booking-types' });
    expect(r.payload.data.map((t) => t.id)).toEqual([8, 7]);
    expect(r.payload.data[0].description).toBe('A quick chat & more');
  });

  test('reports when the token is missing', async () => {
    const handler = createHandler({ env: {}, fetch: vi.fn(), now: () => NOW });
    const r = await call(handler, { path: '/booking-types' });
    expect(r.status).toBe(503);
  });
});

describe('answerQuestions', () => {
  const { MEETING_METHODS } = require('./handler.js');
  const video = MEETING_METHODS.video;
  const call_ = MEETING_METHODS.scott_calls;
  test('answers required free-text questions the guest has no field for', () => {
    const { answerQuestions } = require('./handler.js');
    const out = answerQuestions([
      { id: 2, question: 'Agenda', required: true, question_answers: [] },
      { id: 3, question: 'Referral', required: true, question_answers: [] },
    ], video, '', '');
    expect(out).toEqual([
      { booking_type_question_id: 2, answer: 'Meeting: Video meeting' },
      { booking_type_question_id: 3, answer: 'Meeting: Video meeting' },
    ]);
  });
  test('does not guess a required choice it cannot match', () => {
    const { answerQuestions } = require('./handler.js');
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const qs = [
      { id: 1, question: 'How should we meet?', required: true, question_answers: ['Video call', 'In person'] },
      { id: 2, question: 'Notes', question_answers: [] },
    ];
    expect(answerQuestions(qs, call_, '919-555-0100', '')).toBeNull();
    expect(answerQuestions([{ id: 1, question: 'Company size', required: true, question_answers: ['1-10'] }], video, '', '')).toBeNull();
    warn.mockRestore();
  });
  test('"meet" only matches Google Meet, not "Phone meeting"', () => {
    const { answerQuestions } = require('./handler.js');
    const opts = { id: 1, question: 'How should we meet?', question_answers: ['Phone meeting', 'Google Meet'] };
    expect(answerQuestions([opts], video, '', '')).toEqual([{ booking_type_question_id: 1, answer: 'Google Meet' }]);
    const notes = { id: 2, question: 'Notes', question_answers: [] };
    expect(answerQuestions([opts, notes], call_, '919-555-0100', '')[0]).toEqual({ booking_type_question_id: 1, answer: 'Phone meeting' });
  });
  test('fills matching phone, method and notes questions', async () => {
    const { answerQuestions } = require('./handler.js');
    const out = answerQuestions([
      { id: 1, question: 'How would you like to meet?', question_answers: ['Phone call', 'Zoom'] },
      { id: 2, question: 'Phone number', question_answers: [] },
      { id: 3, question: 'Anything else?', question_answers: [] },
    ], call_, '919-555-0100', 'Agenda');
    // "Phone call" can't say who calls whom, so the full label goes in the text answer too.
    expect(out).toEqual([
      { booking_type_question_id: 1, answer: 'Phone call' },
      { booking_type_question_id: 2, answer: '919-555-0100' },
      { booking_type_question_id: 3, answer: 'Meeting: Phone call: Scott will call me\nNotes: Agenda' },
    ]);
    const v = answerQuestions([{ id: 1, question: 'How would you like to meet?', question_answers: ['Phone call', 'Zoom'] }], video, '', '');
    expect(v).toEqual([{ booking_type_question_id: 1, answer: 'Zoom' }]);
  });
  test('picks the option naming the chosen caller, and never the other one', () => {
    const { answerQuestions, MEETING_METHODS: M } = require('./handler.js');
    const q = { id: 1, question: 'How should we meet?', question_answers: ['Scott will call me', 'I will call Scott'] };
    const notes = { id: 2, question: 'Notes', question_answers: [] };
    expect(answerQuestions([q, notes], M.guest_calls, '919-555-0100', '')[0]).toEqual({ booking_type_question_id: 1, answer: 'I will call Scott' });
    expect(answerQuestions([q, notes], M.scott_calls, '919-555-0100', '')[0]).toEqual({ booking_type_question_id: 1, answer: 'Scott will call me' });
    // Wording that could mean either caller is never used.
    const either = { id: 1, question: 'How should we meet?', question_answers: ['You call me', 'Video'] };
    for (const m of [M.guest_calls, M.scott_calls]) {
      expect(answerQuestions([either, notes], m, '919-555-0100', '').find((a) => a.booking_type_question_id === 1)).toBeUndefined();
    }
    // Only the other caller's option on offer: leave it unanswered rather than contradict the guest.
    const onlyScott = { id: 1, question: 'How should we meet?', question_answers: ['Scott will call me', 'Video'] };
    const out = answerQuestions([onlyScott, notes], M.guest_calls, '919-555-0100', '');
    expect(out.find((a) => a.booking_type_question_id === 1)).toBeUndefined();
  });
  test('never picks a video option for a phone call', () => {
    const { answerQuestions } = require('./handler.js');
    const out = answerQuestions([
      { id: 1, question: 'How should we meet?', question_answers: ['Video call', 'Phone'] },
      { id: 2, question: 'Notes', question_answers: [] },
    ], call_, '919-555-0100', '');
    expect(out[0]).toEqual({ booking_type_question_id: 1, answer: 'Phone' });
  });
  test('returns null when a call has nowhere to record its details', () => {
    const { answerQuestions } = require('./handler.js');
    expect(answerQuestions([], call_, '919-555-0100', '')).toBeNull();
    expect(answerQuestions([{ id: 1, question: 'Size', question_answers: ['S', 'M'] }], call_, '919-555-0100', '')).toBeNull();
    expect(answerQuestions([], video, '', '')).toEqual([]);
    // Notes with nowhere to go are not silently dropped either.
    expect(answerQuestions([], video, '', 'Agenda')).toBeNull();
  });
});
