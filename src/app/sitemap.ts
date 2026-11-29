import type { MetadataRoute } from "next";
import { getStock } from "@/lib/cars";
import { site } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { cars } = await getStock();
  const pages = ["", "/fahrzeuge", "/ankauf", "/kontakt", "/impressum", "/datenschutz"].map((p) => ({
    url: `${site.url}${p}`,
    changeFrequency: (p === "" || p === "/fahrzeuge" ? "daily" : "monthly") as "daily" | "monthly",
    priority: p === "" ? 1 : p === "/fahrzeuge" ? 0.9 : p.startsWith("/impressum") || p.startsWith("/datenschutz") ? 0.2 : 0.6,
  }));
  return [
    ...pages,
    ...cars.map((c) => ({
      url: `${site.url}/fahrzeuge/${c.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];
}
