"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { CATEGORIE_PIZZA, voceMenu } from "@/data/menu";
import type { Zona } from "@/data/zone";
import { calcolaTotali, contaPizze, type Modalita, type Riga } from "./carrello";
import { numeroOrdine, type Ordine } from "./ordini";
import type { PizzaComposta } from "./pizza";
import { aggiungiTimbri, generaCodice, TESSERA_VUOTA, timbriDaOrdine, type StatoTessera } from "./timbri";
import { zonaPerId } from "./zone";

export interface DatiOrdine {
  cliente: Ordine["cliente"];
  orario: Ordine["orario"];
  pagamento: Ordine["pagamento"];
  tempoStimato: Ordine["tempoStimato"];
}

interface Stato {
  righe: Riga[];
  modalita: Modalita;
  zona: Zona["id"] | null;
  quartiere: string | null;
  codice: string | null;
  tessera: StatoTessera;
  /** Timbri totali già "visti" sulla pagina Fedeltà: quelli nuovi si timbrano con l'animazione. */
  timbriVisti: number;
  ordini: Ordine[];
  cliente: { nome: string; telefono: string; indirizzo: string; citofono: string };

  // non salvati
  cassetto: boolean;
  avviso: { testo: string; n: number } | null;

  apriCassetto: (v: boolean) => void;
  avvisa: (testo: string) => void;
  aggiungiVoce: (voceId: string) => void;
  salvaPizza: (pizza: PizzaComposta, rigaId?: string) => void;
  cambiaQta: (rigaId: string, delta: number) => void;
  togli: (rigaId: string) => void;
  nota: (rigaId: string, testo: string) => void;
  impostaModalita: (m: Modalita) => void;
  impostaZona: (z: Zona["id"] | null, quartiere: string | null) => void;
  impostaCodice: (c: string | null) => void;
  confermaOrdine: (d: DatiOrdine) => Ordine;
  spingi: (id: string, secondi: number) => void;
  riordina: (id: string) => void;
  timbroDemo: () => void;
  segnaTimbriVisti: () => void;
}

const nuovoId = () => Math.random().toString(36).slice(2, 10);

export const useTondo = create<Stato>()(
  persist(
    (set, get) => ({
      righe: [],
      modalita: "consegna",
      zona: null,
      quartiere: null,
      codice: null,
      tessera: TESSERA_VUOTA,
      timbriVisti: 0,
      ordini: [],
      cliente: { nome: "", telefono: "", indirizzo: "", citofono: "" },
      cassetto: false,
      avviso: null,

      apriCassetto: (v) => set({ cassetto: v }),
      avvisa: (testo) => set((s) => ({ avviso: { testo, n: (s.avviso?.n ?? 0) + 1 } })),

      aggiungiVoce: (voceId) => {
        const v = voceMenu(voceId);
        if (!v) return;
        set((s) => {
          const esiste = s.righe.find((r) => r.tipo === "menu" && r.voceId === voceId && !r.note);
          if (esiste) return { righe: s.righe.map((r) => (r === esiste ? { ...r, qta: r.qta + 1 } : r)) };
          return { righe: [...s.righe, { id: nuovoId(), tipo: "menu", voceId, qta: 1, note: "" }] };
        });
        get().avvisa(`${v.nome} nel carrello`);
      },

      salvaPizza: (pizza, rigaId) => {
        set((s) => {
          if (rigaId && s.righe.some((r) => r.id === rigaId)) {
            return { righe: s.righe.map((r) => (r.id === rigaId && r.tipo === "pizza" ? { ...r, pizza } : r)) };
          }
          return { righe: [...s.righe, { id: nuovoId(), tipo: "pizza", pizza, qta: 1, note: "" }] };
        });
      },

      cambiaQta: (rigaId, delta) =>
        set((s) => ({
          righe: s.righe.flatMap((r) => {
            if (r.id !== rigaId) return [r];
            const qta = Math.min(20, r.qta + delta);
            return qta <= 0 ? [] : [{ ...r, qta }];
          }),
        })),
      togli: (rigaId) => set((s) => ({ righe: s.righe.filter((r) => r.id !== rigaId) })),
      nota: (rigaId, testo) => set((s) => ({ righe: s.righe.map((r) => (r.id === rigaId ? { ...r, note: testo.slice(0, 120) } : r)) })),
      impostaModalita: (m) => set({ modalita: m }),
      impostaZona: (z, quartiere) => set({ zona: z, quartiere }),
      impostaCodice: (c) => set({ codice: c }),

      confermaOrdine: (d) => {
        const s = get();
        const zona = s.modalita === "consegna" && s.zona ? zonaPerId(s.zona) : null;
        const pizzaGratis = !!s.codice;
        const totali = calcolaTotali({ righe: s.righe, modalita: s.modalita, zona, pizzaGratis });
        const timbri = timbriDaOrdine(contaPizze(s.righe), pizzaGratis);
        const { stato: tessera } = aggiungiTimbri(
          { ...s.tessera, codici: s.tessera.codici.map((c) => (c.codice === s.codice ? { ...c, usato: true } : c)) },
          timbri,
          () => generaCodice(),
        );
        const ordine: Ordine = {
          id: numeroOrdine(),
          creato: Date.now(),
          righe: s.righe,
          modalita: s.modalita,
          zona: zona?.id,
          quartiere: s.quartiere ?? undefined,
          cliente: d.cliente,
          orario: d.orario,
          pagamento: d.pagamento,
          totali,
          codice: s.codice ?? undefined,
          timbri,
          spinta: 0,
          tempoStimato: d.tempoStimato,
        };
        set({
          ordini: [ordine, ...s.ordini].slice(0, 30),
          righe: [],
          codice: null,
          tessera,
          cliente: {
            nome: d.cliente.nome,
            telefono: d.cliente.telefono,
            indirizzo: d.cliente.indirizzo ?? s.cliente.indirizzo,
            citofono: d.cliente.citofono ?? s.cliente.citofono,
          },
        });
        return ordine;
      },

      spingi: (id, secondi) => set((s) => ({ ordini: s.ordini.map((o) => (o.id === id ? { ...o, spinta: o.spinta + secondi } : o)) })),

      riordina: (id) => {
        const o = get().ordini.find((x) => x.id === id);
        if (!o) return;
        const valide = o.righe.filter((r) => r.tipo === "pizza" || voceMenu(r.voceId));
        set({ righe: valide.map((r) => ({ ...r, id: nuovoId() })), cassetto: true, codice: null });
      },

      timbroDemo: () => set((s) => ({ tessera: aggiungiTimbri(s.tessera, 1, () => generaCodice()).stato })),
      segnaTimbriVisti: () => set((s) => ({ timbriVisti: s.tessera.totali })),
    }),
    {
      name: "tondo-demo",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (s) => ({
        righe: s.righe,
        modalita: s.modalita,
        zona: s.zona,
        quartiere: s.quartiere,
        codice: s.codice,
        tessera: s.tessera,
        timbriVisti: s.timbriVisti,
        ordini: s.ordini,
        cliente: s.cliente,
      }),
    },
  ),
);

/** Vero dopo che il carrello salvato è stato riletto dal browser. */
export const useIdratato = create<{ pronto: boolean }>(() => ({ pronto: false }));

export function idrata() {
  if (useIdratato.getState().pronto) return;
  Promise.resolve(useTondo.persist.rehydrate()).finally(() => useIdratato.setState({ pronto: true }));
}

export function ePizzaMenu(voceId: string) {
  const v = voceMenu(voceId);
  return !!v && CATEGORIE_PIZZA.includes(v.categoria);
}
