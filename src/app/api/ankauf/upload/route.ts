import { cloudinaryConfigured, signAnkaufUpload } from "@/lib/cloudinary";
import { guard, json } from "@/lib/spam";

/** Returns signed parameters so the browser can upload one batch of photos directly to Cloudinary. */
export async function POST(req: Request) {
  const blocked = await guard(req, "ankauf-upload", 10, 600);
  if (blocked) return blocked;
  if (!cloudinaryConfigured()) {
    return json({ ok: false, error: "Foto-Upload ist gerade nicht verfügbar. Sie können das Formular auch ohne Fotos senden." }, 503);
  }
  return json({ ok: true, ...signAnkaufUpload() });
}
