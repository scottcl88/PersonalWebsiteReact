# scottcl.com

The source for [scottcl.com](https://www.scottcl.com), the portfolio of Scott Lewis: senior full-stack software developer, former development team lead, and advocate for AI-assisted development with guardrails.

[Website](https://www.scottcl.com) · [Work](https://www.scottcl.com/portfolio) · [AI](https://www.scottcl.com/ai) · [Resume](https://www.scottcl.com/resume) · [Schedule a call](https://www.scottcl.com/schedule) · [LinkedIn](https://www.linkedin.com/in/sclewis1)

## What's here

- **Portfolio site**: a React and TypeScript single-page app with light and dark themes.
- **Pre-rendered pages**: a post-build step renders each inner page to static HTML with its own title, description, preview image, and structured data, so search engines and AI crawlers can read it without JavaScript.
- **Custom booking page**: visitors choose a phone call or video meeting, a length, and a time in their own time zone. Meeting types and open times come live from TidyCal.
- **Booking API**: a small Node.js proxy with no dependencies, on Google Cloud Functions. It keeps the TidyCal token on the server, validates every request, checks reCAPTCHA, limits request rates, and caches responses.

## How it fits together

```mermaid
flowchart LR
  Visitor --> Site["React site on AWS Amplify"]
  Site -->|booking| Proxy["schedule-api on Google Cloud Functions"]
  Proxy --> TidyCal["TidyCal API"]
  Site -->|contact form| Email["Email service on Google Cloud Functions"]
  Site -->|resume files and skills data| Blob["Azure Blob Storage"]
```

## Built with

| Area | Tools |
| --- | --- |
| Front end | React 18, TypeScript, React Router, Vite, Sass |
| Booking API | Node.js, Google Cloud Functions, TidyCal API, reCAPTCHA v3 |
| Hosting | AWS Amplify, Azure Blob Storage |
| Testing | Vitest, Testing Library, Playwright |

## Run it locally

Requires Node.js 22 or later.

```sh
npm ci
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the development server |
| `npm test` | Runs the unit and component tests, including the booking API's |
| `npm run build` | Builds the site into `build/` and pre-renders each page |
| `npm run test:smoke` | Runs the Playwright smoke tests against the live site; set `BASE_URL` to test another copy |

The built site in `build/` is committed, so run `npm run build` and include the result with any change to the site.

By default the booking API accepts requests only from scottcl.com. To run your own copy, see [functions/schedule-api](functions/schedule-api/README.md).

## Project layout

```text
src/app/                 pages, shared components, and page metadata (seo.ts)
functions/schedule-api/  booking API and its tests
scripts/prerender.mjs    renders each page to static HTML after the build
public/                  robots.txt, sitemap.xml, llms.txt, icons, preview images
tests/                   Playwright smoke tests
```

## AI-assisted development

I build this site with AI tools and review what they produce. [AGENTS.md](AGENTS.md) sets the rules AI assistants follow here, and [scottcl.com/ai](https://www.scottcl.com/ai) explains how I approach it.

## Security

Please report security issues privately, as described in [SECURITY.md](SECURITY.md).

## License

Copyright (c) 2026 scottcl88. All rights reserved. The code is public to read, but no license is granted to use, copy, or modify it. See [LICENSE](LICENSE).
