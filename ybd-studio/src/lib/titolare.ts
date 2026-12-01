// Chi vende. Si compila da Vercel, non nel codice (il repo è pubblico):
// NEXT_PUBLIC_TITOLARE_NOME  es. "Mario Rossi" o "Apex Media di Mario Rossi"
// NEXT_PUBLIC_TITOLARE_DATI  es. "P. IVA 01234567890, via ..., Città"
export const TITOLARE = {
  nome: process.env.NEXT_PUBLIC_TITOLARE_NOME || "il titolare di YBD Studio",
  dati: process.env.NEXT_PUBLIC_TITOLARE_DATI || "",
};
