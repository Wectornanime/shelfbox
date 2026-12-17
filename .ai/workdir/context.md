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

## sistema-de-tags

**Contexto:** `.ai/workdir/sistema-de-tags/context.md`

**Resumo:** Tags 0..n para coleções e miniaturas, com normalização, reutilização/criação automática, entrada com sugestões, busca por tags e migração de banco v3.

**Arquivos afetados:**
- `src/domain/entities/Tag.ts`
- `src/domain/entities/Collection.ts`
- `src/domain/entities/Miniature.ts`
- `src/domain/models/tag.model.ts`
- `src/domain/models/collection.model.ts`
- `src/domain/models/miniature.model.ts`
- `src/domain/repositories/tag.repository.ts`
- `src/domain/utils/tag.ts`
- `src/domain/utils/tag.spec.ts`
- `src/domain/utils/list.spec.ts`
- `src/domain/use-cases/tag/ListTags.case.ts`
- `src/domain/use-cases/tag/ListTags.case.spec.ts`
- `src/domain/use-cases/tag/ResolveTags.case.ts`
- `src/domain/use-cases/tag/ResolveTags.case.spec.ts`
- `src/domain/use-cases/tag/index.ts`
- `src/domain/use-cases/collection/CreateCollection.case.ts`
- `src/domain/use-cases/collection/CreateCollection.case.spec.ts`
- `src/domain/use-cases/collection/UpdateCollection.case.ts`
- `src/domain/use-cases/collection/UpdateCollection.case.spec.ts`
- `src/domain/use-cases/collection/DeleteCollection.case.spec.ts`
- `src/domain/use-cases/collection/GetCollectionById.case.spec.ts`
- `src/domain/use-cases/collection/ListCollection.case.spec.ts`
- `src/domain/use-cases/miniature/CreateMiniature.case.ts`
- `src/domain/use-cases/miniature/CreateMiniature.case.spec.ts`
- `src/domain/use-cases/miniature/UpdateMiniature.case.ts`
- `src/domain/use-cases/miniature/UpdateMiniature.case.spec.ts`
- `src/domain/use-cases/miniature/DeleteMiniature.case.spec.ts`
- `src/domain/use-cases/miniature/GetMiniatureById.case.spec.ts`
- `src/domain/use-cases/miniature/GetMiniatureFilterOptions.case.spec.ts`
- `src/domain/use-cases/miniature/ListMiniature.case.spec.ts`
- `src/domain/use-cases/miniature/ListMiniaturesByCollection.case.spec.ts`
- `src/infrastructure/database/dexie/schema.ts`
- `src/infrastructure/database/dexie/ShelfBoxDatabase.ts`
- `src/infrastructure/database/dexie/ShelfBoxDatabase.spec.ts`
- `src/infrastructure/repositories/dexie/DexieTag.repository.ts`
- `src/infrastructure/repositories/dexie/DexieTag.repository.spec.ts`
- `src/infrastructure/repositories/dexie/DexieCollection.repository.spec.ts`
- `src/infrastructure/repositories/dexie/DexieMiniature.repository.spec.ts`
- `src/infrastructure/repositories/dexie/tagNames.ts`
- `src/infrastructure/repositories/dexie/index.ts`
- `src/app/composition/tag.ts`
- `src/app/composition/collection.ts`
- `src/app/composition/miniature.ts`
- `src/app/composition/index.ts`
- `src/app/dev/seed.ts`
- `src/app/dev/seed.spec.ts`
- `src/ui/components/tagInput.tsx`
- `src/ui/hooks/tags/useTags.ts`
- `src/ui/hooks/collections/useCollections.ts`
- `src/ui/hooks/miniatures/useMiniatures.ts`
- `src/ui/pages/CreateCollectionPage.tsx`
- `src/ui/pages/CollectionEditPage.tsx`
- `src/ui/pages/CollectionDetailsPage.tsx`
- `src/ui/pages/CreateMiniaturePage.tsx`
- `src/ui/pages/MiniatureEditPage.tsx`
- `src/ui/pages/MiniatureDetailsPage.tsx`

**Commits:**
- `fb863d6` — feat(tag): adiciona entidade, repositório e casos de uso de tags (WEC-51)
- `b711c26` — feat(database): adiciona persistência de tags e migração v3 (WEC-51)
- `66efa65` — feat(collection): permite associar tags a coleções (WEC-51)
- `f352da8` — feat(miniature): permite associar tags a miniaturas (WEC-51)
- `b39a1ee` — feat(ui): adiciona entrada e exibicao de tags (WEC-51)
- `95ec348` — feat(seed): inclui tags nos dados de exemplo (WEC-51)
- `dd7b020` — docs(context): registra contexto do sistema de tags (WEC-51)
- `372b40c` — feat(search): include tags in collection and miniature searches (WEC-51)

**Data:** 08/12/2026

## sistema-de-galeria

**Contexto:** `.ai/workdir/sistema-de-galeria/context.md`

**Resumo:** Galeria global e por coleção com grade plana/agrupada por miniatura, lightbox acessível, abas Coleções/Galeria na barra inferior e entrada a partir da coleção.

**Arquivos afetados:**
- `src/domain/models/gallery.model.ts`
- `src/domain/use-cases/gallery/ListGallery.case.ts`
- `src/domain/use-cases/gallery/ListGallery.case.spec.ts`
- `src/domain/use-cases/gallery/index.ts`
- `src/app/composition/gallery.ts`
- `src/app/composition/index.ts`
- `src/app/config/router.ts`
- `src/app/config/site.ts`
- `src/app/dev/seed.ts`
- `src/app/dev/seed.spec.ts`
- `src/ui/components/mobileNavbar.tsx`
- `src/ui/layouts/mobileLayout.tsx`
- `src/ui/icons/index.tsx`
- `src/ui/components/shelfBoxImage.tsx`
- `src/ui/components/imageLightbox.tsx`
- `src/ui/components/galleryGrid.tsx`
- `src/ui/hooks/gallery/useGallery.ts`
- `src/ui/pages/GalleryPage.tsx`
- `src/ui/pages/ListMiniaturesByCollectionIdPage.tsx`

**Commits:**
- `db4331e` — feat(gallery): add gallery read use case (WEC-60)
- `dd86c76` — chore(seed): add extra gallery images to dev seed (WEC-60)
- `0ff3c0a` — feat(nav): add collections and gallery tabs (WEC-59)
- `cf51a46` — feat(gallery): add accessible image lightbox (WEC-62)
- `34bd6d2` — feat(gallery): add gallery page with grouped grid (WEC-61)
- `3879d39` — feat(collections): add collection gallery entry point (WEC-61)

**Data:** 09/12/2026

## wishlist

**Contexto:** `.ai/workdir/wishlist/context.md`

**Resumo:** Página global de miniaturas não adquiridas de todas as coleções, com nome da coleção no card, favorito/adquirido rápidos, filtro por coleção e aba Desejos na barra inferior.

**Arquivos afetados:**
- `src/domain/models/wishlist.model.ts`
- `src/domain/use-cases/wishlist/ListWishlist.case.ts`
- `src/domain/use-cases/wishlist/ListWishlist.case.spec.ts`
- `src/domain/use-cases/wishlist/index.ts`
- `src/domain/utils/wishlist.ts`
- `src/domain/utils/wishlist.spec.ts`
- `src/app/composition/wishlist.ts`
- `src/app/composition/index.ts`
- `src/app/config/router.ts`
- `src/app/config/site.ts`
- `src/ui/hooks/wishlist/useWishlist.ts`
- `src/ui/pages/WishlistPage.tsx`
- `src/ui/components/miniatureCard.tsx`
- `src/ui/components/collectionFilter.tsx`
- `src/ui/components/mobileNavbar.tsx`
- `src/ui/icons/index.tsx`

**Commits:**
- `1fe1397` — feat(wishlist): add wishlist read use case (WEC-50)
- `82b6332` — feat(wishlist): compose wishlist use case (WEC-50)
- `03c6e7e` — feat(wishlist): add wishlist page and hook (WEC-50)
- `3705ef8` — feat(wishlist): add wishlist route and navigation tab (WEC-50)
- `d09a795` — feat(wishlist): add collection filter (WEC-50)

**Data:** 13/12/2026

## ajustes-gerais-hooks-navegacao

**Contexto:** `.ai/workdir/ajustes-gerais-hooks-navegacao/context.md`

**Resumo:** Renomeação e separação de hooks de dados, mapper de URLs de imagem, barra mobile compacta, fluxo de atualização do PWA, zoom no lightbox da galeria e padronização dos specs com `sut`.

**Arquivos afetados:**
- `src/ui/hooks/collections/useGetCollectionById.ts`
- `src/ui/hooks/collections/useListCollections.ts`
- `src/ui/hooks/collections/useCreateCollection.ts`
- `src/ui/hooks/gallery/useListGallery.ts`
- `src/ui/hooks/miniatures/useCreateMiniature.ts`
- `src/ui/hooks/miniatures/useGetMiniatureById.ts`
- `src/ui/hooks/miniatures/useGetMiniatureFilterOptions.ts`
- `src/ui/hooks/miniatures/useListMiniaturesByCollection.ts`
- `src/ui/hooks/tags/useListTags.ts`
- `src/ui/hooks/wishlist/useListWishlist.ts`
- `src/ui/utils/imageViewModel.ts`
- `src/ui/utils/imageViewModel.spec.ts`
- `src/ui/utils/imageZoom.ts`
- `src/ui/utils/imageZoom.spec.ts`
- `src/ui/components/imageLightbox.tsx`
- `src/ui/components/mobileNavbar.tsx`
- `src/ui/layouts/mobileLayout.tsx`
- `src/ui/icons/index.tsx`
- `src/ui/pages/*`
- `src/app/main.tsx`
- `vite.config.ts`
- `src/domain/use-cases/**/*.case.spec.ts`
- `src/infrastructure/repositories/dexie/*.spec.ts`
- `src/infrastructure/database/dexie/ShelfBoxDatabase.spec.ts`

**Commits:**
- `a29d31a` — refactor(images): extract image view model mapping (WEC-63)
- `27a2c0b` — refactor(hooks): rename hooks and split collection creation (WEC-63)
- `7dba6e1` — refactor(ui): compact mobile navigation and layout (WEC-63)
- `27089d0` — feat(pwa): prompt user when a new version is available (WEC-63)
- `b16b4c5` — test: standardize specs on sut naming (WEC-63)
- `9b76b6e` — docs(context): register hooks and PWA adjustments (WEC-63)
- `33c2616` — feat(gallery): add zoomable image lightbox (WEC-63)

**Data:** 13/12/2026
