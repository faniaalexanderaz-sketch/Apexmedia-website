// Una sola famiglia di icone: Phosphor, peso Light.
import type { IconProps } from "@phosphor-icons/react";
import * as P from "@phosphor-icons/react/dist/ssr";

const l = (C: React.ComponentType<IconProps>) => {
  const Icona = (p: IconProps) => <C weight="light" aria-hidden {...p} />;
  return Icona;
};

export const Telefono = l(P.Phone);
export const Calendario = l(P.CalendarPlus);
export const Freccia = l(P.ArrowRight);
export const Indietro = l(P.ArrowLeft);
export const Chiudi = l(P.X);
export const Piu = l(P.Plus);
export const Menu = l(P.List);
export const Spunta = l(P.Check);
export const InfoI = l(P.Info);
export const Parla = l(P.ChatCircleText);
export const Mano = l(P.HandPalm);
export const Timer = l(P.Timer);
export const Pillola = l(P.Pill);
export const Kit = l(P.FirstAidKit);
export const Bimbo = l(P.Baby);
export const Auto = l(P.Car);
export const Autobus = l(P.Bus);
export const Treno = l(P.Train);
export const Carrozzina = l(P.Wheelchair);
export const Tessera = l(P.IdentificationCard);
export const Foglio = l(P.FileText);
export const Orologio = l(P.Clock);
export const Luogo = l(P.MapPin);
export const Posta = l(P.Envelope);
export const Scarica = l(P.DownloadSimple);
export const Attenzione = l(P.Warning);
export const Fuori = l(P.ArrowUpRight);
export const Fulmine = l(P.Lightning);
export const Persona = l(P.UserCircle);
export const Cartella = l(P.ClipboardText);
export const Sorriso = l(P.Smiley);
export const Gruppo = l(P.Users);
export const Calcolo = l(P.Calculator);
