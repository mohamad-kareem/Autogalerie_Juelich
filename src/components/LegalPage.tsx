import type { ReactNode } from "react";
import { Breadcrumbs } from "./Breadcrumbs";

type TocItem = readonly [id: string, label: string];

/**
 * Text pages (Impressum, Datenschutz): same light header as the other pages,
 * contents list on the left, text on the right. On phones the list sits above the text.
 */
export function LegalPage({ title, href, toc, children }: { title: string; href: string; toc?: readonly TocItem[]; children: ReactNode }) {
  return (
    <>
      <section className="border-b border-line bg-surface text-ink">
        <div className="container-page py-5 md:py-6">
          <Breadcrumbs items={[{ name: title, href }]} />
          <h1 className="wide mt-1 text-[1.6rem] leading-tight text-ink md:text-[2.1rem]">{title}</h1>
        </div>
      </section>

      <div className={`container-page grid gap-8 py-8 md:py-12 ${toc?.length ? "lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-14" : ""}`}>
        {toc?.length ? (
          <nav aria-label="Inhalt" className="self-start">
            <p className="text-[0.7rem] uppercase tracking-[0.16em] text-ink/80">Inhalt</p>
            <ol className="mt-3 border-l border-line text-[0.82rem]">
              {toc.map(([id, label]) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    className="-ml-px block border-l-2 border-transparent py-1.5 pl-4 text-ink/75 transition-colors hover:border-accent hover:text-ink"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        ) : null}

        <article className="max-w-3xl [&_a]:font-medium [&_a]:text-ink [&_a]:underline [&_a]:underline-offset-2 [&_h2]:mt-9 [&_h2]:scroll-mt-24 [&_h2]:border-t [&_h2]:border-line [&_h2]:pt-6 [&_h2]:text-lg [&_h2]:font-medium [&_h2:first-child]:mt-0 [&_h2:first-child]:border-0 [&_h2:first-child]:pt-0 [&_h3]:mt-6 [&_h3]:text-base [&_h3]:font-medium [&_li]:mt-1 [&_li]:text-sm [&_p]:mt-3 [&_p]:text-sm [&_p]:leading-relaxed [&_p]:text-ink/90 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-6">
          {children}
        </article>
      </div>
    </>
  );
}
