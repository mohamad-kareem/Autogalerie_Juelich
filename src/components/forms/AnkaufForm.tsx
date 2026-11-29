"use client";

import { useRef, useState } from "react";
import { ankaufFeatures, MAX_PHOTO_BYTES, MAX_PHOTOS, PHOTO_TYPES } from "@/lib/forms";
import { AlertIcon, CameraIcon, CloseIcon } from "../Icons";
import { CheckBox, choiceChip, choiceInput, RadioDot } from "./Choice";
import { describedBy, ErrorBanner, Field, Honeypot, PrivacyNote, SuccessPanel, useSubmit } from "./shared";

type Photo = { key: string; name: string; preview: string; state: "uploading" | "done" | "error"; url?: string; error?: string };
type Signature = { cloudName: string; apiKey: string; signature: string; params: Record<string, string | number>; at: number };

const fuels = ["Benzin", "Diesel", "Hybrid (Benzin/Elektro)", "Hybrid (Diesel/Elektro)", "Plug-in-Hybrid", "Elektro", "Autogas (LPG)", "Erdgas (CNG)", "Sonstige"];
const gearboxes = ["Schaltgetriebe", "Automatik", "Halbautomatik"];

function isImage(file: File) {
  if (PHOTO_TYPES.includes(file.type)) return true;
  return /\.(jpe?g|png|webp|heic|heif)$/i.test(file.name);
}

export function AnkaufForm() {
  const { status, setStatus, submit, fieldError } = useSubmit("/api/ankauf");
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [photoMsg, setPhotoMsg] = useState<string | null>(null);
  const sig = useRef<Signature | null>(null);
  const input = useRef<HTMLInputElement>(null);

  async function getSignature(): Promise<Signature> {
    if (sig.current && Date.now() - sig.current.at < 45 * 60 * 1000) return sig.current;
    const res = await fetch("/api/ankauf/upload", { method: "POST" });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) throw new Error(data.error || "Foto-Upload ist gerade nicht möglich.");
    sig.current = { ...data, at: Date.now() };
    return sig.current!;
  }

  async function upload(photo: Photo, file: File) {
    const set = (patch: Partial<Photo>) => setPhotos((list) => list.map((p) => (p.key === photo.key ? { ...p, ...patch } : p)));
    try {
      const s = await getSignature();
      const fd = new FormData();
      fd.append("file", file);
      fd.append("api_key", s.apiKey);
      fd.append("signature", s.signature);
      for (const [k, v] of Object.entries(s.params)) fd.append(k, String(v));
      const res = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(s.cloudName)}/image/upload`, { method: "POST", body: fd });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.secure_url) throw new Error(data?.error?.message ? "Dieses Bild konnte nicht verarbeitet werden." : "Upload fehlgeschlagen.");
      set({ state: "done", url: data.secure_url });
    } catch (err) {
      set({ state: "error", error: err instanceof Error ? err.message : "Upload fehlgeschlagen." });
    }
  }

  function addFiles(files: FileList | null) {
    if (!files) return;
    setPhotoMsg(null);
    const free = MAX_PHOTOS - photos.length;
    const list = Array.from(files);
    if (list.length > free) setPhotoMsg(`Maximal ${MAX_PHOTOS} Fotos. ${list.length - free > 0 ? `${list.length - Math.max(free, 0)} wurden nicht übernommen.` : ""}`);
    const accepted: [Photo, File][] = [];
    for (const file of list.slice(0, Math.max(free, 0))) {
      if (!isImage(file)) {
        setPhotoMsg(`„${file.name}“ ist kein unterstütztes Bild (JPG, PNG, WebP oder HEIC).`);
        continue;
      }
      if (file.size > MAX_PHOTO_BYTES) {
        setPhotoMsg(`„${file.name}“ ist größer als 10 MB.`);
        continue;
      }
      const isHeic = /hei[cf]/i.test(file.type) || /\.hei[cf]$/i.test(file.name);
      accepted.push([
        { key: `${file.name}-${file.size}-${file.lastModified}-${Math.random()}`, name: file.name, preview: isHeic ? "" : URL.createObjectURL(file), state: "uploading" },
        file,
      ]);
    }
    setPhotos((p) => [...p, ...accepted.map(([ph]) => ph)]);
    accepted.forEach(([ph, file]) => upload(ph, file));
    if (input.current) input.current.value = "";
  }

  function remove(key: string) {
    setPhotos((list) => {
      const p = list.find((x) => x.key === key);
      if (p?.preview) URL.revokeObjectURL(p.preview);
      return list.filter((x) => x.key !== key);
    });
  }

  const uploading = photos.some((p) => p.state === "uploading");
  const e = fieldError;

  if (status.state === "success") {
    return (
      <SuccessPanel title="Vielen Dank! Ihr Fahrzeug ist bei uns angekommen.">
        <p>Wir sehen uns die Angaben an und melden uns mit einem unverbindlichen Angebot, meist innerhalb eines Werktags.</p>
        <button type="button" className="mt-4 text-sm font-medium text-slate underline underline-offset-4" onClick={() => { setPhotos([]); setStatus({ state: "idle" }); }}>
          Weiteres Fahrzeug anbieten
        </button>
      </SuccessPanel>
    );
  }

  const text = (id: string, label: string, opts: { required?: boolean; type?: string; inputMode?: "numeric" | "text"; placeholder?: string; max?: number; auto?: string; hint?: string; className?: string } = {}) => (
    <Field id={`ak-${id}`} label={label} required={opts.required} error={e(id)} hint={opts.hint} className={opts.className}>
      <input
        id={`ak-${id}`}
        name={id}
        type={opts.type ?? "text"}
        inputMode={opts.inputMode}
        required={opts.required}
        maxLength={opts.max}
        placeholder={opts.placeholder}
        autoComplete={opts.auto ?? "off"}
        className="field"
        aria-invalid={!!e(id)}
        aria-describedby={describedBy(`ak-${id}`, e(id), opts.hint)}
      />
    </Field>
  );

  return (
    <form
      className="relative space-y-8"
      onSubmit={async (ev) => {
        ev.preventDefault();
        if (uploading) return;
        const fd = new FormData(ev.currentTarget);
        const get = (k: string) => String(fd.get(k) ?? "");
        const ok = await submit({
          brand: get("brand"),
          model: get("model"),
          firstRegistration: get("firstRegistration"),
          mileage: get("mileage"),
          fuel: get("fuel"),
          gearbox: get("gearbox"),
          powerPs: get("powerPs"),
          accidentFree: get("accidentFree"),
          tuvUntil: get("tuvUntil"),
          askingPrice: get("askingPrice"),
          previousOwners: get("previousOwners"),
          exteriorColor: get("exteriorColor"),
          description: get("description"),
          features: fd.getAll("features").map(String),
          name: get("name"),
          email: get("email"),
          phone: get("phone"),
          zip: get("zip"),
          photos: photos.filter((p) => p.state === "done" && p.url).map((p) => p.url),
          website: get("website"),
        });
        if (!ok) window.scrollTo({ top: (ev.target as HTMLElement).getBoundingClientRect().top + window.scrollY - 120, behavior: "smooth" });
      }}
    >
      <Honeypot />
      <ErrorBanner status={status} />

      <fieldset className="space-y-4">
        <legend className="mb-3 text-base font-medium">1. Ihr Fahrzeug</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {text("brand", "Marke", { required: true, max: 60, placeholder: "z. B. VW" })}
          {text("model", "Modell", { required: true, max: 80, placeholder: "z. B. Golf 1.5 TSI" })}
          {text("firstRegistration", "Erstzulassung", { max: 20, placeholder: "MM/JJJJ" })}
          {text("mileage", "Kilometerstand", { inputMode: "numeric", max: 12, placeholder: "z. B. 85000" })}
          <Field id="ak-fuel" label="Kraftstoff" error={e("fuel")}>
            <select id="ak-fuel" name="fuel" className="field" defaultValue="">
              <option value="">Bitte wählen</option>
              {fuels.map((f) => <option key={f}>{f}</option>)}
            </select>
          </Field>
          <Field id="ak-gearbox" label="Getriebe" error={e("gearbox")}>
            <select id="ak-gearbox" name="gearbox" className="field" defaultValue="">
              <option value="">Bitte wählen</option>
              {gearboxes.map((f) => <option key={f}>{f}</option>)}
            </select>
          </Field>
          {text("powerPs", "Leistung (PS)", { inputMode: "numeric", max: 6 })}
          {text("tuvUntil", "TÜV bis", { max: 7, placeholder: "MM/JJJJ", hint: "Monat und Jahr der nächsten HU" })}
          {text("previousOwners", "Anzahl Vorbesitzer", { inputMode: "numeric", max: 3 })}
          {text("exteriorColor", "Farbe", { max: 60 })}
        </div>
        <fieldset>
          <legend className="field-label">Unfallfrei? <span className="font-normal text-muted">(optional)</span></legend>
          <div className="flex flex-wrap gap-2">
            {[["yes", "Ja"], ["no", "Nein"], ["unknown", "Weiß nicht"]].map(([v, l]) => (
              <label key={v} className={choiceChip}>
                <input type="radio" name="accidentFree" value={v} className={choiceInput} />
                <RadioDot />
                {l}
              </label>
            ))}
          </div>
        </fieldset>
        {text("askingPrice", "Ihre Preisvorstellung (€)", { inputMode: "numeric", max: 10 })}
      </fieldset>

      <fieldset>
        <legend className="mb-3 text-base font-medium">2. Ausstattung &amp; Zustand</legend>
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-4">
          {ankaufFeatures.map((f) => (
            <label key={f} className={choiceChip}>
              <input type="checkbox" name="features" value={f} className={choiceInput} />
              <CheckBox />
              {f}
            </label>
          ))}
        </div>
        <Field id="ak-description" label="Beschreibung" error={e("description")} className="mt-4" hint="Zustand, Schäden, letzte Inspektion, Besonderheiten">
          <textarea id="ak-description" name="description" rows={4} maxLength={5000} className="field resize-y" aria-describedby="ak-description-hint" />
        </Field>
      </fieldset>

      <fieldset>
        <legend className="mb-1 text-base font-medium">3. Fotos</legend>
        <p className="mb-4 text-sm text-muted">Bis zu {MAX_PHOTOS} Fotos (JPG, PNG, WebP oder HEIC, je max. 10 MB). Am besten: vorne, hinten, beide Seiten, Innenraum, Tacho.</p>
        <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
          {photos.map((p) => (
            <li key={p.key} className="relative aspect-[4/3] overflow-hidden rounded-md border border-line bg-surface">
              {p.preview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.preview} alt={p.name} className="h-full w-full object-cover" />
              ) : (
                <span className="grid h-full w-full place-items-center p-2 text-center text-xs text-muted">{p.name}</span>
              )}
              {p.state === "uploading" && (
                <span className="absolute inset-0 grid place-items-center bg-white/70 text-xs font-medium text-ink">
                  <span className="h-6 w-6 animate-spin rounded-full border-2 border-slate border-t-transparent" aria-label="Wird hochgeladen" />
                </span>
              )}
              {p.state === "error" && (
                <span className="absolute inset-x-0 bottom-0 flex items-center gap-1 bg-error px-2 py-1 text-[0.7rem] font-medium text-white">
                  <AlertIcon className="h-3.5 w-3.5" /> {p.error}
                </span>
              )}
              <button type="button" onClick={() => remove(p.key)} aria-label={`Foto ${p.name} entfernen`} className="absolute right-1.5 top-1.5 grid h-8 w-8 place-items-center rounded-full bg-white/90 text-ink shadow hover:bg-white">
                <CloseIcon className="h-4 w-4" />
              </button>
            </li>
          ))}
          {photos.length < MAX_PHOTOS && (
            <li>
              <label className="flex aspect-[4/3] cursor-pointer flex-col items-center justify-center gap-2 rounded-md border-2 border-dashed border-line text-sm font-medium text-slate transition hover:border-slate hover:bg-surface focus-within:border-slate">
                <CameraIcon className="h-6 w-6" />
                Fotos hinzufügen
                <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif" multiple className="sr-only" onChange={(ev) => addFiles(ev.target.files)} />
              </label>
            </li>
          )}
        </ul>
        {(photoMsg || e("photos")) && (
          <p className="mt-2 flex items-center gap-1.5 text-sm text-error" role="alert">
            <AlertIcon className="h-4 w-4" /> {photoMsg || e("photos")}
          </p>
        )}
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="mb-3 text-base font-medium">4. Ihre Kontaktdaten</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {text("name", "Name", { required: true, max: 120, auto: "name", className: "sm:col-span-2" })}
          {text("email", "E-Mail", { required: true, type: "email", max: 200, auto: "email" })}
          {text("phone", "Telefon", { type: "tel", max: 60, auto: "tel" })}
          {text("zip", "PLZ", { inputMode: "numeric", max: 10, auto: "postal-code" })}
        </div>
      </fieldset>

      <div className="space-y-4">
        <button type="submit" className="btn-primary w-full sm:w-auto sm:px-8" disabled={status.state === "sending" || uploading}>
          {uploading ? "Fotos werden hochgeladen …" : status.state === "sending" ? "Wird gesendet …" : "Unverbindliches Angebot anfordern"}
        </button>
        <PrivacyNote />
      </div>
    </form>
  );
}
