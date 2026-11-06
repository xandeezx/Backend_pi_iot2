"use client";
import { useProfile } from "@/components/providers/ProfileProvider";
import { PROFILES, PROFILE_META } from "@/lib/profile";

/** Escolha do perfil DEMONSTRATIVO. Só muda navegação e conteúdo; não é login nem permissão. */
export function ProfileChoices({ label = "Perfil demonstrativo" }: { label?: string }) {
  const { preference, setProfile } = useProfile();
  return (
    <div className="vs-ct-choices" role="group" aria-label={label}>
      {PROFILES.map((p) => (
        <button key={p} type="button" className="vs-ct-choice" aria-pressed={preference === p} onClick={() => setProfile(p)}>
          <span className="vs-ct-choice__name">{PROFILE_META[p].label}{preference === p && <span className="vs-sr"> (perfil atual)</span>}</span>
          <span className="vs-ct-choice__desc">{PROFILE_META[p].description}</span>
        </button>
      ))}
    </div>
  );
}
