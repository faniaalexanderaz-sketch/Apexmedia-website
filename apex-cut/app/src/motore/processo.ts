// Il motore gira in un processo separato dalla finestra: se si blocca, l'app lo riavvia senza perdere il progetto.
import { Motore, type OpzioniMotore } from "./motore";

interface Porta { postMessage(m: unknown): void; on(nome: "message", f: (e: { data: unknown }) => void): void }
const porta = (process as unknown as { parentPort: Porta }).parentPort;

const conf = JSON.parse(process.env["APEX_CUT_MOTORE"] ?? "{}") as Omit<OpzioniMotore, "invia">;
delete process.env["APEX_CUT_MOTORE"];

const provaHiggsfield = (conf as { higgsfieldProva?: string | null }).higgsfieldProva ?? null;
const motore = new Motore({
  ...conf, invia: (evento) => porta.postMessage({ evento }),
  // il browser lo apre il processo principale, che controlla l'indirizzo; i segreti li cifra lui col Portachiavi
  higgsfield: { apri: (indirizzo) => porta.postMessage({ apri: indirizzo }), salva: (segreti) => porta.postMessage({ segreti }), indirizzoProva: provaHiggsfield },
});

porta.on("message", (e) => {
  const m = e.data as { id?: unknown; richiesta?: unknown; domanda?: unknown; chiave?: unknown; higgsfield?: { segreti?: unknown; protetto?: unknown } };
  // la chiave arriva solo dal processo principale, su un messaggio a parte: non passa mai dalla finestra ne' dai log
  if (m && "chiave" in m) return void motore.agente.impostaChiave(typeof m.chiave === "string" ? m.chiave : null);
  // anche i gettoni di Higgsfield arrivano solo da li', gia' decifrati, e restano in memoria
  if (m && "higgsfield" in m) return void motore.higgsfield.ricevi(typeof m.higgsfield?.segreti === "string" ? m.higgsfield.segreti : null, m.higgsfield?.protetto === true);
  if (typeof m?.id !== "number") return;
  if (m.domanda === "errori") return void porta.postMessage({ id: m.id, risposta: { ok: true, dati: motore.registroErrori.slice(-50) } });
  void motore.gestisci(m.richiesta).then((risposta) => porta.postMessage({ id: m.id, risposta }));
});

process.on("uncaughtException", (err) => { motore.registroErrori.push(`motore: ${err.name}`); });
process.on("unhandledRejection", () => { motore.registroErrori.push("motore: promessa non gestita"); });

void motore.avvia().then(() => porta.postMessage({ pronto: true }));
