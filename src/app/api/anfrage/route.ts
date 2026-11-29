import { getStock } from "@/lib/cars";
import { sendToCarvio } from "@/lib/carvio";
import { fieldErrors, inquirySchema } from "@/lib/forms";
import { site } from "@/lib/site";
import { berlinIso, guard, json, looksLikeBot, readJson } from "@/lib/spam";

export async function POST(req: Request) {
  const blocked = await guard(req, "anfrage", 5, 600);
  if (blocked) return blocked;

  let raw: unknown;
  try {
    raw = await readJson(req);
  } catch {
    return json({ ok: false, error: "Ungültige Anfrage." }, 400);
  }

  const parsed = inquirySchema.safeParse(raw);
  if (!parsed.success) {
    return json({ ok: false, error: "Bitte prüfen Sie die markierten Felder.", fields: fieldErrors(parsed.error) }, 400);
  }
  const d = parsed.data;

  // Bots get a normal-looking success, but nothing is sent.
  if (looksLikeBot(d)) return json({ ok: true });

  let vehicle: { name: string; url: string } | null = null;
  if (d.vehicleId) {
    const { cars } = await getStock();
    const car = cars.find((c) => c.id === d.vehicleId);
    if (car) {
      vehicle = { name: `${car.title} (mobile.de-ID ${car.id})`.slice(0, 200), url: `${site.url}/fahrzeuge/${car.slug}` };
    }
  }

  const result = await sendToCarvio("anfragen", {
    name: d.name,
    email: d.email,
    phone: d.phone,
    subject: d.subject,
    message: d.message,
    appointment: d.date && d.time ? berlinIso(d.date, d.time) : null,
    vehicle,
  });

  if (!result.ok) {
    const fields = result.field ? { [result.field.split(".")[0]]: result.error } : undefined;
    return json({ ok: false, error: result.error, fields }, result.status === 422 ? 400 : 502);
  }
  return json({ ok: true });
}
