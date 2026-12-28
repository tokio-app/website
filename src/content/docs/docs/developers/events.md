---
title: Events
description: Every event Tokio sends to overlays, with its data.
---

Subscribe with `tokio.on(TOKIO_EVENTS.<NAME>, callback)`. Over a raw WebSocket, the `type` of each message is the event name in the table.

## LIVE events

| Constant         | Event name                 | Sent when                                       |
| ---------------- | -------------------------- | ----------------------------------------------- |
| `CHAT`           | `tokio:event:chat`         | A viewer sends a chat message                   |
| `FOLLOW`         | `tokio:event:follow`       | A viewer follows you                            |
| `SHARE`          | `tokio:event:share`        | A viewer shares the LIVE                        |
| `LIKE`           | `tokio:event:like`         | A viewer likes the LIVE                         |
| `GIFT`           | `tokio:event:gift`         | A viewer sends a gift                           |
| `ENVELOPE`       | `tokio:event:envelope`     | A treasure envelope or a Super Fan box is sent  |
| `SUPER_FAN`      | `tokio:event:superfan`     | A viewer becomes a Super Fan                    |
| `SUPER_FAN_BOX`  | `tokio:event:superfanbox`  | A Super Fan box is sent, before its `ENVELOPE`  |
| `SUPER_FAN_JOIN` | `tokio:event:superfanjoin` | A Super Fan joins the LIVE                      |
| `MEMBER_JOIN`    | `tokio:event:memberjoin`   | A viewer joins the LIVE                         |
| `ROOM_USER`      | `tokio:event:roomuser`     | The viewer count and top viewers change         |
| `SUBSCRIBE`      | `tokio:event:subscribe`    | A viewer subscribes, renews or becomes a member |
| `GIFT_SUB`       | `tokio:event:giftsub`      | A viewer gifts subscriptions or memberships     |
| `CHEER`          | `tokio:event:cheer`        | A viewer spends Bits on Twitch                  |
| `RAID`           | `tokio:event:raid`         | Another channel raids or hosts you              |
| `REDEEM`         | `tokio:event:redeem`       | A viewer redeems a channel points reward        |
| `SUPER_CHAT`     | `tokio:event:superchat`    | A viewer sends a Super Chat or Super Sticker    |
| `KICKS`          | `tokio:event:kicks`        | A viewer sends Kicks on Kick                    |
| `MUSIC_CHANGE`   | `tokio:event:music:change` | The music request queue changes                 |

## Platforms

Tokio connects to TikTok, Twitch, YouTube and Kick, alone or several in the same LIVE. Each platform sends some of the events:

| Events                                                                                     | Come from                          |
| ------------------------------------------------------------------------------------------ | ---------------------------------- |
| `CHAT` and chat emotes                                                                     | TikTok, Twitch, YouTube and Kick   |
| `FOLLOW`                                                                                   | TikTok and Twitch                  |
| `GIFT`                                                                                     | TikTok and YouTube                 |
| `SUBSCRIBE`, `GIFT_SUB`                                                                    | Twitch, YouTube and Kick           |
| `RAID`, `REDEEM`                                                                           | Twitch and Kick                    |
| `SHARE`, `LIKE`, `ENVELOPE`, `SUPER_FAN`, `SUPER_FAN_BOX`, `SUPER_FAN_JOIN`, `MEMBER_JOIN` | TikTok                             |
| `CHEER`                                                                                    | Twitch                             |
| `SUPER_CHAT`                                                                               | YouTube                            |
| `KICKS`                                                                                    | Kick                               |
| `ROOM_USER`                                                                                | All of them, summed and each apart |

An overlay gets the events of every platform the profile connects to, and `user.platform` tells them apart. [The LIVE's platforms](#the-lives-platforms) says which ones the LIVE is on. Twitch only has Bits and channel points on Affiliate and Partner channels.

In Tokio's previews, **Test** sends the events of the profile's platforms, each the way its platform sends it. `MUSIC_CHANGE`, `FANS`, `GIFTERS` and `LIVE` only come there with **Test**, as samples.

## Settings

Tokio sends `CONFIG` (`tokio:config`) with the overlay's settings when the streamer saves them, and on each change while they edit them in the preview. See [Settings](/docs/developers/building-an-overlay/#settings).

## Fans

Tokio sends `FANS` (`tokio:fans`) with the TikTok fans the streamer's profile has seen in its LIVEs: when the overlay connects, after a profile switch, and when the list changes, at most every 5 seconds.

TikTok only sends a viewer's fan level when they do something in the LIVE, so this list has fans your overlay hasn't seen yet. It holds up to 100, from the highest fan level down and, at the same level, the most recently seen first.

## Gifters

Tokio sends `GIFTERS` (`tokio:gifters`) with the top gifters, at most once a second: when the overlay connects, after a profile loads, when a LIVE starts, ends or is deleted, when the history is cleared, and on gifts.

`live` is this LIVE's top 10 by coins, empty while Tokio isn't connected. `allTime` is the top 10 across every LIVE the profile kept, this one included. Ties go to whoever got there first.

Only TikTok gifts count. Treasure chests, Super Fan subscriptions, Bits, Super Chats, YouTube's Gifts and Kicks don't.

## The LIVE's platforms

Tokio sends `LIVE` (`tokio:live`) with the platforms the LIVE is on: when the overlay connects, when a LIVE starts or ends, and when a platform joins or leaves it.

`platforms` lists them in the order TikTok, Twitch, YouTube, Kick, each as `{ platform, channel }`, and is empty while Tokio isn't connected. A platform stays in it while Tokio reconnects to it.

`channel` is the streamer's channel there, without "@": TikTok's username, Twitch's login, YouTube's handle and Kick's channel. When the streamer gave Tokio a YouTube link without the handle, like a LIVE's, it's the channel's name.

## Music

Tokio sends `MUSIC_CHANGE` with the whole song request queue each time it changes and when its last song ends. An overlay also gets it as it connects, while the queue has songs.

The queue is in order: the songs already played, the one playing (`playing: true`), then the ones waiting. When no song is playing, the queue is empty or its last song ended.

`title` is the song and its artists, as `Song - Artist`. Tokio can't tell when a song is paused, so `playing` only marks where the queue is.

## Connection events

These come from `@tokioapp/overlay` itself, about its WebSocket. Tokio's previews don't use one, so don't wait for `OPEN` to show the overlay.

| Constant | Event name    | Data                         |
| -------- | ------------- | ---------------------------- |
| `OPEN`   | `tokio:open`  | none                         |
| `CLOSE`  | `tokio:close` | `{ code, reason, wasClean }` |
| `ERROR`  | `tokio:error` | `{ type, message?, error? }` |

## Data

Most events include the viewer who triggered them:

```ts
interface UserData {
  username: string; // display name
  handle: string; // @handle
  profilePictures: string[];
  superfan?: boolean;
  follower?: boolean;
  moderator?: boolean;
  vip?: boolean; // a VIP on Twitch or Kick
  fanLevel?: number;
  fanBadge?: string; // the picture of the fan level's badge
  userId?: string; // the platform's id, which stays when the handle changes
  platform: "tiktok" | "twitch" | "youtube" | "kick"; // where the viewer is
  subMonths?: number; // months subscribed or a member, from their chat badge
}
```

Tokio leaves `platform` out for TikTok viewers and `@tokioapp/overlay` fills in `"tiktok"`, so only a raw WebSocket sees it missing.

On a `CHAT`, the other fields depend on the platform:

| Field                  | TikTok             | Twitch                      | YouTube                     | Kick                        |
| ---------------------- | ------------------ | --------------------------- | --------------------------- | --------------------------- |
| `userId`               | The id, like `123` | `twitch:1234`               | `youtube:UC…`, the channel  | `kick:1234`                 |
| `superfan`             | Super Fans         | Subscribers                 | Members                     | Subscribers and founders    |
| `moderator`            | Moderators         | Moderators and the streamer | Moderators and the streamer | Moderators and the streamer |
| `vip`                  | Missing            | VIPs                        | Missing                     | VIPs                        |
| `follower`             | Followers          | Always `false`              | Always `false`              | Always `false`              |
| `fanLevel`, `fanBadge` | Yes                | Missing                     | Missing                     | Missing                     |
| `profilePictures`      | Yes                | Empty                       | Yes                         | Empty                       |
| `subMonths`            | Missing            | Months subscribed           | The badge's last milestone  | Months subscribed           |

`fanBadge` is a heart that changes every 10 levels, without the number, so draw `fanLevel` next to it. It's empty for a viewer who isn't a fan. A YouTube member of a year has 12 `subMonths`, and a new one none.

On the other events:

- TikTok's `follower` and `moderator` are only real on `CHAT` and `GIFT`. The rest send `false`, even `FOLLOW`.
- Twitch's and Kick's events and YouTube's `GIFT` leave out `moderator`, `superfan`, `vip` and `subMonths`.
- Twitch's viewers come with a profile picture when Tokio can get it, and so do Kicks senders.
- An anonymous Twitch viewer's cheer, subscription or gift has the username `Anonymous` and no `userId`.
- A YouTube Gift's sender has their @handle as `userId`, like `youtube:@tokio`, when Tokio can't find their channel id.
- Kick's `SUBSCRIBE` and `GIFT_SUB` have no `userId` when Tokio can't find it, and its `RAID` and `REDEEM` never do.

| Event                                                  | Data                                                                      |
| ------------------------------------------------------ | ------------------------------------------------------------------------- |
| `CHAT`                                                 | `{ user, comment: { content, emotes, lang, translation? } }`              |
| `FOLLOW`, `SUPER_FAN`, `SUPER_FAN_JOIN`, `MEMBER_JOIN` | `{ user }`                                                                |
| `SHARE`                                                | `{ user, shareCount }`                                                    |
| `LIKE`                                                 | `{ user, likeCount, totalLikes }`                                         |
| `GIFT`                                                 | `{ user, gift: { id, name, coins, type, comboCount, repeatEnd, image } }` |
| `ENVELOPE`, `SUPER_FAN_BOX`                            | none                                                                      |
| `SUBSCRIBE`                                            | `{ user, tier, months, message }`                                         |
| `GIFT_SUB`                                             | `{ user, count, tier }`                                                   |
| `CHEER`                                                | `{ user, bits, message }`                                                 |
| `RAID`                                                 | `{ user, viewers }`                                                       |
| `REDEEM`                                               | `{ user, reward: { id, title, cost }, input }`                            |
| `SUPER_CHAT`                                           | `{ user, amount, usd, message, sticker }`                                 |
| `KICKS`                                                | `{ user, kicks, message }`                                                |
| `ROOM_USER`                                            | `{ views, viewers, ranks, platforms }`                                    |
| `MUSIC_CHANGE`                                         | The queue: `{ title, thumbnail, playing, played }[]`                      |
| `FANS`                                                 | `{ fans: Fan[] }`                                                         |
| `GIFTERS`                                              | `{ live: TopGifter[], allTime: TopGifter[] }`                             |
| `LIVE`                                                 | `{ platforms: { platform, channel }[] }`                                  |

`message` and `input` are empty when the viewer wrote nothing.

### Chat

- `content` is what the viewer typed, without Twitch's and Kick's emote codes or Twitch's cheermotes. It's empty for a comment made only of emotes.
- Each emote is `{ emoteID, index, images }`, and `index` points into `content`, not the translation. Off TikTok, `emoteID` starts with the platform, like `twitch:` and its id.
- YouTube's emotes are its members' custom emojis. Standard emojis stay in `content`.
- `lang` is the language TikTok tagged the message with, empty when it didn't and on every other platform.
- `translation` is `{ text, from, to }`, with both languages as lowercase codes, like `en` and `es`. It comes with [Chat translation](/docs/features/chat-translation/) on, when TikTok tagged another language than the streamer's. Chat commands and messages Tokio couldn't translate come without it, so fall back to `content`.

### Gifts and likes

- `gift.id` is a string, while a `gifts` setting's value is a number, so compare them with `Number(gift.id)`.
- `coins` is one gift's price, so a streak is worth `coins × comboCount`. `image` is the URL of the gift's picture.
- A YouTube Gift, bought with Jewels, has an `id` of `youtube:` and its picture's file name, like `youtube:vicecity_heart_v2`, and `coins: 0`, since YouTube doesn't say what it costs. A combo comes as one `GIFT`, with how many in `comboCount` and `repeatEnd: true`.
- `totalLikes` can drop for a while, so keep the highest you've seen.

:::tip[Gift combos]
A gift streak sends several `GIFT` events with a growing `comboCount`. The last one has `repeatEnd: true`; react to that one for a single reaction per combo.
:::

### Subscriptions, Bits, raids and rewards

- `SUBSCRIBE`'s `months` is how many months the viewer has subscribed, 1 for a new subscription. On YouTube it's a membership: a new member, or a milestone.
- `tier` is Twitch's `"1000"`, `"2000"` or `"3000"`, or `"prime"` for a Prime subscription. It's always empty on YouTube and Kick.
- `GIFT_SUB` comes once for the whole gift, with how many in `count`.
- `CHEER`'s and `SUBSCRIBE`'s `message` comes without cheermotes. `KICKS`' is what the viewer pinned with them.
- `RAID`'s `user` is the streamer who raids or hosts you, and `viewers` the people they brought.
- `REDEEM`'s `input` is what the reward asked the viewer to type.

### Super Chats

- `amount` is what the viewer paid, as YouTube shows it, like `"$4.99"`. Amounts can be in different currencies, so add up `usd` instead.
- `usd` is the amount in US dollars at the day's exchange rates. It's `null` when Tokio couldn't read the amount, before the rates load, or for a currency they don't have.
- `sticker` is a Super Sticker's picture URL, empty for a Super Chat.

### Room

- `ROOM_USER`'s `viewers` is how many watch now and `views` the LIVE's total, both added up across the platforms. Twitch's and YouTube's viewer counts update every 30 seconds, and Kick's every 60.
- `platforms` has each connected platform's own `{ platform, viewers, views }`, in the order TikTok, Twitch, YouTube, Kick. Only TikTok has `views`: the others' are 0.
- `ranks` are TikTok's, each `{ username, handle, profilePictures, userId, platform, score, position }`.

### Fans and gifters

Each fan in `FANS`:

```ts
interface Fan {
  userId: string;
  username: string; // display name
  handle: string; // @handle
  fanLevel: number;
  fanBadge: string; // the picture of the fan level's badge
  superfan: boolean; // a Super Fan, as their latest events said
  seenAt: number; // when Tokio last saw them, in ms since the epoch
}
```

Fans have no profile picture, since TikTok's links to them expire within a couple of days. For a fan in the LIVE, take it from the `user` of their events. The badge's links don't expire.

Each gifter in `GIFTERS`:

```ts
interface TopGifter {
  userId: string;
  username: string; // display name
  handle: string; // @handle
  picture: string; // their profile picture, from their latest gift
  live: { coins: number; gifts: number }; // in this LIVE, 0 if they sent none
  allTime: { coins: number; gifts: number }; // in every LIVE the profile kept
  giftedAt: number; // when their last gift came, in ms since the epoch
  platform: "tiktok" | "twitch" | "youtube" | "kick"; // filled in like a viewer's
}
```

`picture` is empty when TikTok sent none. Its links expire about 2 days after TikTok sends them, so fall back to something, such as their initial, when one fails to load.
