// Icone disegnate a mano per l'app: tratti semplici, niente librerie esterne.
const TRATTI: Record<string, string> = {
  riproduci: "M7 4.5v15l12-7.5z",
  pausa: "M7 5h3.5v14H7zM13.5 5H17v14h-3.5z",
  indietro: "M15 6l-6 6 6 6",
  avanti: "M9 6l6 6-6 6",
  annulla: "M9 7L4 12l5 5M4 12h10a6 6 0 0 1 0 12h-1",
  ripeti: "M15 7l5 5-5 5M20 12H10a6 6 0 0 0 0 12h1",
  occhio: "M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12zM12 9.2a2.8 2.8 0 1 0 0 5.6 2.8 2.8 0 0 0 0-5.6z",
  occhioChiuso: "M3 4l18 16M6.2 7.7C3.6 9.5 2 12 2 12s3.6 6.5 10 6.5c1.7 0 3.2-.4 4.500-1.100M10 5.700c.6-.100 1.300-.200 2-.200C18.400 5.500 22 12 22 12s-.900 1.600-2.600 3.300",
  suono: "M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18 6.500a7.500 7.500 0 0 1 0 11",
  muto: "M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5",
  lucchetto: "M6.500 11V8a5.500 5.500 0 0 1 11 0v3M5 11h14v9.500H5z",
  aperto: "M6.500 11V8a5.500 5.500 0 0 1 10.600-2M5 11h14v9.500H5z",
  piu: "M12 5v14M5 12h14",
  chiudi: "M6 6l12 12M18 6L6 18",
  forbici: "M6.500 4a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zM6.500 15a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zM8.500 8l11.500 9.500M8.500 16L20 6.500",
  cestino: "M4.500 7h15M9.500 7V4.500h5V7M6.500 7l1 13h9l1-13",
  cartella: "M3 6.500h6.500l2 2.500H21v10.500H3z",
  testo: "M5 6.500V5h14v1.500M12 5v14.500M9 19.500h6",
  forma: "M4 4h9v9H4zM16.500 11a4.750 4.750 0 1 0 0 9.500 4.750 4.750 0 0 0 0-9.500z",
  esporta: "M12 15.500V4M7.500 8.500L12 4l4.500 4.500M5 14v6h14v-6",
  casa: "M4 11l8-7 8 7v9.500h-5.500V14h-5v6.500H4z",
  video: "M3.500 6h12v12h-12zM15.500 10.500l5-3v9l-5-3z",
  nota: "M9 18V5.500l10-2V16M9 18a2.750 2.750 0 1 1-5.500 0A2.750 2.750 0 0 1 9 18zM19 16a2.750 2.750 0 1 1-5.500 0 2.750 2.750 0 0 1 5.500 0z",
  immagine: "M3.500 5h17v14h-17zM3.500 16l5-5 4 4 3-3 5 5M15.500 9.500a1.250 1.250 0 1 0 0-2.500 1.250 1.250 0 0 0 0 2.500z",
  scena: "M3.500 17.500l8.500 3.500 8.500-3.500M3.500 17.500V8.500L12 5l8.500 3.500v9M12 5v9.500M7 12.500v4M17 12.500v4",
  copia: "M8.500 8.500h11v11h-11zM5 15.500H4.500v-11h11V5",
  ingranaggio: "M12 8.750a3.250 3.250 0 1 0 0 6.500 3.250 3.250 0 0 0 0-6.500zM12 2.500v3M12 18.500v3M2.500 12h3M18.500 12h3M5.300 5.300l2.100 2.100M16.600 16.600l2.100 2.100M5.300 18.700l2.100-2.100M16.600 7.400l2.100-2.100",
  schermo: "M3 5h18v12H3zM8.500 20.500h7M12 17v3.500",
  microfono: "M12 3.500a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0v-5a3 3 0 0 0-3-3zM6 11.500a6 6 0 0 0 12 0M12 17.500v3M8.500 20.500h7",
};

export function Icona({ nome, misura = 16, pieno = false }: { nome: keyof typeof TRATTI | string; misura?: number; pieno?: boolean }) {
  return (
    <svg width={misura} height={misura} viewBox="0 0 24 24" fill={pieno ? "currentColor" : "none"} stroke={pieno ? "none" : "currentColor"} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={TRATTI[nome] ?? ""} />
    </svg>
  );
}
