"use client";

import {useState} from "react";
import {ARTICLE_PATH} from "@/lib/api/constants";
import type {SentimentView} from "@/services/news";

const READER_KEY="enr-reader";

const readerId=():string=>{
  try{
    const existing=window.localStorage.getItem(READER_KEY);
    if(existing)return existing;
    const next=crypto.randomUUID();
    window.localStorage.setItem(READER_KEY,next);
    return next;
  }catch{
    return crypto.randomUUID();
  }
};

const REACTIONS=[
  ["love","Amei"],
  ["haha","Haha"],
  ["wow","Uau"],
  ["sad","Triste"],
  ["angry","Revoltante"],
] as const;

type Pending="like"|"comment"|"reaction"|"rating"|null;

export function ReaderReaction({
  slug,
  articleId,
  initial,
}:{
  slug:string;
  articleId?:string;
  initial:SentimentView;
}){
  const [likes,setLikes]=useState(initial.likes);
  const [liked,setLiked]=useState(false);
  const [comments,setComments]=useState(initial.comments);
  const [text,setText]=useState("");
  const [pending,setPending]=useState<Pending>(null);
  const [error,setError]=useState("");
  const [reacted,setReacted]=useState<string|null>(null);
  const [rated,setRated]=useState<number|null>(null);
  const showCounts=initial.total>0;

  const post=async(payload:Record<string,unknown>)=>{
    const response=await fetch("/api/sentiment/events",{
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify(payload),
    });
    if(response.status===400){
      const body=(await response.json().catch(()=>null)) as {message?:string}|null;
      throw new Error(body?.message||"Não foi possível registrar.");
    }
    if(!response.ok){
      throw new Error("Não foi possível registrar. Tente de novo.");
    }
  };

  const send=(
    kind:NonNullable<Pending>,
    payload:Record<string,unknown>,
    done:()=>void,
  )=>{
    if(pending)return;
    setPending(kind);
    setError("");
    void post(payload)
      .then(done)
      .catch((err:unknown)=>{
        setError(
          err instanceof Error
            ?err.message
            :"Não foi possível registrar. Verifique sua conexão.",
        );
      })
      .finally(()=>setPending(null));
  };

  const metadataBase={
    slug,
    path:`${ARTICLE_PATH}/${slug}`,
    ...(articleId?{articleId}:{}),
  };

  return (
    <section
      className="reader-reaction"
      aria-labelledby="reader-reaction-heading"
    >
      <h2 id="reader-reaction-heading">Reação dos leitores</h2>

      {showCounts?(
        <dl className="reader-reaction-counts">
          {(
            [
              ["Positivo",initial.counts.positive],
              ["Neutro",initial.counts.neutral],
              ["Negativo",initial.counts.negative],
            ] as const
          ).map(([label,value])=>(
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      ):null}

      <div className="reader-reaction-chips" role="group" aria-label="Reações">
        <button
          type="button"
          disabled={pending!==null||liked}
          aria-pressed={liked}
          className={liked?"is-active":undefined}
          onClick={()=>
            send(
              "like",
              {
                sourceType:"like",
                sourceId:`${slug}:like:${readerId()}`,
                metadata:{...metadataBase,reaction:"like"},
              },
              ()=>{
                setLikes((count)=>count+1);
                setLiked(true);
              },
            )
          }
        >
          Curtir{likes>0?` · ${likes}`:""}
        </button>
        {REACTIONS.map(([name,label])=>(
          <button
            key={name}
            type="button"
            disabled={pending!==null}
            aria-pressed={reacted===name}
            className={reacted===name?"is-active":undefined}
            onClick={()=>
              send(
                "reaction",
                {
                  sourceType:"reaction",
                  sourceId:`${slug}:reaction:${name}:${readerId()}`,
                  metadata:{...metadataBase,reaction:name},
                },
                ()=>setReacted(name),
              )
            }
          >
            {label}
          </button>
        ))}
      </div>

      <div
        className="reader-reaction-grade"
        role="group"
        aria-label="Nota para a matéria"
      >
        <span>Sua nota</span>
        {[1,2,3,4,5].map((value)=>(
          <button
            key={value}
            type="button"
            disabled={pending!==null}
            aria-pressed={rated===value}
            aria-label={`Nota ${value}`}
            className={rated!==null&&value<=rated?"is-active":undefined}
            onClick={()=>
              send(
                "rating",
                {
                  sourceType:"rating",
                  sourceId:`${slug}:rating:${readerId()}`,
                  metadata:{...metadataBase,rating:value},
                },
                ()=>setRated(value),
              )
            }
          >
            {value}
          </button>
        ))}
      </div>

      <form
        className="reader-reaction-form"
        onSubmit={(event)=>{
          event.preventDefault();
          const value=text.trim();
          if(!value||pending)return;
          const id=crypto.randomUUID();
          send(
            "comment",
            {
              sourceType:"comment",
              sourceId:`${slug}:comment:${id}`,
              text:value,
              metadata:metadataBase,
            },
            ()=>{
              setComments((current)=>[{id,text:value},...current]);
              setText("");
            },
          );
        }}
      >
        <label htmlFor={`reader-comment-${slug}`}>Deixe seu comentário</label>
        <textarea
          id={`reader-comment-${slug}`}
          value={text}
          rows={3}
          maxLength={1000}
          onChange={(event)=>setText(event.target.value)}
        />
        <button type="submit" disabled={pending!==null||!text.trim()}>
          {pending==="comment"?"Enviando…":"Publicar"}
        </button>
      </form>

      {error?(
        <p role="alert" className="reader-reaction-error">
          {error}
        </p>
      ):null}

      {comments.length>0?(
        <ul className="reader-reaction-comments">
          {comments.map((comment)=>(
            <li key={comment.id}>
              {comment.label?(
                <span className={`reader-reaction-chip chip-${comment.label}`}>
                  {comment.label==="positive"
                    ?"positivo"
                    :comment.label==="negative"
                      ?"negativo"
                      :"neutro"}
                </span>
              ):null}
              <p>{comment.text}</p>
            </li>
          ))}
        </ul>
      ):null}
    </section>
  );
}
