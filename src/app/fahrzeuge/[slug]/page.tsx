import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CarCard } from "@/components/CarCard";
import { Description, descriptionPlain } from "@/components/Description";
import { Gallery } from "@/components/Gallery";
import { InquiryForm } from "@/components/forms/InquiryForm";
import { BoltIcon, CalendarIcon, CheckIcon, FuelIcon, GaugeIcon, GearIcon, PhoneIcon, ShieldIcon } from "@/components/Icons";
import { getCarBySlug, getSimilarCars, getStock, type Car } from "@/lib/cars";
import { carImage, formatKm, formatNumber, formatPower, formatPrice } from "@/lib/format";
import { JsonLd } from "@/lib/jsonld";
import { site } from "@/lib/site";

export async function generateStaticParams() {
  const { cars } = await getStock();
  return cars.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/fahrzeuge/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const car = await getCarBySlug(slug);
  if (!car) return { title: "Fahrzeug nicht mehr verfügbar", robots: { index: false } };
  const facts = [car.firstRegistration && `EZ ${car.firstRegistration}`, car.mileage != null && formatKm(car.mileage), car.fuel, car.gearbox]
    .filter(Boolean)
    .join(", ");
  const title = `${car.title} – ${formatPrice(car.price)}`;
  const { sample } = await getStock();
  return {
    title,
    // Sample cars (shown while mobile.de is not connected) must never reach Google.
    ...(sample ? { robots: { index: false } } : {}),
    description: `${car.title}: ${facts}. Jetzt bei ${site.name} ansehen, Probefahrt vereinbaren oder Finanzierung anfragen.`,
    alternates: { canonical: `/fahrzeuge/${car.slug}` },
    openGraph: {
      title,
      type: "website",
      url: `/fahrzeuge/${car.slug}`,
      images: car.images[0] ? [{ url: carImage(car.images[0], 1024), width: 1024, height: 768, alt: car.title }] : undefined,
    },
  };
}

export default function CarPage(props: PageProps<"/fahrzeuge/[slug]">) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <CarDetails params={props.params} />
    </Suspense>
  );
}

async function CarDetails({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const car = await getCarBySlug(slug);
  if (!car) notFound();
  const similar = await getSimilarCars(car);

  const keyFacts = [
    { icon: CalendarIcon, label: "Erstzulassung", value: car.firstRegistration ?? "–" },
    { icon: GaugeIcon, label: "Kilometerstand", value: formatKm(car.mileage) },
    { icon: BoltIcon, label: "Leistung", value: formatPower(car.powerKw) },
    { icon: FuelIcon, label: "Kraftstoff", value: car.fuel ?? "–" },
    { icon: GearIcon, label: "Getriebe", value: car.gearbox ?? "–" },
    { icon: CheckIcon, label: "TÜV (HU) bis", value: car.huUntil ?? "–" },
  ];

  const details: [string, string | null][] = [
    ["Kategorie", car.category],
    ["Farbe", car.color],
    ["Türen", car.doors],
    ["Sitzplätze", car.seats != null ? String(car.seats) : null],
    ["Fahrzeughalter", car.owners != null ? String(car.owners) : null],
    ["Hubraum", car.cubicCapacity ? `${formatNumber(car.cubicCapacity)} cm³` : null],
    ["Schadstoffklasse", car.emissionClass],
    ["Unfallfrei", car.accidentFree == null ? null : car.accidentFree ? "Ja" : "Nein"],
  ];
  const visibleDetails = details.filter(([, v]) => v);
  const envkv: [string, string | null][] = [
    ["Verbrauch", car.consumption],
    ["CO₂-Emissionen", car.co2],
    ["CO₂-Klasse", car.efficiencyClass],
  ];
  const visibleEnvkv = envkv.filter(([, v]) => v);

  return (
    <>
      <div className="border-b border-line bg-surface">
        <nav aria-label="Brotkrumen" className="container-page py-2.5 text-xs text-ink/75">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li><Link href="/" className="hover:text-ink">Startseite</Link></li>
            <li aria-hidden="true"><svg viewBox="0 0 6 10" className="h-2 w-1.5 text-accent"><path d="M1 1l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" /></svg></li>
            <li><Link href="/fahrzeuge" className="hover:text-ink">Fahrzeuge</Link></li>
            <li aria-hidden="true"><svg viewBox="0 0 6 10" className="h-2 w-1.5 text-accent"><path d="M1 1l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" /></svg></li>
            <li aria-current="page" className="font-medium text-ink">{car.make} {car.model}</li>
          </ol>
        </nav>
      </div>

      <div className="container-page grid gap-8 py-6 md:py-8 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0">
          <Gallery images={car.images} title={car.title} />

          <div className="mt-8 lg:hidden">
            <TitleBlock car={car} />
          </div>

          <section aria-labelledby="facts-title" className="mt-8">
            <h2 id="facts-title" className="text-lg font-medium">Eckdaten</h2>
            {/* one panel, 3 × 2, hairline dividers */}
            <ul className="mt-3 grid grid-cols-2 gap-px overflow-hidden rounded-[3px] border border-line bg-line sm:grid-cols-3">
              {keyFacts.map(({ icon: Icon, label, value }) => (
                <li key={label} className="flex items-start gap-3 bg-white px-4 py-3.5">
                  <Icon className="mt-0.5 h-[1.05rem] w-[1.05rem] shrink-0 text-accent" />
                  <div className="min-w-0">
                    <p className="text-[0.66rem] uppercase tracking-[0.12em] text-ink/80">{label}</p>
                    <p className="num mt-1 truncate text-[0.95rem] font-medium text-ink">{value}</p>
                  </div>
                </li>
              ))}
            </ul>
            {visibleDetails.length > 0 && (
              <dl className="mt-4 grid gap-x-8 sm:grid-cols-2">
                {visibleDetails.map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 border-b border-line py-2 text-sm">
                    <dt className="text-muted">{k}</dt>
                    <dd className="num text-right font-medium">{v}</dd>
                  </div>
                ))}
              </dl>
            )}
          </section>

          {car.features.length > 0 && (
            <section aria-labelledby="equip-title" className="mt-8">
              <h2 id="equip-title" className="text-lg font-medium">Ausstattung</h2>
              <Equipment features={car.features} />
            </section>
          )}

          {car.description && (
            <section aria-labelledby="desc-title" className="mt-8">
              <h2 id="desc-title" className="text-lg font-medium">Beschreibung</h2>
              <Description text={car.description} />
            </section>
          )}

          {visibleEnvkv.length > 0 && (
            <section aria-labelledby="env-title" className="mt-8 rounded-[3px] border border-line p-4">
              <h2 id="env-title" className="text-sm font-medium">Verbrauch und Emissionen</h2>
              <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-3">
                {visibleEnvkv.map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-muted">{k}</dt>
                    <dd className="num font-medium">{v}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-3 text-xs text-muted">Werte gemäß Herstellerangaben (WLTP bzw. NEFZ), sofern verfügbar.</p>
            </section>
          )}

          <section id="anfrage" aria-labelledby="inq-title" className="mt-8 scroll-mt-20 rounded-[var(--radius-card)] border border-line bg-surface p-4 sm:p-6">
            <h2 id="inq-title" className="text-lg font-medium">Anfrage zu diesem Fahrzeug</h2>
            <p className="mt-1 text-sm text-ink/75">Fragen, Probefahrt oder Finanzierung: Wir antworten schnell und persönlich.</p>
            <div className="mt-4">
              <InquiryForm vehicleId={car.id} vehicleTitle={car.title} />
            </div>
          </section>
        </div>

        <aside className="hidden lg:block">
          <div className="sticky top-20">
            <TitleBlock car={car} />
          </div>
        </aside>
      </div>

      {similar.length > 0 && (
        <section className="section border-t border-line bg-surface" aria-labelledby="similar-title">
          <div className="container-page">
            <h2 id="similar-title" className="text-xl font-medium md:text-2xl">Ähnliche Fahrzeuge</h2>
            <ul className="mt-5 grid gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
              {similar.map((c) => (
                <li key={c.id}><CarCard car={c} /></li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <JsonLd data={carJsonLd(car)} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Startseite", item: site.url },
            { "@type": "ListItem", position: 2, name: "Fahrzeuge", item: `${site.url}/fahrzeuge` },
            { "@type": "ListItem", position: 3, name: car.title, item: `${site.url}/fahrzeuge/${car.slug}` },
          ],
        }}
      />
    </>
  );
}

function TitleBlock({ car }: { car: Car }) {
  return (
    <div className="rounded-[var(--radius-card)] border border-line bg-white p-5 lg:shadow-[0_8px_30px_-14px_rgb(31_41_51/0.18)]">
      <h1 className=" text-xl font-medium leading-tight">{car.make} {car.model}</h1>
      {car.variant && <p className="mt-0.5 text-sm text-muted">{car.variant}</p>}
      {car.warranty && (
        <Link href="/garantie" className="mt-2 inline-flex items-center gap-1.5 rounded-[3px] bg-accent px-2 py-1 text-xs font-semibold text-white hover:bg-accent-hover">
          <ShieldIcon className="h-3.5 w-3.5 text-white" />
          Mit Garantie
        </Link>
      )}
      <p className="num wide mt-4 font-display text-3xl font-semibold text-accent-hover">{formatPrice(car.price)}</p>
      <p className="mt-0.5 text-xs text-muted">{car.vatDeductible ? "inkl. 19 % MwSt., MwSt. ausweisbar" : "Differenzbesteuert nach § 25a UStG"}</p>

      <div className="mt-4 rounded-[3px] bg-surface p-3 text-xs">
        <p className="font-medium">Finanzierung möglich</p>
        <p className="mt-1 text-ink/75">Wir erstellen Ihnen gern ein individuelles Finanzierungsangebot. Fragen Sie einfach an.</p>
      </div>

      <div className="mt-4 grid gap-2">
        <a href="#anfrage" className="btn-primary w-full">Jetzt anfragen</a>
        <a href={site.phoneHref} className="btn-secondary w-full">
          <PhoneIcon className="h-4 w-4" /> <span className="num">{site.phone}</span>
        </a>
      </div>
      <ul className="mt-4 space-y-1.5 text-[0.8rem] text-ink/85">
        {["Probefahrt nach Absprache", "Inzahlungnahme möglich", `Besichtigung in ${site.address.city}`].map((t) => (
          <li key={t} className="flex items-center gap-2"><CheckIcon className="h-3.5 w-3.5 text-success" /> {t}</li>
        ))}
      </ul>
    </div>
  );
}

function Equipment({ features }: { features: string[] }) {
  const first = features.slice(0, 12);
  const rest = features.slice(12);
  const item = (f: string) => (
    <li key={f} className="flex items-start gap-2 py-1 text-sm">
      <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-success" /> {f}
    </li>
  );
  return (
    <div className="mt-3">
      <ul className="grid gap-x-6 sm:grid-cols-2 xl:grid-cols-3">{first.map(item)}</ul>
      {rest.length > 0 && (
        <details className="group mt-2">
          <summary className="cursor-pointer list-none py-2 text-sm font-medium text-slate underline underline-offset-4 hover:text-ink [&::-webkit-details-marker]:hidden">
            <span className="group-open:hidden">Alle {features.length} Ausstattungsmerkmale anzeigen</span>
            <span className="hidden group-open:inline">Weniger anzeigen</span>
          </summary>
          <ul className="grid gap-x-6 sm:grid-cols-2 xl:grid-cols-3">{rest.map(item)}</ul>
        </details>
      )}
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div className="container-page grid gap-10 py-12 lg:grid-cols-[minmax(0,1fr)_380px]" aria-busy="true" aria-label="Fahrzeug wird geladen">
      <div className="aspect-[4/3] animate-pulse rounded-[var(--radius-card)] bg-surface" />
      <div className="hidden h-96 animate-pulse rounded-[var(--radius-card)] bg-surface lg:block" />
    </div>
  );
}

function carJsonLd(car: Car) {
  return {
    "@context": "https://schema.org",
    "@type": "Car",
    name: car.title,
    brand: { "@type": "Brand", name: car.make },
    model: car.model,
    vehicleConfiguration: car.variant || undefined,
    url: `${site.url}/fahrzeuge/${car.slug}`,
    image: car.images.slice(0, 5).map((i) => carImage(i, 1024)),
    description: car.description ? descriptionPlain(car.description).slice(0, 500) : undefined,
    itemCondition: "https://schema.org/UsedCondition",
    vehicleIdentificationNumber: undefined,
    dateVehicleFirstRegistered: car.firstRegistration ? car.firstRegistration.split("/").reverse().join("-") : undefined,
    mileageFromOdometer: car.mileage != null ? { "@type": "QuantitativeValue", value: car.mileage, unitCode: "KMT" } : undefined,
    fuelType: car.fuel ?? undefined,
    vehicleTransmission: car.gearbox ?? undefined,
    bodyType: car.category ?? undefined,
    color: car.color ?? undefined,
    numberOfPreviousOwners: car.owners ?? undefined,
    vehicleEngine: car.powerKw ? { "@type": "EngineSpecification", enginePower: { "@type": "QuantitativeValue", value: car.powerKw, unitCode: "KWT" } } : undefined,
    offers: {
      "@type": "Offer",
      price: car.price,
      priceCurrency: "EUR",
      availability: "https://schema.org/InStock",
      itemCondition: "https://schema.org/UsedCondition",
      url: `${site.url}/fahrzeuge/${car.slug}`,
      seller: { "@id": `${site.url}/#dealer` },
    },
  };
}
