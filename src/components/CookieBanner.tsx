"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { saveConsent, useConsent } from "@/lib/consent";
import { Switch } from "./forms/Choice";

export function CookieBanner() {
  const consent = useConsent();
  const [forced, setForced] = useState(false);
  const [settings, setSettings] = useState(false);
  const [media, setMedia] = useState(false);
  // slide-in / slide-out animation state
  const [entered, setEntered] = useState(false);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const open = () => {
      setForced(true);
      setSettings(true);
    };
    window.addEventListener("ag-consent-open", open);
    return () => window.removeEventListener("ag-consent-open", open);
  }, []);

  const show = consent === null || forced;

  useEffect(() => {
    if (!show) return;
    // two frames so the browser paints the hidden state before sliding in
    let r2 = 0;
    const r1 = requestAnimationFrame(() => {
      r2 = requestAnimationFrame(() => setEntered(true));
    });
    return () => {
      cancelAnimationFrame(r1);
      cancelAnimationFrame(r2);
    };
  }, [show]);

  if (!show) return null;

  const decide = (externalMedia: boolean) => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setLeaving(true);
    window.setTimeout(
      () => {
        saveConsent(externalMedia);
        setForced(false);
        setSettings(false);
        setLeaving(false);
        setEntered(false);
      },
      reduced ? 0 : 470,
    );
  };
  const visible = entered && !leaving;

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="cookie-title"
      className={`fixed inset-x-0 bottom-0 z-50 bg-deep border-t-2 border-accent text-white shadow-[0_-14px_40px_-16px_rgb(31_41_51/0.45)] transition-transform motion-reduce:transition-none ${
        visible
          ? "translate-y-0 duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          : // slides fully off the bottom edge (extra 48px hides the shadow too)
            "translate-y-[calc(100%+48px)] duration-[450ms] ease-[cubic-bezier(0.55,0,0.75,0.2)]"
      }`}
    >
      <div className="container-page py-4 md:py-5">
        <div className={`flex flex-col gap-4 lg:flex-row lg:justify-between lg:gap-12 ${settings ? "lg:items-start" : "lg:items-center"}`}>
          <div className="max-w-3xl">
            <h2 id="cookie-title" className="text-[0.95rem] font-medium text-white">Datenschutz-Einstellungen</h2>
            <p className="mt-1 text-xs leading-relaxed text-white/75">
              Wir verwenden nur technisch notwendige Speicherfunktionen. Externe Inhalte wie Google Maps laden wir erst nach
              Ihrer Zustimmung. Ihre Auswahl können Sie jederzeit im Footer unter „Cookie-Einstellungen“ ändern. Mehr dazu in
              der{" "}
              <Link href="/datenschutz" className="font-medium text-white underline underline-offset-2 hover:text-accent">
                Datenschutzerklärung
              </Link>
              .
            </p>
            {/* settings panel: expands smoothly below the bar */}
            <div
              className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none ${
                settings ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
              }`}
              inert={!settings}
            >
              <div className="overflow-hidden">
                <fieldset className="mt-3 border-t border-white/10">
                  <legend className="sr-only">Kategorien</legend>
                  <label className="flex items-center justify-between gap-6 border-b border-white/10 py-3.5">
                    <span>
                      <span className="flex items-center gap-2 text-sm font-medium text-white">
                        Notwendig
                        <span className="rounded-full border border-white/20 px-2 py-px text-[0.62rem] uppercase tracking-[0.12em] text-white/70">Immer aktiv</span>
                      </span>
                      <span className="mt-1 block text-xs leading-relaxed text-white/65">Speichert nur Ihre Auswahl in diesem Hinweis.</span>
                    </span>
                    <input type="checkbox" checked disabled readOnly className="peer sr-only" />
                    <Switch />
                  </label>
                  <label className="flex cursor-pointer items-center justify-between gap-6 py-3.5">
                    <span>
                      <span className="block text-sm font-medium text-white">Externe Medien</span>
                      <span className="mt-1 block text-xs leading-relaxed text-white/65">Google Maps (Google Ireland Ltd.). Dabei wird Ihre IP-Adresse an Google übertragen.</span>
                    </span>
                    <input type="checkbox" checked={media} onChange={(e) => setMedia(e.target.checked)} className="peer sr-only" />
                    <Switch />
                  </label>
                </fieldset>
              </div>
            </div>
          </div>

          <div className="grid shrink-0 gap-2 sm:grid-cols-3 lg:w-[540px]">
            {settings ? (
              <button type="button" className="btn-light w-full" onClick={() => decide(media)}>
                Auswahl speichern
              </button>
            ) : (
              <button type="button" className="btn-light w-full" onClick={() => setSettings(true)}>
                Einstellungen
              </button>
            )}
            <button type="button" className="btn-light w-full" onClick={() => decide(false)}>
              Nur notwendige
            </button>
            <button type="button" className="btn-light w-full" onClick={() => decide(true)}>
              Alle akzeptieren
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
