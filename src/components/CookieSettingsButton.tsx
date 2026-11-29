"use client";

import { openConsentSettings } from "@/lib/consent";

export function CookieSettingsButton() {
  return (
    <button type="button" onClick={openConsentSettings} className="btn-secondary">
      Cookie-Einstellungen ändern
    </button>
  );
}
