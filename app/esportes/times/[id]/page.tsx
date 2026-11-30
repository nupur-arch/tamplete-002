import type {Metadata} from "next";
import Link from "next/link";
import {notFound} from "next/navigation";
import AffiliateBanner from "@/components/AffiliateBanner";
import AdPlacement from "@/components/AdPlacement";
import {LiveRefresh} from "@/components/live-refresh";
import {Footer} from "@/components/footer-rebuild";
import {
  fixtureStatusLabel,
  positionLabel,
} from "@/lib/api/football-labels";
import {absoluteUrl, breadcrumbJsonLd} from "@/lib/seo";
import {getTeamDetail} from "@/services/football";

type PageProps = {params: Promise<{id: string}>};

export const revalidate = 300;

export async function generateMetadata({params}: PageProps): Promise<Metadata> {
  const {id} = await params;
  const {teamInfo} = await getTeamDetail(id);
  const team = teamInfo?.team;
  if (!team) {
    return {
      title: `Time #${id}`,
      description: "Dados do time temporariamente indisponíveis.",
      robots: {index: false},
    };
  }
  return {
    title: `${team.name}: elenco e jogos`,
    description: `Perfil, estádio, elenco e partidas recentes de ${team.name}.`,
    alternates: {canonical: absoluteUrl(`/esportes/times/${id}`)},
    openGraph: {
      title: `${team.name}: elenco e jogos`,
      description: `Perfil e elenco de ${team.name} no Terra Livre.`,
      url: absoluteUrl(`/esportes/times/${id}`),
      locale: "pt_BR",
    },
  };
}

export default async function TeamDetailPage({params}: PageProps) {
  const {id} = await params;
  const {teamInfo, squad, fixtures} = await getTeamDetail(id);
  if (!teamInfo) notFound();

  const {team, venue} = teamInfo;
  const grouped: Record<string, typeof squad> = {};
  squad.forEach((p) => {
    const pos = positionLabel(p.position);
    (grouped[pos] ??= []).push(p);
  });
  const order = ["Goleiro", "Defensor", "Meio-campista", "Atacante"];

  return (
    <main className="esp-detail esportes-page">
      <LiveRefresh/>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbJsonLd([
              {name: "Início", path: "/"},
              {name: "Esportes", path: "/esportes"},
              {name: team.name, path: `/esportes/times/${id}`},
            ]),
          ),
        }}
      />

      <div className="esp-detail-wrap">
        <nav className="esp-crumbs" aria-label="Breadcrumb">
          <Link href="/">Início</Link>
          <span>/</span>
          <Link href="/esportes">Esportes</Link>
          <span>/</span>
          <b>{team.name}</b>
        </nav>

        <Link href="/esportes" className="esp-back">
          ← Voltar para Esportes
        </Link>

        <AdPlacement>
          <div className="affiliate-slot affiliate-slot--wide">
            <AffiliateBanner preset="strip"/>
          </div>
        </AdPlacement>

        <header className="esp-entity-head">
          <span className="esp-badge" style={{width: 112, height: 112}}>
            {team.logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={team.logo} alt="" width={112} height={112}/>
            ) : (
              <b>{team.name.slice(0, 2).toUpperCase()}</b>
            )}
          </span>
          <div>
            <h1>{team.name}</h1>
            <div className="esp-entity-meta">
              {team.country && <span>{team.country}</span>}
              {team.founded && <span>Fundado em {team.founded}</span>}
              {venue?.name && (
                <span>
                  {venue.name}
                  {venue.capacity
                    ? ` · ${venue.capacity.toLocaleString("pt-BR")} lugares`
                    : ""}
                </span>
              )}
            </div>
          </div>
        </header>

        <div className="esp-detail-cols">
          <section>
            <h2>Elenco ({squad.length} jogadores)</h2>
            {squad.length ? (
              <div className="esp-squad">
                {order
                  .filter((pos) => grouped[pos]?.length)
                  .map((pos) => (
                    <div key={pos}>
                      <h3>
                        {pos}s ({grouped[pos].length})
                      </h3>
                      <div className="esp-squad-grid">
                        {grouped[pos].map((p) => (
                          <Link
                            key={p.id}
                            href={`/esportes/jogadores/${p.id}`}
                            className="esp-squad-card"
                          >
                            <span className="esp-badge esp-player" style={{width: 44, height: 44}}>
                              {p.photo ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={p.photo} alt="" width={44} height={44}/>
                              ) : (
                                <b>{p.name.charAt(0)}</b>
                              )}
                            </span>
                            <span>
                              <strong>{p.name}</strong>
                              <small>
                                {[p.nationality, p.age ? `${p.age} anos` : null]
                                  .filter(Boolean)
                                  .join(" · ")}
                              </small>
                            </span>
                            <em>
                              {(p.appearances ?? 0) > 0 && (
                                <span>{p.appearances} j</span>
                              )}
                              {(p.goals ?? 0) > 0 && <span>{p.goals} g</span>}
                            </em>
                          </Link>
                        ))}
                      </div>
                    </div>
                  ))}
              </div>
            ) : (
              <p className="esp-empty">Elenco indisponível.</p>
            )}
          </section>

          <aside>
            <h2>Últimas partidas</h2>
            {fixtures.length ? (
              <div className="esp-mini-fixtures">
                {fixtures.map((m) => (
                  <Link
                    key={m.fixture.id}
                    href={`/esportes/partidas/${m.fixture.id}`}
                    className="esp-mini-fixture"
                  >
                    <div>
                      <span>{m.league.name}</span>
                      <span>{fixtureStatusLabel(m.fixture.status.short)}</span>
                    </div>
                    <div>
                      <b className={m.teams.home.id === Number(id) ? "is-self" : undefined}>
                        {m.teams.home.name}
                      </b>
                      <em>
                        {m.goals.home ?? "–"}–{m.goals.away ?? "–"}
                      </em>
                      <b className={m.teams.away.id === Number(id) ? "is-self" : undefined}>
                        {m.teams.away.name}
                      </b>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="esp-empty">Nenhuma partida recente.</p>
            )}
          </aside>
        </div>

        <AdPlacement>
          <div className="affiliate-slot affiliate-slot--wide">
            <AffiliateBanner preset="landscape"/>
          </div>
        </AdPlacement>
      </div>
      <Footer/>
    </main>
  );
}
