import { ImageResponse } from "next/og";
import { renderToStaticMarkup } from "react-dom/server";
import { getCatalogo, getProdotto } from "@/lib/catalog";
import { varianteIngresso } from "@/lib/catalog/card";
import { alKg, euro } from "@/lib/format";
import { ProductRender } from "@/components/product/ProductRender";

export const alt = "Aurum Noir";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export async function generateStaticParams() {
  return (await getCatalogo()).map((p) => ({ categoria: p.categoria, prodotto: p.slug }));
}

export default async function Immagine({ params }: { params: Promise<{ prodotto: string }> }) {
  const { prodotto } = await params;
  const p = await getProdotto(prodotto);
  const svg = p ? renderToStaticMarkup(<ProductRender visual={p.visual} etichetta={p.visual.kind === "tin" ? p.nome : undefined} />) : "";
  const v = p ? varianteIngresso(p) : null;
  const prezzo = !p || !v ? "" : p.tipo === "servizio" ? `da ${euro(p.prezzoDa ?? v.prezzo)}` : p.modalita === "concierge" ? "Su allocazione" : `${euro(v.prezzo)} · ${v.label}${alKg(v.prezzo, v.grammi) ? ` · ${alKg(v.prezzo, v.grammi)}` : ""}`;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#0A0A0B", color: "#F3EBDD", padding: 64 }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 600 }}>
          <div style={{ fontSize: 22, letterSpacing: 8, color: "#C9A24B" }}>AURUM NOIR</div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 76, lineHeight: 1, fontWeight: 300 }}>{p?.nome ?? "Aurum Noir"}</div>
            <div style={{ fontSize: 28, marginTop: 20, color: "#B3A993" }}>{p?.origine}</div>
            <div style={{ fontSize: 32, marginTop: 28, color: "#E8D3A0" }}>{prezzo}</div>
          </div>
          <div style={{ fontSize: 20, color: "#B3A993" }}>Catena del freddo 0–4 °C · Consegna refrigerata 24/48 h</div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`} width={500} height={500} alt="" style={{ marginLeft: 8, marginTop: 1 }} />
      </div>
    ),
    size,
  );
}
