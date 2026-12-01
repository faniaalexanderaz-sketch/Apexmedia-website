"use client";

import { useActionState } from "react";
import { aggiornaRichiesta } from "@/lib/azioni";
import type { Esito } from "@/lib/regole";
import CaricaFile from "./CaricaFile";

const STATI = [
  ["coda", "In coda"],
  ["lavorazione", "In lavorazione"],
  ["revisione", "Da rivedere (video pronto)"],
  ["consegnato", "Consegnato"],
] as const;

export default function SchedaAdmin({ id, stato, video }: { id: number; stato: string; video: string | null }) {
  const [esito, azione, invio] = useActionState<Esito, FormData>(aggiornaRichiesta, null);
  return (
    <form action={azione} className="flex flex-col gap-4 rounded-2xl bg-ink p-4 ring-1 ring-panna/10">
      <input type="hidden" name="id" value={id} />
      <div>
        <label htmlFor={`stato-${id}`} className="font-semibold">
          Stato
        </label>
        <select
          id={`stato-${id}`}
          name="stato"
          defaultValue={stato}
          className="mt-2 min-h-12 w-full rounded-2xl border border-panna/20 bg-ink-2 px-4 text-[16px]"
        >
          {STATI.map(([v, t]) => (
            <option key={v} value={v}>
              {t}
            </option>
          ))}
        </select>
      </div>
      <CaricaFile nome="video_url" etichetta="Video finito" cartella="video" accetta="video/mp4,video/quicktime,video/webm" />
      {video ? (
        <a href={video} className="link w-fit text-[15px] text-lime" target="_blank" rel="noopener">
          Video attuale
        </a>
      ) : null}
      {esito?.errore ? (
        <p role="alert" className="text-[15px] font-medium text-corallo">
          {esito.errore}
        </p>
      ) : null}
      {esito?.ok ? <p className="text-[15px] font-semibold text-lime">{esito.ok}</p> : null}
      <button type="submit" className="btn btn-lime !min-h-11 self-start !px-5 !text-[15px]" disabled={invio}>
        {invio ? "Salvo…" : "Salva e avvisa il cliente"}
      </button>
    </form>
  );
}
