"use client";
import Image from "next/image";
import {useState} from "react";

function isRemote(src:string){
  return /^https?:\/\//i.test(src);
}

export function SafeImage({
  src,
  alt,
  category,
  priority=false,
}:{
  src?:string;
  alt:string;
  category:string;
  priority?:boolean;
}){
  const [bad,setBad]=useState(false);
  const show=Boolean(src&&!bad);

  return (
    <div className="safe-image">
      {/* Keep failed media in the tree (hidden) — unmounting next/image mid-error
          triggers removeChild NotFoundError when the img node was already moved. */}
      {src?(
        isRemote(src)?(
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt={alt}
            loading={priority?"eager":"lazy"}
            decoding="async"
            hidden={!show}
            style={show?undefined:{display:"none"}}
            onError={()=>setBad(true)}
          />
        ):(
          <Image
            src={src}
            alt={alt}
            fill
            sizes="(max-width:768px) 92vw, 50vw"
            priority={priority}
            loading={priority?undefined:"lazy"}
            hidden={!show}
            style={show?undefined:{display:"none"}}
            onError={()=>setBad(true)}
          />
        )
      ):null}
      {!show?(
        <div className="image-fallback"><b>TL</b><span>{category}</span></div>
      ):null}
    </div>
  );
}
