import { Vai } from "@/components/Vai";

export default function Perso() {
  return (
    <main className="perso">
      <p className="occhiello">Errore 404</p>
      <h1 className="perso__titolo">
        Persi
      </h1>
      <p className="perso__testo">
        Questa pagina è rimasta nella nebbia: non esiste, o non esiste più.
      </p>
      <div className="azioni">
        <Vai href="/" className="tag tag--pieno">
          Torna all&apos;organo
        </Vai>
      </div>
    </main>
  );
}
