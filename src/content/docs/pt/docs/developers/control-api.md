---
title: API de controle
description: Pule músicas, pare o TTS, repita alertas e pause o Tokio pelo Stream Deck, pelo Companion ou por um script.
---

Os [controles da LIVE](/pt/docs/features/live-controls/) respondem a requisições web de um plugin do Stream Deck, do Bitfocus Companion, do Touch Portal ou de um script.

## Configure

1. Em **Configurações → Controle remoto**, marque **Ativar controle remoto**. O servidor de overlays também precisa estar ativado.
2. Clique em **Mostrar QR Code e chave** e copie a **Chave**.
3. Envie toda requisição com o header `Authorization: Bearer <chave>`.

No computador que roda o Tokio, envie as requisições para `http://localhost:37891`. De outro dispositivo, use o endereço de rede do computador, como `http://192.168.1.20:37891` (está em **Configurações → Servidor de overlays**).

## Requisições

| Requisição                      | O que faz                                                    |
| ------------------------------- | ------------------------------------------------------------ |
| `GET /remote/api/state`         | Diz se o Tokio está pausado, a LIVE atual e a música tocando |
| `POST /remote/api/skip-song`    | Pula a música                                                |
| `POST /remote/api/stop-tts`     | Para a mensagem que está sendo lida                          |
| `POST /remote/api/replay-alert` | Repete os alertas do último evento                           |
| `POST /remote/api/pause`        | Pausa o Tokio, ou o retoma                                   |

`state` responde com o que a [página do celular](/pt/docs/features/live-controls/#do-celular-ou-de-outro-computador) mostra:

```json
{
  "paused": false,
  "live": "lucia.lima",
  "music": true,
  "song": { "title": "Midnight Drive - Luna Park", "thumbnail": "https://..." },
  "canReplay": true
}
```

`live` é o @usuário da LIVE em que o Tokio está, ou `null`. `music` diz se há um player de música conectado, e `song` é a música que ele está tocando, ou `null`. `canReplay` diz se **Repetir último alerta** tem um alerta para tocar. Campos novos podem aparecer no futuro.

Qualquer outra requisição responde `{ "done": true, "paused": false }`: `paused` é o estado depois dela, e `done` é `false` quando não havia nada a fazer, como nenhum alerta para repetir ainda, música não conectada ou uma pausa que já estava ativa.

Sem corpo, `pause` alterna entre pausado e não pausado. Envie `{ "paused": true }` ou `{ "paused": false }` como JSON, com `Content-Type: application/json`, para definir o estado. Sem esse header, o Tokio ignora o corpo e alterna.

```sh
curl -X POST http://localhost:37891/remote/api/pause \
  -H "Authorization: Bearer <chave>" \
  -H "Content-Type: application/json" \
  -d '{ "paused": true }'
```

## Erros

| Status   | O que aconteceu                                                                                                            |
| -------- | -------------------------------------------------------------------------------------------------------------------------- |
| 401      | A chave está faltando ou está errada. Depois de criar uma chave nova no Tokio, copie de novo.                              |
| 403      | O controle remoto está desativado em **Configurações → Controle remoto**.                                                  |
| 400, 413 | O corpo não é um JSON válido, tem campos além de `paused`, tem um `paused` que não é `true` nem `false`, ou passa de 1 KB. |
| 404      | Essa requisição não existe.                                                                                                |
| 500      | O controle falhou. O `error` da resposta diz por quê.                                                                      |
