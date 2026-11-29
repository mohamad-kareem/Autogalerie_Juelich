"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  PAGE_SIZE,
  applyFilters,
  filtersToParams,
  kmSteps,
  parseFilters,
  priceSteps,
  sortOptions,
  uniqueSorted,
  type Filters,
} from "@/lib/cars/filters";
import type { CarSummary } from "@/lib/cars/types";
import { formatNumber, formatPrice } from "@/lib/format";
import { CarCard } from "./CarCard";
import { ChevronLeft, ChevronRight, CloseIcon, FilterIcon } from "./Icons";

export function StockBrowser({ cars }: { cars: CarSummary[] }) {
  const sp = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const f = useMemo(() => parseFilters(new URLSearchParams(sp.toString())), [sp]);
  const [sheet, setSheet] = useState(false);
  const topRef = useRef<HTMLDivElement>(null);

  const result = useMemo(() => applyFilters(cars, f), [cars, f]);
  const pages = Math.max(1, Math.ceil(result.length / PAGE_SIZE));
  const page = Math.min(f.seite, pages);
  const visible = result.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const options = useMemo(() => {
    const years = cars.map((c) => c.year).filter((y): y is number => !!y);
    const minY = years.length ? Math.min(...years) : 2010;
    const maxY = years.length ? Math.max(...years) : 2026;
    return {
      makes: uniqueSorted(cars.map((c) => c.make)),
      models: uniqueSorted(cars.filter((c) => !f.marke || c.make === f.marke).map((c) => c.model)),
      fuels: uniqueSorted(cars.map((c) => c.fuel)),
      gearboxes: uniqueSorted(cars.map((c) => c.gearbox)),
      years: Array.from({ length: maxY - minY + 1 }, (_, i) => maxY - i),
    };
  }, [cars, f.marke]);

  const update = (patch: Partial<Filters>, keepPage = false) => {
    const next = { ...f, ...patch, seite: keepPage ? (patch.seite ?? f.seite) : 1 };
    const p = filtersToParams(next);
    router.replace(`${pathname}${p.size ? `?${p}` : ""}`, { scroll: false });
  };

  useEffect(() => {
    document.body.style.overflow = sheet ? "hidden" : "";
  }, [sheet]);

  const activeCount = [f.marke, f.modell, f.preisVon, f.preisBis, f.ezVon, f.ezBis, f.kmBis, f.kraftstoff, f.getriebe].filter(Boolean).length;

  const pageHref = (n: number) => {
    const p = filtersToParams({ ...f, seite: n });
    return `${pathname}${p.size ? `?${p}` : ""}`;
  };

  const panel = (px: string) => (
    <div className="space-y-3.5">
      <Select id={`${px}-marke`} label="Marke" value={f.marke} onChange={(v) => update({ marke: v, modell: "" })} empty="Alle Marken" options={options.makes.map((m) => [m, m])} />
      <Select id={`${px}-modell`} label="Modell" value={f.modell} onChange={(v) => update({ modell: v })} empty="Alle Modelle" options={options.models.map((m) => [m, m])} disabled={!f.marke} />
      <fieldset>
        <legend className="field-label">Preis</legend>
        <div className="grid grid-cols-2 gap-2">
          <Select id={`${px}-preis-von`} label="Preis von" srOnly value={f.preisVon ? String(f.preisVon) : ""} onChange={(v) => update({ preisVon: v ? Number(v) : null })} empty="von" options={priceSteps.map((p) => [String(p), formatPrice(p)])} />
          <Select id={`${px}-preis-bis`} label="Preis bis" srOnly value={f.preisBis ? String(f.preisBis) : ""} onChange={(v) => update({ preisBis: v ? Number(v) : null })} empty="bis" options={priceSteps.map((p) => [String(p), formatPrice(p)])} />
        </div>
      </fieldset>
      <fieldset>
        <legend className="field-label">Erstzulassung</legend>
        <div className="grid grid-cols-2 gap-2">
          <Select id={`${px}-ez-von`} label="Erstzulassung von" srOnly value={f.ezVon ? String(f.ezVon) : ""} onChange={(v) => update({ ezVon: v ? Number(v) : null })} empty="von" options={[...options.years].reverse().map((y) => [String(y), String(y)])} />
          <Select id={`${px}-ez-bis`} label="Erstzulassung bis" srOnly value={f.ezBis ? String(f.ezBis) : ""} onChange={(v) => update({ ezBis: v ? Number(v) : null })} empty="bis" options={options.years.map((y) => [String(y), String(y)])} />
        </div>
      </fieldset>
      <Select id={`${px}-km`} label="Kilometer bis" value={f.kmBis ? String(f.kmBis) : ""} onChange={(v) => update({ kmBis: v ? Number(v) : null })} empty="Beliebig" options={kmSteps.map((k) => [String(k), `${formatNumber(k)} km`])} />
      <Select id={`${px}-kraftstoff`} label="Kraftstoff" value={f.kraftstoff} onChange={(v) => update({ kraftstoff: v })} empty="Alle" options={options.fuels.map((x) => [x, x])} />
      <Select id={`${px}-getriebe`} label="Getriebe" value={f.getriebe} onChange={(v) => update({ getriebe: v })} empty="Alle" options={options.gearboxes.map((x) => [x, x])} />
      {activeCount > 0 && (
        <button type="button" onClick={() => update({ marke: "", modell: "", preisVon: null, preisBis: null, ezVon: null, ezBis: null, kmBis: null, kraftstoff: "", getriebe: "" })} className="text-xs font-medium text-slate underline underline-offset-4 hover:text-ink">
          Alle Filter zurücksetzen
        </button>
      )}
    </div>
  );

  return (
    <div ref={topRef} className="grid gap-6 lg:grid-cols-[250px_1fr]">
      <aside className="hidden lg:block" aria-label="Filter">
        <div className="sticky top-20 rounded-[var(--radius-card)] border border-line bg-white p-4">
          <h2 className="mb-4 text-sm font-medium uppercase tracking-wider text-ink/80">Filter</h2>
          {panel("d")}
        </div>
      </aside>

      {sheet && (
        <div role="dialog" aria-modal="true" aria-label="Filter" className="fixed inset-0 z-50 flex flex-col bg-white lg:hidden">
          <div className="flex h-16 items-center justify-between border-b border-line px-4">
            <h2 className="text-lg font-medium">Filter</h2>
            <button type="button" aria-label="Filter schließen" onClick={() => setSheet(false)} className="grid h-11 w-11 place-items-center rounded-[3px] hover:bg-surface">
              <CloseIcon />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4">{panel("m")}</div>
          <div className="border-t border-line p-4">
            <button type="button" className="btn-primary w-full" onClick={() => setSheet(false)}>
              {result.length} Fahrzeuge anzeigen
            </button>
          </div>
        </div>
      )}

      <div>
        <h2 className="sr-only">Suchergebnisse</h2>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted" aria-live="polite">
            <span className="num font-medium text-ink">{result.length}</span> {result.length === 1 ? "Fahrzeug" : "Fahrzeuge"}
          </p>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setSheet(true)} className="btn-secondary min-h-9! px-3! py-1.5! lg:hidden">
              <FilterIcon className="h-4 w-4" /> Filter{activeCount ? ` (${activeCount})` : ""}
            </button>
            <label htmlFor="sort" className="sr-only">Sortierung</label>
            <select id="sort" value={f.sortierung} onChange={(e) => update({ sortierung: e.target.value })} className="field w-auto! py-1.5!">
              {sortOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
        </div>

        {visible.length === 0 ? (
          <div className="rounded-[var(--radius-card)] border border-dashed border-line p-10 text-center">
            <p className="text-lg font-medium">Keine Fahrzeuge mit diesen Filtern.</p>
            <p className="mt-2 text-muted">Ändern Sie die Filter oder fragen Sie uns: Wir suchen gern das passende Auto für Sie.</p>
            <Link href="/kontakt" className="btn-primary mt-6">Suchauftrag senden</Link>
          </div>
        ) : (
          <ul className="grid gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((car, i) => (
              <li key={car.id}>
                <CarCard car={car} priority={i < 3 && page === 1} />
              </li>
            ))}
          </ul>
        )}

        {pages > 1 && (
          <nav aria-label="Seiten" className="mt-8 flex items-center justify-center gap-1">
            {page > 1 ? (
              <Link href={pageHref(page - 1)} scroll={false} onClick={() => topRef.current?.scrollIntoView({ behavior: "smooth" })} className="grid h-9 w-9 place-items-center rounded-md border border-line hover:border-slate" aria-label="Vorherige Seite">
                <ChevronLeft />
              </Link>
            ) : null}
            {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
              <Link
                key={n}
                href={pageHref(n)}
                scroll={false}
                onClick={() => topRef.current?.scrollIntoView({ behavior: "smooth" })}
                aria-current={n === page ? "page" : undefined}
                className={`num grid h-9 min-w-9 place-items-center rounded-md border px-2.5 text-sm font-medium ${n === page ? "border-slate bg-slate text-white" : "border-line hover:border-slate"}`}
              >
                {n}
              </Link>
            ))}
            {page < pages ? (
              <Link href={pageHref(page + 1)} scroll={false} onClick={() => topRef.current?.scrollIntoView({ behavior: "smooth" })} className="grid h-9 w-9 place-items-center rounded-md border border-line hover:border-slate" aria-label="Nächste Seite">
                <ChevronRight />
              </Link>
            ) : null}
          </nav>
        )}
      </div>
    </div>
  );
}

function Select({
  id,
  label,
  value,
  onChange,
  options,
  empty,
  disabled,
  srOnly,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: [string, string][];
  empty: string;
  disabled?: boolean;
  srOnly?: boolean;
}) {
  return (
    <div>
      <label htmlFor={id} className={srOnly ? "sr-only" : "field-label"}>{label}</label>
      <select id={id} className="field" value={value} onChange={(e) => onChange(e.target.value)} disabled={disabled}>
        <option value="">{empty}</option>
        {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </div>
  );
}
