# Navegador Rolemar

Navegador desktop interno da Rolemar, construído em Electron. Ele abre direto na "Home"
com a lista dos favoristos / sistemas internos e, ao escolher um, abre em uma aba isolada
só com recarregar/fechar — sem barra de endereço, sem voltar/avançar.

## Por quê

Padronizar o acesso aos sistemas (URLs corretas, cookies de roteamento entre os nós do
Sankhya) sem depender de favoritos de navegador comuns, e sem expor funcionalidade de
navegação genérica que não é necessária pro uso interno.

## Principais funcionalidades

- **Home**: tela inicial com duas seções — "Configurações" e "Favoritos".
- **Lista de favoritos sincronizada remotamente**: lida de um `favoritos.json` público
  no GitHub a cada abertura do app (e também salva localmente, pra funcionar offline).
- **Abas isoladas por sessão**: cada favorito aberto vira uma aba com sua própria sessão
  de cookies (`session.fromPartition`), pra evitar que duas abas do mesmo sistema em nós
  diferentes do balanceador se atrapalhem.
- **Cookie de roteamento por favorito**: um favorito pode declarar um cookie (ex. `X-OCI-LBS-Route-SkOm`)
  que é aplicado na sessão da aba antes de carregar a URL, fixando aquela aba num nó
  específico do Sankhya.
- **Reordenação de abas por arrastar e soltar.**
- **Tooltip com a URL atual**: passar o mouse sobre uma aba mostra a URL em que ela está agora,
  mesmo depois de navegar/mudar de rota dentro do sistema.
- **Sem navegação livre**: as abas não podem sair do domínio do favorito que as abriu (nem a
  própria interface do app pode navegar pra fora de si mesma) — não é um navegador de uso geral.

## Tecnologias

- [Electron](https://www.electronjs.org/) + [Electron Forge](https://www.electronforge.io/)
  (empacotamento/build) + [Vite](https://vitejs.dev/) (bundling).
- JavaScript puro no processo principal e no renderer (sem framework de UI) — o processo
  principal usa `.js`/`.mjs` com ES Modules.
- [`node:test`](https://nodejs.org/api/test.html) + `node:assert` pra testes unitários da
  lógica pura (zero dependência extra de teste).
- `WebContentsView` (API atual do Electron; substitui o antigo `BrowserView`, hoje depreciado).

## Estrutura do projeto

```
src/
  main.js                processo principal: cria a janela, registra os canais IPC
  preload.js             ponte segura (contextBridge) entre main e renderer
  renderer.js            lógica da tela Home e do pop-up "Sobre"
  index.css              estilo da interface
  config/
    app-config.js        nome do app, versão, URLs (favoritos, repositório)
  main/
    tab-manager.js       abre/fecha/ativa/reordena abas (WebContentsView)
    tab-order.mjs        lógica pura de reordenação (testável)
    favorites-store.mjs  sincroniza o favoritos.json remoto com o local
    favorite-session.mjs aplica os cookies de roteamento na sessão da aba
    about.mjs            monta os dados do "Sobre" e abre o repositório
    app-data-dir.mjs     resolve a pasta de dados do app por plataforma
resources/
  favoritos.json         lista padrão de favoritos (seed local)
  icon/                  ícone do app (janela, pacote, instalador Windows)
test/                    testes dos módulos acima (node --test)
```

## Rodando em desenvolvimento

```
npm install
npm start
```

## Gerando o executável

```
npm run package
```

Gera a pasta pronta pra rodar (sem instalador) em `out/`, com o executável direto: `.exe`
no Windows, binário ELF no Linux. Cada plataforma precisa ser empacotada rodando na
própria plataforma (não dá pra gerar o `.exe` a partir do Linux).

`npm run make` gera instaladores (Squirrel no Windows, `.deb`/`.rpm` no Linux) em vez do
executável solto — os dois últimos exigem `fakeroot` (`.deb`) e `rpmbuild` (`.rpm`)
instalados no sistema.

## Testes

```
npm test
```

Cobre a lógica pura (reordenação de abas, sincronização de favoritos, aplicação de cookies,
dados do "Sobre"). O processo principal e a interface (`main.js`, `tab-manager.js`,
`renderer.js`, `index.html`) não têm harness de teste automatizado — são verificados com
`npx electron-forge package`/`start` (confirma que tudo builda sem erro) e, de fato,
rodando o app.

## Decisões importantes

- O `favoritos.json` remoto fica num repositório **público** no GitHub — decisão consciente:
  as URLs internas e os cookies de roteamento não são segredo por si só (dependem de usuário/senha
  pra acessar o sistema de verdade).

## Repositório

https://github.com/pedro-carlo-rolemar/navegador-rolemar/
