import type { ReactNode } from "react";

/** Sopratitolo in mono + titolo di sezione. Il titolo entra una volta sola (data-rivela). */
export function SectionHeading({
  sopra,
  titolo,
  id,
  className,
  livello = 2,
  children,
}: {
  sopra?: string;
  titolo: ReactNode;
  id?: string;
  className?: string;
  livello?: 2 | 3;
  children?: ReactNode;
}) {
  const H = livello === 2 ? "h2" : "h3";
  return (
    <header className={className}>
      {sopra && <p className="sopratitolo mb-5 md:mb-6">{sopra}</p>}
      <H id={id} className="titolo-sezione" data-rivela="">
        {titolo}
      </H>
      {children}
    </header>
  );
}
