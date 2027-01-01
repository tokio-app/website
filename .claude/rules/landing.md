---
paths:
  - "src/pages/index.astro"
  - "src/components/Hero.astro"
---

# The landing page

- Its rows are the five main features: Text-to-speech, Music, Alerts, Games and Overlays (the user's call). The rest go in the last row, "And more", a closed `<details>`, each linked to its docs page. A new feature goes there and in the docs' Features list.
- The examples use the app's defaults (the TTS template `{username} {comment}`, the gallery's tags, sound names without extensions): check them against the app when it changes.
- **The hero's picture** (`Hero.astro`) is the app's Home during a LIVE on every platform:
  - A tab per platform and All, each with the app's own tiles and tops (`liveStats` and `liveView` in the app's `pages/Home/helper.ts`), and each platform's logo as the app draws it, rose while connected. Update it when Home changes.
  - Its moment is the viewers' bars rising, taller than the app's so the board ends near the Activity rail's foot. They start again in each tab shown, as their animation is only on the view that isn't `hidden`.
  - It goes through the tabs once on its own, 4 s each, and holds while a tab has the keyboard focus or it's out of view, but not under the pointer (the user's call). A picked tab stops it there.
  - Every tab's numbers stay in one grid cell, the hidden ones invisible, so the page never moves as the tabs change. Under 720px the tabs show the logos alone, and each board its first top.
  - Spanish short numbers read "52.4 K" and Portuguese ones "52,4K", like the app's, though `es-419` writes "52.4 k" from ten thousand up and `pt-BR` "52,4 mil".
- **The getting-started timeline** has the app's four steps: install; set it up (platforms, voices, music, alerts and overlays); prepare your stream (turn on the features, add the overlays to the streaming app); go live and connect.
  - Each is one short line that fits every platform, with no platform's details (the user's call). `connect.mdx` follows the same four steps with those.
  - The steps' links line up at the bottom, whatever their text's length, and the track warms up from the gray line at step 1 to rose at step 4, where you go LIVE.
