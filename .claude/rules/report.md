---
paths:
  - "src/pages/report.astro"
  - "src/lib/report.ts"
---

# The report page

`/report/` turns a problem or a request into an issue in `tokio-app/tokio`, for people without a GitHub account (the user's call). It sends to `POST /v1/reports` of `../tokio-api`, whose `API.md` has the fields, the limits and the errors: change both together.

- **As few words as work** (the user's call: "too much wording"). The headline is the choice, the questions are the fields' placeholders (each also its `aria-label`), and limits show only when something breaks them. No hints, no column that explains.
- **Continue on GitHub** is a plain form submit to GitHub's `issues/new`, so it works without JavaScript and when the API is down. The fields' `name`s are the ids in the app's `.github/ISSUE_TEMPLATE/`, and `data-field` is the API's name for each.
- Cloudflare's Turnstile script loads on the form's first focus, never on arrival, as the About page's privacy text says. Its site key is public and only works on the site's own hostname; `yarn dev` uses Cloudflare's test key, which always passes.
- `yarn dev` sends to `http://localhost:8787`, tokio-api's `yarn dev`.
- The logs go in the public issue, as text (the user's call: no storage of our own). The page reads only `report.txt` from the .zip of Tokio's **Export logs**, which has no names. Older versions' exports have names and no such file, so it refuses them: never fall back to their other files.
- Images and a video go to a private repository, never to the issue (the user's call): nobody can clean a name out of a screenshot, and a stranger's picture would show under Tokio's name. The page draws each one again as a JPEG, which drops a photo's hidden data. The API's limits are repeated in `readMedia`.
- The versions listed are the 10 newest releases, read at build time: each release builds the site again. "Older" and "I don't know" go to the issue in English.
- The dropdowns are plain `<select>`s styled with `appearance: base-select`, so they need no script. Firefox opens its own list.
- A token works once, so every try resets the widget.
