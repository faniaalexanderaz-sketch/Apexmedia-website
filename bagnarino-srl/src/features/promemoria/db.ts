import "server-only";
import { q } from "@/lib/db";

/**
 * Tabella `promemoria` sullo stesso Postgres del sito. Si crea da sola al primo uso.
 * Una riga per attività e numero di telefono: chi rimanda il modulo dopo una nuova
 * verifica aggiorna la sua riga (e l'avviso riparte da capo).
 */
const SCHEMA = `
create table if not exists promemoria (
  id serial primary key,
  creato_il timestamptz not null default now(),
  nome text not null,
  telefono text not null,
  attivita text not null,
  ultima_verifica date not null,
  prossima_scadenza date not null,
  avvisato_il timestamptz
);
create unique index if not exists promemoria_chi_idx on promemoria (telefono, lower(attivita));
create index if not exists promemoria_scadenza_idx on promemoria (prossima_scadenza) where avvisato_il is null;
`;

const g = globalThis as unknown as { __bagnarinoPromemoria?: Promise<unknown> };
async function pronta() {
  g.__bagnarinoPromemoria ??= (async () => {
    for (const comando of SCHEMA.split(";").map((c) => c.trim()).filter(Boolean)) await q(comando);
  })().catch((e) => {
    g.__bagnarinoPromemoria = undefined;
    throw e;
  });
  await g.__bagnarinoPromemoria;
}

export type Promemoria = { nome: string; telefono: string; attivita: string; ultima_verifica: string; prossima_scadenza: string };
export type PromemoriaSalvato = Promemoria & { id: number };

export async function salvaPromemoria(p: Promemoria): Promise<number> {
  await pronta();
  const [riga] = await q<{ id: number }>(
    `insert into promemoria (nome, telefono, attivita, ultima_verifica, prossima_scadenza)
     values ($1,$2,$3,$4::date,$5::date)
     on conflict (telefono, lower(attivita)) do update
       set nome = excluded.nome, ultima_verifica = excluded.ultima_verifica,
           prossima_scadenza = excluded.prossima_scadenza, avvisato_il = null
     returning id`,
    [p.nome, p.telefono, p.attivita, p.ultima_verifica, p.prossima_scadenza],
  );
  return riga.id;
}

/** Scadenze entro `giorni` da oggi (comprese quelle già passate) per cui il negozio non è ancora stato avvisato */
export async function promemoriaInScadenza(giorni: number): Promise<PromemoriaSalvato[]> {
  await pronta();
  return q<PromemoriaSalvato>(
    `select id, nome, telefono, attivita,
            to_char(ultima_verifica, 'YYYY-MM-DD') as ultima_verifica,
            to_char(prossima_scadenza, 'YYYY-MM-DD') as prossima_scadenza
     from promemoria
     where avvisato_il is null and prossima_scadenza <= current_date + $1::int
     order by prossima_scadenza, id`,
    [giorni],
  );
}

export async function segnaAvvisati(id: number[]): Promise<void> {
  const puliti = id.filter((n) => Number.isInteger(n));
  if (!puliti.length) return;
  await q(`update promemoria set avvisato_il = now() where id in (${puliti.join(",")})`);
}
