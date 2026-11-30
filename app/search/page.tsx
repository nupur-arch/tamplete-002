import {Fragment} from "react";
import Link from "next/link";
import {ARTICLE_PATH} from "@/lib/api/constants";
import AffiliateBanner, {type AffiliateBannerPreset} from "@/components/AffiliateBanner";
import AdPlacement from "@/components/AdPlacement";
import {getArticles,searchArticles} from "@/services/news";

/** Full-width list gaps: landscape/strip only (never card). */
const LIST_BANNER_ROTATION: AffiliateBannerPreset[] = ["landscape", "strip"];

export default async function SearchPage({
  searchParams,
}:{
  searchParams:Promise<{q?:string}>;
}){
  const q=(await searchParams).q||"";
  const term=q.trim();
  const results=term.length>1?await searchArticles(term,24):[];
  const fallback=term.length<=1?await getArticles({withBannerHero:false}):[];
  const items=term?results:fallback.slice(0,12);

  return (
    <main className="search-page">
      <span className="eyebrow">ARQUIVO / BUSCA</span>
      <h1>ENCONTRE<br/>SEU RITMO.</h1>
      <form action="/busca">
        <input name="q" defaultValue={q} placeholder="Busque guias e temas" aria-label="Termo de busca"/>
        <button>Buscar</button>
      </form>
      <p>
        {term
          ?`${results.length} resultado(s) para “${q}”`
          :"Digite pelo menos dois caracteres."}
      </p>
      {items.map((x, index)=>(
        <Fragment key={x.id}>
          <Link href={`${ARTICLE_PATH}/${x.slug}`}>
            <span>{x.category}</span>
            <h2>{x.title}</h2>
            <b>↗</b>
          </Link>
          {(index+1)%6===0?(
            <AdPlacement>
              <div className="affiliate-slot affiliate-slot--wide">
                <AffiliateBanner preset={LIST_BANNER_ROTATION[((index+1)/6-1)%LIST_BANNER_ROTATION.length]}/>
              </div>
            </AdPlacement>
          ):null}
        </Fragment>
      ))}
    </main>
  );
}
