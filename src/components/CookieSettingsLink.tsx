"use client";

import { openConsentSettings } from "@/lib/consent";

export function CookieSettingsLink() {
  return (
    <button type="button" onClick={openConsentSettings} className="text-white/80 hover:text-white">
      Cookie-Einstellungen
    </button>
  );
}
