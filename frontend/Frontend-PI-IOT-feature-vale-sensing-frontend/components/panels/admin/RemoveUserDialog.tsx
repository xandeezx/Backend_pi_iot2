"use client";
import { useEffect, useId, useRef } from "react";
import { Button } from "@/components/ui/Button";
import { useFocusTrap } from "@/lib/useFocusTrap";

/**
 * Confirmação de remoção (DEMONSTRATIVA, só em memória). Diálogo modal: fundo escurecido, foco preso,
 * foco inicial em "Cancelar" (a ação segura), Esc em qualquer ponto cancela e clicar fora também cancela.
 * Quem abre devolve o foco ao fechar.
 */
export function RemoveUserDialog({ name, onCancel, onConfirm }: { name: string; onCancel: () => void; onConfirm: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const latestCancel = useRef(onCancel);
  const titleId = useId();
  const descId = useId();
  useFocusTrap(box, true);

  useEffect(() => { latestCancel.current = onCancel; });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { e.stopPropagation(); latestCancel.current(); } };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="vs-adm-modal" onMouseDown={(e) => { if (e.target === e.currentTarget) onCancel(); }}>
      <div ref={box} role="alertdialog" aria-modal="true" aria-labelledby={titleId} aria-describedby={descId} className="vs-adm-confirm">
        <p id={titleId} className="vs-adm-confirm__title">Remover {name} da lista?</p>
        <p id={descId}>{process.env.NEXT_PUBLIC_DATA_SOURCE === 'api' ? 'A conta será desativada no backend. O histórico será preservado.' : 'Isto vale só nesta sessão do navegador e nada é salvo.'}</p>
        <div className="vs-adm-actions">
          <Button variant="secondary" autoFocus onClick={onCancel}>Cancelar</Button>
          <Button variant="destructive" onClick={onConfirm}>Remover</Button>
        </div>
      </div>
    </div>
  );
}
