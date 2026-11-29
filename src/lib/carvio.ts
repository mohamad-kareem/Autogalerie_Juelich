import "server-only";

export type CarvioResult =
  | { ok: true; id: string }
  | { ok: false; status: number; error: string; field?: string };

/** Sends a submission to Carvio's website API. Never call this from the browser. */
export async function sendToCarvio(path: "anfragen" | "ankauf", body: unknown, timeoutMs = 15_000): Promise<CarvioResult> {
  const base = process.env.CARVIO_URL?.replace(/\/$/, "");
  const key = process.env.CARVIO_API_KEY;
  if (!base || !key) {
    console.error("Carvio is not configured (CARVIO_URL / CARVIO_API_KEY missing).");
    return { ok: false, status: 503, error: "Das Formular ist gerade nicht verfügbar." };
  }

  let res: Response;
  try {
    res = await fetch(`${base}/api/website/${path}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (err) {
    console.error(`Carvio ${path} request failed:`, err);
    return { ok: false, status: 504, error: "Der Server hat nicht rechtzeitig geantwortet." };
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const data: any = await res.json().catch(() => ({}));
  if (res.status === 201 && data?.ok) return { ok: true, id: String(data.id) };

  console.error(`Carvio ${path} responded ${res.status}:`, data);
  if (res.status === 422) {
    return { ok: false, status: 422, error: String(data?.error ?? "Bitte prüfen Sie Ihre Angaben."), field: data?.field };
  }
  // 401, 413, 415, 500 etc.: don't expose internals to visitors
  return { ok: false, status: res.status, error: "Ihre Nachricht konnte nicht gespeichert werden." };
}
