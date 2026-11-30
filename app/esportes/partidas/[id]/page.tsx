import type {Metadata} from "next";
import Link from "next/link";
import {notFound} from "next/navigation";
import AffiliateBanner from "@/components/AffiliateBanner";
import AdPlacement from "@/components/AdPlacement";
import {LiveRefresh} from "@/components/live-refresh";
import {Footer} from "@/components/footer-rebuild";
import {
  eventIcon,
  fixtureStatusLabel,
  formatMatchDate,
  LIVE_STATUSES,
  translateStatType,
} from "@/lib/api/football-labels";
import {absoluteUrl, breadcrumbJsonLd} from "@/lib/seo";
import {getMatchDetail} from "@/services/football";

type PageProps = {params: Promise<{id: string}>};

export const revalidate = 60;

export async function generateMetadata({params}: PageProps): Promise<Metadata> {
  const {id} = await params;
  const {match} = await getMatchDetail(id);
  if (!match) {
    return {
      title: `Partida #${id}`,
      description: "Dados da partida temporariamente indisponíveis.",
      robots: {index: false},
    };
  }
  const title = `${match.teams.home.name} vs ${match.teams.away.name}`;
  return {
    title,
    description: `Placar, eventos, estatísticas e escalações de ${match.teams.home.name} x ${match.teams.away.name}.`,
    alternates: {canonical: absoluteUrl(`/esportes/partidas/${id}`)},
    openGraph: {
      title,
      description: `Acompanhe ${match.teams.home.name} x ${match.teams.away.name} no Terra Livre.`,
      url: absoluteUrl(`/esportes/partidas/${id}`),
      locale: "pt_BR",
    },
  };
}

export default async function MatchDetailPage({params}: PageProps) {
  const {id} = await params;
  const {match, events, lineups, stats} = await getMatchDetail(id);
  if (!match) notFound();

  const {teams, goals, fixture, league, score} = match;
  const short = (fixture.status.short || "NS").toUpperCase();
  const live = LIVE_STATUSES.has(short);

  return (
    <main className="esp-detail esportes-page">
      <LiveRefresh intervalMs={live ? 30_000 : 60_000}/>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            breadcrumbJsonLd([
              {name: "Início", path: "/"},
              {name: "Esportes", path: "/esportes"},
              {
                name: `${teams.home.name} x ${teams.away.name}`,
                path: `/esportes/partidas/${id}`,
              },
            ]),
            {
              "@context": "https://schema.org",
              "@type": "SportsEvent",
              name: `${teams.home.name} x ${teams.away.name}`,
              startDate: fixture.date,
              sport: "Soccer",
              homeTeam: {"@type": "SportsTeam", name: teams.home.name},
              awayTeam: {"@type": "SportsTeam", name: teams.away.name},
            },
          ]),
        }}
      />

      <div className="esp-detail-wrap">
        <nav className="esp-crumbs" aria-label="Breadcrumb">
          <Link href="/">Início</Link>
          <span>/</span>
          <Link href="/esportes">Esportes</Link>
          <span>/</span>
          <b>
            {teams.home.name} x {teams.away.name}
          </b>
        </nav>

        <Link href="/esportes" className="esp-back">
          ← Voltar para Esportes
        </Link>

        <AdPlacement>
          <div className="affiliate-slot affiliate-slot--wide">
            <AffiliateBanner preset="strip"/>
          </div>
        </AdPlacement>

        <header className={`esp-scoreboard${live ? " is-live" : ""}`}>
          <div className="esp-scoreboard-meta">
            <span>
              {league.name}
              {league.round ? ` · ${league.round}` : ""}
            </span>
            <span>{formatMatchDate(fixture.date)}</span>
            {fixture.venue?.name && (
              <span>
                {fixture.venue.name}
                {fixture.venue.city ? ` · ${fixture.venue.city}` : ""}
              </span>
            )}
          </div>

          <div className="esp-scoreboard-grid">
            <Link href={`/esportes/times/${teams.home.id}`} className="esp-scoreboard-team">
              <span className="esp-badge" style={{width: 72, height: 72}}>
                {teams.home.logo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={teams.home.logo} alt="" width={72} height={72}/>
                ) : (
                  <b>{teams.home.name.slice(0, 2).toUpperCase()}</b>
                )}
              </span>
              <strong>{teams.home.name}</strong>
            </Link>

            <div className="esp-scoreboard-center">
              <p>
                {goals.home ?? "–"} <i>:</i> {goals.away ?? "–"}
              </p>
              <em className={live ? "is-live" : undefined}>
                {fixtureStatusLabel(short)}
                {fixture.status.elapsed != null ? ` · ${fixture.status.elapsed}'` : ""}
              </em>
              {score?.halftime?.home != null && (
                <small>
                  Intervalo {score.halftime.home}–{score.halftime.away}
                </small>
              )}
            </div>

            <Link href={`/esportes/times/${teams.away.id}`} className="esp-scoreboard-team">
              <span className="esp-badge" style={{width: 72, height: 72}}>
                {teams.away.logo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={teams.away.logo} alt="" width={72} height={72}/>
                ) : (
                  <b>{teams.away.name.slice(0, 2).toUpperCase()}</b>
                )}
              </span>
              <strong>{teams.away.name}</strong>
            </Link>
          </div>

          {fixture.referee && (
            <p className="esp-scoreboard-ref">Árbitro: {fixture.referee}</p>
          )}
        </header>

        <div className="esp-detail-split">
          <section>
            <h2>Eventos</h2>
            {events.length ? (
              <div className="esp-panel esp-events">
                {events.map((ev, i) => {
                  const homeSide = ev.team.id === teams.home.id;
                  return (
                    <div
                      key={`${ev.time.elapsed}-${i}`}
                      className={`esp-event${homeSide ? "" : " is-away"}`}
                    >
                      <span className="esp-event-tag">
                        {eventIcon(ev.type, ev.detail)}
                      </span>
                      <div>
                        <p>
                          {ev.player.id ? (
                            <Link href={`/esportes/jogadores/${ev.player.id}`}>
                              {ev.player.name}
                            </Link>
                          ) : (
                            ev.player.name
                          )}
                        </p>
                        {ev.assist?.name && (
                          <small>
                            Assistência:{" "}
                            {ev.assist.id ? (
                              <Link href={`/esportes/jogadores/${ev.assist.id}`}>
                                {ev.assist.name}
                              </Link>
                            ) : (
                              ev.assist.name
                            )}
                          </small>
                        )}
                        <small>{ev.detail}</small>
                      </div>
                      <em>
                        {ev.time.elapsed}&apos;
                        {ev.time.extra ? `+${ev.time.extra}` : ""}
                      </em>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="esp-empty">Nenhum evento registrado.</p>
            )}
          </section>

          <section>
            <h2>Estatísticas</h2>
            {stats.length === 2 ? (
              <div className="esp-panel esp-stats-bars">
                {stats[0].statistics.map((s, i) => {
                  const val1 = Number(String(s.value ?? 0).replace("%", "")) || 0;
                  const val2 =
                    Number(String(stats[1].statistics[i]?.value ?? 0).replace("%", "")) ||
                    0;
                  const total = val1 + val2 || 1;
                  return (
                    <div key={`${s.type}-${i}`}>
                      <div className="esp-stat-labels">
                        <span>{s.value ?? 0}</span>
                        <span>{translateStatType(s.type)}</span>
                        <span>{stats[1].statistics[i]?.value ?? 0}</span>
                      </div>
                      <div className="esp-stat-track">
                        <i style={{width: `${(val1 / total) * 100}%`}}/>
                        <b style={{width: `${(val2 / total) * 100}%`}}/>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="esp-empty">Estatísticas indisponíveis.</p>
            )}
          </section>
        </div>

        {lineups.length > 0 && (
          <section className="esp-lineups">
            <h2>Escalações</h2>
            <div className="esp-lineup-grid">
              {lineups.map((lineup) => (
                <div key={lineup.team.id} className="esp-panel">
                  <div className="esp-lineup-head">
                    <span className="esp-badge" style={{width: 28, height: 28}}>
                      {lineup.team.logo ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={lineup.team.logo} alt="" width={28} height={28}/>
                      ) : null}
                    </span>
                    <div>
                      <Link href={`/esportes/times/${lineup.team.id}`}>
                        {lineup.team.name}
                      </Link>
                      {lineup.formation && <small>({lineup.formation})</small>}
                    </div>
                  </div>
                  {lineup.coach?.name && (
                    <p className="esp-coach">Técnico: {lineup.coach.name}</p>
                  )}
                  <p className="esp-lineup-label">Titulares</p>
                  <ul>
                    {lineup.startXI?.map((p) => (
                      <li key={p.player.id}>
                        <Link href={`/esportes/jogadores/${p.player.id}`}>
                          <span>{p.player.number ?? "–"}</span>
                          <b>{p.player.name}</b>
                          {p.player.pos && <em>({p.player.pos})</em>}
                        </Link>
                      </li>
                    ))}
                  </ul>
                  {!!lineup.substitutes?.length && (
                    <>
                      <p className="esp-lineup-label is-bench">Reservas</p>
                      <ul>
                        {lineup.substitutes.map((p) => (
                          <li key={p.player.id}>
                            <Link href={`/esportes/jogadores/${p.player.id}`}>
                              <span>{p.player.number ?? "–"}</span>
                              <b>{p.player.name}</b>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                </div>
              ))}
            </div>
          </section>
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
