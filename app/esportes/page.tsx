import type {Metadata} from "next";
import {BRAZIL_LEAGUES, resolveLeagueId} from "@/lib/api/football-config";
import {getSportsHub} from "@/services/football";
import {EsportesHub} from "@/components/esportes-hub";
import {SITE_NAME, SITE_URL} from "@/lib/seo";

export const metadata: Metadata = {
  title: "Esportes: Brasileirão ao vivo",
  description:
    `Classificação, jogos, times e artilharia do futebol brasileiro no ${SITE_NAME}.`,
  alternates: {canonical: `${SITE_URL}/esportes`},
  openGraph: {
    title: "Esportes: Brasileirão ao vivo",
    description:
      `Classificação, jogos, times e artilharia do futebol brasileiro no ${SITE_NAME}.`,
    url: `${SITE_URL}/esportes`,
    locale: "pt_BR",
  },
};

export default async function EsportesPage({
  searchParams,
}: {
  searchParams: Promise<{liga?: string}>;
}) {
  const {liga} = await searchParams;
  const leagueId = resolveLeagueId(liga);
  const data = await getSportsHub(String(leagueId));
  const league = BRAZIL_LEAGUES.find((l) => l.id === data.leagueId);

  return (
    <>
      <span className="sr-only">
        Hub de esportes — {league?.name} {data.season}
      </span>
      <EsportesHub data={data}/>
    </>
  );
}
