import type { ReactNode } from "react";

/** "**bold**" → <strong> */
function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") && part.endsWith("**") && part.length > 4 ? (
      <strong key={i} className="font-medium text-ink">
        {part.slice(2, -2)}
      </strong>
    ) : (
      part
    ),
  );
}

type Block = { kind: "p"; text: string } | { kind: "h"; text: string } | { kind: "ul"; items: string[] };

/**
 * Renders a mobile.de description: "----Title:" lines become sub-headings,
 * "* item" / "- item" lines become bullet lists, everything else paragraphs.
 */
export function Description({ text }: { text: string }) {
  const blocks: Block[] = [];
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line) {
      blocks.push({ kind: "p", text: "" });
      continue;
    }
    if (line.startsWith("----")) {
      const title = line.replace(/^-+/, "").replace(/:\s*$/, "").trim();
      if (title) blocks.push({ kind: "h", text: title });
      continue;
    }
    const bullet = line.match(/^(?:\*(?!\*)|-|•)\s*(.+)$/);
    if (bullet) {
      const last = blocks[blocks.length - 1];
      if (last?.kind === "ul") last.items.push(bullet[1]);
      else blocks.push({ kind: "ul", items: [bullet[1]] });
      continue;
    }
    const last = blocks[blocks.length - 1];
    if (last?.kind === "p" && last.text) last.text += `\n${line}`;
    else blocks.push({ kind: "p", text: line });
  }

  return (
    <div className="mt-3 text-sm leading-relaxed text-ink/90">
      {blocks.map((b, i) => {
        if (b.kind === "h")
          return (
            <h3 key={i} className="mt-5 text-[0.95rem] font-semibold text-ink first:mt-0">
              {inline(b.text)}
            </h3>
          );
        if (b.kind === "ul")
          return (
            <ul key={i} className="mt-2 grid gap-x-8 gap-y-1 sm:grid-cols-2">
              {b.items.map((it, j) => (
                <li key={j} className="relative pl-4 before:absolute before:left-0 before:top-[0.6em] before:h-1.5 before:w-1.5 before:rounded-full before:bg-accent">
                  {inline(it)}
                </li>
              ))}
            </ul>
          );
        if (!b.text) return null;
        return (
          <p key={i} className="mt-3 whitespace-pre-line first:mt-0">
            {inline(b.text)}
          </p>
        );
      })}
    </div>
  );
}

/** Plain text for meta tags / structured data. */
export function descriptionPlain(text: string): string {
  return text.replace(/\*\*/g, "").replace(/^-{3,}/gm, "").replace(/^\*\s*/gm, "• ").replace(/\s+/g, " ").trim();
}
