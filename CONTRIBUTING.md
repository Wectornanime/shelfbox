# Contribuindo com o ShelfBox

Obrigado por contribuir! Este documento descreve o fluxo de desenvolvimento do projeto.

---

## Configuração do ambiente

Requisitos: Node.js `24.18.0` e npm (consulte `engines` no `package.json`).

```bash
npm install
npm run dev
```

Em ambientes limpos, `npm ci` reproduz a instalação a partir do `package-lock.json`.

Opcionalmente, copie `.env.example` para `.env` e ajuste `VITE_APP_ENV`. Com `VITE_APP_ENV=dev`, o PWA usa o nome e o id de desenvolvimento (`ShelfBox Dev`).

## Branches

- `main` — código oficialmente lançado (versões estáveis).
- `dev` — estado atual de desenvolvimento (versões `*-dev.N`).
- `feature/<nome>` — novas funcionalidades.
- `fix/<nome>` — correções de bugs.
- `refactor/<nome>`, `chore/<nome>`, `docs/<nome>`, `test/<nome>` — demais tipos de alteração.

> O hook `pre-push` do Husky bloqueia pushes a partir de branches fora desse padrão e executa `typecheck` e testes.

Sempre crie sua branch a partir de `dev`:

```bash
git checkout dev
git pull
git checkout -b feature/minha-funcionalidade
```

## Convenção de commits

O projeto usa [Conventional Commits](https://www.conventionalcommits.org/pt-br/), validados pelo hook `commit-msg` do Husky via `git-commit-msg-linter`:

| Prefixo | Uso |
| ------- | --- |
| `feat:` | Nova funcionalidade |
| `fix:` | Correção de bug |
| `docs:` | Documentação |
| `test:` | Testes |
| `chore:` | Tarefas gerais |
| `refactor:` | Refatoração |
| `perf:` | Melhoria de performance |
| `ci:` | Pipeline/CI |
| `build:` | Build e dependências |
| `style:` | Formatação sem alteração de comportamento |
| `revert:` | Reversão de alteração |

Exemplos:

```text
feat(gallery): add zoomable image lightbox (WEC-63)
fix(domain): normalize repository filename casing
```

Quando o trabalho estiver vinculado a uma tarefa, inclua o identificador no assunto, como em `(WEC-63)`.

## Antes de abrir o PR

O Husky roda `lint-staged` (ESLint) no commit e `typecheck` + testes no push. Verifique localmente:

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

## Pull Request

1. Abra o PR da sua branch para `dev`.
2. O CI (`.github/workflows/ci.yml`) roda lint, testes e build. O build executa `tsc` antes do Vite.
3. Após aprovação, integre com **Squash and Merge**.

## Automação após o merge

- Em `dev`, o `release-prepare.yml` recalcula a versão de desenvolvimento (`X.Y.Z-dev.N`), atualiza `package.json`/`package-lock.json`, cria o commit `chore(release): ... [skip ci]` e faz o deploy do ambiente de desenvolvimento.
- Em `main`, o `release.yml` consolida a versão estável, gera o `CHANGELOG.md`, cria o commit de release, publica a tag `vX.Y.Z`, cria a GitHub Release, faz o deploy de produção e sincroniza `main` de volta para `dev`.
- Versões `*-dev.N` não geram tag nem GitHub Release.
- Para fixar a próxima versão estável, use `.release-target.json` conforme descrito em [`docs/RELEASE_FLOW.md`](./docs/RELEASE_FLOW.md).

## Testes

Os testes usam Jest + ts-jest, com specs `*.spec.ts` dentro de `src/` e `fake-indexeddb` configurado em `jestSetup.ts`. A cobertura é coletada dos arquivos `*.case.ts`.

```bash
npm test
npm run test:coverage
```

## Arquitetura

Antes de escrever código, leia [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md). Regras importantes:

- O `domain/` não depende de React, HeroUI ou IndexedDB.
- A `ui/` nunca acessa o banco diretamente — sempre via hooks e use cases.
- A `infrastructure/` implementa os contratos definidos no `domain/`.
- A composição das dependências fica em `src/app/composition/`.
- `src/styles/` contém apenas CSS global e configuração do Tailwind.

Os imports usam os aliases definidos no `tsconfig.json`: `@/*`, `@app/*`, `@components/*` e `@pages/*`.
