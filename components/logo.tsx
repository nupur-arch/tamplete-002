import Link from "next/link";
import {siteConfig} from "@/content/site.config";

export function Logo({variant="full"}:{variant?:"full"|"mark"|"stacked"}){
  return (
    <Link
      href="/"
      className={`logo logo-${variant}`}
      aria-label={`Página inicial do ${siteConfig.name}`}
    >
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <circle cx="24" cy="24" r="20" fill="none" stroke="currentColor" strokeWidth="2.5"/>
        <path d="M14 30c4-10 8-16 10-16s6 6 10 16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
        <path className="logo-pulse" d="M18 26h12" stroke="var(--accent)" strokeWidth="3" strokeLinecap="round"/>
      </svg>
      {variant!=="mark"&&(
        <span>
          TERRA<br/>LIVRE
        </span>
      )}
    </Link>
  );
}

export function Crest({name,color}:{name:string;color:string}){
  return (
    <span className="crest" style={{"--crest":color} as React.CSSProperties}>
      {name.split(" ").map(x=>x[0]).join("").slice(0,2)}
    </span>
  );
}
