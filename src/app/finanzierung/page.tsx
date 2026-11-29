import type { Metadata } from "next";
import { ServicePage } from "@/components/ServicePage";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Finanzierung – Gebrauchtwagen finanzieren",
  description: `Gebrauchtwagen bei ${site.name} finanzieren: Laufzeiten von 12 bis 84 Monaten, auf Wunsch mit Anzahlung oder Schlussrate. Persönliche Beratung in Jülich.`,
  alternates: { canonical: "/finanzierung" },
};

export default function FinanzierungPage() {
  return (
    <ServicePage href="/finanzierung" title="Finanzierung" lead="Bequeme Monatsraten, Laufzeiten von 12 bis 84 Monaten.">
      <p>
        Wir vermitteln Ihnen eine Finanzierung über unsere Bankpartner. Gemeinsam legen wir Laufzeit, Anzahlung und Monatsrate so fest,
        dass sie zu Ihnen passt.
      </p>
      <h2>So funktioniert es</h2>
      <ul>
        <li>Fahrzeug aussuchen und Wunschrate mit uns besprechen</li>
        <li>Laufzeit zwischen 12 und 84 Monaten wählen, mit oder ohne Anzahlung</li>
        <li>Ihr bisheriges Auto kann als Anzahlung dienen</li>
      </ul>
      <h2>Was Sie mitbringen sollten</h2>
      <ul>
        <li>Personalausweis oder Reisepass mit Meldebescheinigung</li>
        <li>Die letzten beiden Gehaltsnachweise</li>
        <li>Ihre Bankverbindung (IBAN)</li>
      </ul>
      <p className="text-sm text-muted">
        Ein konkretes Finanzierungsbeispiel mit effektivem Jahreszins erhalten Sie im persönlichen Angebot. Bonität vorausgesetzt.
      </p>
    </ServicePage>
  );
}
