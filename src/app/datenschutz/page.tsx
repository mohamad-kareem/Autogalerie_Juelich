import type { Metadata } from "next";
import { CookieSettingsButton } from "@/components/CookieSettingsButton";
import { LegalPage } from "@/components/LegalPage";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Datenschutzerklärung",
  alternates: { canonical: "/datenschutz" },
};

const toc = [
  ["verantwortlich", "Verantwortliche Stelle"],
  ["allgemein", "Allgemeine Hinweise"],
  ["hosting", "Hosting und Server-Logfiles"],
  ["speicher", "Cookies und lokaler Speicher"],
  ["anfragen", "Kontakt- und Fahrzeuganfragen"],
  ["ankauf", "Ankauf-Formular und Fotos"],
  ["spam", "Schutz vor Missbrauch"],
  ["fahrzeuge", "Fahrzeugdaten und -bilder (mobile.de)"],
  ["maps", "Google Maps"],
  ["bewertungen", "Google-Bewertungen"],
  ["ki-chat", "KI-Chat-Assistent"],
  ["schriften", "Schriftarten"],
  ["rechte", "Ihre Rechte"],
] as const;

export default function DatenschutzPage() {
  return (
    <LegalPage title="Datenschutzerklärung" href="/datenschutz" toc={toc}>
      <h2 id="verantwortlich">Verantwortliche Stelle</h2>
      <p>
        {site.name}, Inhaber {site.owner}
        <br />
        {site.address.street}, {site.address.zip} {site.address.city}
        <br />
        Telefon: <a href={site.phoneHref}>{site.phone}</a>
        <br />
        E-Mail: <a href={`mailto:${site.email}`}>{site.email}</a>
      </p>

      <h2 id="allgemein">Allgemeine Hinweise</h2>
      <p>Diese Datenschutzerklärung informiert Sie darüber, welche Daten wir erfassen, wofür wir sie nutzen und welche Rechte Sie haben.</p>
      <ul>
        <li>Wir verarbeiten personenbezogene Daten nur, wenn eine Rechtsgrundlage besteht.</li>
        <li>Wir behandeln Ihre Daten vertraulich und geben sie nicht zu Werbezwecken weiter.</li>
        <li>Wir speichern Daten nur so lange wie notwendig.</li>
        <li>Wir setzen keine Analyse-, Tracking- oder Werbedienste ein.</li>
      </ul>

      <h2 id="hosting">Hosting und Server-Logfiles</h2>
      <p>
        Diese Website wird bei Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, USA gehostet. Die Server-Funktionen laufen in
        einem Rechenzentrum in Frankfurt am Main. Beim Aufruf der Website verarbeitet der Hosting-Anbieter technisch notwendige Daten
        wie IP-Adresse, Datum und Uhrzeit, aufgerufene Seite sowie Browser und Betriebssystem. Diese Daten sind erforderlich, um die
        Website bereitzustellen und ihre Sicherheit zu gewährleisten. Mit Vercel besteht ein Vertrag zur Auftragsverarbeitung. Vercel ist
        unter dem EU-US Data Privacy Framework zertifiziert; ergänzend gelten die EU-Standardvertragsklauseln.
      </p>
      <p>Rechtsgrundlage: Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse an einem sicheren und stabilen Betrieb).</p>

      <h2 id="speicher">Cookies und lokaler Speicher</h2>
      <p>
        Wir setzen keine Tracking- oder Werbe-Cookies ein. Ihre Auswahl im Datenschutz-Hinweis speichern wir im lokalen Speicher Ihres
        Browsers (localStorage) für 12 Monate, damit der Hinweis nicht bei jedem Besuch erscheint. Externe Medien (Google Maps) werden
        nur geladen, wenn Sie zustimmen oder die Karte selbst anklicken. Wenn Sie den Chat-Assistenten nutzen, wird der Gesprächsverlauf
        nur im Sitzungsspeicher Ihres Browsers (sessionStorage) abgelegt und beim Schließen des Tabs gelöscht.
      </p>
      <p>Rechtsgrundlage: § 25 Abs. 2 Nr. 2 TDDDG in Verbindung mit Art. 6 Abs. 1 lit. f DSGVO, für externe Medien Ihre Einwilligung nach § 25 Abs. 1 TDDDG und Art. 6 Abs. 1 lit. a DSGVO.</p>
      <p className="!mt-4"><CookieSettingsButton /></p>

      <h2 id="anfragen">Kontakt- und Fahrzeuganfragen</h2>
      <p>
        Wenn Sie uns über ein Formular schreiben, verarbeiten wir Ihre Angaben (Name, E-Mail, Telefon, Anliegen, Nachricht und ggf. einen
        Wunschtermin für eine Probefahrt sowie das betreffende Fahrzeug), um Ihre Anfrage zu bearbeiten und zu beantworten. Die Anfrage
        wird von unserem Server direkt in unser internes Händlersystem (Carvio) übertragen und dort gespeichert, damit wir sie
        nachvollziehbar bearbeiten können. Zugriff haben ausschließlich berechtigte Mitarbeitende.
      </p>
      <p>
        Rechtsgrundlage: Art. 6 Abs. 1 lit. b DSGVO (Vertragsanbahnung) bzw. Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse an der
        Beantwortung allgemeiner Anfragen).
      </p>
      <p>Speicherdauer: so lange, wie es für die Bearbeitung erforderlich ist, bzw. bis zum Ablauf gesetzlicher Aufbewahrungspflichten.</p>

      <h2 id="ankauf">Ankauf-Formular und Fotos</h2>
      <p>
        Wenn Sie uns Ihr Fahrzeug zum Kauf anbieten, verarbeiten wir die Fahrzeugdaten, Ihre Kontaktdaten und die von Ihnen
        hochgeladenen Fotos, um Ihnen ein Angebot zu erstellen. Die Fotos werden direkt aus Ihrem Browser zu Cloudinary übertragen
        (Cloudinary Ltd., Israel, bzw. Cloudinary Inc., USA) und dort gespeichert; die Angaben übermitteln wir an unser Händlersystem
        (Carvio). Bitte achten Sie darauf, dass auf den Fotos keine Personen oder Kennzeichen anderer zu sehen sind. Mit Cloudinary
        besteht ein Vertrag zur Auftragsverarbeitung; für Israel liegt ein Angemessenheitsbeschluss der EU-Kommission vor, für die USA
        gelten die EU-Standardvertragsklauseln bzw. das EU-US Data Privacy Framework.
      </p>
      <p>Rechtsgrundlage: Art. 6 Abs. 1 lit. b DSGVO (Vertragsanbahnung).</p>

      <h2 id="spam">Schutz vor Missbrauch</h2>
      <p>
        Um unsere Formulare vor Spam zu schützen, verarbeiten wir beim Absenden kurzzeitig Ihre IP-Adresse, um die Zahl der Anfragen pro
        Zeitraum zu begrenzen. Dafür nutzen wir ggf. den Dienst Upstash (Upstash Inc., USA) mit Speicherort in der EU (Frankfurt). Die
        Einträge werden nach spätestens 10 Minuten automatisch gelöscht.
      </p>
      <p>Rechtsgrundlage: Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse an der Sicherheit unserer Website).</p>

      <h2 id="fahrzeuge">Fahrzeugdaten und -bilder (mobile.de)</h2>
      <p>
        Unsere Fahrzeugangebote werden über die Schnittstelle von mobile.de geladen. Die Fahrzeugbilder werden direkt von Servern der
        mobile.de GmbH (Albert-Einstein-Ring 26, 14532 Kleinmachnow) bzw. deren Dienstleistern ausgeliefert. Dabei wird Ihre IP-Adresse
        technisch bedingt an diese Server übermittelt.
      </p>
      <p>Rechtsgrundlage: Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse an einer aktuellen Darstellung unseres Bestands).</p>

      <h2 id="maps">Google Maps</h2>
      <p>
        Auf der Startseite und der Kontaktseite können Sie eine Karte von Google Maps anzeigen (Anbieter: Google Ireland Limited, Gordon
        House, Barrow Street, Dublin 4, Irland). Die Karte wird erst geladen, wenn Sie zustimmen oder auf „Karte laden“ klicken. Dann
        werden Daten wie Ihre IP-Adresse an Google übermittelt; eine Übermittlung in die USA ist möglich. Weitere Informationen:{" "}
        <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Datenschutzerklärung von Google</a>.
      </p>
      <p>Rechtsgrundlage: Ihre Einwilligung (Art. 6 Abs. 1 lit. a DSGVO, § 25 Abs. 1 TDDDG). Sie können sie jederzeit über die Cookie-Einstellungen widerrufen.</p>

      <h2 id="bewertungen">Google-Bewertungen</h2>
      <p>
        Auf der Startseite zeigen wir öffentliche Google-Bewertungen unseres Autohauses an. Die Inhalte werden von unserem Server über die
        Google Places API abgerufen und zwischengespeichert. Auch die Profilbilder der Bewertenden lädt unser Server und liefert sie
        selbst aus. Ihr Browser stellt dabei keine Verbindung zu Google her.
      </p>
      <p>Rechtsgrundlage: Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse an der Darstellung von Kundenbewertungen).</p>

      <h2 id="ki-chat">KI-Chat-Assistent</h2>
      <p>
        Auf unserer Website können Sie freiwillig einen Chat-Assistenten nutzen, der Fragen zu unseren Fahrzeugen und Leistungen automatisch
        beantwortet. Erst wenn Sie eine Nachricht absenden, übermittelt unser Server Ihre Nachricht und den bisherigen Gesprächsverlauf an die
        Gemini API von Google (Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Irland), die daraus eine Antwort erzeugt. Eine
        Übermittlung in die USA ist möglich; Google ist unter dem EU-US Data Privacy Framework zertifiziert. Ihre IP-Adresse geben wir dabei
        nicht an Google weiter; wir nutzen sie nur kurzzeitig zum Schutz vor Missbrauch (Begrenzung der Anzahl an Nachrichten).
      </p>
      <p>
        Wir speichern die Chat-Inhalte nicht auf unseren Servern. Der Verlauf liegt nur im Sitzungsspeicher Ihres Browsers und wird beim
        Schließen des Tabs gelöscht. Bitte geben Sie im Chat keine sensiblen Daten ein. Antworten des Assistenten sind automatisch erstellt,
        können Fehler enthalten und sind unverbindlich.
      </p>
      <p>
        Rechtsgrundlage: Art. 6 Abs. 1 lit. b DSGVO (Beantwortung Ihrer Anfrage vor einem möglichen Vertragsschluss) sowie Art. 6 Abs. 1
        lit. f DSGVO (berechtigtes Interesse an einer schnellen Beantwortung von Kundenfragen). Weitere Informationen:{" "}
        <a href="https://ai.google.dev/gemini-api/terms" target="_blank" rel="noopener noreferrer">Nutzungsbedingungen der Gemini API</a>{" "}
        und{" "}
        <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Datenschutzerklärung von Google</a>.
      </p>

      <h2 id="schriften">Schriftarten</h2>
      <p>Die verwendeten Schriftarten sind lokal auf unserem Server eingebunden. Beim Seitenaufruf findet keine Verbindung zu Servern von Google Fonts statt.</p>

      <h2 id="rechte">Ihre Rechte</h2>
      <p>Sie haben nach der DSGVO folgende Rechte:</p>
      <ul>
        <li>Auskunft über Ihre gespeicherten Daten (Art. 15 DSGVO)</li>
        <li>Berichtigung unrichtiger Daten (Art. 16 DSGVO)</li>
        <li>Löschung (Art. 17 DSGVO)</li>
        <li>Einschränkung der Verarbeitung (Art. 18 DSGVO)</li>
        <li>Datenübertragbarkeit (Art. 20 DSGVO)</li>
        <li>Widerspruch gegen die Verarbeitung (Art. 21 DSGVO)</li>
        <li>Widerruf einer Einwilligung mit Wirkung für die Zukunft (Art. 7 Abs. 3 DSGVO)</li>
        <li>Beschwerde bei einer Datenschutz-Aufsichtsbehörde (Art. 77 DSGVO), z. B. bei der Landesbeauftragten für Datenschutz und Informationsfreiheit Nordrhein-Westfalen</li>
      </ul>
      <p>Für Fragen zum Datenschutz wenden Sie sich bitte an die oben genannte verantwortliche Stelle.</p>
    </LegalPage>
  );
}
