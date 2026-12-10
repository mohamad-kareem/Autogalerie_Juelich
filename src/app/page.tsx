import Link from "next/link";
import { Suspense } from "react";
import { CarCard } from "@/components/CarCard";
import { FeaturedRotator } from "@/components/FeaturedRotator";
import { HeroRating } from "@/components/HeroRating";
import { HeroSlider, type HeroSlide } from "@/components/HeroSlider";
import { QuickSearch } from "@/components/QuickSearch";
import { Reviews } from "@/components/Reviews";
import { didot, SectionHeading, SectionLink } from "@/components/SectionHeading";
import { getStockSummaries } from "@/lib/cars";
import { carImage, formatPrice } from "@/lib/format";
import { heroAspect, heroImages, heroTextInImage, site } from "@/lib/site";

const reasons = [
  { title: "Vor dem Verkauf durchgesehen", text: "Jedes Fahrzeug wird technisch geprüft. Was wir dabei finden, erfahren Sie vor dem Kauf." },
  { title: "Preise ohne Verhandlungsspielchen", text: "Faire Preise von Anfang an, keine versteckten Kosten. Auf Wunsch mit passender Finanzierung." },
  { title: "Ihr Auto in Zahlung", text: "Wir bewerten Ihr bisheriges Fahrzeug und rechnen es direkt beim Kauf an." },
  { title: "Ein Ansprechpartner", text: "Kein Callcenter. Sie sprechen direkt mit uns, vor und nach dem Kauf." },
];

export default async function HomePage() {
  const { cars } = await getStockSummaries();
  const featured = cars.slice(0, 12);
  const searchOptions = cars.map((c) => ({ make: c.make, model: c.model, price: c.price }));

  const slides: HeroSlide[] = heroImages.length
    ? heroImages.map((h) => ({ src: h.src, alt: h.alt, position: h.position, desktopPosition: h.desktopPosition, overlay: h.overlay }))
    : cars
        .filter((c) => c.image)
        .slice(0, 5)
        .map((c) => ({
          src: carImage(c.image, 1600),
          alt: `${c.title}, Außenansicht`,
          caption: `${c.make} ${c.model}, ${formatPrice(c.price)}`,
          href: `/fahrzeuge/${c.slug}`,
        }));

  return (
    <>
      <HeroSlider
        slides={slides}
        aspect={heroImages.length ? heroAspect : undefined}
        mobileLine="Einsteigen und losfahren."
        rating={
          <Suspense fallback={null}>
            <HeroRating />
          </Suspense>
        }
      >
        <h1 className={`${heroImages.length && heroTextInImage ? "sr-only " : ""}wide max-w-3xl text-[2rem] leading-[1.08] text-white sm:text-[2.6rem] lg:text-[3.4rem]`}>
          Gebrauchtwagen in Jülich, ehrlich verkauft.
        </h1>
        <p className={`${heroImages.length && heroTextInImage ? "hidden " : ""}mt-3 max-w-lg text-[0.95rem] text-white/80 md:text-base`}>
          {cars.length} geprüfte Fahrzeuge an der Alten Dürener Straße. Finanzierung und Inzahlungnahme aus einer Hand.
        </p>
        <div className={`${heroImages.length && heroTextInImage ? "mt-0" : "mt-7"} max-w-4xl`}>
          <QuickSearch options={searchOptions} />
        </div>
      </HeroSlider>

      <section className="section" aria-labelledby="featured-title">
        <div className="container-page">
          <SectionHeading
            id="featured-title"
            eyebrow="Aktuell auf dem Hof"
            title="Neu im Bestand"
            action={<SectionLink href="/fahrzeuge">Alle {cars.length} Fahrzeuge ansehen</SectionLink>}
          />
          <FeaturedRotator items={featured.map((car) => ({ key: car.id, node: <CarCard car={car} /> }))} />
        </div>
      </section>

      <section className="bg-deep text-white" aria-labelledby="why-title">
        <div className="container-page grid gap-8 py-12 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-14 md:py-16">
          <div>
            <SectionHeading id="why-title" eyebrow="Über uns" title="Ein kleiner Händler. Mit Absicht." tone="dark" />
            <p className="mt-4 max-w-sm text-[0.95rem] leading-relaxed text-white/75">
              Bei uns stehen ausgewählte Fahrzeuge statt Masse. Dafür kennen wir jedes Auto auf dem Hof und nehmen uns Zeit für Ihre Fragen.
            </p>
            <p className="mt-3 max-w-sm text-[0.95rem] leading-relaxed text-white/75">
              Ihr Autohaus für geprüfte Gebrauchtwagen in Jülich.{" "}
              <Link href="/finanzierung" className="text-white underline decoration-white/40 underline-offset-4 transition-colors hover:text-accent">
                Finanzierung
              </Link>
              ,{" "}
              <Link href="/garantie" className="text-white underline decoration-white/40 underline-offset-4 transition-colors hover:text-accent">
                Garantie
              </Link>{" "}
              und{" "}
              <Link href="/ankauf" className="text-white underline decoration-white/40 underline-offset-4 transition-colors hover:text-accent">
                Inzahlungnahme
              </Link>{" "}
              erhalten Sie bei uns aus einer Hand.
            </p>
          </div>
          <dl className="grid gap-x-10 sm:grid-cols-2">
            {reasons.map((r) => (
              <div key={r.title} className="border-t border-white/20 py-5">
                <dt className="text-[0.95rem] font-medium text-white">{r.title}</dt>
                <dd className="mt-1.5 text-sm leading-relaxed text-white/70">{r.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <Suspense fallback={null}>
        <Reviews />
      </Suspense>

      <section className="section bg-surface [section.bg-surface+&]:pt-0" aria-labelledby="sell-title">
        <div className="container-page">
          <div className="bg-deep relative isolate overflow-hidden rounded-[var(--radius-card)] px-6 py-12 text-white sm:px-10 md:px-14 md:py-16">
            <svg
              viewBox="0 0 25 10"
              className="absolute -right-10 top-1/2 -z-10 w-[26rem] -translate-y-1/2 text-accent opacity-[0.22] md:right-8 md:w-[24rem]"
              aria-hidden="true"
            >
              <g fill="none" stroke="currentColor" strokeWidth="0.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M1 5.4 4.3 8.6 11 1.2" />
                <path d="M14 5.4 17.3 8.6 24 1.2" />
              </g>
            </svg>
            <div className="max-w-xl">
              <h2
                id="sell-title"
                className="text-[2.1rem] leading-[1.1] text-white md:text-[2.9rem]"
                style={didot}
              >
                Sie möchten Ihr Auto verkaufen?
              </h2>
              <p className="mt-4 text-[1rem] leading-relaxed text-white/80">
                Daten und ein paar Fotos genügen. Sie bekommen ein unverbindliches Angebot, meist innerhalb eines Werktags.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
                <Link href="/ankauf" className="btn-primary px-7">Angebot anfordern</Link>
                <a href={site.phoneHref} className="num text-[0.95rem] text-white/85 underline-offset-4 hover:text-white hover:underline">
                  oder anrufen: {site.phone}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
