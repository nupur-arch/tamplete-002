"use client";
import {Share2} from "lucide-react";
import {useState} from "react";
import type {YoutubeVideo} from "@/lib/types";

export function YoutubeCards({videos}:{videos:YoutubeVideo[]}){
  const [copied,setCopied]=useState<string|null>(null);
  if(!videos.length)return null;

  async function share(e:React.MouseEvent,video:YoutubeVideo){
    e.preventDefault();
    e.stopPropagation();
    try{
      if(navigator.share){
        await navigator.share({title:video.title,url:video.url});
        return;
      }
      await navigator.clipboard.writeText(video.url);
      setCopied(video.id);
      window.setTimeout(()=>setCopied(null),1800);
    }catch{/* cancelled */}
  }

  return (
    <section className="youtube-cards" aria-label="Vídeos relacionados">
      <span className="eyebrow">VÍDEOS</span>
      <div className="youtube-grid">
        {videos.map((v)=>(
          <a
            key={v.id}
            href={v.url}
            target="_blank"
            rel="noopener noreferrer"
            className="youtube-card"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`}
              alt=""
              loading="lazy"
            />
            <div className="youtube-card-meta">
              <span>{v.title}</span>
              <button
                type="button"
                className="youtube-share"
                onClick={(e)=>share(e,v)}
                aria-label={`Compartilhar ${v.title}`}
              >
                <Share2 size={15}/>
                {copied===v.id?"Copiado":"Compartilhar"}
              </button>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
