import { getGoogleReviews } from "@/lib/reviews";
import { GoogleG } from "./ReviewsCarousel";

/** One compact line for the hero: Google "G", score, yellow stars, number of reviews. Real data only. */
export async function HeroRating() {
  const data = await getGoogleReviews();
  if (!data || !data.rating) return null;
  const score = data.rating.toLocaleString("de-DE", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const pct = Math.max(0, Math.min(100, (data.rating / 5) * 100));
  const stars = (
    <span className="flex">
      {[1, 2, 3, 4, 5].map((i) => (
        <svg key={i} viewBox="0 0 20 20" className="h-[0.95em] w-[0.95em] shrink-0" fill="currentColor" aria-hidden="true">
          <path d="m10 1.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.6 7.7l5.8-.8z" />
        </svg>
      ))}
    </span>
  );
  return (
    <span
      className="inline-flex items-center gap-1.5 font-sans text-[0.8rem] font-medium md:text-[1.05rem] leading-none tracking-normal text-white normal-case [text-shadow:0_1px_8px_rgb(0_0_0/0.6)]"
      role="img"
      aria-label={`Google-Bewertung: ${score} von 5 Sternen, ${data.count} Bewertungen`}
    >
      <span className="grid h-[1.35em] w-[1.35em] place-items-center rounded-full bg-white">
        <GoogleG className="h-[0.9em] w-[0.9em]" />
      </span>
      <span className="num">{score}</span>
      <span className="relative inline-block">
        <span className="text-white/35">{stars}</span>
        <span className="absolute inset-0 overflow-hidden text-[#FBBC04]" style={{ width: `${pct}%` }}>
          {stars}
        </span>
      </span>
      <span className="font-normal text-white/85">({data.count})</span>
    </span>
  );
}
