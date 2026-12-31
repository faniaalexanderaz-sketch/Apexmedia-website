import QRCode from "qrcode";
/** QR nero su bianco con il margine giusto: niente colori o loghi dentro, deve leggersi anche in una videochiamata compressa. */
export const qrSvg = (t: string) => QRCode.toString(t, { type: "svg", errorCorrectionLevel: "M", margin: 3, color: { dark: "#000000", light: "#ffffff" } });
export const qrModuli = (t: string) => {
  const m = QRCode.create(t, { errorCorrectionLevel: "M" }).modules;
  return { lato: m.size, pieno: (r: number, c: number) => !!m.get(r, c) };
};
