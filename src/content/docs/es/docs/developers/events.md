---
title: Eventos
description: Todos los eventos que Tokio envía a los overlays, con sus datos.
---

Suscríbete con `tokio.on(TOKIO_EVENTS.<NAME>, callback)`. Con un WebSocket directo, el `type` de cada mensaje es el nombre del evento que aparece en la tabla.

## Eventos del LIVE

| Constante        | Nombre del evento          | Se envía cuando                                             |
| ---------------- | -------------------------- | ----------------------------------------------------------- |
| `CHAT`           | `tokio:event:chat`         | Un espectador escribe en el chat                            |
| `FOLLOW`         | `tokio:event:follow`       | Un espectador te sigue                                      |
| `SHARE`          | `tokio:event:share`        | Un espectador comparte el LIVE                              |
| `LIKE`           | `tokio:event:like`         | Un espectador le da Me gusta al LIVE                        |
| `GIFT`           | `tokio:event:gift`         | Un espectador envía un regalo                               |
| `ENVELOPE`       | `tokio:event:envelope`     | Alguien envía un cofre o una Caja de Super Fan              |
| `SUPER_FAN`      | `tokio:event:superfan`     | Un espectador se hace Super Fan                             |
| `SUPER_FAN_BOX`  | `tokio:event:superfanbox`  | Alguien envía una Caja de Super Fan, antes de su `ENVELOPE` |
| `SUPER_FAN_JOIN` | `tokio:event:superfanjoin` | Un Super Fan entra al LIVE                                  |
| `MEMBER_JOIN`    | `tokio:event:memberjoin`   | Un espectador entra al LIVE                                 |
| `ROOM_USER`      | `tokio:event:roomuser`     | Cambian el número de espectadores y el ranking              |
| `SUBSCRIBE`      | `tokio:event:subscribe`    | Un espectador se suscribe, renueva o se hace miembro        |
| `GIFT_SUB`       | `tokio:event:giftsub`      | Un espectador regala suscripciones o membresías             |
| `CHEER`          | `tokio:event:cheer`        | Un espectador gasta Bits en Twitch                          |
| `RAID`           | `tokio:event:raid`         | Otro canal te hace un raid o un host                        |
| `REDEEM`         | `tokio:event:redeem`       | Un espectador canjea una recompensa de puntos del canal     |
| `SUPER_CHAT`     | `tokio:event:superchat`    | Un espectador envía un Super Chat o un Super Sticker        |
| `KICKS`          | `tokio:event:kicks`        | Un espectador envía Kicks en Kick                           |
| `MUSIC_CHANGE`   | `tokio:event:music:change` | Cambia la cola de pedidos de canciones                      |

## Plataformas

Tokio se conecta a TikTok, Twitch, YouTube y Kick, a uno solo o a varios en el mismo LIVE. Cada plataforma envía algunos de los eventos:

| Eventos                                                                                    | Vienen de                        |
| ------------------------------------------------------------------------------------------ | -------------------------------- |
| `CHAT` y los emotes del chat                                                               | TikTok, Twitch, YouTube y Kick   |
| `FOLLOW`                                                                                   | TikTok y Twitch                  |
| `GIFT`                                                                                     | TikTok y YouTube                 |
| `SUBSCRIBE`, `GIFT_SUB`                                                                    | Twitch, YouTube y Kick           |
| `RAID`, `REDEEM`                                                                           | Twitch y Kick                    |
| `SHARE`, `LIKE`, `ENVELOPE`, `SUPER_FAN`, `SUPER_FAN_BOX`, `SUPER_FAN_JOIN`, `MEMBER_JOIN` | TikTok                           |
| `CHEER`                                                                                    | Twitch                           |
| `SUPER_CHAT`                                                                               | YouTube                          |
| `KICKS`                                                                                    | Kick                             |
| `ROOM_USER`                                                                                | Todas, sumadas y cada una aparte |

Un overlay recibe los eventos de todas las plataformas a las que se conecta el perfil, y `user.platform` los distingue. [Las plataformas del LIVE](#las-plataformas-del-live) dice en cuáles está el LIVE. Twitch solo tiene Bits y puntos del canal en los canales Afiliados y Socios.

En las vistas previas de Tokio, **Probar** envía los eventos de las plataformas del perfil, cada uno como lo envía su plataforma. `MUSIC_CHANGE`, `FANS`, `GIFTERS` y `LIVE` solo llegan ahí con **Probar**, como muestras.

## Configuración

Tokio envía `CONFIG` (`tokio:config`) con la configuración del overlay cuando el streamer la guarda, y con cada cambio mientras la edita en la vista previa. Más detalles en [Configuración](/es/docs/developers/building-an-overlay/#configuración).

## Fans

Tokio envía `FANS` (`tokio:fans`) con los fans de TikTok que el perfil del streamer vio en sus LIVEs: cuando el overlay se conecta, después de cambiar de perfil y cuando la lista cambia, como mucho cada 5 segundos.

TikTok solo envía el nivel de fan de un espectador cuando hace algo en el LIVE, así que esta lista trae fans que tu overlay todavía no vio. Tiene hasta 100, del nivel de fan más alto al más bajo y, con el mismo nivel, primero los que se vieron más recientemente.

## Quienes más regalan

Tokio envía `GIFTERS` (`tokio:gifters`) con quienes más regalan, como mucho una vez por segundo: cuando el overlay se conecta, después de cargar un perfil, cuando un LIVE empieza, termina o se elimina, cuando se borra el historial y con cada regalo.

`live` es el top 10 de este LIVE por monedas, vacío mientras Tokio no está conectado. `allTime` es el top 10 de todos los LIVEs que guardó el perfil, este incluido. Si hay un empate, gana quien llegó primero.

Solo cuentan los regalos de TikTok. Los cofres, las suscripciones de Super Fan, los Bits, los Super Chats, los Regalos de YouTube y los Kicks no.

## Las plataformas del LIVE

Tokio envía `LIVE` (`tokio:live`) con las plataformas en las que está el LIVE: cuando el overlay se conecta, cuando un LIVE empieza o termina, y cuando una plataforma entra o sale de él.

`platforms` las lista en el orden TikTok, Twitch, YouTube, Kick, cada una como `{ platform, channel }`, y está vacío mientras Tokio no está conectado. Una plataforma sigue en la lista mientras Tokio se reconecta a ella.

`channel` es el canal del streamer en esa plataforma, sin la "@": su usuario en TikTok, Twitch y YouTube, y su canal en Kick. Si el streamer le dio a Tokio un enlace de YouTube sin su @usuario, como el de un LIVE, es el nombre del canal.

## Música

Tokio envía `MUSIC_CHANGE` con toda la cola de pedidos de canciones cada vez que cambia y cuando termina su última canción. Un overlay también la recibe al conectarse, mientras la cola tenga canciones.

La cola va en orden: las canciones que ya sonaron, la que está sonando (`playing: true`) y luego las que esperan. Si ninguna está sonando, la cola está vacía o ya terminó su última canción.

`title` es la canción y sus artistas, como `Canción - Artista`. Tokio no sabe cuándo se pausa una canción, así que `playing` solo marca en qué punto va la cola.

## Eventos de conexión

Estos los envía el propio `@tokioapp/overlay` e informan sobre su WebSocket. Las vistas previas de Tokio no usan uno, así que no esperes a `OPEN` para mostrar el overlay.

| Constante | Nombre del evento | Datos                        |
| --------- | ----------------- | ---------------------------- |
| `OPEN`    | `tokio:open`      | ninguno                      |
| `CLOSE`   | `tokio:close`     | `{ code, reason, wasClean }` |
| `ERROR`   | `tokio:error`     | `{ type, message?, error? }` |

## Datos

La mayoría de los eventos incluyen al espectador que los provocó:

```ts
interface UserData {
  username: string; // nombre visible
  handle: string; // @usuario
  profilePictures: string[];
  superfan?: boolean;
  follower?: boolean;
  moderator?: boolean;
  vip?: boolean; // VIP en Twitch o Kick
  fanLevel?: number;
  fanBadge?: string; // la imagen de la insignia del nivel de fan
  userId?: string; // id de la plataforma, que no cambia cuando cambia el @usuario
  platform: "tiktok" | "twitch" | "youtube" | "kick"; // dónde está el espectador
  subMonths?: number; // meses de suscripción o de membresía, según su insignia del chat
}
```

Tokio no incluye `platform` para los espectadores de TikTok y `@tokioapp/overlay` completa `"tiktok"`, así que solo falta en un WebSocket directo.

En un `CHAT`, los demás campos dependen de la plataforma:

| Campo                  | TikTok            | Twitch                    | YouTube                       | Kick                      |
| ---------------------- | ----------------- | ------------------------- | ----------------------------- | ------------------------- |
| `userId`               | El id, como `123` | `twitch:1234`             | `youtube:UC…`, el canal       | `kick:1234`               |
| `superfan`             | Super Fans        | Suscriptores              | Miembros                      | Suscriptores y fundadores |
| `moderator`            | Moderadores       | Moderadores y el streamer | Moderadores y el streamer     | Moderadores y el streamer |
| `vip`                  | Falta             | VIPs                      | Falta                         | VIPs                      |
| `follower`             | Seguidores        | Siempre `false`           | Siempre `false`               | Siempre `false`           |
| `fanLevel`, `fanBadge` | Sí                | Faltan                    | Faltan                        | Faltan                    |
| `profilePictures`      | Sí                | Vacío                     | Sí                            | Vacío                     |
| `subMonths`            | Falta             | Meses de suscripción      | El último hito de la insignia | Meses de suscripción      |

`fanBadge` es un corazón que cambia cada 10 niveles, sin el número, así que dibuja `fanLevel` al lado. Está vacío para un espectador que no es fan. Un miembro de YouTube de un año tiene 12 en `subMonths`, y uno nuevo no lo trae.

En los demás eventos:

- El `follower` y el `moderator` de TikTok solo traen su valor real en `CHAT` y `GIFT`. Los demás envían `false`, incluso `FOLLOW`.
- Los eventos de Twitch y de Kick, y el `GIFT` de YouTube, no traen `moderator`, `superfan`, `vip` ni `subMonths`.
- Los espectadores de Twitch llegan con foto de perfil cuando Tokio puede obtenerla, y también quien envía Kicks.
- Un cheer, una suscripción o un regalo de un espectador anónimo de Twitch llega con el nombre `Anonymous` y sin `userId`.
- Quien envía un Regalo de YouTube tiene su @usuario como `userId`, por ejemplo `youtube:@tokio`, cuando Tokio no encuentra el id de su canal.
- El `SUBSCRIBE` y el `GIFT_SUB` de Kick llegan sin `userId` cuando Tokio no lo encuentra, y su `RAID` y su `REDEEM` nunca lo traen.

| Evento                                                 | Datos                                                                     |
| ------------------------------------------------------ | ------------------------------------------------------------------------- |
| `CHAT`                                                 | `{ user, comment: { content, emotes, lang, translation? } }`              |
| `FOLLOW`, `SUPER_FAN`, `SUPER_FAN_JOIN`, `MEMBER_JOIN` | `{ user }`                                                                |
| `SHARE`                                                | `{ user, shareCount }`                                                    |
| `LIKE`                                                 | `{ user, likeCount, totalLikes }`                                         |
| `GIFT`                                                 | `{ user, gift: { id, name, coins, type, comboCount, repeatEnd, image } }` |
| `ENVELOPE`, `SUPER_FAN_BOX`                            | ninguno                                                                   |
| `SUBSCRIBE`                                            | `{ user, tier, months, message }`                                         |
| `GIFT_SUB`                                             | `{ user, count, tier }`                                                   |
| `CHEER`                                                | `{ user, bits, message }`                                                 |
| `RAID`                                                 | `{ user, viewers }`                                                       |
| `REDEEM`                                               | `{ user, reward: { id, title, cost }, input }`                            |
| `SUPER_CHAT`                                           | `{ user, amount, usd, message, sticker }`                                 |
| `KICKS`                                                | `{ user, kicks, message }`                                                |
| `ROOM_USER`                                            | `{ views, viewers, ranks, platforms }`                                    |
| `MUSIC_CHANGE`                                         | La cola: `{ title, thumbnail, playing, played }[]`                        |
| `FANS`                                                 | `{ fans: Fan[] }`                                                         |
| `GIFTERS`                                              | `{ live: TopGifter[], allTime: TopGifter[] }`                             |
| `LIVE`                                                 | `{ platforms: { platform, channel }[] }`                                  |

`message` e `input` están vacíos cuando el espectador no escribió nada.

### Chat

- `content` es lo que escribió el espectador, sin los códigos de los emotes de Twitch y de Kick ni los cheermotes de Twitch. Está vacío en un comentario hecho solo de emotes.
- Cada emote es `{ emoteID, index, images }`, y su `index` apunta a `content`, no a la traducción. Fuera de TikTok, `emoteID` empieza con la plataforma, como `twitch:` y su id.
- Los emotes de YouTube son los emojis personalizados de los miembros. Los emojis estándar se quedan en `content`.
- `lang` es el idioma con que TikTok marcó el mensaje, vacío cuando no lo marcó y en las demás plataformas.
- `translation` es `{ text, from, to }`, con los dos idiomas como códigos en minúsculas, como `en` y `es`. Llega con la [Traducción del chat](/es/docs/features/chat-translation/) activada, cuando TikTok marcó otro idioma que el del streamer. Los comandos del chat y los mensajes que Tokio no pudo traducir llegan sin ella, así que usa `content` en su lugar.

### Regalos y Me gusta

- `gift.id` es un texto, mientras que el valor de un campo `gifts` es un número, así que compáralos con `Number(gift.id)`.
- `coins` es el precio de un regalo, así que un combo vale `coins × comboCount`. `image` es la URL de la imagen del regalo.
- Un Regalo de YouTube, que se compra con gemas, tiene un `id` que es `youtube:` y el nombre del archivo de su imagen, como `youtube:vicecity_heart_v2`, y `coins: 0`, porque YouTube no dice cuánto cuesta. Un combo llega como un solo `GIFT`, con cuántos fueron en `comboCount` y `repeatEnd: true`.
- `totalLikes` puede bajar por un rato, así que quédate con el más alto que hayas visto.

:::tip[Combos de regalos]
Un combo envía varios eventos `GIFT` con un `comboCount` que va creciendo. El último trae `repeatEnd: true`: reacciona a ese si quieres una sola reacción por combo.
:::

### Suscripciones, Bits, raids y recompensas

- El `months` de `SUBSCRIBE` es cuántos meses lleva suscrito el espectador, 1 si la suscripción es nueva. En YouTube es una membresía: un miembro nuevo, o un hito.
- `tier` es el de Twitch: `"1000"`, `"2000"` o `"3000"`, o `"prime"` para una suscripción Prime. Siempre está vacío en YouTube y Kick.
- `GIFT_SUB` llega una sola vez por todo el regalo, con cuántas fueron en `count`.
- El `message` de `CHEER` y el de `SUBSCRIBE` llegan sin cheermotes. El de `KICKS` es lo que el espectador fijó con ellos.
- El `user` de `RAID` es el streamer que te hace el raid o el host, y `viewers` la gente que trae.
- El `input` de `REDEEM` es lo que la recompensa le pidió escribir al espectador.

### Super Chats

- `amount` es lo que pagó el espectador, como lo muestra YouTube, por ejemplo `"$4.99"`. Los montos pueden estar en divisas distintas, así que suma `usd`.
- `usd` es el monto en dólares estadounidenses con los tipos de cambio del día. Es `null` cuando Tokio no pudo leer el monto, antes de que carguen los tipos de cambio o con una divisa que no tienen.
- `sticker` es la URL de la imagen de un Super Sticker, vacía en un Super Chat.

### Sala

- El `viewers` de `ROOM_USER` es cuántos miran ahora y `views` el total del LIVE, sumados entre las plataformas. La cantidad de espectadores de Twitch y la de YouTube se actualizan cada 30 segundos, y la de Kick cada 60.
- `platforms` trae los `{ platform, viewers, views }` de cada plataforma conectada, en el orden TikTok, Twitch, YouTube, Kick. Solo TikTok tiene `views`: los de las demás son 0.
- `ranks` es el ranking de TikTok, y cada elemento es `{ username, handle, profilePictures, userId, platform, score, position }`.

### Fans y quienes más regalan

Cada fan de `FANS`:

```ts
interface Fan {
  userId: string;
  username: string; // nombre visible
  handle: string; // @usuario
  fanLevel: number;
  fanBadge: string; // la imagen de la insignia del nivel de fan
  superfan: boolean; // Super Fan, según sus últimos eventos
  seenAt: number; // cuándo lo vio Tokio por última vez, en ms desde 1970
}
```

Los fans no traen foto de perfil, porque los enlaces de TikTok a esas fotos vencen en un par de días. Para un fan que está en el LIVE, tómala del `user` de sus eventos. Los enlaces de la insignia no vencen.

Cada espectador de `GIFTERS`:

```ts
interface TopGifter {
  userId: string;
  username: string; // nombre visible
  handle: string; // @usuario
  picture: string; // su foto de perfil, de su último regalo
  live: { coins: number; gifts: number }; // en este LIVE, 0 si no envió ninguno
  allTime: { coins: number; gifts: number }; // en todos los LIVEs que guardó el perfil
  giftedAt: number; // cuándo llegó su último regalo, en ms desde 1970
  platform: "tiktok" | "twitch" | "youtube" | "kick"; // se completa como el de un espectador
}
```

`picture` está vacío cuando TikTok no envió ninguna. Sus enlaces vencen unos 2 días después de que TikTok los envía, así que, si uno no carga, muestra otra cosa, como su inicial.
