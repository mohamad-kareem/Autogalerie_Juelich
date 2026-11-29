"use client";

import Link from "next/link";
import { site } from "@/lib/site";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <section className="container-page py-20 text-center">
      <h1 className="text-3xl font-medium md:text-4xl">Hier ist etwas schiefgelaufen.</h1>
      <p className="mx-auto mt-4 max-w-lg text-muted">
        Bitte versuchen Sie es noch einmal. Wenn das Problem bleibt, rufen Sie uns an: <a href={site.phoneHref} className="font-medium text-ink underline">{site.phone}</a>
      </p>
      <div className="mt-8 flex justify-center gap-3">
        <button type="button" onClick={reset} className="btn-primary">Erneut versuchen</button>
        <Link href="/" className="btn-secondary">Zur Startseite</Link>
      </div>
    </section>
  );
}
