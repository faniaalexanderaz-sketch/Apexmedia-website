// Chi vende. Si compila da Vercel, MAI nel codice (il repo è pubblico):
// NEXT_PUBLIC_TITOLARE_NOME  es. "Mario Rossi"
// NEXT_PUBLIC_TITOLARE_DATI  es. "C.F. ..., via ..., Città"
export const TITOLARE = {
  nome: process.env.NEXT_PUBLIC_TITOLARE_NOME || "il titolare di Nolo Studio",
  dati: process.env.NEXT_PUBLIC_TITOLARE_DATI || "",
};
