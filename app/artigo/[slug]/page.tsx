import type {Metadata} from "next";
import {notFound} from "next/navigation";
import Link from "next/link";
import {SafeImage} from "@/components/safe-image";
import {Footer} from "@/components/footer-rebuild";
import {ArticleBody} from "@/components/article-body";
import {SentimentPanel} from "@/components/sentiment-panel";
import {ReaderReaction} from "@/components/reader-reaction";
import {YoutubeCards} from "@/components/youtube-cards";
import {FaqAccordion} from "@/components/faq-accordion";
import AffiliateBanner from "@/components/AffiliateBanner";
import AdPlacement from "@/components/AdPlacement";
import {ARTICLE_PATH} from "@/lib/api/constants";
import {sections} from "@/content/site.config";
import {stripFaqFromBody,uniqueFaq} from "@/lib/faq";
import {
  ArticleNotFoundError,
  getArticleBySlug,
  getArticleSentiment,
  getArticles,
  getSentimentSummary,
} from "@/services/news";
import type {RelatedArticle} from "@/lib/types";
import {articleJsonLd,breadcrumbJsonLd,absoluteUrl} from "@/lib/seo";

export async function generateStaticParams(){
  try{
    return (await getArticles({withBannerHero:false})).map((a)=>({slug:a.slug}));
  }catch{
    return [];
  }
}

export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{
  const {slug}=await params;
  try{
    const a=await getArticleBySlug(slug);
    if(!a)return {title:"Guia não encontrado",robots:{index:false}};
    const url=absoluteUrl(`${ARTICLE_PATH}/${a.slug}`);
    return {
      title:a.title,
      description:a.dek,
      alternates:{canonical:url},
      openGraph:{
        type:"article",
        title:a.title,
        description:a.dek,
        url,
        images:a.image?[a.image]:[],
        locale:"pt_BR",
      },
      twitter:{card:"summary_large_image",title:a.title,description:a.dek},
    };
  }catch{
    return {title:"Guia não encontrado",robots:{index:false}};
  }
}

function formatPublished(iso:string){
  const d=new Date(iso);
  if(!Number.isFinite(d.getTime()))return iso;
  return d.toLocaleDateString("pt-BR",{day:"numeric",month:"long",year:"numeric"});
}

export default async function ArticlePage({params}:{params:Promise<{slug:string}>}){
  const {slug}=await params;
  let a;
  try{
    a=await getArticleBySlug(slug);
  }catch(error){
    if(error instanceof ArticleNotFoundError)notFound();
    throw error;
  }
  if(!a)notFound();

  const [list,sentiment,articleSentiment]=await Promise.all([
    getArticles({withBannerHero:false}),
    getSentimentSummary(),
    getArticleSentiment(a.slug),
  ]);

  const sectionSlug=sections.find((s)=>s.name===a.category)?.slug;
  const related:RelatedArticle[]=(
    a.related&&a.related.length
      ?a.related
      :list
          .filter((x)=>x.category===a.category&&x.slug!==a.slug)
          .slice(0,3)
          .map((x)=>({
            id:x.id,
            slug:x.slug,
            title:x.title,
            href:`${ARTICLE_PATH}/${x.slug}`,
            image:x.image,
          }))
  ).map((item)=>({
    ...item,
    image:item.image||list.find((x)=>x.slug===item.slug)?.image,
  }));

  const faq=uniqueFaq(a.faq??[]);
  const bodyWithoutFaq=stripFaqFromBody(a.body,faq);

  const crumbs=[
    {name:"Início",path:"/"},
    ...(sectionSlug?[{name:a.category,path:`/secoes/${sectionSlug}`}]:[]),
    {name:a.title,path:`${ARTICLE_PATH}/${a.slug}`},
  ];
  const json=[
    articleJsonLd({
      title:a.title,
      description:a.dek,
      slug:a.slug,
      image:a.image,
      author:a.author,
      published:a.published,
    }),
    breadcrumbJsonLd(crumbs),
  ];

  return (
    <>
      <main className="article">
        <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(json)}}/>
        <div className="reading-progress"/>
        <div className="breadcrumbs">
          <Link href="/">Início</Link>
          {" / "}
          {sectionSlug?(
            <Link href={`/secoes/${sectionSlug}`}>{a.category}</Link>
          ):(
            <span>{a.category}</span>
          )}
        </div>
        <header className="article-head">
          <span className="eyebrow">{a.category} / {a.topic} / {a.time}</span>
          <h1>{a.title}</h1>
          <p>{a.dek}</p>
          <div>
            Por <b>{a.author}</b> <span>·</span> Atualizado em {formatPublished(a.published)}
          </div>
        </header>
        <SafeImage src={a.image} alt={a.title} category={a.category} priority/>
        <AdPlacement>
          <div className="affiliate-slot affiliate-slot--wide">
            <AffiliateBanner preset="strip"/>
          </div>
        </AdPlacement>
        <div className="article-layout">
          <aside className="sticky-share" aria-label="Compartilhar">
            <span>COMPARTILHAR</span>
            <a href={`https://x.com/intent/post?text=${encodeURIComponent(a.title)}&url=${encodeURIComponent(absoluteUrl(`${ARTICLE_PATH}/${a.slug}`))}`} target="_blank" rel="noopener noreferrer" aria-label="Compartilhar no X">X</a>
            <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(absoluteUrl(`${ARTICLE_PATH}/${a.slug}`))}`} target="_blank" rel="noopener noreferrer" aria-label="Compartilhar no LinkedIn">in</a>
            <a href={`mailto:?subject=${encodeURIComponent(a.title)}&body=${encodeURIComponent(absoluteUrl(`${ARTICLE_PATH}/${a.slug}`))}`} aria-label="Enviar por e-mail">@</a>
          </aside>
          <div className="article-main">
            <SentimentPanel summary={sentiment} article={a}/>
            <ArticleBody content={bodyWithoutFaq}/>
            <AdPlacement>
              <div className="affiliate-slot affiliate-slot--wide">
                <AffiliateBanner preset="landscape"/>
              </div>
            </AdPlacement>
            <FaqAccordion items={faq}/>
            <YoutubeCards videos={a.videos??[]}/>
            <ReaderReaction
              slug={a.slug}
              articleId={a.id}
              initial={articleSentiment}
            />
          </div>
          <AdPlacement>
            <aside className="article-affiliate-rail" aria-label="Publicidade">
              <div className="article-affiliate-rail__sticky">
                <AffiliateBanner preset="card" showLabel={false}/>
              </div>
            </aside>
          </AdPlacement>
        </div>
        {related.length>0&&(
          <section className="related">
            <span className="eyebrow">CONTINUE LENDO / {a.category}</span>
            {related.map((x)=>(
              <Link href={x.href} key={x.id} className="related-card">
                {x.image?(
                  <span className="related-thumb">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={x.image} alt="" loading="lazy"/>
                  </span>
                ):null}
                <b>{a.category}</b>
                <h3>{x.title}</h3>
                <span>Ler ↗</span>
              </Link>
            ))}
          </section>
        )}
      </main>
      <Footer/>
    </>
  );
}
