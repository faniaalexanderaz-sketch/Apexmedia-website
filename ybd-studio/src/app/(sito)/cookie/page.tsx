import type { Metadata } from "next";
import Legale from "@/components/Legale";
import BottoneCookie from "@/components/BottoneCookie";

export const metadata: Metadata = {
  title: "Cookie",
  description: "Quali cookie usa il sito YBD Studio e come cambiare la tua scelta.",
  alternates: { canonical: "/cookie" },
};

// BOZZA: da far controllare a un professionista prima di vendere.
export default function Cookie() {
  return (
    <Legale titolo="Cookie policy" aggiornato="1 dicembre 2026">
      <p>
        Il sito usa pochi cookie. Quelli tecnici servono a farlo funzionare e non chiedono consenso. Quelli di marketing
        partono solo se premi &quot;Accetta&quot; nel banner: finché non scegli, non parte nulla.
      </p>

      <h2>Cookie tecnici (sempre attivi)</h2>
      <ul>
        <li>
          <strong>ybd_sessione</strong>: ti tiene dentro l&apos;area cliente dopo il link via email. Dura 30 giorni.
        </li>
        <li>
          <strong>ybd-mkt</strong> e la scelta salvata nel browser: ricordano se hai accettato o rifiutato. Durano 6 mesi.
        </li>
        <li>
          <strong>Stripe</strong>: durante il pagamento, per sicurezza e prevenzione delle frodi.
        </li>
      </ul>

      <h2>Cookie di marketing (solo con il tuo consenso)</h2>
      <ul>
        <li>
          <strong>Meta Pixel</strong> (_fbp, _fbc): misura le visite e gli acquisti arrivati dalle pubblicità su Facebook e
          Instagram.
        </li>
        <li>
          <strong>Google Ads</strong> (_gcl_au e simili): misura le conversioni delle pubblicità Google.
        </li>
      </ul>

      <h2>Cambiare idea</h2>
      <p>Puoi cambiare la tua scelta quando vuoi:</p>
      <div>
        <BottoneCookie />
      </div>
    </Legale>
  );
}
