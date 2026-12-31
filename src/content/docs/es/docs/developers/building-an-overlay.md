---
title: Crear un overlay
description: Haz tu propio overlay de Tokio con HTML simple o con cualquier framework, y pruébalo con eventos de ejemplo.
---

Un overlay es una página web, escrita a mano o hecha con React, Vue, Svelte o cualquier otro framework: Tokio solo necesita la carpeta terminada. La sirve en `http://tokio-app.local:37891/<overlay-id>/` y le envía a la página cada evento del LIVE por un WebSocket.

## Estructura de la carpeta

```
my-overlay/
├── info.yaml     # nombre y versión
├── config.yaml   # configuración que se muestra en la galería de Tokio (opcional)
└── index.html    # el overlay, o lo que genera el build de tu framework
```

Los demás archivos de la carpeta (scripts, estilos, imágenes) se sirven junto a `index.html`.

### info.yaml

```yaml
name: Likes Counter
version: "1.0.0"
config: true
platforms: [tiktok]
size: { width: 400, height: 120 }
```

| Clave       | Descripción                                                                                                                                                                                                                                                                                                                                                                                                         |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `name`      | Se muestra en la galería.                                                                                                                                                                                                                                                                                                                                                                                           |
| `version`   | La versión de tu overlay, entre comillas: YAML lee `1.0` como un número, y Tokio lo rechaza.                                                                                                                                                                                                                                                                                                                        |
| `config`    | Obligatoria: `true` cuando el overlay tiene un `config.yaml` con configuración; si no, `false`.                                                                                                                                                                                                                                                                                                                     |
| `commands`  | Opcional: los [comandos del chat](#comandos-del-chat) que responde tu overlay y que ninguna opción guarda, como `["!join"]`.                                                                                                                                                                                                                                                                                        |
| `platforms` | Opcional: las plataformas con las que funciona tu overlay, como una lista de `tiktok`, `twitch`, `youtube` y `kick`, o `any`, el valor por defecto. Si el perfil no usa ninguna, la tarjeta del overlay dice dónde funciona.                                                                                                                                                                                        |
| `size`      | Opcional, a partir de la próxima versión: el espacio que necesita tu overlay en [Overlay Studio](/es/docs/features/overlay-studio/), en píxeles, hasta 3840. Empieza en un recuadro de ese tamaño, y uno más pequeño lo achica en lugar de cortarlo. Escribe `fill` si se adapta a cualquier recuadro: al cambiar el tamaño del recuadro, cambia el de su página. Sin esta clave, el recuadro empieza en 720 × 720. |

### El bloque tokio-setup

`index.html` debe tener el bloque tokio-setup, que se abre exactamente con `<script id="tokio-setup">`, o Tokio no acepta importar el overlay. Escríbelo antes de los scripts que lo leen:

```html
<script id="tokio-setup">
  window.__OVERLAY_ID__ = "";
  window.__OVERLAY_CONFIG__ = { title: "Likes", main_color: "#ffffff" };
</script>
```

- `window.__OVERLAY_ID__` es obligatorio. Pásaselo a `tokio.connect` en vez de escribir un ID fijo: las vistas previas de Tokio solo llegan al overlay a través de su propio ID.
- `window.__OVERLAY_CONFIG__` es solo para overlays con configuración (`config: true`). Dale los valores predeterminados de `config.yaml`, como se explica en [Configuración](#configuración).

No pongas nada más en el bloque. Tokio reemplaza todo lo que hay dentro por el ID del overlay, su configuración guardada y un script que dirige el WebSocket del overlay a la computadora correcta.

## Escuchar los eventos

[`@tokioapp/overlay`](https://www.npmjs.com/package/@tokioapp/overlay) (MIT) se conecta a Tokio y te entrega los eventos. Los overlays que importas lo necesitan: las vistas previas de Tokio envían sus eventos al iframe del overlay, donde los recibe la biblioteca.

En la página de Overlays, Tokio detiene una vista previa después de unos segundos, con sus temporizadores y animaciones, y sigue mientras tienes el puntero sobre su tarjeta. En el stream nunca se detiene.

No tiene dependencias, y trae un módulo ES, un build CommonJS y un build para navegador, con tipos de TypeScript.

- `tokio.on(event, callback)` se suscribe a un evento y devuelve una función que cancela la suscripción.
- `tokio.off(event, callback)` quita un callback.
- `tokio.connect(id, url?)` se conecta a Tokio, en `ws://localhost:37891` salvo que le pases otra URL, y se reconecta solo si Tokio se reinicia. Llámalo una vez, cuando arranca el overlay. `tokio.disconnect()` cierra la conexión.

En [Eventos](/es/docs/developers/events/) están todos los eventos y sus datos.

### En una página HTML simple

Carga desde un CDN el build para navegador, que define la variable global `TokioOverlay`:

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

      // Llega cuando el streamer guarda la configuración del overlay, y con
      // cada cambio mientras la edita en la vista previa de Tokio.
      tokio.on(TOKIO_EVENTS.CONFIG, apply);

      tokio.on(TOKIO_EVENTS.LIKE, (data) => {
        likes.textContent = data.totalLikes;
      });

      tokio.connect(window.__OVERLAY_ID__);
    </script>
  </body>
</html>
```

### Con un framework

Instala el paquete e impórtalo:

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

`tokio.on` devuelve su propia función para cancelar la suscripción, así que sirve como limpieza de un componente. En React:

```jsx
useEffect(
  () => tokio.on(TOKIO_EVENTS.LIKE, (data) => setLikes(data.totalLikes)),
  [],
);
```

Al hacer el build del overlay:

- Usa rutas relativas para los recursos. El overlay se sirve en `/<overlay-id>/`, así que las rutas absolutas como `/assets/app.js` no funcionan. En Vite, pon `base: "./"`.
- `info.yaml` y `config.yaml` tienen que quedar junto al `index.html` generado. En Vite, ponlos en `public/`.
- Pon el bloque tokio-setup en tu plantilla `index.html` para que sobreviva al build, y lee `window.__OVERLAY_ID__` y `window.__OVERLAY_CONFIG__` en tiempo de ejecución.

Importa en Tokio la carpeta que genera el build (por ejemplo, `dist/`).

## Configuración

`config.yaml` describe la configuración que el streamer cambia en la ventana **Personalizar** del overlay. Los campos se agrupan en secciones, y el `id` de cada campo pasa a ser una clave de `window.__OVERLAY_CONFIG__`:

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

Cada campo tiene un `name`, un `id` único, una `section` (el `id` de una sección, también único) y un `type`. Sus `attributes` siempre incluyen un `value` y un `default` del mismo tipo.

Un campo también puede aparecer solo con algunos valores de otro ([Campos condicionales](#campos-condicionales)), y cada nombre se puede traducir ([Traducciones](#traducciones)).

| Tipo       | Otros atributos                                                                                                    | Valor en `__OVERLAY_CONFIG__`                                        |
| ---------- | ------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------- |
| `input`    | `mode` (`text` o `number`), `placeholder`                                                                          | El texto o el número                                                 |
| `dropdown` | `options` (`value`, `label`, `img` opcional), `multiple`, `searchable`                                             | El valor elegido, o una lista con `multiple`                         |
| `color`    | ninguno; los valores son códigos hex sin `#`, de 6 u 8 caracteres, entre comillas si son solo dígitos (`"000000"`) | El color con `#`, por ejemplo `"#ffffff"`                            |
| `check`    | ninguno                                                                                                            | `true` o `false`                                                     |
| `toggle`   | ninguno                                                                                                            | `true` o `false`                                                     |
| `slider`   | `min`, `max`                                                                                                       | El número                                                            |
| `gifts`    | `multiple`; los valores son IDs de regalos de TikTok                                                               | Un regalo `{ value, label, img, coins }`, o una lista con `multiple` |
| `font`     | ninguno; los valores son el nombre de una fuente, o `""` para la fuente de tu overlay                              | El nombre de la fuente, o `""` ([Fuentes](#fuentes))                 |
| `table`    | `columns`, `max` opcional; los valores son listas de filas                                                         | Una lista de filas, un objeto por fila ([Tablas](#tablas))           |

`mode`, `options`, las `columns` de una tabla y el `min` y el `max` de un slider son obligatorios; `multiple` y `searchable` son `false` si no los pones.

Un valor `gifts` es `undefined`, o `[]` con `multiple`, mientras Tokio no tiene la lista de regalos, y los IDs de regalos que no conoce se descartan.

![La ventana Personalizar del Gift Jar: su configuración, agrupada en secciones, junto a una vista previa en vivo](../../../../../assets/screenshots/es/overlays-customize.png)

### Fuentes

Un campo `font` deja que el streamer elija una de las fuentes instaladas en la computadora de Tokio. La computadora que ejecuta la app de streaming también necesita la fuente, como explica [Fuentes y sonido](/es/docs/guides/adding-an-overlay/#fuentes-y-sonido).

Tokio le da al overlay el nombre de la fuente, de hasta 60 caracteres. Ponlo entre comillas y agrega tu propia fuente después, por si no está instalada:

```js
const { font } = window.__OVERLAY_CONFIG__;
document.body.style.fontFamily = font
  ? `${JSON.stringify(font)}, sans-serif`
  : "";
```

Cambia `sans-serif` por la fuente que usa tu hoja de estilos. Un `fontFamily` vacío deja la fuente de tu hoja de estilos.

### Tablas

Un campo `table` es una lista de filas que el streamer agrega y quita, por ejemplo enlaces a redes sociales. Cada columna es un campo sin `section` ni `value`, y su `default` llena esa celda en una fila nueva. El `value` y el `default` de la tabla son listas de filas:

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

El overlay recibe las filas como objetos, cada celda bajo el `id` de su columna:

```js
window.__OVERLAY_CONFIG__ = {
  socials: [
    { platform: "facebook", username: "@tokio", icon_color: "#ffffff" },
  ],
};
```

- Una tabla tiene al menos una columna. Una columna puede ser de cualquier tipo menos `table` y `slider`, y su `id` es único dentro de la tabla.
- `max` es la mayor cantidad de filas que puede agregar el streamer, un entero de 1 o más. Sin él, no hay límite.
- Cada fila tiene un valor por columna, con el `id` de la columna como clave, de un tipo que el `default` de esa columna podría tener. Una fila no puede tener otras claves.

Las celdas se leen como los campos: los colores llevan su `#` y una celda `gifts` es un objeto de regalo o `undefined`.

Solo los overlays oficiales reciben actualizaciones. Cuando uno se actualiza, Tokio conserva las filas del streamer, hasta el nuevo `max`. Una celda toma el `default` de su columna cuando cambió el `id` o el `type` de la columna o el valor ya no sirve, así que mantén estables los `id` de las columnas entre versiones.

### Campos condicionales

Un campo con `when` aparece en **Personalizar** solo mientras otros campos tienen ciertos valores:

```yaml
- name: Seconds the message stays
  id: message_seconds
  type: slider
  section: message
  when:
    show_message: true
  attributes: { min: 2, max: 15, value: 5, default: 5 }
```

`when` relaciona el `id` de un campo con los valores que necesita:

- Un valor, como `show_message: true` o `layout: one`.
- Una lista, para cualquiera de ellos: `visibility: [interval, command]`.
- `not`, para ninguno de ellos: `next_count: { not: 0 }`.

Con más de un campo, todos tienen que coincidir. Un campo que guarda una lista, como un `dropdown` con `multiple`, cumple la condición cuando alguno de sus elementos coincide. Un campo cuya condición nombra un campo oculto también se oculta, igual que una sección sin campos a la vista.

- `when` solo puede nombrar campos que estén antes en `fields`, y no tablas. Las columnas de una tabla no pueden tenerlo.
- Cada valor tiene que ser uno que el campo nombrado pueda tener: una de las opciones de un `dropdown`, un número dentro del rango de un `slider`, `true` o `false` para un `toggle` o un `check`.

Un campo oculto conserva su valor y tu overlay lo sigue recibiendo, así que revisa también en tu código la opción que lo controla (`if (config.show_message)`).

### Traducciones

Para mostrar tu configuración en el idioma de Tokio, agrega `translations` junto al texto, con el texto de cada idioma bajo su código:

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

- Las `translations` de una sección, un campo o una columna de tabla traducen su `name`. Las de una opción traducen su `label`, y las que van en los `attributes` de un `input` traducen su `placeholder`.
- Usa el código del idioma: `es` cubre el español. Tokio busca primero su idioma exacto (`es-419`) y después el código antes del `-`. Un texto sin traducción se muestra como lo escribiste.
- Solo cambia la ventana **Personalizar**. Los valores, como `Up next` arriba, quedan como los escribiste, y tu overlay no recibe el idioma de Tokio.

Las versiones anteriores de Tokio ignoran `when` y `translations`: muestran todos los campos, como los escribiste.

### Comandos del chat

Cuando tu overlay responde a un comando del chat, avísale a Tokio, para que la [Traducción del chat](/es/docs/features/chat-translation/) deje tal cual los mensajes que empiezan con él. Para un comando que elige el streamer, agrega `command: true` a los `attributes` de su campo `input`:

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

Una columna `input` de una tabla también lo acepta. Un comando que nunca cambia va en los `commands` de `info.yaml`. Las versiones anteriores de Tokio ignoran las dos claves.

## Probar sin importar

Prueba un overlay desde la página **Herramientas** mientras lo haces. También funciona con el servidor de desarrollo de tu framework:

1. Activa el servidor de overlays en **Configuración → Servidor de overlays**.
2. En **Herramientas → Overlays de prueba**, escribe un nombre y crea un ID.
3. Pon ese ID en el `window.__OVERLAY_ID__` de tu overlay y abre el overlay en tu navegador.
4. Haz clic en **Probar**. Tokio le envía a tu overlay cada evento del LIVE que envían las plataformas del perfil activo, y muestras de `LIVE`, `FANS` y `GIFTERS`, las dos últimas vacías en un perfil sin TikTok. Cada prueba sigue desde la anterior: los Me gusta y las monedas se van sumando, y un combo de regalos crece durante varios clics antes de terminar.

![Herramientas → Overlays de prueba, con un ID de prueba creado para un overlay, su botón Probar y los botones que copian el ID y la URL del WebSocket](../../../../../assets/screenshots/es/tools-test-overlays.png)

Las pruebas desde **Herramientas** nunca envían `tokio:config`, así que el overlay se queda con la configuración de su propio bloque tokio-setup.

Si Tokio dice "No hay ningún overlay conectado con este ID.", revisa que la página esté abierta y conectada con el mismo ID.

## Impórtalo

Cuando esté listo, importa la carpeta con **Overlays → Importar overlay** (el **+**). Si Tokio lo rechaza, `logs/overlays.log` en la carpeta `.tokio` dice por qué.

Un overlay importado nunca se actualiza: importar una versión nueva crea un segundo overlay, con la configuración predeterminada. Más detalles en [Overlays](/es/docs/features/overlays/#importa-los-tuyos).

## Sin la biblioteca

Una página que no importas puede abrir un WebSocket por su cuenta, a `ws://localhost:37891/?id=<overlay ID>`. Si se abre en otra computadora, tiene que conectarse a la computadora de Tokio en vez de a `localhost`: a `tokio-app.local`, si apunta a ella, o a su dirección de red (la que aparece en **Configuración → Servidor de overlays**).

Cada mensaje es un JSON con el nombre del evento y sus datos:

```json
{
  "type": "tokio:event:like",
  "data": { "user": {}, "likeCount": 5, "totalLikes": 1200 }
}
```
