"use client";

import {useEffect,useMemo,useRef,useState} from "react";
import Link from "next/link";
import type {Article} from "@/lib/types";
import {ARTICLE_PATH} from "@/lib/api/constants";
import {siteConfig} from "@/content/site.config";
import {SafeImage} from "./safe-image";
import {Newsletter} from "./newsletter";
import AffiliateBanner from "./AffiliateBanner";
import AdPlacement from "./AdPlacement";

const articleHref=(slug:string)=>`${ARTICLE_PATH}/${slug}`;

export function AnchorSync(){
  useEffect(()=>{
    const sync=()=>{
      const id=location.hash.slice(1);
      if(id)document.getElementById(id)?.scrollIntoView({block:"start"});
    };
    const first=requestAnimationFrame(()=>requestAnimationFrame(sync));
    const timer=setTimeout(sync,700);
    return()=>{cancelAnimationFrame(first);clearTimeout(timer)};
  },[]);
  return null;
}

export function HeroTunnel({articles}:{articles:Article[]}){
  const shell=useRef<HTMLElement>(null);
  const track=useRef<HTMLDivElement>(null);
  const cards=useRef<(HTMLAnchorElement|null)[]>([]);
  const jumpRaf=useRef(0);
  const [active,setActive]=useState(0);
  const items=useMemo(()=>articles.slice(0,20),[articles]);
  const total=Math.max(1,items.length);

  useEffect(()=>{
    const root=shell.current;
    if(!root||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    let frame=0;
    const render=()=>{
      frame=0;
      if(innerWidth<700)return;
      const stage=root.querySelector<HTMLElement>(".hero-orbit__stage");
      if(!stage)return;
      const header=parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h"))||76;
      const start=root.offsetTop-header;
      const distance=Math.max(1,root.offsetHeight-stage.offsetHeight);
      const progress=Math.max(0,Math.min(1,(scrollY-start)/distance));
      const last=Math.max(0,items.length-1);
      const position=progress*last;
      const next=Math.min(last,Math.max(0,Math.round(position)));
      setActive((current)=>current===next?current:next);
      root.style.setProperty("--orbit-progress",String(progress));
    };
    const request=()=>{if(!frame)frame=requestAnimationFrame(render)};
    render();
    addEventListener("scroll",request,{passive:true});
    addEventListener("resize",request);
    return()=>{
      removeEventListener("scroll",request);
      removeEventListener("resize",request);
      cancelAnimationFrame(frame);
      const jump=jumpRaf.current;
      if(jump)cancelAnimationFrame(jump);
    };
  },[items.length]);

  useEffect(()=>{
    const scroller=track.current;
    if(!scroller)return;
    const sync=()=>{
      if(innerWidth>=700)return;
      const card=cards.current.find(Boolean);
      if(!card)return;
      const gap=14;
      const step=card.offsetWidth+gap;
      const index=Math.max(0,Math.min(items.length-1,Math.round(scroller.scrollLeft/step)));
      setActive((current)=>current===index?current:index);
      cards.current.forEach((el,i)=>{
        if(!el)return;
        el.dataset.active=i===index?"true":"false";
      });
    };
    sync();
    scroller.addEventListener("scroll",sync,{passive:true});
    addEventListener("resize",sync);
    return()=>{
      scroller.removeEventListener("scroll",sync);
      removeEventListener("resize",sync);
    };
  },[items.length]);

  const goToSlide=(index:number)=>{
    const last=Math.max(0,items.length-1);
    const target=Math.min(last,Math.max(0,index));
    const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
    setActive(target);

    if(innerWidth<700){
      cards.current[target]?.scrollIntoView({inline:"center",block:"nearest",behavior:reduced?"auto":"smooth"});
      return;
    }

    const root=shell.current;
    const stage=root?.querySelector<HTMLElement>(".hero-orbit__stage");
    if(!root||!stage)return;
    const header=parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h"))||76;
    const start=root.offsetTop-header;
    const distance=Math.max(1,root.offsetHeight-stage.offsetHeight);
    const top=last===0?start:start+(target/last)*distance;
    scrollTo({top,behavior:reduced?"auto":"smooth"});
  };

  if(!items.length){
    return (
      <section className="hero-orbit__skeleton" aria-hidden="true">
        <div/><div/><div/>
      </section>
    );
  }

  const current=items[Math.min(active,items.length-1)]??items[0];

  return (
    <section
      className="hero-orbit"
      ref={shell}
      style={{"--orbit-count":items.length} as React.CSSProperties}
    >
      <div className="hero-orbit__stage">
        <div className="hero-orbit__glow" aria-hidden="true"/>
        <h1 className="sr-only">{siteConfig.name}</h1>

        <div className="hero-orbit__center">
          <div className="hero-orbit__center-inner">
            <span className="hero-orbit__eyebrow">{current.category} · Destaque</span>
            <p className="hero-orbit__title">{current.title}</p>
            {current.dek&&<p className="hero-orbit__dek">{current.dek}</p>}
            <Link className="hero-orbit__cta" href={articleHref(current.slug)}>
              Ler matéria <span aria-hidden="true">↗</span>
            </Link>
            <p className="hero-orbit__hint">Role para explorar a órbita</p>
          </div>
        </div>

        <div className="hero-orbit__wheel-wrap">
          <div className="hero-orbit__wheel" ref={track}>
            {items.map((a,i)=>{
              const angle=(360/items.length)*i;
              return (
                <Link
                  key={a.id}
                  href={articleHref(a.slug)}
                  className="hero-orbit__card"
                  ref={(node)=>{cards.current[i]=node}}
                  style={{"--card-angle":`${angle}deg`} as React.CSSProperties}
                  aria-label={`Ler ${a.title}`}
                  data-active={i===active?"true":"false"}
                  tabIndex={i===active?0:-1}
                >
                  <SafeImage src={a.image} alt={a.title} category={a.category} priority={i<3}/>
                  <span className="hero-orbit__card-label">{a.title}</span>
                </Link>
              );
            })}
          </div>
        </div>

        <nav className="hero-orbit__rail" aria-label="Ir para notícia">
          {items.map((a,i)=>(
            <button
              key={a.id}
              type="button"
              className={i===active?"is-active":undefined}
              aria-label={`Ir para ${String(i+1).padStart(2,"0")}: ${a.title}`}
              aria-current={i===active?"true":undefined}
              onClick={()=>goToSlide(i)}
            >
              {String(i+1).padStart(2,"0")}
            </button>
          ))}
        </nav>

        <div className="hero-orbit__meta">
          <b>
            {String(active+1).padStart(2,"0")}
            <small>/{String(total).padStart(2,"0")}</small>
          </b>
          <div className="hero-orbit__bar">
            <i style={{width:`${((active+1)/total)*100}%`}}/>
          </div>
          <span>Órbita editorial</span>
        </div>
      </div>
    </section>
  );
}

function LatestSpotlight({articles}:{articles:Article[]}){
  const items=articles.slice(0,6);
  if(!items.length)return null;
  const [lead,...rest]=items;

  return (
    <section className="section latest latest-spotlight">
      <SectionHead n="02" title="Guias recentes"/>
      <div className="latest-lead">
        <p>Conteúdo atualizado da redação, pronto para a sua próxima leitura.</p>
        <span>LEITURA CLARA E DIRETA</span>
      </div>
      <div className={`spotlight-grid count-${Math.min(items.length,4)}`}>
        <Link href={articleHref(lead.slug)} className="spotlight-lead">
          <div className="spotlight-lead-media">
            <SafeImage src={lead.image} alt={lead.title} category={lead.category} priority/>
          </div>
          <div className="spotlight-lead-copy">
            <span>{lead.category} / {lead.time}</span>
            <h3>{lead.title}</h3>
            <p>{lead.dek}</p>
            <strong>Ler agora ↗</strong>
          </div>
        </Link>
        {rest.length>0&&(
          <div className="spotlight-side">
            {rest.map((a,i)=>(
              <Link href={articleHref(a.slug)} className="spotlight-item" key={a.id}>
                <div className="spotlight-thumb">
                  <SafeImage src={a.image} alt={a.title} category={a.category}/>
                  <b>{String(i+2).padStart(2,"0")}</b>
                </div>
                <div>
                  <span>{a.category}</span>
                  <h3>{a.title}</h3>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function EditorialPicks({articles}:{articles:Article[]}){
  const categories=useMemo(()=>{
    const set=new Set(articles.map((a)=>a.category).filter(Boolean));
    return ["Todas",...Array.from(set).slice(0,5)];
  },[articles]);
  const [filter,setFilter]=useState("Todas");
  const pickItems=useMemo(()=>{
    const pool=filter==="Todas"?articles:articles.filter((a)=>a.category===filter);
    return pool.slice(0,Math.min(4,pool.length));
  },[articles,filter]);

  if(!articles.length)return null;

  return (
    <section className="section picks">
      <SectionHead n="04" title="Escolhas da redação"/>
      <div className="picks-filters" role="tablist" aria-label="Filtrar escolhas">
        {categories.map((cat)=>(
          <button
            key={cat}
            type="button"
            role="tab"
            aria-selected={filter===cat}
            className={filter===cat?"is-active":undefined}
            onClick={()=>setFilter(cat)}
          >
            {cat}
          </button>
        ))}
      </div>
      {pickItems.length>0&&(
        <div className="pick-stack">
          {pickItems.map((a,i)=>(
            <Link
              href={articleHref(a.slug)}
              key={a.id}
              style={{"--i":i} as React.CSSProperties}
            >
              <SafeImage src={a.image} alt={a.title} category={a.category}/>
              <span>{a.category}</span>
              <h3>{a.title}</h3>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}

export function NewsSections({articles}:{articles:Article[]}){
  const trend=articles.slice(0,8);

  return (
    <>
      <LatestSpotlight articles={articles}/>
      <AdPlacement>
        <div className="affiliate-slot affiliate-slot--wide">
          <AffiliateBanner preset="landscape"/>
        </div>
      </AdPlacement>
      {trend.length>0&&(
        <section className="section trending">
          <SectionHead n="03" title="Comece por aqui"/>
          <div className="trend-list">
            {trend.map((a,i)=>(
              <Link href={articleHref(a.slug)} key={a.id}>
                <b>{String(i+1).padStart(2,"0")}</b>
                <span>{a.category}</span>
                <h3>{a.title}</h3>
                <em>↗</em>
              </Link>
            ))}
          </div>
        </section>
      )}
      <EditorialPicks articles={articles}/>
      {articles.length>0&&(
        <AdPlacement>
          <div className="affiliate-slot affiliate-slot--wide">
            <AffiliateBanner preset="landscape"/>
          </div>
        </AdPlacement>
      )}
      <Newsletter/>
    </>
  );
}

function SectionHead({n,title}:{n:string;title:string}){
  return <div className="section-head"><span>{n}</span><h2>{title}</h2><i/></div>;
}
