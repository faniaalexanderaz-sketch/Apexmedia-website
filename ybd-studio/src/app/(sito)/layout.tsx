import Intestazione from "@/components/Intestazione";
import PiePagina from "@/components/PiePagina";
import Movimento from "@/components/Movimento";
import { Organizzazione } from "@/components/DatiStrutturati";

export default function LayoutSito({ children }: LayoutProps<"/">) {
  return (
    <Movimento>
      <Organizzazione />
      <Intestazione />
      <main id="contenuto">{children}</main>
      <PiePagina />
    </Movimento>
  );
}
