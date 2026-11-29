import { getGoogleReviews } from "@/lib/reviews";
import { site } from "@/lib/site";
import { SectionHeading } from "./SectionHeading";
import { GoogleG, ReviewsCarousel, Stars } from "./ReviewsCarousel";

export async function Reviews() {
  const data = await getGoogleReviews();
  if (!data || data.reviews.length === 0) return null;
  const href = data.mapsUrl ?? `https://www.google.com/maps/place/?q=place_id:${site.googlePlaceId}`;

  return (
    <section className="section bg-surface" aria-labelledby="reviews-title">
      <div className="container-page">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <SectionHeading id="reviews-title" eyebrow="Google-Bewertungen" title="Das sagen unsere Kunden" />
          <div className="flex items-center gap-4">
            <span className="num font-display text-[2.6rem] leading-none font-medium">
              {data.rating.toLocaleString("de-DE", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
            </span>
            <span>
              <Stars rating={data.rating} className="h-[1.1rem] w-[1.1rem]" />
              <span className="mt-1 flex items-center gap-1.5 text-[0.85rem] text-muted">
                <GoogleG className="h-3.5 w-3.5" />
                {data.count} Bewertungen
              </span>
            </span>
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-2 hidden rounded-[3px] border border-ink/20 bg-white px-4 py-2.5 text-sm font-medium transition-colors hover:border-accent hover:text-accent sm:inline-block"
            >
              Bei Google ansehen
            </a>
          </div>
        </div>

        <div className="mt-8">
          <ReviewsCarousel reviews={data.reviews} />
        </div>

        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 block rounded-[3px] border border-ink/20 bg-white px-4 py-2.5 text-center text-sm font-medium sm:hidden"
        >
          Bei Google ansehen
        </a>
      </div>
    </section>
  );
}
