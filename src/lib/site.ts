export const site = {
  name: "Autogalerie Jülich",
  shortName: "Autogalerie",
  owner: "Hussein Karim",
  description:
    "Geprüfte Gebrauchtwagen in Jülich: faire Preise, ehrliche Beratung, Finanzierung und Inzahlungnahme. Jetzt Bestand ansehen oder Ihr Auto verkaufen.",
  // The site's address, in ONE place. SITE_URL (Vercel variable) wins; without it the live site uses the
  // official domain, and previews / local development use their own address.
  url: (
    process.env.SITE_URL ||
    (process.env.VERCEL_ENV === "production" || (!process.env.VERCEL && process.env.NODE_ENV === "production")
      ? "https://www.autogaleriejuelich.de"
      : process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : "http://localhost:3000")
  ).replace(/\/$/, ""),
  email: "autogalerie.juelich@web.de",
  phone: "+49 1523 4205041",
  phoneHref: "tel:+4915234205041",
  vatId: "DE 305423608",
  address: {
    street: "Alte Dürenerstraße 4",
    zip: "52428",
    city: "Jülich",
    country: "DE",
  },
  googlePlaceId: process.env.GOOGLE_PLACE_ID || "ChIJ-bd_QQBdv0cR5VDlj2rDB8U",
  mapsQuery: "Autogalerie Jülich, Alte Dürenerstraße 4, 52428 Jülich",
  // 0 = Sonntag … 6 = Samstag
  hours: [
    { days: "Montag – Freitag", dayIdx: [1, 2, 3, 4, 5], time: "10:00 – 18:00 Uhr", opens: "10:00", closes: "18:00" },
    { days: "Samstag", dayIdx: [6], time: "10:00 – 15:00 Uhr", opens: "10:00", closes: "15:00" },
    { days: "Sonntag", dayIdx: [0], time: "Nach Vereinbarung" },
  ],
} as const;

/**
 * Optional own photos for the Startseite slider (lot, showroom, team), e.g. "/hero/hof-1.jpg".
 * Put the files into /public/hero/. If empty, the slider uses the first photos of the current stock.
 */
/**
 * Width / height of the hero photos. When set, the whole photo is shown uncropped on desktop
 * (use it for photos with text in them). Set to undefined for normal photos (full screen).
 */
export const heroAspect: number | undefined = 2010 / 782;

/** true when the hero photo already contains its own headline: ours then only stays for screen readers on desktop. */
export const heroTextInImage = true;

export const heroImages: {
  src: string;
  alt: string;
  position?: string;
  desktopPosition?: string;
  overlay?: { title: string; subtitle?: string; tagline?: string };
}[] = [
  { src: "/hero/hero-volvo.jpg", alt: "Schwarzer Volvo V40 vor einem modernen Gebäude", position: "92% center", desktopPosition: "70% center", overlay: { title: "Einsteigen und losfahren", subtitle: "Gebrauchtwagen", tagline: "Geprüfte Qualität. Faire Preise." } },
  { src: "/hero/hero-dacia.jpg", alt: "Weißer Dacia Sandero Stepway vor einem modernen Gebäude", position: "92% center", desktopPosition: "70% center", overlay: { title: "Einsteigen und losfahren", subtitle: "Gebrauchtwagen", tagline: "Geprüfte Qualität. Faire Preise." } },
];

export const serviceLinks = [
  { href: "/finanzierung", label: "Finanzierung", text: "Laufzeiten von 12 bis 84 Monaten" },
  { href: "/garantie", label: "CarGarantie®", text: "12, 24 oder 36 Monate Schutz" },
] as const;

/** Main menu. "Service" opens a dropdown with serviceLinks. */
export const nav = [
  { href: "/fahrzeuge", label: "Fahrzeuge" },
  { href: "#service", label: "Service" },
  { href: "/ankauf", label: "Wir kaufen Ihr Auto" },
  { href: "/kontakt", label: "Kontakt" },
] as const;

/** Footer column "Rechtliches". Cookie-Einstellungen sits in the footer's bottom bar. */
export const legalNav = [
  { href: "/kontakt", label: "Kontakt" },
  { href: "/impressum", label: "Impressum" },
  { href: "/datenschutz", label: "Datenschutz" },
] as const;

export const mapsLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.mapsQuery)}`;
