# AGENTS.md

## Project

The website for Tokio at `https://tokio.ialfaro.com`: a landing page, a download page, the official overlays, the docs and an about/legal page, in English, Spanish and Brazilian Portuguese.

Tokio itself is an Electron desktop app that connects to TikTok, Twitch, YouTube and Kick LIVEs, any of them at once, and reacts to their events. It lives in `tokio-app/tokio` (locally `../tokio`) and has its own `AGENTS.md`.

Stack: Astro 7, Starlight, TypeScript (strict), Yarn 1, Node >= 24. The site is static and deployed to GitHub Pages from `tokio-app/website`.

## Commands

```sh
yarn dev           # dev server at http://localhost:4321
yarn build         # astro check + astro build into dist/
yarn preview       # serve dist/
yarn typecheck     # astro check
yarn format        # prettier --write .
yarn format:check  # prettier --check . (CI runs this)
```

Verify a change with `yarn build` and `yarn format:check`, and a layout change at phone width too (375px, in `yarn dev`).

## Agent models

- **Planning:** Opus 5.6 at high effort. Be 90–95% confident in the plan before implementing or handing off; otherwise keep reading code or ask the user.
- **Implementation subagents:** Sonnet 5.6 at high effort for well-scoped changes that follow existing patterns (a new docs page, a new section on a page). Otherwise Opus 5.6: medium effort for moderate tasks, high for complex or cross-cutting ones (the release fetching, the deploy workflow, licensing text).

## Layout

- `src/pages/`: the pages outside the docs (landing, download, overlays, report, about), and `es/` and `pt/`, the other languages' routes
- `src/content/docs/`: the docs in `docs/`, the other languages' in `es/docs/` and `pt/docs/`, and `404.md`; `src/content/i18n/`: Starlight's texts the site overrides
- `src/i18n/`: the languages (`languages.mjs`), the words of the pages outside the docs (`en.json`, `es.json`, `pt.json`), their helpers (`index.ts`) and the script that opens the visitor's language (`detect.mjs`)
- `src/layouts/Base.astro`: the layout of the pages outside the docs
- `src/components/`: the site's parts. For the docs: `Screenshot`, `Flow` (what runs where), `GameShelf` (the games' cards), `ModDownload` (a mod's file), and `DocsHead`, `DocsLinks`, `DarkOnly` in place of Starlight's
- `src/lib/`: what the build reads from GitHub, Tokio's and the mods' releases (`release.ts`) and the overlays' catalog (`overlays.ts`), and the visitor's system (`os.ts`)
- `src/styles/`: `tokens.css` (everywhere), `site.css` (the pages outside the docs), `starlight.css` (the docs)
- `src/assets/`: images Astro processes, with the docs' screenshots in `screenshots/` (the other languages' in `screenshots/es/` and `screenshots/pt/`) and the app's drawings of the games in `games/`
- `public/`: served as is
- `astro.config.mjs`: the site's URL, Starlight and the docs' sidebar

Generated, don't edit: `dist/`, `.astro/`.

## Topic rules

Notes for one area live in `.claude/rules/`. Claude Code loads each one when it reads or edits a file its `paths` match; read one directly when planning across areas.

**Other agents:** these rules don't load on their own. Before you read or edit files a rule's `paths` match, read that rule.

- `docs.md`: where docs pages go, how they're written, their pictures, and the app facts to keep exact
- `games-pages.md`: the games' pages, what a new one takes, and the anchors the app links to
- `languages.md`: the site's languages, and how the translations are written
- `landing.md`: the landing page's rows, its hero and its timeline
- `styling.md`: tokens, type, layout, Starlight's restyled parts, and the look
- `downloads.md`: the releases the build reads, the download links, and rebuilds
- `overlays-page.md`: the overlays page and the catalog it reads
- `report.md`: the report page and the API it sends to

When a change alters what a rule says, update the rule with it. The Writing section of the app's `sync-docs` skill (`../tokio/.claude/skills/sync-docs/SKILL.md`) says what a rule holds.

## Skills

Skills live in `.claude/skills/<name>/SKILL.md`. Claude Code offers each one as `/<name>` and loads it when a task matches its description.

**Other agents:** before doing one of these tasks, read its `SKILL.md`.

- `frontend-design`: the visual direction for new or reshaped pages (Anthropic's skill, Apache-2.0, vendored as published, like the app's copy)
- `modern-web-guidance`: current HTML, CSS and browser APIs, with Tokio's browser targets (GoogleChrome v1.0.2, Apache-2.0, guides vendored as published, the same copy as the app's). It reads them from its folder: never run its CLI, which reports usage to Google.

## Conventions

- Every change lands in every language in the same commit: a docs page and its `es/` and `pt/` copies, `en.json`, `es.json` and `pt.json`.
- URLs end with a slash (`trailingSlash: "always"`), in internal links too: `/docs/install/`. Keep existing ones stable, since links from elsewhere point at them: a page that joins another leaves its address in `redirects` (`astro.config.mjs`).
- Pages outside the docs use `Base.astro` and the classes in `site.css`, with page-specific styles in the page's scoped `<style>`.
- Prettier with `prettier-plugin-astro`: 2-space indent, double quotes, semicolons, trailing commas. Run `yarn format` on files you touch; lint-staged runs Prettier at commit.
- Commits follow [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `docs:`). commitlint enforces this in a husky hook, so don't bypass hooks.
- `dev` is the primary branch, GitHub's default, as in the app: branch from it, open pull requests against it with the sections of `.github/pull_request_template.md`, and merge them with a merge commit. `ci.yml` runs `yarn format:check` and `yarn build` on them and on `dev`.

## Deployment

- Only `main` is published, and it moves only when the user asks (the user's call): to `dev`'s commit, with `git push origin dev:main`, never a merge. Pages about something Tokio hasn't released wait on `dev` for its release.
- GitHub Pages via Actions (`deploy.yml`), which runs `yarn format:check` and `yarn build` first, so a format or type error blocks the deploy.
- `deploy.yml` builds and deploys only on `main`. Started on another branch, as a release's `repository_dispatch` is (the default one), it starts itself again on `main`: GitHub Pages knows a deploy by its commit, and a second one of the same commit from another branch says success and keeps the old pages (actions/deploy-pages#383).
- GitHub's rule "Main and dev" (Settings → Rules) requires `ci.yml`'s `checks` job by its name: rename it in both places.
- `public/CNAME` (`tokio.ialfaro.com`) and `site` in `astro.config.mjs` must match. Don't remove `CNAME` and don't set `base`.

## Licensing

- The website's source is MIT (`LICENSE`), except two vendored skills under Apache-2.0, each with its license beside it: `.claude/skills/frontend-design/` and `.claude/skills/modern-web-guidance/`.
- The site self-hosts the Archivo typeface (`@fontsource-variable/archivo`, as in the app), under the SIL OFL 1.1, the copyleft exception the user approved: it allows bundling with any software. The About page's "This website" section names it; keep that.
- Use no platform's logo or branding, except in the hero's picture of the app, whose tabs show the logos the app does (the user's call): Font Awesome Free's TikTok, Twitch and YouTube (CC BY 4.0) and Simple Icons' Kick (CC0). "This website" credits them; keep that.
- The About page must keep stating Tokio's license (MIT, except the LGPL-3.0-only `drm-v2.ts`), that it connects to TikTok LIVE through `@tokioapp/connector` (MIT), the copyright (`© 2026 Italo Alfaro and contributors`), the no-warranty notice and where to get the source.
- `about.services` in `src/i18n/<lang>.json` mirrors the Services list in the app's `THIRD_PARTY_NOTICES.md`. Keep them in sync.
- Tokio is not affiliated with TikTok, ByteDance, Twitch, YouTube, Google or Kick. Keep that notice in the footer and on the About page.
- Check licenses when adding or upgrading a dependency. Ask before adding anything copyleft (GPL, AGPL, LGPL, MPL, CC BY-SA), including fonts and icon sets.

## Dependencies

- `@emnapi/core` and `@emnapi/runtime` are dev dependencies only because `@astrojs/check` loads a WASM build of `astro2tsx` that needs them as peers, and Yarn 1 doesn't install peers. Without them `astro check` asks to install `@astrojs/check` and checks nothing. Keep them until that's fixed upstream.
- Keep `typescript` on 5.x or 6.x: `astro check` refuses TypeScript 7.
- `resolutions` in `package.json` force `css-select` 7 and `css-what` 8 onto `svgo`, which still asks for versions with security alerts (the user's call). Drop them once its own ranges cover fixed ones.
