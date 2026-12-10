import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Suspense } from "react";
import { CarCard } from "@/components/CarCard";
import { StockBrowser } from "@/components/StockBrowser";
import { getStockSummaries } from "@/lib/cars";
import { JsonLd } from "@/lib/jsonld";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Fahrzeuge – Gebrauchtwagen kaufen in Jülich",
  description: `Unser aktueller Bestand: geprüfte Gebrauchtwagen bei ${site.name}. Nach Marke, Modell, Preis, Baujahr, Kilometer, Kraftstoff und Getriebe filtern.`,
  alternates: { canonical: "/fahrzeuge" },
};

export default async function StockPage() {
  const { cars, sample } = await getStockSummaries();

  return (
    <>
      <section className="bg-surface border-b border-line text-ink">
        <div className="container-page py-5 md:py-6">
          <Breadcrumbs items={[{ name: "Fahrzeuge", href: "/fahrzeuge" }]} />
          <h1 className="mt-1 wide text-[1.6rem] leading-tight text-ink md:text-[2.1rem]">Unsere Fahrzeuge</h1>
          <p className="mt-1 max-w-2xl text-balance text-[0.9rem] text-ink/75">
            Probefahrt jederzeit nach Absprache.
          </p>
          {sample && (
            <p className="mt-2 inline-block border-l-2 border-accent pl-3 text-xs text-ink/75">
              Hinweis: Es werden Beispielfahrzeuge angezeigt, bis der mobile.de-Zugang hinterlegt ist.
            </p>
          )}
        </div>
      </section>
      <div className="container-page py-6 md:py-8">
        <Suspense
          fallback={
            <ul className="grid gap-x-4 gap-y-8 sm:grid-cols-2 lg:ml-[276px] lg:grid-cols-3">
              {cars.slice(0, 6).map((c) => (
                <li key={c.id}>
                  <CarCard car={c} />
                </li>
              ))}
            </ul>
          }
        >
          <StockBrowser cars={cars} />
        </Suspense>
      </div>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          itemListElement: cars.slice(0, 50).map((c, i) => ({
            "@type": "ListItem",
            position: i + 1,
            url: `${site.url}/fahrzeuge/${c.slug}`,
            name: c.title,
          })),
        }}
      />
    </>
  );
}
