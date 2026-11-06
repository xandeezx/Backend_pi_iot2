"use client";
import { useState } from "react";
import { useAlerts } from "@/components/providers/AlertsProvider";
import { Button } from "@/components/ui/Button";
import { Pill } from "@/components/ui/Pill";
import { isOpen } from "@/lib/alertMachine";
import type { ProducerAlert, ProducerAlertCategory } from "@/lib/data";
import { SeverityBadge } from "./SeverityBadge";

const TYPE_TEXT: Record<ProducerAlertCategory, string> = { clima: "Clima", sensor: "Equipamento", sistema: "Sistema" };
const WHY: Record<ProducerAlertCategory, string> = {
  clima: "Conteúdo a definir com a equipe agronômica.", sensor: "Sem essa medição, parte das informações da tela pode ficar desatualizada.", sistema: "É um registro do funcionamento do sistema.",
};
const WATCH: Record<ProducerAlertCategory, string> = {
  clima: "Conteúdo a definir. Você pode conferir a leitura na tela Clima.", sensor: "Avise quem cuida do equipamento se o aviso continuar.", sistema: "Ver se o aviso se repete.",
};

/** Lista de avisos: um item aberto por vez. "Marcar como visto" só em memória (usa o estado compartilhado de alertas). */
export function AlertList({ alerts, emptyText }: { alerts: ProducerAlert[]; emptyText: string }) {
  const { alerts: live, act, error } = useAlerts();
  const [openId, setOpenId] = useState<string | null>(null);
  if (alerts.length === 0) return <p className="vs-pd-help" role="status">{emptyText}</p>;
  return (
    <><p role="alert">{error}</p><ul className="vs-pd-list">
      {alerts.map((a) => {
        const status = live.find((x) => x.id === a.id)?.status ?? a.status;
        const expanded = openId === a.id;
        const seen = status !== "pendente";
        return (
          <li key={a.id} id={`aviso-${a.id}`} className="vs-pd-alert" data-open={expanded || undefined}>
            <button type="button" className="vs-pd-alert__head" aria-expanded={expanded} aria-controls={`aviso-corpo-${a.id}`} onClick={() => setOpenId(expanded ? null : a.id)}>
              <span className="vs-pd-alert__title">{a.plainTitle}</span>
              <span className="vs-pd-muted">{TYPE_TEXT[a.category]} · {a.propertyName} · {a.timeText}</span>
              <SeverityBadge severity={a.severity} />
            </button>
            {expanded && (
              <div className="vs-pd-alert__body" id={`aviso-corpo-${a.id}`}>
                <dl className="vs-pd-3">
                  <div><dt>O que aconteceu</dt><dd>{a.plainMeaning} Local: {a.place}.</dd></div>
                  <div><dt>Por que importa</dt><dd>{WHY[a.category]}</dd></div>
                  <div><dt>O que observar</dt><dd>{WATCH[a.category]}</dd></div>
                </dl>
                <div className="vs-pd-alert__actions">
                  {isOpen(status)
                    ? (seen ? <Pill tone="var(--vs-ok)"><span aria-hidden="true">✓</span> Visto</Pill> : <Button variant="secondary" onClick={() => act(a.id, "reconhecer")}>Marcar como visto</Button>)
                    : <Pill tone="var(--vs-text-3)">Encerrado</Pill>}
                </div>
              </div>
            )}
          </li>
        );
      })}
    </ul></>
  );
}
