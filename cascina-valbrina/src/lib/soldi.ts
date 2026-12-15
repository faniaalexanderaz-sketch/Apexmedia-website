/** Importi in centesimi interi → "24,00 €" */
export function euro(centesimi: number, decimali = true): string {
  const segno = centesimi < 0 ? "−" : "";
  const v = Math.abs(centesimi);
  const interi = Math.floor(v / 100).toLocaleString("it-IT");
  const cent = String(v % 100).padStart(2, "0");
  return decimali || v % 100 ? `${segno}${interi},${cent} €` : `${segno}${interi} €`;
}
