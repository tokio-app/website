---
paths:
  - "src/content/docs/**"
  - "src/components/Screenshot.astro"
  - "src/components/Flow.astro"
  - "src/assets/screenshots/**"
---

# The docs

## Where pages go

- The docs live in `src/content/docs/docs/` so their URLs start with `/docs/`: files directly in `src/content/docs/` take root URLs and clash with `src/pages/`, but for `404.md`, `es/` and `pt/`.
- `404.md` speaks every language: GitHub Pages serves the root `404.html` for every missing path. The build warns that `[...slug]` can't render `/404`, and makes an unlinked `/es/404/` and `/pt/404/`; all harmless.
- A new page needs an entry in the `sidebar` (`astro.config.mjs`), which follows the app (the user's call): **Features** in its sidebar's order, **Tools** in its Tools page's order. A page keeps its path when it moves between groups, so `guides/adding-an-overlay` sits in Getting started.
- A page that belongs to another sits under it as a child (the user's call): each game's page under Games, and the Overlay Studio editor, labeled **Editor**, under Overlay Studio. Its sidebar item takes `attrs: { class: "child" }`, which `starlight.css` indents. Not a nested group: that would make the parent a heading that isn't a link, and put the group's inner labels in the pages' previous and next links.

## Writing

- These docs are the full reference for Tokio; the app's `README.md` only sums them up. When the app changes, update them and the landing page. Check facts against the app's code, and don't describe behavior you haven't confirmed.
- Plain, user-facing English, in the app's tone: short sentences, second person, UI names in **bold** (**Settings → Overlay server**). No Tokio versions.
- User pages show, then tell: one sentence of what the feature does, then its picture. `<Steps>` are for doing, `<Tabs>` for choosing (a system, a music provider, a streaming app), tables for looking things up, and collapsed `<details>` for troubleshooting, limits and other rare cases. A paragraph is at most two short sentences, and the text names what to click instead of describing the screenshot.
- Each fact has one home, and other pages link to it:
  - Games holds what every game shares (`.claude/rules/games-pages.md`).
  - Overlay Studio's editor, with its keyboard shortcuts, is on `overlay-studio-editor.mdx`. Overlay Studio keeps the how-to.
  - Fonts and sound on Adding an overlay holds what every overlay shares: a font must be installed on the computer that runs the streaming app, and a browser tab needs a click before an overlay plays sound.
  - Chat commands lists what viewers can type, one table per feature, and links each feature's section, which stays the full reference: change both together.
- Starlight doesn't check anchors, so a renamed heading breaks its links silently. Before renaming one, search the docs for its slug in every language, and the app. Keep `#features` on the Introduction (`#funciones` in Spanish, `#recursos` in Portuguese, `home.docsFeaturesAnchor`): the landing page links there.

## Pictures

- The screenshots come from the app's `drive-app` skill (`scripts/screenshots.mjs`), with made-up viewers: retake them there, in every language, when a page they show changes. Each is a crop of what its section describes, shown with `<Screenshot name="<file name>" alt="..." />` on a line of its own after the text it shows. An unknown name fails the build.
- They're the loud element, and everything around them stays quiet: no markers, badges or captions. A tight crop points at what to click.
- `Flow` draws only what has no screen (how Tokio sits between TikTok and your stream, a streaming app on another computer): stops on a hairline track, with the LIVE dot as its only color.

## App facts to keep exact

- The overlay address `http://tokio-app.local:37891/<overlay-id>/`, the WebSocket `ws://localhost:37891/?id=<id>`, the event names (`tokio:event:*`), and the default chat commands (`!play`, `!next`, `!last`, `!revoke`).
- Connecting to TikTok needs the user's own Euler Stream API key (free account, pasted in **Settings → TikTok LIVE**). Never suggest a shared key, and don't write Euler's rate limits: they can change at any time. Link `https://www.eulerstream.com`, `/register` and `/pricing`.
- TikTok and YouTube connect only once the LIVE has started; Twitch and Kick can connect before.
- The overlay developer docs describe `info.yaml`, `config.yaml` (`OverlayConfigSchema` in the app's `src/common/schemas/overlay.ts`), the `<script id="tokio-setup">` block and the `@tokioapp/overlay` package (`../tokio-event-loader`): update them when those change. Overlays can be plain HTML or use any framework: give framework users the build requirements (relative asset paths, YAML files next to the built `index.html`, the `tokio-setup` block in the HTML template).
