"use client";

import { useSyncExternalStore } from "react";

export type Consent = { necessary: true; externalMedia: boolean; decidedAt: string };
const KEY = "ag-consent-v1";
const EVENT = "ag-consent-change";
const MAX_AGE_MS = 365 * 24 * 60 * 60 * 1000;

function read(): Consent | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const c = JSON.parse(raw) as Consent;
    if (Date.now() - new Date(c.decidedAt).getTime() > MAX_AGE_MS) return null;
    return c;
  } catch {
    return null;
  }
}

let cache: { raw: string | null; value: Consent | null } = { raw: undefined as unknown as null, value: null };
function snapshot(): Consent | null {
  const raw = typeof localStorage === "undefined" ? null : localStorage.getItem(KEY);
  if (raw !== cache.raw) cache = { raw, value: read() };
  return cache.value;
}

export function saveConsent(externalMedia: boolean) {
  const c: Consent = { necessary: true, externalMedia, decidedAt: new Date().toISOString() };
  localStorage.setItem(KEY, JSON.stringify(c));
  window.dispatchEvent(new Event(EVENT));
}

export function openConsentSettings() {
  window.dispatchEvent(new Event("ag-consent-open"));
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

/** Returns undefined during SSR, null if no decision yet, otherwise the stored consent. */
export function useConsent(): Consent | null | undefined {
  return useSyncExternalStore(subscribe, snapshot, () => undefined);
}
