export type Category =
  | "Modalidades"
  | "Prática"
  | "Equipamentos"
  | "Calendários"
  | "Cultura";

export type YoutubeVideo = { id: string; url: string; title: string };

export type FaqItem = { id: string; question: string; answer: string };

export type RelatedArticle = {
  id: string;
  slug: string;
  title: string;
  href: string;
  image?: string;
};

export type Article = {
  id: string;
  slug: string;
  title: string;
  dek: string;
  category: Category;
  topic: string;
  image?: string;
  time: string;
  author: string;
  published: string;
  body: string;
  trending?: number;
  videos?: YoutubeVideo[];
  related?: RelatedArticle[];
  faq?: FaqItem[];
};

export type Team = {
  id: string;
  name: string;
  short: string;
  color: string;
  logo?: string;
};

export type Player = {
  id: string;
  name: string;
  teamId: string;
  position: string;
  goals: number;
};

export type Match = {
  id: string;
  homeId: string;
  awayId: string;
  homeScore?: number;
  awayScore?: number;
  status: "Final" | "Live" | "Upcoming";
  date: string;
  venue: string;
  scorer?: string;
};

export type Standing = {
  teamId: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  gd: number;
  points: number;
};
