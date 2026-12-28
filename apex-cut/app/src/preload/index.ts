// Unico ponte tra la finestra e il resto: poche funzioni fisse, niente accesso diretto a file o sistema.
import { contextBridge, ipcRenderer, webUtils } from "electron";

type Ascolto = (dato: unknown) => void;

const apex = {
  piattaforma: process.platform,
  chiedi: (richiesta: unknown): Promise<unknown> => ipcRenderer.invoke("apex:motore", richiesta),
  suEvento: (f: Ascolto): (() => void) => {
    const g = (_e: unknown, dato: unknown) => f(dato);
    ipcRenderer.on("apex:evento", g);
    return () => ipcRenderer.removeListener("apex:evento", g);
  },
  suMenu: (f: (voce: string) => void): (() => void) => {
    const g = (_e: unknown, voce: unknown) => { if (typeof voce === "string") f(voce); };
    ipcRenderer.on("apex:menu", g);
    return () => ipcRenderer.removeListener("apex:menu", g);
  },
  /** La chiave si puo' solo consegnare, togliere o chiedere se c'e'. Non esiste un modo per rileggerla. */
  chiave: {
    salva: (chiave: string): Promise<unknown> => ipcRenderer.invoke("apex:chiave", { azione: "salva", chiave }),
    rimuovi: (): Promise<unknown> => ipcRenderer.invoke("apex:chiave", { azione: "rimuovi" }),
    stato: (): Promise<unknown> => ipcRenderer.invoke("apex:chiave", { azione: "stato" }),
  },
  /** Password all'apertura: si puo' creare, provare o azzerare. Non esiste un modo per leggerla. */
  accesso: {
    stato: (): Promise<unknown> => ipcRenderer.invoke("apex:accesso", { azione: "stato" }),
    crea: (password: string): Promise<unknown> => ipcRenderer.invoke("apex:accesso", { azione: "crea", password }),
    sblocca: (password: string): Promise<unknown> => ipcRenderer.invoke("apex:accesso", { azione: "sblocca", password }),
    azzera: (): Promise<unknown> => ipcRenderer.invoke("apex:accesso", { azione: "azzera" }),
  },
  /** Apre la finestra di scelta dei file: per la libreria del progetto oppure ("musica") per la libreria musicale. */
  scegliFile: (uso?: "musica" | "logo", cliente?: string): Promise<unknown> => ipcRenderer.invoke("apex:scegli-file", uso === "musica" || uso === "logo" ? uso : "media", uso === "logo" ? String(cliente ?? "") : undefined),
  /** File per il reel: la finestra dice solo che cosa vuole scegliere, i percorsi non li vede. */
  scegliPerReel: (cosa: "voce" | "musica" | "logo" | "persone" | "ambienti"): Promise<unknown> => ipcRenderer.invoke("apex:scegli-file", ["voce", "musica", "logo", "persone", "ambienti"].includes(cosa) ? `reel-${cosa}` : "media"),
  /** Le clip per i reel: si scelgono dalla finestra del Mac, la pagina non vede i percorsi. */
  scegliClip: (): Promise<unknown> => ipcRenderer.invoke("apex:scegli-file", "clip"),
  percorsoDi: (file: File): string => webUtils.getPathForFile(file),
  mostraNelFinder: (percorso: string): Promise<unknown> => ipcRenderer.invoke("apex:mostra", percorso),
  copiaErrori: (): Promise<unknown> => ipcRenderer.invoke("apex:copia-errori"),
};

contextBridge.exposeInMainWorld("apex", apex);
export type PonteApex = typeof apex;
