import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  BookingResult,
  BookingType,
  ScheduleApiError,
  scheduleApi,
  Timeslot,
  TIDYCAL_PUBLIC_URL,
} from './scheduleApi'
import {
  addMonths,
  compareYearMonth,
  dateKey,
  detectTimeZone,
  formatDateTime,
  formatDayKey,
  formatDuration,
  formatMonth,
  formatTime,
  keyFor,
  listTimeZones,
  monthGrid,
  monthRange,
  timeZoneLabel,
  YearMonth,
  yearMonthOf,
} from './dates'

const RECAPTCHA_SITE_KEY = '6LcXrTouAAAAAKWnpo1YVjNfqtfmFPNBpy3OB6br'
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
// When a month has no open times, look ahead this many months for the first one that does.
const AUTO_ADVANCE_MONTHS = 2

type Load = 'loading' | 'ready' | 'error'
type Step = 'time' | 'details' | 'done'

type MeetingMethod = 'video' | 'scott_calls' | 'guest_calls'

const MEETING_METHODS: { value: MeetingMethod; title: string; hint: string; needsPhone: boolean }[] = [
  { value: 'video', title: 'Video meeting', hint: 'A video link comes with your calendar invitation.', needsPhone: false },
  { value: 'scott_calls', title: 'Scott will call me', hint: 'Scott calls you at the number you give below.', needsPhone: true },
  { value: 'guest_calls', title: 'I will call Scott', hint: 'You call Scott at the scheduled time.', needsPhone: true },
]

type Kind = 'phone' | 'video' | 'other'

// The first choice on the page. Which kinds show, and their lengths, come from
// the TidyCal meeting types the API returns.
const KINDS: { value: Kind; title: string; hint: string }[] = [
  { value: 'phone', title: 'Phone call', hint: 'Scott calls you, or you call Scott.' },
  { value: 'video', title: 'Video meeting', hint: 'Meet over a video link.' },
  { value: 'other', title: 'Other meeting', hint: '' },
]

const kindOf = (t: BookingType): Kind => (t.kind === 'phone' || t.kind === 'video' ? t.kind : 'other')

/** The ways to meet a meeting type allows: a video type is always video, a phone type asks who calls. */
function methodsFor(type: BookingType | null) {
  const kind = type ? kindOf(type) : 'other'
  if (kind === 'video') return MEETING_METHODS.filter((m) => m.value === 'video')
  if (kind === 'phone') return MEETING_METHODS.filter((m) => m.needsPhone)
  return MEETING_METHODS
}

interface FormState {
  name: string
  email: string
  method: MeetingMethod | ''
  phone: string
  notes: string
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_RE = /^\+?[0-9 ().-]{7,30}$/

function validPhone(value: string): boolean {
  const digits = value.replace(/\D/g, '')
  return PHONE_RE.test(value) && digits.length >= 7 && digits.length <= 15
}

/** Client-side checks, matching the proxy's rules, so mistakes show before sending. */
function validate(form: FormState, allowed = MEETING_METHODS): Record<string, string> {
  const errs: Record<string, string> = {}
  if (!form.name.trim()) errs.name = 'Please enter your name.'
  if (!EMAIL_RE.test(form.email.trim())) errs.email = 'Please enter a valid email address.'
  const method = allowed.find((m) => m.value === form.method)
  if (!method) errs.meeting_method = allowed.every((m) => m.needsPhone)
    ? 'Please choose who calls.'
    : 'Please choose how you would like to meet.'
  // The phone field is only shown for call options, so only check it then.
  if (method?.needsPhone) {
    if (!form.phone.trim()) errs.phone = 'Please enter a phone number for the call.'
    else if (!validPhone(form.phone.trim())) errs.phone = 'Please enter a valid phone number.'
  }
  return errs
}

function plainText(value: string): string {
  return value
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim()
}

function recaptchaToken(): Promise<string | undefined> {
  const grecaptcha = typeof window !== 'undefined' ? (window as any).grecaptcha : undefined
  if (!grecaptcha?.execute) return Promise.resolve(undefined)
  return new Promise((resolve) => {
    grecaptcha.ready(() => {
      grecaptcha
        .execute(RECAPTCHA_SITE_KEY, { action: 'schedule' })
        .then((token: string) => resolve(token))
        .catch(() => resolve(undefined))
    })
  })
}

function Fallback({ message }: { message: string }) {
  return (
    <div className="schedule-fallback" role="alert">
      <p className="muted">{message}</p>
      <a className="btn btn-primary" href={TIDYCAL_PUBLIC_URL} target="_blank" rel="noreferrer">
        Book on TidyCal instead
      </a>
    </div>
  )
}

export default function SchedulePage() {
  // Kept in component state, not the URL: index.html strips query strings on load.
  const [typeSlug, setTypeSlug] = useState<string | null>(null)
  const [kind, setKind] = useState<Kind | null>(null)

  const [types, setTypes] = useState<BookingType[]>([])
  const [typesState, setTypesState] = useState<Load>('loading')
  const [typesError, setTypesError] = useState('')

  const [timeZone, setTimeZone] = useState<string>(() => detectTimeZone())
  const timeZones = useMemo(() => listTimeZones(timeZone), [timeZone])
  const today = dateKey(new Date(), timeZone)
  const currentMonth = yearMonthOf(today)

  const [month, setMonth] = useState<YearMonth>(currentMonth)
  const [slots, setSlots] = useState<Timeslot[]>([])
  const [slotsLoad, setSlotsLoad] = useState<Load>('loading')
  const [slotsFor, setSlotsFor] = useState('')
  const [slotsReload, setSlotsReload] = useState(0)
  const autoAdvance = useRef(AUTO_ADVANCE_MONTHS)

  const [selectedDay, setSelectedDay] = useState<string | null>(null)
  const [selectedSlot, setSelectedSlot] = useState<Timeslot | null>(null)
  const [step, setStep] = useState<Step>('time')
  const [notice, setNotice] = useState('')

  const [form, setForm] = useState<FormState>({ name: '', email: '', method: '', phone: '', notes: '' })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  // True when the booking failed for a reason the visitor can't fix in the form.
  const [submitFailed, setSubmitFailed] = useState(false)
  const [booking, setBooking] = useState<BookingResult | null>(null)
  const [bookedEmail, setBookedEmail] = useState('')
  const [bookedMethod, setBookedMethod] = useState('')
  // Scott approves bookings by hand, so treat a type as needing approval unless it says otherwise.
  const [bookedPending, setBookedPending] = useState(true)

  // Keep the card in view when the step changes (matters on phones, where it is tall).
  // Move focus to the new step's heading after the visitor moves between steps, so
  // keyboard and screen-reader users keep their place (not on first load).
  const cardRef = useRef<HTMLDivElement>(null)
  const navigated = useRef(false)
  useEffect(() => {
    const top = cardRef.current?.getBoundingClientRect().top
    if (top !== undefined && top < 0) window.scrollTo(0, Math.max(0, top + window.scrollY - 80))
    if (!navigated.current) return
    const heading = cardRef.current?.querySelector<HTMLElement>('[data-step-heading]')
    heading?.focus({ preventScroll: true })
  }, [step, typeSlug])

  const selectedType = useMemo(
    () => types.find((t) => t.url_slug === typeSlug) || null,
    [types, typeSlug]
  )
  const needsApproval = selectedType?.approval_required !== false
  const methods = useMemo(() => methodsFor(selectedType), [selectedType])
  const kinds = useMemo(() => KINDS.filter((k) => types.some((t) => kindOf(t) === k.value)), [types])
  // With only one kind of meeting there is nothing to choose.
  const shownKind = kinds.length === 1 ? kinds[0].value : kind
  const lengths = useMemo(() => types.filter((t) => kindOf(t) === shownKind), [types, shownKind])

  // Booking types
  useEffect(() => {
    let cancelled = false
    scheduleApi
      .bookingTypes()
      .then((data) => {
        if (cancelled) return
        setTypes(
          (data || [])
            .map((t) => ({ ...t, description: plainText(t.description || '') }))
            .sort((a, b) => a.duration_minutes - b.duration_minutes)
        )
        setTypesState('ready')
      })
      .catch((err: ScheduleApiError) => {
        if (cancelled) return
        setTypesError(err.message)
        setTypesState('error')
      })
    return () => {
      cancelled = true
    }
  }, [])

  // Reset the flow whenever the meeting type changes.
  useEffect(() => {
    setStep('time')
    setSelectedDay(null)
    setSelectedSlot(null)
    setBooking(null)
    setNotice('')
    setSubmitError('')
    setFieldErrors({})
    // A video type needs no choice; otherwise keep a choice that still applies.
    const allowed = methodsFor(selectedType)
    setForm((f) => ({
      ...f,
      method: allowed.length === 1 ? allowed[0].value : allowed.some((m) => m.value === f.method) ? f.method : '',
    }))
    setMonth(yearMonthOf(dateKey(new Date(), timeZone)))
    autoAdvance.current = AUTO_ADVANCE_MONTHS
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedType?.id])


  // Open times for the visible month
  useEffect(() => {
    if (!selectedType) return
    let cancelled = false
    const forKey = `${selectedType.id}:${month.year}-${month.month}`
    setSlotsLoad('loading')
    const { startsAt, endsAt } = monthRange(month)
    scheduleApi
      .timeslots(selectedType.id, startsAt, endsAt)
      .then((data) => {
        if (cancelled) return
        setSlots(data || [])
        setSlotsFor(forKey)
        setSlotsLoad('ready')
      })
      .catch(() => {
        if (cancelled) return
        setSlots([])
        setSlotsFor(forKey)
        setSlotsLoad('error')
      })
    return () => {
      cancelled = true
    }
  }, [selectedType, month, slotsReload])

  // Only trust loaded times while they belong to the month and type on screen.
  const slotsState: Load =
    selectedType && slotsFor === `${selectedType.id}:${month.year}-${month.month}` ? slotsLoad : 'loading'

  const slotsByDay = useMemo(() => {
    const map = new Map<string, Timeslot[]>()
    for (const s of slots) {
      const key = dateKey(s.starts_at, timeZone)
      const ym = yearMonthOf(key)
      if (ym.year !== month.year || ym.month !== month.month) continue
      if (!map.has(key)) map.set(key, [])
      map.get(key)!.push(s)
    }
    map.forEach((list) => list.sort((a, b) => a.starts_at.localeCompare(b.starts_at)))
    return map
  }, [slots, timeZone, month])

  // Pick the first open day, or move ahead to the first month with open times.
  useEffect(() => {
    if (slotsState !== 'ready') return
    if (selectedDay && slotsByDay.has(selectedDay)) return
    const first = Array.from(slotsByDay.keys()).sort()[0]
    if (first) {
      setSelectedDay(first)
      autoAdvance.current = 0
    } else {
      setSelectedDay(null)
      if (autoAdvance.current > 0) {
        autoAdvance.current -= 1
        setMonth((m) => addMonths(m, 1))
      }
    }
  }, [slotsState, slotsByDay, selectedDay])

  const chooseType = useCallback((type: BookingType | null) => {
    navigated.current = true
    setTypeSlug(type ? type.url_slug : null)
  }, [])

  const changeMonth = (delta: number) => {
    autoAdvance.current = 0
    setSelectedDay(null)
    setMonth((m) => addMonths(m, delta))
  }

  const chooseSlot = (slot: Timeslot) => {
    navigated.current = true
    setSelectedSlot(slot)
    setNotice('')
    setSubmitError('')
    setStep('details')
  }

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!selectedType || !selectedSlot || submitting) return
    const email = form.email.trim()
    const errs = validate(form, methods)
    setSubmitError('')
    setSubmitFailed(false)
    setFieldErrors(errs)
    if (Object.keys(errs).length) {
      setSubmitError('Please check the highlighted fields.')
      const first = Object.keys(errs)[0]
      document.getElementById(first === 'meeting_method' ? 'schedule-method-' + methods[0].value : 'schedule-' + first)?.focus()
      return
    }
    setSubmitting(true)
    try {
      const token = await recaptchaToken()
      const result = await scheduleApi.book(selectedType.id, {
        starts_at: selectedSlot.starts_at,
        name: form.name.trim(),
        email,
        timezone: timeZone,
        meeting_method: form.method as MeetingMethod,
        phone: MEETING_METHODS.find((m) => m.value === form.method)?.needsPhone ? form.phone.trim() : undefined,
        notes: form.notes.trim() || undefined,
        recaptcha_token: token,
      })
      setBooking(result)
      setBookedEmail(email)
      setBookedPending(needsApproval)
      const m = MEETING_METHODS.find((x) => x.value === form.method)
      setBookedMethod(
        m?.value === 'scott_calls'
          ? `Scott will call you at ${form.phone.trim()}.`
          : m?.value === 'guest_calls'
            ? 'You’ll call Scott at the scheduled time.'
            : ''
      )
      setStep('done')
      setSlotsReload((n) => n + 1)
    } catch (err) {
      const apiErr = err as ScheduleApiError
      const errs: Record<string, string> = {}
      Object.entries(apiErr.errors || {}).forEach(([k, v]) => {
        errs[k] = Array.isArray(v) ? v[0] : String(v)
      })
      if (apiErr.status === 409 || (apiErr.status === 422 && errs.starts_at)) {
        // The time was taken or has passed: pick another one.
        setNotice(
          apiErr.status === 409
            ? apiErr.message || 'That time was just taken. Please pick another time.'
            : 'That time is no longer available. Please pick another time.'
        )
        setSelectedSlot(null)
        setStep('time')
        setSlotsReload((n) => n + 1)
      } else if (
        apiErr.status === 422 &&
        Object.keys(errs).every((k) => ['name', 'email', 'meeting_method', 'phone', 'notes', 'timezone'].includes(k))
      ) {
        setFieldErrors(errs)
        // Errors with no field on the form (such as the time zone) go in the summary.
        const inline = new Set(['name', 'email', 'meeting_method', 'phone', 'notes'])
        const other = Object.entries(errs)
          .filter(([k]) => !inline.has(k))
          .map(([k, v]) => (k === 'timezone' ? 'Time zone: ' + v : v))
        setSubmitError([apiErr.message || 'Please check the highlighted fields.', ...other].join(' '))
      } else {
        // A server-side problem (or an error about something not on this form)
        // can't be fixed by the visitor, so offer the TidyCal page instead.
        setSubmitError(
          apiErr.status === 422
            ? 'Your request could not be sent from this page.'
            : apiErr.message || 'Your request could not be sent. Please try again.'
        )
        setSubmitFailed(true)
      }
    } finally {
      setSubmitting(false)
    }
  }

  const resetBooking = () => {
    setBooking(null)
    setSelectedSlot(null)
    setForm((f) => ({ ...f, notes: '' }))
    setStep('time')
  }

  const canGoBack = compareYearMonth(month, currentMonth) > 0
  const daySlots = selectedDay ? slotsByDay.get(selectedDay) || [] : []

  return (
    <div className="schedule page">
      <div className="container">
        <span className="eyebrow">Schedule</span>
        <h1 className="section-heading">Schedule time with me</h1>
        <p className="lead">
          Choose a phone call or video meeting and a time that fits your day. Your request reaches me
          instantly, and I confirm it by email once I&rsquo;ve checked my schedule.
        </p>
        <p className="muted schedule-contact-note">
          Prefer to write first? <Link to="/contact">Send me a message</Link> instead.
        </p>

        <div className="schedule-card" ref={cardRef}>
          {typesState === 'loading' && (
            <p className="muted schedule-loading" role="status">
              Loading meeting options&hellip;
            </p>
          )}

          {typesState === 'error' && (
            <Fallback message={`The booking calendar couldn’t load right now. ${typesError}`.trim()} />
          )}

          {typesState === 'ready' && !selectedType && (
            <div className="schedule-types">
              {types.length === 0 ? (
                <>
                  <h2 className="schedule-step-title" tabIndex={-1} data-step-heading>
                    Choose a meeting
                  </h2>
                  <Fallback message="There are no meeting types to book right now." />
                </>
              ) : (
                <>
                  {kinds.length > 1 && (
                    <fieldset className="schedule-methods schedule-kinds">
                      <legend className="schedule-step-title" tabIndex={-1} data-step-heading>
                        How would you like to meet?
                      </legend>
                      {kinds.map((k) => (
                        <label key={k.value} className={'schedule-method' + (shownKind === k.value ? ' is-selected' : '')}>
                          <input
                            type="radio"
                            name="meeting_kind"
                            value={k.value}
                            checked={shownKind === k.value}
                            onChange={() => setKind(k.value)}
                          />
                          <span className="schedule-method__text">
                            <span className="schedule-method__title">{k.title}</span>
                            {k.hint && <span className="schedule-method__hint muted">{k.hint}</span>}
                          </span>
                        </label>
                      ))}
                    </fieldset>
                  )}
                  {shownKind && (
                    <div className="schedule-lengths">
                      <h3 className="schedule-step-title" tabIndex={kinds.length > 1 ? undefined : -1} data-step-heading={kinds.length > 1 ? undefined : ''}>
                        How long?
                      </h3>
                      <ul className="schedule-length-list">
                        {lengths.map((t) => {
                          // Two types of the same kind and length are told apart by their titles.
                          const twin = lengths.some((o) => o.id !== t.id && o.duration_minutes === t.duration_minutes)
                          return (
                            <li key={t.id}>
                              <button
                                type="button"
                                className="schedule-length"
                                onClick={() => chooseType(t)}
                                aria-label={`${formatDuration(t.duration_minutes)}: ${t.title}`}
                              >
                                {twin ? t.title : formatDuration(t.duration_minutes)}
                              </button>
                            </li>
                          )
                        })}
                      </ul>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {selectedType && (
            <div className="schedule-booking">
              <aside className="schedule-summary">
                {step !== 'done' && (
                  <button
                    type="button"
                    className="schedule-back"
                    disabled={submitting}
                    onClick={() => {
                      navigated.current = true
                      if (step === 'details') setStep('time')
                      else chooseType(null)
                    }}
                  >
                    &larr; {step === 'details' ? 'Change time' : 'Change meeting'}
                  </button>
                )}
                <p className="schedule-summary__host muted">Scott Lewis</p>
                <h2 className="schedule-summary__title" tabIndex={-1} data-step-heading={step === 'time' ? '' : undefined}>
                  {selectedType.title}
                </h2>
                <ul className="schedule-summary__meta">
                  <li>
                    <span aria-hidden="true">&#9719;</span> {formatDuration(selectedType.duration_minutes)}
                  </li>
                  <li>
                    <span aria-hidden="true">&#127760;</span> {timeZoneLabel(timeZone)}
                  </li>
                  {selectedSlot && step !== 'time' && (
                    <li className="schedule-summary__when">
                      <span aria-hidden="true">&#128197;</span> {formatDateTime(selectedSlot.starts_at, timeZone)}
                    </li>
                  )}
                </ul>
                {selectedType.description && <p className="muted">{selectedType.description}</p>}
              </aside>

              <div className="schedule-main">
                {step === 'time' && (
                  <div className="schedule-picker">
                    {notice && (
                      <p className="schedule-notice" role="alert">
                        {notice}
                      </p>
                    )}
                    <div className="schedule-calendar">
                      <div className="schedule-calendar__head">
                        <button
                          type="button"
                          className="icon-btn"
                          onClick={() => changeMonth(-1)}
                          disabled={!canGoBack}
                          aria-label="Previous month"
                        >
                          &lsaquo;
                        </button>
                        <h3 className="schedule-calendar__month" aria-live="polite">
                          {formatMonth(month)}
                        </h3>
                        <button
                          type="button"
                          className="icon-btn"
                          onClick={() => changeMonth(1)}
                          aria-label="Next month"
                        >
                          &rsaquo;
                        </button>
                      </div>
                      <div className="schedule-calendar__grid" aria-busy={slotsState === 'loading'}>
                        {WEEKDAYS.map((d) => (
                          <span key={d} className="schedule-calendar__weekday" aria-hidden="true">
                            {d}
                          </span>
                        ))}
                        {monthGrid(month).map((day, i) => {
                          if (day === null) return <span key={'e' + i} />
                          const key = keyFor(month.year, month.month, day)
                          const open = slotsByDay.has(key)
                          const selected = key === selectedDay
                          return (
                            <button
                              key={key}
                              type="button"
                              className={
                                'schedule-day' +
                                (open ? ' is-open' : '') +
                                (selected ? ' is-selected' : '') +
                                (key === today ? ' is-today' : '')
                              }
                              disabled={!open}
                              aria-pressed={selected}
                              aria-label={formatDayKey(key) + (open ? ', times available' : ', no times')}
                              onClick={() => setSelectedDay(key)}
                            >
                              {day}
                            </button>
                          )
                        })}
                      </div>
                      <label className="schedule-tz">
                        <span className="muted">Time zone</span>
                        <select
                          className="form-control"
                          value={timeZone}
                          onChange={(e) => {
                            setTimeZone(e.target.value)
                            setSelectedDay(null)
                          }}
                        >
                          {timeZones.map((z) => (
                            <option key={z} value={z}>
                              {timeZoneLabel(z)}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>

                    <div className="schedule-slots">
                      {slotsState === 'loading' && (
                        <p className="muted" role="status">
                          Finding open times&hellip;
                        </p>
                      )}
                      {slotsState === 'error' && (
                        <div className="schedule-empty">
                          <p className="muted">Open times couldn&rsquo;t load.</p>
                          <div className="schedule-form__actions">
                            <button type="button" className="btn btn-ghost" onClick={() => setSlotsReload((n) => n + 1)}>
                              Try again
                            </button>
                            <a className="btn btn-outline" href={TIDYCAL_PUBLIC_URL} target="_blank" rel="noreferrer">
                              Book on TidyCal instead
                            </a>
                          </div>
                        </div>
                      )}
                      {slotsState === 'ready' && !selectedDay && (
                        <p className="muted schedule-empty">
                          No open times in {formatMonth(month)}. Try the next month.
                        </p>
                      )}
                      {slotsState === 'ready' && selectedDay && (
                        <>
                          <h3 className="schedule-slots__day">{formatDayKey(selectedDay)}</h3>
                          <ul className="schedule-slot-list">
                            {daySlots.map((s) => (
                              <li key={s.starts_at}>
                                <button type="button" className="schedule-slot" onClick={() => chooseSlot(s)}>
                                  {formatTime(s.starts_at, timeZone)}
                                </button>
                              </li>
                            ))}
                          </ul>
                        </>
                      )}
                    </div>
                  </div>
                )}

                {step === 'details' && selectedSlot && (
                  <form className="schedule-form" onSubmit={submit} noValidate>
                    <h3 className="schedule-step-title" tabIndex={-1} data-step-heading>
                      Your details
                    </h3>
                    <fieldset className="schedule-fieldset" disabled={submitting}>
                    <div className="schedule-field">
                      <label htmlFor="schedule-name">Name</label>
                      <input
                        id="schedule-name"
                        className="form-control"
                        type="text"
                        autoComplete="name"
                        maxLength={191}
                        required
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        aria-invalid={!!fieldErrors.name}
                        aria-describedby={fieldErrors.name ? 'schedule-name-error' : undefined}
                      />
                      {fieldErrors.name && (
                        <p id="schedule-name-error" className="schedule-field__error">
                          {fieldErrors.name}
                        </p>
                      )}
                    </div>
                    <div className="schedule-field">
                      <label htmlFor="schedule-email">Email</label>
                      <input
                        id="schedule-email"
                        className="form-control"
                        type="email"
                        autoComplete="email"
                        maxLength={191}
                        required
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        aria-invalid={!!fieldErrors.email}
                        aria-describedby={fieldErrors.email ? 'schedule-email-error' : undefined}
                      />
                      {fieldErrors.email && (
                        <p id="schedule-email-error" className="schedule-field__error">
                          {fieldErrors.email}
                        </p>
                      )}
                    </div>
                    {methods.length > 1 && (
                    <fieldset
                      className="schedule-methods"
                      aria-describedby={fieldErrors.meeting_method ? 'schedule-method-error' : undefined}
                    >
                      <legend>{methods.every((m) => m.needsPhone) ? 'Who calls?' : 'How would you like to meet?'}</legend>
                      {methods.map((m) => (
                        <label
                          key={m.value}
                          className={'schedule-method' + (form.method === m.value ? ' is-selected' : '')}
                        >
                          <input
                            id={'schedule-method-' + m.value}
                            type="radio"
                            name="meeting_method"
                            value={m.value}
                            checked={form.method === m.value}
                            onChange={() => setForm({ ...form, method: m.value })}
                            aria-invalid={!!fieldErrors.meeting_method}
                          />
                          <span className="schedule-method__text">
                            <span className="schedule-method__title">{m.title}</span>
                            <span className="schedule-method__hint muted">{m.hint}</span>
                          </span>
                        </label>
                      ))}
                      {fieldErrors.meeting_method && (
                        <p id="schedule-method-error" className="schedule-field__error">
                          {fieldErrors.meeting_method}
                        </p>
                      )}
                    </fieldset>
                    )}
                    {MEETING_METHODS.find((m) => m.value === form.method)?.needsPhone && (
                      <div className="schedule-field">
                        <label htmlFor="schedule-phone">Phone number</label>
                        <input
                          id="schedule-phone"
                          className="form-control"
                          type="tel"
                          autoComplete="tel"
                          inputMode="tel"
                          maxLength={30}
                          required
                          placeholder="+1 555 123 4567"
                          value={form.phone}
                          onChange={(e) => setForm({ ...form, phone: e.target.value })}
                          aria-invalid={!!fieldErrors.phone}
                          aria-describedby={fieldErrors.phone ? 'schedule-phone-error' : undefined}
                        />
                        {fieldErrors.phone && (
                          <p id="schedule-phone-error" className="schedule-field__error">
                            {fieldErrors.phone}
                          </p>
                        )}
                      </div>
                    )}
                    <div className="schedule-field">
                      <label htmlFor="schedule-notes">
                        What would you like to talk about? <span className="muted">(optional)</span>
                      </label>
                      <textarea
                        id="schedule-notes"
                        className="form-control"
                        rows={4}
                        maxLength={2000}
                        value={form.notes}
                        onChange={(e) => setForm({ ...form, notes: e.target.value })}
                      />
                    </div>
                    </fieldset>
                    {submitError && (
                      <div className="schedule-notice schedule-notice--error" role="alert">
                        <p>{submitError}</p>
                        {submitFailed && (
                          <p>
                            Still not working?{' '}
                            <a href={TIDYCAL_PUBLIC_URL} target="_blank" rel="noreferrer">
                              Book on TidyCal instead
                            </a>
                            .
                          </p>
                        )}
                      </div>
                    )}
                    <div className="schedule-form__actions">
                      <button
                        type="button"
                        className="btn btn-ghost"
                        onClick={() => {
                          navigated.current = true
                          setStep('time')
                        }}
                        disabled={submitting}
                      >
                        Back
                      </button>
                      <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={submitting}
                      >
                        {submitting ? 'Sending…' : needsApproval ? 'Send request' : 'Confirm booking'}
                      </button>
                    </div>
                  </form>
                )}

                {step === 'done' && booking && (
                  <div className="schedule-done" role="status">
                    <span className="schedule-done__icon" aria-hidden="true">
                      &#10003;
                    </span>
                    <h3 className="schedule-step-title" tabIndex={-1} data-step-heading>
                      {bookedPending ? 'Request sent' : <>You&rsquo;re booked</>}
                    </h3>
                    <p>
                      <strong>{booking.booking_type.title}</strong>
                      <br />
                      {formatDateTime(booking.starts_at, timeZone)} ({timeZoneLabel(timeZone)})
                    </p>
                    {bookedPending ? (
                      <p className="muted">
                        Scott has your request now. Once Scott confirms it, a calendar invitation goes to {bookedEmail}.
                      </p>
                    ) : (
                      <p className="muted">A calendar invitation is on its way to {bookedEmail}.</p>
                    )}
                    {bookedMethod && <p>{bookedMethod}</p>}
                    {booking.meeting_url && /^https:\/\//.test(booking.meeting_url) && (
                      <p>
                        <a href={booking.meeting_url} target="_blank" rel="noreferrer">
                          Meeting link
                        </a>
                      </p>
                    )}
                    <div className="schedule-form__actions">
                      <button type="button" className="btn btn-ghost" onClick={resetBooking}>
                        Book another time
                      </button>
                      <button type="button" className="btn btn-outline" onClick={() => chooseType(null)}>
                        All meeting types
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
