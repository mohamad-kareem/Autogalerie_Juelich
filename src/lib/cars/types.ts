export type Car = {
  id: string;
  slug: string;
  make: string;
  model: string;
  /** Short variant text, e.g. "320d Touring Sport Line" */
  variant: string;
  title: string;
  price: number;
  /** true if VAT can be shown on the invoice (Regelbesteuerung) */
  vatDeductible: boolean;
  /** "MM/YYYY" */
  firstRegistration: string | null;
  year: number | null;
  mileage: number | null;
  powerKw: number | null;
  fuel: string | null;
  gearbox: string | null;
  category: string | null;
  color: string | null;
  doors: string | null;
  seats: number | null;
  owners: number | null;
  cubicCapacity: number | null;
  emissionClass: string | null;
  huUntil: string | null;
  accidentFree: boolean | null;
  /** Dealer warranty included (mobile.de "warranty") */
  warranty: boolean;
  consumption: string | null;
  co2: string | null;
  efficiencyClass: string | null;
  description: string;
  features: string[];
  /** Full-size image base URLs from mobile.de (use carImage() to size them) */
  images: string[];
  createdAt: string | null;
  mobileUrl: string | null;
};

/** Compact version for lists and cards, keeps the page payload small. */
export type CarSummary = Pick<
  Car,
  | "id"
  | "slug"
  | "make"
  | "model"
  | "variant"
  | "title"
  | "price"
  | "firstRegistration"
  | "year"
  | "mileage"
  | "powerKw"
  | "fuel"
  | "gearbox"
  | "createdAt"
  | "warranty"
> & { image: string | null; imageCount: number };

export function toSummary(car: Car): CarSummary {
  return {
    id: car.id,
    slug: car.slug,
    make: car.make,
    model: car.model,
    variant: car.variant,
    title: car.title,
    price: car.price,
    firstRegistration: car.firstRegistration,
    year: car.year,
    mileage: car.mileage,
    powerKw: car.powerKw,
    fuel: car.fuel,
    gearbox: car.gearbox,
    createdAt: car.createdAt,
    warranty: car.warranty,
    image: car.images[0] ?? null,
    imageCount: car.images.length,
  };
}
