import { Spline_Sans, Spline_Sans_Mono } from "next/font/google";

// Solo due famiglie, per scelta: Spline Sans per l'interfaccia e i titoli,
// Spline Sans Mono per scontrini, importi, codici e partite IVA.
export const spline = Spline_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--f-spline", display: "swap" });
export const splineMono = Spline_Sans_Mono({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--f-mono", display: "swap" });
