---
title: Criar um overlay
description: Faça seu próprio overlay do Tokio com HTML puro ou qualquer framework e teste com eventos de exemplo.
---

Um overlay é uma página da web, escrita à mão ou feita com React, Vue, Svelte ou qualquer outro framework: o Tokio só precisa da pasta pronta. Ele serve a pasta em `http://tokio-app.local:37891/<overlay-id>/` e envia para a página cada evento da LIVE por um WebSocket.

## Estrutura da pasta

```
my-overlay/
├── info.yaml     # nome e versão
├── config.yaml   # configurações mostradas na galeria do Tokio (opcional)
└── index.html    # o overlay, ou a saída do build do seu framework
```

Os outros arquivos da pasta (scripts, estilos, imagens) são servidos ao lado do `index.html`.

### info.yaml

```yaml
name: Likes Counter
version: "1.0.0"
config: true
platforms: [tiktok]
size: { width: 400, height: 120 }
```

| Chave       | Descrição                                                                                                                                                                                                                                                                                                                                                                    |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `name`      | Aparece na galeria.                                                                                                                                                                                                                                                                                                                                                          |
| `version`   | A versão do seu overlay, entre aspas: o YAML lê `1.0` como número, e o Tokio recusa.                                                                                                                                                                                                                                                                                         |
| `config`    | Obrigatória: `true` quando o overlay tem um `config.yaml` com configurações; senão, `false`.                                                                                                                                                                                                                                                                                 |
| `commands`  | Opcional: os [comandos de chat](#comandos-de-chat) que seu overlay responde e que não estão em nenhuma configuração, como `["!join"]`.                                                                                                                                                                                                                                       |
| `platforms` | Opcional: as plataformas com que seu overlay funciona, como uma lista de `tiktok`, `twitch`, `youtube` e `kick`, ou `any`, o padrão. Quando o perfil não usa nenhuma delas, o cartão do overlay diz onde ele funciona.                                                                                                                                                       |
| `size`      | Opcional: o espaço de que seu overlay precisa no [Overlay Studio](/pt/docs/features/overlay-studio/), em pixels, até 3840. Ele começa em uma caixa desse tamanho, e uma caixa menor encolhe o overlay em vez de cortar. Escreva `fill` se ele se adapta a qualquer caixa: aí redimensionar a caixa redimensiona a página dele. Sem essa chave, a caixa começa com 720 × 720. |

### O bloco tokio-setup

O `index.html` precisa ter um bloco de setup, aberto exatamente com `<script id="tokio-setup">`, ou o Tokio se recusa a importar o overlay. Escreva o bloco antes dos scripts que o leem:

```html
<script id="tokio-setup">
  window.__OVERLAY_ID__ = "";
  window.__OVERLAY_CONFIG__ = { title: "Likes", main_color: "#ffffff" };
</script>
```

- `window.__OVERLAY_ID__` é obrigatório. Passe esse valor para `tokio.connect`, nunca um ID fixo no código: as prévias do Tokio só chegam ao overlay pelo ID dele.
- `window.__OVERLAY_CONFIG__` é só para overlays com configurações (`config: true`). Coloque nele os padrões do `config.yaml`: veja [Configurações](#configurações).

Não coloque mais nada no bloco. O Tokio substitui tudo o que está dentro pelo ID do overlay, pelas configurações salvas e por um script que manda o WebSocket do overlay para o computador certo.

## Como ouvir os eventos

O [`@tokioapp/overlay`](https://www.npmjs.com/package/@tokioapp/overlay) (MIT) se conecta ao Tokio e entrega os eventos para você. Os overlays que você importa precisam dele: as prévias do Tokio enviam os eventos para o iframe do overlay, onde a biblioteca os recebe.

Na página Overlays, o Tokio para uma prévia depois de alguns segundos, com os timers e as animações, e ela continua enquanto o mouse está sobre o cartão. Só nesse caso você ouve o som do próprio overlay e, no editor do Overlay Studio, só com **Som na tela** ativado. Na transmissão, ele nunca para.

A biblioteca não tem dependências e vem com um módulo ES, um build CommonJS e um build para navegador, com tipos TypeScript.

- `tokio.on(event, callback)` inscreve um callback em um evento e devolve uma função que cancela a inscrição.
- `tokio.off(event, callback)` remove um callback.
- `tokio.connect(id, url?)` se conecta ao Tokio, em `ws://localhost:37891` a menos que você passe outra URL, e se reconecta sozinho se o Tokio reiniciar. Chame uma vez, quando o overlay iniciar. `tokio.disconnect()` fecha a conexão.

Em [Eventos](/pt/docs/developers/events/) estão todos os eventos e os dados deles.

### Em uma página HTML pura

Carregue o build para navegador de uma CDN. Ele define a global `TokioOverlay`:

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

      // Chega quando o streamer salva as configurações do overlay, e a cada
      // mudança enquanto ele edita na prévia do Tokio.
      tokio.on(TOKIO_EVENTS.CONFIG, apply);

      tokio.on(TOKIO_EVENTS.LIKE, (data) => {
        likes.textContent = data.totalLikes;
      });

      tokio.connect(window.__OVERLAY_ID__);
    </script>
  </body>
</html>
```

### Com um framework

Instale o pacote e importe:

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

`tokio.on` devolve a própria função de cancelar a inscrição, então serve como limpeza de um componente. No React:

```jsx
useEffect(
  () => tokio.on(TOKIO_EVENTS.LIKE, (data) => setLikes(data.totalLikes)),
  [],
);
```

Ao fazer o build do overlay:

- Use caminhos relativos para os assets. O overlay é servido em `/<overlay-id>/`, então caminhos absolutos como `/assets/app.js` não funcionam. No Vite, defina `base: "./"`.
- `info.yaml` e `config.yaml` precisam ficar ao lado do `index.html` gerado pelo build. No Vite, coloque os dois em `public/`.
- Coloque o bloco de setup no template `index.html` para ele sobreviver ao build, e leia `window.__OVERLAY_ID__` e `window.__OVERLAY_CONFIG__` em tempo de execução.

Importe no Tokio a pasta gerada pelo build (por exemplo, `dist/`).

## Configurações

O `config.yaml` descreve as configurações que o streamer muda na janela **Personalizar** do overlay. Os campos são agrupados em seções, e o `id` de cada campo vira uma chave de `window.__OVERLAY_CONFIG__`:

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

Todo campo tem um `name`, um `id` único, uma `section` (o `id` de uma seção, também único) e um `type`. Os `attributes` sempre incluem um `value` e um `default` do mesmo tipo.

Um campo também pode aparecer só com alguns valores de outro ([Campos condicionais](#campos-condicionais)), e todo nome pode ser traduzido ([Traduções](#traduções)).

| Tipo       | Outros atributos                                                                                              | Valor em `__OVERLAY_CONFIG__`                                           |
| ---------- | ------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| `input`    | `mode` (`text` ou `number`), `placeholder`                                                                    | O texto ou o número                                                     |
| `dropdown` | `options` (`value`, `label`, `img` opcional), `multiple`, `searchable`                                        | O valor selecionado, ou uma lista com `multiple`                        |
| `color`    | nenhum; os valores são códigos hex sem `#`, com 6 ou 8 caracteres, entre aspas se só têm dígitos (`"000000"`) | A cor com `#`, por exemplo `"#ffffff"`                                  |
| `check`    | nenhum                                                                                                        | `true` ou `false`                                                       |
| `toggle`   | nenhum                                                                                                        | `true` ou `false`                                                       |
| `slider`   | `min`, `max`                                                                                                  | O número                                                                |
| `gifts`    | `multiple`; os valores são IDs de presentes do TikTok                                                         | Um presente `{ value, label, img, coins }`, ou uma lista com `multiple` |
| `font`     | nenhum; os valores são o nome de uma fonte, ou `""` para a fonte do seu overlay                               | O nome da fonte, ou `""` ([Fontes](#fontes))                            |
| `table`    | `columns`, `max` opcional; os valores são listas de linhas                                                    | Uma lista de linhas, um objeto por linha ([Tabelas](#tabelas))          |

`mode`, `options`, as `columns` de uma tabela e o `min` e o `max` de um slider são obrigatórios; `multiple` e `searchable` são `false` por padrão.

Um valor `gifts` é `undefined`, ou `[]` com `multiple`, enquanto o Tokio não tem a lista de presentes, e os IDs de presentes que ele não conhece ficam de fora.

![A janela Personalizar do Gift Jar: as configurações dele, agrupadas em seções, ao lado de uma prévia ao vivo](../../../../../assets/screenshots/pt/overlays-customize.png)

### Fontes

Uma configuração `font` deixa o streamer escolher uma das fontes instaladas no computador do Tokio. O computador que roda o app de transmissão também precisa da fonte: veja [Fontes e som](/pt/docs/guides/adding-an-overlay/#fontes-e-som).

O Tokio passa para o overlay o nome da fonte, com até 60 caracteres. Coloque o nome entre aspas e acrescente sua própria fonte depois, para quando ela não estiver instalada:

```js
const { font } = window.__OVERLAY_CONFIG__;
document.body.style.fontFamily = font
  ? `${JSON.stringify(font)}, sans-serif`
  : "";
```

Troque `sans-serif` pela fonte que sua folha de estilo usa. Um `fontFamily` vazio deixa sua folha de estilo no comando.

### Tabelas

Uma configuração `table` é uma lista de linhas que o streamer adiciona e remove, como links de redes sociais. Cada coluna é um campo sem `section` nem `value`, e o `default` dela preenche aquela célula em uma linha nova. O `value` e o `default` da tabela são listas de linhas:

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

O overlay recebe as linhas como objetos, cada célula no `id` da sua coluna:

```js
window.__OVERLAY_CONFIG__ = {
  socials: [
    { platform: "facebook", username: "@tokio", icon_color: "#ffffff" },
  ],
};
```

- Uma tabela tem pelo menos uma coluna. Uma coluna pode ser de qualquer tipo, menos `table` e `slider`, e o `id` dela é único dentro da tabela.
- `max` é o máximo de linhas que o streamer pode adicionar, um inteiro de 1 ou mais. Sem ele, não há limite.
- Toda linha tem um valor por coluna, com o `id` da coluna como chave, de um tipo que o `default` daquela coluna poderia ter. Uma linha não pode ter nenhuma outra chave.

As células são lidas como os campos: as cores vêm com `#`, e uma célula `gifts` é um objeto de presente ou `undefined`.

Só os overlays oficiais recebem atualizações. Quando um deles é atualizado, o Tokio mantém as linhas do streamer, até o novo `max`. Uma célula assume o `default` da coluna quando o `id` ou o `type` da coluna mudou ou o valor não serve mais, então mantenha os ids das colunas estáveis entre versões.

### Campos condicionais

Um campo com `when` aparece em **Personalizar** só enquanto outros campos têm certos valores:

```yaml
- name: Seconds the message stays
  id: message_seconds
  type: slider
  section: message
  when:
    show_message: true
  attributes: { min: 2, max: 15, value: 5, default: 5 }
```

`when` liga o `id` de um campo aos valores que ele precisa ter:

- Um valor, como `show_message: true` ou `layout: one`.
- Uma lista, para qualquer um deles: `visibility: [interval, command]`.
- `not`, para nenhum deles: `next_count: { not: 0 }`.

Com mais de um campo, todos precisam atender à condição. Um campo com uma lista, como um `dropdown` com `multiple`, atende quando qualquer um dos itens atende. Um campo cuja condição cita um campo oculto também fica oculto, assim como uma seção sem nenhum campo à mostra.

- `when` só pode citar campos listados antes dele em `fields`, e não tabelas. Uma coluna de tabela não aceita essa condição.
- Cada valor precisa ser um que o campo citado possa ter: uma das opções de um dropdown, um número dentro do intervalo de um slider, `true` ou `false` para um toggle ou um check.

Um campo oculto mantém o valor, e seu overlay continua recebendo, então confira no código também a configuração que o controla (`if (config.show_message)`).

### Traduções

Para mostrar suas configurações no idioma do Tokio, adicione `translations` ao lado do texto, com o texto de cada idioma no código dele:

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

- As `translations` de uma seção, um campo ou uma coluna de tabela traduzem o `name`. As de uma opção traduzem o `label`, e as que ficam nos `attributes` de um `input` traduzem o `placeholder`.
- Use o código do idioma: `es` cobre o espanhol, e `pt`, o português. O Tokio procura primeiro o idioma exato dele (`es-419`) e depois o código antes do `-`. Um texto sem tradução aparece como você escreveu.
- Só a janela **Personalizar** muda. Os valores, como `Up next` acima, ficam como você escreveu, e seu overlay não recebe o idioma do Tokio.

Versões mais antigas do Tokio ignoram `when` e `translations`: elas mostram todos os campos, como você escreveu.

### Comandos de chat

Quando seu overlay responde a um comando de chat, avise o Tokio, para a [Tradução do chat](/pt/docs/features/chat-translation/) deixar como foram digitadas as mensagens que começam com ele. Para um comando que o streamer escolhe, adicione `command: true` aos `attributes` do campo `input`:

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

Uma coluna `input` de tabela também aceita. Um comando que nunca muda vai em `commands`, no `info.yaml`. Versões mais antigas do Tokio ignoram as duas chaves.

## Testar sem importar

Teste um overlay pela página **Ferramentas** enquanto desenvolve. Também funciona com o servidor de desenvolvimento do seu framework:

1. Ative o servidor de overlays em **Configurações → Servidor de overlays**.
2. Em **Ferramentas → Overlays de teste**, digite um nome e crie um ID.
3. Coloque esse ID no `window.__OVERLAY_ID__` do seu overlay e abra o overlay no navegador.
4. Clique em **Testar**. O Tokio envia para o seu overlay cada evento da LIVE que as plataformas do perfil ativo enviam, e exemplos de `LIVE`, `FANS` e `GIFTERS`, os dois últimos vazios em um perfil sem TikTok. Cada teste continua de onde o anterior parou: curtidas e moedas vão somando, e um combo de presentes cresce ao longo de alguns cliques antes de terminar.

![Ferramentas → Overlays de teste, com um ID de teste criado para um overlay, o botão Testar e os botões que copiam o ID e a URL do WebSocket](../../../../../assets/screenshots/pt/tools-test-overlays.png)

Os testes de **Ferramentas** nunca enviam `tokio:config`, então o overlay fica com as configurações do próprio bloco de setup.

Se o Tokio disser “Nenhum overlay conectado com este ID.”, confira se a página está aberta e conectada com o mesmo ID.

## Importe

Quando estiver pronto, importe a pasta em **Overlays → Importar overlay** (o **+**). Se o Tokio recusar, o `logs/overlays.log` na pasta `.tokio` diz por quê.

Um overlay importado nunca é atualizado: importar uma versão nova cria um segundo overlay, com as configurações padrão. Veja [Overlays](/pt/docs/features/overlays/#importe-o-seu).

## Sem a biblioteca

Uma página que você não importa pode abrir um WebSocket por conta própria, em `ws://localhost:37891/?id=<overlay ID>`. Aberta em outro computador, ela precisa se conectar ao computador do Tokio em vez de `localhost`: a `tokio-app.local` apontado para ele, ou ao endereço de rede dele (mostrado em **Configurações → Servidor de overlays**).

Cada mensagem é um JSON com o nome do evento e os dados:

```json
{
  "type": "tokio:event:like",
  "data": { "user": {}, "likeCount": 5, "totalLikes": 1200 }
}
```
