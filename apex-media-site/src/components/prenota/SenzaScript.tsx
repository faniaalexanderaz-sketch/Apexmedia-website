import { ORARI_VIDEOCALL, type Giorno } from "@/lib/pacchetto/giorni";

/** Se JavaScript non parte, la prenotazione è un modulo normale: stesso server, stessi controlli. */
export function SenzaScript({ giorni, pagina }: { giorni: Giorno[]; pagina: "home" | "landing" }) {
  const campi = [
    ["nome", "Nome", "text"],
    ["telefono", "Telefono", "tel"],
    ["attivita", "Nome della tua attività", "text"],
  ];
  return (
    <>
      <style>{".pr>div,.pr>ol{display:none!important}"}</style>
      <form method="post" action="/api/pacchetto-2027/contatto" className="pr-riserva">
        <input type="hidden" name="tipo" value="videocall" />
        <input type="hidden" name="pagina" value={pagina} />
        <label>
          Giorno
          <select name="giorno" required>
            {giorni.map((g) => (
              <option key={g.id} value={g.id}>
                {g.completo}
              </option>
            ))}
          </select>
        </label>
        <label>
          Orario
          <select name="ora" required>
            {ORARI_VIDEOCALL.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </label>
        {campi.map(([nome, etichetta, tipo]) => (
          <label key={nome}>
            {etichetta}
            <input name={nome} type={tipo} required minLength={2} maxLength={80} />
          </label>
        ))}
        <button className="pr-tasto">Prenota la videochiamata</button>
        <p className="pr-nota">
          Usiamo i dati solo per risponderti. <a href="/privacy">Informativa sulla privacy</a>.
        </p>
      </form>
    </>
  );
}
