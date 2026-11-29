import Link from "next/link";
import type { CarSummary } from "@/lib/cars/types";
import { carImage, formatKm, formatPrice } from "@/lib/format";
import { CameraIcon, ShieldIcon } from "./Icons";

/** Photo-first listing: no box, specs as one quiet line separated by thin rules. */
export function CarCard({ car, priority = false }: { car: CarSummary; priority?: boolean }) {
  const specs = [car.firstRegistration ? `EZ ${car.firstRegistration}` : null, car.mileage != null ? formatKm(car.mileage) : null, car.fuel, car.gearbox].filter(
    (v): v is string => !!v,
  );
  return (
    <article className="group relative flex h-full flex-col">
      <div className="relative aspect-[3/2] overflow-hidden rounded-[3px] bg-surface">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={carImage(car.image, 640)}
          srcSet={car.image ? `${carImage(car.image, 360)} 360w, ${carImage(car.image, 640)} 640w` : undefined}
          sizes="(min-width: 1024px) 300px, (min-width: 640px) 50vw, 100vw"
          alt={`${car.title}, Außenansicht`}
          width={640}
          height={427}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          decoding="async"
          className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-[1.035]"
        />
        {car.warranty && (
          <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-[3px] bg-[#2A2D38]/85 px-1.5 py-0.5 text-[0.65rem] font-medium text-white backdrop-blur-sm">
            <ShieldIcon className="h-3 w-3 text-accent" />
            Garantie
          </span>
        )}
        {car.imageCount > 0 && (
          <span className="num absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-[3px] bg-ink/70 px-1.5 py-0.5 text-[0.68rem] text-white">
            <CameraIcon className="h-3 w-3" />
            {car.imageCount}
            <span className="sr-only"> Fotos</span>
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col pt-3">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="min-w-0 truncate text-[0.95rem]">
            <Link href={`/fahrzeuge/${car.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none group-hover:underline group-hover:decoration-line group-hover:underline-offset-4">
              {car.make} {car.model}
            </Link>
          </h3>
          <p className="num wide shrink-0 font-display text-[0.95rem] font-semibold text-accent-hover">{formatPrice(car.price)}</p>
        </div>
        <p className="mt-0.5 truncate text-[0.8rem] text-muted">{car.variant || " "}</p>
        <ul className="num mt-2.5 flex overflow-hidden whitespace-nowrap border-t border-line pt-2.5 text-[0.75rem] text-ink/75" aria-label="Eckdaten">
          {specs.map((s, i) => (
            <li key={s} className={i > 0 ? "ml-2 truncate border-l border-line pl-2" : "shrink-0"}>
              {s}
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}
