# Contratos de dados

**Estado: PROPOSTA a validar com Data Science e Cloud. Nada aqui está implementado.** Hoje todos os dados vêm de `lib/mock.ts` e `lib/types.ts` (Device, DeviceDetail, AlertRaw, Region) e são demonstrativos.

## Princípio: procedência obrigatória

Todo dado exibido deve carregar de onde veio, em que unidade, de que período, quando foi obtido e em que estado está. Sem isso, a interface não consegue distinguir dado real, demonstrativo, desatualizado ou indisponível.

```ts
export type DataStatus = "real" | "demo" | "stale" | "indisponivel";

export interface Provenance {
  source: "thingspeak" | "climapi" | "satveg" | "mercado-externo" | "mercado-simulado" | "modelo-ds" | "mock";
  sourceRef?: string;        // canal, endpoint ou versão do modelo
  unit: string;              // "°C", "%", "mm", "m/s", "NDVI", "BRL/kg"
  periodStart: string;       // ISO 8601
  periodEnd: string;
  fetchedAt: string;         // quando foi obtido
  status: DataStatus;
  quality?: { completeness: number; outliersRemoved?: number; method?: string }; // depende de Data Science
}
```

## Contratos propostos

| Contrato | Para quê | Quem fornece | Observação |
|---|---|---|---|
| `ClimateSeries` | Temperatura, umidade, chuva, radiação e vento por local | IoT/Cloud (sensores), Embrapa (ClimAPI, não verificada) | Série com mín/máx opcionais |
| `VegetationSeries` | NDVI/EVI por ponto | Embrapa (SATVeg, não verificada) | Resolução e utilidade em pomar a confirmar |
| `SeasonHistory` | Histórico por safra, clima e colheita | Cloud e Data Science | Definição de "safra" **a confirmar** |
| `MarketSeries` | Preço, demanda e câmbio por cultura e destino | Data Science | Fonte de mercado **a definir** (RF03) |
| `LogisticsLeg` | Tempo em trânsito e cadeia fria por rota | Data Science/Cloud | Sem fonte definida |
| `HarvestWindowForecast` | Janela de colheita/exportação com intervalo de confiança | Data Science | Nível de confiança e horizonte **a definir** |
| `OpportunityAlert` | Alerta de condição ideal (RF09) | Data Science | Critério precisa de fonte |

## Regras

1. **Faixas e limiares agronômicos (manga e uva) não são definidos aqui.** Só entram com fonte citada; até lá, são "A DEFINIR por Data Science/Embrapa".
2. Os tipos atuais `Device` e `DeviceDetail` não têm timestamp absoluto, só `lastSeenSec`; devem ganhar `Provenance` ao integrar dados reais.
3. A camada de dados devolve um envelope com `status` e `asOf`; a interface decide o selo (demonstração, desatualizado, indisponível) a partir dele.
4. Chaves de ThingSpeak, Embrapa e provedor de IA nunca entram nestes contratos nem no frontend.

## Integrações — situação

| Integração | Situação | Observação |
|---|---|---|
| ThingSpeak (RF01/RF02) | Não existe no frontend | Mapeamento de campos do canal depende de IoT |
| Embrapa ClimAPI | **Bloqueada** | Documentação oficial inacessível e sem credenciais; custo atual a confirmar |
| Embrapa SATVeg | **Bloqueada** | Idem; utilidade em pomar de manga/uva a validar em prova de conceito |
| Embrapa RespondeAgro | **Bloqueada** | Há conteúdo de manga/uva? Não verificado |
| Mercado (RF03) | Sem fonte | A definir com Data Science |
