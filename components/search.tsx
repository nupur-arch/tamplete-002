"use client";
import {useEffect,useRef,useState} from "react";
import Link from "next/link";
import {ArrowUpRight,Search as SearchIcon,X} from "lucide-react";
import {createPortal} from "react-dom";
import {ARTICLE_PATH} from "@/lib/api/constants";

type Suggestion={
  id:string;
  slug:string;
  title:string;
  image?:string;
  category:string;
};

export function Search(){
  const [open,setOpen]=useState(false);
  const [mounted,setMounted]=useState(false);
  const [q,setQ]=useState("");
  const [debouncedQ,setDebouncedQ]=useState("");
  const [active,setActive]=useState(0);
  const [results,setResults]=useState<Suggestion[]>([]);
  const [fetching,setFetching]=useState(false);
  const input=useRef<HTMLInputElement>(null);
  const host=useRef<HTMLDivElement|null>(null);

  // Dedicated portal host — avoids removeChild races when portaling straight to body
  // (Lenis / Next overlays can move or wrap body children mid-unmount).
  useEffect(()=>{
    const el=document.createElement("div");
    el.setAttribute("id","search-portal-root");
    document.body.appendChild(el);
    host.current=el;
    setMounted(true);
    return()=>{
      host.current=null;
      el.remove();
    };
  },[]);

  useEffect(()=>{
    const k=(e:KeyboardEvent)=>{
      if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="k"){
        e.preventDefault();
        setOpen(true);
      }
      if(e.key==="Escape")setOpen(false);
    };
    addEventListener("keydown",k);
    return()=>removeEventListener("keydown",k);
  },[]);

  useEffect(()=>{
    document.body.classList.toggle("search-open",open);
    if(open){
      const t=setTimeout(()=>input.current?.focus(),20);
      return()=>{
        clearTimeout(t);
        document.body.classList.remove("search-open");
      };
    }
    return()=>document.body.classList.remove("search-open");
  },[open]);

  useEffect(()=>{
    const timer=setTimeout(()=>setDebouncedQ(q.trim()),320);
    return()=>clearTimeout(timer);
  },[q]);

  useEffect(()=>{
    if(debouncedQ.length<2){
      setResults([]);
      setFetching(false);
      return;
    }
    const ac=new AbortController();
    setFetching(true);
    fetch(`/api/search?q=${encodeURIComponent(debouncedQ)}`,{signal:ac.signal})
      .then(async(res)=>{
        const data=(await res.json()) as {items?:Suggestion[]};
        setResults(data.items??[]);
        setActive(0);
      })
      .catch(()=>{
        if(!ac.signal.aborted)setResults([]);
      })
      .finally(()=>{
        if(!ac.signal.aborted)setFetching(false);
      });
    return()=>ac.abort();
  },[debouncedQ]);

  const loading=q.trim()!==debouncedQ||fetching;
  const href=(slug:string)=>`${ARTICLE_PATH}/${slug}`;
  const close=()=>setOpen(false);

  const sheet=(
    <div
      className="search-sheet search-modern"
      role="dialog"
      aria-modal="true"
      aria-label="Busca rápida"
      data-lenis-prevent
      hidden={!open}
      style={open?undefined:{display:"none"}}
    >
      <button type="button" className="search-backdrop" aria-label="Fechar busca" onClick={close}/>
      <button type="button" className="search-close" onClick={close} aria-label="Fechar busca"><X/></button>
      <div className="search-modern-panel">
        <span className="eyebrow">BUSCA</span>
        <h2>Encontre no ritmo</h2>
        <label className="search-modern-field" htmlFor="site-search-input">
          <SearchIcon aria-hidden="true"/>
          <input
            id="site-search-input"
            ref={input}
            value={q}
            onChange={(e)=>{setQ(e.target.value);setActive(0)}}
            onKeyDown={(e)=>{
              if(e.key==="ArrowDown"){e.preventDefault();setActive((x)=>Math.min(x+1,results.length-1))}
              if(e.key==="ArrowUp"){e.preventDefault();setActive((x)=>Math.max(x-1,0))}
              if(e.key==="Enter"&&results[active])location.href=href(results[active].slug);
            }}
            placeholder="Time, tema, modalidade…"
            aria-label="Buscar guias"
            autoComplete="off"
          />
          {q?(
            <button type="button" className="search-clear" onClick={()=>{setQ("");setResults([]);input.current?.focus()}} aria-label="Limpar">
              <X size={16}/>
            </button>
          ):(
            <kbd>esc</kbd>
          )}
          <span className={loading?"search-loader visible":"search-loader"} aria-hidden={!loading}/>
        </label>
        <div className="search-modern-results" aria-live="polite">
          {q.trim().length<2?(
            <p>Digite pelo menos 2 letras. Sugestões com imagem e título aparecem aqui.</p>
          ):loading?(
            <p>Buscando…</p>
          ):results.length?(
            <ul>
              {results.map((r,i)=>(
                <li key={r.id||r.slug}>
                  <Link
                    className={active===i?"active":""}
                    href={href(r.slug)}
                    onMouseEnter={()=>setActive(i)}
                    onClick={close}
                  >
                    <span className="search-thumb">
                      {r.image?(
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={r.image} alt="" loading="lazy"/>
                      ):(
                        <span className="search-thumb-fallback">TL</span>
                      )}
                    </span>
                    <span className="search-result-copy">
                      <small>{r.category}</small>
                      <strong>{highlight(r.title,debouncedQ)}</strong>
                    </span>
                    <ArrowUpRight size={18} aria-hidden="true"/>
                  </Link>
                </li>
              ))}
            </ul>
          ):(
            <p>Nenhum resultado para “{q}”.</p>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      <button type="button" className="search-trigger" onClick={()=>setOpen(true)} aria-label="Abrir busca">
        <SearchIcon size={16}/>
        <span>Buscar</span>
        <kbd>⌘K</kbd>
      </button>
      {mounted&&host.current?createPortal(sheet,host.current):null}
    </>
  );
}

function highlight(s:string,q:string){
  const i=s.toLowerCase().indexOf(q.toLowerCase());
  if(i<0)return <span>{s}</span>;
  return (
    <span>
      {s.slice(0,i)}
      <mark>{s.slice(i,i+q.length)}</mark>
      {s.slice(i+q.length)}
    </span>
  );
}
