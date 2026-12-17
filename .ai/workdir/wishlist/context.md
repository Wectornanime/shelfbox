# Contexto de Implementação - Wishlist (WEC-50)

## Visão Geral

Página de lista de desejos (`/wishlist`) que reúne, em um único lugar, todas as miniaturas não adquiridas (`acquired === false`) de todas as coleções. A tela usa os cards existentes com capa em grayscale, mostra o nome da coleção de origem e permite favoritar ou marcar como adquirido sem sair da página. Um filtro por coleção restringe os itens exibidos à coleção escolhida. A navegação inferior ganhou a aba Desejos. Sem migração de schema: a lista é derivada de `Miniature.acquired`.

## Mudanças Realizadas

### 1. Domínio

**Arquivos:**
- `src/domain/models/wishlist.model.ts`
- `src/domain/use-cases/wishlist/ListWishlist.case.ts`
- `src/domain/use-cases/wishlist/ListWishlist.case.spec.ts`
- `src/domain/use-cases/wishlist/index.ts`
- `src/domain/utils/wishlist.ts`
- `src/domain/utils/wishlist.spec.ts`

**Mudanças:**
- `WishlistEntry { collectionId, collectionName?, miniatureId, name, brand, scale, image?, favorite, quantity }`.
- `ListWishlistCase` busca miniaturas e coleções em paralelo, filtra `!acquired` em memória (IndexedDB não indexa booleanos), resolve `collectionName` por `collectionId` e aplica ordenação padrão `createdAt desc`.
- Itens cuja coleção não existe continuam na lista com `collectionName` indefinido e link pelo `collectionId` da miniatura.
- Spec cobre filtro de não adquiridos, ordenação, paginação de campos, lista vazia e coleção ausente.
- `listWishlistCollections` gera opções únicas de coleção ordenadas por nome (fallback "Coleção removida"); `filterWishlistByCollection` filtra preservando o tipo do item; spec cobre deduplicação, ordenação, fallback e filtro.

### 2. Composição

**Arquivos:**
- `src/app/composition/wishlist.ts`
- `src/app/composition/index.ts`

**Mudanças:**
- `listWishlistCase` composto com `DexieMiniatureRepository` e `DexieCollectionRepository`; exportado no índice de composição.

### 3. UI

**Arquivos:**
- `src/ui/hooks/wishlist/useWishlist.ts`
- `src/ui/pages/WishlistPage.tsx`
- `src/ui/components/miniatureCard.tsx`

**Mudanças:**
- `useWishlist` executa o caso de uso, resolve a URL da capa via `imageService.get`, controla loading/erro/reload e descarta respostas obsoletas por id de requisição.
- `WishlistPage` exibe contagem, loading, erro (toast + mensagem), vazio ("Nenhuma miniatura não adquirida.") e grade de cards.
- Ações rápidas reutilizam `useUpdateMiniature`: favorito atualiza sem sair; adquirido marca como `true`, recarrega e remove o item da lista.
- `MiniatureCard` ganhou `to?` (link absoluto) e `subtitle?` (nome da coleção), preservando `miniatures/${id}` e o layout da listagem por coleção quando não informados.

### 4. Navegação

**Arquivos:**
- `src/app/config/router.ts`
- `src/app/config/site.ts`
- `src/ui/components/mobileNavbar.tsx`
- `src/ui/icons/index.tsx`

**Mudanças:**
- Rota `/wishlist` aponta para `WishlistPage`.
- `navMenuItems` ganhou a aba Desejos (`/wishlist`) com ícone `Bookmark` (`WishlistIcon`), mantendo Coleções ativa em `/collections/*`.
- A aba usa o rótulo curto "Desejos" para caber na barra inferior; o título da página é "Lista de desejos".

### 5. Filtro por coleção

**Arquivos:**
- `src/ui/components/collectionFilter.tsx`
- `src/ui/pages/WishlistPage.tsx`
- `src/domain/utils/wishlist.ts`
- `src/domain/utils/wishlist.spec.ts`

**Mudanças:**
- `CollectionFilter` usa `Popover` + `Button` (padrão do `MiniatureFilterPanel`) com "Todas as coleções" e as coleções presentes na wishlist.
- As opções são derivadas dos itens já carregados (`listWishlistCollections`), sem nova consulta; a seleção é aplicada em memória (`filterWishlistByCollection`) via `useMemo`.
- A contagem mostra `X de Y itens` quando há filtro; se a coleção selecionada deixar de existir após recarregar, a seleção volta para "Todas".
- Empty state dedicado quando o filtro não retorna itens.

## Padrão Estabelecido

- A wishlist é somente leitura quanto à estrutura de dados; a lista é derivada de `acquired`, sem schema ou índice novo.
- A ordenação é fixa (`createdAt desc`); o filtro por coleção é aplicado em memória sobre os itens já carregados, sem consulta extra.
- A resolução de URL de imagem fica no hook, seguindo `useMiniaturesByCollection`.
- Cards reutilizados com `to`/`subtitle` opcionais, sem duplicar componente.

## Fora de Escopo

- Busca, ordenação configurável e filtros além de coleção.
- Preencher `acquiredAt` pela ação rápida (continua nos formulários de criar/editar).
- Wishlist por coleção, listas nomeadas ou login/sincronização.
- Alterações de schema ou migração.

## Commits

- `1fe1397` — feat(wishlist): add wishlist read use case (WEC-50)
- `82b6332` — feat(wishlist): compose wishlist use case (WEC-50)
- `03c6e7e` — feat(wishlist): add wishlist page and hook (WEC-50)
- `3705ef8` — feat(wishlist): add wishlist route and navigation tab (WEC-50)
- `d09a795` — feat(wishlist): add collection filter (WEC-50)

## Validações

- OK. TypeScript (`npm run typecheck`)
- OK. ESLint (`npm run lint`)
- OK. Testes (`npm test` - 27 suítes, 214 testes; `ListWishlist.case.ts` com 100% de cobertura)
- OK. Build (`npm run build`)

## Data

13/12/2026
