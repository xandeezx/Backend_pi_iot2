"use client";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useProfile } from "@/components/providers/ProfileProvider";
import { DemoTag } from "@/components/ui/DemoTag";
import { TextField } from "@/components/ui/TextField";
import { Logo } from "@/components/shell/icons";
import { ThemeToggle } from "@/components/shell/ThemeToggle";
import { PROFILES, PROFILE_META, type Profile } from "@/lib/profile";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Tela de entrada DEMONSTRATIVA. Não existe autenticação: nada é enviado, conferido ou protegido.
 * Serve para escolher o perfil de demonstração e entrar no painel correspondente.
 */
export function LoginScreen() {
  const router = useRouter();
  const { setProfile } = useProfile();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [profile, setChoice] = useState<Profile>("produtor");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  const live = process.env.NEXT_PUBLIC_DATA_SOURCE === 'api';
  const [pending, setPending] = useState(false);
  const [loginError, setLoginError] = useState('');
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const form = e.currentTarget as HTMLFormElement;
    const next: { email?: string; password?: string } = {};
    if (!email.trim()) next.email = "Informe o e-mail.";
    else if (!EMAIL_RE.test(email.trim())) next.email = "Informe um e-mail válido, como nome@exemplo.com.";
    if (!password) next.password = "Informe a senha.";
    setErrors(next);
    if (next.email || next.password) {
      // Leva o foco ao primeiro campo com erro, depois que o erro aparece na tela.
      requestAnimationFrame(() => form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }
    if (live) {
      setPending(true); setLoginError('');
      try {
        const r = await fetch('/api/session', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: email.trim(), senha: password }) });
        const data = await r.json();
        if (!r.ok) { setLoginError(data.error || 'Login indisponível.'); return; }
        const actual = data.profile as Profile;
        if (!PROFILES.includes(actual)) { setLoginError('Perfil inválido.'); return; }
        // Uma nova pagina reinicia providers e elimina dados da sessao anterior.
        setProfile(actual); setPassword(''); window.location.assign(PROFILE_META[actual].home);
      } catch { setLoginError('Não foi possível autenticar.'); }
      finally { setPending(false); }
      return;
    }
    setProfile(profile);
    router.push(PROFILE_META[profile].home);
  };

  return (
    <div className="vs-login">
      <div className="vs-login__top"><ThemeToggle /></div>
      <div className="vs-login__stage">
        <form className="vs-login__card" onSubmit={submit} noValidate aria-labelledby="login-title">
          <div className="vs-login__brand"><Logo size={28} /><span>Vale Sensing</span></div>
          <h1 id="login-title" className="vs-login__title">Entrar {!live && <DemoTag />}</h1>
          <p className="vs-login__lead">Acesse o painel do Vale Sensing.</p>

          <p className="vs-login__notice" role="note">
            {live ? 'Entre com sua conta cadastrada. Seu perfil é definido pelo servidor.' : 'Tela demonstrativa: não há autenticação real. Qualquer e-mail válido e qualquer senha funcionam, e nada é enviado a um servidor.'}
          </p>

          <TextField label="E-mail" name="email" type="email" autoComplete="username" value={email} onChange={setEmail} error={errors.email} placeholder="nome@exemplo.com" required />
          <div className="vs-login__pw">
            <TextField label="Senha" name="password" type={show ? "text" : "password"} autoComplete="current-password" value={password} onChange={setPassword} error={errors.password} required />
            <button type="button" className="vs-login__eye" aria-pressed={show} onClick={() => setShow((v) => !v)}>{show ? "Ocultar senha" : "Mostrar senha"}</button>
          </div>

          {!live && <fieldset className="vs-login__profiles">
            <legend>Entrar como (perfil demonstrativo)</legend>
            <div className="vs-ct-choices">
              {PROFILES.map((p) => (
                <button key={p} type="button" className="vs-ct-choice" aria-pressed={profile === p} onClick={() => setChoice(p)}>
                  <span className="vs-ct-choice__name">{PROFILE_META[p].label}{profile === p && <span className="vs-sr"> (selecionado)</span>}</span>
                  <span className="vs-ct-choice__desc">{PROFILE_META[p].description}</span>
                </button>
              ))}
            </div>
          </fieldset>}

          {loginError && <p role="alert">{loginError}</p>}
          <button disabled={pending} type="submit" className="vs-btn vs-btn--primary vs-login__submit">{pending ? 'Entrando…' : live ? 'Entrar' : 'Entrar na demonstração'}</button>
          <p className="vs-login__foot">{live ? 'Sessão protegida · permissões verificadas no servidor.' : 'Dados simulados · o perfil só muda o menu e o conteúdo exibido.'}</p>
        </form>
        <p className="vs-login__tagline">Inteligência de dados no Vale do São Francisco</p>
      </div>
    </div>
  );
}
