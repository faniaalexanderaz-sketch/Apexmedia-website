import Image from "next/image";
import { trovaProfumo } from "@data/profumi";
import { FLACONI } from "@/lib/immagini";
import { Vai } from "./Vai";

export function Abbinamenti({ slugs }: { slugs: string[] }) {
  return (
    <div className="abbinamenti">
      {slugs.map((s) => {
        const a = trovaProfumo(s);
        if (!a) return null;
        return (
          <Vai key={s} href={`/profumi/${s}`} data-cursore="apri">
            <Image src={FLACONI[s]} alt="" sizes="120px" />
            <span>{a.nome}</span>
            <small style={{ fontSize: "var(--t-micro)", color: "var(--grafite-2)", textAlign: "center" }}>{a.note.cuore.join(", ")}</small>
          </Vai>
        );
      })}
    </div>
  );
}
