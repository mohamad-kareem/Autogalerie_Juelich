import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { site } from "@/lib/site";

export type Review = {
  author: string;
  authorUrl: string | null;
  rating: number;
  text: string;
  relativeTime: string;
  publishTime: string | null;
  /** Profile photo as data: URL, fetched by our server so visitors never contact Google. */
  photo: string | null;
};

export type ReviewData = {
  rating: number;
  count: number;
  mapsUrl: string | null;
  reviews: Review[];
};

/**
 * Live Google reviews via Places API (New), cached for 12 hours on the server.
 * Author photos are fetched here and embedded as data: URLs, so visitors' browsers never contact Google.
 */
export async function getGoogleReviews(): Promise<ReviewData | null> {
  "use cache";
  cacheLife({ stale: 3600, revalidate: 60 * 60 * 12, expire: 60 * 60 * 24 * 14 });
  cacheTag("reviews");

  const key = process.env.GOOGLE_PLACES_API_KEY;
  const placeId = site.googlePlaceId;
  if (!key || !placeId) return null;

  try {
    const res = await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}?languageCode=de`, {
      headers: {
        "X-Goog-Api-Key": key,
        "X-Goog-FieldMask": "rating,userRatingCount,reviews,googleMapsUri",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      console.error("Google Places API:", res.status, await res.text().catch(() => ""));
      return null;
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const data: any = await res.json();
    const raw = (data.reviews ?? [])
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .map((r: any) => ({
        author: r.authorAttribution?.displayName ?? "Google-Nutzer",
        authorUrl: r.authorAttribution?.uri ?? null,
        rating: Number(r.rating) || 0,
        text: (r.text?.text ?? r.originalText?.text ?? "").trim(),
        relativeTime: r.relativePublishTimeDescription ?? "",
        publishTime: r.publishTime ?? null,
        photoUri: typeof r.authorAttribution?.photoUri === "string" ? r.authorAttribution.photoUri : null,
      }))
      .filter((r: { text: string; rating: number }) => r.text.length > 0 && r.rating >= 4);
    const reviews: Review[] = await Promise.all(
      raw.map(async ({ photoUri, ...r }: Omit<Review, "photo"> & { photoUri: string | null }) => ({ ...r, photo: await fetchPhoto(photoUri) })),
    );
    return {
      rating: Number(data.rating) || 0,
      count: Number(data.userRatingCount) || 0,
      mapsUrl: data.googleMapsUri ?? null,
      reviews,
    };
  } catch (err) {
    console.error("Google Places API:", err);
    return null;
  }
}

/** Downloads a small Google profile photo and returns it as a data: URL (null on any problem). */
async function fetchPhoto(uri: string | null): Promise<string | null> {
  if (!uri) return null;
  try {
    const url = new URL(uri.startsWith("//") ? `https:${uri}` : uri);
    if (url.protocol !== "https:" || !url.hostname.endsWith(".googleusercontent.com")) return null;
    // Ask for a 96 px square version.
    url.pathname = url.pathname.replace(/=s\d+[^/]*$/, "") + "=s96-c";
    const res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(5_000) });
    const type = res.headers.get("content-type") ?? "";
    if (!res.ok || !type.startsWith("image/")) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length > 60_000) return null;
    return `data:${type.split(";")[0]};base64,${buf.toString("base64")}`;
  } catch {
    return null;
  }
}
