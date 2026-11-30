import "server-only";

export const FOOTBALL_BASE =
  process.env.NEXT_PUBLIC_API_FOOTBALL_BASE_URL?.replace(/\/$/, "") ??
  "https://api.labenditaec.com/api/football";

export const FOOTBALL_SEASON = Number(
  process.env.NEXT_PUBLIC_SEASON ?? process.env.NEXT_PUBLIC_FOOTBALL_SEASON ?? 2026,
);

export const BRAZIL_LEAGUES = [
  {id: 71, name: "Série A", short: "A"},
  {id: 72, name: "Série B", short: "B"},
  {id: 73, name: "Copa do Brasil", short: "Copa"},
] as const;

export const DEFAULT_LEAGUE_ID = Number(
  process.env.NEXT_PUBLIC_LEAGUE_ID ?? 71,
);

export function resolveLeagueId(raw?: string | number | null): number {
  const n = Number(raw);
  if (BRAZIL_LEAGUES.some((l) => l.id === n)) return n;
  return DEFAULT_LEAGUE_ID;
}
