import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { AnkaufForm } from "@/components/forms/AnkaufForm";
import { JsonLd } from "@/lib/jsonld";
import { PhoneIcon } from "@/components/Icons";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Wir kaufen Ihr Auto – Autoankauf in Jülich",
  description: `Verkaufen Sie Ihr Auto an ${site.name}: Daten und Fotos online senden, unverbindliches Angebot erhalten, schnell und fair abwickeln.`,
  alternates: { canonical: "/ankauf" },
};

const steps = [
  { title: "Angaben senden", text: "Daten und Fotos, in wenigen Minuten." },
  { title: "Angebot erhalten", text: "Unverbindlich und kostenlos." },
  {
    title: "Verkaufen",
    text: "Termin vor Ort, Vertrag und Bezahlung bei uns.",
  },
];

const faq = [
  {
    q: "Ist das Angebot verbindlich?",
    a: "Nein. Unser Angebot ist unverbindlich und für Sie kostenlos. Den endgültigen Preis bestätigen wir nach einer kurzen Besichtigung vor Ort.",
  },
  {
    q: "Welche Unterlagen brauche ich?",
    a: "Zulassungsbescheinigung Teil I und II, Ihren Personalausweis, alle Schlüssel sowie, falls vorhanden, Serviceheft und HU-Bericht.",
  },
  {
    q: "Kaufen Sie auch Autos mit Schäden oder hoher Laufleistung?",
    a: "Ja, sprechen Sie uns an. Beschreiben Sie Schäden möglichst ehrlich, dann wird unser Angebot genauer.",
  },
  {
    q: "Kann ich mein Auto in Zahlung geben?",
    a: "Ja. Wenn Sie bei uns ein Fahrzeug kaufen, rechnen wir Ihr bisheriges Auto direkt an.",
  },
];

export default function AnkaufPage() {
  return (
    <>
      <section className="bg-surface border-b border-line text-ink">
        <div className="container-page py-5 md:py-6">
          <Breadcrumbs items={[{ name: "Wir kaufen Ihr Auto", href: "/ankauf" }]} />
          <h1 className="mt-1 wide text-[1.6rem] leading-tight text-ink md:text-[2.1rem]">Wir kaufen Ihr Auto</h1>
          <p className="mt-1 max-w-xl text-balance text-[0.9rem] text-ink/75">Daten und Fotos senden, unverbindliches Angebot erhalten.</p>
        </div>
      </section>

      <section className="py-8 md:py-10">
        <div className="container-page grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-12">
          <div className="min-w-0">
            <AnkaufForm />
          </div>

          <aside
            className="space-y-4"
            aria-label="So funktioniert der Ankauf"
          >
            <div className="bg-deep rounded-[var(--radius-card)] p-5 text-white">
              <h2 className="text-base font-medium text-white">
                So läuft es ab
              </h2>
              <ol className="relative mt-4 space-y-4 before:absolute before:bottom-2 before:left-[0.6875rem] before:top-2 before:w-px before:bg-white/20">
                {steps.map((s, i) => (
                  <li key={s.title} className="relative flex gap-3">
                    <span className="relative grid h-[1.375rem] w-[1.375rem] shrink-0 place-items-center rounded-full border border-accent bg-[#2a2d38] text-[0.7rem] text-accent">
                      {i + 1}
                    </span>
                    <div>
                      <h3 className="text-sm font-medium text-white">
                        {s.title}
                      </h3>
                      <p className="mt-0.5 text-xs text-white/70">{s.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <a
                href={site.phoneHref}
                className="mt-5 flex items-center gap-3 border-t border-white/15 pt-4 text-sm text-white/90 hover:text-white"
              >
                <PhoneIcon className="h-4 w-4 text-accent" />
                <span>
                  <span className="block text-xs text-white/65">
                    Lieber direkt sprechen?
                  </span>
                  {site.phone}
                </span>
              </a>
            </div>

            <div className="rounded-[var(--radius-card)] border border-line bg-surface p-5">
              <h2 className="text-base font-medium">Häufige Fragen</h2>
              <div className="mt-2 divide-y divide-line">
                {faq.map((f) => (
                  <details key={f.q} className="group py-3">
                    <summary className="flex cursor-pointer list-none items-start justify-between gap-3 text-sm font-medium [&::-webkit-details-marker]:hidden">
                      {f.q}
                      <span
                        className="mt-0.5 text-muted transition group-open:rotate-45"
                        aria-hidden="true"
                      >
                        +
                      </span>
                    </summary>
                    <p className="mt-1.5 text-xs leading-relaxed text-ink/75">
                      {f.a}
                    </p>
                  </details>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </section>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faq.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }}
      />
    </>
  );
}
