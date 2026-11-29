import { z } from "zod";

// Shared between the browser (for instant feedback) and the server (authoritative check).

const trimmed = (max: number) => z.string().trim().max(max);
const email = z.string().trim().toLowerCase().max(200).pipe(z.email({ message: "Bitte geben Sie eine gültige E-Mail-Adresse ein." }));

export const spamFields = {
  /** honeypot: must stay empty */
  website: z.string().max(500).optional(),
  /** ms timestamp when the form was rendered */
  startedAt: z.number().int().positive(),
};

export const inquirySchema = z.object({
  name: trimmed(120).min(2, "Bitte geben Sie Ihren Namen ein."),
  email,
  phone: trimmed(60).optional().default(""),
  subject: trimmed(200).min(1, "Bitte wählen Sie ein Anliegen."),
  message: trimmed(5000).min(5, "Bitte schreiben Sie eine kurze Nachricht."),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().or(z.literal("")),
  time: z.string().regex(/^\d{2}:\d{2}$/).optional().or(z.literal("")),
  vehicleId: z.string().regex(/^\d{1,20}$/).optional().or(z.literal("")),
  ...spamFields,
});
export type InquiryInput = z.input<typeof inquirySchema>;

const optInt = (max: number) =>
  z
    .union([z.number(), z.string()])
    .optional()
    .transform((v) => {
      if (v === undefined || v === "") return null;
      const n = typeof v === "number" ? v : Number(String(v).replace(/[.\s]/g, "").replace(",", "."));
      return Number.isFinite(n) && n > 0 && n <= max ? Math.round(n) : NaN;
    })
    .refine((v) => v === null || !Number.isNaN(v), "Bitte eine gültige Zahl eingeben.");

export const MAX_PHOTOS = 8;
export const MAX_PHOTO_BYTES = 10 * 1024 * 1024;
export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"];

export const ankaufSchema = z.object({
  brand: trimmed(60).min(1, "Bitte geben Sie die Marke an."),
  model: trimmed(80).min(1, "Bitte geben Sie das Modell an."),
  firstRegistration: trimmed(20).optional().default(""),
  mileage: optInt(10_000_000),
  fuel: trimmed(40).optional().default(""),
  gearbox: trimmed(40).optional().default(""),
  powerPs: optInt(10_000_000),
  accidentFree: z.enum(["yes", "no", "unknown", ""]).optional().default(""),
  tuvUntil: z
    .string()
    .trim()
    .regex(/^((0?[1-9]|1[0-2])[./](\d{4})|\d{4}-\d{2})?$/, "Bitte im Format MM/JJJJ angeben.")
    .optional()
    .default("")
    .transform((v) => {
      const m = v.match(/^(\d{1,2})[./](\d{4})$/);
      return m ? `${m[2]}-${m[1].padStart(2, "0")}` : v;
    }),
  askingPrice: optInt(10_000_000),
  previousOwners: trimmed(10).optional().default(""),
  exteriorColor: trimmed(60).optional().default(""),
  description: trimmed(5000).optional().default(""),
  features: z.array(trimmed(80).min(1)).max(100).optional().default([]),
  name: trimmed(120).min(2, "Bitte geben Sie Ihren Namen ein."),
  email,
  phone: trimmed(60).optional().default(""),
  zip: trimmed(10).optional().default(""),
  photos: z.array(z.string().url()).max(MAX_PHOTOS).optional().default([]),
  ...spamFields,
});
export type AnkaufInput = z.input<typeof ankaufSchema>;

export const ankaufFeatures = [
  "Navi",
  "Klimaanlage",
  "Klimaautomatik",
  "Sitzheizung",
  "Tempomat",
  "Einparkhilfe",
  "Rückfahrkamera",
  "Anhängerkupplung",
  "Leder",
  "Panoramadach",
  "LED-Scheinwerfer",
  "Allwetterreifen",
  "Scheckheftgepflegt",
  "Nichtraucher",
];

export const inquirySubjects = ["Allgemeine Anfrage", "Fahrzeuganfrage", "Probefahrt", "Finanzierung", "Inzahlungnahme", "Suchauftrag"];

/** Field errors keyed by field name, first message only. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message.startsWith("Invalid") ? "Bitte prüfen Sie diese Angabe." : issue.message;
  }
  return out;
}
