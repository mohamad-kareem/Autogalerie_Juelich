"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { site } from "@/lib/site";
import { AlertIcon, CheckIcon } from "../Icons";

export type Status =
  | { state: "idle" }
  | { state: "sending" }
  | { state: "success" }
  | { state: "error"; message: string; fields?: Record<string, string> };

export function useSubmit(url: string) {
  const [status, setStatus] = useState<Status>({ state: "idle" });
  const startedAt = useRef(0);
  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  async function submit(payload: Record<string, unknown>) {
    setStatus({ state: "sending" });
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, startedAt: startedAt.current }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        setStatus({ state: "success" });
        return true;
      }
      setStatus({ state: "error", message: data.error || "Das hat leider nicht geklappt.", fields: data.fields });
    } catch {
      setStatus({ state: "error", message: "Keine Verbindung. Bitte prüfen Sie Ihre Internetverbindung." });
    }
    return false;
  }

  const fieldError = (name: string) => (status.state === "error" ? status.fields?.[name] : undefined);
  return { status, setStatus, submit, fieldError };
}

export function Honeypot() {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
      <label>
        Website (bitte leer lassen)
        <input type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
      </label>
    </div>
  );
}

export function Field({
  id,
  label,
  error,
  hint,
  required,
  children,
  className = "",
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="field-label">
        {label}
        {required ? <span className="text-error"> *</span> : <span className="font-normal text-muted"> (optional)</span>}
      </label>
      {children}
      {hint && !error && <p id={`${id}-hint`} className="mt-1.5 text-xs text-muted">{hint}</p>}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 flex items-center gap-1.5 text-sm text-error">
          <AlertIcon className="h-4 w-4 shrink-0" /> {error}
        </p>
      )}
    </div>
  );
}

export const describedBy = (id: string, error?: string, hint?: string) =>
  error ? `${id}-error` : hint ? `${id}-hint` : undefined;

export function ErrorBanner({ status }: { status: Status }) {
  if (status.state !== "error") return null;
  return (
    <div role="alert" className="flex gap-3 rounded-[3px] border border-error/30 bg-error/5 p-3 text-sm text-ink">
      <AlertIcon className="mt-0.5 h-5 w-5 shrink-0 text-error" />
      <div>
        <p className="font-medium text-error">{status.message}</p>
        <p className="mt-1 text-muted">
          Sie erreichen uns auch telefonisch unter{" "}
          <a href={site.phoneHref} className="font-medium text-ink underline">{site.phone}</a>.
        </p>
      </div>
    </div>
  );
}

export function SuccessPanel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div role="status" className="rounded-[var(--radius-card)] border border-success/30 bg-success/5 p-5 text-center sm:p-6">
      <span className="mx-auto grid h-10 w-10 place-items-center rounded-full bg-success text-white">
        <CheckIcon className="h-6 w-6" />
      </span>
      <h3 className="mt-3 text-lg font-medium">{title}</h3>
      <div className="mt-1.5 text-sm text-ink/75">{children}</div>
    </div>
  );
}

export function PrivacyNote() {
  return (
    <p className="text-xs leading-relaxed text-muted">
      Mit dem Absenden verarbeiten wir Ihre Angaben, um Ihre Anfrage zu beantworten. Details in der{" "}
      <a href="/datenschutz" className="underline underline-offset-2 hover:text-ink">Datenschutzerklärung</a>.
    </p>
  );
}
