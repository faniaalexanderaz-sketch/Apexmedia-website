import { NextResponse, type NextRequest } from "next/server";
import { giornoDa, oraPiena, orarioValido } from "@/lib/pacchetto/giorni";
import { DURATA_MINUTI } from "@/data/videocall";
import { site } from "@/data/site";

const ROMA = [
  "BEGIN:VTIMEZONE",
  "TZID:Europe/Rome",
  "BEGIN:DAYLIGHT",
  "TZOFFSETFROM:+0100",
  "TZOFFSETTO:+0200",
  "TZNAME:CEST",
  "DTSTART:19700329T020000",
  "RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU",
  "END:DAYLIGHT",
  "BEGIN:STANDARD",
  "TZOFFSETFROM:+0200",
  "TZOFFSETTO:+0100",
  "TZNAME:CET",
  "DTSTART:19701025T030000",
  "RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU",
  "END:STANDARD",
  "END:VTIMEZONE",
];

/* GET /pacchetto-2027/calendario.ics?g=2027-01-12&o=11:00
   Il file da aggiungere al calendario dopo la prenotazione. Nell'indirizzo ci sono solo giorno e ora. */
export async function GET(req: NextRequest) {
  const g = req.nextUrl.searchParams.get("g") ?? "";
  const o = req.nextUrl.searchParams.get("o") ?? "";
  if (!giornoDa(g) || !orarioValido(o)) return new NextResponse("Data non valida", { status: 400 });

  const [ore, minuti] = oraPiena(o).split(":").map(Number);
  const fine = ore * 60 + minuti + DURATA_MINUTI;
  const due = (n: number) => String(n).padStart(2, "0");
  const data = g.replaceAll("-", "");
  const adesso = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  const righe = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Apex Media//Pacchetto Partenza 2027//IT",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    // Le regole dell'ora legale: senza, alcuni calendari sbagliano di un'ora
    ...ROMA,
    "BEGIN:VEVENT",
    `UID:p27-${data}-${due(ore)}${due(minuti)}@${site.domain}`,
    `DTSTAMP:${adesso}`,
    `DTSTART;TZID=Europe/Rome:${data}T${due(ore)}${due(minuti)}00`,
    `DTEND;TZID=Europe/Rome:${data}T${due(Math.floor(fine / 60))}${due(fine % 60)}00`,
    "SUMMARY:Videochiamata Apex Media\\, da confermare",
    `DESCRIPTION:Videochiamata gratuita di ${DURATA_MINUTI} minuti. Ti confermiamo l'orario entro 24 ore. Per spostarla: ${site.whatsappDisplay}`,
    "STATUS:TENTATIVE",
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    "DESCRIPTION:Videochiamata Apex Media",
    "TRIGGER:-PT30M",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return new NextResponse(righe.join("\r\n") + "\r\n", {
    headers: {
      "content-type": "text/calendar; charset=utf-8",
      "content-disposition": 'attachment; filename="videochiamata-apex-media.ics"',
      "cache-control": "no-store",
    },
  });
}
