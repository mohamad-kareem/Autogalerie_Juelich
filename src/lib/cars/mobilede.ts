import "server-only";
import type { Car } from "./types";
import {
  categoryLabels,
  climatisationLabels,
  colorLabels,
  doorLabels,
  emissionLabels,
  featureLabels,
  fuelLabels,
  gearboxLabels,
  label,
  parkingSensorLabels,
} from "./labels";
import { slugify } from "../format";

/* eslint-disable @typescript-eslint/no-explicit-any */

export function mobileDeConfigured(): boolean {
  return Boolean(
    process.env.MOBILE_DE_SELLER_ID && process.env.MOBILE_DE_USERNAME && process.env.MOBILE_DE_PASSWORD,
  );
}

/**
 * Loads all ads of the dealer from the mobile.de Seller API.
 * Docs: https://services.mobile.de/manual/seller-api.html
 * Runs on the server only; credentials come from env.
 */
export async function fetchMobileDeAds(): Promise<Car[]> {
  const base = (process.env.MOBILE_DE_API_URL || "https://services.mobile.de").replace(/\/$/, "");
  const sellerId = process.env.MOBILE_DE_SELLER_ID!;
  const auth = Buffer.from(`${process.env.MOBILE_DE_USERNAME}:${process.env.MOBILE_DE_PASSWORD}`).toString("base64");

  const res = await fetch(`${base}/seller-api/sellers/${encodeURIComponent(sellerId)}/ads`, {
    headers: {
      Authorization: `Basic ${auth}`,
      Accept: "application/vnd.de.mobile.api+json",
      "Accept-Language": "de",
    },
    cache: "no-store",
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) {
    throw new Error(`mobile.de Seller API antwortete mit ${res.status}`);
  }
  const data: any = await res.json();
  const ads: any[] = Array.isArray(data) ? data : (data?.ads ?? data?.items ?? []);
  return ads
    .filter((ad) => !ad?.vehicleClass || ad.vehicleClass === "Car")
    .map(normalizeAd)
    .filter((car): car is Car => car !== null);
}

function num(v: unknown): number | null {
  if (v == null || v === "") return null;
  const n = typeof v === "number" ? v : Number(String(v).replace(",", "."));
  return Number.isFinite(n) ? n : null;
}

/** "201905", "2019-05", "2019-05-01", "05/2019" or "05.2019" → { text: "05/2019", year: 2019 } */
function parseYearMonth(v: unknown): { text: string; year: number } | null {
  if (typeof v !== "string") return null;
  const t = v.trim();
  const iso = t.match(/^(\d{4})-?(\d{2})/);
  if (iso) return { text: `${iso[2]}/${iso[1]}`, year: Number(iso[1]) };
  const de = t.match(/^(\d{1,2})[./](\d{4})/);
  if (de) return { text: `${de[1].padStart(2, "0")}/${de[2]}`, year: Number(de[2]) };
  return null;
}

/** Fallback when the ad has no HU field: "TÜV/AU bis 06/2028", "HU neu bis 6.2028" in the description. */
function huFromText(text: unknown): string | null {
  if (typeof text !== "string") return null;
  const m = text.match(/(?:TÜV|HU)(?:\s*\/\s*AU)?[^0-9\n]{0,15}?(\d{1,2})\s*[./]\s*(\d{4})/i);
  return m ? `${m[1].padStart(2, "0")}/${m[2]}` : null;
}

export function normalizeAd(ad: any): Car | null {
  const id = String(ad?.mobileAdId ?? ad?.id ?? "").trim();
  const make = String(ad?.make ?? "").trim();
  const model = String(ad?.model ?? "").trim();
  const price = num(ad?.price?.consumerPriceGross ?? ad?.price?.consumerPrice?.amount ?? ad?.price);
  if (!id || !make || price == null) return null;

  const variant = String(ad?.modelDescription ?? "").trim();
  const reg = parseYearMonth(ad?.firstRegistration);
  const hu = parseYearMonth(ad?.nextInspection ?? ad?.generalInspection ?? ad?.hu);

  const features = new Set<string>();
  for (const [key, text] of Object.entries(featureLabels)) {
    if (ad?.[key] === true) features.add(text);
  }
  if (Array.isArray(ad?.features)) {
    for (const f of ad.features) {
      const key = typeof f === "string" ? f : f?.key;
      const text = typeof f === "object" && f?.["localized-label"] ? f["localized-label"] : null;
      if (text) features.add(String(text));
      else if (key) features.add(featureLabels[key] ?? label({}, key)!);
    }
  }
  const clima = label(climatisationLabels, ad?.climatisation);
  if (clima) features.add(clima);
  if (Array.isArray(ad?.parkingAssistants)) {
    for (const p of ad.parkingAssistants) {
      const t = label(parkingSensorLabels, p);
      if (t) features.add(t);
    }
  }

  const images: string[] = Array.isArray(ad?.images)
    ? ad.images
        .map((img: any) => (typeof img === "string" ? img : (img?.ref ?? img?.uri ?? img?.url ?? null)))
        .filter((u: unknown): u is string => typeof u === "string" && u.startsWith("http"))
        .map((u: string) => u.replace(/^http:/, "https:"))
    : [];

  const consumptions = ad?.consumptions ?? ad?.wltpValues ?? null;
  const combined = num(consumptions?.combined ?? consumptions?.consumptionCombined ?? ad?.combinedConsumption);
  const power = num(ad?.combinedPowerConsumption);
  const co2 = num(ad?.emissions?.combined?.co2 ?? consumptions?.co2Emission ?? ad?.co2Emission);
  const isElectric = ad?.fuel === "ELECTRICITY";

  const vatRate = num(ad?.price?.vatRate);
  const title = [make, variant || model].filter(Boolean).join(" ");

  return {
    id,
    slug: `${slugify(`${make} ${variant || model}`)}-${id}`,
    make,
    model,
    variant,
    title,
    price,
    vatDeductible: vatRate != null && vatRate > 0,
    firstRegistration: reg?.text ?? null,
    year: reg?.year ?? null,
    mileage: num(ad?.mileage),
    powerKw: num(ad?.power),
    fuel: label(fuelLabels, ad?.fuel),
    gearbox: label(gearboxLabels, ad?.gearbox),
    category: label(categoryLabels, ad?.category),
    color: label(colorLabels, ad?.exteriorColor),
    doors: label(doorLabels, ad?.doors),
    seats: num(ad?.numSeats),
    owners: num(ad?.numberOfPreviousOwners),
    cubicCapacity: num(ad?.cubicCapacity),
    emissionClass: label(emissionLabels, ad?.emissionClass),
    huUntil: hu?.text ?? huFromText(ad?.description),
    // mobile.de sends warranty as a boolean flag; some feeds list it as feature "WARRANTY".
    warranty:
      ad?.warranty === true ||
      ad?.warranty === "true" ||
      (Array.isArray(ad?.features) && ad.features.some((f: any) => (typeof f === "string" ? f : f?.key) === "WARRANTY")),
    accidentFree: ad?.damageUnrepaired === true ? false : ad?.accidentDamaged === true ? false : ad?.accidentDamaged === false ? true : null,
    consumption: isElectric
      ? power != null
        ? `${String(power).replace(".", ",")} kWh/100 km (komb.)`
        : null
      : combined != null
        ? `${String(combined).replace(".", ",")} l/100 km (komb.)`
        : null,
    co2: co2 != null ? `${co2} g/km (komb.)` : null,
    efficiencyClass: typeof ad?.efficiencyClass === "string" ? ad.efficiencyClass : (ad?.co2Class ?? null),
    description: typeof ad?.description === "string" ? cleanDescription(ad.description) : "",
    features: [...features].sort((a, b) => a.localeCompare(b, "de")),
    images,
    createdAt: ad?.creationDate ?? ad?.creationTime ?? null,
    mobileUrl: typeof ad?.detailPageUrl === "string" ? ad.detailPageUrl : null,
  };
}

/** mobile.de descriptions use "\\" as line break and may contain simple markup. */
function cleanDescription(text: string): string {
  return text
    .replace(/\\\\/g, "\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    // "----Ausstattung:" → own line (rendered as a sub-heading)
    .replace(/\s*-{3,}\s*/g, "\n----")
    // "Ausstattung:* Navi* Klima" → one "* item" per line (rendered as bullet points); "**bold**" is left alone
    .replace(/([^\n*])[ \t]*\*(?!\*)[ \t]*(?=\S)/g, "$1\n* ")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
