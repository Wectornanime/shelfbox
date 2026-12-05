# Contexto de Implementação — Ordenação e Filtros (WEC-52)

## Visão Geral

Ordenação nas listagens de coleções (home) e de miniaturas dentro de uma coleção, além de filtros por marca, escala, quantidade e favorito exclusivos da lista de miniaturas. Busca, filtros e ordenação são aplicados na camada de persistência (Dexie), seguindo o fluxo UI → hook → caso de uso → repositório. A busca de miniaturas agora considera apenas `name` e `brand`.

## Mudanças Realizadas

### 1. Domínio

**Arquivos:**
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
- `src/domain/use-cases/miniature/index.ts`

**Mudanças:**
- Novos tipos `SortDirection`, `CollectionSortField` (`createdAt`, `name`), `MiniatureSortField` (`createdAt`, `name`, `brand`, `scale`), `MiniatureFilters`, `CollectionListParams`, `MiniatureListParams` e `MiniatureFilterOptions`
- `compareText` com `localeCompare` em `pt-BR` (`sensitivity: "base"`)
- `parseScaleDenominator` aceita `1:64` e `1/64`, com espaços; `compareScale` ordena pelo denominador, `1/64` equivale a `1:64` e escalas inválidas ficam ao final
- Ordenação padrão `createdAt desc`, com desempate por `createdAt desc` + `id` asc
- Filtros com OR dentro do campo e AND entre campos; marca/escala ignoram caixa e acentos; escala compara denominadores
- `buildMiniatureFilterOptions` gera marcas/escalas distintas ordenadas, quantidades crescente e favoritos com `true` antes de `false`
- `CreateMiniature` recebe `favorite?: boolean`; `quantity` é validada como inteiro `>= 1` em Create e Update

### 2. Infraestrutura

**Arquivos:**
- `src/infrastructure/repositories/dexie/DexieCollection.repository.ts`
- `src/infrastructure/repositories/dexie/DexieMiniature.repository.ts`

**Mudanças:**
- `findAll(params?)` e `findByCollectionId(collectionId, params?)` aplicam busca, filtros, ordenação e `limit`/`offset` após a ordenação
- Miniaturas buscam por `name` e `brand` (antes incluíam `description` e `scale`)
- Novo `findFilterOptions(collectionId)` retorna as opções derivadas das miniaturas da coleção

### 3. UI

**Arquivos:**
- `src/app/composition/miniature.ts`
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

**Mudanças:**
- `SortSelect` reutilizável com `Select` da HeroUI e botão de alternância asc/desc
- `MiniatureFilterPanel` com `Popover`, `CheckboxGroup` por campo, contador de filtros ativos, chips removíveis e "Limpar filtros"
- Ordenação padrão `createdAt desc` na home e na lista de miniaturas
- Filtros resetados ao trocar de coleção
- Estados vazios diferenciam busca, filtros e ausência de cadastro
- Formulários de criar/editar incluem `NumberField` de quantidade (mínimo 1) e `Switch` de favorito

### 4. Testes

**Arquivos:**
- `src/domain/utils/list.spec.ts`
- `src/domain/use-cases/collection/ListCollection.case.spec.ts`
- `src/domain/use-cases/miniature/CreateMiniature.case.spec.ts`
- `src/domain/use-cases/miniature/UpdateMiniature.case.spec.ts`
- `src/domain/use-cases/miniature/ListMiniaturesByCollection.case.spec.ts`
- `src/domain/use-cases/miniature/GetMiniatureFilterOptions.case.spec.ts`
- `src/infrastructure/repositories/dexie/DexieCollection.repository.spec.ts`
- `src/infrastructure/repositories/dexie/DexieMiniature.repository.spec.ts`

**Mudanças:**
- Cobertura de comparadores, ordenação com desempate, filtros OR/AND, busca sem `description`/`scale`, opções de filtro e `limit`/`offset` pós-ordenação
- Cobertura de quantidade inválida, criação com `favorite`/`quantity` e novos parâmetros repassados pelos casos de uso
- Mocks de `MiniatureRepository` atualizados com `findFilterOptions`

## Padrão Estabelecido

- Ordenação/filtros sempre no repositório; a UI não ordena nem filtra arrays
- Opções de filtro derivadas exclusivamente dos dados da coleção
- Escalas comparadas semanticamente pelo denominador
- Filtros e busca combinados com AND; valores do mesmo filtro combinados com OR
- `limit`/`offset` aplicados após filtro + ordenação
- `requestRef` nos hooks para descartar respostas fora de ordem
- Reset de filtros ao trocar de coleção para evitar opções inválidas

## Commits

1. `c64ad5d` — feat(list): add ordering and miniature filters

## Validações

- ✅ TypeScript (`npm run typecheck`)
- ✅ ESLint (`npm run lint`)
- ✅ Build (`npm run build`)
- ✅ Testes (`npm test` — 17 suítes, 140 testes)

## Observações

- Verificação manual recomendada no navegador para o `Popover` de filtros e o `NumberField` de quantidade (comportamento do React Aria).
- Fora de escopo: busca global, paginação visual, persistência em URL, filtros na home, sistema completo de favoritos (WEC-49) e tags (WEC-51).
- `gh` não está instalado; o PR precisa ser criado manualmente pelo link do GitHub.

## Data

04/12/2026
