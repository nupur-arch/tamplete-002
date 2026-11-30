import type {Metadata} from "next";
import {Fragment} from "react";
import Link from "next/link";
import {notFound} from "next/navigation";
import {ARTICLE_PATH} from "@/lib/api/constants";
import {sections} from "@/content/site.config";
import {SafeImage} from "@/components/safe-image";
import {Footer} from "@/components/footer-rebuild";
import AffiliateBanner, {type AffiliateBannerPreset} from "@/components/AffiliateBanner";
import AdPlacement from "@/components/AdPlacement";
import {getSectionArticles} from "@/services/news";
import {absoluteUrl,breadcrumbJsonLd} from "@/lib/seo";

const LIST_BANNER_ROTATION: AffiliateBannerPreset[] = ["landscape", "strip", "card"];

function chunkArticles<T>(items: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    chunks.push(items.slice(i, i + size));
  }
  return chunks;
}

export function generateStaticParams(){
  return sections.map(({slug})=>({slug}));
}

export async function generateMetadata({
  params,
}:{
  params:Promise<{slug:string}>;
}):Promise<Metadata>{
  const {slug}=await params;
  const s=sections.find((x)=>x.slug===slug);
  if(!s)return {title:"Seção não encontrada",robots:{index:false}};
  const url=absoluteUrl(`/secoes/${s.slug}`);
  return {
    title:`${s.name}: guias de esporte`,
    description:`Guias de ${s.name.toLowerCase()} para praticar e acompanhar esportes com informação clara.`,
    alternates:{canonical:url},
    openGraph:{title:`${s.name}: guias de esporte`,description:`Guias de ${s.name.toLowerCase()} para praticar e acompanhar esportes com informação clara.`,url,locale:"pt_BR"},
  };
}

export default async function SectionPage({
  params,
  searchParams,
}:{
  params:Promise<{slug:string}>;
  searchParams:Promise<{tema?:string}>;
}){
  const {slug}=await params;
  const {tema}=await searchParams;
  const section=sections.find((x)=>x.slug===slug);
  if(!section)notFound();

  const all=await getSectionArticles(slug);
  const list=tema?all.filter((a)=>a.topic===tema):all;
  const chunks=chunkArticles(list,6);

  const crumbs=[
    {name:"Início",path:"/"},
    {name:section.name,path:`/secoes/${slug}`},
  ];

  return (
    <>
      <main className="sports section-page">
        <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(breadcrumbJsonLd(crumbs))}}/>
        <section className="sports-hero">
          <span className="eyebrow">TERRA LIVRE / SEÇÕES</span>
          <h1>
            {section.name.toUpperCase()}
            <br/>
            <i>SEM COMPLICAÇÃO.</i>
          </h1>
          <p className="section-intro">
            Guias permanentes para decidir melhor, praticar com consistência e acompanhar o esporte no seu ritmo.
          </p>
          <div className="filter-chips">
            <Link className={!tema?"active":""} href={`/secoes/${slug}`}>Todos</Link>
            {section.topics.map((t)=>(
              <Link
                className={tema===t?"active":""}
                href={`/secoes/${slug}?tema=${encodeURIComponent(t)}`}
                key={t}
              >
                {t}
              </Link>
            ))}
          </div>
        </section>
        <section className="sports-section">
          <div className="sports-title">
            <span>01</span>
            <h2>Guias da seção</h2>
          </div>
          {list.length?(
            <>
              {chunks.map((chunk, chunkIndex)=>{
                const preset=LIST_BANNER_ROTATION[chunkIndex % LIST_BANNER_ROTATION.length];
                const showBanner=chunk.length===6;
                return (
                  <Fragment key={chunkIndex}>
                    <div className="section-guides">
                      {chunk.map((a)=>(
                        <Link href={`${ARTICLE_PATH}/${a.slug}`} className="latest-card" key={a.id}>
                          <div className="latest-image">
                            <SafeImage src={a.image} alt={a.title} category={a.category}/>
                          </div>
                          <div>
                            <span>{a.topic} / {a.time}</span>
                            <h3>{a.title}</h3>
                            <p>{a.dek}</p>
                            <strong>Ler guia</strong>
                          </div>
                        </Link>
                      ))}
                      {showBanner && preset==="card"?(
                        <AdPlacement>
                          <div className="affiliate-in-grid">
                            <AffiliateBanner preset="card"/>
                          </div>
                        </AdPlacement>
                      ):null}
                    </div>
                    {showBanner && preset!=="card"?(
                      <AdPlacement>
                        <div className="affiliate-slot affiliate-slot--wide">
                          <AffiliateBanner preset={preset}/>
                        </div>
                      </AdPlacement>
                    ):null}
                  </Fragment>
                );
              })}
            </>
          ):(
            <p className="section-intro">Nenhum guia publicado nesta seção no momento.</p>
          )}
        </section>
        <Footer/>
      </main>
    </>
  );
}
