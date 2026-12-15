"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { GIFT } from "@data/locale";
import { codice } from "@/lib/agenda";
import { H, W, caricaFont, disegnaGift } from "@/lib/giftcard";
import { Freccia, Titolo } from "./Grafica";

export function GiftCard() {
  const [aperto, setAperto] = useState(false);
  const [importo, setImporto] = useState(30);
  const [nome, setNome] = useState("");
  const [messaggio, setMessaggio] = useState("");
  const [scaricata, setScaricata] = useState(false);
  const [pronta, setPronta] = useState(false);
  const tela = useRef<HTMLCanvasElement>(null);
  const primoCampo = useRef<HTMLInputElement>(null);
  const cod = useMemo(() => codice(`${importo}|${nome}|gift`).replace("T36", "GC"), [importo, nome]);

  useEffect(() => {
    let vivo = true;
    caricaFont().then(() => vivo && setPronta(true));
    return () => {
      vivo = false;
    };
  }, []);

  useEffect(() => {
    const ctx = tela.current?.getContext("2d");
    if (ctx) disegnaGift(ctx, { importo, nome, messaggio, codice: cod });
  }, [importo, nome, messaggio, cod, pronta]);

  useEffect(() => {
    if (aperto) primoCampo.current?.focus();
  }, [aperto]);

  const scarica = () => {
    tela.current?.toBlob((b) => {
      if (!b) return;
      const url = URL.createObjectURL(b);
      const a = document.createElement("a");
      a.href = url;
      a.download = `gift-card-trentasei-${(nome.trim() || "regalo").toLowerCase().replace(/[^a-z0-9]+/g, "-")}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      setScaricata(true);
    }, "image/png");
  };

  return (
    <section className="gift sezione" id="gift" aria-labelledby="gift-titolo">
      <div className="gift-testo">
        <p className="occhiello">Gift card</p>
        <Titolo id="gift-titolo" righe={["Regala", "un taglio."]} />
        <p>
          Un buono da 20, 30 o 50 €, da spendere con Davide o con Samir entro {GIFT.validita}. Lo prepari qui, lo scarichi e lo mandi come vuoi: messaggio, mail o
          stampato.
        </p>

        {!aperto ? (
          <button type="button" className="btn btn-grande btn-carta" onClick={() => setAperto(true)} aria-expanded={false} aria-controls="gift-modulo">
            Regala un taglio <Freccia />
          </button>
        ) : (
          <form
            id="gift-modulo"
            className="gift-modulo"
            onSubmit={(e) => {
              e.preventDefault();
              scarica();
            }}
          >
            <fieldset className="gift-importi">
              <legend>Importo</legend>
              {GIFT.importi.map((v) => (
                <label key={v} className="gift-importo">
                  <input type="radio" name="importo" value={v} checked={importo === v} onChange={() => setImporto(v)} />
                  <span className="tab">{v} €</span>
                </label>
              ))}
            </fieldset>
            <label className="campo campo-chiaro">
              <span>A chi lo regali?</span>
              <input ref={primoCampo} value={nome} maxLength={32} onChange={(e) => setNome(e.target.value)} placeholder="Es. Marco" autoComplete="off" />
            </label>
            <label className="campo campo-chiaro">
              <span>
                Messaggio <small>(facoltativo)</small>
              </span>
              <textarea value={messaggio} maxLength={GIFT.maxMessaggio} rows={2} onChange={(e) => setMessaggio(e.target.value)} placeholder="Es. Per il colloquio di lunedì. In bocca al lupo." />
              <small className="campo-conta tab" aria-live="polite">
                {messaggio.length} / {GIFT.maxMessaggio}
              </small>
            </label>
            <button type="submit" className="btn btn-grande btn-carta">
              Scarica la gift card (PNG)
            </button>
            {scaricata && (
              <p className="gift-fatto" role="status">
                Scaricata: la trovi nei download. Demo: il buono non è valido in bottega.
              </p>
            )}
          </form>
        )}
      </div>

      <div className="gift-anteprima">
        <canvas ref={tela} width={W} height={H} className="gift-tela" role="img" aria-label={`Anteprima della gift card da ${importo} € per ${nome.trim() || "chi vuoi tu"}`} />
        <p className="gift-nota">Anteprima: si aggiorna mentre scrivi.</p>
      </div>
    </section>
  );
}
