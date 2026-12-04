"use client";
import { useProfile } from "@/components/providers/ProfileProvider";
import { SUGGESTIONS } from "@/lib/assistant/suggestions";
import { useAssistant } from "./AssistantProvider";

/** Sugestões contextuais do painel atual. São atalhos: preenchem o campo, não enviam e não geram resposta. */
export function Suggestions({ onPick }: { onPick: () => void }) {
  const { profile } = useProfile();
  const { setDraft } = useAssistant();
  return (
    <div className="vs-as__sugs" role="group" aria-label="Sugestões para este painel (atalhos para o campo de mensagem)">
      {SUGGESTIONS[profile].map((s) => (
        <button key={s} type="button" className="vs-as__sug" onClick={() => { setDraft(s); onPick(); }}>{s}</button>
      ))}
    </div>
  );
}
