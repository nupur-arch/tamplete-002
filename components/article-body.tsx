"use client";
import {useEffect,useState} from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSanitize from "rehype-sanitize";
import {ARTICLE_PATH} from "@/lib/api/constants";

function looksLikeHtml(source:string){
  return /<\/?(?:p|div|h[1-6]|ul|ol|li|img|a|table|blockquote|section|article|br|strong|em)\b/i.test(source);
}

function lightSanitize(html:string){
  return html
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi,"")
    .replace(/<iframe[\s\S]*?>[\s\S]*?<\/iframe>/gi,"")
    .replace(/\son\w+\s*=\s*(['"]).*?\1/gi,"")
    .replace(/\s(href|src)\s*=\s*(['"])\s*javascript:[\s\S]*?\2/gi,"")
    .replace(/\/artigos\//gi,"/artigo/");
}

function normalizeHref(href?:string){
  if(!href)return href;
  try{
    if(href.startsWith("/artigos/"))return href.replace("/artigos/",`${ARTICLE_PATH}/`);
    const u=new URL(href,typeof window!=="undefined"?window.location.origin:"https://terralivre.com");
    if(u.pathname.startsWith("/artigos/")){
      u.pathname=u.pathname.replace("/artigos/",`${ARTICLE_PATH}/`);
      return u.pathname+u.search+u.hash;
    }
  }catch{/* keep original */}
  return href;
}

export function ArticleBody({content}:{content:string}){
  const source=content?.trim()??"";
  const [ready,setReady]=useState(false);
  useEffect(()=>setReady(true),[]);
  if(!ready)return <div className="prose" aria-hidden="true"/>;

  if(looksLikeHtml(source)){
    return (
      <article
        className="prose"
        dangerouslySetInnerHTML={{__html:lightSanitize(source)}}
      />
    );
  }

  return (
    <article className="prose">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeSanitize]}
        components={{
          a:({href,children,...props})=>{
            const next=normalizeHref(href);
            const external=Boolean(next?.startsWith("http"));
            return (
              <a
                href={next}
                rel={external?"noopener noreferrer":undefined}
                target={external?"_blank":undefined}
                {...props}
              >
                {children}
              </a>
            );
          },
          img:({src,alt})=>(
            typeof src==="string"?(
              // eslint-disable-next-line @next/next/no-img-element
              <img src={src} alt={alt??""} loading="lazy"/>
            ):null
          ),
        }}
      >
        {source}
      </ReactMarkdown>
    </article>
  );
}
