import Link from "next/link";
import {Logo} from "./logo";
import {siteConfig} from "@/content/site.config";

export function Footer(){
  return (
    <footer className="footer-v2">
      <div className="footer-kicker">
        <span>{siteConfig.name.toUpperCase()} / {siteConfig.niche.toUpperCase()}</span>
        <span>BRASIL · ESPORTE · MOVIMENTO</span>
      </div>
      <div className="footer-main">
        <div className="footer-statement">
          <h2>
            MAIS CONTEXTO.
            <br/>
            <i>SEU PRÓPRIO RITMO.</i>
          </h2>
        </div>
        <div className="footer-links">
          <div>
            <b>SEÇÕES</b>
            <Link href="/secoes/modalidades">Modalidades</Link>
            <Link href="/secoes/pratica">Prática</Link>
            <Link href="/secoes/equipamentos">Equipamentos</Link>
            <Link href="/secoes/calendarios">Calendários</Link>
            <Link href="/secoes/cultura">Cultura</Link>
          </div>
          <div>
            <b>O SITE</b>
            <Link href="/busca">Busca</Link>
            <Link href="/sobre">Sobre e padrões</Link>
            <Link href="/sobre#fontes">Fontes</Link>
            <Link href="/privacidade">Privacidade</Link>
          </div>
        </div>
      </div>
      <div className="footer-marquee" aria-hidden="true">
        <span>TERRA</span>
        <span>LIVRE</span>
      </div>
      <div className="footer-bottom">
        <Logo variant="mark"/>
        <span>© 2026 {siteConfig.name.toUpperCase()}</span>
        <p>INFORMAÇÃO PARA SE MOVER MELHOR.</p>
        <a href="#top">VOLTAR AO TOPO ↑</a>
      </div>
    </footer>
  );
}
