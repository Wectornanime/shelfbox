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

## ordenacao-e-filtros

**Contexto:** `.ai/workdir/ordenacao-e-filtros/context.md`

**Resumo:** Ordenação nas listagens de coleções e miniaturas, filtros por marca/escala/quantidade/favorito na lista de miniaturas e ajustes de busca, validação de quantidade e favorito nos formulários.

**Arquivos afetados:**
- `src/domain/models/list.model.ts`
- `src/domain/models/miniature.model.ts`
- `src/domain/utils/list.ts`
- `src/domain/utils/list.spec.ts`
- `src/domain/repositories/collection.repository.ts`
- `src/domain/repositories/miniature.repository.ts`
- `src/domain/use-cases/collection/ListCollection.case.ts`
- `src/domain/use-cases/miniature/ListMiniaturesByCollection.case.ts`
- `src/domain/use-cases/miniature/GetMiniatureFilterOptions.case.ts`
- `src/domain/use-cases/miniature/CreateMiniature.case.ts`
- `src/domain/use-cases/miniature/UpdateMiniature.case.ts`
- `src/infrastructure/repositories/dexie/DexieCollection.repository.ts`
- `src/infrastructure/repositories/dexie/DexieMiniature.repository.ts`
- `src/ui/components/sortSelect.tsx`
- `src/ui/components/miniatureFilterPanel.tsx`
- `src/ui/hooks/collections/useCollections.ts`
- `src/ui/hooks/miniatures/useMiniaturesByCollection.ts`
- `src/ui/hooks/miniatures/useMiniatures.ts`
- `src/ui/hooks/miniatures/useMiniatureFilterOptions.ts`
- `src/ui/pages/index.tsx`
- `src/ui/pages/ListMiniaturesByCollectionIdPage.tsx`
- `src/ui/pages/CreateMiniaturePage.tsx`
- `src/ui/pages/MiniatureEditPage.tsx`

**Commits:**
- `c64ad5d` — feat(list): add ordering and miniature filters

**Data:** 04/12/2026

## melhoria-de-sistema

**Contexto:** `.ai/workdir/melhoria-de-sistema/context.md`

**Resumo:** Estado de aquisição das miniaturas, filtro dedicado, grayscale, ações rápidas de favorito/adquirido, data de aquisição nos formulários e no detalhe, ordenação por favorito/adquirido e ícones de estado.

**Arquivos afetados:**
- `src/domain/entities/Miniature.ts`
- `src/domain/models/miniature.model.ts`
- `src/domain/models/list.model.ts`
- `src/domain/use-cases/miniature/CreateMiniature.case.ts`
- `src/domain/use-cases/miniature/UpdateMiniature.case.ts`
- `src/domain/use-cases/miniature/CreateMiniature.case.spec.ts`
- `src/domain/use-cases/miniature/UpdateMiniature.case.spec.ts`
- `src/domain/use-cases/miniature/DeleteMiniature.case.spec.ts`
- `src/domain/use-cases/miniature/GetMiniatureById.case.spec.ts`
- `src/domain/use-cases/miniature/GetMiniatureFilterOptions.case.spec.ts`
- `src/domain/use-cases/miniature/ListMiniature.case.spec.ts`
- `src/domain/use-cases/miniature/ListMiniaturesByCollection.case.spec.ts`
- `src/domain/utils/list.ts`
- `src/domain/utils/list.spec.ts`
- `src/infrastructure/database/dexie/schema.ts`
- `src/infrastructure/database/dexie/ShelfBoxDatabase.ts`
- `src/infrastructure/repositories/dexie/DexieMiniature.repository.spec.ts`
- `src/ui/components/miniatureCard.tsx`
- `src/ui/components/miniatureFilterPanel.tsx`
- `src/ui/hooks/miniatures/useMiniature.ts`
- `src/ui/hooks/miniatures/useMiniatureFilterOptions.ts`
- `src/ui/hooks/miniatures/useMiniatures.ts`
- `src/ui/hooks/miniatures/useMiniaturesByCollection.ts`
- `src/ui/icons/index.tsx`
- `src/ui/pages/CreateMiniaturePage.tsx`
- `src/ui/pages/ListMiniaturesByCollectionIdPage.tsx`
- `src/ui/pages/MiniatureDetailsPage.tsx`
- `src/ui/pages/MiniatureEditPage.tsx`
- `src/ui/utils/dateInput.ts`

**Commits:**
- `91807f7` — feat(miniature): adiciona estado de aquisição (WEC-53)
- `ea220ab` — feat(miniature): adiciona adquirido e data aos formulários (WEC-54)
- `c000790` — feat(ui): adiciona ações de favorito e adquirido (WEC-55)

**Data:** 06/12/2026

## seed-desenvolvimento

**Contexto:** `.ai/workdir/seed-desenvolvimento/context.md`

**Resumo:** Seed exclusivo de desenvolvimento para o IndexedDB, com preenchimento automático ao iniciar o app e comandos de console para preencher, limpar, recriar e consultar dados.

**Arquivos afetados:**
- `src/app/dev/seed.ts`
- `src/app/dev/seed.spec.ts`
- `src/app/main.tsx`

**Commits:**
- `f7619f2` — feat(dev): adiciona seed de desenvolvimento (WEC-49)

**Data:** 06/12/2026

## sistema-de-album

**Contexto:** `.ai/workdir/sistema-de-album/context.md`

**Resumo:** Álbum de múltiplas imagens por miniatura (capa em `images[0]`), upload/remoção nos formulários, limpeza de blobs e visualização com thumbnails no detalhe.

**Arquivos afetados:**
- `src/domain/services/image.service.ts`
- `src/domain/services/dexie/dexieImage.service.ts`
- `src/domain/utils/image.ts`
- `src/domain/utils/image.spec.ts`
- `src/domain/use-cases/miniature/UpdateMiniature.case.ts`
- `src/domain/use-cases/miniature/UpdateMiniature.case.spec.ts`
- `src/domain/use-cases/miniature/DeleteMiniature.case.ts`
- `src/domain/use-cases/miniature/DeleteMiniature.case.spec.ts`
- `src/app/composition/miniature.ts`
- `src/ui/hooks/miniatures/useMiniatures.ts`
- `src/ui/hooks/miniatures/useAlbumDraft.ts`
- `src/ui/components/miniatureAlbum.tsx`
- `src/ui/components/shelfBoxImage.tsx`
- `src/ui/icons/index.tsx`
- `src/ui/pages/CreateMiniaturePage.tsx`
- `src/ui/pages/MiniatureEditPage.tsx`
- `src/ui/pages/MiniatureDetailsPage.tsx`

**Commits:**
- `09cbc01` — feat(miniature): adiciona álbum de imagens (WEC-48)

**Data:** 07/12/2026
