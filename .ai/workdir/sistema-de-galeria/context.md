# Contexto de Implementação - Sistema de Galeria (WEC-47)

## Visão Geral

Galeria global (`/gallery`) e por coleção (`/collections/:collectionId/gallery`) que reúne todas as imagens das miniaturas. A tela alterna entre grade plana ("Todas") e agrupada por miniatura ("Agrupadas"), abre um lightbox acessível com navegação por setas e atalho para o detalhe da miniatura. A navegação principal ganhou abas Coleções/Galeria na barra inferior. Sem migração de schema: a galeria é derivada de `Miniature.images`.

## Mudanças Realizadas

### 1. Domínio

**Arquivos:**
- `src/domain/models/gallery.model.ts`
- `src/domain/use-cases/gallery/ListGallery.case.ts`
- `src/domain/use-cases/gallery/ListGallery.case.spec.ts`
- `src/domain/use-cases/gallery/index.ts`

**Mudanças:**
- `GalleryEntry { collectionId, miniatureId, miniatureName, image, isCover }` e `ListGalleryParams { collectionId? }`.
- `ListGalleryCase` lista todas as miniaturas quando não recebe `collectionId`; caso contrário valida o id (trim) e a existência da coleção antes de buscar por coleção.
- Achata `Miniature.images` em entradas, marcando `isCover` para o primeiro índice.
- Erros explícitos para `collectionId` vazio e coleção inexistente; spec cobre 5 cenários.

### 2. Aplicação e Composição

**Arquivos:**
- `src/app/composition/gallery.ts`
- `src/app/composition/index.ts`

**Mudanças:**
- `listGalleryCase` composto com os repositórios Dexie existentes; exportado no índice de composição.

### 3. Navegação

**Arquivos:**
- `src/app/config/site.ts`
- `src/app/config/router.ts`
- `src/ui/components/mobileNavbar.tsx`
- `src/ui/layouts/mobileLayout.tsx`
- `src/ui/icons/index.tsx`

**Mudanças:**
- `navMenuItems` passa a ter Coleções (`/`) e Galeria (`/gallery`).
- `MobileNavbar` usa `NavLink` com ícones `LayoutGrid`/`Images` e estado ativo; em `/` o `end` é dinâmico para manter Coleções ativa em rotas `/collections/*` sem ativar em `/gallery`.
- `MobileLayout` renderiza a barra, usa `min-h-screen` e `pb-28` para não cobrir conteúdo.
- Rotas `/gallery` e `/collections/:collectionId/gallery` apontam para `GalleryPage`.

### 4. Galeria e Lightbox

**Arquivos:**
- `src/ui/pages/GalleryPage.tsx`
- `src/ui/hooks/gallery/useGallery.ts`
- `src/ui/components/galleryGrid.tsx`
- `src/ui/components/imageLightbox.tsx`
- `src/ui/components/shelfBoxImage.tsx`
- `src/ui/pages/ListMiniaturesByCollectionIdPage.tsx`

**Mudanças:**
- `useGallery` executa o caso de uso, controla loading/erro e descarta respostas obsoletas por id de requisição.
- `GalleryPage` alterna grade plana/agrupada (agrupamento por `miniatureId` via `useMemo`), mostra contagem, empty state (global ou por coleção), loading e toast de erro; contexto da coleção exibe voltar.
- `GalleryGrid` exibe selo "Capa" e botão transparente acessível sobre cada imagem.
- `ImageLightbox` é um overlay customizado e acessível (`role="dialog"`, `aria-modal`), com Esc, setas esquerda/direita com wrap, contador `aria-live`, foco no botão fechar, trava de scroll do body e link "Ver miniatura".
- `ShelfBoxImage` ganhou `imageClassName` para `object-contain` no lightbox, preservando `object-cover` como padrão.
- Listagem de miniaturas da coleção ganhou ícone de entrada para a galeria, ao lado do ícone de informações.

### 5. Seed

**Arquivos:**
- `src/app/dev/seed.ts`
- `src/app/dev/seed.spec.ts`

**Mudanças:**
- `SeedImage[]` opcional permite múltiplas imagens por miniatura; adicionadas 6 imagens extras (SKYLINE x2, SUPRA x1, F40 x2, ELEANOR x1), totalizando 25 imagens.
- Spec valida o novo volume (`stats.images > stats.collections + stats.miniatures`).

## Padrão Estabelecido

- A galeria é somente leitura e derivada de `Miniature.images`; nenhum upload/edição pela galeria.
- Domínio/hook não resolvem URL: apenas repassam `path`; `ShelfBoxImage` mantém o ciclo de ObjectURL.
- Lightbox customizado no lugar do `Modal` do HeroUI, cuja API baseada em react-aria-components é mais complexa que o necessário.
- Ao abrir o lightbox a partir de um grupo, a navegação fica restrita às imagens daquele grupo.
- Estados de loading, erro e vazio são parte da tela, não polimento opcional.
- `Fab` usa `bottom-24` para ficar acima da barra de navegação inferior, sem sobreposição.

## Fora de Escopo

- Filtros ou busca na galeria.
- Galeria do ícone da coleção.
- Upload, remoção ou reordenação de imagens na galeria.
- Novas abas além de Coleções/Galeria.
- Alterações de schema ou migração.

## Commits

- `db4331e` — feat(gallery): add gallery read use case (WEC-60)
- `dd86c76` — chore(seed): add extra gallery images to dev seed (WEC-60)
- `0ff3c0a` — feat(nav): add collections and gallery tabs (WEC-59)
- `cf51a46` — feat(gallery): add accessible image lightbox (WEC-62)
- `34bd6d2` — feat(gallery): add gallery page with grouped grid (WEC-61)
- `3879d39` — feat(collections): add collection gallery entry point (WEC-61)

## Validações

- OK. TypeScript (`npm run typecheck`)
- OK. ESLint (`npm run lint`)
- OK. Testes (`npm test` - 25 suítes, 206 testes; `ListGallery.case.ts` com 100% de cobertura)
- OK. Build (`npm run build`)

## Data

09/12/2026
