import { useId } from "react";

/** Etichetta + campo + aiuto/errore collegati con aria-describedby. */
export function Campo({ label, aiuto, errore, children, className }: { label: string; aiuto?: string; errore?: string; className?: string; children: (p: { id: string; "aria-describedby"?: string; "aria-invalid"?: boolean }) => React.ReactNode }) {
  const id = useId();
  const descr = errore ? `${id}-e` : aiuto ? `${id}-a` : undefined;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1 block text-[0.875rem] font-semibold text-carbone-2">{label}</label>
      {children({ id, "aria-describedby": descr, "aria-invalid": errore ? true : undefined })}
      {errore ? <p id={`${id}-e`} className="mt-1 text-[0.875rem] font-medium text-no-testo">{errore}</p> : aiuto ? <p id={`${id}-a`} className="mt-1 text-[0.875rem] text-carbone-3">{aiuto}</p> : null}
    </div>
  );
}
