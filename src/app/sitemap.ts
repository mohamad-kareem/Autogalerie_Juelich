import type { MetadataRoute } from "next";
import { getStock } from "@/lib/cars";
import { site } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { cars, sample } = await getStock();
  const now = new Date();
  const pages = ["", "/fahrzeuge", "/ankauf", "/finanzierung", "/garantie", "/kontakt", "/impressum", "/datenschutz"].map((p) => ({
    url: `${site.url}${p}`,
    ...(p === "" || p === "/fahrzeuge" ? { lastModified: now } : {}),
    changeFrequency: (p === "" || p === "/fahrzeuge" ? "daily" : "monthly") as "daily" | "monthly",
    priority: p === "" ? 1 : p === "/fahrzeuge" ? 0.9 : p.startsWith("/impressum") || p.startsWith("/datenschutz") ? 0.2 : 0.6,
  }));
  return [
    ...pages,
    // Sample cars (shown while mobile.de is not connected) must never reach Google.
    ...(sample ? [] : cars).map((c) => ({
      url: `${site.url}/fahrzeuge/${c.slug}`,
      ...(c.createdAt ? { lastModified: new Date(c.createdAt) } : {}),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];
}
