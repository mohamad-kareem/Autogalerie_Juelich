import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import type { ReactNode } from "react";
import { site } from "@/lib/site";

export function ServicePage({ title, lead, href, children }: { title: string; lead: string; href: string; children: ReactNode }) {
  return (
    <>
      <section className="bg-surface border-b border-line text-ink">
        <div className="container-page py-5 md:py-6">
          <Breadcrumbs items={[{ name: title, href }]} />
          <h1 className="mt-1 wide max-w-2xl text-[1.6rem] leading-tight text-ink md:text-[2.1rem]">{title}</h1>
          <p className="mt-1 max-w-xl text-balance text-[0.9rem] text-ink/75">{lead}</p>
        </div>
      </section>
      <div className="container-page grid gap-10 py-10 md:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] md:py-14">
        <div className="max-w-2xl text-[0.95rem] leading-relaxed text-ink/90 [&_h2]:mt-8 [&_h2]:text-lg [&_li]:mt-1.5 [&_p]:mt-3 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5">
          {children}
        </div>
        <aside className="self-start border-t-2 border-ink pt-5">
          <p className="text-[0.95rem] font-medium">Fragen? Wir beraten Sie persönlich.</p>
          <p className="mt-1 text-sm text-ink/75">Am besten direkt beim Fahrzeug, vor Ort oder am Telefon.</p>
          <div className="mt-4 grid gap-2">
            <a href={site.phoneHref} className="btn-primary"><span className="num">{site.phone}</span></a>
            <Link href="/kontakt" className="btn-secondary">Nachricht schreiben</Link>
            <Link href="/fahrzeuge" className="btn-secondary">Fahrzeuge ansehen</Link>
          </div>
        </aside>
      </div>
    </>
  );
}
