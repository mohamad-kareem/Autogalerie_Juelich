"use client";

import { useEffect, useState, type ReactNode } from "react";

const INTERVAL = 3000;

/**
 * Shows the cars in groups of 3 and moves on to the next group every 3 seconds (crossfade).
 * Everything is rendered once on the server; switching happens only in the browser, so it costs no requests.
 * Pauses on hover/focus and when the visitor prefers reduced motion.
 */
export function FeaturedRotator({ items, perPage = 3 }: { items: { key: string; node: ReactNode }[]; perPage?: number }) {
  const pages: { key: string; node: ReactNode }[][] = [];
  for (let i = 0; i < items.length; i += perPage) pages.push(items.slice(i, i + perPage));

  const [page, setPage] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (pages.length < 2 || paused || reduced) return;
    const t = window.setInterval(() => setPage((p) => (p + 1) % pages.length), INTERVAL);
    return () => window.clearInterval(t);
  }, [pages.length, paused, reduced]);

  return (
    <div
      className="mt-8"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className="grid">
        {pages.map((group, i) => (
          <ul
            key={i}
            aria-hidden={i !== page}
            inert={i !== page}
            className={`col-start-1 row-start-1 grid gap-x-5 gap-y-10 transition-opacity duration-700 ease-out sm:grid-cols-2 lg:grid-cols-3 ${
              i === page ? "opacity-100" : "pointer-events-none opacity-0"
            }`}
          >
            {group.map((it) => (
              <li key={it.key}>{it.node}</li>
            ))}
          </ul>
        ))}
      </div>

      {pages.length > 1 && (
        <div className="mt-8 flex justify-center gap-1.5" role="group" aria-label="Fahrzeuge blättern">
          {pages.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setPage(i)}
              aria-label={`Fahrzeuge ${i * perPage + 1} bis ${Math.min((i + 1) * perPage, items.length)}`}
              aria-current={i === page}
              className="group grid h-6 place-items-center"
            >
              <span className={`block h-1 rounded-full transition-all duration-300 ${i === page ? "w-8 bg-accent" : "w-4 bg-ink/20 group-hover:bg-ink/40"}`} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
