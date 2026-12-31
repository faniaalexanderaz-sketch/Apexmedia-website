import "server-only";
import { randomUUID } from "node:crypto";
import { APERTI, nomeLocale, nomeNeiMessaggi } from "@/data/locali";
import { db, segnaCambio, type Esecutore } from "../db";
import { giorniCompleanno, PROVENIENZE, type Gruppo } from "../gruppi";
import { Errore, type Ambito } from "../sessione";
import { adesso, giornoDi, istante, oggi, piuGiorni } from "../tempo";

export type ClienteLista = {
  id: string; nome: string; cognome: string; telefono: string; abituale: string; visite: number; ultima: string | null; petali: number;
  provenienza: string; consenso: boolean; creato_il: string; nuovo: boolean; simulato: boolean;
};

/* Clienti dell'ambito: chi si è iscritto lì oppure ci è stato almeno una volta. Le visite contate sono solo quelle dell'ambito,
   i petali invece sono della tessera, che vale in tutta la rete. $1 locali, $2 sei mesi fa, $3 adesso */
const BASE = `
with v as (
  select cliente_id, count(*) filter (where locale_id = any($1::text[]))::int as visite,
    max(giorno) filter (where locale_id = any($1::text[])) as ultima,
    count(*) filter (where locale_id = any($1::text[]) and giorno >= $2)::int as n6,
    count(*)::int as tot, mode() within group (order by locale_id) as abituale
  from visite where not annullata group by cliente_id),
c as (
  select k.id, k.nome, k.cognome, k.telefono, k.nato_giorno, k.nato_mese, k.locale_id, k.provenienza, k.consenso, k.consenso_il, k.nota,
    k.premi, k.creato_il, k.temporaneo, k.simulato, coalesce(v.visite, 0) as visite, v.ultima, coalesce(v.n6, 0) as n6, coalesce(v.tot, 0) as tot,
    greatest(0, least(8, coalesce(v.tot, 0) - 8 * k.premi))::int as petali, coalesce(v.abituale, k.locale_id) as abituale
  from clienti k left join v on v.cliente_id = k.id
  where k.creato_il <= $3 and (k.locale_id = any($1::text[]) or coalesce(v.visite, 0) > 0))`;
const base = (a: Ambito) => [a.locali, piuGiorni(oggi(), -183), adesso().toISOString()];

function condizione(g: Gruppo): string {
  const og = oggi();
  switch (g) {
    case "nuovi": return `(c.creato_il >= '${istante(piuGiorni(og, -30), "00:00")}' and c.visite <= 1)`;
    case "abituali": return "(c.n6 >= 4)";
    case "mancano": return `(c.ultima < '${piuGiorni(og, -60)}')`;
    case "compleanno": return `(c.nato_mese * 100 + c.nato_giorno in (${giorniCompleanno(og).join(",")}))`;
    case "premio": return "(c.petali in (6, 7))";
    default: return "true";
  }
}
function ordine(g: Gruppo): string {
  if (g === "abituali") return "c.visite desc, c.cognome";
  if (g === "mancano") return "c.ultima desc, c.cognome";
  if (g === "premio") return "c.petali desc, c.ultima desc, c.cognome";
  if (g === "compleanno") {
    const og = oggi();
    return `case when c.nato_mese * 100 + c.nato_giorno >= ${Number(og.slice(5, 7)) * 100 + Number(og.slice(8))} then 0 else 1 end, c.nato_mese, c.nato_giorno, c.cognome`;
  }
  return "c.creato_il desc, c.id";
}

type Grezzo = Omit<ClienteLista, "nuovo"> & { temporaneo: boolean; nato_giorno: number | null; nato_mese: number | null; consenso_il: string | null };
const abituale = (a: Ambito, id: string) => nomeLocale(a.ruolo === "locale" ? a.unico! : id);

export async function elenco(a: Ambito, gruppo: Gruppo, cerca: string, pagina: number) {
  const e = await db();
  const p: unknown[] = base(a);
  let dove = condizione(gruppo);
  const t = cerca.trim().slice(0, 60);
  if (t) {
    const cifre = t.replace(/^(\+39|0039)/, "").replace(/\D/g, "");
    p.push(`%${t.replace(/[\\%_]/g, "\\$&")}%`);
    let s = `(c.nome || ' ' || c.cognome) ilike $4 or (c.cognome || ' ' || c.nome) ilike $4`;
    if (cifre.length >= 3 && /^[\d\s+]+$/.test(t)) {
      p.push(`%${cifre}%`);
      s += ` or c.telefono like $5`;
    }
    dove += ` and (${s})`;
  }
  const PER = 40;
  const righe = await e.q<Grezzo & { quanti: number }>(
    `${BASE} select c.*, count(*) over ()::int as quanti from c where ${dove} order by ${ordine(gruppo)} limit ${PER} offset ${Math.max(0, pagina) * PER}`, p);
  const [conte] = await e.q<Record<Gruppo | "con_consenso", number>>(
    `${BASE} select ${(["tutti", "nuovi", "abituali", "mancano", "compleanno", "premio"] as Gruppo[]).map((g) => `(count(*) filter (where ${condizione(g)}))::int as ${g}`).join(", ")},
      (count(*) filter (where c.consenso))::int as con_consenso from c`, base(a));
  const limite = adesso().getTime() - 15 * 60_000;
  return {
    quanti: righe[0]?.quanti ?? 0, perPagina: PER, conte,
    clienti: righe.map((r) => ({
      id: r.id, nome: r.nome, cognome: r.cognome, telefono: r.telefono, abituale: abituale(a, r.abituale), visite: r.visite, ultima: r.ultima, petali: r.petali,
      provenienza: PROVENIENZE[r.provenienza] ?? r.provenienza, consenso: r.consenso, creato_il: r.creato_il,
      nuovo: r.temporaneo && Date.parse(r.creato_il) > limite, simulato: r.simulato,
    })) satisfies ClienteLista[],
  };
}

export async function scheda(a: Ambito, id: string) {
  const e = await db();
  const [c] = await e.q<Grezzo & { nota: string; premi: number; tot: number; locale_id: string }>(`${BASE} select c.* from c where c.id = $4`, [...base(a), id]);
  if (!c) throw new Errore(404, "Cliente non trovato.");
  const visite = await e.q<{ id: string; locale_id: string; giorno: string; quando: string; origine: string }>(
    "select id, locale_id, giorno, quando, origine from visite where cliente_id = $1 and not annullata and locale_id = any($2::text[]) order by quando desc limit 60", [id, a.ruolo === "locale" ? a.locali : APERTI.map((l) => l.id)]);
  const prenotazioni = await e.q<{ id: string; locale_id: string; giorno: string; ora: string; persone: number; stato: string }>(
    "select id, locale_id, giorno, ora, persone, stato from prenotazioni where cliente_id = $1 and locale_id = any($2::text[]) order by giorno desc, ora desc limit 30", [id, a.ruolo === "locale" ? a.locali : APERTI.map((l) => l.id)]);
  const luoghi = new Map<string, number>();
  for (const v of visite) luoghi.set(v.locale_id, (luoghi.get(v.locale_id) ?? 0) + 1);
  return {
    id: c.id, nome: c.nome, cognome: c.cognome, telefono: c.telefono, nato_giorno: c.nato_giorno, nato_mese: c.nato_mese, nota: c.nota,
    consenso: c.consenso, consenso_il: c.consenso_il, provenienza: PROVENIENZE[c.provenienza] ?? c.provenienza, creato_il: c.creato_il, simulato: c.simulato,
    petali: c.petali, premi: c.premi, visiteTotali: a.ruolo === "locale" ? visite.length : c.tot, abituale: abituale(a, c.abituale), abitualeId: a.ruolo === "locale" ? a.unico! : c.abituale,
    luoghi: [...luoghi].sort((x, y) => y[1] - x[1]).map(([l, n]) => ({ nome: nomeLocale(l), visite: n })),
    visite: visite.map((v) => ({ id: v.id, giorno: v.giorno, quando: v.quando, locale: nomeLocale(v.locale_id), origine: v.origine })),
    prenotazioni: prenotazioni.map((p) => ({ ...p, locale: nomeLocale(p.locale_id) })),
  };
}

async function controlla(e: Esecutore, a: Ambito, id: string) {
  const [c] = await e.q("select 1 from clienti k where k.id = $1 and (k.locale_id = any($2::text[]) or exists (select 1 from visite v where v.cliente_id = k.id and not v.annullata and v.locale_id = any($2::text[])))", [id, a.locali]);
  if (!c) throw new Errore(404, "Cliente non trovato.");
}

export async function segnaVisita(a: Ambito, id: string, loc: string, chiave: string) {
  if (!APERTI.some((l) => l.id === loc)) throw new Errore(400, "Scegli un locale aperto.");
  if (a.ruolo === "locale" && loc !== a.unico) throw new Errore(403, "Puoi segnare visite solo nel tuo locale.");
  return (await db()).tx(async (e) => {
    await controlla(e, a.ruolo === "sede" ? { ...a, locali: [...APERTI.map((l) => l.id), "prossima"] } : a, id);
    const vid = /^[0-9a-f-]{36}$/.test(chiave) ? chiave : randomUUID();
    await e.q("insert into visite (id, cliente_id, locale_id, giorno, quando, origine) values ($1, $2, $3, $4, $5, 'cassa') on conflict (id) do nothing", [vid, id, loc, oggi(), adesso().toISOString()]);
    await segnaCambio(e);
    return { visita: vid, ...(await petali(e, id)) };
  });
}
async function petali(e: Esecutore, id: string) {
  const [r] = await e.q<{ petali: number }>("select greatest(0, least(8, (select count(*) from visite where cliente_id = k.id and not annullata) - 8 * k.premi))::int as petali from clienti k where id = $1", [id]);
  return { petali: r?.petali ?? 0 };
}
/** Si annulla solo una visita appena segnata a mano (un minuto di margine, il tasto resta 6 secondi). */
export async function annullaVisita(a: Ambito, id: string, visita: string) {
  return (await db()).tx(async (e) => {
    const r = await e.q("update visite set annullata = true where id = $1 and cliente_id = $2 and origine = 'cassa' and not annullata and quando > $3 and ($4::text is null or locale_id = $4) returning id",
      [visita, id, new Date(adesso().getTime() - 60_000).toISOString(), a.ruolo === "locale" ? a.unico : null]);
    if (!r.length) throw new Errore(409, "Questa visita non si può più annullare.");
    await segnaCambio(e);
    return petali(e, id);
  });
}
export async function consegnaPremio(a: Ambito, id: string) {
  return (await db()).tx(async (e) => {
    await controlla(e, a, id);
    await e.q("select id from clienti where id = $1 for update", [id]);
    if ((await petali(e, id)).petali < 8) throw new Errore(409, "Il premio è già stato consegnato.");
    await e.q("update clienti set premi = premi + 1 where id = $1", [id]);
    await segnaCambio(e);
    return petali(e, id);
  });
}
export async function scriviNota(a: Ambito, id: string, nota: string) {
  const e = await db();
  await controlla(e, a, id);
  await e.q("update clienti set nota = $2 where id = $1", [id, nota.trim().slice(0, 300)]);
  await segnaCambio(e);
}

export async function perCsv(a: Ambito, gruppo: Gruppo) {
  const righe = await (await db()).q<Grezzo>(`${BASE} select c.* from c where c.consenso and ${condizione(gruppo)} order by c.cognome, c.nome`, base(a));
  return righe.map((r) => ({ ...r, abituale: abituale(a, r.abituale), provenienza: PROVENIENZE[r.provenienza] ?? r.provenienza }));
}

export async function destinatari(a: Ambito, gruppo: Gruppo) {
  const e = await db();
  const [n] = await e.q<{ tutti: number; con: number }>(`${BASE} select count(*)::int as tutti, (count(*) filter (where c.consenso))::int as con from c where ${condizione(gruppo)}`, base(a));
  const esempi = await e.q<{ nome: string; abituale: string }>(`${BASE} select c.nome, c.abituale from c where c.consenso and ${condizione(gruppo)} order by c.temporaneo desc, ${ordine(gruppo)} limit 6`, base(a));
  return { tutti: n.tutti, conConsenso: n.con, esclusi: n.tutti - n.con, esempi: esempi.map((x) => ({ nome: x.nome, locale: nomeNeiMessaggi(a.unico ?? x.abituale) })) };
}

export async function contaGruppi(a: Ambito) {
  const [r] = await (await db()).q<{ mancano: number; compleanno: number; premio: number }>(
    `${BASE} select (count(*) filter (where ${condizione("mancano")}))::int as mancano, (count(*) filter (where ${condizione("compleanno")}))::int as compleanno, (count(*) filter (where ${condizione("premio")}))::int as premio from c`, base(a));
  return r;
}

export async function arrivi(a: Ambito, minuti: number) {
  const r = await (await db()).q<{ id: string; nome: string; locale_id: string; provenienza: string; creato_il: string; simulato: boolean }>(
    "select id, nome, locale_id, provenienza, creato_il, simulato from clienti where temporaneo and creato_il > $1 and locale_id = any($2::text[]) order by creato_il desc limit 12",
    [new Date(adesso().getTime() - minuti * 60_000).toISOString(), a.ruolo === "sede" && !a.unico ? [...a.locali, "prossima"] : a.locali]);
  return r.map((x) => ({ id: x.id, nome: x.nome, locale: nomeLocale(x.locale_id), provenienza: PROVENIENZE[x.provenienza] ?? "", quando: x.creato_il, simulato: x.simulato }));
}
export const giornoCreazione = (iso: string) => giornoDi(new Date(iso));
