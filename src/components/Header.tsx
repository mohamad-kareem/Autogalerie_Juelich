"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { nav, serviceLinks, site } from "@/lib/site";
import { CloseIcon, MenuIcon, PhoneIcon } from "./Icons";
import { Logo } from "./Logo";

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [service, setService] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  // null: let the CSS decide (first HTML). After that: is a hero photo actually visible on this page?
  // (Next keeps the previous page in the DOM, hidden, so "exists" is not enough.)
  const [hero, setHero] = useState<boolean | null>(null);
  const [lastPath, setLastPath] = useState(pathname);
  const serviceRef = useRef<HTMLLIElement>(null);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
    setService(false);
  }

  useEffect(() => {
    const check = () => {
      const visible = [...document.querySelectorAll<HTMLElement>("#hero-top")].some((el) => el.getClientRects().length > 0);
      setHero(visible);
    };
    check();
    const raf = requestAnimationFrame(check);
    const t = window.setTimeout(check, 300);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(t);
    };
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        setService(false);
      }
    };
    const onClick = (e: MouseEvent) => {
      if (serviceRef.current && !serviceRef.current.contains(e.target as Node)) setService(false);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
    };
  }, [open]);

  // "atTop": see-through over the photo. Only takes effect on pages with a hero photo (CSS in globals.css,
  // body:has(#hero-top)), so it does not depend on the URL and is right in the very first HTML.
  const atTop = !scrolled && !open;
  const serviceActive = serviceLinks.some((s) => pathname.startsWith(s.href));
  const linkCls = (active: boolean) =>
    `relative inline-flex items-center gap-1.5 py-2 text-[0.9rem] font-normal uppercase tracking-[0.16em] transition-colors hover:text-accent ${
      active ? "text-white" : "text-white/80"
    }`;

  return (
    <>
      <header
        data-top={atTop ? "true" : undefined}
        data-hero={hero === null ? undefined : String(hero)}
        className="site-header fixed inset-x-0 top-0 z-40 bg-deep text-white shadow-[0_1px_0_rgb(255_255_255/0.06)] transition-[background-color,box-shadow] duration-300"
      >
        <a href="#inhalt" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2 focus:text-ink">
          Zum Inhalt springen
        </a>
        <div className="site-header-bar container-page flex h-[4.5rem] items-center justify-between transition-[height] duration-300 md:h-20">
          <Link href="/" className="rounded-sm">
            <Logo className="origin-left scale-[1.08] md:scale-[1.15]" />
            <span className="sr-only"> – Startseite</span>
          </Link>

          <nav aria-label="Hauptnavigation" className="hidden items-center md:flex">
            <ul className="flex items-center gap-8">
              {nav.map((item) => {
                if (item.href === "#service") {
                  return (
                    <li key={item.href} ref={serviceRef} className="relative">
                      <button
                        type="button"
                        aria-expanded={service}
                        aria-controls="service-menu"
                        onClick={() => setService((v) => !v)}
                        className={linkCls(serviceActive || service)}
                      >
                        {item.label}
                        <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true" className={`transition-transform ${service ? "rotate-180" : ""}`}>
                          <path d="M2 3.5 5 6.5 8 3.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
                        </svg>
                        {(serviceActive || service) && <span className="absolute inset-x-0 -bottom-0.5 h-px bg-accent" />}
                      </button>
                      {service && (
                        <ul id="service-menu" className="absolute left-1/2 top-full mt-3 w-72 -translate-x-1/2 rounded-md bg-white p-2 text-ink shadow-[0_18px_40px_-12px_rgb(0_0_0/0.35)]">
                          {serviceLinks.map((s) => (
                            <li key={s.href}>
                              <Link href={s.href} className="block rounded-[3px] px-3 py-2.5 transition-colors hover:bg-surface hover:text-accent">
                                <span className="block text-sm font-medium">{s.label}</span>
                                <span className="block text-xs text-muted">{s.text}</span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      )}
                    </li>
                  );
                }
                const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <li key={item.href}>
                    <Link href={item.href} aria-current={active ? "page" : undefined} className={linkCls(active)}>
                      {item.label}
                      {active && <span className="absolute inset-x-0 -bottom-0.5 h-px bg-accent" />}
                    </Link>
                  </li>
                );
              })}
            </ul>
            <span className="ml-8 h-6 border-l border-white/25" aria-hidden="true" />
            <Link
              href="/kontakt?anliegen=Probefahrt#nachricht"
              className="ml-8 inline-flex h-10 items-center rounded-[3px] bg-accent px-5 text-[0.88rem] font-medium tracking-[0.02em] text-white transition-colors hover:bg-accent-hover"
            >
              Probefahrt
            </Link>
          </nav>

          <div className="flex items-center gap-1 md:hidden">
            <a href={site.phoneHref} aria-label={`Anrufen: ${site.phone}`} className="grid h-10 w-10 place-items-center rounded-sm text-white transition-colors hover:bg-white/10 hover:text-accent">
              <PhoneIcon />
            </a>
            <button
              type="button"
              aria-label={open ? "Menü schließen" : "Menü öffnen"}
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((v) => !v)}
              className="grid h-10 w-10 place-items-center rounded-sm text-white transition-colors hover:bg-white/10 hover:text-accent"
            >
              {open ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>
        </div>

        <div id="mobile-menu" hidden={!open} className="fixed inset-x-0 bottom-0 top-[4.5rem] z-40 overflow-y-auto bg-deep md:hidden">
          <nav aria-label="Mobile Navigation" className="container-page flex flex-col py-4">
            {[{ href: "/", label: "Startseite" }, { href: "/fahrzeuge", label: "Fahrzeuge" }, ...serviceLinks, { href: "/ankauf", label: "Wir kaufen Ihr Auto" }, { href: "/kontakt", label: "Kontakt" }].map((item) => (
              <Link key={item.href} href={item.href} className="border-b border-white/10 py-3.5 text-sm uppercase tracking-[0.14em] text-white/85 transition-colors hover:text-accent">
                {item.label}
              </Link>
            ))}
            <a href={site.phoneHref} className="btn-primary mt-6">
              <PhoneIcon className="h-4 w-4" /> Jetzt anrufen
            </a>
            <Link
              href="/kontakt#nachricht"
              onClick={() => setOpen(false)}
              className="mt-3 inline-flex h-11 items-center justify-center rounded-[3px] border border-white/40 px-5 text-sm font-medium text-white transition-colors hover:border-accent hover:text-accent"
            >
              Anfrage senden
            </Link>
          </nav>
        </div>
      </header>
      <div aria-hidden="true" data-hero={hero === null ? undefined : String(hero)} className="site-header-spacer h-[4.5rem] md:h-20" />
    </>
  );
}
