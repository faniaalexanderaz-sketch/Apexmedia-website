import "server-only";
export function segreto(): string {
  const s = process.env.SEGRETO;
  if (s && s.length >= 32) return s;
  if (process.env.VERCEL) throw new Error("Manca SEGRETO");
  return "solo-per-le-prove-in-locale-0000000000";
}
