"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Review } from "@/lib/reviews";
import { ChevronLeft, ChevronRight, StarIcon } from "./Icons";

export function Stars({ rating, className = "h-4 w-4" }: { rating: number; className?: string }) {
  return (
    <span className="flex gap-0.5 text-accent" role="img" aria-label={`${rating.toLocaleString("de-DE")} von 5 Sternen`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <StarIcon key={i} className={className} filled={i <= Math.round(rating)} />
      ))}
    </span>
  );
}

export function GoogleG({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}

function Avatar({ review }: { review: Review }) {
  if (review.photo) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={review.photo} alt="" width={44} height={44} className="h-11 w-11 shrink-0 rounded-full object-cover ring-2 ring-white" />;
  }
  return (
    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-deep text-[0.95rem] font-medium text-white" aria-hidden="true">
      {review.author.charAt(0).toUpperCase()}
    </span>
  );
}

export function ReviewsCarousel({ reviews }: { reviews: Review[] }) {
  const track = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ prev: false, next: reviews.length > 1 });

  const update = useCallback(() => {
    const el = track.current;
    if (!el) return;
    setEdges({ prev: el.scrollLeft > 4, next: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 });
  }, []);

  useEffect(() => {
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [update]);

  const move = (dir: 1 | -1) => {
    const el = track.current;
    const card = el?.querySelector("li");
    if (!el || !card) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * (card.getBoundingClientRect().width + 16), behavior: reduce ? "auto" : "smooth" });
  };

  const arrow =
    "grid h-10 w-10 place-items-center rounded-full border border-line bg-white text-ink transition-colors hover:border-accent hover:text-accent disabled:pointer-events-none disabled:opacity-35";

  return (
    <div>
      <ul
        ref={track}
        onScroll={update}
        className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-4 px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:scroll-px-0 sm:px-0 [&::-webkit-scrollbar]:hidden"
        aria-label="Google-Bewertungen"
      >
        {reviews.map((r, i) => (
          <li
            key={i}
            className="flex w-[86%] shrink-0 snap-start flex-col rounded-[var(--radius-card)] border border-line bg-white p-6 sm:w-[calc((100%-16px)/2)] lg:w-[calc((100%-32px)/3)]"
          >
            <div className="flex items-center gap-3">
              <Avatar review={r} />
              <div className="min-w-0 flex-1">
                {r.authorUrl ? (
                  <a href={r.authorUrl} target="_blank" rel="noopener noreferrer" className="block truncate text-[0.95rem] font-medium hover:text-accent">
                    {r.author}
                  </a>
                ) : (
                  <span className="block truncate text-[0.95rem] font-medium">{r.author}</span>
                )}
                <span className="block text-[0.8rem] text-muted">{r.relativeTime}</span>
              </div>
              <GoogleG className="h-5 w-5 shrink-0" />
            </div>
            <div className="mt-4">
              <Stars rating={r.rating} />
            </div>
            <blockquote className="mt-3 line-clamp-6 text-[0.92rem] leading-relaxed text-ink/90">{r.text}</blockquote>
          </li>
        ))}
      </ul>

      {reviews.length > 1 && (
        <div className={`mt-6 flex items-center justify-end gap-2 ${reviews.length <= 3 ? "lg:hidden" : ""} ${reviews.length <= 2 ? "sm:hidden" : ""}`}>
          <button type="button" className={arrow} onClick={() => move(-1)} disabled={!edges.prev} aria-label="Vorherige Bewertungen">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button type="button" className={arrow} onClick={() => move(1)} disabled={!edges.next} aria-label="Weitere Bewertungen">
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
