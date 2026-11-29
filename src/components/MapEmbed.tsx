"use client";

import { useState } from "react";
import { useConsent } from "@/lib/consent";
import { mapsLink, site } from "@/lib/site";

const didot = { fontFamily: "var(--font-didot), Didot, 'Bodoni 72', serif" } as const;
const routeLink = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(site.mapsQuery)}&destination_place_id=${site.googlePlaceId}`;
/** Pixels cut off the top of the Google embed, to hide Google's own place card. */
const CROP = 170;

function Pin({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </svg>
  );
}

export function MapEmbed({ className = "" }: { className?: string }) {
  const consent = useConsent();
  const [clicked, setClicked] = useState(false);
  const load = clicked || consent?.externalMedia === true;

  return (
    <div
      className={`flex flex-col overflow-hidden rounded-[10px] border border-line bg-white shadow-[0_20px_50px_-28px_rgb(31_41_51/0.55)] ${className}`}
    >
      <div className="group relative isolate min-h-[300px] flex-1 overflow-hidden bg-surface">
        {load ? (
          <iframe
            title={`Karte: ${site.name}`}
            src={`https://www.google.com/maps?q=${encodeURIComponent(site.mapsQuery)}&output=embed&hl=de&z=16`}
            className="absolute inset-x-0 w-full border-0 [filter:saturate(0.35)_contrast(1.03)] transition-[filter] duration-500 group-hover:[filter:saturate(0.9)] motion-reduce:transition-none"
            style={{ top: -CROP, height: `calc(100% + ${CROP}px)` }}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        ) : (
          <div className="bg-deep absolute inset-0 flex flex-col items-center justify-center gap-4 overflow-hidden p-6 text-center text-white">
            <svg className="absolute inset-0 -z-10 h-full w-full opacity-[0.07]" aria-hidden="true">
              <defs>
                <pattern id="map-grid" width="36" height="36" patternUnits="userSpaceOnUse">
                  <path d="M36 0H0V36" fill="none" stroke="white" strokeWidth="1" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#map-grid)" />
            </svg>
            <span className="grid h-14 w-14 place-items-center rounded-full bg-accent/15 text-accent ring-1 ring-accent/40">
              <Pin className="h-7 w-7" />
            </span>
            <p className="max-w-sm text-[0.82rem] leading-relaxed text-white/70">
              Beim Laden der Karte wird eine Verbindung zu Google Maps hergestellt und Ihre IP-Adresse an Google übertragen.
            </p>
            <button type="button" className="btn-primary px-6" onClick={() => setClicked(true)}>
              Karte laden
            </button>
          </div>
        )}
      </div>
      <AddressCard />
    </div>
  );
}

function AddressCard() {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2.5 border-t border-line px-4 py-2.5">
      <svg viewBox="0 0 24 34" className="h-8 w-[1.4rem] shrink-0 drop-shadow-[0_2px_2px_rgb(0_0_0/0.25)]" aria-hidden="true">
        <path d="M12 0C5.4 0 0 5.2 0 11.7 0 20.4 12 34 12 34s12-13.6 12-22.3C24 5.2 18.6 0 12 0Z" fill="#EA4335" />
        <path d="M12 .8C5.9.8 .8 5.7.8 11.7c0 7.9 10.3 20.2 11.2 21.2.9-1 11.2-13.3 11.2-21.2C23.2 5.7 18.1.8 12 .8Z" fill="none" stroke="#B31412" strokeWidth="1" />
        <circle cx="12" cy="11.8" r="4.2" fill="#7A0F0A" />
      </svg>
      <div className="min-w-0 flex-1">
        <p className="text-[1.02rem] leading-none text-ink" style={didot}>{site.name}</p>
        <p className="mt-1 text-[0.78rem] leading-none text-muted">
          {site.address.street}, {site.address.zip} {site.address.city}
        </p>
      </div>
      <div className="flex shrink-0 gap-1">
        <a href={routeLink} target="_blank" rel="noopener noreferrer" className="inline-flex h-7 items-center rounded-[3px] bg-accent px-2.5 text-[0.75rem] font-medium text-white transition-colors hover:bg-accent-hover">
          Route planen
        </a>
        <a href={mapsLink} target="_blank" rel="noopener noreferrer" className="inline-flex h-7 items-center rounded-[3px] border border-ink/25 px-2.5 text-[0.75rem] font-medium text-ink transition-colors hover:border-ink">
          In Google Maps
        </a>
      </div>
    </div>
  );
}
