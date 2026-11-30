export default function Loading() {
  return (
    <main className="article" aria-busy="true">
      <div className="breadcrumbs" style={{minHeight: 24}}/>
      <header className="article-head">
        <span className="eyebrow">…</span>
        <h1 style={{maxWidth: "14ch", background: "var(--rule)", color: "transparent", borderRadius: 8}}>
          Carregando
        </h1>
        <p style={{maxWidth: "40ch", minHeight: 48, background: "var(--rule)", borderRadius: 8}}/>
      </header>
      <div className="safe-image" style={{aspectRatio: "16/9", minHeight: 240}}/>
    </main>
  );
}
