---
paths:
  - "src/lib/release.ts"
  - "src/lib/os.ts"
  - "src/components/DownloadButton.astro"
  - "src/components/DownloadTable.astro"
  - "src/components/ModDownload.astro"
  - "src/pages/download.astro"
  - ".github/workflows/deploy.yml"
---

# Downloads and releases

- `getLatestRelease()` (`src/lib/release.ts`) fetches Tokio's latest published release once per build, with `GITHUB_TOKEN` when set. It returns `null` when GitHub can't be reached; pages must still build and work then, with every card linking to the latest release's page.
- `DOWNLOADS` is one card per system, each the app's own package: the setup on Windows, a zip per Mac architecture, the AppImage on Linux. Tokio has no separate installer.
- The files are matched by suffix, since their names carry the version. Those names come from `artifactName` in the app's `electron-builder.yml` and the upload paths in its `build-app.yml`: change `DOWNLOADS` with them.
- `DownloadButton` links to `/download/` and, after OS detection, straight to the setup on Windows and the AppImage on Linux. macOS has two zips (Apple Silicon and Intel), so it keeps the download page.
- `DownloadTable` lists the same files in `install.mdx`, so the docs never spell out a version by hand.
- A game mod downloads straight from its game's page: `getModDownload(game)` takes the newest `<game>-v*` release of its repo, `tokio-app/game-mods` or GTA's `tokio-app/gta-mods` (GitHub's latest is the whole repo's), and `ModDownload game="…"` links its file: Minecraft's jar, not the `-sources` one, or a mod game's zip. Don't send users to the releases pages; that's only the fallback without the GitHub API.
- The site is static, so a new version shows only after a rebuild (`deploy.yml`, always of `main`: a push to it, by hand, or a `repository_dispatch` of type `release`). The release workflows of the app and of the overlays send that, with their `WEBSITE_DISPATCH_TOKEN` secret (Contents read and write on this repo); without it they only warn. The mods' releases don't send it.
