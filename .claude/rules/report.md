---
paths:
  - "src/pages/report.astro"
  - "src/lib/report.ts"
---

# The report page

`/report/` turns a problem or a request into an issue in `tokio-app/tokio`, for people without a GitHub account (the user's call). It sends to `POST /v1/reports` of `../tokio-api`, whose `API.md` has the fields, the limits and the errors: change both together.

- **Continue on GitHub** is a plain form submit to GitHub's `issues/new`, so it works without JavaScript and when the API is down. The fields' `name`s are the ids in the app's `.github/ISSUE_TEMPLATE/`, and `data-field` is the API's name for each.
- Cloudflare's Turnstile script loads on the form's first focus, never on arrival, as the About page's privacy text says. Its site key is public and only works on the site's own hostname; `yarn dev` uses Cloudflare's test key, which always passes.
- `yarn dev` sends to `http://localhost:8787`, tokio-api's `yarn dev`.
- A token works once, so every try resets the widget.
