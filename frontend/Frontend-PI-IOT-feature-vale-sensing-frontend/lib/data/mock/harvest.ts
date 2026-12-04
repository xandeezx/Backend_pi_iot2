/* Condições de colheita DEMONSTRATIVAS. Nada aqui é previsão, cálculo agronômico nem recomendação:
   janelas, classificações e textos são VALORES DE DEMONSTRAÇÃO fornecidos como dado. Faixas ideais: a definir (Data Science/Embrapa). */
import { CULTURE_LABEL, CULTURES, type Culture, type DataContext, type Envelope } from "../contracts/common";
import type { CultureHarvest, HarvestFactor, HarvestOutlook, TimelineDay } from "../contracts/harvest";
import { respond } from "../scenario";
import { addDays, dayLabel, localDate } from "./clock";

const DEMO = "valor de demonstração, não calculado";
const DISCLAIMER = "Condições demonstrativas. Não é previsão nem recomendação de colheita; faixas e critérios ainda serão definidos com a equipe agronômica.";

interface Spec { startInDays: number; durationDays: number; factors: HarvestFactor[]; exportNotes: string[] }
const SPECS: Record<Culture, Spec> = {
  manga: {
    startInDays: 9, durationDays: 8,
    factors: [
      { id: "temperatura", label: "Temperatura", rating: "favoravel", text: `Temperatura classificada como favorável (${DEMO}).` },
      { id: "umidade", label: "Umidade do ar", rating: "atencao", text: `Umidade do ar em atenção (${DEMO}).` },
      { id: "luminosidade", label: "Luminosidade", rating: "favoravel", text: `Luminosidade classificada como favorável (${DEMO}).` },
      { id: "logistica", label: "Transporte", rating: "favoravel", text: `Transporte sem restrições no exemplo (${DEMO}).` },
    ],
    exportNotes: ["Nota demonstrativa: destino de exemplo \"Europa\" com embarque semanal fictício.", "Nota demonstrativa: embalagem e certificações não são tratadas nesta fase."],
  },
  uva: {
    startInDays: 15, durationDays: 6,
    factors: [
      { id: "temperatura", label: "Temperatura", rating: "atencao", text: `Temperatura em atenção (${DEMO}).` },
      { id: "umidade", label: "Umidade do ar", rating: "desfavoravel", text: `Umidade do ar classificada como desfavorável (${DEMO}).` },
      { id: "luminosidade", label: "Luminosidade", rating: "favoravel", text: `Luminosidade classificada como favorável (${DEMO}).` },
      { id: "logistica", label: "Transporte", rating: "atencao", text: `Transporte com possível atraso no exemplo (${DEMO}).` },
    ],
    exportNotes: ["Nota demonstrativa: destino de exemplo \"América do Norte\" com consolidação de carga fictícia.", "Nota demonstrativa: cadeia fria exige câmara com capacidade; valores simulados."],
  },
};
const TIMELINE_BACK = 3;
const TIMELINE_DAYS = 28;

export function harvestFor(culture: Culture, now: Date): CultureHarvest {
  const s = SPECS[culture];
  const start = addDays(now, s.startInDays);
  const end = addDays(now, s.startInDays + s.durationDays - 1);
  const timeline: TimelineDay[] = Array.from({ length: TIMELINE_DAYS }, (_, i) => {
    const off = i - TIMELINE_BACK;
    const inWindow = off >= s.startInDays && off <= s.startInDays + s.durationDays - 1;
    return { date: localDate(addDays(now, off)), label: dayLabel(addDays(now, off)), kind: off === 0 ? "hoje" : inWindow ? "janela" : "fora", inWindow };
  });
  return {
    culture, cultureLabel: CULTURE_LABEL[culture],
    window: { start: localDate(start), end: localDate(end), label: "Janela demonstrativa (exemplo, não é previsão)" },
    confidence: null, confidenceNote: "Nível de confiança ainda não definido.",
    factors: s.factors, timeline, exportNotes: s.exportNotes, disclaimer: DISCLAIMER,
  };
}

export function getHarvestOutlook(ctx: DataContext): Promise<Envelope<HarvestOutlook>> {
  return respond(ctx,
    () => ({ outlooks: CULTURES.filter((c) => !ctx.culture || c === ctx.culture).map((c) => harvestFor(c, ctx.now())) }),
    () => ({ outlooks: [] }));
}
