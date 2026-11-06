"use client";

/**
 * Erro no próprio layout raiz. Substitui o layout inteiro, então não há CSS nem provedores:
 * a página é simples e usa estilos inline.
 */
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="pt-BR">
      <body style={{ margin: 0, minHeight: "100dvh", display: "grid", placeItems: "center", background: "#0e0d0c", color: "#f3efe9", fontFamily: "system-ui, sans-serif" }}>
        <div role="alert" style={{ maxWidth: 420, padding: 24, textAlign: "center" }}>
          <h1 style={{ fontSize: 20, margin: "0 0 8px" }}>Algo deu errado</h1>
          <p style={{ margin: "0 0 16px", color: "#c9c0b4" }}>Não foi possível carregar o Vale Sensing agora. Tente novamente em instantes.</p>
          <button type="button" onClick={reset} style={{ padding: "10px 16px", borderRadius: 8, border: "1px solid #8a8176", background: "transparent", color: "inherit", cursor: "pointer", font: "inherit" }}>Tentar novamente</button>
        </div>
      </body>
    </html>
  );
}
