import Link from "next/link";
import {BRAZIL_LEAGUES} from "@/lib/api/football-config";
import type {
  FixtureCard,
  FootballTeam,
  ScorerRow,
  StandingRow,
  SportsHubData,
} from "@/services/football";
import {Footer} from "@/components/footer-rebuild";
import AffiliateBanner from "@/components/AffiliateBanner";
import AdPlacement from "@/components/AdPlacement";

function formatMatchDate(iso: string) {
  try {
    return new Intl.DateTimeFormat("pt-BR", {
      weekday: "short",
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function TeamBadge({team, size = 36}: {team: FootballTeam; size?: number}) {
  return (
    <span className="esp-badge" style={{width: size, height: size}}>
      {team.logo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={team.logo} alt="" width={size} height={size} loading="lazy"/>
      ) : (
        <b>{team.name.slice(0, 2).toUpperCase()}</b>
      )}
    </span>
  );
}

function MatchTile({match, live}: {match: FixtureCard; live?: boolean}) {
  return (
    <Link
      href={`/esportes/partidas/${match.id}`}
      className={`esp-match${live ? " is-live" : ""}`}
    >
      <div className="esp-match-head">
        <span>{live ? `AO VIVO ${match.elapsed ? `${match.elapsed}'` : ""}` : formatMatchDate(match.date)}</span>
        {match.round && <small>{match.round}</small>}
      </div>
      <div className="esp-match-row">
        <div>
          <TeamBadge team={match.home}/>
          <strong>{match.home.name}</strong>
        </div>
        <em>{match.home.score ?? "–"}</em>
      </div>
      <div className="esp-match-row">
        <div>
          <TeamBadge team={match.away}/>
          <strong>{match.away.name}</strong>
        </div>
        <em>{match.away.score ?? "–"}</em>
      </div>
      {match.venue && <div className="esp-match-venue">{match.venue}</div>}
    </Link>
  );
}

function SectionTitle({n, title}: {n: string; title: string}) {
  return (
    <div className="sports-title">
      <span>{n}</span>
      <h2>{title}</h2>
    </div>
  );
}

export function EsportesHub({data}: {data: SportsHubData}) {
  const {
    leagueId,
    season,
    standings,
    upcoming,
    results,
    live,
    teams,
    scorers,
  } = data;
  const league = BRAZIL_LEAGUES.find((l) => l.id === leagueId);
  const n = (base: number) => String(live.length ? base + 1 : base).padStart(2, "0");

  return (
    <>
      <main className="sports esportes-page">
        <section className="sports-hero esportes-hero">
          <span className="eyebrow">Terra Livre / AO VIVO</span>
          <h1>
            BRASILEIRÃO
            <br/>
            <i>NO SEU RITMO.</i>
          </h1>
          <p className="section-intro">
            Classificação, jogos, times e artilharia da {league?.name ?? "liga"} · temporada {season}.
          </p>
          <div className="league-tabs" data-lenis-prevent>
            {BRAZIL_LEAGUES.map((l) => (
              <Link
                key={l.id}
                href={`/esportes?liga=${l.id}`}
                className={leagueId === l.id ? "active" : ""}
              >
                {l.name}
              </Link>
            ))}
          </div>
        </section>

        <section className="esp-stats" aria-label="Resumo da liga">
          <div><b>{standings.length || "—"}</b><span>Times</span></div>
          <div><b>{upcoming.length || "—"}</b><span>Próximos</span></div>
          <div><b>{results.length || "—"}</b><span>Resultados</span></div>
          <div><b>{live.length || "0"}</b><span>Ao vivo</span></div>
        </section>

        <AdPlacement>
          <div className="affiliate-slot affiliate-slot--wide">
            <AffiliateBanner preset="strip"/>
          </div>
        </AdPlacement>

        {live.length > 0 && (
          <section className="sports-section esp-live">
            <SectionTitle n="01" title="Ao vivo"/>
            <div className="esp-match-grid">
              {live.map((m) => (
                <MatchTile key={m.id} match={m} live/>
              ))}
            </div>
          </section>
        )}

        <section className="sports-section">
          <SectionTitle n={n(1)} title="Próximos jogos"/>
          {upcoming.length ? (
            <div className="esp-match-grid">
              {upcoming.map((m) => (
                <MatchTile key={m.id} match={m}/>
              ))}
            </div>
          ) : (
            <p className="section-intro">Nenhum jogo agendado no momento.</p>
          )}
        </section>

        <section className="sports-section">
          <SectionTitle n={n(2)} title="Resultados"/>
          {results.length ? (
            <div className="esp-match-grid">
              {results.map((m) => (
                <MatchTile key={m.id} match={m}/>
              ))}
            </div>
          ) : (
            <p className="section-intro">Sem resultados recentes.</p>
          )}
        </section>

        <AdPlacement>
          <div className="affiliate-slot affiliate-slot--wide">
            <AffiliateBanner preset="landscape"/>
          </div>
        </AdPlacement>

        <section className="sports-section">
          <SectionTitle n={n(3)} title="Classificação"/>
          {standings.length ? (
            <div className="table-wrap" data-lenis-prevent>
              <table className="esp-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Time</th>
                    <th>P</th>
                    <th>J</th>
                    <th>V</th>
                    <th>E</th>
                    <th>D</th>
                    <th>SG</th>
                    <th>Forma</th>
                  </tr>
                </thead>
                <tbody>
                  {standings.map((row: StandingRow) => (
                    <tr key={row.team.id}>
                      <td>{row.rank}</td>
                      <td>
                        <Link
                          href={`/esportes/times/${row.team.id}`}
                          className="esp-team-cell"
                        >
                          <TeamBadge team={row.team} size={28}/>
                          <b>{row.team.name}</b>
                        </Link>
                      </td>
                      <td><strong>{row.points}</strong></td>
                      <td>{row.played}</td>
                      <td>{row.won}</td>
                      <td>{row.drawn}</td>
                      <td>{row.lost}</td>
                      <td>{row.goalsDiff > 0 ? `+${row.goalsDiff}` : row.goalsDiff}</td>
                      <td>
                        <span className="esp-form" aria-label={row.form}>
                          {(row.form ?? "").split("").slice(-5).map((c, i) => (
                            <i key={i} data-r={c}>{c}</i>
                          ))}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="section-intro">Classificação indisponível.</p>
          )}
        </section>

        <section className="sports-section">
          <SectionTitle n={n(4)} title="Times"/>
          {teams.length ? (
            <div className="esp-teams">
              {teams.map((t, i) => (
                <Link key={t.id} href={`/esportes/times/${t.id}`} className="esp-team-card">
                  <span>{String(i + 1).padStart(2, "0")}</span>
                  <TeamBadge team={t} size={52}/>
                  <h3>{t.name}</h3>
                  {t.code && <small>{t.code}</small>}
                </Link>
              ))}
            </div>
          ) : (
            <p className="section-intro">Times indisponíveis.</p>
          )}
        </section>

        <section className="sports-section">
          <SectionTitle n={n(5)} title="Artilharia"/>
          {scorers.length ? (
            <div className="esp-scorers">
              {scorers.map((s: ScorerRow, i) => (
                <Link key={s.id} href={`/esportes/jogadores/${s.id}`}>
                  <b>{String(i + 1).padStart(2, "0")}</b>
                  <span className="esp-badge esp-player">
                    {s.photo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={s.photo} alt="" width={44} height={44} loading="lazy"/>
                    ) : (
                      <b>{s.name.slice(0, 1)}</b>
                    )}
                  </span>
                  <div>
                    <h3>{s.name}</h3>
                    <small>{s.team.name}</small>
                  </div>
                  <strong>{s.goals}</strong>
                  <em>{s.assists} assist.</em>
                </Link>
              ))}
            </div>
          ) : (
            <p className="section-intro">Artilharia indisponível.</p>
          )}
        </section>

        <Footer/>
      </main>
    </>
  );
}
