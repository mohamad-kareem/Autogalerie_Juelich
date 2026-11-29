"use client";

import { useEffect, useState } from "react";
import { inquirySubjects } from "@/lib/forms";
import { CheckBox, choiceInput } from "./Choice";
import { describedBy, ErrorBanner, Field, Honeypot, PrivacyNote, SuccessPanel, useSubmit } from "./shared";

export function InquiryForm({
  vehicleId,
  vehicleTitle,
  withSubject = false,
  idPrefix = "inq",
}: {
  vehicleId?: string;
  vehicleTitle?: string;
  withSubject?: boolean;
  idPrefix?: string;
}) {
  const { status, setStatus, submit, fieldError } = useSubmit("/api/anfrage");
  const [testDrive, setTestDrive] = useState(false);
  const [subject, setSubject] = useState("Allgemeine Anfrage");
  const wantsDate = testDrive || (withSubject && subject === "Probefahrt");

  // "/kontakt?anliegen=Probefahrt" (e.g. from the header button) preselects the topic.
  useEffect(() => {
    if (!withSubject) return;
    const wanted = new URLSearchParams(window.location.search).get("anliegen");
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (wanted && inquirySubjects.includes(wanted)) setSubject(wanted);
  }, [withSubject]);
  const id = (n: string) => `${idPrefix}-${n}`;

  if (status.state === "success") {
    return (
      <SuccessPanel title="Vielen Dank für Ihre Anfrage!">
        <p>Wir melden uns schnellstmöglich bei Ihnen, in der Regel innerhalb eines Werktags.</p>
        <button type="button" className="mt-4 text-sm font-medium text-slate underline underline-offset-4" onClick={() => setStatus({ state: "idle" })}>
          Weitere Nachricht senden
        </button>
      </SuccessPanel>
    );
  }

  return (
    <form
      className="relative space-y-3"
      onSubmit={async (e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        await submit({
          name: fd.get("name"),
          email: fd.get("email"),
          phone: fd.get("phone"),
          subject: withSubject ? fd.get("subject") : testDrive ? `Probefahrt: ${vehicleTitle}` : `Anfrage: ${vehicleTitle}`,
          message: fd.get("message"),
          date: wantsDate ? fd.get("date") : "",
          time: wantsDate ? fd.get("time") : "",
          vehicleId: vehicleId ?? "",
          website: fd.get("website"),
        });
      }}
    >
      <Honeypot />
      {withSubject && (
        <Field id={id("subject")} label="Anliegen" required error={fieldError("subject")}>
          <select id={id("subject")} name="subject" required className="field" value={subject} onChange={(e) => setSubject(e.target.value)}>
            {inquirySubjects.map((s) => <option key={s}>{s}</option>)}
          </select>
        </Field>
      )}
      {withSubject && subject === "Probefahrt" && <DateTime id={id} />}
      <div className="grid gap-3 sm:grid-cols-2">
        <Field id={id("name")} label="Name" required error={fieldError("name")} className="sm:col-span-2">
          <input id={id("name")} name="name" required minLength={2} maxLength={120} autoComplete="name" className="field" aria-invalid={!!fieldError("name")} aria-describedby={describedBy(id("name"), fieldError("name"))} />
        </Field>
        <Field id={id("email")} label="E-Mail" required error={fieldError("email")}>
          <input id={id("email")} name="email" type="email" required maxLength={200} autoComplete="email" className="field" aria-invalid={!!fieldError("email")} aria-describedby={describedBy(id("email"), fieldError("email"))} />
        </Field>
        <Field id={id("phone")} label="Telefon" error={fieldError("phone")}>
          <input id={id("phone")} name="phone" type="tel" maxLength={60} autoComplete="tel" className="field" />
        </Field>
      </div>
      <Field id={id("message")} label="Nachricht" required error={fieldError("message")}>
        <textarea
          id={id("message")}
          name="message"
          required
          minLength={5}
          maxLength={5000}
          rows={4}
          className="field resize-y"
          defaultValue={vehicleTitle ? `Guten Tag,\n\nich interessiere mich für den ${vehicleTitle}. Bitte kontaktieren Sie mich.\n` : ""}
          aria-invalid={!!fieldError("message")}
          aria-describedby={describedBy(id("message"), fieldError("message"))}
        />
      </Field>
      {vehicleId && (
        <div className="rounded-[3px] border border-line bg-white p-3">
          <label className="flex cursor-pointer items-center gap-3 text-sm font-medium">
            <input type="checkbox" checked={testDrive} onChange={(e) => setTestDrive(e.target.checked)} className={choiceInput} />
            <CheckBox />
            Probefahrt-Wunschtermin angeben
          </label>
          {testDrive && <DateTime id={id} className="mt-4" />}
        </div>
      )}
      <ErrorBanner status={status} />
      <button type="submit" className="btn-primary w-full" disabled={status.state === "sending"}>
        {status.state === "sending" ? "Wird gesendet …" : "Anfrage senden"}
      </button>
      <PrivacyNote />
    </form>
  );
}

function DateTime({ id, className = "" }: { id: (n: string) => string; className?: string }) {
  return (
    <div className={`grid grid-cols-2 gap-3 ${className}`}>
      <div>
        <label htmlFor={id("date")} className="field-label">Wunschdatum</label>
        <input id={id("date")} name="date" type="date" required className="field" />
      </div>
      <div>
        <label htmlFor={id("time")} className="field-label">Uhrzeit</label>
        <input id={id("time")} name="time" type="time" required min="10:00" max="18:00" step={900} className="field" />
      </div>
    </div>
  );
}
