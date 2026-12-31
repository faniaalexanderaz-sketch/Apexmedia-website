"use client";

import dynamic from "next/dynamic";

// "Trova il tuo colore" è sotto la piega: lo script si carica a parte, ma l'HTML arriva già dal
// server, così senza JavaScript (o mentre carica) la sezione non resta vuota.
export const TrovaColorePigro = dynamic(() => import("./TrovaColore").then((m) => m.TrovaColore));
