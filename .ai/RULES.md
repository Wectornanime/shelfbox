# Regras de Contexto de Implementação

## Estrutura de Diretórios

```text
.ai/
├── RULES.md                    # Este arquivo — regras de contexto
└── workdir/
    ├── context.md              # Índice de todos os contextos
    └── <projeto>/              # Subdiretório por projeto/funcionalidade
        └── context.md          # Contexto detalhado da implementação
```

## Regras

> **Convenções desta seção**
>
> - **DEVE / NÃO DEVE**: obrigatório.
> - **PODE**: opcional, a critério da mudança.
> - Quando houver uma condição ("quando..."), ela é pré-requisito para a ação descrita.

### 1. Criar Contexto Após Implementação

- **Quando:** após concluir uma implementação ou mudança significativa.
- **O que fazer:** consolidar o contexto em `.ai/workdir/<projeto>/context.md`.
- Toda implementação ou mudança significativa DEVE registrar seu contexto detalhado no caminho acima.

### 2. Estrutura do Contexto Detalhado

Cada arquivo `.ai/workdir/<projeto>/context.md` DEVE conter as seções abaixo:

```markdown
# Contexto de Implementação — <Nome do Projeto>

## Visão Geral
Breve descrição do que foi implementado.

## Mudanças Realizadas
### <Seção da Mudança>
**Arquivos:**
- `caminho/do/arquivo.tsx`

**Mudanças:**
- Descrição da mudança

## Padrão Visual/Estabelecido (se aplicável)
Descrição do padrão seguido.

## Commits
- `<hash>` — `<mensagem do commit>`

## Validações
- ✅ TypeScript
- ✅ ESLint
- ✅ Build
- ✅ Testes
```

A seção "Padrão Visual/Estabelecido" DEVE existir apenas quando houver um padrão a registrar.

### 3. Atualizar o Índice

- **Quando:** sempre que um novo contexto for criado em `.ai/workdir/<projeto>/context.md`.
- **O que fazer:** adicionar ao arquivo `.ai/workdir/context.md` uma entrada com:

```markdown
## <Nome do Projeto>

**Contexto:** `.ai/workdir/<projeto>/context.md`

**Resumo:** Uma linha descrevendo a implementação.

**Data:** DD/MM/AAAA
```

O índice `.ai/workdir/context.md` DEVE permanecer sincronizado com os contextos existentes.

### 4. Commits

- As alterações DEVEM ser consolidadas em commits atômicos, usando a metodologia SmallCommits (commits pequenos, com uma única responsabilidade).
- Os commits DEVEM seguir o padrão Conventional Commits.
- O husky executa as validações automaticamente (lint-staged).
- Se as validações forem puladas, elas DEVEM ser executadas manualmente antes do commit.
- OS commits DEVEM ser feitos em ingles.

### 5. Nomenclatura

- Subdiretórios em `.ai/workdir/` DEVEM usar kebab-case.
- Os nomes DEVEM refletir o projeto ou a funcionalidade (ex.: `shelfbox-ui`, `auth-flow`).

### 6. Implementação

**Branch**

- Toda mudança DEVE ser feita em uma branch derivada da `dev`.
- A branch DEVE ser identificada com um prefixo semântico adequado ao tipo da mudança:
  - `feature/*`
  - `fix/*`
  - `refactor/*`
  - `chore/*`
  - `docs/*`
  - `test/*`

**Ordem de trabalho**

- As mudanças DEVEM começar pela criação dos testes (quando aplicável).
- A implementação da feature/fix DEVE vir depois dos testes.

### 7. Fluxo das tasks no linear.app

Workspace: **Wectornanime** · Team: **WEC** · Projeto: **ShelfBox** (`P-WEC-2`).

#### 7.1 Ciclo de vida (status)

Os status DEVEM ser percorridos nesta ordem:

```text
Backlog → Todo → Preparing → In Progress → In Review → In Testing → Done
                     │            │             │
                     └────────────┴─────────────┴──> Canceled / Duplicate
```

| Status | Tipo | Significado |
| --- | --- | --- |
| `Backlog` | backlog | Ideia ainda não priorizada |
| `Todo` | unstarted | Priorizada e pronta para começar |
| `Preparing` | unstarted | Refinamento/escopo antes de codar |
| `In Progress` | started | Em desenvolvimento (branch criada) |
| `In Review` | started | Aguardando revisão (PR aberto para `dev`) |
| `In Testing` | completed | Aprovada e mergeada em `dev`; aguardando promoção para `main` |
| `Done` | completed | Aprovada e mergeada em `main` |
| `Canceled` | canceled | Descartada |
| `Duplicate` | duplicate | Já existe outra task equivalente |

Regras de transição:

- O caminho esperado é `Todo → Preparing → In Progress → In Review → In Testing → Done`.
- Tasks simples PODEM condensar `Preparing`.
- `In Review` e `In Testing` DEVEM preceder `Done`.
- A task DEVE entrar em `In Testing` quando o PR for aprovado e mergeado em `dev`.
- A task SÓ DEVE avançar para `Done` quando a mudança for aprovada e mergeada/promovida para `main`.
- A task NÃO DEVE ir direto de `Backlog` para `Done`, exceto em ajustes retroativos/administrativos.

#### 7.2 Classificação

Toda task DEVE ser classificada com:

- **Tipo** (label única): `Feature`, `Bug`, `Refactor`, `Documentation`, `Improvement`.
- **Área** (grupo `Area`, escolha única): `Frontend`, `Backend`, `Database`, `DevOps`.
- **Priority**: `None` (0), `Urgent` (1), `High` (2), `Medium` (3), `Low` (4).
- **Milestone**: `MVP` (concluído) ou `V2 - login and sync`. Novas entregas DEVEM entrar em um milestone existente ou em um novo milestone do projeto.

#### 7.3 Subtasks

Subtasks DEVEM ser criadas no Linear como sub-issues de uma task pai. Elas são indicadas quando a entrega:

- envolve partes independentes que podem ser implementadas, testadas ou revisadas separadamente;
- tem escopo suficientemente grande para gerar mais de uma entrega;
- precisa de acompanhamento próprio de progresso.

NÃO criar subtasks para:

- checklist de implementação de uma entrega única;
- passos que não têm valor entregável isolado;
- pequenos ajustes que cabem na task original.

Regras:

- As subtasks DEVEM ser criadas durante o refinamento (`Preparing`), antes do início da implementação. Se forem descobertas durante o desenvolvimento, DEVEM ser criadas e vinculadas imediatamente.
- A task pai DEVE conter o objetivo e o escopo geral; cada subtask DEVE conter objetivo, escopo, comportamento esperado, abordagem técnica e critérios de aceite próprios.
- Cada subtask DEVE ter vínculo de sub-issue com a task pai.
- Tipo, área, prioridade e milestone DEVEM ser herdados da task pai, salvo justificativa explícita.
- A task pai DEVE permanecer como guarda-chuva e NÃO DEVE ir para `Done` antes de todas as subtasks estarem concluídas conforme o fluxo da seção 7.5.
- Se uma subtask for cancelada ou duplicada, a justificativa DEVE ser registrada na task pai.
- O progresso e as mudanças de status DEVEM ser registrados na task pai e na subtask correspondente.

#### 7.4 Estrutura da task

Tasks de implementação DEVEM seguir o modelo usado em `WEC-46`:

```markdown
## Objetivo
O que deve ser entregue e por quê.

## Escopo
### Incluído
### Fora de escopo

## Comportamento esperado
Fluxos e estados esperados.

## Abordagem técnica
Camadas afetadas e direção de dependências.

## Critérios de aceite
- [ ] ...

>>> Agent notes
Branch, arquivos impactados, detalhes de implementação, testes e riscos.
>>>
```

#### 7.5 Fluxo de execução (para o assistente)

1. **Selecionar**: pegar a próxima task em `Todo`, respeitando `Priority` e o milestone atual. Se a task estiver em `Backlog`, movê-la para `Todo` ou `Preparing` antes de começar.
2. **Preparar** → `Preparing`: mover para `Preparing` enquanto se refina escopo e critérios de aceite; criar subtasks quando aplicável (seção 7.3).
3. **Iniciar** → `In Progress`: mover para `In Progress` e criar a branch a partir de `dev` com prefixo do tipo + ID da task (usar o campo `gitBranchName` da issue como referência):
   - `feature/wec-46-barra-de-busca`
   - `fix/wec-34-corrigir-renderizacao...`
   - `refactor/*`, `chore/*`, `docs/*`, `test/*`
4. **Implementar**: testes primeiro quando aplicável (regra 6), depois a implementação.
5. **Validar**: executar `npm run lint`, `npm test` e `npm run build`; só avançar se todos passarem.
6. **Revisar** → `In Review`: abrir PR para `dev`, anexar o link do PR à task e mover para `In Review`.
7. **Entregar em `dev`** → `In Testing`: quando o PR for aprovado e mergeado em `dev`, mover para `In Testing`, validar o comportamento e marcar os critérios de aceite. A task DEVE permanecer em `In Testing` enquanto não for promovida.
8. **Concluir** → `Done`: mover para `Done` somente quando a mudança for aprovada e mergeada em `main` (promoção de `dev` → `main` via PR separado).
9. **Registrar contexto**: criar/atualizar `.ai/workdir/<projeto>/context.md` (regras 1–3).

#### 7.6 Vínculo com Git

- Os commits DEVEM seguir Conventional Commits e DEVEM referenciar a task (`WEC-<n>`) no título ou no corpo.
- O título do PR DEVE seguir Conventional Commits e DEVE ser consistente com o tipo da task.
- PRs de trabalho DEVEM entrar em `dev`.
- A task SÓ DEVE ir para `Done` após a promoção de `dev` para `main` via PR separado (seção 11 do `.ai/CONTEXT.md`).

### 8. PR `branch-de-trabalho` → `dev`

- Toda alteração DEVE ser realizada em uma branch de trabalho (`feature/*`, `chore/*`, `fix/*`, ...) e, posteriormente, DEVE ser aberto um PR para a branch `dev`.
- O título do PR DEVE seguir o padrão Conventional Commits.
- A descrição do PR DEVE conter:
  - Resumo
  - O que mudou
  - Fora de escopo
  - Validações
  - Commits
  - Issue
