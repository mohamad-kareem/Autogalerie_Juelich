import { sendToCarvio } from "@/lib/carvio";
import { normalizeAnkaufPhoto } from "@/lib/cloudinary";
import { ankaufSchema, fieldErrors } from "@/lib/forms";
import { guard, json, looksLikeBot, readJson } from "@/lib/spam";

// Carvio copies the photos into Cloudinary before it answers, so allow enough time.
export const maxDuration = 60;

export async function POST(req: Request) {
  const blocked = await guard(req, "ankauf", 5, 600);
  if (blocked) return blocked;

  let raw: unknown;
  try {
    raw = await readJson(req);
  } catch {
    return json({ ok: false, error: "Ungültige Anfrage." }, 400);
  }

  const parsed = ankaufSchema.safeParse(raw);
  if (!parsed.success) {
    return json({ ok: false, error: "Bitte prüfen Sie die markierten Felder.", fields: fieldErrors(parsed.error) }, 400);
  }
  const d = parsed.data;
  if (looksLikeBot(d)) return json({ ok: true });

  const photos: string[] = [];
  for (const url of d.photos) {
    const ok = normalizeAnkaufPhoto(url);
    if (!ok) return json({ ok: false, error: "Ein Foto konnte nicht zugeordnet werden. Bitte laden Sie es erneut hoch.", fields: { photos: "Ungültiges Foto." } }, 400);
    photos.push(ok);
  }

  const details: Record<string, string> = {};
  if (d.previousOwners) details.previousOwners = d.previousOwners;
  if (d.exteriorColor) details.exteriorColor = d.exteriorColor;

  const result = await sendToCarvio(
    "ankauf",
    {
      brand: d.brand,
      model: d.model,
      firstRegistration: d.firstRegistration,
      mileage: d.mileage,
      fuel: d.fuel,
      gearbox: d.gearbox,
      powerPs: d.powerPs,
      accidentFree: d.accidentFree || null,
      tuvUntil: d.tuvUntil,
      askingPrice: d.askingPrice,
      description: d.description,
      details,
      features: d.features,
      seller: { name: d.name, email: d.email, phone: d.phone, zip: d.zip },
      photos,
    },
    55_000,
  );

  if (!result.ok) {
    const map: Record<string, string> = { seller: "", details: "" };
    let fields: Record<string, string> | undefined;
    if (result.field) {
      const [head, sub] = result.field.split(".");
      const key = head in map ? sub : head;
      fields = { [key]: result.error };
    }
    return json({ ok: false, error: result.error, fields }, result.status === 422 ? 400 : 502);
  }
  return json({ ok: true });
}
