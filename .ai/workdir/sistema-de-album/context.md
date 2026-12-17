# Contexto de Implementação - Sistema de Álbum (WEC-48)

## Visão Geral

Álbum de múltiplas imagens por miniatura, com capa definida pela primeira imagem (`images[0]`), upload/remoção nos formulários, limpeza de blobs ao remover imagens/excluir a miniatura e visualização com thumbnails no detalhe. Sem migração de schema: o array `images` já era persistido.

## Mudanças Realizadas

### 1. Domínio

**Arquivos:**
- `src/domain/services/image.service.ts`
- `src/domain/services/dexie/dexieImage.service.ts`
- `src/domain/utils/image.ts`
- `src/domain/utils/image.spec.ts`
- `src/domain/use-cases/miniature/UpdateMiniature.case.ts`
- `src/domain/use-cases/miniature/UpdateMiniature.case.spec.ts`
- `src/domain/use-cases/miniature/DeleteMiniature.case.ts`
- `src/domain/use-cases/miniature/DeleteMiniature.case.spec.ts`
- `src/app/composition/miniature.ts`

**Mudanças:**
- Nova porta `ImageService` (`save`/`get`/`delete`) implementada por `DexieImageService`.
- Helpers puros `getCoverImage`, `setCoverImage`, `removeImage` e `hasImages`.
- `UpdateMiniatureCase` recebe `ImageService` e apaga, após persistir, apenas os blobs cujos `path` saíram do álbum.
- `DeleteMiniatureCase` recebe `ImageService` e apaga todos os blobs do álbum após excluir o registro.
- Limpeza best-effort via `Promise.allSettled`; falha de blob não quebra o fluxo principal.
- Composição injeta a instância existente de `imageService`.

### 2. UI

**Arquivos:**
- `src/ui/hooks/miniatures/useMiniatures.ts`
- `src/ui/hooks/miniatures/useAlbumDraft.ts`
- `src/ui/components/miniatureAlbum.tsx`
- `src/ui/components/shelfBoxImage.tsx`
- `src/ui/icons/index.tsx`
- `src/ui/pages/CreateMiniaturePage.tsx`
- `src/ui/pages/MiniatureEditPage.tsx`
- `src/ui/pages/MiniatureDetailsPage.tsx`

**Mudanças:**
- Criação aceita múltiplos arquivos e salva 0..N imagens; a primeira é capa.
- Edição carrega todas as imagens existentes, permite adicionar, remover e definir capa; salva a ordem exibida.
- `useAlbumDraft` centraliza os itens do álbum e revoga `ObjectURL`s ao remover e no unmount.
- `MiniatureAlbum` reutilizável exibe capa, grade de previews, selo "Capa" e placeholder.
- Detalhe abre na capa e alterna a imagem principal via thumbnails, sem persistir a capa.
- `ShelfBoxImage` limpa a URL anterior e recarrega ao mudar o `path`.
- Listagem/card já exibiam a capa (`images[0]`) e o placeholder; nenhum ajuste necessário.

## Padrão Estabelecido

- Capa é sempre `images[0]`; "definir capa" reordena o array.
- Estado de álbum na UI usa `id` + `path` (existente) ou `file` (novo) + `previewUrl`.
- Exclusão de blobs pertence aos casos de uso, nunca ao componente.
- `ObjectURL`s são sempre revogados no unmount e ao remover previews.

## Commits

- `09cbc01` — feat(miniature): adiciona álbum de imagens (WEC-48)

## Validações

- OK. TypeScript (`npm run typecheck`)
- OK. ESLint (`npm run lint`)
- OK. Build (`npm run build`)
- OK. Testes (`npm test` - 19 suítes, 169 testes)

## Data

07/12/2026
