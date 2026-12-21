# schedule-api

A small server-side proxy that lets the Schedule page (`/schedule`) show TidyCal
availability and create bookings without exposing the TidyCal API token in the
browser. It has no dependencies and runs on Node 22+.

| Method | Path | What it returns |
| --- | --- | --- |
| GET | `/booking-types` | Public, enabled, free booking types |
| GET | `/booking-types/:id` | One booking type |
| GET | `/booking-types/:id/timeslots?starts_at=…&ends_at=…` | Open times in UTC (range ≤ 45 days, within the type's booking window; never cached by browsers) |
| GET | `/booking-types/:id/questions` | The booking form's questions |
| POST | `/booking-types/:id/bookings` | Books a time: `{ starts_at, name, email, timezone, booking_questions?, recaptcha_token? }` |

## Settings (environment variables)

| Name | Required | Purpose |
| --- | --- | --- |
| `TIDYCAL_TOKEN` | yes | TidyCal personal access token (TidyCal → Integrations → Advanced → Manage API keys). Keep it in Secret Manager. |
| `ALLOWED_ORIGINS` | no | Comma-separated origins allowed to call the API. Default `https://www.scottcl.com,https://scottcl.com`. Add `http://localhost:5173` for local development. |
| `RECAPTCHA_SECRET` | yes | reCAPTCHA v3 secret for the site key the website already uses. Bookings need a valid token with action `schedule`; without this secret every booking is refused. |
| `RECAPTCHA_DISABLED` | no | Set to `true` only for local development to accept bookings without reCAPTCHA. Never set it in production. |
| `RECAPTCHA_MIN_SCORE` | no | Minimum reCAPTCHA score, default `0.5`. |
| `TRUSTED_PROXY_HOPS` | no | Number of your own proxies (such as a load balancer) in front of the function, used to find the client IP for per-client rate limits. Default `0` (deployed directly). |

## Deploy to Google Cloud Functions

The website calls `https://us-central1-nichecloud-email-services.cloudfunctions.net/scheduleApi`
by default (this host is already allowed by the site's Content-Security-Policy).
To use another URL, set `VITE_SCHEDULE_API_URL` when building the site and add its
host to `connect-src` in `index.html`.

Run these from the **repository root**. `--source functions/schedule-api` tells
gcloud which folder to upload; without it gcloud uploads the current folder and
the build fails with `function.js does not exist`.

**Git Bash, macOS or Linux**

```sh
# once: store the TidyCal token and the reCAPTCHA secret key as secrets
printf '%s' "<your TidyCal token>" | gcloud secrets create tidycal-token --data-file=- --project nichecloud-email-services
printf '%s' "<your reCAPTCHA v3 secret key>" | gcloud secrets create recaptcha-secret --data-file=- --project nichecloud-email-services

# once: let the function's runtime service account read those secrets
SA="$(gcloud projects describe nichecloud-email-services --format='value(projectNumber)')-compute@developer.gserviceaccount.com"
for s in tidycal-token recaptcha-secret; do
  gcloud secrets add-iam-policy-binding "$s" --project nichecloud-email-services \
    --member "serviceAccount:$SA" --role roles/secretmanager.secretAccessor
done

# deploy
gcloud functions deploy scheduleApi \
  --gen2 \
  --project nichecloud-email-services \
  --region us-central1 \
  --runtime nodejs24 \
  --source functions/schedule-api \
  --entry-point scheduleApi \
  --trigger-http \
  --allow-unauthenticated \
  --max-instances 1 \
  --set-secrets TIDYCAL_TOKEN=tidycal-token:latest,RECAPTCHA_SECRET=recaptcha-secret:latest \
  --set-env-vars RECAPTCHA_MIN_SCORE=0.5
```

**PowerShell** (line continuation is a backtick, not a backslash)

```powershell
gcloud functions deploy scheduleApi `
  --gen2 `
  --project nichecloud-email-services `
  --region us-central1 `
  --runtime nodejs24 `
  --source functions/schedule-api `
  --entry-point scheduleApi `
  --trigger-http `
  --allow-unauthenticated `
  --max-instances 1 `
  --set-secrets "TIDYCAL_TOKEN=tidycal-token:latest,RECAPTCHA_SECRET=recaptcha-secret:latest" `
  --set-env-vars RECAPTCHA_MIN_SCORE=0.5
```

Check it afterwards (should list your meeting types):

```sh
curl https://us-central1-nichecloud-email-services.cloudfunctions.net/scheduleApi/booking-types
```

`--max-instances 1` matters: the cache, its invalidation after bookings and the
request budgets live in memory, so a single instance keeps them consistent and
keeps total TidyCal calls under the account's 60-per-minute limit. A personal
booking page needs no more than one instance.

If the contact form's email service already stores the reCAPTCHA secret in Secret
Manager, point `RECAPTCHA_SECRET` at that secret instead of creating a new one.

The handler is a plain `(req, res)` function, so it also runs on other Node hosts
that provide an Express-style request and response.
