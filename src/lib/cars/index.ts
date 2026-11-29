import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { fetchMobileDeAds, mobileDeConfigured } from "./mobilede";
import { mockCars } from "./mock";
import { toSummary, type Car, type CarSummary } from "./types";

export type { Car, CarSummary } from "./types";

/**
 * Full stock, cached for 15 minutes and tagged "stock".
 * If mobile.de fails, the error is thrown so Next.js keeps serving the last good copy.
 */
export async function getStock(): Promise<{ cars: Car[]; sample: boolean }> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 900, expire: 60 * 60 * 24 * 7 });
  cacheTag("stock");

  if (!mobileDeConfigured()) {
    return { cars: mockCars, sample: true };
  }
  const cars = await fetchMobileDeAds();
  cars.sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""));
  return { cars, sample: false };
}

export async function getStockSummaries(): Promise<{ cars: CarSummary[]; sample: boolean }> {
  const { cars, sample } = await getStock();
  return { cars: cars.map(toSummary), sample };
}

export async function getCarBySlug(slug: string): Promise<Car | null> {
  const id = slug.split("-").pop();
  const { cars } = await getStock();
  return cars.find((c) => c.id === id) ?? null;
}

export async function getSimilarCars(car: Car, limit = 3): Promise<CarSummary[]> {
  const { cars } = await getStock();
  return cars
    .filter((c) => c.id !== car.id)
    .map((c) => ({
      c,
      score:
        (c.make === car.make ? 3 : 0) +
        (c.category && c.category === car.category ? 2 : 0) +
        (Math.abs(c.price - car.price) < car.price * 0.2 ? 2 : 0),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ c }) => toSummary(c));
}
