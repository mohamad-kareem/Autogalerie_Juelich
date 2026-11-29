import Link from "next/link";
import { JsonLd } from "@/lib/jsonld";
import { site } from "@/lib/site";

/** Small "Startseite › Page" trail for the page headers, plus BreadcrumbList data for Google. */
export function Breadcrumbs({ items }: { items: { name: string; href: string }[] }) {
  const trail = [{ name: "Startseite", href: "/" }, ...items];
  return (
    <>
      <nav aria-label="Brotkrümelnavigation">
        <ol className="flex flex-wrap items-center gap-x-2 text-[0.72rem] text-ink/80">
          {trail.map((c, i) => {
            const last = i === trail.length - 1;
            return (
              <li key={c.href} className="flex items-center gap-2">
                {last ? (
                  <span aria-current="page" className="text-ink">{c.name}</span>
                ) : (
                  <>
                    <Link href={c.href} className="hover:text-ink">{c.name}</Link>
                    <svg viewBox="0 0 6 10" className="h-2 w-1.5 text-accent" aria-hidden="true">
                      <path d="M1 1l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: trail.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: `${site.url}${c.href === "/" ? "" : c.href}` })),
        }}
      />
    </>
  );
}
