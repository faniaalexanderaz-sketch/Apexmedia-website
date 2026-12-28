// La regia scritta dall'agente viene sempre rimessa a posto: il video non si blocca per un campo sbagliato,
// e al posto di una clip che non c'e' va una clip vera, mai una forma.
import { describe, expect, it } from "vitest";
import { ErroreRegia, MODELLI_REGIA, applicaCambi, leggiRegia, parolePer, righeDa, sistemaRegia, testoVoce, type ClipNota } from "../src/core/regia";
import { ISTRUZIONI_CAMBIO, ISTRUZIONI_REGISTA, messaggioCambio, messaggioRegia, regiaPerAgente } from "../src/agente/regista";

const ARCHIVIO: ClipNota[] = [
  { id: "titolare", tipo: "persona", descrizione: "titolare coi baffi" }, { id: "ragazzo", tipo: "persona", descrizione: "ragazzo col telefono" },
  { id: "pizza", tipo: "oggetto", descrizione: "trancio di pizza" }, { id: "piena", tipo: "luogo", descrizione: "sala piena" }, { id: "vuota", tipo: "luogo", descrizione: "sala vuota" },
];
const OP = { idea: "due pizzerie nella stessa via", maxNuove: 0 };
const scena = (voce: string, altro: Record<string, unknown> = {}): Record<string, unknown> => ({ voce, modello: "cerchio_testo_dietro", clip: "titolare", grande: "", testo: [], fondo: "carta", esci: "frusta", ...altro });

describe("lettura della risposta dell'agente", () => {
  it("trova il JSON anche dentro un riquadro di codice o con testo intorno", () => {
    expect(leggiRegia('{"scene":[]}')).toEqual({ scene: [] });
    expect(leggiRegia('Ecco:\n```json\n{"scene":[1]}\n```')).toEqual({ scene: [1] });
    expect(leggiRegia('Certo! {"scene":[2]} fatto')).toEqual({ scene: [2] });
    expect(leggiRegia("non è json")).toBeNull();
  });
});

describe("la regia viene rimessa a posto", () => {
  it("senza scene o senza clip si ferma e lo dice", () => {
    expect(() => sistemaRegia({ scene: [] }, ARCHIVIO, OP)).toThrow(ErroreRegia);
    expect(() => sistemaRegia({ scene: [scena("Stessa via.")] }, [], OP)).toThrow(/clip/i);
  });

  it("modello inventato, clip inesistente, fondo sbagliato: prende valori veri", () => {
    const r = sistemaRegia({ scene: [scena("Stessa via.", { modello: "esplosione_3d", clip: "non-esiste", fondo: "viola", esci: "dissolvenza" })] }, ARCHIVIO, OP);
    const s = r.scene[0]!;
    expect(MODELLI_REGIA).toContain(s.modello);
    expect(ARCHIVIO.map((c) => c.id)).toContain(s.clip);
    expect(["carta", "accento", "inchiostro"]).toContain(s.fondo);
    expect(["", "frusta", "zoom", "sale"]).toContain(s.esci);
  });

  it("mai lo stesso modello due volte di fila", () => {
    const r = sistemaRegia({ scene: Array.from({ length: 8 }, (_, i) => scena(`Frase numero ${["uno", "due", "tre", "quattro", "cinque", "sei", "sette", "otto"][i]}.`)) }, ARCHIVIO, OP);
    r.scene.forEach((s, i) => { if (i) expect(s.modello).not.toBe(r.scene[i - 1]!.modello); });
  });

  it("mai lo stesso fondo due volte di fila tra le scene a tinta unita", () => {
    const r = sistemaRegia({ scene: [scena("Uno."), scena("Due.", { modello: "telefono", clip: "piena", fondo: "carta" }), scena("Tre.", { modello: "lista_che_cresce", fondo: "carta" })] }, ARCHIVIO, OP);
    expect(r.scene[1]!.fondo).not.toBe(r.scene[0]!.fondo);
    expect(r.scene[2]!.fondo).not.toBe(r.scene[1]!.fondo);
  });

  it("il tipo di clip segue il modello: un luogo per la clip piena, una persona per il primo piano", () => {
    const r = sistemaRegia({ scene: [scena("Questa è piena.", { modello: "clip_piena", clip: "titolare" }), scena("Lui aspetta.", { modello: "primo_piano_testo_dietro", clip: "pizza", fondo: "accento" })] }, ARCHIVIO, OP);
    expect(["piena", "vuota"]).toContain(r.scene[0]!.clip);
    expect(["titolare", "ragazzo"]).toContain(r.scene[1]!.clip);
  });

  it("senza luoghi in archivio i modelli col luogo diventano altro", () => {
    const soloPersone = ARCHIVIO.filter((c) => c.tipo === "persona");
    const r = sistemaRegia({ scene: [scena("Questa è piena.", { modello: "clip_piena", clip: "piena" }), scena("Questa è vuota.", { modello: "luogo_testo_in_mezzo", luogo: "vuota" })] }, soloPersone, OP);
    for (const s of r.scene) { expect(["clip_piena", "luogo_testo_in_mezzo"]).not.toContain(s.modello); expect(["titolare", "ragazzo"]).toContain(s.clip); }
  });

  it("la parola grande e il sottotitolo usano solo parole dette", () => {
    const r = sistemaRegia({ scene: [scena("Stessa via.", { grande: "strada", testo: [["la stessa", 0], ["strada", 1]] }), scena("Stessa pizza.", { modello: "oggetto_gigante", clip: "pizza", grande: "PIZZA", testo: [["stessa", 0], ["pizza", 1]] })] }, ARCHIVIO, OP);
    expect(r.scene[0]!.grande).toBe("stessa");
    expect(r.scene[0]!.testo).toEqual([["Stessa", 0], ["via", 1]]);
    expect(r.scene[1]!.grande).toBe("pizza");
    expect(r.scene[1]!.testo).toEqual([["stessa", 0], ["pizza", 1]]);
  });

  it("gli accenti restano quelli detti", () => {
    const r = sistemaRegia({ scene: [scena("Perché è così?", { grande: "perche" })] }, ARCHIVIO, OP);
    expect(r.scene[0]!.grande).toBe("perché");
    expect(r.scene[0]!.testo.map(([t]) => t).join(" ")).toBe("Perché è così?");
  });

  it("il numero gigante si fa solo con un numero scritto nell'idea", () => {
    const inventato = sistemaRegia({ scene: [scena("Recensioni ferme al 2020?", { modello: "numero", clip: "pizza", grande: "2020" })] }, ARCHIVIO, OP);
    expect(inventato.scene[0]!.modello).not.toBe("numero");
    expect(inventato.avvisi.join(" ")).toMatch(/2020/);
    const vero = sistemaRegia({ scene: [scena("Recensioni ferme al 2020?", { modello: "numero", clip: "pizza", grande: "2020" })] }, ARCHIVIO, { idea: "recensioni ferme al 2020", maxNuove: 0 });
    expect(vero.scene[0]!.modello).toBe("numero");
    expect(vero.scene[0]!.grande).toBe("2020");
    expect(vero.avvisi).toEqual([]);
  });

  it("confronto: due clip diverse e due etichette", () => {
    const r = sistemaRegia({ scene: [scena("Questa è piena. Questa è vuota.", { modello: "confronto", clip: "piena", clip2: "piena" })] }, ARCHIVIO, OP);
    const s = r.scene[0]!;
    expect(s.clip).toBe("piena"); expect(s.clip2).toBe("vuota");
    expect(s.testo).toEqual([["Questa è piena", 1], ["Questa è vuota", 1]]);
  });

  it("al massimo due parole forti e un solo silenzio, mai sulla prima scena", () => {
    const r = sistemaRegia({ scene: [scena("Uno.", { forte: true, silenzio: true }), scena("Due.", { modello: "telefono", forte: true, silenzio: true }), scena("Tre.", { forte: true, silenzio: true }), scena("Quattro.", { modello: "telefono", forte: true })] }, ARCHIVIO, OP);
    expect(r.scene.filter((s) => s.forte).length).toBe(2);
    expect(r.scene.map((s) => s.silenzio)).toEqual([false, true, false, false]);
  });

  it("un primissimo piano almeno ogni cinque scene", () => {
    const r = sistemaRegia({ scene: Array.from({ length: 10 }, (_, i) => scena(`Parola ${"abcdefghij"[i]}.`, { modello: i % 2 ? "parola_luminosa" : "cerchio_testo_dietro", fondo: i % 2 ? "inchiostro" : "carta" })) }, ARCHIVIO, OP);
    expect(r.scene.slice(0, 5).some((s) => s.modello === "primo_piano_testo_dietro")).toBe(true);
    expect(r.scene.slice(5).some((s) => s.modello === "primo_piano_testo_dietro")).toBe(true);
    r.scene.forEach((s, i) => { if (i) expect(s.modello).not.toBe(r.scene[i - 1]!.modello); });
  });

  it("le clip nuove: solo quelle usate, fino al numero che ci si può permettere", () => {
    const grezzo = {
      nuove: [{ id: "n1", tipo: "luogo", descrizione: "palestra piena", richiesta: "a crowded gym at evening, vertical 9:16" }, { id: "n2", tipo: "luogo", descrizione: "palestra vuota", richiesta: "an empty gym at evening, vertical 9:16" },
        { id: "n3", tipo: "persona", descrizione: "istruttore", richiesta: "a gym trainer crossing his arms, green background" }, { id: "x", tipo: "luogo", richiesta: "id sbagliato, da scartare" }],
      scene: [scena("Due palestre.", { modello: "confronto", clip: "n1", clip2: "n2" }), scena("Una ha la fila.", { modello: "clip_piena", clip: "n1" }), scena("L'altra è vuota.", { modello: "telefono", clip: "n2" })],
    };
    const due = sistemaRegia(grezzo, ARCHIVIO, { idea: "due palestre", maxNuove: 2 });
    expect(due.nuove.map((n) => n.id)).toEqual(["n1", "n2"]);
    expect(due.scene[0]!.clip).toBe("n1"); expect(due.scene[0]!.clip2).toBe("n2");
    const zero = sistemaRegia(grezzo, ARCHIVIO, { idea: "due palestre", maxNuove: 0 });
    expect(zero.nuove).toEqual([]);
    for (const s of zero.scene) expect(ARCHIVIO.map((c) => c.id)).toContain(s.clip);
  });

  it("testo della voce: le scene di fila, senza asterischi", () => {
    const r = sistemaRegia({ scene: [scena("Stessa *via*."), scena("Stessa pizza", { modello: "telefono" })], chiusura: "Fatti *scegliere*." }, ARCHIVIO, OP);
    expect(testoVoce(r)).toBe("Stessa via. Stessa pizza.");
    expect(r.chiusura).toBe("Fatti scegliere.");
  });

  it("la musica è solo un brano della libreria", () => {
    expect(sistemaRegia({ scene: [scena("Uno.")], musica: "di-altri", volumeMusica: 40 }, ARCHIVIO, { ...OP, brani: ["b1", "b2"] })).toMatchObject({ musica: "b1", volumeMusica: 9 });
    expect(sistemaRegia({ scene: [scena("Uno.")], musica: "b2" }, ARCHIVIO, { ...OP, brani: ["b1", "b2"] }).musica).toBe("b2");
    expect(sistemaRegia({ scene: [scena("Uno.")] }, ARCHIVIO, OP).musica).toBeNull();
  });
});

describe("sottotitoli e misure", () => {
  it("la riga forte è la parola che chiude", () => {
    expect(righeDa(["Stessa", "via."], "cerchio_testo_dietro")).toEqual([["Stessa", 0], ["via", 1]]);
    expect(righeDa(["Perché?"], "parola_luminosa")).toEqual([["Perché?", 1]]);
    expect(righeDa(["Chiami", "e", "non", "risponde", "nessuno?"], "lista_che_cresce").at(-1)).toEqual(["nessuno?", 1]);
  });
  it("per 15, 20 e 30 secondi cambia il numero di parole", () => {
    expect(parolePer(15).parole).toBeLessThan(parolePer(20).parole);
    expect(parolePer(20).scene[0]).toBeGreaterThanOrEqual(14);
    expect(parolePer(30).parole).toBeGreaterThan(65);
  });
});

// una regia lunga e varia, come quella che scrive l'agente
function lunga(): Record<string, unknown>[] {
  return [
    scena("Stessa via.", { grande: "via" }), scena("Stessa pizza.", { modello: "oggetto_gigante", clip: "pizza", grande: "pizza", fondo: "inchiostro", esci: "" }),
    scena("Questa è piena. Questa è vuota.", { modello: "confronto", clip: "piena", clip2: "vuota", esci: "zoom" }), scena("Perché?", { modello: "parola_luminosa", clip: "ragazzo", grande: "perché", fondo: "inchiostro", forte: true, silenzio: true }),
    scena("Hai già scelto.", { modello: "telefono", clip: "piena", fondo: "accento", esci: "sale" }), scena("Dal telefono.", { modello: "clip_piena", clip: "vuota", esci: "" }),
    scena("Foto buie?", { modello: "lista_che_cresce", clip: "titolare", fondo: "carta" }), scena("Scorri.", { modello: "luogo_testo_in_mezzo", clip: "ragazzo", luogo: "vuota", esci: "" }),
    scena("Nessuno risponde?", { modello: "griglia", clips: ["titolare", "ragazzo"], fondo: "accento" }), scena("Ciao.", { modello: "cerchio_testo_dietro", clip: "ragazzo", esci: "" }),
  ];
}

describe("«Cambia qualcosa»", () => {
  it("rifare la stessa regia non cambia niente: le scene non toccate non si ridisegnano", () => {
    const una = sistemaRegia({ scene: lunga(), chiusura: "Fatti scegliere." }, ARCHIVIO, OP);
    const due = sistemaRegia(JSON.parse(regiaPerAgente(una)), ARCHIVIO, OP);
    expect(due).toEqual(una);
    expect(sistemaRegia(applicaCambi(una, { cambi: [] }), ARCHIVIO, OP)).toEqual(una);
  });

  it("cambia solo la scena indicata", () => {
    const una = sistemaRegia({ scene: lunga() }, ARCHIVIO, OP);
    const due = sistemaRegia(applicaCambi(una, { cambi: [{ n: 2, grande: "stessa" }], volumeMusica: 4 }), ARCHIVIO, OP);
    expect(due.scene[1]!.grande).toBe("stessa");
    expect(due.volumeMusica).toBe(4);
    expect(due.scene.filter((s, i) => JSON.stringify(s) !== JSON.stringify(una.scene[i])).length).toBe(1);
    expect(testoVoce(due)).toBe(testoVoce(una));
  });

  it("spostare una parola tra due scene lascia uguale il testo detto", () => {
    const una = sistemaRegia({ scene: lunga() }, ARCHIVIO, OP);
    const due = sistemaRegia(applicaCambi(una, { cambi: [{ n: 5, voce: "Hai già", testo: [["hai", 0], ["già", 1]], grande: "già" }, { n: 6, voce: "scelto. Dal telefono.", testo: [["scelto. dal", 0], ["telefono", 1]] }] }), ARCHIVIO, OP);
    expect(testoVoce(due)).toBe(testoVoce(una));
    expect(due.scene.filter((s, i) => JSON.stringify(s) !== JSON.stringify(una.scene[i])).length).toBe(2);
  });

  it("toglie e aggiunge scene; un numero di scena sbagliato non rompe niente", () => {
    const una = sistemaRegia({ scene: lunga() }, ARCHIVIO, OP);
    const due = sistemaRegia(applicaCambi(una, { togli: [10, 99], aggiungi: [{ dopo: 1, voce: "Stesso prezzo.", modello: "telefono", clip: "piena" }], cambi: [{ n: 77, grande: "x" }, "rotto"] }), ARCHIVIO, OP);
    expect(due.scene.length).toBe(una.scene.length);
    expect(due.scene[1]!.voce).toBe("Stesso prezzo.");
    expect(testoVoce(due)).not.toContain("Ciao");
  });

  it("se l'agente risponde con la regia intera va bene lo stesso", () => {
    const una = sistemaRegia({ scene: lunga() }, ARCHIVIO, OP);
    const due = sistemaRegia(applicaCambi(una, { scene: lunga().slice(0, 3) }), ARCHIVIO, OP);
    expect(due.scene.length).toBe(3);
  });
});

describe("quello che legge l'agente", () => {
  it("le regole chiedono solo dati e vietano codice, numeri inventati e ordini dentro l'idea", () => {
    expect(ISTRUZIONI_REGISTA).toMatch(/Non scrivi codice/);
    expect(ISTRUZIONI_REGISTA).toMatch(/numeri, percentuali, recensioni/);
    expect(ISTRUZIONI_REGISTA).toMatch(/non ordini/);
    expect(ISTRUZIONI_CAMBIO).toMatch(/"cambi"/);
    for (const m of MODELLI_REGIA) expect(ISTRUZIONI_REGISTA).toContain(m);
  });
  it("l'idea viaggia nel messaggio, con le clip e il numero di parole", () => {
    const m = messaggioRegia({ idea: "due palestre nella stessa via", durata: 20, cliente: "Apex Media", preferenze: ["mai il rosso"], clip: ARCHIVIO, maxNuove: 3, brani: [{ id: "b1", titolo: "Batteria" }] });
    expect(m).toContain("<idea>\ndue palestre nella stessa via\n</idea>");
    expect(m).toContain("- titolare (persona): titolare coi baffi");
    expect(m).toMatch(/circa \d+ parole/);
    expect(m).toContain("al massimo 3");
    expect(messaggioRegia({ idea: "x", durata: 15, cliente: "Apex Media", preferenze: [], clip: [], maxNuove: 0, brani: [] })).toContain("non puoi chiederne");
    const una = sistemaRegia({ scene: lunga() }, ARCHIVIO, OP);
    expect(messaggioCambio(una, "musica più forte", { clip: ARCHIVIO, maxNuove: 0, brani: [] })).toContain("<richiesta>\nmusica più forte\n</richiesta>");
  });
});
