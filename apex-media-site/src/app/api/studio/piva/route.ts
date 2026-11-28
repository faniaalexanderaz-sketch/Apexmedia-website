import { NextResponse, type NextRequest } from "next/server";
import { controlla } from "@/lib/studio/api";

/* GET /api/studio/piva?n=01234567890 — cerca la partita IVA nel registro europeo (VIES)
   e restituisce ragione sociale e indirizzo già divisi, per compilare la ricevuta da soli.
   Molte piccole attività non sono iscritte al VIES: allora si scrivono a mano una volta. */

const parola = (s: string) => s.toLowerCase().replace(/(^|[\s'’.(-])(\p{L})/gu, (_, a: string, b: string) => a + b.toUpperCase())
  .replace(/\b(S\.?r\.?l\.?s?|S\.?p\.?a\.?|S\.?n\.?c\.?|S\.?a\.?s\.?)\b/gi, (x) => x.toUpperCase().replace(/S\.?R\.?L/, "S.r.l").replace(/S\.?P\.?A/, "S.p.A").replace(/S\.?N\.?C/, "S.n.c").replace(/S\.?A\.?S/, "S.a.s"));

export async function GET(req: NextRequest) {
  const no = await controlla(req);
  if (no) return no;
  const n = (req.nextUrl.searchParams.get("n") ?? "").replace(/^IT/i, "").replace(/\D/g, "");
  if (n.length !== 11) return NextResponse.json({ trovata: false, motivo: "La partita IVA ha 11 cifre." });
  try {
    const r = await fetch(`https://ec.europa.eu/taxation_customs/vies/rest-api/ms/IT/vat/${n}`, { signal: AbortSignal.timeout(8000), cache: "no-store" });
    const j = (await r.json()) as { isValid?: boolean; name?: string; address?: string };
    if (!j.isValid || !j.name || j.name === "---") return NextResponse.json({ trovata: false, motivo: "Non è nel registro europeo: scrivi i dati a mano, li salvo per la prossima volta." });
    const righe = (j.address ?? "").split("\n").map((s) => s.trim()).filter(Boolean);
    const ultima = righe.at(-1) ?? "";
    const m = ultima.match(/^(\d{5})\s+(.+?)\s+([A-Z]{2})$/);
    return NextResponse.json({
      trovata: true,
      ragioneSociale: parola(j.name.trim()).replace(/\s+/g, " "),
      indirizzo: parola((m ? righe.slice(0, -1) : righe).join(", ")),
      cap: m?.[1] ?? "", citta: m ? parola(m[2]) : "", provincia: m?.[3] ?? "",
    });
  } catch {
    return NextResponse.json({ trovata: false, motivo: "Il registro europeo non risponde adesso: scrivi i dati a mano." });
  }
}
