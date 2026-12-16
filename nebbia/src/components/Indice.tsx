"use client";
// L'indice: una riga di parole minuscole. Niente menu.
import { useRef, useState } from "react";
import { Vai } from "./Vai";
import { BOTTEGA } from "@data/bottega";

const VOCI = [
  { href: "/#capitoli", testo: "i sei profumi" },
  { href: "/#trova", testo: "trova il tuo" },
  { href: "/#campioni", testo: "campioni" },
  { href: "/prova", testo: "prova in bottega" },
  { href: "/#bottega", testo: "la bottega" },
];

// Suono facoltativo, spento di default: vento leggero fatto di rumore filtrato, nessun file.
function useVento() {
  const ctx = useRef<AudioContext | null>(null);
  const gain = useRef<GainNode | null>(null);
  const [acceso, setAcceso] = useState(false);
  const cambia = () => {
    if (!ctx.current) {
      const c = new AudioContext();
      const len = c.sampleRate * 4;
      const buf = c.createBuffer(1, len, c.sampleRate);
      const d = buf.getChannelData(0);
      let ultimo = 0;
      for (let i = 0; i < len; i++) {
        ultimo = (ultimo + 0.02 * (Math.random() * 2 - 1)) / 1.02; // rumore marrone
        d[i] = ultimo * 3.5;
      }
      const src = c.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      const f = c.createBiquadFilter();
      f.type = "lowpass";
      f.frequency.value = 420;
      const lfo = c.createOscillator();
      const lfoG = c.createGain();
      lfo.frequency.value = 0.07;
      lfoG.gain.value = 180;
      lfo.connect(lfoG).connect(f.frequency);
      const g = c.createGain();
      g.gain.value = 0;
      src.connect(f).connect(g).connect(c.destination);
      src.start();
      lfo.start();
      ctx.current = c;
      gain.current = g;
    }
    const prossimo = !acceso;
    const c = ctx.current!;
    if (prossimo) c.resume();
    gain.current!.gain.setTargetAtTime(prossimo ? 0.05 : 0, c.currentTime, 0.6);
    setAcceso(prossimo);
  };
  return { acceso, cambia };
}

export function Indice() {
  const vento = useVento();
  return (
    <nav className="indice" aria-label="Indice">
      <Vai href="/" className="indice__marchio" aria-label="Nebbia, torna all'inizio">
        Nebbia
      </Vai>
      <ul className="indice__voci">
        {VOCI.map((v) => (
          <li key={v.href}>
            <Vai href={v.href} data-nitido>
              {v.testo}
            </Vai>
          </li>
        ))}
        <li>
          <button type="button" data-nitido aria-pressed={vento.acceso} onClick={vento.cambia}>
            suono {vento.acceso ? "acceso" : "spento"}
          </button>
        </li>
      </ul>
      <a className="indice__demo" data-nitido href={BOTTEGA.apex} target="_blank" rel="noopener">
        Demo · Apex Media
      </a>
    </nav>
  );
}
