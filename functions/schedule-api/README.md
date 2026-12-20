# schedule-api

A small server-side proxy that lets the Schedule page (`/schedule`) show TidyCal
availability and create bookings without exposing the TidyCal API token in the
browser. It has no dependencies and runs on Node 20+.

| Method | Path | What it returns |
| --- | --- | --- |
| GET | `/booking-types` | Public, enabled, free booking types |
| GET | `/booking-types/:id` | One booking type |
| GET | `/booking-types/:id/timeslots?starts_at=…&ends_at=…` | Open times in UTC (range ≤ 45 days) |
| GET | `/booking-types/:id/questions` | The booking form's questions |
| POST | `/booking-types/:id/bookings` | Books a time: `{ starts_at, name, email, timezone, booking_questions?, recaptcha_token? }` |

## Settings (environment variables)

| Name | Required | Purpose |
| --- | --- | --- |
| `TIDYCAL_TOKEN` | yes | TidyCal personal access token (TidyCal → Integrations → Advanced → Manage API keys). Keep it in Secret Manager. |
| `ALLOWED_ORIGINS` | no | Comma-separated origins allowed to call the API. Default `https://www.scottcl.com,https://scottcl.com`. Add `http://localhost:5173` for local development. |
| `RECAPTCHA_SECRET` | no | reCAPTCHA v3 secret for the site key the website already uses. When set, bookings need a valid token with action `schedule`. |
| `RECAPTCHA_MIN_SCORE` | no | Minimum reCAPTCHA score, default `0.5`. |

## Deploy to Google Cloud Functions

The website calls `https://us-central1-nichecloud-email-services.cloudfunctions.net/scheduleApi`
by default (this host is already allowed by the site's Content-Security-Policy).
To use another URL, set `VITE_SCHEDULE_API_URL` when building the site and add its
host to `connect-src` in `index.html`.

```sh
# once: store the token as a secret
printf '%s' "<your TidyCal token>" | gcloud secrets create tidycal-token --data-file=-

# deploy (from this folder)
gcloud functions deploy scheduleApi \
  --project nichecloud-email-services \
  --region us-central1 \
  --runtime nodejs20 \
  --trigger-http \
  --allow-unauthenticated \
  --entry-point scheduleApi \
  --set-secrets TIDYCAL_TOKEN=tidycal-token:latest \
  --set-env-vars RECAPTCHA_MIN_SCORE=0.5
```

Add `--set-secrets RECAPTCHA_SECRET=<secret-name>:latest` to turn on reCAPTCHA checks.

The handler is a plain `(req, res)` function, so it also runs on other Node hosts
that provide an Express-style request and response.
