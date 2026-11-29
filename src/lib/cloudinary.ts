import "server-only";
import { createHash } from "node:crypto";

export const ANKAUF_FOLDER = "website/ankauf";

export function cloudinaryConfigured() {
  return Boolean(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);
}

/**
 * Signed upload parameters. The browser uploads directly to Cloudinary with these,
 * so the API secret never leaves the server and Vercel's 4.5 MB body limit doesn't apply.
 * Cloudinary scales every image down to max 2000 px on arrival (incoming transformation).
 */
export function signAnkaufUpload() {
  const timestamp = Math.floor(Date.now() / 1000);
  const params: Record<string, string | number> = {
    allowed_formats: "jpg,jpeg,png,webp,heic,heif",
    folder: ANKAUF_FOLDER,
    tags: "website,ankauf",
    timestamp,
    transformation: "c_limit,w_2000,h_2000",
  };
  const toSign = Object.keys(params)
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join("&");
  const signature = createHash("sha1").update(toSign + process.env.CLOUDINARY_API_SECRET).digest("hex");
  return {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME!,
    apiKey: process.env.CLOUDINARY_API_KEY!,
    signature,
    params,
  };
}

/**
 * Accepts only images in our own Cloudinary folder. HEIC/HEIF links are switched to .jpg,
 * which Cloudinary converts on delivery, so Carvio and every browser can show them.
 */
export function normalizeAnkaufPhoto(url: string): string | null {
  const cloud = process.env.CLOUDINARY_CLOUD_NAME;
  if (!cloud) return null;
  const re = new RegExp(
    `^https://res\\.cloudinary\\.com/${cloud.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}/image/upload/(?:v\\d+/)?${ANKAUF_FOLDER}/[A-Za-z0-9_-]+\\.(jpe?g|png|webp|heic|heif)$`,
    "i",
  );
  const m = url.match(re);
  if (!m) return null;
  return /^hei[cf]$/i.test(m[1]) ? url.replace(/\.(heic|heif)$/i, ".jpg") : url;
}
