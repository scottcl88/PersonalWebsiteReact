import { useEffect, useRef, useState } from 'react'

const TIDYCAL_EMBED_SRC = 'https://asset-tidycal.b-cdn.net/js/embed.js'
const TIDYCAL_PATH = 'scottcl'
const TIDYCAL_FALLBACK_URL = 'https://tidycal.com/scottcl'

type EmbedState = 'loading' | 'ready' | 'error'

export default function SchedulePage() {
  const slotRef = useRef<HTMLDivElement>(null)
  const [state, setState] = useState<EmbedState>('loading')

  useEffect(() => {
    let cancelled = false

    const mount = () => {
      if (cancelled) return
      const slot = slotRef.current
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const TidyCal = (window as any).TidyCal
      if (!slot || typeof TidyCal?.init !== 'function') {
        setState('error')
        return
      }
      // Create the container imperatively so TidyCal can replace it with its
      // iframe without fighting React's reconciliation of `slot`.
      const el = document.createElement('div')
      el.dataset.path = TIDYCAL_PATH
      slot.appendChild(el)
      TidyCal.init(el)
      setState('ready')
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    if ((window as any).TidyCal) {
      mount()
      return
    }

    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${TIDYCAL_EMBED_SRC}"]`
    )
    if (existing) {
      existing.addEventListener('load', mount)
      existing.addEventListener('error', () => !cancelled && setState('error'))
      return
    }

    const script = document.createElement('script')
    script.src = TIDYCAL_EMBED_SRC
    script.async = true
    script.onload = mount
    script.onerror = () => !cancelled && setState('error')
    document.body.appendChild(script)

    return () => {
      cancelled = true
    }
  }, [])

  return (
    <div className="schedule page">
      <div className="container">
        <span className="eyebrow">Schedule</span>
        <h1 className="section-heading">Schedule time with me</h1>
        <p className="lead">
          Pick a meeting length and choose a time that fits your day. Your
          booking is confirmed instantly on my calendar.
        </p>

        <div className="schedule-card">
          {state === 'loading' && (
            <p className="muted schedule-loading" role="status">
              Loading calendar&hellip;
            </p>
          )}

          <div ref={slotRef} className="tidycal-slot" />

          {state === 'error' && (
            <div className="schedule-fallback">
              <p className="muted">
                The booking calendar couldn&rsquo;t load inline.
              </p>
              <a
                className="btn btn-primary"
                href={TIDYCAL_FALLBACK_URL}
                target="_blank"
                rel="noreferrer"
              >
                Open my scheduling page
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
