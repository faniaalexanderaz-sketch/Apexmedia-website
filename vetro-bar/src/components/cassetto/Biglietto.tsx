"use client";

import { useState } from "react";
import { LOCALE } from "@data/locale";
import { fileCalendario, scarica } from "@/lib/calendario";
import { useModo } from "@/lib/modo";
import { matriceQr } from "@/lib/qr";

export type DatiBiglietto = {
  tipo: string; // "In lista" / "Tavolo aperitivo" / "Privé"
  titolo: string; // nome della serata o "Aperitivo"
  data: string; // testo leggibile
  dataIso: string;
  inizio: string;
  fine: string;
  nome: string;
  righe: { k: string; v: string }[];
  codice: string;
  calendario: { titolo: string; dettagli: string };
};

export function Qr({ seme, taglia = 132 }: { seme: string; taglia?: number }) {
  const m = matriceQr(seme);
  const n = m.length;
  return (
    <svg className="qr" width={taglia} height={taglia} viewBox={`-2 -2 ${n + 4} ${n + 4}`} role="img" aria-label="Codice QR finto, solo dimostrativo">
      <rect x="-2" y="-2" width={n + 4} height={n + 4} fill="#fff" />
      <path
        fill="#0B0B12"
        d={m.flatMap((r, y) => r.map((on, x) => (on ? `M${x} ${y}h1v1h-1z` : ""))).join("")}
      />
    </svg>
  );
}

function font(variabile: string, ripiego: string) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(variabile).trim();
  return v || ripiego;
}

/** Disegna il biglietto su un canvas e lo scarica come PNG. */
async function salvaPng(b: DatiBiglietto, notte: boolean) {
  await document.fonts.ready;
  const W = 1080, H = 1620;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const x = c.getContext("2d")!;
  const fondo = notte ? "#0B0B12" : "#F6EFE4";
  const testo = notte ? "#F2F0EA" : "#1F1A17";
  const accento = notte ? "#FF2E88" : "#A3462A";
  const secondo = notte ? "#C6FF3D" : "#5C6B3A";
  const titolo = notte ? font("--f-anton", "Impact") : font("--f-gloock", "Georgia");
  const corpo = font("--f-instrument", "Arial");
  const mono = font("--f-plex", "monospace");

  x.fillStyle = fondo;
  x.fillRect(0, 0, W, H);
  // linee di luce spezzate
  x.strokeStyle = accento;
  x.lineWidth = 3;
  x.beginPath();
  x.moveTo(1010, 0); x.lineTo(960, 200); x.lineTo(1040, 300); x.lineTo(980, 560);
  x.stroke();
  x.strokeStyle = secondo;
  x.beginPath();
  x.moveTo(960, 200); x.lineTo(880, 230);
  x.stroke();

  x.fillStyle = testo;
  x.font = `${notte ? 120 : 110}px ${titolo}`;
  x.fillText(notte ? "VETRO" : "Vetro", 80, 190);
  x.font = `600 30px ${corpo}`;
  x.fillStyle = accento;
  x.fillText(b.tipo.toUpperCase(), 80, 260);

  x.fillStyle = testo;
  const t = notte ? b.titolo.toUpperCase() : b.titolo;
  let size = notte ? 150 : 120;
  x.font = `${size}px ${titolo}`;
  while (x.measureText(t).width > W - 160 && size > 60) {
    size -= 6;
    x.font = `${size}px ${titolo}`;
  }
  x.fillText(t, 80, 470);
  x.font = `500 44px ${corpo}`;
  x.fillText(b.data, 80, 550);

  // righe
  let y = 680;
  for (const r of [{ k: "Nome", v: b.nome }, ...b.righe]) {
    x.fillStyle = notte ? "#A9A6B5" : "#5A4F47";
    x.font = `500 28px ${corpo}`;
    x.fillText(r.k.toUpperCase(), 80, y);
    x.fillStyle = testo;
    x.font = `600 42px ${corpo}`;
    x.fillText(r.v, 80, y + 52);
    y += 124;
  }

  // strappo
  x.setLineDash([14, 12]);
  x.strokeStyle = notte ? "#44425A" : "#CDBB9C";
  x.lineWidth = 3;
  x.beginPath();
  x.moveTo(60, 1180); x.lineTo(W - 60, 1180);
  x.stroke();
  x.setLineDash([]);

  // QR
  const m = matriceQr(b.codice);
  const cell = 11, q = m.length * cell, qx = 80, qy = 1240;
  x.fillStyle = "#fff";
  x.fillRect(qx - 18, qy - 18, q + 36, q + 36);
  x.fillStyle = "#0B0B12";
  m.forEach((r, yy) => r.forEach((on, xx) => on && x.fillRect(qx + xx * cell, qy + yy * cell, cell, cell)));

  x.fillStyle = testo;
  x.font = `500 30px ${mono}`;
  x.fillText("CODICE", 470, 1290);
  x.font = `600 56px ${mono}`;
  x.fillText(b.codice, 470, 1360);
  x.font = `400 28px ${corpo}`;
  x.fillStyle = notte ? "#A9A6B5" : "#5A4F47";
  x.fillText(`${LOCALE.via}, ${LOCALE.citta}`, 470, 1430);
  x.fillText("Demo: nessuna prenotazione è stata inviata.", 470, 1480);
  x.fillText("Sito dimostrativo di Apex Media.", 470, 1520);

  const blob = await new Promise<Blob | null>((r) => c.toBlob(r, "image/png"));
  if (blob) scarica(`vetro-${b.codice}.png`, blob);
}

export function Biglietto({ b, titoloRef }: { b: DatiBiglietto; titoloRef: React.RefObject<HTMLHeadingElement | null> }) {
  const notte = useModo() === "notte";
  const [salvando, setSalvando] = useState(false);
  const [fatto, setFatto] = useState("");

  return (
    <div className="conferma">
      <h3 className="passo-titolo titolo" ref={titoloRef} tabIndex={-1}>
        {b.tipo === "In lista" ? "Sei in lista." : "Tavolo prenotato."}
      </h3>
      <p className="conferma-sotto">
        {b.tipo === "In lista"
          ? "Alla porta mostra questo biglietto e un documento. La lista chiude alle 23:30: dopo, conta come non esserci."
          : "Ti teniamo il tavolo 20 minuti dall'orario scelto. Se fai tardi, chiamaci."}
      </p>

      <div className="biglietto">
        <div className="biglietto-testa">
          <p className="biglietto-tipo">{b.tipo}</p>
          <p className="biglietto-titolo titolo">{b.titolo}</p>
          <p className="biglietto-data">{b.data}</p>
        </div>
        <dl className="biglietto-righe">
          <div><dt>Nome</dt><dd>{b.nome}</dd></div>
          {b.righe.map((r) => (
            <div key={r.k}><dt>{r.k}</dt><dd>{r.v}</dd></div>
          ))}
        </dl>
        <div className="biglietto-piede">
          <Qr seme={b.codice} />
          <div>
            <p className="biglietto-k">Codice</p>
            <p className="biglietto-codice">{b.codice}</p>
          </div>
        </div>
      </div>

      <div className="conferma-azioni">
        <button
          type="button"
          className="btn btn-primario"
          disabled={salvando}
          onClick={async () => {
            setSalvando(true);
            await salvaPng(b, notte);
            setSalvando(false);
            setFatto("Biglietto salvato nei download.");
          }}
        >
          {salvando ? "Sto preparando il PNG…" : "Salva il biglietto"}
        </button>
        <button
          type="button"
          className="btn btn-secondario"
          onClick={() => {
            scarica(
              `vetro-${b.codice}.ics`,
              fileCalendario({ titolo: b.calendario.titolo, data: b.dataIso, inizio: b.inizio, fine: b.fine, codice: b.codice, dettagli: b.calendario.dettagli }),
            );
            setFatto("File del calendario scaricato: aprilo per aggiungere l'evento.");
          }}
        >
          Aggiungi al calendario
        </button>
      </div>
      <p className="conferma-esito" role="status">{fatto}</p>
      <p className="demo-nota">Demo: nessuna prenotazione è stata inviata.</p>
    </div>
  );
}
