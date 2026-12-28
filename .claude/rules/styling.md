---
paths:
  - "src/styles/**"
  - "src/layouts/**"
  - "src/components/**"
  - "src/pages/*.astro"
  - "astro.config.mjs"
---

# Styling and look

The site follows the app's "On air" look (`../tokio/.claude/rules/renderer.md`) and the `frontend-design` skill.

## Tokens and type

- Colors, radii, spacing and type sizes come from the app's `src/ui/styles/tokens.css`. Keep the shared names, values and order in sync; web-only tokens go below them. Use tokens instead of raw values.
- Type is Archivo (`wdth.css` of `@fontsource-variable/archivo`), imported in `Base.astro` and first in Starlight's `customCss`. Both heads preload its Latin file, imported with `?url` so the URL is the one the CSS asks for. Text is 400; labels, nav and buttons 500; titles and bold text 600. Only the hero's live numbers use the app's readout: `font-stretch: var(--stretch-readout)`, 700, `tabular-nums`.
- Dark only, like the app: in the docs, `DarkOnly.astro` replaces Starlight's `ThemeProvider` and `ThemeSelect`.
- Page styles are scoped with `:where()`, so they add no specificity, and a `site.css` rule such as `.prose ul` beats a page's `.services`. When they conflict, prefix the page's selector with the parent's class (`.prose .services`).

## Layout

- Layouts work at phone width with no horizontal scroll. Long text is `--content-width` wide (45rem), in the docs and on the About page alike, about 105 characters a line: the user chose the room for tables and screenshots over shorter lines.
- `Screenshot.astro` links each docs screenshot to its 2x file, readable on phones, and shows it at half its pixel size, the app's own size, or narrower to fit. Never enlarged, and never wider than the text: one that spreads past the column breaks the page's layout.
- Astro's WebP is lossless here (`image.service`): lossy WebP blurred the screenshots' small text and dulled the rose. Photos and other lossy images take `format: "avif"`; a lossless photo is several times bigger.
- Step numbers sit a little low on purpose: Archivo's digits ride about 0.075em high, so the docs' `<Steps>` bullets and the landing's timeline are nudged down to center them.
- **Starlight's own parts** are restyled with plain (unlayered) rules in `starlight.css`, which win over its `@layer starlight.*` styles:
  - The pagination keeps two fixed columns, so a lone "Previous" or "Next" takes half the width. "On this page" keeps the left sidebar's width, with the content centered between the two.
  - The header's search sits in its middle (the user's call) from 50rem up, between two equal columns.
  - From 72rem up, where they fit beside it, the site header's links come before the GitHub icon (`DocsLinks.astro`); narrower, and in the phone menu, the sidebar's More group has them.
  - Bold UI names in a table's first column don't wrap (the user's call), from 50rem up: on phones a long Spanish name would push its table past the screen.
- Code blocks use Expressive Code's plain frame for every language (`expressiveCode.defaultProps.frame`): its terminal frame draws window dots.
- Icons: `Icon.astro` draws line icons inline, and the brand icons (`github`, `apple`, `linux`) from Simple Icons (CC0). Add new ones there instead of adding an icon package. Don't import from `@astrojs/starlight/components` outside the docs: it brings Starlight's whole stylesheet to the page.
- Ship no client framework: small processed `<script>` tags in `.astro` files are fine.
- Animations respect `prefers-reduced-motion`. `site.css` handles it globally, delays included, so staggered entrances show at once.
- **Local caches:** after changing the image service's options, delete `node_modules/.astro/assets/` before a build, since its key leaves them out. After changing Expressive Code or Markdown options, delete `node_modules/.astro/data-store.json`. CI starts without either.

## Look

It must not look generated:

- No pill tags or badges, no uppercase "eyebrow" labels, no meta lines joined with middle dots. Say it in a sentence instead.
- No colored shadows on buttons, no gradient text, no shadows on cards, no fake window chrome.
- No grids of identical cards with an icon in a tinted square and a "Learn more →" link. Show features as rows with a concrete example (a template, a chat command, a URL, the app's own rows), and link the title.
- Prefer real content over decoration: actual commands, file names, event names and settings from the app. Mono is for code only. Descriptions are a few words, as in the app.
- One Ink surface. Panels (`--background-tertiary`, radius 8, a `--border` hairline) only hold grouped content, like the hero's Activity rail, the feature examples and the download cards. Controls take radius 6, the hero's window 10.
- Rose means LIVE or "do this": the tally and the LIVE dot, primary buttons, links, selection and focus, never a border, frame or decoration. Text on rose buttons, the skip links included, is white, on the strong rose (`--accent-strong`) for its contrast.
- The tally, the app's rose line at the top's center, only appears on the hero's picture of the app while LIVE. The site itself isn't live.
- Plain is not the goal: the soft rose washes behind the hero and the closing section stay, subtle.
- A wash is a radial gradient of `--wash`: solid colors mixed into the Ink, eased to end flat. See-through rose this faint draws dark rings, since the browser's rounding takes its green and blue, and a linear fade to a hard stop draws a line. The user rejected a grain over the washes to hide either.
