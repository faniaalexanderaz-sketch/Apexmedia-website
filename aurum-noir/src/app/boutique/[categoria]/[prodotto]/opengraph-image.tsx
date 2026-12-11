import { ImageResponse } from "next/og";
import { getCatalogo, getProdotto } from "@/lib/catalog";
import { varianteIngresso } from "@/lib/catalog/card";
import { alKg, euro } from "@/lib/format";

export const alt = "Aurum Noir";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export async function generateStaticParams() {
  return (await getCatalogo()).map((p) => ({ categoria: p.categoria, prodotto: p.slug }));
}

export default async function Immagine({ params }: { params: Promise<{ prodotto: string }> }) {
  const { prodotto } = await params;
  const p = await getProdotto(prodotto);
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
        {/* latta stilizzata: niente render React qui (next/og non accetta react-dom/server) */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 480, height: 500 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 400, height: 400, borderRadius: 400, background: "linear-gradient(145deg, #E8D3A0, #C9A24B 45%, #6b5424)", boxShadow: "0 40px 80px rgba(0,0,0,0.6)" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 330, height: 330, borderRadius: 330, background: "radial-gradient(circle at 35% 30%, #2a2a2e, #0A0A0B 70%)", border: "2px solid rgba(232,211,160,0.5)" }}>
              <div style={{ fontSize: 26, letterSpacing: 6, color: "#E8D3A0", textAlign: "center", maxWidth: 260, display: "flex" }}>{(p?.categoria ?? "").replace(/-/g, " ").toUpperCase()}</div>
            </div>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
