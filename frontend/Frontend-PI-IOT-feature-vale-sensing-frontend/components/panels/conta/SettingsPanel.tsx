"use client";
import Link from "next/link";
import { useState } from "react";
import { useProfile } from "@/components/providers/ProfileProvider";
import { useTheme, type Theme } from "@/components/providers/ThemeProvider";
import { Button } from "@/components/ui/Button";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { PROFILE_META } from "@/lib/profile";
import { ProfileChoices } from "./ProfileChoices";

const THEMES: { value: Theme; label: string }[] = [{ value: "dark", label: "Escuro" }, { value: "light", label: "Claro" }];

/** Preferências DEMONSTRATIVAS, guardadas só neste navegador (localStorage). Não há conta nem servidor. */
export function SettingsPanel() {
  const live = process.env.NEXT_PUBLIC_DATA_SOURCE === 'api';
  const { theme, toggle } = useTheme();
  const { preference, setProfile } = useProfile();
  const [message, setMessage] = useState("");

  const pickTheme = (t: Theme) => { if (t !== theme) toggle(); };
  const restore = () => {
    if (theme !== "dark") toggle();
    if (!live) setProfile("produtor");
    setMessage(live ? 'Aparência restaurada: tema escuro. O perfil da conta não foi alterado.' : 'Preferências restauradas: tema escuro e perfil Produtor.');
  };

  return (
    <div className="vs-page">
      <div className="vs-ct">
        <section aria-labelledby="ct-tema">
          <SectionHeader id="ct-tema" title="Aparência" subtitle="Vale neste navegador e é lembrado quando você volta." />
          <div className="vs-ct-choices" role="group" aria-label="Tema">
            {THEMES.map((t) => (
              <button key={t.value} type="button" className="vs-ct-choice" aria-pressed={theme === t.value} onClick={() => pickTheme(t.value)}>
                <span className="vs-ct-choice__name">{t.label}{theme === t.value && <span className="vs-sr"> (tema atual)</span>}</span>
              </button>
            ))}
          </div>
        </section>

        <section aria-labelledby="ct-perfil">
          <SectionHeader id="ct-perfil" title={live ? 'Perfil da conta' : 'Perfil demonstrativo'} subtitle={live ? 'O papel da conta é definido no servidor. Preferências de aparência não alteram permissões.' : 'Define o menu e o conteúdo mostrados. Não é login nem permissão.'} demo={!live} />
          {!live && <ProfileChoices />}
          <p className="vs-ct-help"><Link href={live ? '/perfil' : PROFILE_META[preference].home} className="vs-link-md">{live ? 'Consultar minha conta →' : `Abrir o painel ${PROFILE_META[preference].label} →`}</Link></p>
        </section>

        <section aria-labelledby="ct-local">
          <SectionHeader id="ct-local" title="Preferências deste navegador" subtitle={live ? 'Restaura somente a aparência local. A conta no servidor é preservada.' : 'Volta o tema e o perfil ao padrão. Nenhum dado de servidor é alterado.'} />
          <Button variant="secondary" onClick={restore}>Restaurar preferências</Button>
          <p className="vs-ct-help" role="status" aria-live="polite">{message}</p>
        </section>

        <section aria-labelledby="ct-sobre">
          <SectionHeader id="ct-sobre" title="Sobre esta versão" subtitle="O que existe e o que ainda não existe." />
          <dl className="vs-ct-dl">
            <div><dt>Versão</dt><dd>{live ? 'Ambiente local para apresentação acadêmica' : 'Demonstração do frontend'}</dd></div>
            <div><dt>Dados</dt><dd>{live ? 'Persistidos no MongoDB; simulações identificadas na origem' : 'Simulados; não representam uma operação real'}</dd></div>
            <div><dt>Conta e login</dt><dd>{live ? 'Login, sessão e permissões implementados no servidor' : 'Não existem nesta versão'}</dd></div>
            <div><dt>Servidor</dt><dd>{live ? 'API Express e MongoDB' : 'Nenhum; é somente interface'}</dd></div>
            <div><dt>Assistente de IA</dt><dd>{live ? 'Conector Gemini disponível; depende de credencial no servidor' : 'Ainda não integrado'}</dd></div>
          </dl>
        </section>
      </div>
    </div>
  );
}
