import type { CarSummary } from "./types";

export const PAGE_SIZE = 24;

export const sortOptions = [
  { value: "neu", label: "Neueste zuerst" },
  { value: "preis-auf", label: "Preis aufsteigend" },
  { value: "preis-ab", label: "Preis absteigend" },
  { value: "km-auf", label: "Kilometer aufsteigend" },
  { value: "ez-ab", label: "Erstzulassung absteigend" },
] as const;

export type Filters = {
  marke: string;
  modell: string;
  preisVon: number | null;
  preisBis: number | null;
  ezVon: number | null;
  ezBis: number | null;
  kmBis: number | null;
  kraftstoff: string;
  getriebe: string;
  sortierung: string;
  seite: number;
};

const n = (v: string | null) => {
  if (!v) return null;
  const x = Number(v.replace(/\./g, ""));
  return Number.isFinite(x) && x > 0 ? x : null;
};

export function parseFilters(sp: URLSearchParams): Filters {
  return {
    marke: sp.get("marke") ?? "",
    modell: sp.get("modell") ?? "",
    preisVon: n(sp.get("preis-von")),
    preisBis: n(sp.get("preis-bis")),
    ezVon: n(sp.get("ez-von")),
    ezBis: n(sp.get("ez-bis")),
    kmBis: n(sp.get("km-bis")),
    kraftstoff: sp.get("kraftstoff") ?? "",
    getriebe: sp.get("getriebe") ?? "",
    sortierung: sp.get("sortierung") ?? "neu",
    seite: Math.max(1, n(sp.get("seite")) ?? 1),
  };
}

export function filtersToParams(f: Partial<Filters>): URLSearchParams {
  const p = new URLSearchParams();
  if (f.marke) p.set("marke", f.marke);
  if (f.modell) p.set("modell", f.modell);
  if (f.preisVon) p.set("preis-von", String(f.preisVon));
  if (f.preisBis) p.set("preis-bis", String(f.preisBis));
  if (f.ezVon) p.set("ez-von", String(f.ezVon));
  if (f.ezBis) p.set("ez-bis", String(f.ezBis));
  if (f.kmBis) p.set("km-bis", String(f.kmBis));
  if (f.kraftstoff) p.set("kraftstoff", f.kraftstoff);
  if (f.getriebe) p.set("getriebe", f.getriebe);
  if (f.sortierung && f.sortierung !== "neu") p.set("sortierung", f.sortierung);
  if (f.seite && f.seite > 1) p.set("seite", String(f.seite));
  return p;
}

const eq = (a: string, b: string) => a.localeCompare(b, "de", { sensitivity: "base" }) === 0;

export function applyFilters(cars: CarSummary[], f: Filters): CarSummary[] {
  const out = cars.filter(
    (c) =>
      (!f.marke || eq(c.make, f.marke)) &&
      (!f.modell || eq(c.model, f.modell)) &&
      (!f.preisVon || c.price >= f.preisVon) &&
      (!f.preisBis || c.price <= f.preisBis) &&
      (!f.ezVon || (c.year ?? 0) >= f.ezVon) &&
      (!f.ezBis || (c.year ?? 9999) <= f.ezBis) &&
      (!f.kmBis || (c.mileage ?? Infinity) <= f.kmBis) &&
      (!f.kraftstoff || c.fuel === f.kraftstoff) &&
      (!f.getriebe || c.gearbox === f.getriebe),
  );
  const by: Record<string, (a: CarSummary, b: CarSummary) => number> = {
    neu: (a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""),
    "preis-auf": (a, b) => a.price - b.price,
    "preis-ab": (a, b) => b.price - a.price,
    "km-auf": (a, b) => (a.mileage ?? Infinity) - (b.mileage ?? Infinity),
    "ez-ab": (a, b) => (b.firstRegistration ?? "").split("/").reverse().join("").localeCompare((a.firstRegistration ?? "").split("/").reverse().join("")),
  };
  return out.sort(by[f.sortierung] ?? by.neu);
}

export function uniqueSorted(values: (string | null)[]): string[] {
  return [...new Set(values.filter((v): v is string => !!v))].sort((a, b) => a.localeCompare(b, "de"));
}

export const priceSteps = [5000, 7500, 10000, 12500, 15000, 17500, 20000, 25000, 30000, 35000, 40000, 50000, 75000];
export const kmSteps = [10000, 25000, 50000, 75000, 100000, 125000, 150000, 200000];
