# Contexto de Implementação — Melhoria de Sistema (WEC-49)

## Visão Geral

Implementação do estado de aquisição das miniaturas, com filtro dedicado, indicador visual (grayscale), ações rápidas de favorito e adquirido na listagem e no detalhe, além da exposição da data de aquisição nos formulários. O header da página de detalhe deixou de usar o nome da miniatura como título. Os ajustes finais adicionam ordenação por favorito/adquirido e ícones nos controles e no detalhe.

## Mudanças Realizadas

### 1. Domínio e persistência (WEC-53)

**Arquivos:**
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

**Mudanças:**
- `Miniature.acquired: boolean` e `CreateMiniature.acquired?: boolean`
- Criação define `acquired = true` por padrão e descarta `acquiredAt` quando não adquirida
- Criação e atualização validam `acquiredAt` (`"The miniature acquisition date is invalid."`)
- Atualização usa `Object.prototype.hasOwnProperty.call(data, "acquiredAt")` para distinguir "não informado" de "limpar"; `acquired=false` sempre zera `acquiredAt`
- `MiniatureFilters.acquired` e `MiniatureFilterOptions.acquired`
- Filtro por adquirido com OR dentro do campo; opções ordenadas com `true` antes de `false`; contador de filtros ativos inclui `acquired`
- Dexie `DATABASE_VERSION = 2`: migração setando `acquired = true` em registros existentes, sem alterar índices do schema
- Repositório de teste cobre filtro e opções por adquirido

### 2. Formulários (WEC-54)

**Arquivos:**
- `src/ui/pages/CreateMiniaturePage.tsx`
- `src/ui/pages/MiniatureEditPage.tsx`
- `src/ui/hooks/miniatures/useMiniatures.ts`
- `src/ui/utils/dateInput.ts` (novo)

**Mudanças:**
- `Switch` "Adquirido" na criação (padrão ligado) e na edição
- Campo "Data de aquisição" condicional, desabilitado quando não adquirida
- Ao desmarcar "Adquirido", a data é limpa no formulário
- Edição carrega `acquired` e `acquiredAt` existentes e envia apenas `Date`/`undefined`
- Input nativo `type="date"` via `TextField`/`Input` da HeroUI, com helpers de parsing e formatação local (`dateInput.ts`), sem nova dependência

### 3. Listagem e detalhe (WEC-55)

**Arquivos:**
- `src/ui/components/miniatureCard.tsx`
- `src/ui/components/miniatureFilterPanel.tsx`
- `src/ui/hooks/miniatures/useMiniaturesByCollection.ts`
- `src/ui/hooks/miniatures/useMiniatureFilterOptions.ts`
- `src/ui/hooks/miniatures/useMiniature.ts`
- `src/ui/pages/ListMiniaturesByCollectionIdPage.tsx`
- `src/ui/pages/MiniatureDetailsPage.tsx`
- `src/ui/icons/index.tsx`

**Mudanças:**
- `MiniatureCard` recebe `favorite`, `acquired` e callbacks; ações ficam fora do `Link` (overlay) para não navegar; grayscale quando não adquirida
- Lista atualiza favorito/adquirido no local via `useUpdateMiniature`, recarrega miniaturas e opções de filtro e exibe toast em erro
- `MiniatureFilterPanel` ganha o filtro "Adquirido" com opções "Sim"/"Não"
- `useMiniature` expõe `reload` e `setMiniature`; detalhe atualiza estado local após toggle
- `MiniatureDetailsPage` usa título fixo "Miniatura", adiciona botões de favorito/adquirido, linhas "Adquirida"/"Data de aquisição", grayscale na imagem e mantém a data oculta quando não adquirida
- Ícones exportados: `HeartOutlineIcon`, `AcquiredIcon`, `NotAcquiredIcon`

### 4. Ajustes de ordenação e ícones (WEC-49)

**Arquivos:**
- `src/domain/models/list.model.ts`
- `src/domain/utils/list.ts`
- `src/domain/utils/list.spec.ts`
- `src/ui/components/sortSelect.tsx`
- `src/ui/components/miniatureFilterPanel.tsx`
- `src/ui/icons/index.tsx`
- `src/ui/pages/ListMiniaturesByCollectionIdPage.tsx`
- `src/ui/pages/MiniatureDetailsPage.tsx`

**Mudanças:**
- `MiniatureSortField` inclui `favorite` e `acquired`; `sortMiniatures` ordena booleanos (`false` antes de `true` em `asc`)
- Opções de ordenação "Favorito" e "Adquirido" na lista de miniaturas
- `SortSelect` usa `ListSortAscendingIcon`/`ListSortDescendingIcon` no trigger e no botão de direção
- Filtros de favorito/adquirido exibem `Campo: ícone` no botão ativo e ícones sem cor nas opções
- `XCircleIcon` exportado a partir de `CircleX`
- Detalhe exibe check/X em "Adquirida" e coração cheio/vazio em "Favorita"

## Padrão Estabelecido

- `acquired = false` implica `acquiredAt` ausente; a data só é considerada quando a miniatura está adquirida
- Inputs de data usam parsing/formatação local para evitar deslocamento de fuso e dependência adicional
- Toggles na lista/detalhe persistem imediatamente; formulários seguem o fluxo explícito de salvar
- Filtro por booleano ocorre em memória, pois IndexedDB não indexa booleanos; opções derivadas dos dados da coleção
- Ações sobre o card não devem disparar a navegação do `Link`

## Commits

1. `91807f7` — feat(miniature): adiciona estado de aquisição (WEC-53)
2. `ea220ab` — feat(miniature): adiciona adquirido e data aos formulários (WEC-54)
3. `c000790` — feat(ui): adiciona ações de favorito e adquirido (WEC-55)
4. `fd2745f` — feat(list): adiciona ordenação por favorito e adquirido (WEC-49)
5. `2a53041` — feat(list): adiciona ícones de direção e filtros (WEC-49)
6. `871768d` — feat(miniature): adiciona ícones de estado no detalhe (WEC-49)
7. `f8e421a` — docs(ai): adiciona regras de criação de subtasks

## Validações

- ✅ TypeScript (`npm run typecheck`)
- ✅ ESLint (`npm run lint`)
- ✅ Build (`npm run build`) — warning de chunk > 500 kB pré-existente
- ✅ Testes (`npm test` — 17 suítes, 149 testes; 100% statements/lines/functions, 96.49% branches)

## Observações

- Validação manual no navegador pendente: toggles no card e no detalhe, filtros de favorito/adquirido, ordenação pelos novos campos, campo de data, grayscale e migração Dexie v1 → v2 com dados existentes.
- Nenhuma dependência foi adicionada; `npm install` não foi executado.
- Fora de escopo: wish list dedicada (atendida pelo filtro "Não adquirido"), login e sincronização.
- WEC-49/53/54/55 permanecem em `In Progress` até a abertura do PR para `dev`.

## Data

06/12/2026
