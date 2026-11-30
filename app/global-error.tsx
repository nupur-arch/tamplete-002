"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & {digest?: string};
  reset: () => void;
}) {
  return (
    <html lang="pt-BR">
      <body>
        <main style={{padding: "48px 20px", fontFamily: "sans-serif"}}>
          <p>Erro no servidor</p>
          <h1>Não foi possível carregar a página.</h1>
          <button type="button" onClick={reset}>Tentar novamente</button>
        </main>
      </body>
    </html>
  );
}
