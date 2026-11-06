# Proposta: camada de dados

**Estado: PROPOSTA para revisão. Nada aqui está implementado e nenhuma parte pode ser implementada sem autorização expressa do responsável pelo projeto.** Não existe pasta `lib/data`, nem adapter, nem repositório.

Legenda: **[EXISTE]** conferido por arquivo e linha · **[REC]** recomendação · **[DEP]** depende de outra disciplina.

A proposta foi produzida por um agente independente na Fase 0.1. O Agente Mestre conferiu 36 citações de `arquivo:linha`, os 9 importadores do mock, a contagem dos usuários de `useForcedState` e 4 trechos da documentação do Next 16: todos conferem.

## 1. Diagnóstico da estrutura atual [EXISTE]

| Fonte | Onde é consumida | Natureza |
|---|---|---|
| `DEVICES` (`lib/mock.ts:6`) | OverviewView, DevicesView, MonitorView, página `/dispositivos/[id]` | Demonstrativo; mistura leitura, estado e cadastro |
| `NETWORK` (`mock.ts:20`), `PERIMETER` (`mock.ts:97`) | OverviewView, DevicesView, MonitorView | Fixo fictício; números que não somam entre si (decisão D4) |
| `MAP`, `MAP_M`, `PARCELS` (`mock.ts:22-34`) | MonitorView | Fixo; coordenadas em pixel de um SVG, não geográficas |
| `TEMP24`, `OV_TEMP/HUM/LUX/HOURS` (`mock.ts:36-41`) | OverviewView, DeviceDetailView, `lib/series.ts` | Demonstrativo; `OV_HOURS` termina em "agora · 09h42", texto fixo |
| `REGIONS` (`mock.ts:43`) | OverviewView | Demonstrativo, com limites sem fonte |
| `ALERTS_RAW`, `UNSEEN_ALERT_IDS` (`mock.ts:50,61`) | AlertsProvider | Demonstrativo; `time` é texto, não timestamp |
| `DEVICE_DETAILS` (`mock.ts:65`) | DeviceDetailView | Demonstrativo |
| `HIST_*` (`mock.ts:85-94`) e `buildHistory` (`lib/history.ts:27`) | HistoryView | Só "30 dias · Temperatura · Todos" vem do handoff; o resto é derivado por fórmula |
| `deviceSeries` (`lib/series.ts:5`), `freshnessOf` (`lib/status.ts:9`) | DeviceDetailView, DeviceRow, DeviceCard | Derivado; limiar fixo de 3600 s sem fonte |

Todas as seis views são Client Components, as páginas só repassam `searchParams`, e o `AlertsProvider` (`app/layout.tsx:25`) guarda as ações em memória.

## 2. Problemas de acoplamento [EXISTE]

1. Sete arquivos importam `@/lib/mock` direto (4 views, `AlertActions`, `AlertsProvider`, a página do dispositivo) e dois módulos de `lib/` importam `./mock` (`history.ts`, `series.ts`). Trocar a fonte exige editar todos.
2. O dado é consumido de forma síncrona, sem ponto de espera, erro ou dado desatualizado; o único "estado de dado" é o `?state=` simulado.
3. `generateStaticParams` lê o mock (`app/dispositivos/[id]/page.tsx:5`).
4. Valores derivados no escopo de módulo (`OverviewView.tsx:20-22`) ficam fixos no import.
5. Textos fixos que parecem dado vivo (`OverviewView.tsx:43`, `:92`, `mock.ts:41`).
6. O estado dos alertas só existe em memória.
7. Um só tipo mistura leitura, cadastro e estado, e nenhum tem timestamp absoluto.
8. O comentário de `mock.ts:1-3` anuncia um "ponto único de substituição" que não existe como interface.

## 3. Arquitetura recomendada [REC]

```
[ESP32] -> [ThingSpeak]                            (IoT, fora do frontend)         [DEP IoT]
                |  REST channel feeds (RF02)                                        [DEP Cloud]
                v
 SERVIDOR (route handlers do Next = BFF, se confirmado)
   app/api/v1/*  ->  repositórios  ->  adapters: mock | thingspeak | cloud-api
   chaves só em process.env sem NEXT_PUBLIC_, módulos com server-only
   cache por canal e validação de schema na borda
                | Envelope<T> (procedência, status, asOf)
      +---------+-----------------+
      v                           v
 Server Components            Route handlers (JSON)
 await repo -> props          para atualização periódica
      v
 Views Client "burras" (props) + seletores puros em derive/
```

## 4. Responsabilidade de cada camada [REC]

| Camada | Faz | Não faz |
|---|---|---|
| Contratos | Tipos de domínio, envelope, erros tipados | Sem I/O nem React |
| Adapters | Falar com uma fonte e devolver o bruto validado | Sem regra de UI |
| Mapeadores | Bruto para domínio (unidade, timestamp) | Sem I/O |
| Repositório | API estável, escolhe adapter, cache, devolve envelope | Sem JSX |
| Derivação | Funções puras: frescor, deltas, histórico | Sem estado |
| Páginas (servidor) | Chamar o repositório e repassar props | Sem formatação |
| Views (cliente) | Renderizar e tratar os estados | Sem importar adapter ou mock |
| Route handlers | Expor repositórios como JSON, com escopo e cache | Sem apresentação |

## 5. Organização sugerida [REC]

```
lib/data/
  contracts/     envelope, errors, device, alert, overview, history, map
  derive/        freshness, deltas, history, deviceSeries   (movidos de lib/status, history, series)
  adapters/mock/ index.ts  (re-exporta lib/mock.ts SEM alterar valores)
  adapters/thingspeak/   client, schema, mapper  (server-only, etapa futura)
  repositories/  devices, alerts, overview, history, map
  index.ts       única seleção de adapter
app/api/v1/      route handlers (somente quando houver atualização periódica)
tests/golden/    fixtures e testes de identidade
```

`lib/mock.ts` permanece onde está, com os mesmos valores; só o adapter o importa.

## 6. Contratos (ilustrativos) [REC]

```ts
export type DataStatus = "real" | "demo" | "stale" | "indisponivel";
export interface Provenance { source: "mock" | "thingspeak" | "cloud"; sourceRef?: string; fetchedAt: string; status: DataStatus }
export interface Envelope<T> { data: T | null; provenance: Provenance; asOf: string; error?: DataError }
export type DataError =
  | { kind: "unavailable"; retryable: true } | { kind: "timeout"; retryable: true }
  | { kind: "invalid-schema"; detail: string; retryable: false }
  | { kind: "not-found"; entity: string; id: string; retryable: false }
  | { kind: "rate-limited"; retryAfterSec?: number; retryable: true };
export type ViewState = "loading" | "empty" | "ready" | "stale" | "offline" | "error";
```

Cadastro, leitura e estado de dispositivo passam a ser tipos separados; o estado (`ok/warn/down`) é derivado de `asOf` no servidor, e o cliente não usa `Date.now()` no render (hidratação). Campos de fontes externas **não** são definidos aqui [DEP IoT].

## 7. Preservar os dados mockados [REC]

1. O adapter mock é a única porta; `lib/mock.ts` permanece intacto e o adapter só devolve `status: "demo"`.
2. **Golden tests antes de qualquer refatoração:** fixtures de todas as constantes, as 27 combinações de `buildHistory`, `deviceSeries` dos 7 dispositivos, `freshnessOf`, a máquina de alertas e um snapshot do HTML renderizado de cada rota.
3. As fórmulas de `history.ts` são preservadas como estão e marcadas como demonstrativas ("derivado por fórmula"), sem "corrigi-las".
4. As inconsistências 24/26/128/7 ficam no adapter mock (decisão D4).
5. Os textos fixos só mudam numa etapa separada, com aprovação visual explícita.

## 8. Integração futura com ThingSpeak e outras fontes [REC / DEP]

- BFF no servidor, chaves sem `NEXT_PUBLIC_`, módulos `server-only` (RNF02).
- Route handlers não são cacheados por padrão (docs do Next 16): o cache de ~15 s precisa ser explícito e com uma só chamada em voo por canal. O texto de RNF11 trata do intervalo entre mensagens publicadas; aplicá-lo à leitura é decisão de projeto [DEP IoT/Cloud].
- Validação de schema na borda; falha vira "dado desatualizado" com o último valor, nunca quebra a interface.
- O canal não traz cadastro de dispositivo, geolocalização, regras de alerta, histórico longo nem persistência de ações [DEP Cloud/Data Science].
- Embrapa: **bloqueada**; entra só como adapter futuro, depois de credenciais e documentação oficial.

## 9. Painéis futuros [REC, futuro]

Cada função do repositório recebe um contexto com perfil e dispositivos **simulados**. O adapter mock os ignora; o escopo real precisa ser aplicado no servidor, nunca só na interface [DEP Segurança]. O assistente de IA, se aprovado, só lê o mesmo repositório e enxerga `status: "demo"` e `asOf`. Nada disso está aprovado.

## 10. Riscos e impactos

| Tema | Impacto |
|---|---|
| RNF04 (até 3 s) | Com dado real, cada página depende da latência do BFF e da fonte; mitigar com cache, buscas em paralelo e `loading.tsx`; sem medição não se afirma o requisito [DEP Cloud] |
| Estático × dinâmico | Hoje as rotas são estáticas; ler dado vivo as torna dinâmicas. Buscar alertas no layout raiz tornaria **todas** dinâmicas |
| `generateStaticParams` | A lista de IDs deixa de ser fixa com dado real |
| Hidratação | Valores dependentes de relógio divergem entre servidor e cliente se calculados no render |
| Alertas com escrita | Persistir ações exige backend [DEP Cloud] |
| Duplicidade na migração | Dois caminhos (mock importado e adapter) aumentam o risco; a identidade é medida por golden test a cada etapa |

## 11. Etapas recomendadas

Cada etapa é pequena, só começa com a anterior verde, e o retorno é `git revert`.

| Etapa | Conteúdo | Aceite | Esforço |
|---|---|---|---|
| E0 | Congelar o estado atual: fixtures e snapshot do HTML | Estável em duas execuções | P |
| E1 | Contratos, envelope, erros, adapter mock e repositório, **sem consumidores** | Tipos limpos; adapter devolve os mesmos valores | M |
| E2 | Mover funções puras (`history`, `series`, `freshnessOf`) para `derive/` | 27/27 históricos e 7/7 séries idênticos | M |
| E3 | Dispositivos (lista e detalhe) via repositório; `generateStaticParams` pelo repositório | HTML idêntico, 404 inalterada | M |
| E4 | Monitoramento | HTML idêntico | P |
| E5 | Visão Geral (remover constantes de módulo) | HTML idêntico | M |
| E6 | Histórico (servidor entrega a série base; filtros no cliente) | 27 combinações idênticas | M |
| E7 | Alertas (`AlertsProvider` recebe alertas iniciais) | Badge e ações idênticos | M |
| E8 | Estados reais (`loading.tsx`, `error.tsx`, selos de desatualizado e offline) | Cada estado visível via envelope | M |
| E9 | Adapter ThingSpeak atrás de flag de servidor | **Só com decisões de IoT e Cloud** | G |

## 12. Arquivos existentes afetados

Total único de arquivos existentes tocados de E0 a E8: **17**. Por etapa: E2 (3: `lib/history.ts`, `series.ts`, `status.ts`), E3 (4: páginas e views de dispositivos), E4 (2), E5 (2), E6 (3), E7 (4: `layout.tsx`, `AlertsProvider`, `AlertActions`, `types.ts`), E8 (5 views que usam `useForcedState`, mais `loading.tsx` e `error.tsx` novos). E0, E1 e E9 não alteram arquivo existente (além de `package.json` se houver runner de testes; hoje já existe `node:test`).

## Alternativas descartadas

1. **React Query ou SWR direto nos componentes:** espalha fonte, cache e erro pelas 6 views, duplica o cache por cliente e adiciona dependência sem necessidade; as chaves precisariam de um BFF de qualquer forma.
2. **Manter o mock importado e trocar por uma flag de ambiente:** mantém os 9 pontos de acoplamento, arrisca expor a flag no cliente e não resolve carregamento, erro nem dado desatualizado.
3. **Buscar tudo no layout raiz:** torna todas as rotas dinâmicas e acopla a falha de uma fonte a todas as telas.
4. **Backend próprio agora:** depende de decisão de Cloud; o route handler do Next serve de BFF até lá.

## Perguntas abertas ao responsável

1. O BFF será route handlers do Next ou haverá backend próprio?
2. O intervalo de ~15 s de RNF11 vale para leitura ou só para publicação?
3. Qual a fonte do cadastro de dispositivos e da geolocalização?
4. Quem calcula o estado (ok/atenção/offline) e os alertas, e com quais limiares?
5. Como se define "safra" no Histórico?
6. Os textos fixos da Visão Geral podem mudar de forma controlada, depois da prova de identidade?
7. As ações sobre alertas terão persistência? Onde?

## Limites desta proposta

Não foi executado build nem teste. As afirmações sobre cache de route handlers vêm só da leitura dos docs do Next 16. O limite de leitura do ThingSpeak e o formato do canal dependem de IoT e Cloud. As APIs da Embrapa seguem como hipótese.
