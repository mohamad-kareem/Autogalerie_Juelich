import { site } from "./site";

export function JsonLd({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      // JSON.stringify output with "<" escaped is safe to inline
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

const dayMap: Record<number, string> = {
  0: "Sunday",
  1: "Monday",
  2: "Tuesday",
  3: "Wednesday",
  4: "Thursday",
  5: "Friday",
  6: "Saturday",
};

export function dealerJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "AutoDealer",
    "@id": `${site.url}/#dealer`,
    name: site.name,
    url: site.url,
    telephone: site.phone,
    email: site.email,
    logo: `${site.url}/icons/icon-512.png`,
    image: `${site.url}/opengraph-image`,
    priceRange: "€€",
    vatID: site.vatId,
    address: {
      "@type": "PostalAddress",
      streetAddress: site.address.street,
      postalCode: site.address.zip,
      addressLocality: site.address.city,
      addressCountry: site.address.country,
    },
    openingHoursSpecification: site.hours
      .filter((h) => "opens" in h)
      .map((h) => ({
        "@type": "OpeningHoursSpecification",
        dayOfWeek: (h.dayIdx as readonly number[]).map((d) => dayMap[d]),
        opens: "opens" in h ? h.opens : undefined,
        closes: "closes" in h ? h.closes : undefined,
      })),
  };
}
