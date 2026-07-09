# OVGS — Sistema de Gestão de Ordens de Venda

Solução para o desafio técnico de gestão do ciclo de vida de Ordens de Venda (OVs), perfil **Frontend**: interface completa (Next.js/React) consumindo uma API REST mockada (Next.js Route Handlers, dados em memória).

![Tela de Monitoramento](docs/screenshot-monitoramento.png)

**Deploy:** [ovgs-case.vercel.app](https://ovgs-case.vercel.app/)

## Sumário

- [Como rodar](#como-rodar)
- [Stack e por quê](#stack-e-por-quê)
- [Arquitetura](#arquitetura)
- [Modelagem do domínio](#modelagem-do-domínio)
- [Regras de negócio implementadas](#regras-de-negócio-implementadas)
- [Estratégia de persistência](#estratégia-de-persistência)
- [Estratégia de testes](#estratégia-de-testes)
- [Considerações sobre escalabilidade](#considerações-sobre-escalabilidade)
- [Considerações sobre performance](#considerações-sobre-performance)
- [Trade-offs e próximos passos](#trade-offs-e-próximos-passos)

## Como rodar

Requer Node.js 20+.

```bash
npm install
npm run dev       # http://localhost:3000
```

Outros comandos úteis:

```bash
npm run build       # build de produção
npm run lint        # ESLint
npm run type-check  # tsc --noEmit
npm test            # Jest + React Testing Library
npm run format      # Prettier (--write)
```

Não há variáveis de ambiente nem banco de dados externo: a "API" roda dentro do próprio processo Next.js (Route Handlers) com os dados em memória, recriados a cada start do servidor (seed automático).

## Stack e por quê

| Decisão         | Escolha                           | Justificativa                                                                                                                                                           |
| --------------- | --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Framework       | Next.js 15 (App Router)           | Requisito da vaga. App Router é o padrão atual.                                                                                                                         |
| Linguagem       | TypeScript (strict)               | Requisito da vaga. Tipos do domínio compartilhados entre UI e mock API.                                                                                                 |
| UI              | Tailwind CSS + shadcn/ui          | Componentes acessíveis e consistentes sem custo de design.                                                                                                              |
| Server state    | TanStack React Query              | Cache, loading/error states e invalidação declarativa das chamadas à API.                                                                                               |
| UI state global | Redux Toolkit (sem Saga)          | Só para estado de UI (filtros do Monitoramento). Saga seria overengineering num MVP sem side effects complexos — React Query já cobre o assíncrono.                     |
| Formulários     | React Hook Form + Zod             | Requisito da vaga + validação tipada reaproveitada entre form e API.                                                                                                    |
| Mock backend    | Next.js Route Handlers (`/api/*`) | API REST real, consumida via HTTP (`fetch`), não uma simulação em memória do lado do cliente. Dados em memória com seed. Funciona na Vercel sem configuração adicional. |
| Testes          | Jest + React Testing Library      | Diferencial citado no desafio.                                                                                                                                          |
| CI              | GitHub Actions                    | Lint + type-check + testes + build a cada push/PR.                                                                                                                      |
| Deploy          | Vercel                            | Deploy automático a partir do GitHub.                                                                                                                                   |

Regra geral seguida no projeto: nenhuma biblioteca extra sem necessidade clara.

## Arquitetura

Fluxo de dependência em camadas, de baixo para cima:

```
types/            (contratos do domínio: Customer, SalesOrder, AuditEvent...)
   ↓
lib/domain/       (regras de negócio puras: máquina de estados, validações)
   ↓
lib/mock-db.ts    (armazenamento em memória + seed)
app/api/*         (Route Handlers REST: validação Zod + regras de domínio + auditoria)
   ↓
lib/api-client.ts (fetch tipado para a API)
hooks/*           (React Query: cache, loading/error, invalidação)
   ↓
components/ · app/(dashboard)/*  (telas)
```

**Por que Route Handlers como mock, e não um mock só no cliente:** o desafio permite API simulada, mas pede "integração com APIs" e "tratamento de estados" como se fossem reais. Rodar a mock API como Route Handlers força o front a lidar com round-trip HTTP de verdade (latência, serialização JSON, status codes, erros 4xx/5xx) — o mesmo contrato que uma API real teria. Isso também tornou trivial adicionar auditoria e validação centralizada no "servidor", sem duplicar regras no cliente.

**Por que React Query + Redux Toolkit, e por que sem Saga:** React Query resolve 100% do estado assíncrono (cache, retry, invalidação, loading/error) — não faz sentido replicar isso manualmente em reducers. Redux Toolkit fica só com o estado de UI que precisa ser compartilhado e refletido na URL (filtros do Monitoramento). Redux-Saga existe para orquestrar side effects complexos (concorrência, cancelamento, sagas de longa duração); neste projeto não há side effect que justifique isso — seria complexidade acidental.

**Camadas da mock API:** cada rota em `app/api/*` segue o mesmo padrão — parse com Zod (DTO/validação de entrada) → regra de negócio (`lib/domain`) → mutação no "banco" (`lib/mock-db`) → registro de auditoria quando aplicável → resposta tipada. Erros de domínio (`DomainError`) e de validação (`ZodError`) são tratados de forma centralizada em `lib/api-response.ts`, que também produz o formato de erro `{ error: { code, message } }` consumido pelo `ApiError` no cliente.

## Modelagem do domínio

Tipos principais (`src/types/`): `Customer`, `TransportType`, `Item`, `SalesOrder` (com `SalesOrderItem[]` e `Schedule` opcional), `AuditEvent`.

### Máquina de estados da Ordem de Venda

```mermaid
stateDiagram-v2
    [*] --> CRIADA
    CRIADA --> PLANEJADA
    PLANEJADA --> AGENDADA: confirmar agendamento
    AGENDADA --> EM_TRANSPORTE
    EM_TRANSPORTE --> ENTREGUE
    ENTREGUE --> [*]
```

Implementada como um mapa puro `Record<OrderStatus, OrderStatus | null>` (`canTransition`/`nextStatus` em `src/lib/domain/order-status.ts`). Adicionar um novo status no meio do fluxo não exige mudar lógica, só o mapa — é o "sem necessidade de alteração das regras de negócio existentes" pedido no desafio para novos tipos de transporte, aplicado aqui também ao fluxo de status.

Importante: **`AGENDADA` só é alcançável confirmando um agendamento** (Central de Agendamento), nunca pelo botão genérico de avançar status — ver [Regras de negócio](#regras-de-negócio-implementadas).

## Regras de negócio implementadas

Todas centralizadas em `src/lib/domain/` (funções puras, sem I/O — são o alvo direto dos testes unitários):

1. **Máquina de estados**: transições só na sequência `CRIADA → PLANEJADA → AGENDADA → EM_TRANSPORTE → ENTREGUE`; qualquer outra é rejeitada com erro tratado (toast na UI, `422` na API).
2. **Transporte autorizado**: uma OV só pode ser criada/agendada com um `transportTypeId` presente em `customer.authorizedTransportTypeIds`. Validado no form (UX — o select de transporte só lista os autorizados) **e** na API (fonte da verdade).
3. **OV válida**: 1 cliente, exatamente 1 transporte, mínimo 1 item — reforçado tanto pelo schema Zod quanto pela regra de domínio.
4. **Agendamento**: só permitido quando status = `PLANEJADA` (confirmar leva a `AGENDADA`); reagendamento permitido enquanto não estiver `EM_TRANSPORTE`. Por isso o endpoint genérico de status (`PATCH /api/ordens/:id/status`) **rejeita explicitamente** qualquer tentativa de setar `AGENDADA` — esse status só é atingido via `PUT /api/ordens/:id/agendamento`, e a UI reflete isso trocando o botão "Avançar status" por "Agendar entrega" (leva à Central de Agendamento) quando a próxima etapa seria `AGENDADA`.
5. **Auditoria**: a mock API registra um evento (`ORDER_CREATED`, `STATUS_CHANGED`, `SCHEDULE_CHANGED`) a cada criação de OV, mudança de status e mudança de agendamento, com estado anterior/posterior, timestamp e entidade afetada. Visível na timeline do detalhe da OV e na tela global de Auditoria.

## Estratégia de persistência

Não há banco de dados: `src/lib/mock-db.ts` mantém todo o estado (clientes, transportes, itens, OVs, auditoria) num objeto guardado em `globalThis`, populado por um seed determinístico na primeira leitura. Isso é o que permite o requisito de "API REST real" sem exigir infraestrutura (Postgres, Docker etc.) — trade-off explícito do perfil Frontend, documentado abaixo.

Consequência direta: os dados **não sobrevivem** a um reinício do processo (dev) ou a uma nova invocação fria da função serverless (produção na Vercel) — cada uma delas resseeda o mock-db do zero. Para o propósito do desafio (demonstrar modelagem, regras de negócio e integração real via HTTP) isso é aceitável; um backend de verdade substituiria só a camada `lib/mock-db.ts` por Prisma/TypeORM sobre Postgres, mantendo `lib/domain` e os Route Handlers praticamente intactos — é exatamente a fronteira que a arquitetura em camadas foi desenhada para isolar.

## Estratégia de testes

Foco em regras de negócio e no fluxo crítico — não em detalhes visuais (cor de botão, espaçamento etc.), que mudam com frequência e têm baixo valor de regressão.

**Unitários** (`src/lib/domain/*.test.ts`, `src/lib/validations/*.test.ts`):

- Máquina de estados: transições válidas, inválidas (pular etapa, retroceder) e ausência de próximo status após `ENTREGUE`.
- Autorização de transporte: autorizado, não autorizado, cliente sem nenhum transporte autorizado.
- Validação de OV: rejeita sem itens (com o código de erro correto), rejeita transporte não autorizado, aceita caso válido.
- Schema Zod do formulário de OV: aceita payload válido, rejeita sem itens/sem cliente/quantidade não positiva.

**Integração** (`src/components/orders/order-form.test.tsx`):

- Renderiza o `OrderForm` real (React Hook Form + React Query reais), mockando só a camada de API (`apiClient`).
- Fluxo: seleciona cliente → confirma que o select de transporte mostra **apenas** os tipos autorizados para aquele cliente → seleciona item → submete → confirma o payload enviado à API e o redirecionamento para a página da OV criada.

Rodar: `npm test`. CI roda a mesma suíte a cada push/PR (`.github/workflows/ci.yml`).

## Considerações sobre escalabilidade

O gargalo real desta solução não é o frontend, é o mock-db em memória: listagens de clientes, ordens e auditoria carregam a coleção inteira e filtram com `.filter()`/`.find()` no cliente ou dentro do Route Handler. Isso escala bem até algumas centenas de registros (o volume de uma demo) e para de escalar em produção com milhares de OVs.

Se o volume crescesse, os pontos a mudar seriam, em ordem de impacto:

1. **Paginação/filtros server-side** nas listagens (`/api/ordens`, `/api/auditoria`) — hoje o filtro por status/cliente/transporte já acontece no servidor (query params), mas sem paginação; um banco real com índices resolveria isso sem mudar o contrato da API.
2. **React Query já isola o front dessa mudança**: como todo acesso a dados passa pelos hooks em `src/hooks/`, trocar "carrega tudo" por "carrega paginado" é uma mudança localizada nesses hooks + nos componentes de tabela, não uma reescrita.
3. **Redux só guarda os filtros, não os dados** — o estado que cresce com o volume (as OVs em si) vive inteiramente no cache do React Query, que tem estratégias de invalidação/GC prontas; o Redux não seria um gargalo de memória mesmo com mais dados.

## Considerações sobre performance

- **Renderização**: a maioria das páginas (`/`, `/ordens`, `/cadastros/*`, `/auditoria`) é gerada estaticamente no build (`○` no output do `next build`) e hidratada no cliente; só as rotas dinâmicas (`/ordens/[id]`, `/api/*`) são server-rendered sob demanda.
- **Cache de rede**: React Query evita refetch redundante (`staleTime` configurado no `QueryClientProvider`) e invalida seletivamente por `queryKey` só o que realmente mudou após uma mutação (ex.: criar uma OV invalida a lista de ordens e de auditoria, não clientes/transportes/itens).
- **Bundle**: shadcn/ui gera componentes locais (não uma lib monolítica importada inteira) e o Tailwind remove no build todo CSS não utilizado — não há import de biblioteca de UI completa "por precaução".
- **Sem otimização prematura**: não há memoização manual (`useMemo`/`useCallback`) espalhada pelo código — o volume de dados e a profundidade da árvore de componentes deste projeto não justificam o custo de legibilidade disso; seria a primeira coisa a revisitar com profiling real caso a Central de Agendamento ou o Monitoramento ficassem perceptivelmente lentos com mais dados.

## Trade-offs e próximos passos

- **Dados em memória**: ver [Estratégia de persistência](#estratégia-de-persistência) — é o trade-off mais visível do projeto.
- **Sem autenticação/autorização**: fora do escopo do desafio de frontend; a API não distingue usuários.
- **Paginação**: as listagens (clientes, ordens, auditoria) carregam tudo de uma vez — aceitável para o volume de dados de demonstração, mas não escalaria para milhares de registros sem paginação/scroll infinito no backend.
- **Filtros do Monitoramento**: guardados no Redux e refletidos na URL via `router.replace`; funciona bem para o volume atual, mas numa base maior os filtros (especialmente por cliente/transporte) deveriam ser resolvidos no backend com índices, não com `.filter()` em memória.
- **Com mais tempo, o próximo passo seria**: paginação server-side na listagem de Ordens de Venda e Auditoria, testes de integração cobrindo also o fluxo de agendamento/reagendamento, e um modo de tema escuro com toggle na UI (as variáveis CSS já existem, falta o controle).
