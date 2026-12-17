# Contexto de Implementação - Sistema de Tags (WEC-51)

## Visão Geral

Sistema de tags 0..n para coleções e miniaturas. As tags são normalizadas (sem acentos, caixa e espaços redundantes), reutilizadas quando já existem, criadas automaticamente ao digitar um nome novo e associadas por `tagIds`. Inclui entrada com sugestões na UI, exibição em chips, busca por nome de tag, migração de banco para a versão 3 e tags nos dados de exemplo.

## Mudanças Realizadas

### 1. Domínio

**Arquivos:**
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

**Mudanças:**
- `Tag { id, name, normalizedName, createdAt, updatedAt }`; `normalizedName` usa `normalizeText` da busca.
- `Collection` e `Miniature` passam a ter `tagIds: string[]` obrigatório, com default `[]`.
- Models de criação/edição expõem `tags?: string[]` (nomes), nunca `tagIds`.
- `TagResolver` permite injetar o resolvedor nos casos de uso de coleção/miniatura sem acoplar a implementação concreta.
- `ResolveTagsCase` sanitiza, deduplica por nome normalizado, reutiliza existentes e cria as ausentes na ordem informada; trata `ConstraintError` relendo a tag criada concorrentemente.
- Criação associa as tags resolvidas; atualização com `tags === undefined` preserva as atuais e `[]` limpa.
- Specs de coleção/miniatura atualizados para o novo campo e para os fluxos de tags.

### 2. Persistência

**Arquivos:**
- `src/infrastructure/database/dexie/schema.ts`
- `src/infrastructure/database/dexie/ShelfBoxDatabase.ts`
- `src/infrastructure/database/dexie/ShelfBoxDatabase.spec.ts`
- `src/infrastructure/repositories/dexie/DexieTag.repository.ts`
- `src/infrastructure/repositories/dexie/DexieTag.repository.spec.ts`
- `src/infrastructure/repositories/dexie/DexieCollection.repository.spec.ts`
- `src/infrastructure/repositories/dexie/DexieMiniature.repository.spec.ts`
- `src/infrastructure/repositories/dexie/tagNames.ts`
- `src/infrastructure/repositories/dexie/index.ts`

**Mudanças:**
- Schema na versão 3, preservando as definições V1/V2; nova tabela `tags` com índice único `&normalizedName`.
- Índices multientrada `*tagIds` em coleções e miniaturas.
- Migração v2 → v3 preenche `tagIds` ausente com `[]`.
- `DexieTagRepository` implementa listagem e persistência de tags.
- Busca de coleções e miniaturas resolve `tagIds` para nomes via `tagNames.ts` e inclui as tags no `matchesSearch`, com a mesma normalização de caixa/acentos.
- Specs de repositório e de migração cobrem o novo schema, o conflito de `normalizedName` e a busca por tags.

### 3. Aplicação e Composição

**Arquivos:**
- `src/app/composition/tag.ts`
- `src/app/composition/collection.ts`
- `src/app/composition/miniature.ts`
- `src/app/composition/index.ts`

**Mudanças:**
- Nova composição de tags (`ListTags`/`ResolveTags`).
- Composições de coleção e miniatura injetam o `TagResolver`.
- Exportações atualizadas no índice de composição.

### 4. UI

**Arquivos:**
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

**Mudanças:**
- `TagInput` usa `TextField` + lista de sugestões, `TagGroup`/`Tag` para as selecionadas e botão "Adicionar"; Enter adiciona um match exato normalizado ou um nome novo.
- Adição deduplica por nome normalizado; remoção usa o mapeamento de chaves para nomes antes de filtrar.
- `useTags` carrega o banco de tags para as sugestões.
- Formulários de criação enviam `tags`; formulários de edição inicializam os nomes a partir de `tagIds` quando tags e registro estão carregados.
- Páginas de detalhe exibem as tags em chips; miniatura mostra "Nenhuma" quando não há tags.
- Hooks de coleção/miniatura repassam `tags` nas operações de criação/edição.

### 5. Seed

**Arquivos:**
- `src/app/dev/seed.ts`
- `src/app/dev/seed.spec.ts`

**Mudanças:**
- 10 tags de exemplo e associações para coleções e miniaturas.
- `DevDatabaseStats` inclui `tags`; preenchimento, limpeza, estatísticas e detecção de dados existentes consideram a tabela.
- Spec do seed cobre as novas contagens e associações.

## Padrão Estabelecido

- `normalizedName` é a chave de unicidade e deduplicação; `name` preserva a grafia informada.
- A fronteira dos casos de uso aceita nomes de tags; IDs ficam restritos à persistência.
- Atualizações distinguem campo ausente (preserva) de lista vazia (limpa).
- Entrada de tags não usa `ComboBox`; o padrão é `TagInput` com sugestões e chips removíveis.
- Busca textual inclui nomes de tags sem alterar a semântica existente de nome/descrição/marca.
- Risco aceito: tags recém-criadas podem ficar órfãs se a criação da coleção/miniatura falhar depois da resolução.

## Commits

- `fb863d6` — feat(tag): adiciona entidade, repositório e casos de uso de tags (WEC-51)
- `b711c26` — feat(database): adiciona persistência de tags e migração v3 (WEC-51)
- `66efa65` — feat(collection): permite associar tags a coleções (WEC-51)
- `f352da8` — feat(miniature): permite associar tags a miniaturas (WEC-51)
- `b39a1ee` — feat(ui): adiciona entrada e exibicao de tags (WEC-51)
- `95ec348` — feat(seed): inclui tags nos dados de exemplo (WEC-51)
- `dd7b020` — docs(context): registra contexto do sistema de tags (WEC-51)
- `372b40c` — feat(search): include tags in collection and miniature searches (WEC-51)

## Validações

- OK. TypeScript (`npm run typecheck`)
- OK. ESLint (`npm run lint`)
- OK. Build (`npm run build`)
- OK. Testes (`npm test -- --runInBand` - 24 suítes, 201 testes, cobertura 100% de statements/linhas nos casos de uso)

## Data

08/12/2026
