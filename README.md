# 📦 ShelfBox

<div align="center">
  <img src="https://img.shields.io/badge/node.js-6DA55F?style=for-the-badge&logo=node.js&logoColor=white"/>
  <img src= "https://img.shields.io/badge/typescript-%23007ACC.svg?style=for-the-badge&logo=typescript&logoColor=white" />
  <img src= "https://img.shields.io/badge/vite-%23646CFF.svg?style=for-the-badge&logo=vite&logoColor=white" />
  <img src= "https://img.shields.io/badge/react-%2320232a.svg?style=for-the-badge&logo=react&logoColor=%2361DAFB" />
  <img src= "https://img.shields.io/badge/tailwindcss-%2338B2AC.svg?style=for-the-badge&logo=tailwind-css&logoColor=white" />
  <img src="https://img.shields.io/github/license/wectornanime/shelfbox.svg?style=for-the-badge" />
  <img src= "https://img.shields.io/badge/in%20development-yellow?style=for-the-badge" />
</div>

> Organize, catalogue e acompanhe sua coleção de miniaturas, mesmo sem conexão com a internet.

ShelfBox é uma Progressive Web App (PWA) desenvolvida para organizar coleções pessoais. A primeira versão é focada em miniaturas, mas a arquitetura foi pensada para suportar outros tipos de coleções, como livros, discos e jogos.

Os dados são salvos localmente no navegador com IndexedDB. Não há conta, backend nem sincronização nesta versão.

## 💡 Sobre o projeto

ShelfBox nasceu como um laboratório para estudar arquitetura de software aplicada ao desenvolvimento front-end.

Além de ser uma aplicação para gerenciamento de coleções, o projeto busca explorar conceitos como:

- Domain-Driven Design (DDD)
- Separação por camadas
- Repository Pattern
- Offline First
- Progressive Web Apps (PWA)
- Persistência local com IndexedDB

## ✨ Funcionalidades

- 📦 Cadastro, edição, listagem e exclusão de coleções
- 🧸 Cadastro, edição, listagem e exclusão de miniaturas
- 🖼️ Álbum com múltiplas imagens por miniatura
- 🔍 Pesquisa de coleções e miniaturas, incluindo tags
- ↕️ Ordenação por nome, data e campos das miniaturas
- 🎛️ Filtros por marca, escala, quantidade, favorito e adquirido
- ❤️ Favoritos e controle de itens adquiridos
- 🏷️ Tags reutilizáveis em coleções e miniaturas
- 🖼️ Galeria global e por coleção, com visualização plana ou agrupada
- 🔎 Lightbox com zoom por roda, pinça, arrasto, duplo clique e controles
- ⭐ Lista de desejos com miniaturas não adquiridas e filtro por coleção
- 📱 Instalação como aplicativo (PWA)
- 🌐 Funcionamento offline após o carregamento dos assets
- 🔄 Aviso e atualização quando uma nova versão estiver disponível

> 🚧 Projeto em desenvolvimento — ainda não está pronto para uso em produção.

---

## 🚀 Tecnologias

### Front-end

- React
- React Router
- Vite
- TypeScript
- HeroUI
- Tailwind CSS
- lucide-react

### Persistência

- Dexie (IndexedDB)
- Camada de `ImageService` para armazenamento de imagens

### Qualidade e infraestrutura

- Jest + ts-jest (testes)
- ESLint + Prettier
- Husky + lint-staged + git-commit-msg-linter
- Semantic Release + conventional-changelog
- GitHub Actions (CI, release e deploy)
- Node.js `24.18.0`

---

## 📁 Estrutura do projeto

```text
src/
├── app/              # bootstrap, providers, rotas e composição
├── domain/           # entidades, modelos, contratos, casos de uso e serviços
├── infrastructure/   # Dexie/IndexedDB e implementações de repositório
├── styles/           # CSS global e configuração do Tailwind
└── ui/               # pages, components, layouts, hooks, icons e utils
```

Consulte o arquivo [`ARCHITECTURE.md`](./docs/ARCHITECTURE.md) para mais detalhes.

---

## 🛠️ Executando o projeto

### Requisitos

- Node.js `24.18.0`
- npm

### Instalar dependências

```bash
npm install
```

### Executar

```bash
npm run dev
```

Opcionalmente, copie `.env.example` para `.env` e ajuste `VITE_APP_ENV`. Com `VITE_APP_ENV=dev`, o PWA usa o nome e o id de desenvolvimento (`ShelfBox Dev`).

### Seed de desenvolvimento

Ao executar `npm run dev`, o IndexedDB é preenchido automaticamente apenas quando não há coleções nem miniaturas cadastradas. O seed é exclusivo do ambiente de desenvolvimento e não é incluído no build de produção.

Com os comandos abaixo no console do navegador:

```js
await shelfboxDev.status(); // mostra as contagens de coleções, miniaturas e imagens
await shelfboxDev.fill();   // preenche apenas se o banco estiver vazio
await shelfboxDev.clear();  // remove todos os dados
await shelfboxDev.reset();  // limpa e preenche novamente
shelfboxDev.help();         // lista os comandos disponíveis
```

### Scripts

| Comando | Descrição |
| ------- | --------- |
| `npm run dev` | Inicia o servidor de desenvolvimento do Vite |
| `npm run build` | Executa o TypeScript e gera o build de produção |
| `npm run preview` | Visualiza localmente o build de produção |
| `npm start` | Serve o build com `serve` na porta definida por `PORT` |
| `npm test` | Executa os testes com Jest |
| `npm run test:coverage` | Executa os testes com cobertura |
| `npm run lint` | Executa o ESLint |
| `npm run lint:fix` | Executa o ESLint com correções automáticas |
| `npm run typecheck` | Verifica os tipos com TypeScript |
| `npm run release:next` | Calcula a próxima versão de desenvolvimento (usado no fluxo de release) |

---

## 📝 Changelog

O histórico de versões e alterações do projeto é mantido em [`CHANGELOG.md`](./CHANGELOG.md), gerado automaticamente a partir dos commits seguindo a convenção [Conventional Commits](https://www.conventionalcommits.org/pt-br/). Consulte [`docs/RELEASE_FLOW.md`](./docs/RELEASE_FLOW.md) para o detalhamento do fluxo de releases.

---

## 🤝 Contribuindo

Consulte [`CONTRIBUTING.md`](./CONTRIBUTING.md) para o fluxo de desenvolvimento, convenção de commits e regras de PR.

## 🎯 Objetivos

- Aplicação **Offline First**
- Arquitetura organizada por responsabilidades
- Código simples e escalável
- Experiência semelhante a um aplicativo nativo

---

## 📋 Roadmap

### Base

- [x] React + Vite + TypeScript
- [x] HeroUI
- [x] Tailwind CSS
- [x] Estrutura da arquitetura
- [x] PWA
- [x] Dexie
- [x] Seed de desenvolvimento

### MVP

- [x] CRUD de coleções
- [x] CRUD de miniaturas
- [x] Álbum de imagens
- [x] Pesquisa
- [x] Ordenação e filtros
- [x] Favoritos e itens adquiridos
- [x] Tags
- [x] Galeria global e por coleção
- [x] Lista de desejos
- [x] Aviso de atualização do PWA

### Futuro

- [ ] Backup e exportação de dados
- [ ] Sincronização em nuvem
- [ ] Suporte a múltiplos tipos de coleção

### Infraestrutura

- [x] Persistência local com Dexie
- [x] CI, release e deploy automatizados
- [ ] Sincronização opcional com Supabase

---

## 📄 Licença

Este projeto está licenciado sob a [licença MIT](./LICENSE).

Copyright ©️ 2026 - ShelfBox
