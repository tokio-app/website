---
title: Eventos
description: Todos os eventos que o Tokio envia aos overlays, com os dados.
---

Inscreva um callback com `tokio.on(TOKIO_EVENTS.<NAME>, callback)`. Em um WebSocket direto, o `type` de cada mensagem é o nome do evento na tabela.

## Eventos da LIVE

| Constante        | Nome do evento             | Enviado quando                                          |
| ---------------- | -------------------------- | ------------------------------------------------------- |
| `CHAT`           | `tokio:event:chat`         | Um espectador manda uma mensagem no chat                |
| `FOLLOW`         | `tokio:event:follow`       | Um espectador segue você                                |
| `SHARE`          | `tokio:event:share`        | Um espectador compartilha a LIVE                        |
| `LIKE`           | `tokio:event:like`         | Um espectador curte a LIVE                              |
| `GIFT`           | `tokio:event:gift`         | Um espectador envia um presente                         |
| `ENVELOPE`       | `tokio:event:envelope`     | Um baú do tesouro ou um Baú de Superfã é enviado        |
| `SUPER_FAN`      | `tokio:event:superfan`     | Um espectador vira Superfã                              |
| `SUPER_FAN_BOX`  | `tokio:event:superfanbox`  | Um Baú de Superfã é enviado, antes do `ENVELOPE`        |
| `SUPER_FAN_JOIN` | `tokio:event:superfanjoin` | Um Superfã entra na LIVE                                |
| `MEMBER_JOIN`    | `tokio:event:memberjoin`   | Um espectador entra na LIVE                             |
| `ROOM_USER`      | `tokio:event:roomuser`     | O número de espectadores e o ranking deles mudam        |
| `SUBSCRIBE`      | `tokio:event:subscribe`    | Um espectador se inscreve, renova ou vira membro        |
| `GIFT_SUB`       | `tokio:event:giftsub`      | Um espectador dá inscrições ou assinaturas de presente  |
| `CHEER`          | `tokio:event:cheer`        | Um espectador gasta Bits na Twitch                      |
| `RAID`           | `tokio:event:raid`         | Outro canal faz uma raid ou um host no seu              |
| `REDEEM`         | `tokio:event:redeem`       | Um espectador resgata uma recompensa de pontos do canal |
| `SUPER_CHAT`     | `tokio:event:superchat`    | Um espectador envia um Super Chat ou um Super Sticker   |
| `KICKS`          | `tokio:event:kicks`        | Um espectador envia Kicks na Kick                       |
| `MUSIC_CHANGE`   | `tokio:event:music:change` | A fila de pedidos de música muda                        |

## Plataformas

O Tokio se conecta ao TikTok, à Twitch, ao YouTube e à Kick, a um só ou a vários na mesma LIVE. Cada plataforma envia alguns dos eventos:

| Eventos                                                                                    | Vêm de                            |
| ------------------------------------------------------------------------------------------ | --------------------------------- |
| `CHAT` e emotes do chat                                                                    | TikTok, Twitch, YouTube e Kick    |
| `FOLLOW`                                                                                   | TikTok e Twitch                   |
| `GIFT`                                                                                     | TikTok e YouTube                  |
| `SUBSCRIBE`, `GIFT_SUB`                                                                    | Twitch, YouTube e Kick            |
| `RAID`, `REDEEM`                                                                           | Twitch e Kick                     |
| `SHARE`, `LIKE`, `ENVELOPE`, `SUPER_FAN`, `SUPER_FAN_BOX`, `SUPER_FAN_JOIN`, `MEMBER_JOIN` | TikTok                            |
| `CHEER`                                                                                    | Twitch                            |
| `SUPER_CHAT`                                                                               | YouTube                           |
| `KICKS`                                                                                    | Kick                              |
| `ROOM_USER`                                                                                | Todas, somadas e cada uma à parte |

Um overlay recebe os eventos de todas as plataformas às quais o perfil se conecta, e o `user.platform` diferencia cada uma. [As plataformas da LIVE](#as-plataformas-da-live) diz em quais a LIVE está. A Twitch só tem Bits e pontos do canal em canais de Afiliados e Parceiros.

Nas prévias do Tokio, **Testar** envia os eventos das plataformas do perfil, cada um do jeito que a plataforma envia. `MUSIC_CHANGE`, `FANS`, `GIFTERS` e `LIVE` só chegam lá com **Testar**, como exemplos.

## Configurações

O Tokio envia `CONFIG` (`tokio:config`) com as configurações do overlay quando o streamer salva, e a cada mudança enquanto ele edita na prévia. Veja [Configurações](/pt/docs/developers/building-an-overlay/#configurações).

## Fãs

O Tokio envia `FANS` (`tokio:fans`) com os fãs do TikTok que o perfil do streamer viu nas LIVEs dele: quando o overlay se conecta, depois de uma troca de perfil e quando a lista muda, no máximo a cada 5 segundos.

O TikTok só envia o nível de fã de um espectador quando ele faz algo na LIVE, então essa lista tem fãs que seu overlay ainda não viu. Ela tem até 100, do maior nível de fã para o menor e, no mesmo nível, os vistos mais recentemente primeiro.

## Presenteadores

O Tokio envia `GIFTERS` (`tokio:gifters`) com os maiores presenteadores, no máximo uma vez por segundo: quando o overlay se conecta, depois que um perfil carrega, quando uma LIVE começa, termina ou é excluída, quando o histórico é limpo, e a cada presente.

`live` é o top 10 por moedas desta LIVE, vazio enquanto o Tokio não está conectado. `allTime` é o top 10 somando todas as LIVEs salvas no perfil, incluindo esta. Em caso de empate, ganha quem chegou lá primeiro.

Só os presentes do TikTok contam. Baús do tesouro, inscrições de Superfã, Bits, Super Chats, os presentes do YouTube e Kicks não contam.

## As plataformas da LIVE

O Tokio envia `LIVE` (`tokio:live`) com as plataformas em que a LIVE está: quando o overlay se conecta, quando uma LIVE começa ou termina, e quando uma plataforma entra ou sai dela.

`platforms` lista as plataformas na ordem TikTok, Twitch, YouTube, Kick, cada uma como `{ platform, channel }`, e fica vazio enquanto o Tokio não está conectado. Uma plataforma continua na lista enquanto o Tokio se reconecta a ela.

`channel` é o canal do streamer lá, sem “@”: o nome de usuário no TikTok, o login na Twitch, o handle no YouTube e o canal na Kick. Quando o streamer deu ao Tokio um link do YouTube sem o handle, como o de uma LIVE, é o nome do canal.

## Música

O Tokio envia `MUSIC_CHANGE` com a fila inteira de pedidos de música cada vez que ela muda e quando a última música termina. Um overlay também a recebe ao se conectar, enquanto a fila tiver músicas.

A fila vem em ordem: as músicas já tocadas, a que está tocando (`playing: true`) e depois as que estão esperando. Quando nenhuma música está tocando, a fila está vazia ou a última música terminou.

`title` é a música e os artistas, como `Música - Artista`. O Tokio não sabe quando uma música está pausada, então `playing` só marca em que ponto a fila está.

## Eventos de conexão

Estes vêm do próprio `@tokioapp/overlay` e falam do WebSocket dele. As prévias do Tokio não usam um, então não espere o `OPEN` para mostrar o overlay.

| Constante | Nome do evento | Dados                        |
| --------- | -------------- | ---------------------------- |
| `OPEN`    | `tokio:open`   | nenhum                       |
| `CLOSE`   | `tokio:close`  | `{ code, reason, wasClean }` |
| `ERROR`   | `tokio:error`  | `{ type, message?, error? }` |

## Dados

A maioria dos eventos inclui o espectador que os disparou:

```ts
interface UserData {
  username: string; // nome de exibição
  handle: string; // @usuário
  profilePictures: string[];
  superfan?: boolean;
  follower?: boolean;
  moderator?: boolean;
  vip?: boolean; // VIP na Twitch ou na Kick
  fanLevel?: number;
  fanBadge?: string; // a imagem do selo do nível de fã
  userId?: string; // o id da plataforma, que continua quando o @usuário muda
  platform: "tiktok" | "twitch" | "youtube" | "kick"; // onde o espectador está
  subMonths?: number; // meses de inscrição ou de membro, pelo selo no chat
}
```

O Tokio não envia `platform` para espectadores do TikTok, e o `@tokioapp/overlay` preenche com `"tiktok"`, então só um WebSocket direto vê o campo ausente.

Em um `CHAT`, os outros campos dependem da plataforma:

| Campo                  | TikTok           | Twitch                   | YouTube                  | Kick                     |
| ---------------------- | ---------------- | ------------------------ | ------------------------ | ------------------------ |
| `userId`               | O id, como `123` | `twitch:1234`            | `youtube:UC…`, o canal   | `kick:1234`              |
| `superfan`             | Superfãs         | Inscritos                | Membros                  | Inscritos e fundadores   |
| `moderator`            | Moderadores      | Moderadores e o streamer | Moderadores e o streamer | Moderadores e o streamer |
| `vip`                  | Ausente          | VIPs                     | Ausente                  | VIPs                     |
| `follower`             | Seguidores       | Sempre `false`           | Sempre `false`           | Sempre `false`           |
| `fanLevel`, `fanBadge` | Sim              | Ausentes                 | Ausentes                 | Ausentes                 |
| `profilePictures`      | Sim              | Vazio                    | Sim                      | Vazio                    |
| `subMonths`            | Ausente          | Meses de inscrição       | O último marco do selo   | Meses de inscrição       |

`fanBadge` é um coração que muda a cada 10 níveis, sem o número, então desenhe o `fanLevel` ao lado. Fica vazio para um espectador que não é fã. Um membro do YouTube há um ano tem 12 em `subMonths`, e um novo não tem nada.

Nos outros eventos:

- O `follower` e o `moderator` do TikTok só são reais em `CHAT` e `GIFT`. Os demais enviam `false`, até o `FOLLOW`.
- Os eventos da Twitch e da Kick e o `GIFT` do YouTube não trazem `moderator`, `superfan`, `vip` e `subMonths`.
- Os espectadores da Twitch vêm com foto de perfil quando o Tokio consegue obtê-la, e quem envia Kicks também.
- O cheer, a inscrição ou o presente de um espectador anônimo da Twitch tem o nome `Anonymous` e não tem `userId`.
- Quem envia um presente do YouTube tem o @usuário como `userId`, como `youtube:@tokio`, quando o Tokio não encontra o id do canal.
- O `SUBSCRIBE` e o `GIFT_SUB` da Kick não têm `userId` quando o Tokio não o encontra, e o `RAID` e o `REDEEM` dela nunca têm.

| Evento                                                 | Dados                                                                     |
| ------------------------------------------------------ | ------------------------------------------------------------------------- |
| `CHAT`                                                 | `{ user, comment: { content, emotes, lang, translation? } }`              |
| `FOLLOW`, `SUPER_FAN`, `SUPER_FAN_JOIN`, `MEMBER_JOIN` | `{ user }`                                                                |
| `SHARE`                                                | `{ user, shareCount }`                                                    |
| `LIKE`                                                 | `{ user, likeCount, totalLikes }`                                         |
| `GIFT`                                                 | `{ user, gift: { id, name, coins, type, comboCount, repeatEnd, image } }` |
| `ENVELOPE`, `SUPER_FAN_BOX`                            | nenhum                                                                    |
| `SUBSCRIBE`                                            | `{ user, tier, months, message }`                                         |
| `GIFT_SUB`                                             | `{ user, count, tier }`                                                   |
| `CHEER`                                                | `{ user, bits, message }`                                                 |
| `RAID`                                                 | `{ user, viewers }`                                                       |
| `REDEEM`                                               | `{ user, reward: { id, title, cost }, input }`                            |
| `SUPER_CHAT`                                           | `{ user, amount, usd, message, sticker }`                                 |
| `KICKS`                                                | `{ user, kicks, message }`                                                |
| `ROOM_USER`                                            | `{ views, viewers, ranks, platforms }`                                    |
| `MUSIC_CHANGE`                                         | A fila: `{ title, thumbnail, playing, played }[]`                         |
| `FANS`                                                 | `{ fans: Fan[] }`                                                         |
| `GIFTERS`                                              | `{ live: TopGifter[], allTime: TopGifter[] }`                             |
| `LIVE`                                                 | `{ platforms: { platform, channel }[] }`                                  |

`message` e `input` ficam vazios quando o espectador não escreveu nada.

### Chat

- `content` é o que o espectador digitou, sem os códigos de emotes da Twitch e da Kick nem os cheermotes da Twitch. Fica vazio em um comentário feito só de emotes.
- Cada emote é `{ emoteID, index, images }`, e o `index` aponta para `content`, não para a tradução. Fora do TikTok, `emoteID` começa com a plataforma, como `twitch:` e o id dele.
- Os emotes do YouTube são os emojis personalizados dos membros. Os emojis padrão continuam em `content`.
- `lang` é o idioma com que o TikTok marcou a mensagem, vazio quando não marcou e em todas as outras plataformas.
- `translation` é `{ text, from, to }`, com os dois idiomas como códigos em minúsculas, como `en` e `es`. Ela vem com a [Tradução do chat](/pt/docs/features/chat-translation/) ativada, quando o TikTok marcou um idioma diferente do idioma do streamer. Comandos de chat e mensagens que o Tokio não conseguiu traduzir vêm sem ela, então use `content` nesses casos.

### Presentes e curtidas

- `gift.id` é uma string, enquanto o valor de uma configuração `gifts` é um número, então compare com `Number(gift.id)`.
- `coins` é o preço de um presente, então um combo vale `coins × comboCount`. `image` é a URL da imagem do presente.
- Um presente do YouTube, comprado com Joias, tem um `id` formado por `youtube:` e o nome do arquivo da imagem, como `youtube:vicecity_heart_v2`, e `coins: 0`, já que o YouTube não diz quanto ele custa. Um combo chega como um só `GIFT`, com a quantidade em `comboCount` e `repeatEnd: true`.
- `totalLikes` pode cair por um tempo, então fique com o maior que você viu.

:::tip[Combos de presentes]
Um combo de presentes envia vários eventos `GIFT` com um `comboCount` crescente. O último tem `repeatEnd: true`; reaja a ele para ter uma única reação por combo.
:::

### Inscrições, Bits, raids e recompensas

- O `months` do `SUBSCRIBE` é há quantos meses o espectador está inscrito, 1 em uma inscrição nova. No YouTube, é uma assinatura de membro: um membro novo ou um marco.
- `tier` é o `"1000"`, `"2000"` ou `"3000"` da Twitch, ou `"prime"` para uma inscrição Prime. Fica sempre vazio no YouTube e na Kick.
- `GIFT_SUB` chega uma vez só pelo presente inteiro, com a quantidade em `count`.
- O `message` do `CHEER` e do `SUBSCRIBE` vem sem cheermotes. O de `KICKS` é o que o espectador fixou com eles.
- O `user` do `RAID` é o streamer que faz a raid ou o host no seu canal, e `viewers` são as pessoas que ele trouxe.
- O `input` do `REDEEM` é o que a recompensa pediu para o espectador digitar.

### Super Chats

- `amount` é o que o espectador pagou, como o YouTube mostra, por exemplo `"$4.99"`. Os valores podem estar em moedas diferentes, então some `usd`.
- `usd` é o valor em dólares pelas cotações do dia. É `null` quando o Tokio não conseguiu ler o valor, antes de as cotações carregarem ou para uma moeda que elas não têm.
- `sticker` é a URL da imagem de um Super Sticker, vazia em um Super Chat.

### Sala

- O `viewers` do `ROOM_USER` é quantos estão assistindo agora e `views` é o total da LIVE, ambos somados entre as plataformas. O número de espectadores da Twitch e do YouTube é atualizado a cada 30 segundos, e o da Kick, a cada 60.
- `platforms` tem o `{ platform, viewers, views }` de cada plataforma conectada, na ordem TikTok, Twitch, YouTube, Kick. Só o TikTok tem `views`: nas outras, é 0.
- `ranks` são os do TikTok, cada um `{ username, handle, profilePictures, userId, platform, score, position }`.

### Fãs e presenteadores

Cada fã em `FANS`:

```ts
interface Fan {
  userId: string;
  username: string; // nome de exibição
  handle: string; // @usuário
  fanLevel: number;
  fanBadge: string; // a imagem do selo do nível de fã
  superfan: boolean; // Superfã, segundo os últimos eventos dele
  seenAt: number; // quando o Tokio o viu pela última vez, em ms desde 1970
}
```

Os fãs não têm foto de perfil, porque os links do TikTok para elas expiram em um ou dois dias. Para um fã que está na LIVE, pegue a foto do `user` dos eventos dele. Os links do selo não expiram.

Cada presenteador em `GIFTERS`:

```ts
interface TopGifter {
  userId: string;
  username: string; // nome de exibição
  handle: string; // @usuário
  picture: string; // a foto de perfil dele, do último presente
  live: { coins: number; gifts: number }; // nesta LIVE, 0 se não enviou nenhum
  allTime: { coins: number; gifts: number }; // em todas as LIVEs salvas no perfil
  giftedAt: number; // quando chegou o último presente, em ms desde 1970
  platform: "tiktok" | "twitch" | "youtube" | "kick"; // preenchido como o de um espectador
}
```

`picture` fica vazio quando o TikTok não enviou nenhuma. Os links expiram cerca de 2 dias depois que o TikTok os envia, então use uma alternativa, como a inicial do nome, quando um deles não carregar.
