---
paths:
  - "src/content/docs/**/games/**"
  - "src/content/docs/**/games.mdx"
  - "src/components/GameShelf.astro"
  - "src/components/ModDownload.astro"
  - "src/assets/games/**"
---

# The games' pages

One page per game, Minecraft's steps included (the user's call). `games.mdx` holds what every game shares: actions, triggers, tests and the overlay. What's one game's alone is on its page, under `features/games/`.

- A game with a Tokio mod has the same sections as the others: its actions' screenshot, **Install and connect** (`_setup.mdx`, one text for all of them, per language; GTA San Andreas's mod is `several` files), **Actions** (`_actions.mdx`, what all their actions share, then this game's own; GTA San Andreas shows `noClock`) in tables inside `<div class="actions">`, which lines their columns up, what's particular to it, **When the game is busy** and **Overlay**.
- A new one takes its page in every language, its line in the sidebar, `GameShelf` and `games` in `src/i18n/<lang>.json` (the app's own line), its id in `ModGame` (`src/lib/release.ts`), and a run of the app's screenshot script, which also exports its drawing to `src/assets/games/`.
- Its actions have the app's names in each language, and its items and places the ones its own game shows.
- The app links to each game's page, and to `#java-edition` on Minecraft's for the mod's install steps: Bedrock and Java stay headings, not tabs, with those steps visible, named Bedrock Edition and Java Edition in every language.
- Versions of Tokio up to 0.6.0-beta.1, and the game mods' READMEs, link to `#java-edition`, `#playrooms` and `#ball-picker` on Games: `GameShelf` moves them to those pages, so keep it working.
