"use client";

export default function Error({
  reset,
}: {
  error: Error & {digest?: string};
  reset: () => void;
}) {
  return (
    <main className="not-found">
      <span>500 / FALHA TEMPORÁRIA</span>
      <h1>ALGO SAIU<br/>DO RITMO.</h1>
      <p>Tente de novo em instantes. O conteúdo não foi removido.</p>
      <button type="button" onClick={reset}>Tentar novamente</button>
    </main>
  );
}
