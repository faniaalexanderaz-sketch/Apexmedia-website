import { Suspense } from "react";
import { Accesso } from "@/components/area/Accesso";

export default function Pagina() {
  return (
    <main id="contenuto" tabIndex={-1} className="outline-none">
      <Suspense>
        <Accesso />
      </Suspense>
    </main>
  );
}
