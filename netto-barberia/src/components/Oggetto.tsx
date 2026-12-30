import Image from "next/image";

const MISURE = {
  forbici: { w: 811, h: 1500, alt: "Forbici da barbiere in acciaio satinato, aperte" },
  rasoio: { w: 1248, h: 1206, alt: "Rasoio a mano libera con manico in noce" },
  pettine: { w: 1700, h: 449, alt: "Pettine tartarugato a denti fitti e larghi" },
  macchinetta: { w: 523, h: 1500, alt: "Macchinetta tagliacapelli nera con anello in ottone" },
  poltrona: { w: 1263, h: 1600, alt: "Poltrona da barbiere in pelle nera con braccioli color cuoio" },
};

/** Un oggetto ritagliato con la sua ombra. `gira` = gradi totali che fa mentre si scorre (vedi Movimento). */
export function Oggetto({ nome, gira, sizes, priorita = false }: { nome: keyof typeof MISURE; gira?: number; sizes: string; priorita?: boolean }) {
  const m = MISURE[nome];
  const comune = { width: m.w, height: m.h, sizes, quality: 70, ...(priorita ? { loading: "eager" as const } : {}) };
  return (
    <div className={`oggetto oggetto-${nome}`}>
      <span className="oggetto-posa">
        <span className="oggetto-gira" data-gira={gira}>
          <Image {...comune} src={`/oggetti/${nome}-ombra.webp`} alt="" className="oggetto-ombra" />
          <Image {...comune} src={`/oggetti/${nome}.webp`} alt={m.alt} className="oggetto-foto" fetchPriority={priorita ? "high" : undefined} />
        </span>
      </span>
    </div>
  );
}
