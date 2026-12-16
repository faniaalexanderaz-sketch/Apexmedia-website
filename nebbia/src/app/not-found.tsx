import { Vai } from "@/components/Vai";

export default function Perso() {
  return (
    <main className="libretto perso">
      <p className="occhiello">Errore 404</p>
      <h1 className="titolo-xxl" style={{ fontSize: "clamp(4rem, 16vw, 11rem)" }}>
        Persi
      </h1>
      <p className="frontespizio__sotto" style={{ marginTop: 0 }}>
        Questa pagina è rimasta nella nebbia: non esiste, o non esiste più.
      </p>
      <div className="azioni">
        <Vai href="/" className="tasto">
          Torna al libretto
        </Vai>
        <Vai href="/#trova" className="collegamento">
          Trova il tuo profumo
        </Vai>
      </div>
    </main>
  );
}
