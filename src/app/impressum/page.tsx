import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Impressum",
  alternates: { canonical: "/impressum" },
};

const toc = [
  ["angaben", "Angaben gemäß § 5 DDG"],
  ["kontakt", "Kontakt"],
  ["ust", "Umsatzsteuer-ID"],
  ["streit", "Verbraucherstreitbeilegung"],
  ["hinweise", "Rechtliche Hinweise"],
] as const;

export default function ImpressumPage() {
  return (
    <LegalPage title="Impressum" href="/impressum" toc={toc}>
      <h2 id="angaben">Angaben gemäß § 5 DDG</h2>
      <p>
        {site.name}
        <br />
        Inhaber: {site.owner}
        <br />
        {site.address.street}
        <br />
        {site.address.zip} {site.address.city}, Deutschland
      </p>

      <h2 id="kontakt">Kontakt</h2>
      <p>
        Telefon: <a href={site.phoneHref}>{site.phone}</a>
        <br />
        E-Mail: <a href={`mailto:${site.email}`}>{site.email}</a>
      </p>

      <h2 id="ust">Umsatzsteuer-ID</h2>
      <p>Umsatzsteuer-Identifikationsnummer gemäß § 27a Umsatzsteuergesetz: {site.vatId}</p>

      <h2 id="streit">Verbraucherstreitbeilegung</h2>
      <p>
        Wir sind nicht bereit oder verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.
      </p>

      <h2 id="hinweise">Rechtliche Hinweise</h2>
      <p>
        Für die auf unseren Internetseiten veröffentlichten Inhalte und Werke gilt das deutsche Urheberrecht. Jede Vervielfältigung,
        Bearbeitung, Verbreitung und Verwertung erfordert die schriftliche Zustimmung des jeweiligen Autors oder Erstellers.
      </p>
      <p>
        Unsere Seiten können Inhalte aufweisen, die nicht vom Betreiber selbst erstellt wurden. Bei diesen Inhalten wurden die
        Urheberrechte Dritter beachtet.
      </p>
      <p>
        Fahrzeugangaben werden aus unserem mobile.de-Bestand übernommen. Irrtümer, Änderungen und Zwischenverkauf vorbehalten.
      </p>
    </LegalPage>
  );
}
