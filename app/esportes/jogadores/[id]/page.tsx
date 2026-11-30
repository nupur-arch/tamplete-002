import type {Metadata} from "next";
import Link from "next/link";
import {notFound} from "next/navigation";
import AffiliateBanner from "@/components/AffiliateBanner";
import AdPlacement from "@/components/AdPlacement";
import {Footer} from "@/components/footer-rebuild";
import {
  fixtureStatusLabel,
  positionLabel,
} from "@/lib/api/football-labels";
import {absoluteUrl, breadcrumbJsonLd} from "@/lib/seo";
import {getPlayerDetail} from "@/services/football";

type PageProps = {params: Promise<{id: string}>};

export const revalidate = 300;

export async function generateMetadata({params}: PageProps): Promise<Metadata> {
  const {id} = await params;
  const {player} = await getPlayerDetail(id);
  if (!player?.player?.name) {
    return {
      title: `Jogador #${id}`,
      description: "Dados do jogador temporariamente indisponíveis.",
      robots: {index: false},
    };
  }
  return {
    title: `${player.player.name}: perfil e estatísticas`,
    description: `Perfil, clube e estatísticas de ${player.player.name}.`,
    alternates: {canonical: absoluteUrl(`/esportes/jogadores/${id}`)},
    openGraph: {
      title: `${player.player.name}: perfil e estatísticas`,
      description: `Acompanhe ${player.player.name} no Terra Livre.`,
      url: absoluteUrl(`/esportes/jogadores/${id}`),
      locale: "pt_BR",
    },
  };
}

export default async function PlayerDetailPage({params}: PageProps) {
  const {id} = await params;
  const {player: playerData, primary, allStats, recentFixtures} =
    await getPlayerDetail(id);
  if (!playerData) notFound();

  const {player} = playerData;
  const competitionStats = allStats.filter((s) => (s.games?.appearences ?? 0) > 0);

  return (
    <main className="esp-detail esportes-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbJsonLd([
              {name: "Início", path: "/"},
              {name: "Esportes", path: "/esportes"},
              {name: player.name, path: `/esportes/jogadores/${id}`},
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
          <b>{player.name}</b>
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
          <span className="esp-badge esp-player" style={{width: 140, height: 140}}>
            {player.photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={player.photo} alt="" width={140} height={140}/>
            ) : (
              <b>{player.name.charAt(0)}</b>
            )}
          </span>
          <div>
            <h1>{player.name}</h1>
            {player.firstname && player.lastname && (
              <p>
                {player.firstname} {player.lastname}
              </p>
            )}
            <div className="esp-entity-meta">
              {primary?.team && (
                <Link href={`/esportes/times/${primary.team.id}`}>
                  {primary.team.name}
                </Link>
              )}
              {primary?.games?.position && (
                <em>{positionLabel(primary.games.position)}</em>
              )}
              {player.nationality && <span>{player.nationality}</span>}
              {player.age && <span>{player.age} anos</span>}
              {player.height && <span>{player.height}</span>}
              {player.weight && <span>{player.weight}</span>}
            </div>
          </div>
        </header>

        <div className="esp-kpi">
          {[
            {
              label: "Jogos",
              value: primary?.games?.appearences ?? 0,
              sub: `${(primary?.games?.minutes ?? 0).toLocaleString("pt-BR")} min`,
            },
            {
              label: "Gols",
              value: primary?.goals?.total ?? 0,
              sub: `${primary?.goals?.assists ?? 0} assistências`,
            },
            {
              label: "Nota média",
              value: primary?.games?.rating
                ? parseFloat(primary.games.rating).toFixed(1)
                : "–",
              sub: primary?.league?.name || "",
            },
            {
              label: "Cartões",
              value: (primary?.cards?.yellow ?? 0) + (primary?.cards?.red ?? 0),
              sub: `${primary?.cards?.yellow ?? 0} amarelo · ${primary?.cards?.red ?? 0} vermelho`,
            },
          ].map((s) => (
            <div key={s.label}>
              <b>{s.value}</b>
              <span>{s.label}</span>
              {s.sub && <small>{s.sub}</small>}
            </div>
          ))}
        </div>

        {competitionStats.length > 0 && (
          <section>
            <h2>Por competição</h2>
            <div className="table-wrap" data-lenis-prevent>
              <table className="esp-table">
                <thead>
                  <tr>
                    <th>Competição</th>
                    <th>J</th>
                    <th>G</th>
                    <th>A</th>
                    <th>Min</th>
                    <th>Nota</th>
                    <th>CA</th>
                    <th>CV</th>
                  </tr>
                </thead>
                <tbody>
                  {competitionStats.map((s, i) => (
                    <tr key={`${s.league?.id ?? i}-${i}`}>
                      <td>{s.league?.name || "N/A"}</td>
                      <td>{s.games?.appearences ?? 0}</td>
                      <td>
                        <strong>{s.goals?.total ?? 0}</strong>
                      </td>
                      <td>{s.goals?.assists ?? 0}</td>
                      <td>{s.games?.minutes ?? 0}</td>
                      <td>
                        {s.games?.rating
                          ? parseFloat(s.games.rating).toFixed(1)
                          : "–"}
                      </td>
                      <td>{s.cards?.yellow ?? 0}</td>
                      <td>{s.cards?.red ?? 0}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {recentFixtures.length > 0 && (
          <section>
            <h2>Partidas recentes do clube</h2>
            <div className="esp-match-grid">
              {recentFixtures.map((match) => (
                <Link
                  key={match.fixture.id}
                  href={`/esportes/partidas/${match.fixture.id}`}
                  className="esp-match"
                >
                  <div className="esp-match-head">
                    <span>{fixtureStatusLabel(match.fixture.status.short)}</span>
                    {match.league.round && <small>{match.league.round}</small>}
                  </div>
                  <div className="esp-match-row">
                    <div>
                      <strong>{match.teams.home.name}</strong>
                    </div>
                    <em>{match.goals.home ?? "–"}</em>
                  </div>
                  <div className="esp-match-row">
                    <div>
                      <strong>{match.teams.away.name}</strong>
                    </div>
                    <em>{match.goals.away ?? "–"}</em>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {primary && (primary.games?.appearences ?? 0) > 0 && (
          <div className="esp-detail-split">
            <section className="esp-panel">
              <h2>Ataque</h2>
              <ul className="esp-stat-list">
                {[
                  {label: "Finalizações", value: primary.shots?.total ?? 0},
                  {label: "Chutes no gol", value: primary.shots?.on ?? 0},
                  {label: "Gols", value: primary.goals?.total ?? 0},
                  {label: "Assistências", value: primary.goals?.assists ?? 0},
                  {label: "Dribles tentados", value: primary.dribbles?.attempts ?? 0},
                  {label: "Dribles completos", value: primary.dribbles?.success ?? 0},
                ].map((s) => (
                  <li key={s.label}>
                    <span>{s.label}</span>
                    <b>{s.value}</b>
                  </li>
                ))}
              </ul>
            </section>
            <section className="esp-panel">
              <h2>Defesa e passes</h2>
              <ul className="esp-stat-list">
                {[
                  {label: "Passes totais", value: primary.passes?.total ?? 0},
                  {label: "Passes decisivos", value: primary.passes?.key ?? 0},
                  {
                    label: "Precisão de passes",
                    value: `${primary.passes?.accuracy ?? 0}%`,
                  },
                  {label: "Desarmes", value: primary.tackles?.total ?? 0},
                  {label: "Bloqueios", value: primary.tackles?.blocks ?? 0},
                  {
                    label: "Interceptações",
                    value: primary.tackles?.interceptions ?? 0,
                  },
                  {label: "Duelos ganhos", value: primary.duels?.won ?? 0},
                  {label: "Faltas sofridas", value: primary.fouls?.drawn ?? 0},
                  {
                    label: "Faltas cometidas",
                    value: primary.fouls?.committed ?? 0,
                  },
                ].map((s) => (
                  <li key={s.label}>
                    <span>{s.label}</span>
                    <b>{s.value}</b>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        )}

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
