/**
 * Custom check / radio visuals. Put them right after a native input that has
 * className={choiceInput}: the input stays accessible (keyboard, screen readers), only the look changes.
 */
export const choiceInput = "peer sr-only";

/** Bordered chip around an option; turns orange-tinted when selected. */
export const choiceChip =
  "flex cursor-pointer select-none items-center gap-2.5 rounded-[3px] border border-line bg-white px-3 py-2 text-sm text-ink/85 transition-colors hover:border-ink/35 has-[:checked]:border-accent has-[:checked]:bg-accent/[0.06] has-[:checked]:text-ink has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent/35";

export function CheckBox() {
  return (
    <span
      aria-hidden="true"
      className="grid h-4 w-4 shrink-0 place-items-center rounded-[3px] border border-ink/30 bg-white transition-colors peer-checked:border-accent peer-checked:bg-accent peer-checked:[&>svg]:opacity-100"
    >
      <svg viewBox="0 0 12 10" className="h-2.5 w-2.5 text-white opacity-0 transition-opacity">
        <path d="M1 5.4 4.3 8.6 11 1.2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

export function RadioDot() {
  return (
    <span
      aria-hidden="true"
      className="grid h-4 w-4 shrink-0 place-items-center rounded-full border border-ink/30 bg-white transition-colors peer-checked:border-accent peer-checked:[&>span]:scale-100"
    >
      <span className="h-2 w-2 scale-0 rounded-full bg-accent transition-transform" />
    </span>
  );
}

/** On/off switch for dark backgrounds (cookie settings). */
export function Switch() {
  return (
    <span
      aria-hidden="true"
      className="relative inline-flex h-5 w-9 shrink-0 rounded-full bg-white/20 transition-colors peer-checked:bg-accent peer-disabled:opacity-70 peer-focus-visible:ring-2 peer-focus-visible:ring-white/60 peer-checked:[&>span]:translate-x-4"
    >
      <span className="absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform" />
    </span>
  );
}
