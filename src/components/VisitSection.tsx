import { mapsLink, site } from "@/lib/site";
import { ClockIcon, MailIcon, PhoneIcon, PinIcon } from "./Icons";
import { MapEmbed } from "./MapEmbed";
import { OpeningHours } from "./OpeningHours";

export function VisitSection({ title = "Besuchen Sie uns in Jülich" }: { title?: string }) {
  return (
    <section className="section" aria-labelledby="visit-title">
      <div className="container-page grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-stretch">
        <div>
          <h2 id="visit-title" className="wide text-2xl md:text-[1.75rem]">{title}</h2>
          <div className="mt-6 space-y-4 text-sm">
            <div className="flex gap-4">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[3px] bg-surface text-slate"><PinIcon /></span>
              <div>
                <p className="font-medium">{site.address.street}</p>
                <p className="text-muted">{site.address.zip} {site.address.city}</p>
                <a href={mapsLink} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-sm font-medium text-slate underline underline-offset-4 hover:text-ink">
                  Route planen
                </a>
              </div>
            </div>
            <div className="flex gap-4">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[3px] bg-surface text-slate"><ClockIcon /></span>
              <div className="w-full max-w-sm">
                <OpeningHours />
              </div>
            </div>
            <div className="flex gap-4">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[3px] bg-surface text-slate"><PhoneIcon /></span>
              <div>
                <a href={site.phoneHref} className="num font-medium hover:underline">{site.phone}</a>
              </div>
            </div>
            <div className="flex gap-4">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[3px] bg-surface text-slate"><MailIcon /></span>
              <a href={`mailto:${site.email}`} className="self-center break-all font-medium hover:underline">{site.email}</a>
            </div>
          </div>
        </div>
        <MapEmbed className="min-h-[300px] lg:min-h-full" />
      </div>
    </section>
  );
}
