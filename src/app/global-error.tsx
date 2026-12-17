"use client";

import { useEffect } from "react";

const buttonStyle = {
  display: "inline-block",
  margin: "0 4px",
  padding: "10px 18px",
  borderRadius: 8,
  border: "1px solid #cbd5e1",
  font: "inherit",
  fontSize: 14,
  cursor: "pointer",
  textDecoration: "none",
} as const;

/**
 * Falha no layout raiz (ex.: API fora do ar ao carregar o portal). Substitui o documento
 * inteiro, sem o CSS nem o tema do site, por isso os estilos ficam aqui.
 */
export default function GlobalError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="pt-BR">
      <body style={{ margin: 0, minHeight: "100vh", display: "grid", placeItems: "center", background: "#f8fafc", color: "#0f172a", fontFamily: "system-ui, sans-serif" }}>
        <title>Página indisponível</title>
        <main role="alert" style={{ maxWidth: 460, padding: 24, textAlign: "center" }}>
          <h1 style={{ fontSize: 26, margin: "0 0 12px" }}>Não foi possível carregar esta página</h1>
          <p style={{ margin: "0 0 24px", color: "#475569", lineHeight: 1.5 }}>Tivemos um problema temporário. Tente novamente em alguns instantes.</p>
          <button type="button" onClick={() => retry()} style={{ ...buttonStyle, background: "#0f172a", color: "#fff" }}>
            Tentar novamente
          </button>
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/" style={{ ...buttonStyle, background: "#fff", color: "#0f172a" }}>
            Página inicial
          </a>
          {error.digest && <p style={{ marginTop: 24, fontSize: 12, color: "#64748b" }}>Código do erro: {error.digest}</p>}
        </main>
      </body>
    </html>
  );
}
