"use client";
// Galleria della scheda: render (bersaglio del volo FLIP), latta 3D ruotabile, macro della grana o del taglio, foto dal pannello.
import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ConFoto } from "@/lib/catalog/types";
import { atterra } from "../motion/transizione";
import { ProductRender } from "./ProductRender";
import { Macro } from "./Macro";
import { Tilt3D } from "../motion/Tilt3D";
import type { ScenaLatta } from "../home/scenaLatta";

const TONI_PERLE: Record<string, number[]> = {
  argento: [0x4a4d4f, 0x5c6063, 0x3d4042, 0x6b6e70],
  oro: [0x5a4420, 0x6e5428, 0x4a3818, 0x3a2c14],
  ambra: [0x5c3f1c, 0x4a3216, 0x6e4c22, 0x3a2810],
  acciaio: [0x1b1d1c, 0x22231f, 0x16191a, 0x2c2a24],
  grafite: [0x262829, 0x1d1f20, 0x303234, 0x18191a],
  avorio: [0xd9c9a0, 0xe8d9b0, 0xc9b88c, 0xf0e3c0],
  bronzo: [0x5a4a3a, 0x4a3c2e, 0x6a5848, 0x3e3226],
};

function Latta3D({ tono }: { tono: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [aperta, setAperta] = useState(true);
  const scena = useRef<ScenaLatta | null>(null);
  useEffect(() => {
    let vivo = true;
    let pulizia = () => {};
    import("../home/scenaLatta").then(({ creaScena }) => {
      if (!vivo || !canvas.current) return;
      const s = creaScena(canvas.current, { perle: 1100, vista: true, toniPerle: TONI_PERLE[tono] });
      scena.current = s;
      s.setProgresso(0.75);
      s.avvia();
      let giu = false, x = 0, y = 0;
      const c = canvas.current;
      const down = (e: PointerEvent) => ((giu = true), (x = e.clientX), (y = e.clientY), c.setPointerCapture(e.pointerId));
      const move = (e: PointerEvent) => {
        if (!giu) return;
        s.trascina(e.clientX - x, e.clientY - y);
        x = e.clientX;
        y = e.clientY;
      };
      const up = () => (giu = false);
      const ridim = () => s.ridimensiona();
      c.addEventListener("pointerdown", down);
      c.addEventListener("pointermove", move);
      c.addEventListener("pointerup", up);
      c.addEventListener("pointercancel", up);
      window.addEventListener("resize", ridim);
      pulizia = () => {
        c.removeEventListener("pointerdown", down);
        c.removeEventListener("pointermove", move);
        c.removeEventListener("pointerup", up);
        window.removeEventListener("resize", ridim);
        s.distruggi();
      };
    });
    return () => {
      vivo = false;
      pulizia();
    };
  }, [tono]);
  useEffect(() => {
    scena.current?.setProgresso(aperta ? 0.75 : 0);
  }, [aperta]);
  return (
    <div className="absolute inset-0">
      <canvas ref={canvas} className="h-full w-full touch-pan-y cursor-grab active:cursor-grabbing" aria-label="Latta in 3D: trascina per ruotarla" role="img" />
      <div className="absolute inset-x-0 bottom-4 flex justify-center gap-3">
        <button type="button" onClick={() => setAperta((a) => !a)} className="rounded-full border border-avorio/20 bg-noir/70 px-4 py-2 text-[11px] tracking-[0.18em] uppercase backdrop-blur">
          {aperta ? "Chiudi la latta" : "Apri la latta"}
        </button>
        <span className="rounded-full bg-noir/70 px-4 py-2 text-[11px] tracking-[0.18em] text-fumo uppercase backdrop-blur">Trascina per ruotare</span>
      </div>
    </div>
  );
}

type Vista = { id: string; nome: string };

export function Galleria({
  slug,
  nome,
  visual,
  immagini = [],
}: {
  slug: string;
  nome: string;
  visual: ConFoto;
  immagini?: { url: string; alt: string; width: number; height: number }[];
}) {
  const bersaglio = useRef<HTMLDivElement>(null);
  const latta = visual.kind === "tin";
  const viste: Vista[] = [
    { id: "render", nome: immagini.length || visual.foto ? "Foto" : "Prodotto" },
    ...(latta && !visual.foto ? [{ id: "3d", nome: "3D" }] : []),
    { id: "macro", nome: visual.foto ? "Da vicino" : latta ? "Macro della grana" : ["ham", "paleta", "slices", "boned", "cured", "culatello", "wagyu", "wedge"].includes(visual.kind) ? "Macro del taglio" : "Dettaglio" },
    ...immagini.slice(1).map((_, i) => ({ id: `foto-${i + 1}`, nome: `Foto ${i + 2}` })),
  ];
  const [attiva, setAttiva] = useState("render");

  useLayoutEffect(() => {
    if (bersaglio.current) atterra(slug, bersaglio.current);
  }, [slug]);

  const foto = attiva.startsWith("foto-") ? immagini[Number(attiva.split("-")[1])] : null;

  return (
    <div>
      <Tilt3D className="rounded-2xl" gradi={5}>
      <div className={`relative overflow-hidden rounded-2xl bg-noir ${visual.foto ? "cornice-oro aspect-[4/5]" : "aspect-square border border-avorio/[0.07]"}`}>
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_60%_at_50%_45%,rgba(201,162,75,0.10),transparent_70%)]" />
        <div className={`absolute ${visual.foto ? "inset-0" : "inset-[7%]"} transition-opacity duration-500 ${attiva === "render" ? "opacity-100" : "pointer-events-none opacity-0"}`}>
          <div ref={bersaglio} className="relative h-full w-full">
            {immagini[0] ? (
              <Image src={immagini[0].url} alt={immagini[0].alt} fill fetchPriority="high" loading="eager" sizes="(min-width:1024px) 50vw, 100vw" className="object-contain" />
            ) : (
              <ProductRender visual={visual} etichetta={latta ? nome : undefined} className="h-full w-full" titolo={visual.foto ? nome : `${nome}: render del prodotto`} sizes="(min-width:1024px) 50vw, 100vw" prima />
            )}
          </div>
        </div>
        {attiva === "3d" && visual.kind === "tin" ? <Latta3D tono={visual.tone} /> : null}
        {attiva === "macro" ? <Macro visual={visual} /> : null}
        {foto ? <Image src={foto.url} alt={foto.alt} fill sizes="(min-width:1024px) 50vw, 100vw" className="object-contain" /> : null}
      </div>
      </Tilt3D>
      {viste.length > 1 ? (
        <div className="mt-4 flex gap-2 overflow-x-auto" role="tablist" aria-label="Viste del prodotto">
          {viste.map((v) => (
            <button
              key={v.id}
              type="button"
              role="tab"
              aria-selected={attiva === v.id}
              onClick={() => setAttiva(v.id)}
              className={`min-h-10 shrink-0 rounded-full border px-4 text-[11px] tracking-[0.18em] uppercase transition-colors ${attiva === v.id ? "border-aurum bg-aurum/10 text-perla" : "border-avorio/15 text-fumo hover:border-avorio/40"}`}
            >
              {v.nome}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
