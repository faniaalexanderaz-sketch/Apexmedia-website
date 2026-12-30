import { Figtree, Spline_Sans_Mono } from "next/font/google";

// Solo due famiglie: Figtree per interfaccia e titoli (800 nei titoli),
// Spline Sans Mono per importi, codici, partite IVA e scontrini.
export const figtree = Figtree({ subsets: ["latin"], variable: "--f-figtree", display: "swap" });
export const splineMono = Spline_Sans_Mono({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--f-mono", display: "swap" });
