"use client";

import Link from "next/link";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";

export type HeroSlide = {
  src: string;
  alt: string;
  caption?: string;
  href?: string;
  /** focus point on phones, e.g. "62% center" */
  position?: string;
  /** focus point on desktop, e.g. "18% center" (keeps text in the photo on the left visible) */
  desktopPosition?: string;
  /** small text drawn over the photo (for photos without their own text) */
  overlay?: { title: string; subtitle?: string; tagline?: string };
};

const INTERVAL = 6000;

/** Writes a short sentence letter by letter, once. Screen readers get the whole sentence at once. */
function Typewriter({ text, className = "" }: { text: string; className?: string }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const t = window.setTimeout(() => setN(text.length), 0);
      return () => window.clearTimeout(t);
    }
    let i = 0;
    let timer = 0;
    const start = window.setTimeout(() => {
      timer = window.setInterval(() => {
        i += 1;
        setN(i);
        if (i >= text.length) window.clearInterval(timer);
      }, 70);
    }, 500);
    return () => {
      window.clearTimeout(start);
      window.clearInterval(timer);
    };
  }, [text]);
  return (
    <p className={className} aria-label={text}>
      <span aria-hidden>{text.slice(0, n)}</span>
      <span aria-hidden className={`ml-0.5 inline-block h-[0.9em] w-[2px] translate-y-[0.1em] bg-accent ${n >= text.length ? "caret-out" : ""}`} />
    </p>
  );
}

/**
 * Full-width hero with auto-advancing photos (crossfade).
 * Only the first photo loads with the page; the others load after it, so Lighthouse stays green.
 * Pauses on hover/focus and when the visitor prefers reduced motion.
 */
/**
 * aspect (width / height of the hero photos): from tablet width up the photo fills the screen down to the
 * bottom, cropping at most about a fifth of its width (around desktopPosition); the search sits inside it.
 * On phones the photo is cropped around `position` and the text sits below it.
 */
export function HeroSlider({
  slides,
  children,
  aspect,
  mobileLine,
  rating,
}: {
  slides: HeroSlide[];
  children: ReactNode;
  aspect?: number;
  /** short sentence typed over the photo on phones */
  mobileLine?: string;
  /** compact Google rating line, shown under the sentence */
  rating?: ReactNode;
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [loadRest, setLoadRest] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    const t = window.setTimeout(() => setLoadRest(true), 1500);
    return () => {
      mq.removeEventListener("change", update);
      window.clearTimeout(t);
    };
  }, []);

  useEffect(() => {
    if (slides.length < 2 || paused || reduced || !loadRest) return;
    const t = window.setInterval(() => setIndex((i) => (i + 1) % slides.length), INTERVAL);
    return () => window.clearInterval(t);
  }, [slides.length, paused, reduced, loadRest]);

  const current = slides[index];

  const controls = slides.length > 1 ? (

          <div className="mt-6 flex items-center justify-between gap-4">
            <div className="flex items-center gap-1.5" role="group" aria-label="Bild auswählen">
              {slides.map((s, i) => (
                <button
                  key={s.src}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`Bild ${i + 1} von ${slides.length}`}
                  aria-current={i === index}
                  className="group grid h-6 place-items-center"
                >
                  <span className={`block h-1 rounded-full transition-all duration-300 ${i === index ? "w-8 bg-white" : "w-4 bg-white/40 group-hover:bg-white/70"}`} />
                </button>
              ))}
            </div>
            {current?.caption &&
              (current.href ? (
                <Link href={current.href} className="truncate text-xs font-medium text-white/85 underline-offset-4 hover:text-white hover:underline">
                  {current.caption}
                </Link>
              ) : (
                <span className="truncate text-xs text-white/80">{current.caption}</span>
              ))}
          </div>
        
  ) : null;

  if (aspect) {
    return (
      <section
        id="hero-top"
        aria-roledescription="Karussell"
        aria-label="Fahrzeuge im Überblick"
        className="relative isolate bg-deep text-white md:bg-transparent md:bg-none"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocusCapture={() => setPaused(true)}
        onBlurCapture={() => setPaused(false)}
      >
        <div
          className="relative aspect-[1/1] w-full overflow-hidden md:bg-[#1f2933] sm:aspect-[16/10] md:aspect-auto md:h-[calc(100svh-4.5rem)] md:min-h-[420px]"
        >
          {slides.map((s, i) => (
            <div
              key={s.src}
              className={`absolute inset-0 transition-opacity duration-[1200ms] ease-out ${i === index ? "opacity-100" : "opacity-0"}`}
              aria-hidden={i !== index}
            >
              {(i === 0 || loadRest) && (
                // phones: a soft blurred copy fills the area above the car, so the whole car fits below the text
                // eslint-disable-next-line @next/next/no-img-element
                <img src={s.src} alt="" aria-hidden className="absolute inset-0 h-full w-full scale-125 object-cover object-[30%_20%] blur-2xl brightness-75 md:hidden" decoding="async" loading={i === 0 ? "eager" : "lazy"} />
              )}
              {(i === 0 || loadRest) && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={s.src}
                  alt={i === index ? s.alt : ""}
                  style={{ "--pos": s.position ?? "center", "--dpos": s.desktopPosition ?? "center" } as CSSProperties}
                  className={`absolute inset-x-0 bottom-0 h-[60%] w-full origin-[var(--pos)] object-cover [mask-image:linear-gradient(to_bottom,transparent,black_38%)] md:bottom-auto md:top-0 md:h-[86%] md:[mask-image:none] object-[var(--pos)] md:origin-[var(--dpos)] md:object-[var(--dpos)] ${i === index && !reduced ? "animate-[heroDrift_16s_ease-in-out_infinite_alternate]" : ""}`}
                  loading={i === 0 ? "eager" : "lazy"}
                  fetchPriority={i === 0 ? "high" : "low"}
                  decoding="async"
                />
              )}
              {s.overlay && (
                <div
                  className="pointer-events-none absolute inset-x-0 top-[24%] hidden text-white [text-shadow:0_2px_14px_rgb(0_0_0/0.55)] md:block"
                  aria-hidden
                  style={{ fontFamily: "var(--font-didot), Didot, 'Bodoni 72', serif" }}
                >
                  <div className="container-page">
                  {/* typed letter by letter each time this slide comes up */}
                    {i === index ? (
                      <Typewriter key={`on-${index}`} text={s.overlay.title} className="min-h-[1em] text-[clamp(1.7rem,4.2vw,4.6rem)] leading-none" />
                    ) : (
                      <p className="min-h-[1em] text-[clamp(1.7rem,4.2vw,4.6rem)] leading-none">&nbsp;</p>
                    )}
                  {s.overlay.subtitle && (
                    <p className="mt-[0.5em] font-sans text-[clamp(0.6rem,1.05vw,1.15rem)] uppercase tracking-[0.55em]">{s.overlay.subtitle}</p>
                  )}
                  {s.overlay.tagline && <p className="mt-[0.35em] text-[clamp(0.95rem,2vw,2.2rem)] italic text-white/95">{s.overlay.tagline}</p>}
                    {rating && <div className="mt-[1em] text-[1.15rem]">{rating}</div>}
                  </div>
                </div>
              )}
            </div>
          ))}
          {/* keeps the search readable */}
          <div className="absolute inset-x-0 bottom-0 hidden h-[42%] bg-[linear-gradient(to_top,#1f2933_0%,#1f2933_36%,rgb(31_41_51/0.55)_60%,transparent)] md:block" aria-hidden />
          {/* phones: the photo fades into the dark area below, with a short typed sentence on it */}
          <div className="absolute inset-x-0 bottom-0 h-[22%] bg-gradient-to-t from-[#1f2933] to-transparent md:hidden" aria-hidden />
          {mobileLine && (
            <div className="container-page absolute inset-x-0 top-[23%] -translate-y-1/2 py-4 text-left md:hidden">
              <Typewriter
                text={mobileLine}
                className="min-h-[1.2em] text-[1.75rem] leading-tight text-white [font-family:var(--font-didot),Didot,serif] [text-shadow:0_2px_12px_rgb(0_0_0/0.6)]"
              />
              <p className="mt-1 text-[0.7rem] uppercase tracking-[0.32em] text-white/80">Gebrauchtwagen in Jülich</p>
              {rating && <div className="mt-2.5">{rating}</div>}
            </div>
          )}
        </div>

        <div className="relative -mt-6 overflow-hidden md:static md:mt-0 md:overflow-visible">
          {/* phones: blurred mirror image of the photo behind the search (frosted glass look) */}
          {current && (
            <div className="absolute inset-0 md:hidden" aria-hidden>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={current.src}
                alt=""
                className="h-full w-full scale-[1.15] scale-y-[-1.15] object-cover object-[center_75%] blur-xl saturate-[1.4]"
                decoding="async"
              />
              <div className="absolute inset-0 bg-[linear-gradient(160deg,rgb(255_255_255/0.18),transparent_45%)]" />
              {/* starts in the exact colour the photo fades to, so there is no seam */}
              <div className="absolute inset-0 bg-[linear-gradient(to_bottom,#1f2933_0%,#1f2933_8%,rgb(31_41_51/0.45)_60%,rgb(31_41_51/0.7))]" />
            </div>
          )}
          <div className="container-page relative z-10 w-full pb-7 pt-4 md:absolute md:inset-x-0 md:bottom-0 md:py-0 md:pb-10">
            {children}
            {controls}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="hero-top"
        aria-roledescription="Karussell"
      aria-label="Fahrzeuge im Überblick"
      className="relative isolate flex min-h-[600px] items-end overflow-hidden bg-deep text-white md:h-[100svh] md:max-h-[920px] md:min-h-[640px]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className="absolute inset-0 -z-10" aria-hidden={slides.length === 0}>
        {slides.map((s, i) => (
          <div
            key={s.src}
            className={`absolute inset-0 transition-opacity duration-[1200ms] ease-out ${i === index ? "opacity-100" : "opacity-0"}`}
            aria-hidden={i !== index}
          >
            {(i === 0 || loadRest) && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={s.src}
                alt={i === index ? s.alt : ""}
                style={s.position ? { objectPosition: s.position } : undefined}
                className={`h-full w-full object-cover ${i === index && !reduced ? "animate-[heroZoom_9s_ease-out_both]" : ""}`}
                loading={i === 0 ? "eager" : "lazy"}
                fetchPriority={i === 0 ? "high" : "low"}
                decoding="async"
              />
            )}
          </div>
        ))}
        {slides.length === 0 && (
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_0%,rgb(255_255_255/0.14),transparent_55%),radial-gradient(ellipse_at_0%_100%,rgb(232_115_26/0.18),transparent_45%)]" />
        )}
        {/* legibility overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#1f2933]/90 via-[#1f2933]/45 to-[#1f2933]/15" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#1f2933]/60 via-transparent to-transparent" />
      </div>

      <div className="container-page relative w-full pb-8 pt-28 md:pb-12">
        {children}

        {controls}
      </div>
    </section>
  );
}
