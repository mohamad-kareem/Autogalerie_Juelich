import Link from "next/link";
import type { ReactNode } from "react";

export const didot = { fontFamily: "var(--font-didot), Didot, 'Bodoni 72', serif" } as const;

/** Home page section header: small orange label, Didot heading, optional action on the right. */
export function SectionHeading({
  id,
  eyebrow,
  title,
  tone = "light",
  action,
  className = "",
}: {
  id: string;
  eyebrow: string;
  title: ReactNode;
  tone?: "light" | "dark";
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={`flex flex-col gap-4 md:flex-row md:items-end md:justify-between md:gap-8 ${className}`}>
      <div>
        <p className="flex items-center gap-2 text-[0.85rem] font-medium text-accent">
          <svg viewBox="0 0 25 10" className="h-[0.55rem] w-[1.35rem] shrink-0" aria-hidden="true">
            <g fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
              <path d="M1 5.4 4.3 8.6 11 1.2" />
              <path d="M14 5.4 17.3 8.6 24 1.2" />
            </g>
          </svg>
          {eyebrow}
        </p>
        <h2 id={id} className={`mt-2 text-[2rem] leading-[1.1] md:text-[2.6rem] ${tone === "dark" ? "text-white" : "text-ink"}`} style={didot}>
          {title}
        </h2>
      </div>
      {action}
    </div>
  );
}

export function SectionLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="group inline-flex shrink-0 items-center gap-2 self-start rounded-[3px] border border-ink/20 bg-white px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:border-accent hover:text-accent md:self-auto"
    >
      {children}
      <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true">
        <path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </Link>
  );
}
