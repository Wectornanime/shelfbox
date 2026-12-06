# Contexto de Implementação — Seed de Desenvolvimento

## Visão Geral

Seed exclusivo do ambiente de desenvolvimento para o IndexedDB. Ao iniciar com `npm run dev`, o banco é preenchido automaticamente apenas quando não há coleções nem miniaturas. Comandos no console permitem preencher, limpar, recriar e consultar os dados. Todo o código é carregado por `import.meta.env.DEV` e não é incluído no bundle de produção.

## Mudanças Realizadas

### 1. Seed e comandos dev-only

**Arquivos:**
- `src/app/dev/seed.ts` (novo)
- `src/app/dev/seed.spec.ts` (novo)
- `src/app/main.tsx`

**Mudanças:**
- Cria 4 coleções e 15 miniaturas de exemplo com variações de marca, escala, quantidade, favorito e adquirido.
- Gera imagens SVG locais para coleções e miniaturas usando o `imageService` existente.
- `seedDevDatabase` verifica `collections.count()` e `miniatures.count()` antes de preencher; se houver dados, não altera nada.
- `clearDevDatabase` limpa `collections`, `miniatures` e `images`.
- `resetDevDatabase` limpa e recria o seed.
- `getDevDatabaseStats` retorna contagens de coleções, miniaturas e imagens.
- Comandos expostos em `window.shelfboxDev`: `fill`, `clear`, `reset`, `status` e `help`.
- `main.tsx` executa o seed antes de renderizar o app somente quando `import.meta.env.DEV` é verdadeiro.
- Falhas no seed são registradas no console e não impedem a renderização do app.
- O bundle de produção foi verificado e não contém `shelfboxDev`, `ShelfBox Dev` nem o marcador SVG do seed.

### 2. Testes

**Arquivos:**
- `src/app/dev/seed.spec.ts`

**Mudanças:**
- Cobre preenchimento apenas com banco vazio.
- Garante que uma segunda chamada não duplica dados.
- Cobre limpeza de todas as tabelas.
- Cobre recriação do seed via `resetDevDatabase`.

## Commits

- `f7619f2` — feat(dev): adiciona seed de desenvolvimento (WEC-49)

## Validações

- ✅ TypeScript (`npm run typecheck`)
- ✅ ESLint (`npm run lint`)
- ✅ Build (`npm run build`)
- ✅ Testes (`npm test`: 18 suítes, 152 testes)
- ✅ Bundle de produção sem o código de seed
