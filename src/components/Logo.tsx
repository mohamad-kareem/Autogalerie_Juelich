/**
 * Text logo: "Autogalerie" in a Didot face with "Jülich" centred below it and a fine orange double tick after it.
 * Swap this component (or render an SVG from /public here) when a final logo exists.
 */
export function Logo({ tone = "light", className = "" }: { tone?: "light" | "dark"; className?: string }) {
  const word = tone === "light" ? "text-white" : "text-ink";
  const sub = tone === "light" ? "text-white/75" : "text-muted";
  return (
    <span className={`inline-flex flex-col items-center leading-none ${className}`} style={{ fontFamily: "var(--font-didot), Didot, 'Bodoni 72', serif" }}>
      <span className={`text-[1.55rem] tracking-[0.01em] ${word}`}>Autogalerie</span>
      <span className={`mt-1 flex items-center gap-1.5 ${sub}`}>
        {/* invisible twin keeps "Jülich" centred under "Autogalerie" */}
        <DoubleTick className="invisible" />
        <span className="-mr-[0.3em] text-[0.72rem] tracking-[0.3em]">Jülich</span>
        <DoubleTick />
      </span>
    </span>
  );
}

function DoubleTick({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 25 10" className={`h-[0.6rem] w-[1.5rem] shrink-0 text-accent ${className}`} aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round">
        <path d="M1 5.4 4.3 8.6 11 1.2" />
        <path d="M14 5.4 17.3 8.6 24 1.2" />
      </g>
    </svg>
  );
}

/** Single fine orange tick, same stroke as the logo's double tick. */
export function Tick({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 12 10" className={`h-[0.6rem] w-[0.72rem] shrink-0 text-accent ${className}`} aria-hidden="true">
      <path d="M1 5.4 4.3 8.6 11 1.2" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
