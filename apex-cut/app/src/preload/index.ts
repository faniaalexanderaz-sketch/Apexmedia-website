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
  scegliFile: (): Promise<unknown> => ipcRenderer.invoke("apex:scegli-file"),
  percorsoDi: (file: File): string => webUtils.getPathForFile(file),
  mostraNelFinder: (percorso: string): Promise<unknown> => ipcRenderer.invoke("apex:mostra", percorso),
  copiaErrori: (): Promise<unknown> => ipcRenderer.invoke("apex:copia-errori"),
};

contextBridge.exposeInMainWorld("apex", apex);
export type PonteApex = typeof apex;
