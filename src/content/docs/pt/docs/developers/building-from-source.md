---
title: Compilar o Tokio a partir do código-fonte
description: Compile e execute o Tokio a partir do código-fonte.
---

O código-fonte do Tokio está no [GitHub](https://github.com/tokio-app/tokio). Para compilá-lo, você precisa do Node.js 24.18 ou mais recente e do Yarn 1.22.22 ou mais recente.

```sh
git clone https://github.com/tokio-app/tokio.git
cd tokio
yarn install
yarn dev          # executar em modo de desenvolvimento (saia do Tokio antes)
yarn test         # testes unitários
yarn typecheck    # verificar os tipos de cada processo
yarn lint         # lint
yarn format       # formatar com Prettier, que o CI verifica
yarn build:win    # gerar o instalador do Windows em dist/
yarn build:mac    # gerar os zips do macOS em dist/ (no macOS)
yarn build:linux  # gerar o AppImage do Linux em dist/
```

## Contribuir

Para contribuir, leia o [CONTRIBUTING.md](https://github.com/tokio-app/tokio/blob/main/CONTRIBUTING.md) e o [código de conduta](https://github.com/tokio-app/tokio/blob/main/CODE_OF_CONDUCT.md).
