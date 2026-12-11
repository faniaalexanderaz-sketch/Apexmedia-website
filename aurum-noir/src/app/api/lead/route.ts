// Lead: regali aziendali, concierge, Le Cercle. Inoltro a un webhook (Make, Zapier, Slack…)
// e/o email via Resend. Senza configurazione registra nei log (modalità dimostrativa).
import { SITO } from "@/lib/site";

const TIPI = ["aziendale", "concierge", "cercle"] as const;
const pulisci = (v: unknown, max = 600) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(req: Request) {
  let corpo: Record<string, unknown>;
  try {
    corpo = await req.json();
  } catch {
    return Response.json({ errore: "Richiesta non valida" }, { status: 400 });
  }
  if (pulisci(corpo.sito)) return Response.json({ ok: true }); // honeypot: bot
  const tipo = TIPI.find((t) => t === corpo.tipo);
  if (!tipo) return Response.json({ errore: "Tipo non valido" }, { status: 400 });

  const lead = {
    tipo,
    nome: pulisci(corpo.nome, 120),
    azienda: pulisci(corpo.azienda, 160),
    email: pulisci(corpo.email, 200),
    contatto: pulisci(corpo.contatto, 200),
    cofanetti: pulisci(corpo.cofanetti, 10),
    budget: pulisci(corpo.budget, 20),
    data: pulisci(corpo.data, 20),
    messaggio: pulisci(corpo.messaggio, 2000),
    interesse: pulisci(corpo.interesse, 120),
    consenso: pulisci(corpo.consenso, 4),
    ricevuto: new Date().toISOString(),
  };
  if (tipo === "cercle" && (!/^\S+@\S+\.\S+$/.test(lead.email) || lead.consenso !== "si")) {
    return Response.json({ errore: "Email o consenso mancanti" }, { status: 422 });
  }
  if (tipo === "aziendale" && (!lead.nome || !lead.azienda || !/^\S+@\S+\.\S+$/.test(lead.email))) {
    return Response.json({ errore: "Campi mancanti" }, { status: 422 });
  }
  if (tipo === "concierge" && (!lead.nome || !lead.contatto)) {
    return Response.json({ errore: "Campi mancanti" }, { status: 422 });
  }

  const invii: Promise<unknown>[] = [];
  if (process.env.LEAD_WEBHOOK_URL) {
    invii.push(fetch(process.env.LEAD_WEBHOOK_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(lead) }));
  }
  if (process.env.RESEND_API_KEY && process.env.LEAD_EMAIL_TO) {
    const righe = Object.entries(lead)
      .filter(([, v]) => v)
      .map(([k, v]) => `${k}: ${v}`)
      .join("\n");
    invii.push(
      fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: process.env.LEAD_EMAIL_FROM ?? `${SITO.nome} <${SITO.email}>`,
          to: process.env.LEAD_EMAIL_TO,
          reply_to: lead.email || undefined,
          subject: `[${SITO.nome}] Nuovo lead ${tipo}${lead.azienda ? ` · ${lead.azienda}` : ""}`,
          text: righe,
        }),
      }),
    );
  }
  if (!invii.length) console.info("Lead (modalità dimostrativa):", lead);
  const esiti = await Promise.allSettled(invii);
  if (invii.length && esiti.every((e) => e.status === "rejected")) {
    return Response.json({ errore: "Invio non riuscito" }, { status: 502 });
  }
  return Response.json({ ok: true });
}
