import Link from "next/link";
import { Quadrante } from "@/components/Quadrante";

export default function NonTrovata() {
  return (
    <main className="smarrito">
      <div>
        <Quadrante posizione={2} sigle={["T", "1", "?", "3", "M"]} attivo={2} etichetta="Indicatore di piano: piano sconosciuto" />
        <p className="occhiello">Errore 404</p>
        <h1 className="display">Questo piano non c&apos;è.</h1>
        <p>
          L&apos;ascensore si è fermato tra un solaio e l&apos;altro. Il palazzo ha cinque piani, dal cortile alla biblioteca in
          mansarda: si riparte dal piano terra.
        </p>
        <div className="piano-azioni" style={{ justifyContent: "center" }}>
          <Link href="/" className="tasto">
            Torna al piano terra
          </Link>
          <Link href="/prenota" className="tasto tasto--chiaro">
            Prenota una camera
          </Link>
        </div>
      </div>
    </main>
  );
}
