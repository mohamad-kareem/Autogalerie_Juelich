const eur = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
const num = new Intl.NumberFormat("de-DE");

export const formatPrice = (n: number) => eur.format(n);
export const formatKm = (n: number | null) => (n == null ? "–" : `${num.format(n)} km`);
export const formatNumber = (n: number) => num.format(n);
export const formatPower = (kw: number | null) =>
  kw == null ? "–" : `${num.format(kw)} kW (${num.format(Math.round(kw * 1.35962))} PS)`;

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/** mobile.de image URLs accept a size rule (mo-240 … mo-1600). Other URLs are returned as they are. */
export function carImage(url: string | null | undefined, size: 360 | 640 | 1024 | 1600 = 640): string {
  if (!url) return "/fahrzeug-platzhalter.svg";
  try {
    const u = new URL(url);
    if (u.hostname.endsWith("classistatic.de") || u.hostname.endsWith("mobile.de")) {
      u.searchParams.set("rule", `mo-${size}.jpg`);
      return u.toString();
    }
    return url;
  } catch {
    return url;
  }
}
