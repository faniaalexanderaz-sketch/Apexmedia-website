import "server-only";
import { randomUUID } from "node:crypto";
import { APERTI, IN_APERTURA, apertoIl, giornoSettimana, nomeLocale, orarioTesto } from "@/data/locali";
import { giornoTranquillo, indice, periodo, prevedi, prevediTutti, totale, type Incasso } from "../conti";
import { db, segnaCambio } from "../db";
import type { StatoPrenotazione } from "../seme";
import { Errore, type Ambito } from "../sessione";
import { adesso, istante, oggi, piuGiorni } from "../tempo";
import { contaGruppi, elenco } from "./clienti";

const VALIDE = "('da_confermare','confermata','arrivati')";

async function indiceIncassi(locali: string[]) {
  return indice(await (await db()).q<Incasso>("select locale_id, giorno, sala, asporto, consegne from incassi where locale_id = any($1::text[])", [locali]));
}

export type RigaPrenotazione = {
  id: string; cliente_id: string; locale_id: string; locale: string; giorno: string; ora: string; persone: number; bambini: number; nome: string; telefono: string;
  occasione: string; stato: StatoPrenotazione; petali: number; nuova: boolean;
};
export async function prenotazioniDel(a: Ambito, g: string): Promise<RigaPrenotazione[]> {
  const r = await (await db()).q<RigaPrenotazione & { temporaneo: boolean; creato_il: string }>(
    `select p.*, greatest(0, least(8, (select count(*) from visite v where v.cliente_id = p.cliente_id and not v.annullata) - 8 * c.premi))::int as petali
     from prenotazioni p join clienti c on c.id = p.cliente_id where p.giorno = $1 and p.locale_id = any($2::text[]) and p.creato_il <= $3 order by p.ora, p.locale_id, p.nome`,
    [g, a.locali, adesso().toISOString()]);
  const lim = adesso().getTime() - 15 * 60_000;
  return r.map((p) => ({
    id: p.id, cliente_id: p.cliente_id, locale_id: p.locale_id, locale: nomeLocale(p.locale_id), giorno: p.giorno, ora: p.ora, persone: p.persone, bambini: p.bambini,
    nome: p.nome, telefono: p.telefono, occasione: p.occasione, stato: p.stato, petali: p.petali, nuova: p.temporaneo && Date.parse(p.creato_il) > lim,
  }));
}
export async function settimanaPrenotazioni(a: Ambito) {
  const og = oggi();
  const r = await (await db()).q<{ giorno: string; coperti: number }>(
    `select giorno, sum(persone)::int as coperti from prenotazioni where giorno between $1 and $2 and locale_id = any($3::text[]) and stato in ${VALIDE} and creato_il <= $4 group by giorno`,
    [og, piuGiorni(og, 13), a.locali, adesso().toISOString()]);
  const m = new Map(r.map((x) => [x.giorno, x.coperti]));
  return Array.from({ length: 14 }, (_, i) => piuGiorni(og, i)).map((g) => ({ giorno: g, coperti: m.get(g) ?? 0, aperto: a.locali.some((l) => apertoIl(l, g)) }));
}

const STATI: StatoPrenotazione[] = ["da_confermare", "confermata", "arrivati", "non_venuti", "annullata"];
export async function cambiaStato(a: Ambito, id: string, stato: string) {
  if (!STATI.includes(stato as StatoPrenotazione)) throw new Errore(400, "Stato non valido.");
  return (await db()).tx(async (e) => {
    const [p] = await e.q<{ cliente_id: string; locale_id: string; giorno: string; stato: string }>("select cliente_id, locale_id, giorno, stato from prenotazioni where id = $1 and locale_id = any($2::text[]) for update", [id, a.ruolo === "locale" ? a.locali : APERTI.map((l) => l.id)]);
    if (!p) throw new Errore(404, "Prenotazione non trovata.");
    if (stato === "arrivati" && p.giorno > oggi()) throw new Errore(409, "Si può segnare l'arrivo solo dal giorno della prenotazione.");
    await e.q("update prenotazioni set stato = $2 where id = $1", [id, stato]);
    // una prenotazione può valere una visita sola: la colonna prenotazione_id è unica
    if (stato === "arrivati")
      await e.q(
        `insert into visite (id, cliente_id, locale_id, giorno, quando, origine, prenotazione_id) values ($1,$2,$3,$4,$5,'prenotazione',$6)
         on conflict (prenotazione_id) do update set annullata = false`,
        [randomUUID(), p.cliente_id, p.locale_id, p.giorno, adesso().toISOString(), id]);
    else await e.q("update visite set annullata = true where prenotazione_id = $1", [id]);
    await segnaCambio(e);
    const [t] = await e.q<{ petali: number }>("select greatest(0, least(8, (select count(*) from visite where cliente_id = k.id and not annullata) - 8 * k.premi))::int as petali from clienti k where id = $1", [p.cliente_id]);
    return { petali: t.petali };
  });
}

export async function paginaOggi(a: Ambito) {
  const e = await db();
  const og = oggi();
  const ora = adesso().toISOString();
  const gruppi = await contaGruppi(a);
  const [n] = await e.q<{ nuovi: number }>("select count(*)::int as nuovi from clienti where locale_id = any($1::text[]) and creato_il >= $2 and creato_il <= $3", [a.locali, istante(og, "00:00"), ora]);
  const [pr] = await e.q<{ coperti: number; tavoli: number; attesa: number }>(
    `select coalesce(sum(persone) filter (where stato in ${VALIDE}), 0)::int as coperti, (count(*) filter (where stato in ${VALIDE}))::int as tavoli,
      (count(*) filter (where stato = 'da_confermare'))::int as attesa from prenotazioni where giorno = $1 and locale_id = any($2::text[]) and creato_il <= $3`, [og, a.locali, ora]);
  const ix = await indiceIncassi(a.locali);
  const comune = {
    oggi: og, adesso: ora, nuovi: n.nuovi, coperti: pr.coperti, tavoli: pr.tavoli, daConfermare: pr.attesa, gruppi,
    previsto: prevediTutti(ix, a.locali, og, og), aperti: a.locali.filter((l) => apertoIl(l, og)).length, quantiLocali: a.locali.length,
  };
  if (a.unico) {
    const inApertura = IN_APERTURA.some((l) => l.id === a.unico);
    const [lista] = inApertura ? await e.q<{ n: number }>("select count(*)::int as n from clienti where locale_id = $1 and provenienza = 'attesa'", [a.unico]) : [{ n: 0 }];
    return {
      ...comune, vista: "locale" as const, locale: { id: a.unico, nome: nomeLocale(a.unico), orario: orarioTesto(a.unico, og), aperto: apertoIl(a.unico, og), inApertura, attesa: lista.n },
      prenotazioni: await prenotazioniDel(a, og), ultimi: (await elenco(a, "tutti", "", 0)).clienti.slice(0, 6), incassoOggi: ix.get(a.unico + og) ? totale(ix.get(a.unico + og)!) : null,
    };
  }
  const perLocale = await e.q<{ id: string; raccolti: number; coperti: number; venuti: number; tornati: number }>(
    `with r as (select locale_id, count(*)::int as n from clienti where creato_il >= $1 and creato_il <= $3 group by locale_id),
      p as (select locale_id, sum(persone)::int as n from prenotazioni where giorno = $2 and stato in ${VALIDE} and creato_il <= $3 group by locale_id),
      v as (select locale_id, count(*)::int as venuti, (count(*) filter (where n >= 2))::int as tornati from (select locale_id, cliente_id, count(*) as n from visite where not annullata group by 1, 2) x group by locale_id)
     select l.id, coalesce(r.n, 0) as raccolti, coalesce(p.n, 0) as coperti, coalesce(v.venuti, 0) as venuti, coalesce(v.tornati, 0) as tornati
     from unnest($4::text[]) as l(id) left join r on r.locale_id = l.id left join p on p.locale_id = l.id left join v on v.locale_id = l.id`,
    [istante(piuGiorni(og, -29), "00:00"), og, ora, a.locali]);
  const attese = await e.q<{ locale_id: string; n: number }>("select locale_id, count(*)::int as n from clienti where provenienza = 'attesa' group by locale_id");
  return {
    ...comune, vista: "rete" as const,
    locali: perLocale.map((l) => ({ id: l.id, nome: nomeLocale(l.id), aperto: apertoIl(l.id, og), orario: orarioTesto(l.id, og), raccolti: l.raccolti, coperti: l.coperti, quota: l.venuti ? l.tornati / l.venuti : 0 })),
    aperture: IN_APERTURA.map((l) => ({ id: l.id, nome: l.nome, attesa: attese.find((x) => x.locale_id === l.id)?.n ?? 0 })),
  };
}

export async function paginaIncassi(a: Ambito) {
  const og = oggi(), ieri = piuGiorni(og, -1);
  const ids = a.locali.filter((l) => APERTI.some((x) => x.id === l));
  const ix = await indiceIncassi(ids);
  const somma = (g: string) => {
    const v = ids.map((l) => ix.get(l + g)).filter((x): x is Incasso => !!x);
    return v.length ? v.reduce((t, r) => t + totale(r), 0) : null;
  };
  const oggiInserito = ids.length === 1 && ix.has(ids[0] + og);
  const passati = Array.from({ length: 14 }, (_, i) => piuGiorni(og, i - (oggiInserito ? 13 : 14))).map((g) => ({ giorno: g, valore: somma(g), aperto: ids.some((l) => apertoIl(l, g)), previsto: false }));
  const futuri = Array.from({ length: 7 }, (_, i) => piuGiorni(og, i + (oggiInserito ? 1 : 0))).map((g) => ({ giorno: g, valore: prevediTutti(ix, ids, g, og), aperto: ids.some((l) => apertoIl(l, g)), previsto: true }));
  /* Ieri si confronta con la media degli ultimi 4 giorni uguali, negli stessi locali che ieri erano aperti */
  const apertiIeri = ids.filter((l) => ix.has(l + ieri));
  const solitoIeri = apertiIeri.length ? apertiIeri.map((l) => prevedi(ix, l, ieri, ieri)).reduce<number>((t, x) => t + (x ?? 0), 0) : 0;
  const totIeri = somma(ieri);
  return {
    oggi: og, unico: a.unico && ids.length ? a.unico : null, passati, futuri,
    ieri: { giorno: ieri, totale: totIeri, prima: totIeri && solitoIeri ? totIeri / solitoIeri - 1 : null },
    settimana: periodo(ix, ids, ieri, 7), mese: periodo(ix, ids, ieri, 30),
    locali: ids.map((l) => ({ id: l, nome: nomeLocale(l), settimana: periodo(ix, [l], ieri, 7), mese: periodo(ix, [l], ieri, 30), tranquillo: giornoTranquillo(ix, l, og) })),
    ultimi: ids.length === 1
      ? Array.from({ length: 15 }, (_, i) => piuGiorni(og, -i)).map((g) => ({ giorno: g, aperto: apertoIl(ids[0], g), dati: ix.get(ids[0] + g) ?? null }))
      : null,
  };
}

export async function scriviIncasso(a: Ambito, b: Record<string, unknown>) {
  const loc = a.unico ?? String(b.locale ?? "");
  const g = String(b.giorno ?? "");
  if (!APERTI.some((l) => l.id === loc)) throw new Errore(400, "Scegli il locale.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(g) || g > oggi() || g < piuGiorni(oggi(), -120)) throw new Errore(400, "Scegli un giorno passato o oggi.");
  if (!apertoIl(loc, g)) throw new Errore(409, `In quel giorno ${nomeLocale(loc)} era chiuso.`);
  const v = ["sala", "asporto", "consegne"].map((k) => Number(b[k]));
  if (v.some((x) => !Number.isInteger(x) || x < 0 || x > 5_000_000)) throw new Errore(422, "Controlla gli importi: servono numeri da 0 a 50.000 €.");
  const e = await db();
  await e.q("insert into incassi (locale_id, giorno, sala, asporto, consegne) values ($1,$2,$3,$4,$5) on conflict (locale_id, giorno) do update set sala = $3, asporto = $4, consegne = $5", [loc, g, ...v]);
  await segnaCambio(e);
}
export const giorno = giornoSettimana;
