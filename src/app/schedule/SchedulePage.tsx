import { useEffect, useRef, useState } from 'react'

const TIDYCAL_EMBED_SRC = 'https://asset-tidycal.b-cdn.net/js/embed.js'
const TIDYCAL_PATH = 'scottcl'
const TIDYCAL_FALLBACK_URL = 'https://tidycal.com/scottcl'

type EmbedState = 'loading' | 'ready' | 'error'

export default function SchedulePage() {
  const containerRef = useRef<HTMLDivElement>(null)
  const [state, setState] = useState<EmbedState>('loading')

  useEffect(() => {
    let cancelled = false

    const initEmbed = () => {
      const el = containerRef.current
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const TidyCal = (window as any).TidyCal
      if (el && typeof TidyCal?.init === 'function') {
        TidyCal.init(el)
        if (!cancelled) setState('ready')
      } else if (!cancelled) {
        setState('error')
      }
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    if ((window as any).TidyCal) {
      initEmbed()
      return
    }

    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${TIDYCAL_EMBED_SRC}"]`
    )
    if (existing) {
      existing.addEventListener('load', initEmbed)
      existing.addEventListener('error', () => !cancelled && setState('error'))
      return
    }

    const script = document.createElement('script')
    script.src = TIDYCAL_EMBED_SRC
    script.async = true
    script.onload = initEmbed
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

          <div
            ref={containerRef}
            className="tidycal-embed"
            data-path={TIDYCAL_PATH}
            aria-busy={state === 'loading'}
          />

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
