---
paths:
  - "src/i18n/**"
  - "src/content/i18n/**"
  - "src/content/docs/es/**"
  - "src/content/docs/pt/**"
  - "src/pages/es/**"
  - "src/pages/pt/**"
  - "src/components/LanguageMenu.astro"
  - "astro.config.mjs"
---

# Languages

English is at the root URLs, Spanish under `/es/` and Brazilian Portuguese under `/pt/`, with the same paths after the prefix.

## The translations

- Neutral Latin American Spanish with `tú` and Brazilian Portuguese with "você", their words in `../tokio/.claude/rules/i18n-words.md`, and the app's `humanizer` skill (`../tokio/.claude/skills/humanizer/SKILL.md`) on every sentence.
- UI names in bold are the app's own, looked up by key: `en.json` → key → `es-419.json` or `pt-BR.json`, in `../tokio/src/common/i18n/locales/`.
- Internal links start with `/es/` or `/pt/`, and anchors follow the page's own headings' slugs, accents kept.
- A translated page keeps its English page's sections, components and screenshots.

## How it works

- `src/i18n/languages.mjs` lists the languages, and `astro.config.mjs` makes Starlight's `locales` from it. Starlight then writes Astro's `i18n` config (setting both is a build error), so `Astro.currentLocale` is the page's language everywhere.
- Spanish's `lang` is `es`, not `es-419`: Starlight finds its built-in Spanish UI only for `es`, and the sitemap rejects `es-419`. Portuguese's is `pt`, so a browser in either Portuguese opens it.
- **Pages outside the docs** read their words with `textOf(langOf(Astro.currentLocale))` from `src/i18n/<lang>.json`, and their links go through `localize`. Texts with a link, `<strong>` or `<code>` are HTML, rendered with `set:html`, and `fill` fills their `{name}`s. A key missing from another language's file fails `astro check`.
- **The other languages' routes:** `src/pages/<code>/<page>.astro` renders `../<page>.astro`, which reads its language from the URL. A new page gets one in each.
- **Starlight's own UI** comes in every language built in, and `src/content/i18n/<code>.json` overrides what clashes with the app's voice. The sidebar's items are slugs, so each shows its page's title in its language; groups and links take `translations`.
- **Screenshots:** `Screenshot` shows `screenshots/<code>/<name>.png` on that language's pages, or the English file while it's missing.
- **Detection:** `detect.mjs` runs inline in every head, after the canonical and hreflang links.
  - A language picked in `LanguageMenu` (`localStorage`) wins. Without one, an English page entered from outside the site opens in the browser's first language the site has, by base subtag.
  - Other languages' pages never move without a pick, and links inside the site never apply the browser rule.
  - Only a page whose canonical path is the address bar's moves, so the 404 never does.
- **`LanguageMenu`** is a `<details>`, so it opens without JavaScript, in `Header.astro` and as Starlight's `LanguageSelect`. In the docs' phone menu it opens upward. On phones, About joins the header links hidden there to make room for it.

## Adding a language

An entry in `languages.mjs`, `src/i18n/<code>.json` and its line in `index.ts`, `src/pages/<code>/`, the docs in `src/content/docs/<code>/docs/`, the screenshots in `screenshots/<code>/` (from the app's screenshot script), and a `translations` entry per sidebar group and link.
