"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { filtersToParams, priceSteps, uniqueSorted } from "@/lib/cars/filters";
import { formatPrice } from "@/lib/format";

export function QuickSearch({ options }: { options: { make: string; model: string; price: number }[] }) {
  const router = useRouter();
  const [marke, setMarke] = useState("");
  const [modell, setModell] = useState("");
  const [preisBis, setPreisBis] = useState("");

  const makes = useMemo(() => uniqueSorted(options.map((o) => o.make)), [options]);
  const models = useMemo(() => uniqueSorted(options.filter((o) => o.make === marke).map((o) => o.model)), [options, marke]);
  const count = options.filter(
    (o) => (!marke || o.make === marke) && (!modell || o.model === modell) && (!preisBis || o.price <= Number(preisBis)),
  ).length;

  return (
    <form
      role="search"
      aria-label="Schnellsuche"
      onSubmit={(e) => {
        e.preventDefault();
        const p = filtersToParams({ marke, modell, preisBis: preisBis ? Number(preisBis) : null });
        router.push(`/fahrzeuge${p.size ? `?${p}` : ""}`);
      }}
      className="grid gap-3 rounded-md bg-white p-3 shadow-[0_20px_50px_-20px_rgb(0_0_0/0.5)] ring-1 ring-black/5 sm:grid-cols-2 sm:p-4 lg:grid-cols-[1fr_1fr_1fr_auto]"
    >
      <div>
        <label htmlFor="qs-marke" className="field-label">Marke</label>
        <select id="qs-marke" className="field" value={marke} onChange={(e) => { setMarke(e.target.value); setModell(""); }}>
          <option value="">Alle Marken</option>
          {makes.map((m) => <option key={m} value={m}>{m}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="qs-modell" className="field-label">Modell</label>
        <select id="qs-modell" className="field" value={modell} onChange={(e) => setModell(e.target.value)} disabled={!marke}>
          <option value="">{marke ? "Alle Modelle" : "Erst Marke wählen"}</option>
          {models.map((m) => <option key={m} value={m}>{m}</option>)}
        </select>
      </div>
      <div className="sm:col-span-2 lg:col-span-1">
        <label htmlFor="qs-preis" className="field-label">Preis bis</label>
        <select id="qs-preis" className="field" value={preisBis} onChange={(e) => setPreisBis(e.target.value)}>
          <option value="">Beliebig</option>
          {priceSteps.map((p) => <option key={p} value={p}>{formatPrice(p)}</option>)}
        </select>
      </div>
      <div className="flex items-end sm:col-span-2 lg:col-span-1">
        <button type="submit" className="btn-primary w-full lg:w-auto lg:px-6">
          {count} Fahrzeuge anzeigen
        </button>
      </div>
    </form>
  );
}
