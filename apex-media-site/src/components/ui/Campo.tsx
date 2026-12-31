import type { InputHTMLAttributes, TextareaHTMLAttributes } from "react";

type Comune = { id: string; etichetta: string; errore?: string };
type Props = Comune & (({ righe?: undefined } & InputHTMLAttributes<HTMLInputElement>) | ({ righe: number } & TextareaHTMLAttributes<HTMLTextAreaElement>));

const cls =
  "mt-1.5 block w-full rounded-sm border-[1.5px] border-ink/55 bg-surface px-4 text-[17px] font-medium outline-offset-1 focus:border-ink aria-[invalid=true]:border-2 aria-[invalid=true]:border-rosso";

/** Un campo di modulo: etichetta vera sopra, errore in parole semplici sotto. */
export function Campo({ id, etichetta, errore, righe, ...resto }: Props) {
  const comuni = { id, "aria-invalid": errore ? true : undefined, "aria-describedby": errore ? `${id}-errore` : undefined };
  return (
    <div>
      <label htmlFor={id} className="text-[17px] font-bold">
        {etichetta}
      </label>
      {righe ? (
        <textarea {...comuni} {...(resto as TextareaHTMLAttributes<HTMLTextAreaElement>)} rows={righe} className={`${cls} py-3`} />
      ) : (
        <input {...comuni} {...(resto as InputHTMLAttributes<HTMLInputElement>)} className={`${cls} min-h-14`} />
      )}
      {errore && (
        <p id={`${id}-errore`} className="mt-1.5 text-[16px] font-semibold leading-snug text-rosso">
          {errore}
        </p>
      )}
    </div>
  );
}
