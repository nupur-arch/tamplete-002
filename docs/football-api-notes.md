# Football API notes — esportenoritmo.com

Reference implementation: [gamescomcriterio.com](https://github.com/1Touch-dev/gamescomcriterio.com) (`/esportes`).  
Postman collection: **API-Football CMS Collection**.  
Base URL (default): `https://api.labenditaec.com/api/football`  
Suggested Brazil leagues: `71` Série A · `72` Série B · `73` Copa do Brasil. Season via env (e.g. `2026`).

Env (no secrets in repo): `NEXT_PUBLIC_API_FOOTBALL_BASE_URL`, `NEXT_PUBLIC_LEAGUE_ID`, `NEXT_PUBLIC_SEASON`.

## Sports hub `/esportes` (or `/sports`) — required fetches

| UI block | Postman request | Path | Key params |
|---------|-----------------|------|------------|
| League tabs | Leagues (optional) | `GET /leagues` | `season` |
| Classificação | Standings | `GET /standings` | `league`, `season` |
| Próximos jogos | Fixtures Upcoming | `GET /fixtures` | `league`, `season`, `next` |
| Resultados | Fixtures Past | `GET /fixtures` | `league`, `season`, `last` |
| Ao vivo | Live Matches | `GET /live` | `league` |
| Times | Teams | `GET /teams` | `league`, `season` |
| Artilharia | Top Scorers | `GET /topscorers` | `league`, `season` |

## Match detail `/esportes/partidas/[id]`

| UI block | Postman request | Path | Params |
|---------|-----------------|------|--------|
| Placar / meta | Match Details / Fixtures | `GET /fixtures` | `id` |
| Eventos | Match Events | `GET /events` | `fixture` |
| Escalações | Lineups | `GET /lineups` | `fixture` |
| Estatísticas | Fixture Stats | `GET /stats` | `fixture` |

## Team detail `/esportes/times/[id]`

| UI block | Request | Path | Params |
|---------|---------|------|--------|
| Time | Teams | `GET /teams` | `team`, `season` |
| Elenco | Players by Team / Squads | `GET /players` or `/players-squads` | `team`, `season` |
| Jogos | Fixtures | `GET /fixtures` | `team`, `season`, `league` |

## Player detail `/esportes/jogadores/[id]`

| UI block | Request | Path | Params |
|---------|---------|------|--------|
| Stats | Player Statistics | `GET /players-statistics` | `player`, `season`, `league` |
| Busca | Player Search | `GET /players` | `search`, `league`, `season` |
| Opcional | Top Assists, Head to Head | `/topassists`, `/headtohead` | league/season or `h2h` |

## Response shape (used fields)

- Standings: `response[0].league.standings[0][]` → team, points, played, win/draw/lose, goalsDiff  
- Fixtures: `response[]` → `fixture.id/date/status`, `teams.home|away`, `goals`, `league`  
- Live: same fixture shape; filter by `league.id`  
- Teams: `response[].team` (id, name, logo)  
- Top scorers: `response[].player`, `statistics[].goals`  

## Gotchas

- Use `Promise.allSettled` so one failing endpoint does not blank the page.  
- Live + upcoming need `cache: 'no-store'` (or short revalidate).  
- Postman samples may use Ecuador league ids (`234`, `242`); Brazil site should use `71/72/73`.  
- Host may be `api.labenditaec.com` or site-specific; keep base URL in env.  
- Current esportenoritmo `/sports` still uses local mock data and redirects to `/secoes/modalidades` — wire these endpoints when building the real sports hub.

## Mapping to this site

| gamescomcriterio | esportenoritmo (planned) |
|------------------|--------------------------|
| `/esportes` | `/sports` or `/esportes` |
| `/esportes/partidas/[id]` | `/sports/matches/[id]` |
| `/esportes/times/[id]` | `/sports/teams/[id]` |
| `/esportes/jogadores/[id]` | `/sports/players/[id]` |
