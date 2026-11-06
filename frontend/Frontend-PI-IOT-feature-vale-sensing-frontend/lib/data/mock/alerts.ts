import { isOpen } from "@/lib/alertMachine";
import type { DataContext, Envelope } from "../contracts/common";
import type { NotificationEntry, ProducerAlert, ProducerAlertCategory, ProducerAlerts } from "../contracts/alerts";
import { respond } from "../scenario";
import { parseMockTime } from "./clock";
import { ALERTS_RAW, propertyOfDevice } from "./fixtures";

/* Categoria e linguagem simples por alerta: mapeamento DEMONSTRATIVO (editorial), não regra de negócio. */
const PLAIN: Record<string, { category: ProducerAlertCategory; title: string; meaning: string }> = {
  "AL-01": { category: "clima", title: "Está mais quente do que o limite de referência", meaning: "A temperatura passou do limite de referência usado na demonstração." },
  "AL-02": { category: "clima", title: "O ar está mais seco do que o esperado", meaning: "A umidade do ar ficou abaixo da faixa usada como referência na demonstração." },
  "AL-03": { category: "sensor", title: "Um ponto de medição parou de enviar dados", meaning: "O ponto de medição ficou sem comunicação; as leituras dele não estão chegando." },
  "AL-04": { category: "sensor", title: "Um ponto de medição voltou a enviar dados", meaning: "A comunicação com o ponto de medição foi restabelecida." },
  "AL-05": { category: "clima", title: "Há mais luz do que o padrão esperado", meaning: "A luminosidade ficou acima do padrão de referência da demonstração." },
  "AL-06": { category: "sistema", title: "Ajuste automático do ponto de medição concluído", meaning: "O sistema ajustou o ponto de medição sozinho; não exige ação." },
  "AL-07": { category: "clima", title: "A luz ficou fora do padrão no dia anterior", meaning: "Registro do dia anterior, já resolvido." },
};
const FALLBACK = { category: "sistema" as const, title: "Aviso do sistema", meaning: "Aviso sem descrição simplificada." };

export function getProducerAlerts(ctx: DataContext): Promise<Envelope<ProducerAlerts>> {
  const build = (): ProducerAlerts => {
    const now = ctx.now();
    const alerts: ProducerAlert[] = ALERTS_RAW.flatMap((a) => {
      const prop = propertyOfDevice(a.device);
      if (ctx.culture && prop.culture !== ctx.culture) return [];
      const p = PLAIN[a.id] ?? FALLBACK;
      return [{
        id: a.id, category: p.category, severity: a.severity, status: a.status, technicalTitle: a.title,
        plainTitle: p.title, plainMeaning: p.meaning, deviceId: a.device, place: a.place,
        propertyId: prop.id, propertyName: prop.name, culture: prop.culture, timeText: a.time,
        occurredAt: parseMockTime(a.time, now).toISOString(),
      }];
    });
    const byCategory: Record<ProducerAlertCategory, number> = { clima: 0, sensor: 0, sistema: 0 };
    for (const a of alerts) byCategory[a.category]++;
    const notifications: NotificationEntry[] = [...alerts]
      .sort((x, y) => y.occurredAt.localeCompare(x.occurredAt))
      .map((a) => ({ id: `NT-${a.id}`, alertId: a.id, at: a.occurredAt, text: a.plainTitle, channel: "painel (simulado)" }));
    return {
      culture: ctx.culture ?? null, alerts,
      counts: { total: alerts.length, open: alerts.filter((a) => isOpen(a.status)).length, byCategory }, notifications,
    };
  };
  return respond(ctx, build, () => ({
    culture: ctx.culture ?? null, alerts: [], counts: { total: 0, open: 0, byCategory: { clima: 0, sensor: 0, sistema: 0 } }, notifications: [],
  }));
}
