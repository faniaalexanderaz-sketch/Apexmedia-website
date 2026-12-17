"use client";
import type { ComponentType } from "react";
import type { IdPagina } from "@data/pagine";
import { Consulenti, Dati, Indice, Servizi } from "./Agenzia";
import { Viaggio, Visti } from "./Viaggi";
import { Gruppi, ListaNozze, Nozze, Partenze } from "./Nozze";
import { Preventivo, SuMisura } from "./Preventivo";
import { Appuntamento, Note, Richieste, Sede } from "./Appuntamento";

const Visti1 = () => <Visti gruppo="a" />;
const Visti2 = () => <Visti gruppo="b" />;
const Viaggio1 = () => <Viaggio gruppo="a" />;
const Viaggio2 = () => <Viaggio gruppo="b" />;

export const CONTENUTI: Record<IdPagina, ComponentType> = {
  indice: Indice,
  dati: Dati,
  consulenti: Consulenti,
  servizi: Servizi,
  "visti-1": Visti1,
  "viaggio-1": Viaggio1,
  "visti-2": Visti2,
  "viaggio-2": Viaggio2,
  nozze: Nozze,
  lista: ListaNozze,
  gruppi: Gruppi,
  partenze: Partenze,
  "su-misura": SuMisura,
  preventivo: Preventivo,
  sede: Sede,
  appuntamento: Appuntamento,
  note: Note,
  richieste: Richieste,
};
