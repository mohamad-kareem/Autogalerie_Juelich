import Link from "next/link";
import { legalNav, mapsLink, site } from "@/lib/site";
import { cacheLife } from "next/cache";
import { CookieSettingsLink } from "./CookieSettingsLink";
import { MailIcon, PhoneIcon, PinIcon } from "./Icons";
import { Logo, Tick } from "./Logo";
import { OpeningHours } from "./OpeningHours";

export function Footer() {
  return (
    <footer className="bg-deep text-white">
      <div className="container-page grid gap-8 py-10 md:grid-cols-2 lg:grid-cols-4 lg:py-12">
        <div className="lg:col-span-1">
          <Logo />
          <ul className="mt-4 space-y-1.5 text-[0.8rem] text-white/80">
            {["Ehrliche Beratung", "Faire Preise"].map((t) => (
              <li key={t} className="flex items-center gap-2.5">
                <Tick />
                {t}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-xs font-medium uppercase tracking-[0.14em] text-white">Kontakt</h2>
          <ul className="mt-3 space-y-2 text-[0.8rem]">
            <li>
              <a href={site.phoneHref} className="flex items-center gap-3 text-white/80 hover:text-white">
                <PhoneIcon className="h-4 w-4 shrink-0" />
                <span className="num">{site.phone}</span>
              </a>
            </li>
            <li>
              <a href={`mailto:${site.email}`} className="flex items-center gap-3 break-all text-white/80 hover:text-white">
                <MailIcon className="h-4 w-4 shrink-0" />
                {site.email}
              </a>
            </li>
            <li>
              <a href={mapsLink} target="_blank" rel="noopener noreferrer" className="flex gap-3 text-white/80 hover:text-white">
                <PinIcon className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  {site.address.street}
                  <br />
                  {site.address.zip} {site.address.city}
                </span>
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-xs font-medium uppercase tracking-[0.14em] text-white">Rechtliches</h2>
          <ul className="mt-3 space-y-1.5 text-[0.8rem]">
            {legalNav.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="text-white/80 hover:text-white">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-xs font-medium uppercase tracking-[0.14em] text-white">Öffnungszeiten</h2>
          <div className="mt-3 max-w-xs text-[0.8rem]">
            <OpeningHours tone="light" />
          </div>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-1 py-4 text-[0.7rem] text-white/75 sm:flex-row sm:justify-between">
          <p>
            © <Year /> {site.name} · Alle Rechte vorbehalten
          </p>
          <p>
            <CookieSettingsLink />
          </p>
        </div>
      </div>
    </footer>
  );
}

/** Current year, refreshed daily from the cache (no dynamic rendering needed). */
async function Year() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}
