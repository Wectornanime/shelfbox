# Índice de Contextos de Implementação

## shelfbox-ui

**Contexto:** `.ai/workdir/shelfbox-ui/context.md`

**Resumo:** Mudanças visuais nas telas de detalhes, criação e edição do ShelfBox.

**Arquivos afetados:**
- `src/ui/pages/MiniatureDetailsPage.tsx`
- `src/ui/pages/CollectionDetailsPage.tsx`
- `src/ui/pages/CreateCollectionPage.tsx`
- `src/ui/pages/CreateMiniaturePage.tsx`
- `src/ui/pages/CollectionEditPage.tsx`
- `src/ui/pages/MiniatureEditPage.tsx`
- `src/ui/components/shelfBoxImage.tsx`

**Commits:**
- `afd59c0` — fix: update the style of details pages
- `c77a082` — fix: update the style of create and edit pages
- `57a0926` — fix: simplify create and edit pages layout

**Data:** 08/10/2026

## barra-de-busca

**Contexto:** `.ai/workdir/barra-de-busca/context.md`

**Resumo:** Busca funcional de coleções e miniaturas na camada de persistência, com debounce, normalização de acentos e contrato preparado para paginação.

**Arquivos afetados:**
- `src/domain/models/search.model.ts`
- `src/domain/utils/search.ts`
- `src/domain/utils/search.spec.ts`
- `src/domain/repositories/collection.repository.ts`
- `src/domain/repositories/miniature.repository.ts`
- `src/domain/use-cases/collection/ListCollection.case.ts`
- `src/domain/use-cases/miniature/ListMiniaturesByCollection.case.ts`
- `src/infrastructure/repositories/dexie/DexieCollection.repository.ts`
- `src/infrastructure/repositories/dexie/DexieMiniature.repository.ts`
- `src/ui/hooks/useDebouncedValue.ts`
- `src/ui/hooks/collections/useCollections.ts`
- `src/ui/hooks/miniatures/useMiniaturesByCollection.ts`
- `src/ui/pages/index.tsx`
- `src/ui/pages/ListMiniaturesByCollectionIdPage.tsx`

**Commits:**
- `c1c06cb` — feat(search): implement db-level search for collections and miniatures

**Data:** 04/12/2026
