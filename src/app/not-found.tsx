import Link from "next/link";

export default function NotFound() {
  return (
    <section className="container-page py-14 text-center md:py-20">
      <h1 className="wide mx-auto max-w-xl text-2xl font-medium md:text-[2rem]">Diese Seite gibt es nicht (mehr).</h1>
      <p className="mx-auto mt-3 max-w-lg text-sm text-ink/75 md:text-base">
        Wenn Sie ein Fahrzeug gesucht haben: Es ist wahrscheinlich bereits verkauft. In unserem aktuellen Bestand finden Sie sicher eine gute Alternative.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link href="/fahrzeuge" className="btn-primary">Aktuelle Fahrzeuge ansehen</Link>
        <Link href="/" className="btn-secondary">Zur Startseite</Link>
      </div>
    </section>
  );
}
