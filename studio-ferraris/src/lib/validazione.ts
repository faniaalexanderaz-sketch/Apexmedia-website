export type Campi = { nome: string; cognome: string; email: string; telefono: string; privacy: boolean };
export type Errori = Partial<Record<keyof Campi, string>>;

export function valida(c: Campi): Errori {
  const e: Errori = {};
  if (c.nome.trim().length < 2) e.nome = "Scrivi il tuo nome.";
  if (c.cognome.trim().length < 2) e.cognome = "Scrivi il tuo cognome.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c.email.trim())) e.email = "Controlla l'email: manca la @ o il dominio, per esempio nome@esempio.it.";
  const cifre = c.telefono.replace(/[\s.\-/()]/g, "").replace(/^\+39/, "");
  if (!/^\+?\d{8,13}$/.test(cifre)) e.telefono = "Scrivi un numero di telefono valido, solo cifre e spazi.";
  if (!c.privacy) e.privacy = "Per prenotare serve il consenso al trattamento dei dati.";
  return e;
}
