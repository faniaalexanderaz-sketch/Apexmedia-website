import "server-only";
import { createHash } from "node:crypto";
import { SITO } from "./sito";

/**
 * Meta Conversions API: manda il Lead anche dal server (più affidabile del solo Pixel).
 * Facoltativo: serve NEXT_PUBLIC_META_PIXEL_ID e META_CAPI_TOKEN. Parte solo con il consenso ai cookie.
 * event_id uguale a quello del Pixel: Meta non conta due volte.
 */
export async function leadMeta(o: { idEvento: string; email?: string | null; telefono?: string; fbp?: string; fbc?: string; ip?: string; ua?: string }) {
  const pixel = process.env.NEXT_PUBLIC_META_PIXEL_ID;
  const token = process.env.META_CAPI_TOKEN;
  if (!pixel || !token) return;
  const h = (s: string) => createHash("sha256").update(s.trim().toLowerCase()).digest("hex");
  const corpo = {
    data: [
      {
        event_name: "Lead",
        event_time: Math.floor(Date.now() / 1000),
        event_id: o.idEvento,
        action_source: "website",
        event_source_url: SITO.url,
        user_data: {
          ...(o.email ? { em: [h(o.email)] } : {}),
          ...(o.telefono ? { ph: [h(o.telefono.replace(/\D/g, ""))] } : {}),
          ...(o.fbp ? { fbp: o.fbp } : {}),
          ...(o.fbc ? { fbc: o.fbc } : {}),
          ...(o.ip ? { client_ip_address: o.ip } : {}),
          ...(o.ua ? { client_user_agent: o.ua } : {}),
        },
      },
    ],
    ...(process.env.META_TEST_EVENT_CODE ? { test_event_code: process.env.META_TEST_EVENT_CODE } : {}),
  };
  const r = await fetch(`https://graph.facebook.com/v21.0/${pixel}/events?access_token=${encodeURIComponent(token)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(corpo),
  }).catch((e) => {
    console.error("Meta CAPI:", e);
    return null;
  });
  if (r && !r.ok) console.error("Meta CAPI:", r.status, await r.text());
}
