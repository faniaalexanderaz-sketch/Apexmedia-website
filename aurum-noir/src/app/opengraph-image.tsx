import { ImageResponse } from "next/og";

export const alt = "Aurum Noir · L'oro nero. E tutto ciò che merita di stargli accanto.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Immagine() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", background: "radial-gradient(circle at 50% 40%, #2a2010, #0A0A0B 70%)", color: "#F3EBDD" }}>
        <div style={{ width: 22, height: 22, borderRadius: 999, background: "#E8D3A0", marginBottom: 36 }} />
        <div style={{ fontSize: 28, letterSpacing: 16, color: "#C9A24B" }}>AURUM NOIR</div>
        <div style={{ fontSize: 64, marginTop: 30, fontWeight: 300, textAlign: "center", maxWidth: 980 }}>L&apos;oro nero. E tutto ciò che merita di stargli accanto.</div>
        <div style={{ fontSize: 24, marginTop: 30, color: "#B3A993" }}>Caviale · Ibérico de Bellota · Eccellenze rare</div>
      </div>
    ),
    size,
  );
}
