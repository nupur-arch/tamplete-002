"use client";

import Link from "next/link";
import {useEffect, useState} from "react";
import {usePathname} from "next/navigation";
import {Moon, Sun, Menu, X} from "lucide-react";
import {useTheme} from "next-themes";
import {Logo} from "./logo";
import {sections} from "@/content/site.config";
import {Search} from "./search";

function linkActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Header() {
  const pathname = usePathname();
  const [menu, setMenu] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const {resolvedTheme, setTheme} = useTheme();
  useEffect(() => setMounted(true), []);
  useEffect(() => setMenu(false), [pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    addEventListener("scroll", onScroll, {passive: true});
    return () => removeEventListener("scroll", onScroll);
  }, []);
  const dark = mounted && resolvedTheme === "dark";

  return (
    <header className={`site-header${scrolled ? " is-scrolled" : ""}`}>
      <Logo/>
      <nav className={menu ? "open" : ""} data-lenis-prevent>
        {sections.map((s) => {
          const href = `/secoes/${s.slug}`;
          return (
            <Link
              key={s.slug}
              href={href}
              className={linkActive(pathname, href) ? "is-active" : undefined}
              onClick={() => setMenu(false)}
            >
              {s.name}
            </Link>
          );
        })}
        <Link
          href="/esportes"
          className={linkActive(pathname, "/esportes") ? "is-active" : undefined}
          onClick={() => setMenu(false)}
        >
          Esportes
        </Link>
        <Search/>
      </nav>
      <div className="header-actions">
        <button
          aria-label={dark ? "Usar tema claro" : "Usar tema escuro"}
          onClick={() => setTheme(dark ? "light" : "dark")}
        >
          {dark ? <Sun/> : <Moon/>}
        </button>
        <button
          className="menu-button"
          onClick={() => setMenu((x) => !x)}
          aria-label={menu ? "Fechar menu" : "Abrir menu"}
        >
          {menu ? <X/> : <Menu/>}
        </button>
      </div>
    </header>
  );
}
