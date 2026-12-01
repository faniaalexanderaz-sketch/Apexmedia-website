"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { q, uno, STATI_RICHIESTA, type Richiesta, type StatoRichiesta } from "./db";

import { sessione } from "./sessione";
import { STRIPE_ATTIVO, preparaCatalogo, stripe } from "./stripe";
import { bottone, inviaEmail, p } from "./email";
import { STILI } from "./offerta";
import { FORMATI, OBIETTIVI, disponibili, type Esito } from "./regole";
import { SITO } from "./sito";

const testo = (f: FormData, k: string, max = 2000) => String(f.get(k) ?? "").trim().slice(0, max);

export async function creaRichiesta(_: Esito, f: FormData): Promise<Esito> {
  const chi = await sessione();
  if (!chi?.cliente) redirect("/accedi");
  const c = chi.cliente;
  const disp = await disponibili(c);
  if (!disp.puo) return { errore: disp.motivo };

  const dati = {
    obiettivo: testo(f, "obiettivo", 20),
    stile: testo(f, "stile", 40),
    formato: testo(f, "formato", 10),
    testo: testo(f, "testo", 1500),
    link: testo(f, "link", 500),
    logo: testo(f, "logo_url", 800),
    scadenza: testo(f, "scadenza", 10),
    durata: Number(testo(f, "durata", 4) || 30),
    note: testo(f, "note", 1500),
  };
  const campi: Record<string, string> = {};
  if (!(dati.obiettivo in OBIETTIVI)) campi.obiettivo = "Scegli l'obiettivo del video.";
  if (!STILI.some((s) => s.slug === dati.stile)) campi.stile = "Scegli uno dei 12 stili.";
  if (!(dati.formato in FORMATI)) campi.formato = "Scegli il formato.";
  if (dati.testo.length < 5) campi.testo = "Scrivi il testo o l'offerta da mettere nel video (anche due righe).";
  if (dati.link && !/^https?:\/\/\S+\.\S+/.test(dati.link)) campi.link = "Incolla un link completo, che inizia con https://";
  if (dati.logo && !/^https:\/\//.test(dati.logo)) campi.logo_url = "Il logo non è stato caricato bene, riprova.";
  if (dati.scadenza && !/^\d{4}-\d{2}-\d{2}$/.test(dati.scadenza)) campi.scadenza = "Data non valida.";
  if (c.stato === "prova" && dati.formato !== "9:16") campi.formato = "Con la Prova il video è verticale 9:16.";
  const durateOk = c.piano === "youtube" && c.stato !== "prova" ? [600] : c.stato === "prova" ? [30] : [30, 60];
  if (!durateOk.includes(dati.durata)) campi.durata = "Scegli la durata del video.";
  // un video da 60 secondi vale 2: deve esserci posto per entrambi
  if (dati.durata === 60 && typeof disp.restano === "number" && disp.restano < 2)
    campi.durata = "Questo mese ti resta un solo video: scegli 30 secondi.";
  if (Object.keys(campi).length) return { errore: "Controlla i campi segnati.", campi };

  const nuova = await uno<{ id: number }>(
    `insert into ybd_richieste (cliente_id, obiettivo, stile, formato, testo, link, logo_url, scadenza, note, da_prova, durata)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) returning id`,
    [c.id, dati.obiettivo, dati.stile, dati.formato, dati.testo, dati.link || null, dati.logo || null, dati.scadenza || null, dati.note || null, c.stato === "prova", dati.durata],
  );
  if (c.stato === "prova") await q("update ybd_clienti set prova_usata = true where id = $1", [c.id]);

  const admin = (process.env.ADMIN_EMAIL || "").split(",")[0]?.trim();
  if (admin) {
    await inviaEmail(
      admin,
      `Nuova richiesta #${nuova!.id} da ${c.email}`,
      p(`${STILI.find((s) => s.slug === dati.stile)?.nome} · ${dati.formato} · ${OBIETTIVI[dati.obiettivo as keyof typeof OBIETTIVI]}`) +
        p(dati.testo) +
        bottone("Apri il pannello", `${SITO.url}/admin`),
    );
  }
  revalidatePath("/area");
  redirect("/area?inviata=1");
}

export async function chiediModifica(_: Esito, f: FormData): Promise<Esito> {
  const chi = await sessione();
  if (!chi?.cliente) redirect("/accedi");
  const id = Number(f.get("id"));
  const cosa = testo(f, "modifica", 1500);
  if (cosa.length < 3) return { errore: "Scrivi cosa vuoi cambiare." };
  const r = await uno<Richiesta>(
    `update ybd_richieste set stato = 'lavorazione', aggiornato_il = now(),
       modifiche = modifiche || jsonb_build_array(jsonb_build_object('testo', $3::text, 'quando', now()))
     where id = $1 and cliente_id = $2 and stato in ('revisione','consegnato') returning *`,
    [id, chi.cliente.id, cosa],
  );
  if (!r) return { errore: "Questa richiesta non si può modificare adesso." };
  const admin = (process.env.ADMIN_EMAIL || "").split(",")[0]?.trim();
  if (admin) await inviaEmail(admin, `Modifica chiesta sulla richiesta #${id}`, p(cosa) + bottone("Apri il pannello", `${SITO.url}/admin`));
  revalidatePath("/area");
  return { ok: "Modifica ricevuta: ci rimettiamo al lavoro." };
}

export async function pausaAbbonamento(f: FormData) {
  const chi = await sessione();
  if (!chi?.cliente?.stripe_abbonamento || !STRIPE_ATTIVO) redirect("/area?avviso=portale");
  const riprendi = f.get("azione") === "riprendi";
  await stripe().subscriptions.update(chi.cliente.stripe_abbonamento, {
    pause_collection: riprendi ? "" : { behavior: "void" },
  });
  await q("update ybd_clienti set stato = $2 where id = $1", [chi.cliente.id, riprendi ? "attivo" : "pausa"]);
  revalidatePath("/area");
  redirect(`/area?avviso=${riprendi ? "ripreso" : "pausa"}`);
}

// ---------- Admin ----------

async function soloAdmin() {
  const chi = await sessione();
  if (!chi?.admin) redirect("/accedi");
  return chi;
}

export async function aggiornaRichiesta(_: Esito, f: FormData): Promise<Esito> {
  await soloAdmin();
  const id = Number(f.get("id"));
  const stato = testo(f, "stato", 20) as StatoRichiesta;
  const video = testo(f, "video_url", 800);
  if (!(stato in STATI_RICHIESTA)) return { errore: "Stato non valido." };
  if (video && !/^https:\/\//.test(video)) return { errore: "Il link del video deve iniziare con https://" };
  if ((stato === "revisione" || stato === "consegnato") && !video) {
    const attuale = await uno<{ video_url: string | null }>("select video_url from ybd_richieste where id = $1", [id]);
    if (!attuale?.video_url) return { errore: "Carica il video prima di segnarlo come pronto." };
  }
  const prima = await uno<Richiesta & { email: string }>(
    "select r.*, c.email from ybd_richieste r join ybd_clienti c on c.id = r.cliente_id where r.id = $1",
    [id],
  );
  if (!prima) return { errore: "Richiesta non trovata." };
  await q("update ybd_richieste set stato = $2, video_url = coalesce(nullif($3, ''), video_url), aggiornato_il = now() where id = $1", [id, stato, video]);

  // Email al cliente quando il video è pronto o consegnato
  if (stato !== prima.stato && (stato === "revisione" || stato === "consegnato")) {
    const nomeStile = STILI.find((s) => s.slug === prima.stile)?.nome ?? "";
    await inviaEmail(
      prima.email,
      stato === "revisione" ? "Il tuo video è pronto da vedere" : "Il tuo video è consegnato",
      p(`La richiesta #${id} (${nomeStile}, ${prima.formato}) è ${stato === "revisione" ? "pronta: guardala e dicci se va bene o cosa cambiare" : "consegnata: la trovi nella tua area, pronta da scaricare"}.`) +
        bottone("Guarda il video", `${SITO.url}/accedi`),
    );
  }
  revalidatePath("/admin");
  return { ok: `Richiesta #${id} aggiornata.` };
}

export async function preparaStripe(): Promise<Esito> {
  await soloAdmin();
  if (!STRIPE_ATTIVO) return { errore: "Manca STRIPE_SECRET_KEY su Vercel." };
  try {
    const creati = await preparaCatalogo();
    return { ok: creati.length ? `Creati: ${creati.join(", ")}` : "Era già tutto pronto su Stripe." };
  } catch (e) {
    return { errore: `Stripe ha risposto: ${(e as Error).message}` };
  }
}
