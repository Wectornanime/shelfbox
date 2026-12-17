# Contexto de Implementação — Barra de Busca (WEC-46)

## Visão Geral

Busca funcional nas listagens de coleções (home) e de miniaturas dentro de uma coleção. O filtro é executado na camada de persistência (Dexie), acionado por caso de uso e hook, sem filtragem manual de arrays na UI. O contrato já aceita `limit`/`offset` para viabilizar paginação/infinite scroll no futuro.

## Mudanças Realizadas

### 1. Domínio

**Arquivos:**
- `src/domain/models/search.model.ts`
- `src/domain/utils/search.ts`
- `src/domain/repositories/collection.repository.ts`
- `src/domain/repositories/miniature.repository.ts`
- `src/domain/use-cases/collection/ListCollection.case.ts`
- `src/domain/use-cases/miniature/ListMiniaturesByCollection.case.ts`

**Mudanças:**
- Novo `SearchParams { term?: string; limit?: number; offset?: number }`
- `normalizeText` (NFD, remove diacríticos, lowercase) e `matchesSearch` (termo vazio retorna `true`, ignora campos `undefined`)
- `CollectionRepository.findAll(params?)` e `MiniatureRepository.findByCollectionId(collectionId, params?)`
- Casos de uso repassam `params` ao repositório, mantendo validações existentes

### 2. Infraestrutura

**Arquivos:**
- `src/infrastructure/repositories/dexie/DexieCollection.repository.ts`
- `src/infrastructure/repositories/dexie/DexieMiniature.repository.ts`

**Mudanças:**
- Coleções filtram por `name` e `description`
- Miniaturas filtram por `name`, `description`, `brand` e `scale`
- `.filter()` aplicado somente quando há termo; depois `.offset()` e `.limit()` opcionais; finaliza com `.toArray()`
- Parâmetros ausentes preservam o comportamento anterior (listar tudo)

### 3. UI

**Arquivos:**
- `src/ui/hooks/useDebouncedValue.ts`
- `src/ui/hooks/collections/useCollections.ts`
- `src/ui/hooks/miniatures/useMiniaturesByCollection.ts`
- `src/ui/pages/index.tsx`
- `src/ui/pages/ListMiniaturesByCollectionIdPage.tsx`

**Mudanças:**
- `useDebouncedValue` reutilizável (padrão 300 ms)
- Hooks dependem de `term`/`limit`/`offset` e usam `requestRef` para descartar respostas fora de ordem
- `useCollections()` sem argumentos continua compatível com `CreateCollectionPage`
- `SearchField` controlado com `value`/`onChange` e `onClear`
- Placeholders PT-BR: "Buscar coleções..." / "Buscar miniaturas..."
- Estados de carregamento e vazio diferenciam "buscando" e "nenhum resultado para \"termo\"" de "nenhum cadastro"
- Miniaturas descartam resultados obsoletos antes de gerar URLs de imagem

### 4. Testes

**Arquivos:**
- `src/domain/utils/search.spec.ts`
- `src/domain/use-cases/collection/ListCollection.case.spec.ts`
- `src/domain/use-cases/miniature/ListMiniaturesByCollection.case.spec.ts`
- `src/infrastructure/repositories/dexie/DexieCollection.repository.spec.ts`
- `src/infrastructure/repositories/dexie/DexieMiniature.repository.spec.ts`

**Mudanças:**
- Cobertura de normalização de acentos, caixa, termo vazio, `undefined` e sem correspondência
- Cobertura de repasse de `params` pelos casos de uso
- Cobertura de filtro por campos, sem resultado e `limit`/`offset` nos repositórios Dexie

## Padrão Estabelecido

- Busca sempre pelo fluxo UI → hook → caso de uso → repositório, nunca filtrando arrays na página
- Normalização de texto centralizada em `domain/utils/search.ts`
- Debounce + guarda de requisição (`requestRef`) para evitar corrida entre respostas
- Parâmetros de busca opcionais em todos os contratos, preservando chamadas existentes
- A ordem natural das listas é mantida; ao implementar paginação, definir ordenação determinística (ex.: `createdAt` ou `name`)
- A barra de busca do `navbar.tsx` permanece fora de escopo (template legado; apenas `MobileLayout` é montado em `main.tsx`)

## Commits

1. `c1c06cb` — feat(search): implement db-level search for collections and miniatures

## Validações

- ✅ TypeScript (`npm run typecheck`)
- ✅ ESLint (`npm run lint`)
- ✅ Build (`npm run build`)
- ✅ Testes (`npm test` — 15 suítes, 103 testes)

## Observações

- Verificação manual recomendada no navegador: botão de limpar do `SearchField` com valor controlado (comportamento do React Aria).
- Próximo passo de paginação: retornar metadados (`hasMore`/`total`) ou solicitar `limit + 1`; avaliar campo normalizado indexado (`searchText`) se o volume crescer.

## Data

04/12/2026
