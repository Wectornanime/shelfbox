# Contexto de Implementação — Ajustes Gerais de Hooks, Navegação e Atualização

## Visão Geral

Ajustes gerais do ShelfBox (WEC-63): padronização dos nomes dos hooks de dados por responsabilidade, separação entre listagem e criação de coleções, extração da resolução de URLs de imagem para um mapper de UI, compactação da barra de navegação mobile, implementação do fluxo de atualização do PWA com aviso ao usuário e zoom de imagens no lightbox da galeria. Os specs de casos de uso, repositórios e banco foram padronizados para usar `sut` como unidade sob teste e `result` para o retorno de `execute`.

## Mudanças Realizadas

### Hooks de dados

**Arquivos:**
- `src/ui/hooks/collections/useCollection.ts` → `src/ui/hooks/collections/useGetCollectionById.ts`
- `src/ui/hooks/collections/useCollections.ts` → `src/ui/hooks/collections/useListCollections.ts`
- `src/ui/hooks/collections/useCreateCollection.ts`
- `src/ui/hooks/miniatures/useMiniatures.ts` → `src/ui/hooks/miniatures/useCreateMiniature.ts`
- `src/ui/hooks/miniatures/useMiniature.ts` → `src/ui/hooks/miniatures/useGetMiniatureById.ts`
- `src/ui/hooks/miniatures/useMiniatureFilterOptions.ts` → `src/ui/hooks/miniatures/useGetMiniatureFilterOptions.ts`
- `src/ui/hooks/miniatures/useMiniaturesByCollection.ts` → `src/ui/hooks/miniatures/useListMiniaturesByCollection.ts`
- `src/ui/hooks/gallery/useGallery.ts` → `src/ui/hooks/gallery/useListGallery.ts`
- `src/ui/hooks/tags/useTags.ts` → `src/ui/hooks/tags/useListTags.ts`
- `src/ui/hooks/wishlist/useWishlist.ts` → `src/ui/hooks/wishlist/useListWishlist.ts`
- `src/ui/pages/*` e `src/ui/pages/index.tsx`

**Mudanças:**
- Funções renomeadas para refletir listagem, busca por id e criação.
- `useListCollections` expõe apenas `{ collections, loading, error, reload }`.
- Novo `useCreateCollection` expõe `{ createCollection, loading, error }`, faz upload da imagem via `imageService.save`, não muta a lista local e relança o erro normalizado.
- `CreateCollectionPage` consome o loading/erro do novo hook e trata a rejeição de `handleSubmit` com `catch { return; }`.
- Todos os imports e call sites dos pages atualizados.

### Mapper de imagens

**Arquivos:**
- `src/ui/utils/imageViewModel.ts`
- `src/ui/utils/imageViewModel.spec.ts`
- `src/ui/hooks/wishlist/useListWishlist.ts`
- `src/ui/hooks/miniatures/useListMiniaturesByCollection.ts`

**Mudanças:**
- `resolveImageViewModel`, `resolveOptionalImageViewModel` e `resolveImagesViewModels` centralizam a resolução de `imageService.get(path)` em `ImageViewModel` (`Image & { url: string | null }`).
- Os hooks de wishlist e de miniaturas por coleção deixaram de chamar `imageService` diretamente.

### Navegação e layout mobile

**Arquivos:**
- `src/ui/components/mobileNavbar.tsx`
- `src/ui/layouts/mobileLayout.tsx`

**Mudanças:**
- Barra inferior mais compacta (`w-[70%] max-w-[18rem]`, padding e ícones reduzidos) e `pb-24` no layout para acomodar a navegação.

### Zoom na galeria

**Arquivos:**
- `src/ui/utils/imageZoom.ts`
- `src/ui/utils/imageZoom.spec.ts`
- `src/ui/components/imageLightbox.tsx`
- `src/ui/icons/index.tsx`

**Mudanças:**
- `imageZoom.ts` centraliza os cálculos puros de zoom e pan: `clampZoom` (limite de 1x a 4x), `clampZoomOffset` (limita o deslocamento à área excedente da imagem), `applyZoom` (zoom ancorado em um ponto) e `panZoom` (arrasto com clamp).
- O lightbox permite ampliar com a roda do mouse (âncora no cursor), pinça com dois dedos, duplo clique (alterna para 2,5x e volta), botões de mais/menos e percentual, além das teclas `+`, `-` e `0`.
- Com a imagem ampliada, arrastar move a visualização; o deslocamento é limitado para não expor áreas vazias.
- O zoom é reiniciado ao trocar de imagem, e a navegação existente (`Escape`, setas, botões anterior/próximo e link de detalhes) foi preservada.
- Foram adicionados `ZoomInIcon`, `ZoomOutIcon` e `ResetZoomIcon` aos ícones da UI.

### Atualização do PWA

**Arquivos:**
- `vite.config.ts`
- `src/app/main.tsx`

**Mudanças:**
- `registerType` alterado para `"prompt"`.
- Toast de “Nova versão disponível” com ação “Atualizar”; ao confirmar, toast persistente de “Atualizando ShelfBox...” é exibido.
- Atualização automática é verificada em foco, visibilidade e a cada 1 hora por meio de `onRegisteredSW` + `registration.update()`.
- Falhas de atualização e de registro do service worker são tratadas e logadas.
- Evita toasts duplicados enquanto uma atualização já está em andamento.

### Specs

**Arquivos:**
- `src/domain/use-cases/**/*.case.spec.ts`
- `src/infrastructure/repositories/dexie/*.spec.ts`
- `src/infrastructure/database/dexie/ShelfBoxDatabase.spec.ts`

**Mudanças:**
- Instâncias de casos de uso, repositórios e do banco passaram a ser declaradas como `sut`.
- O retorno de `execute` passou a ser capturado em `result`, sem reutilizar `sut` para o resultado.
- Specs de funções puras em `src/domain/utils` e o seed de desenvolvimento foram mantidos como estavam.

## Padrão Visual/Estabelecido

- Hooks seguem o prefixo de responsabilidade: `useList*`, `useGet*`, `useCreate*`.
- Mappers de UI ficam em `src/ui/utils` e não expõem detalhes de armazenamento aos componentes.

## Commits

- `a29d31a` — refactor(images): extract image view model mapping (WEC-63)
- `27a2c0b` — refactor(hooks): rename hooks and split collection creation (WEC-63)
- `7dba6e1` — refactor(ui): compact mobile navigation and layout (WEC-63)
- `27089d0` — feat(pwa): prompt user when a new version is available (WEC-63)
- `b16b4c5` — test: standardize specs on sut naming (WEC-63)
- `9b76b6e` — docs(context): register hooks and PWA adjustments (WEC-63)
- `33c2616` — feat(gallery): add zoomable image lightbox (WEC-63)

## Validações

- ✅ TypeScript (`npm run typecheck`)
- ✅ ESLint (`npm run lint`)
- ✅ Testes (`npm test`) — 29 suites, 229 testes
- ✅ Build (`npm run build`)
