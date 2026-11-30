/** Raw API-Football CMS shapes used by detail pages */

export type ApiEnvelope<T> = {
  response?: T;
  results?: number;
  errors?: Record<string, string> | string[];
};

export type FootballClub = {
  id: number;
  name: string;
  logo?: string | null;
  code?: string;
  country?: string;
  founded?: number;
};

export type FootballVenue = {
  id?: number;
  name?: string;
  city?: string;
  capacity?: number;
  address?: string;
};

export type FootballTeamInfo = {
  team: FootballClub;
  venue?: FootballVenue;
};

export type MatchEvent = {
  time: {elapsed: number; extra?: number | null};
  team: {id: number; name: string; logo?: string | null};
  player: {id: number | null; name: string};
  assist: {id: number | null; name: string | null};
  type: string;
  detail: string;
};

export type MatchLineup = {
  team: FootballClub;
  coach?: {id?: number; name?: string; photo?: string | null};
  formation?: string;
  startXI?: Array<{
    player: {id: number; name: string; number?: number; pos?: string};
  }>;
  substitutes?: Array<{
    player: {id: number; name: string; number?: number; pos?: string};
  }>;
};

export type MatchStatistic = {
  team: FootballClub;
  statistics: Array<{type: string; value: number | string | null}>;
};

export type FootballFixture = {
  fixture: {
    id: number;
    date: string;
    referee?: string | null;
    venue?: FootballVenue;
    status: {long?: string; short?: string; elapsed?: number | null};
  };
  league: {
    id?: number;
    name?: string;
    round?: string;
    season?: number;
    logo?: string | null;
  };
  teams: {
    home: FootballClub & {winner?: boolean | null};
    away: FootballClub & {winner?: boolean | null};
  };
  goals: {home: number | null; away: number | null};
  score?: {
    halftime?: {home: number | null; away: number | null};
    fulltime?: {home: number | null; away: number | null};
  };
  events?: MatchEvent[];
  lineups?: MatchLineup[];
  statistics?: MatchStatistic[];
};

export type FootballPlayer = {
  id: number;
  name: string;
  firstname?: string;
  lastname?: string;
  age?: number;
  birth?: {date?: string; place?: string; country?: string};
  nationality?: string;
  height?: string;
  weight?: string;
  photo?: string | null;
  number?: number;
  position?: string;
};

export type PlayerStatistics = {
  team?: FootballClub;
  league?: {
    id?: number;
    name?: string;
    season?: number;
    logo?: string | null;
  };
  games?: {
    appearences?: number;
    lineups?: number;
    minutes?: number;
    number?: number | null;
    position?: string;
    rating?: string;
    captain?: boolean;
  };
  substitutes?: {in?: number; out?: number; bench?: number};
  shots?: {total?: number; on?: number};
  goals?: {
    total?: number;
    conceded?: number;
    assists?: number;
    saves?: number;
  };
  passes?: {total?: number; key?: number; accuracy?: number};
  tackles?: {total?: number; blocks?: number; interceptions?: number};
  duels?: {total?: number; won?: number};
  dribbles?: {attempts?: number; success?: number};
  fouls?: {drawn?: number; committed?: number};
  cards?: {yellow?: number; yellowred?: number; red?: number};
};

export type PlayerWithStats = {
  player: FootballPlayer;
  statistics: PlayerStatistics[];
};

export type SquadMember = {
  id: number;
  name: string;
  photo?: string | null;
  age?: number;
  number?: number | null;
  position: string;
  nationality?: string;
  goals?: number;
  appearances?: number;
  rating?: string;
};
