import { NextResponse, type NextRequest } from "next/server";
import { giornoDa, oraPiena, orarioValido } from "@/lib/pacchetto/giorni";
import { PRENOTA } from "@content/pacchetto-2027";
import { site } from "@/data/site";

/* GET /pacchetto-2027/calendario.ics?g=2027-01-12&o=11:00
   Il file da aggiungere al calendario dopo la prenotazione. Nell'indirizzo ci sono solo giorno e ora. */
export async function GET(req: NextRequest) {
  const g = req.nextUrl.searchParams.get("g") ?? "";
  const o = req.nextUrl.searchParams.get("o") ?? "";
  if (!giornoDa(g) || !orarioValido(o)) return new NextResponse("Data non valida", { status: 400 });

  const [ore, minuti] = oraPiena(o).split(":").map(Number);
  const fine = ore * 60 + minuti + PRENOTA.durataMinuti;
  const due = (n: number) => String(n).padStart(2, "0");
  const data = g.replaceAll("-", "");
  const adesso = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  const righe = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Apex Media//Pacchetto Partenza 2027//IT",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:p27-${data}-${due(ore)}${due(minuti)}@${site.domain}`,
    `DTSTAMP:${adesso}`,
    `DTSTART;TZID=Europe/Rome:${data}T${due(ore)}${due(minuti)}00`,
    `DTEND;TZID=Europe/Rome:${data}T${due(Math.floor(fine / 60))}${due(fine % 60)}00`,
    "SUMMARY:Videocall con Apex Media",
    `DESCRIPTION:Videocall gratuita di ${PRENOTA.durataMinuti} minuti. Ti confermiamo l'orario e ti mandiamo il link. Per spostarla: ${site.whatsappDisplay}`,
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    "DESCRIPTION:Videocall con Apex Media",
    "TRIGGER:-PT30M",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return new NextResponse(righe.join("\r\n") + "\r\n", {
    headers: {
      "content-type": "text/calendar; charset=utf-8",
      "content-disposition": 'attachment; filename="videocall-apex-media.ics"',
      "cache-control": "no-store",
    },
  });
}
