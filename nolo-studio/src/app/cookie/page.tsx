import type { Metadata } from "next";
import Legale from "@/components/Legale";
import BottoneCookie from "@/components/BottoneCookie";
import { TITOLARE } from "@/lib/titolare";

export const metadata: Metadata = {
  title: "Cookie",
  description: "Quali cookie usa il sito di Nolo Studio e come cambiare la tua scelta.",
  alternates: { canonical: "/cookie" },
};

// BOZZA: da far controllare a un professionista prima di vendere.
export default function Cookie() {
  return (
    <Legale titolo="Cookie policy" aggiornato="10 dicembre 2026">
      <p>Questo sito è gestito da {TITOLARE.nome}. Ecco quali cookie e strumenti simili usa.</p>
      <h2>Tecnici (sempre attivi)</h2>
      <ul>
        <li>
          <strong>nolo-consenso</strong> (memoria del browser): ricorda la tua scelta sui cookie.
        </li>
        <li>
          <strong>nolo-mkt</strong> (cookie, 180 giorni): dice al nostro server se hai accettato la misurazione, così sa
          se può avvisare Meta della prenotazione.
        </li>
      </ul>
      <h2>Marketing (solo con il tuo sì)</h2>
      <ul>
        <li>
          <strong>Meta Pixel</strong> (Meta Platforms Ireland): misura le visite e le prenotazioni arrivate dalle nostre
          pubblicità su Facebook e Instagram.
        </li>
        <li>
          <strong>Google Ads / Analytics</strong> (Google Ireland): stessa cosa per le pubblicità su Google.
        </li>
      </ul>
      <p>Senza il tuo sì questi strumenti non vengono nemmeno caricati.</p>
      <h2>Cambiare idea</h2>
      <p>
        Puoi cambiare la tua scelta quando vuoi: <BottoneCookie />
      </p>
    </Legale>
  );
}
