import type { Metadata } from "next";
import { ServicePage } from "@/components/ServicePage";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "CarGarantie – Gebrauchtwagengarantie",
  description: `Gebrauchtwagengarantie bei ${site.name}: CarGarantie mit 12, 24 oder 36 Monaten Laufzeit für mehr Sicherheit nach dem Kauf.`,
  alternates: { canonical: "/garantie" },
};

export default function GarantiePage() {
  return (
    <ServicePage href="/garantie" title="CarGarantie®" lead="Gebrauchtwagengarantie mit 12, 24 oder 36 Monaten Laufzeit.">
      <p>
        Auf Wunsch erhalten Sie zu Ihrem Fahrzeug eine Gebrauchtwagengarantie von CarGarantie. Sie schützt Sie vor hohen Kosten, wenn nach
        dem Kauf eine versicherte Baugruppe unerwartet ausfällt.
      </p>
      <h2>Ihre Vorteile</h2>
      <ul>
        <li>Laufzeit nach Wahl: 12, 24 oder 36 Monate</li>
        <li>Schutz für wichtige Baugruppen wie Motor, Getriebe und Elektrik</li>
        <li>Abwicklung im Schadenfall direkt über CarGarantie</li>
      </ul>
      <p className="text-sm text-muted">
        Umfang und Bedingungen richten sich nach den jeweiligen Garantiebedingungen. Wir erklären Ihnen gern, welche Variante zu Ihrem
        Fahrzeug passt.
      </p>
    </ServicePage>
  );
}
