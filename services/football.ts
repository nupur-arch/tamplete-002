import "server-only";
import {
  DEFAULT_LEAGUE_ID,
  FOOTBALL_BASE,
  FOOTBALL_SEASON,
  resolveLeagueId,
} from "@/lib/api/football-config";
import type {
  ApiEnvelope,
  FootballFixture,
  FootballTeamInfo,
  MatchEvent,
  MatchLineup,
  MatchStatistic,
  PlayerStatistics,
  PlayerWithStats,
  SquadMember,
} from "@/lib/api/football-types";

export type FootballTeam = {
  id: number;
  name: string;
  logo?: string;
  code?: string;
};

export type StandingRow = {
  rank: number;
  team: FootballTeam;
  points: number;
  goalsDiff: number;
  form?: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
};

export type FixtureCard = {
  id: number;
  date: string;
  status: string;
  statusShort: string;
  elapsed?: number | null;
  venue?: string;
  round?: string;
  home: FootballTeam & {score: number | null};
  away: FootballTeam & {score: number | null};
};

export type ScorerRow = {
  id: number;
  name: string;
  photo?: string;
  team: FootballTeam;
  goals: number;
  assists: number;
  appearances: number;
};

export type SportsHubData = {
  leagueId: number;
  season: number;
  standings: StandingRow[];
  upcoming: FixtureCard[];
  results: FixtureCard[];
  live: FixtureCard[];
  teams: FootballTeam[];
  scorers: ScorerRow[];
};

async function footballEnvelope<T>(
  path: string,
  params: Record<string, string | number | undefined>,
  opts?: {revalidate?: number | false},
): Promise<ApiEnvelope<T> | null> {
  const url = new URL(
    path.startsWith("/") ? path.slice(1) : path,
    `${FOOTBALL_BASE}/`,
  );
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") url.searchParams.set(key, String(value));
  }

  const init: RequestInit =
    opts?.revalidate === false
      ? {cache: "no-store", signal: AbortSignal.timeout(20000)}
      : {
          next: {revalidate: opts?.revalidate ?? 120},
          signal: AbortSignal.timeout(20000),
        };

  try {
    const res = await fetch(url, {
      ...init,
      headers: {Accept: "application/json"},
    });
    if (!res.ok) return null;
    return (await res.json()) as ApiEnvelope<T>;
  } catch {
    return null;
  }
}

async function footballFetch<T>(
  path: string,
  params: Record<string, string | number | undefined>,
  opts?: {revalidate?: number | false},
): Promise<T | null> {
  const json = await footballEnvelope<T>(path, params, opts);
  return (json?.response as T) ?? null;
}

function mapFixture(raw: any): FixtureCard | null {
  const id = raw?.fixture?.id ?? raw?.fixtureId;
  if (!id) return null;
  const statusShort = raw?.fixture?.status?.short ?? "NS";
  return {
    id: Number(id),
    date: raw?.fixture?.date ?? raw?.date ?? new Date().toISOString(),
    status: raw?.fixture?.status?.long ?? statusShort,
    statusShort,
    elapsed: raw?.fixture?.status?.elapsed ?? null,
    venue: raw?.fixture?.venue?.name,
    round: raw?.league?.round,
    home: {
      id: Number(raw?.teams?.home?.id),
      name: raw?.teams?.home?.name ?? "Casa",
      logo: raw?.teams?.home?.logo,
      score: raw?.goals?.home ?? null,
    },
    away: {
      id: Number(raw?.teams?.away?.id),
      name: raw?.teams?.away?.name ?? "Fora",
      logo: raw?.teams?.away?.logo,
      score: raw?.goals?.away ?? null,
    },
  };
}

function mapStanding(raw: any): StandingRow | null {
  if (!raw?.team?.id) return null;
  return {
    rank: Number(raw.rank ?? 0),
    team: {
      id: Number(raw.team.id),
      name: raw.team.name,
      logo: raw.team.logo,
    },
    points: Number(raw.points ?? 0),
    goalsDiff: Number(raw.goalsDiff ?? 0),
    form: raw.form,
    played: Number(raw.all?.played ?? 0),
    won: Number(raw.all?.win ?? 0),
    drawn: Number(raw.all?.draw ?? 0),
    lost: Number(raw.all?.lose ?? 0),
  };
}

export async function getSportsHub(leagueParam?: string): Promise<SportsHubData> {
  const leagueId = resolveLeagueId(leagueParam);
  const season = FOOTBALL_SEASON;

  const [standingsRes, upcomingRes, resultsRes, liveRes, teamsRes, scorersRes] =
    await Promise.allSettled([
      footballFetch<any[]>("standings", {league: leagueId, season}),
      footballFetch<any[]>("fixtures", {league: leagueId, season, next: 8}, {revalidate: false}),
      footballFetch<any[]>("fixtures", {league: leagueId, season, last: 8}),
      footballFetch<any[]>("live", {league: leagueId}, {revalidate: false}),
      footballFetch<any[]>("teams", {league: leagueId, season}),
      footballFetch<any[]>("topscorers", {league: leagueId, season}),
    ]);

  const standingsRaw =
    standingsRes.status === "fulfilled" ? standingsRes.value : null;
  const standingsList =
    standingsRaw?.[0]?.league?.standings?.[0] ??
    standingsRaw?.[0]?.league?.standings ??
    [];

  const upcoming =
    upcomingRes.status === "fulfilled"
      ? (upcomingRes.value ?? []).map(mapFixture).filter(Boolean) as FixtureCard[]
      : [];
  const results =
    resultsRes.status === "fulfilled"
      ? (resultsRes.value ?? []).map(mapFixture).filter(Boolean) as FixtureCard[]
      : [];
  const live =
    liveRes.status === "fulfilled"
      ? (liveRes.value ?? [])
          .map(mapFixture)
          .filter((f): f is FixtureCard => Boolean(f) && ["1H","2H","HT","ET","BT","P","LIVE"].includes(f!.statusShort))
      : [];
  const teams =
    teamsRes.status === "fulfilled"
      ? (teamsRes.value ?? [])
          .map((row: any) => row?.team)
          .filter((t: any) => t?.id)
          .map((t: any) => ({
            id: Number(t.id),
            name: t.name as string,
            logo: t.logo as string | undefined,
            code: t.code as string | undefined,
          }))
      : [];
  const scorers =
    scorersRes.status === "fulfilled"
      ? (scorersRes.value ?? [])
          .map((row: any): ScorerRow | null => {
            const player = row?.player;
            const stats = row?.statistics?.[0];
            if (!player?.id) return null;
            return {
              id: Number(player.id),
              name: player.name,
              photo: player.photo,
              team: {
                id: Number(stats?.team?.id ?? 0),
                name: stats?.team?.name ?? "",
                logo: stats?.team?.logo,
              },
              goals: Number(stats?.goals?.total ?? 0),
              assists: Number(stats?.goals?.assists ?? 0),
              appearances: Number(stats?.games?.appearences ?? stats?.games?.appearances ?? 0),
            };
          })
          .filter(Boolean) as ScorerRow[]
      : [];

  return {
    leagueId,
    season,
    standings: (Array.isArray(standingsList) ? standingsList : [])
      .map(mapStanding)
      .filter(Boolean) as StandingRow[],
    upcoming,
    results,
    live,
    teams,
    scorers,
  };
}

export async function getMatchDetail(fixtureId: string): Promise<{
  match: FootballFixture | null;
  events: MatchEvent[];
  lineups: MatchLineup[];
  stats: MatchStatistic[];
}> {
  const primary = await footballEnvelope<FootballFixture[]>(
    "fixtures",
    {id: fixtureId},
    {revalidate: 60},
  );
  const match = primary?.response?.[0] ?? null;
  let events = match?.events ?? [];
  let lineups = match?.lineups ?? [];
  let stats = match?.statistics ?? [];

  const [eventsRes, lineupsRes, statsRes] = await Promise.all([
    events.length
      ? Promise.resolve(null)
      : footballEnvelope<MatchEvent[]>("events", {fixture: fixtureId}, {revalidate: 60}),
    lineups.length
      ? Promise.resolve(null)
      : footballEnvelope<MatchLineup[]>("lineups", {fixture: fixtureId}, {revalidate: 120}),
    stats.length
      ? Promise.resolve(null)
      : footballEnvelope<MatchStatistic[]>("stats", {fixture: fixtureId}, {revalidate: 120}),
  ]);

  if (!events.length) events = eventsRes?.response ?? [];
  if (!lineups.length) lineups = lineupsRes?.response ?? [];
  if (!stats.length) stats = statsRes?.response ?? [];

  return {match, events, lineups, stats};
}

export async function getTeamDetail(teamId: string): Promise<{
  teamInfo: FootballTeamInfo | null;
  squad: SquadMember[];
  fixtures: FootballFixture[];
}> {
  const season = FOOTBALL_SEASON;
  const league = DEFAULT_LEAGUE_ID;
  const [teamRes, playersRes, fixturesRes] = await Promise.all([
    footballEnvelope<FootballTeamInfo[]>("teams", {team: teamId, season}, {revalidate: 600}),
    footballEnvelope<PlayerWithStats[]>("players", {team: teamId, season}, {revalidate: 600}),
    footballEnvelope<FootballFixture[]>(
      "fixtures",
      {team: teamId, season, league},
      {revalidate: 300},
    ),
  ]);

  const teamInfo = teamRes?.response?.[0] ?? null;
  const squad: SquadMember[] = (playersRes?.response ?? []).map((pw) => {
    const preferred =
      pw.statistics?.find((s) => s.league?.id === league) || pw.statistics?.[0];
    return {
      id: pw.player.id,
      name: pw.player.name,
      photo: pw.player.photo,
      age: pw.player.age,
      number: preferred?.games?.number ?? null,
      position: preferred?.games?.position || pw.player.position || "Unknown",
      nationality: pw.player.nationality,
      goals: preferred?.goals?.total ?? 0,
      appearances: preferred?.games?.appearences ?? 0,
      rating: preferred?.games?.rating ?? undefined,
    };
  });

  const fixtures = (fixturesRes?.response ?? []).slice(-10).reverse();
  return {teamInfo, squad, fixtures};
}

function pickBestStat(statistics: PlayerStatistics[]): PlayerStatistics | null {
  if (!statistics?.length) return null;
  const preferred = statistics.find((s) => s.league?.id === DEFAULT_LEAGUE_ID);
  if (preferred) return preferred;
  const withGames = statistics
    .filter((s) => (s.games?.appearences ?? 0) > 0)
    .sort((a, b) => (b.games?.appearences ?? 0) - (a.games?.appearences ?? 0));
  return withGames[0] ?? statistics[0];
}

export async function getPlayerDetail(playerId: string): Promise<{
  player: PlayerWithStats | null;
  primary: PlayerStatistics | null;
  allStats: PlayerStatistics[];
  recentFixtures: FootballFixture[];
}> {
  const season = FOOTBALL_SEASON;
  const league = DEFAULT_LEAGUE_ID;
  let player =
    (
      await footballEnvelope<PlayerWithStats[]>(
        "players-statistics",
        {player: playerId, season, league},
        {revalidate: 300},
      )
    )?.response?.[0] ?? null;

  if (!player) {
    const searched = await footballEnvelope<PlayerWithStats[]>(
      "players",
      {search: playerId, league, season},
      {revalidate: 300},
    );
    player =
      searched?.response?.find((p) => String(p.player.id) === playerId) ?? null;
  }

  const allStats = player?.statistics ?? [];
  const primary = pickBestStat(allStats);
  const teamId =
    allStats.find((s) => s.league?.id === league)?.team?.id ||
    allStats[0]?.team?.id;

  let recentFixtures: FootballFixture[] = [];
  if (teamId) {
    const fixturesRes = await footballEnvelope<FootballFixture[]>(
      "fixtures",
      {team: teamId, season, league},
      {revalidate: 300},
    );
    recentFixtures = (fixturesRes?.response ?? []).slice(-5).reverse();
  }

  return {player, primary, allStats, recentFixtures};
}
