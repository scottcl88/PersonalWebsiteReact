import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  BookingQuestion,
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

interface FormState {
  name: string
  email: string
  answers: Record<number, string>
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

  const [questions, setQuestions] = useState<BookingQuestion[]>([])
  const [questionsState, setQuestionsState] = useState<Load>('loading')
  const [questionsReload, setQuestionsReload] = useState(0)
  const [form, setForm] = useState<FormState>({ name: '', email: '', answers: {} })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  // True when the booking failed for a reason the visitor can't fix in the form.
  const [submitFailed, setSubmitFailed] = useState(false)
  const [booking, setBooking] = useState<BookingResult | null>(null)
  const [bookedEmail, setBookedEmail] = useState('')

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

  // Booking types
  useEffect(() => {
    let cancelled = false
    scheduleApi
      .bookingTypes()
      .then((data) => {
        if (cancelled) return
        setTypes(data || [])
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
    setMonth(yearMonthOf(dateKey(new Date(), timeZone)))
    autoAdvance.current = AUTO_ADVANCE_MONTHS
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedType?.id])

  // Questions for the chosen type
  useEffect(() => {
    if (!selectedType) return
    let cancelled = false
    setQuestions([])
    setQuestionsState('loading')
    scheduleApi
      .questions(selectedType.id)
      .then((data) => {
        if (cancelled) return
        setQuestions(data || [])
        setQuestionsState('ready')
      })
      .catch(() => !cancelled && setQuestionsState('error'))
    return () => {
      cancelled = true
    }
  }, [selectedType, questionsReload])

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
    if (!selectedType || !selectedSlot || submitting || questionsState !== 'ready') return
    const email = form.email.trim()
    setSubmitting(true)
    setSubmitError('')
    setSubmitFailed(false)
    setFieldErrors({})
    try {
      const token = await recaptchaToken()
      const result = await scheduleApi.book(selectedType.id, {
        starts_at: selectedSlot.starts_at,
        name: form.name.trim(),
        email,
        timezone: timeZone,
        booking_questions: questions
          .filter((q) => (form.answers[q.id] || '').trim())
          .map((q) => ({ booking_type_question_id: q.id, answer: form.answers[q.id].trim() })),
        recaptcha_token: token,
      })
      setBooking(result)
      setBookedEmail(email)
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
      } else if (apiErr.status === 422) {
        setFieldErrors(errs)
        // Errors with no field on the form (such as the time zone) go in the summary.
        const inline = new Set(['name', 'email', 'booking_questions', ...questions.map((q) => 'question_' + q.id)])
        const other = Object.entries(errs)
          .filter(([k]) => !inline.has(k))
          .map(([k, v]) => (k === 'timezone' ? 'Time zone: ' + v : v))
        setSubmitError([apiErr.message || 'Please check the highlighted fields.', ...other].join(' '))
      } else {
        setSubmitError(apiErr.message || 'Your booking could not be completed. Please try again.')
        setSubmitFailed(true)
      }
    } finally {
      setSubmitting(false)
    }
  }

  const resetBooking = () => {
    setBooking(null)
    setSelectedSlot(null)
    setForm((f) => ({ ...f, answers: {} }))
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
          Pick a meeting length and choose a time that fits your day. Your booking is confirmed
          instantly on my calendar.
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
              <h2 className="schedule-step-title" tabIndex={-1} data-step-heading>
                Choose a meeting length
              </h2>
              {types.length === 0 ? (
                <Fallback message="There are no meeting types to book right now." />
              ) : (
                <ul className="schedule-type-list">
                  {types.map((t) => (
                    <li key={t.id}>
                      <button type="button" className="schedule-type" onClick={() => chooseType(t)}>
                        <span className="schedule-type__duration">{formatDuration(t.duration_minutes)}</span>
                        <span className="schedule-type__title">{t.title}</span>
                        {t.description && <span className="schedule-type__desc muted">{t.description}</span>}
                        <span className="schedule-type__arrow" aria-hidden="true">&rarr;</span>
                      </button>
                    </li>
                  ))}
                </ul>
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
                    &larr; {step === 'details' ? 'Change time' : 'All meeting types'}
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
                  <form className="schedule-form" onSubmit={submit} noValidate={false}>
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
                    {questions.map((q) => {
                      const id = `schedule-q-${q.id}`
                      const value = form.answers[q.id] || ''
                      const set = (v: string) => setForm({ ...form, answers: { ...form.answers, [q.id]: v } })
                      const err = fieldErrors['question_' + q.id] || fieldErrors.booking_questions
                      const long = /textarea|long|paragraph/i.test(q.question_type)
                      const errId = `${id}-error`
                      const a11y = {
                        'aria-invalid': !!err,
                        'aria-describedby': err ? errId : undefined,
                      }
                      return (
                        <div className="schedule-field" key={q.id}>
                          <label htmlFor={id}>
                            {q.question}
                            {!q.required && <span className="muted"> (optional)</span>}
                          </label>
                          {q.question_answers.length > 0 ? (
                            <select
                              id={id}
                              className="form-control"
                              required={q.required}
                              {...a11y}
                              value={value}
                              onChange={(e) => set(e.target.value)}
                            >
                              <option value="">Choose&hellip;</option>
                              {q.question_answers.map((a) => (
                                <option key={a} value={a}>
                                  {a}
                                </option>
                              ))}
                            </select>
                          ) : long ? (
                            <textarea
                              id={id}
                              className="form-control"
                              rows={4}
                              maxLength={2000}
                              required={q.required}
                              {...a11y}
                              value={value}
                              onChange={(e) => set(e.target.value)}
                            />
                          ) : (
                            <input
                              id={id}
                              className="form-control"
                              type="text"
                              maxLength={2000}
                              required={q.required}
                              {...a11y}
                              value={value}
                              onChange={(e) => set(e.target.value)}
                            />
                          )}
                          {err && (
                            <p id={errId} className="schedule-field__error">
                              {err}
                            </p>
                          )}
                        </div>
                      )
                    })}
                    {questionsState === 'loading' && (
                      <p className="muted" role="status">
                        Loading booking questions&hellip;
                      </p>
                    )}
                    {questionsState === 'error' && (
                      <div className="schedule-notice schedule-notice--error" role="alert">
                        <p>The booking form couldn&rsquo;t load.</p>
                        <div className="schedule-form__actions">
                          <button type="button" className="btn btn-ghost" onClick={() => setQuestionsReload((n) => n + 1)}>
                            Try again
                          </button>
                          <a className="btn btn-outline" href={TIDYCAL_PUBLIC_URL} target="_blank" rel="noreferrer">
                            Book on TidyCal instead
                          </a>
                        </div>
                      </div>
                    )}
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
                        disabled={submitting || questionsState !== 'ready'}
                      >
                        {submitting ? 'Booking…' : 'Confirm booking'}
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
                      You&rsquo;re booked
                    </h3>
                    <p>
                      <strong>{booking.booking_type.title}</strong>
                      <br />
                      {formatDateTime(booking.starts_at, timeZone)} ({timeZoneLabel(timeZone)})
                    </p>
                    <p className="muted">A calendar invitation is on its way to {bookedEmail}.</p>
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
