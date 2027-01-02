---
paths:
  - "src/lib/overlays.ts"
  - "src/pages/overlays.astro"
---

# The overlays page

- `/overlays/` lists the official overlays from the catalog `tokio-app/overlays` (`../tokio-overlays`) publishes with every release, `releases/latest/download/overlays.json` (its format is in that repo's `README.md`). `getOverlays()` reads it once per build, with no API call.
- It returns `null` when the catalog can't be read, and the page links to the overlays' latest release instead. Entries that don't validate, or whose zip or preview isn't under `https://github.com/tokio-app/overlays/releases/download/`, are left out. Schema 1 is the format read; a new schema renames or removes fields, and the site must then read both.
- An entry's optional `translations` are its `description`'s, by language code, as Tokio shows them too. Without one, the English shows.
- An entry's optional `platforms` is read as Tokio's `CatalogOverlaySchema` does: missing means every platform, unknown names are dropped, and a value that isn't a list of strings leaves the entry out. A card names the platforms only when it leaves one out.
- Previews go through `getImage`, so they're resized and served from this site. Astro checks every redirect against `image.remotePatterns` (`astro.config.mjs`), and GitHub redirects downloads to `release-assets.githubusercontent.com`, so both hosts are allowed. A preview that fails shows a placeholder instead of failing the build.
- Don't show an overlay's URL on the page: Tokio generates it, and streamers copy it from the gallery.
- Local rebuilds may warn "An error was encountered while revalidating a cached remote asset". It's harmless: Astro 7.4 revalidates without the image config, so it rejects GitHub's redirect and keeps the cached preview. CI has no cache. Don't loosen `remotePatterns` for it.
