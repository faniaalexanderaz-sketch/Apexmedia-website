// Meta Conversions API: rilancia dal server gli eventi del Pixel con lo stesso event_id (deduplica).
// Il browser chiama questa rotta solo se c'è il consenso marketing.
import { createHash } from "node:crypto";

const AMMESSI = ["ViewContent", "AddToCart", "InitiateCheckout", "Purchase", "Lead"];

export async function POST(req: Request) {
  const pixel = process.env.NEXT_PUBLIC_META_PIXEL_ID;
  const token = process.env.META_CAPI_TOKEN;
  if (!pixel || !token) return new Response(null, { status: 204 });
  let c: { evento?: string; eventId?: string; url?: string; custom?: Record<string, unknown>; email?: string; fbp?: string; fbc?: string };
  try {
    c = await req.json();
  } catch {
    return new Response(null, { status: 400 });
  }
  if (!c.evento || !AMMESSI.includes(c.evento) || !c.eventId) return new Response(null, { status: 400 });
  const h = (s: string) => createHash("sha256").update(s.trim().toLowerCase()).digest("hex");
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const corpo = {
    data: [
      {
        event_name: c.evento,
        event_time: Math.floor(Date.now() / 1000),
        event_id: c.eventId,
        action_source: "website",
        event_source_url: c.url,
        user_data: {
          ...(c.email ? { em: [h(c.email)] } : {}),
          ...(c.fbp ? { fbp: c.fbp } : {}),
          ...(c.fbc ? { fbc: c.fbc } : {}),
          ...(ip ? { client_ip_address: ip } : {}),
          client_user_agent: req.headers.get("user-agent") ?? undefined,
        },
        custom_data: c.custom ?? {},
      },
    ],
    ...(process.env.META_TEST_EVENT_CODE ? { test_event_code: process.env.META_TEST_EVENT_CODE } : {}),
  };
  const r = await fetch(`https://graph.facebook.com/v21.0/${pixel}/events?access_token=${encodeURIComponent(token)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(corpo),
  }).catch(() => null);
  if (r && !r.ok) console.error("Meta CAPI:", r.status, await r.text());
  return new Response(null, { status: 204 });
}
