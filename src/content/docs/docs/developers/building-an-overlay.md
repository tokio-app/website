---
title: Building an overlay
description: Make your own Tokio overlay with plain HTML or any framework, and test it with sample events.
---

An overlay is a web page, written by hand or built with React, Vue, Svelte or any other framework: Tokio only needs the finished folder. It serves the folder at `http://tokio-app.local:37891/<overlay-id>/` and sends the page every LIVE event over a WebSocket.

## Folder layout

```
my-overlay/
├── info.yaml     # name and version
├── config.yaml   # settings shown in Tokio's gallery (optional)
└── index.html    # the overlay, or your framework's build output
```

Any other files in the folder (scripts, styles, images) are served next to `index.html`.

### info.yaml

```yaml
name: Likes Counter
version: "1.0.0"
config: true
platforms: [tiktok]
size: { width: 400, height: 120 }
```

| Key         | Description                                                                                                                                                                                                                                                                                                                                                      |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `name`      | Shown in the gallery.                                                                                                                                                                                                                                                                                                                                            |
| `version`   | Your overlay's version, in quotes: YAML reads `1.0` as a number, which Tokio refuses.                                                                                                                                                                                                                                                                            |
| `config`    | Required: `true` when the overlay has a `config.yaml` with settings, else `false`.                                                                                                                                                                                                                                                                               |
| `commands`  | Optional: the [chat commands](#chat-commands) your overlay answers that no setting holds, like `["!join"]`.                                                                                                                                                                                                                                                      |
| `platforms` | Optional: the platforms your overlay works with, as a list of `tiktok`, `twitch`, `youtube` and `kick`, or `any`, the default. When the profile uses none of them, the overlay's card says where it works.                                                                                                                                                       |
| `size`      | Optional, from the next version: the room your overlay needs in [Overlay Studio](/docs/features/overlay-studio/), in pixels up to 3840. It starts in a box of that size, and a smaller box shrinks the overlay instead of cutting it off. Write `fill` if it adapts to any box: resizing the box then resizes its page. Without it, the box starts at 720 × 720. |

### The setup block

`index.html` must contain a setup block, opened with exactly `<script id="tokio-setup">`, or Tokio refuses to import the overlay. Write it before the scripts that read it:

```html
<script id="tokio-setup">
  window.__OVERLAY_ID__ = "";
  window.__OVERLAY_CONFIG__ = { title: "Likes", main_color: "#ffffff" };
</script>
```

- `window.__OVERLAY_ID__` is required. Pass it to `tokio.connect`, never a hard-coded ID: Tokio's previews only reach the overlay through its own ID.
- `window.__OVERLAY_CONFIG__` is only for overlays with settings (`config: true`). Give it the defaults from `config.yaml`, see [Settings](#settings).

Put nothing else in the block. Tokio replaces everything inside it with the overlay's ID, its saved settings and a script that sends the overlay's WebSocket to the right computer.

## Listening to events

[`@tokioapp/overlay`](https://www.npmjs.com/package/@tokioapp/overlay) (MIT) connects to Tokio and hands you the events. Overlays you import need it: Tokio's previews post their events to the overlay's iframe, where the library receives them.

On the Overlays page, Tokio stops a preview after a few seconds, with its timers and animations, and it goes on while you point at its card. On stream it never stops.

It has no dependencies, and ships an ES module, a CommonJS build and a browser build, with TypeScript types.

- `tokio.on(event, callback)` subscribes to an event and returns a function that unsubscribes.
- `tokio.off(event, callback)` removes a callback.
- `tokio.connect(id, url?)` connects to Tokio, at `ws://localhost:37891` unless you pass another URL, and reconnects on its own if Tokio restarts. Call it once, when the overlay starts. `tokio.disconnect()` closes the connection.

See [Events](/docs/developers/events/) for every event and its data.

### In a plain HTML page

Load the browser build from a CDN. It defines a global `TokioOverlay`:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <script src="https://unpkg.com/@tokioapp/overlay@1"></script>
    <script id="tokio-setup">
      window.__OVERLAY_CONFIG__ = { title: "Likes", main_color: "#ffffff" };
      window.__OVERLAY_ID__ = "";
    </script>
  </head>
  <body>
    <h1 id="title">Likes</h1>
    <p id="likes">0</p>

    <script type="module">
      const { tokio, TOKIO_EVENTS } = TokioOverlay;
      const title = document.getElementById("title");
      const likes = document.getElementById("likes");

      function apply(config) {
        title.textContent = config.title;
        title.style.color = config.main_color;
      }

      apply(window.__OVERLAY_CONFIG__);

      // Sent when the streamer saves the overlay's settings, and on each
      // change while they edit them in Tokio's preview.
      tokio.on(TOKIO_EVENTS.CONFIG, apply);

      tokio.on(TOKIO_EVENTS.LIKE, (data) => {
        likes.textContent = data.totalLikes;
      });

      tokio.connect(window.__OVERLAY_ID__);
    </script>
  </body>
</html>
```

### With a framework

Install the package and import it:

```sh
npm install @tokioapp/overlay
```

```js
import { tokio, TOKIO_EVENTS } from "@tokioapp/overlay";

tokio.on(TOKIO_EVENTS.GIFT, (data) => {
  console.log(`${data.user.username} sent ${data.gift.name}`);
});

tokio.connect(window.__OVERLAY_ID__);
```

`tokio.on` returns its own unsubscribe function, so it fits a component's cleanup. In React:

```jsx
useEffect(
  () => tokio.on(TOKIO_EVENTS.LIKE, (data) => setLikes(data.totalLikes)),
  [],
);
```

When you build the overlay:

- Use relative asset paths. The overlay is served under `/<overlay-id>/`, so absolute paths such as `/assets/app.js` don't resolve. In Vite, set `base: "./"`.
- `info.yaml` and `config.yaml` must sit next to the built `index.html`. In Vite, put them in `public/`.
- Put the setup block in your `index.html` template so it survives the build, and read `window.__OVERLAY_ID__` and `window.__OVERLAY_CONFIG__` at runtime.

Import the build output folder (for example `dist/`) into Tokio.

## Settings

`config.yaml` describes the settings the streamer changes in the overlay's **Customize** window. Fields are grouped in sections, and each field's `id` becomes a key of `window.__OVERLAY_CONFIG__`:

```yaml
sections:
  - name: General
    id: general
fields:
  - name: Title
    id: title
    type: input
    section: general
    attributes:
      mode: text
      placeholder: Overlay title...
      value: Likes
      default: Likes
  - name: Main color
    id: main_color
    type: color
    section: general
    attributes:
      value: ffffff
      default: ffffff
```

Every field has a `name`, a unique `id`, a `section` (the `id` of a section, unique too) and a `type`. Its `attributes` always include a `value` and a `default` of the same type.

A field can also show only for some values of another ([Conditional fields](#conditional-fields)), and every name can be translated ([Translations](#translations)).

| Type       | Other attributes                                                                                       | Value in `__OVERLAY_CONFIG__`                                    |
| ---------- | ------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------- |
| `input`    | `mode` (`text` or `number`), `placeholder`                                                             | The text or number                                               |
| `dropdown` | `options` (`value`, `label`, optional `img`), `multiple`, `searchable`                                 | The selected value, or a list when `multiple`                    |
| `color`    | none; values are hex codes without `#`, 6 or 8 characters, quoted when they're all digits (`"000000"`) | The color with `#`, for example `"#ffffff"`                      |
| `check`    | none                                                                                                   | `true` or `false`                                                |
| `toggle`   | none                                                                                                   | `true` or `false`                                                |
| `slider`   | `min`, `max`                                                                                           | The number                                                       |
| `gifts`    | `multiple`; values are TikTok gift IDs                                                                 | A gift `{ value, label, img, coins }`, or a list when `multiple` |
| `font`     | none; values are a font's name, or `""` for your overlay's own font                                    | The font's name, or `""` ([Fonts](#fonts))                       |
| `table`    | `columns`, optional `max`; values are lists of rows                                                    | A list of rows, one object per row ([Tables](#tables))           |

`mode`, `options`, a table's `columns`, and a slider's `min` and `max` are required; `multiple` and `searchable` default to `false`.

A `gifts` value is `undefined`, or `[]` with `multiple`, while Tokio has no gift list, and gift IDs it doesn't know are left out.

![The Gift Jar's Customize window: its settings, grouped in sections, next to a live preview](../../../../assets/screenshots/overlays-customize.png)

### Fonts

A `font` setting lets the streamer pick one of the fonts installed on the Tokio computer. The computer that runs the streaming app needs the font too, see [Fonts and sound](/docs/guides/adding-an-overlay/#fonts-and-sound).

Tokio gives the overlay the font's name, up to 60 characters. Put it in quotes and add your own font after it, for when it isn't installed:

```js
const { font } = window.__OVERLAY_CONFIG__;
document.body.style.fontFamily = font
  ? `${JSON.stringify(font)}, sans-serif`
  : "";
```

Replace `sans-serif` with the font your stylesheet uses. An empty `fontFamily` leaves your stylesheet in charge.

### Tables

A `table` setting is a list of rows the streamer adds and removes, such as social links. Each column is a field without a `section` or a `value`, and its `default` fills that cell in a new row. The table's `value` and `default` are lists of rows:

```yaml
- name: Social links
  id: socials
  type: table
  section: general
  attributes:
    max: 4
    columns:
      - name: Platform
        id: platform
        type: dropdown
        attributes:
          options:
            - { value: facebook, label: Facebook }
            - { value: instagram, label: Instagram }
          default: facebook
      - name: Username
        id: username
        type: input
        attributes: { mode: text, placeholder: "@username", default: "" }
      - name: Icon color
        id: icon_color
        type: color
        attributes: { default: ffffff }
    value:
      - { platform: facebook, username: "@tokio", icon_color: ffffff }
    default:
      - { platform: facebook, username: "", icon_color: ffffff }
```

The overlay gets the rows as objects, each cell under its column's `id`:

```js
window.__OVERLAY_CONFIG__ = {
  socials: [
    { platform: "facebook", username: "@tokio", icon_color: "#ffffff" },
  ],
};
```

- A table has at least one column. A column can be any type except `table` and `slider`, and its `id` is unique within the table.
- `max` is the most rows the streamer can add, an integer of 1 or more. Without it, there's no limit.
- Every row has one value per column, keyed by the column's `id`, of a kind that column's `default` could be. A row can't have any other key.

Cells are read like fields: colors have their `#`, and a `gifts` cell is a gift object or `undefined`.

Only official overlays get updates. When one updates, Tokio keeps the streamer's rows, up to the new `max`. A cell takes its column's `default` when the column's `id` or `type` changed or the value no longer fits, so keep column ids stable across versions.

### Conditional fields

A field with `when` shows in **Customize** only while other fields have certain values:

```yaml
- name: Seconds the message stays
  id: message_seconds
  type: slider
  section: message
  when:
    show_message: true
  attributes: { min: 2, max: 15, value: 5, default: 5 }
```

`when` maps a field's `id` to the values it needs:

- One value, such as `show_message: true` or `layout: one`.
- A list, for any of them: `visibility: [interval, command]`.
- `not`, for none of them: `next_count: { not: 0 }`.

With more than one field, all of them must match. A field that holds a list, like a `dropdown` with `multiple`, matches when any of its items does. A field whose condition names a hidden field is hidden too, and so is a section with no field showing.

- `when` can only name fields listed before it in `fields`, and not tables. Table columns can't have one.
- Each value must be one the named field can have: one of a dropdown's options, a number within a slider's range, `true` or `false` for a toggle or a check.

A hidden field keeps its value, and your overlay still gets it, so check the setting that controls it in your code too (`if (config.show_message)`).

### Translations

To show your settings in Tokio's language, add `translations` next to the text, with the text for each language under its code:

```yaml
sections:
  - name: Songs
    id: songs
    translations: { es: Canciones }
fields:
  - name: Text before the next songs
    id: next_label
    type: input
    section: songs
    translations: { es: Texto antes de las siguientes canciones }
    attributes:
      mode: text
      placeholder: Up next
      translations: { es: A continuación }
      value: Up next
      default: Up next
  - name: Layout
    id: layout
    type: dropdown
    section: songs
    translations: { es: Diseño }
    attributes:
      value: list
      default: list
      options:
        - value: list
          label: List
          translations: { es: Lista }
        - value: covers
          label: Covers only
          translations: { es: Solo portadas }
```

- The `translations` of a section, a field or a table column translate its `name`. An option's translate its `label`, and the ones in an `input`'s `attributes` translate its `placeholder`.
- Use the language's code: `es` covers Spanish. Tokio looks for its exact language first (`es-419`), then for the code before the `-`. A text without a translation shows as you wrote it.
- Only the **Customize** window changes. Values, like `Up next` above, stay as you wrote them, and your overlay doesn't get Tokio's language.

Older Tokio versions ignore `when` and `translations`: they show every field, as you wrote it.

### Chat commands

When your overlay answers a chat command, tell Tokio, so [Chat translation](/docs/features/chat-translation/) leaves the messages that start with it as typed. For a command the streamer sets, add `command: true` to its `input` field's `attributes`:

```yaml
- name: Chat command
  id: command
  type: input
  section: main
  attributes:
    mode: text
    command: true
    value: "!socials"
    default: "!socials"
```

A table's `input` column takes it too. A command that never changes goes in `info.yaml`'s `commands`. Older Tokio versions ignore both keys.

## Testing without importing

Test an overlay from the **Tools** page while you build it. It works with your framework's dev server too:

1. Turn on the overlay server in **Settings → Overlay server**.
2. On **Tools → Test overlays**, enter a name and create an ID.
3. Put that ID in your overlay's `window.__OVERLAY_ID__`, and open the overlay in your browser.
4. Click **Test**. Tokio sends your overlay every LIVE event the active profile's platforms send, and samples of `LIVE`, `FANS` and `GIFTERS`, the last two empty on a profile without TikTok. Each test carries on from the last: likes and coins add up, and a gift streak grows over a few clicks before it ends.

![Tools → Test overlays, with a test ID created for an overlay, its Test button and the buttons that copy the ID and the WebSocket URL](../../../../assets/screenshots/tools-test-overlays.png)

Tests from **Tools** never send `tokio:config`, so the overlay keeps the settings in its own setup block.

If Tokio says "No overlay connected with this ID.", check that the page is open and connected with the same ID.

## Import it

When it's ready, import the folder with **Overlays → Import overlay** (the **+**). If Tokio refuses it, `logs/overlays.log` in the `.tokio` folder says why.

An imported overlay never updates: importing a new version makes a second overlay, with default settings. See [Overlays](/docs/features/overlays/#import-your-own).

## Without the library

A page you don't import can connect a WebSocket itself, to `ws://localhost:37891/?id=<overlay ID>`. Opened on another computer, it must connect to the Tokio PC instead of `localhost`: to `tokio-app.local` pointed at it, or to its network address (shown in **Settings → Overlay server**).

Each message is JSON with the event name and its data:

```json
{
  "type": "tokio:event:like",
  "data": { "user": {}, "likeCount": 5, "totalLikes": 1200 }
}
```
