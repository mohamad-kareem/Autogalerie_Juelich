import { revalidateTag } from "next/cache";

/**
 * Forces a stock refresh. Called by Vercel Cron (see vercel.json) or manually:
 *   curl -H "Authorization: Bearer $CRON_SECRET" https://<domain>/api/revalidate
 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return Response.json({ ok: false }, { status: 401 });
  }
  revalidateTag("stock", "max");
  return Response.json({ ok: true, revalidated: "stock" }, { headers: { "Cache-Control": "no-store" } });
}
