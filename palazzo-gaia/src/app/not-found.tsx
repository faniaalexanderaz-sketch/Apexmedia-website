import Link from "next/link";
import { Chiave } from "@/components/Chiave";

export default function NonTrovata() {
  return (
    <main className="smarrito">
      <div>
        <Chiave numero="404" />
        <h1 className="display">Questo piano non c&apos;è.</h1>
        <p>
          Il palazzo ha cinque piani, dal cortile alla biblioteca in mansarda. La pagina che cerchi non è in nessuno.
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
