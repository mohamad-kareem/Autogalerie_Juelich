import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { InquiryForm } from "@/components/forms/InquiryForm";
import { MailIcon, PhoneIcon } from "@/components/Icons";
import { MapEmbed } from "@/components/MapEmbed";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Kontakt – Autohändler in Jülich",
  description: `So erreichen Sie ${site.name}: ${site.address.street}, ${site.address.zip} ${site.address.city}. Telefon ${site.phone}. Öffnungszeiten, Anfahrt und Kontaktformular.`,
  alternates: { canonical: "/kontakt" },
};

export default function KontaktPage() {
  return (
    <>
      <section className="bg-surface border-b border-line text-ink">
        <div className="container-page py-5 md:py-6">
          <div>
            <Breadcrumbs items={[{ name: "Kontakt", href: "/kontakt" }]} />
            <h1 className="mt-1 wide text-[1.6rem] leading-tight text-ink md:text-[2.1rem]">Kontakt</h1>
            <p className="mt-1 max-w-xl text-balance text-[0.9rem] text-ink/75">
              Fragen zu einem Fahrzeug, Probefahrt, Finanzierung oder Ankauf.
            </p>
          </div>
        </div>
      </section>

      <section className="container-page grid gap-8 py-10 md:py-14 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:gap-12">
        <div id="nachricht" className="scroll-mt-24">
          <h2 className="wide text-xl md:text-2xl">Nachricht senden</h2>
          <p className="mt-1 text-sm text-ink/75">Wir antworten in der Regel innerhalb eines Werktags.</p>
          <div className="mt-5">
            <InquiryForm withSubject idPrefix="kontakt" />
          </div>
        </div>
        <div className="flex flex-col">
          <h2 className="sr-only">Direkter Kontakt und Anfahrt</h2>
          <div className="grid gap-3 sm:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:grid-cols-1 xl:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
            <ContactTile href={site.phoneHref} label="Telefon / WhatsApp" value={site.phone} icon={<PhoneIcon className="h-[1.1rem] w-[1.1rem]" />} />
            <ContactTile href={`mailto:${site.email}`} label="E-Mail" value={site.email} icon={<MailIcon className="h-[1.1rem] w-[1.1rem]" />} />
          </div>
          <MapEmbed className="mt-4 min-h-[420px] flex-1" />
        </div>
      </section>
    </>
  );
}

function ContactTile({ href, label, value, icon }: { href: string; label: string; value: string; icon: React.ReactNode }) {
  return (
    <a
      href={href}
      className="group flex items-center gap-3.5 rounded-[10px] border border-line bg-white px-4 py-3.5 shadow-[0_10px_30px_-22px_rgb(31_41_51/0.55)] transition-[border-color,box-shadow] hover:border-accent/60 hover:shadow-[0_14px_34px_-20px_rgb(232_115_26/0.45)]"
    >
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-accent/10 text-accent transition-colors group-hover:bg-accent group-hover:text-white">
        {icon}
      </span>
      <span className="min-w-0">
        <span className="block text-[0.75rem] text-muted">{label}</span>
        <span className="num block truncate text-[0.95rem] font-medium text-ink">{value}</span>
      </span>
    </a>
  );
}
