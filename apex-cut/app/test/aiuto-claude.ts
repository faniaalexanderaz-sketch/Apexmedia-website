// Finto server di Claude per le prove: parla come l'API vera (risposte a pezzi), ma sta sul computer stesso
// e dice solo quello che la prova gli fa dire. Serve a provare l'agente senza chiave e senza spendere.
// NON e' usato dall'app: l'app installata parla solo con l'API vera.
import http from "node:http";

export type Blocco = { type: "text"; text: string } | { type: "tool_use"; name: string; input: unknown } | { type: "thinking"; thinking: string };
export interface Battuta {
  blocchi?: Blocco[];
  fine?: string;
  uso?: { input_tokens: number; output_tokens: number; cache_creation_input_tokens?: number; cache_read_input_tokens?: number };
  /** Rispondi con un errore HTTP invece che con un messaggio. */
  errore?: { stato: number; tipo: string; codice?: string };
  /** Millisecondi di attesa prima di rispondere. */
  attesa?: number;
  modello?: string;
}
export type Copione = Battuta[] | ((corpo: Richiesta, n: number) => Battuta);
export interface Richiesta { model: string; messages: { role: string; content: unknown }[]; tools?: { name: string; strict?: boolean; input_schema: unknown }[]; system?: unknown; [k: string]: unknown }

export interface FintoClaude {
  indirizzo: string;
  /** Le richieste di messaggio ricevute dall'ultimo copione in poi, con le intestazioni. */
  richieste: { corpo: Richiesta; intestazioni: http.IncomingHttpHeaders; percorso: string }[];
  modelliChiesti: string[];
  copione(c: Copione): void;
  chiudi(): Promise<void>;
}

export async function fintoClaude(chiaveGiusta: string): Promise<FintoClaude> {
  let copione: Copione = [];
  let n = 0;
  const richieste: FintoClaude["richieste"] = [];
  const modelliChiesti: string[] = [];
  const errore = (res: http.ServerResponse, stato: number, tipo: string, codice?: string): void => {
    res.writeHead(stato, { "content-type": "application/json", "request-id": `req_prova_${stato}` });
    res.end(JSON.stringify({ type: "error", error: { type: tipo, message: `errore di prova ${stato}`, ...(codice ? { details: { error_code: codice } } : {}) }, request_id: `req_prova_${stato}` }));
  };
  const server = http.createServer((req, res) => {
    const pezzi: Buffer[] = [];
    req.on("data", (p: Buffer) => pezzi.push(p));
    req.on("end", () => {
      const percorso = req.url ?? "";
      // la libreria ufficiale manda la chiave come "Authorization: Bearer"; l'API accetta anche "x-api-key"
      if (req.headers["authorization"] !== `Bearer ${chiaveGiusta}` && req.headers["x-api-key"] !== chiaveGiusta) return errore(res, 401, "authentication_error");
      const modello = /^\/v1\/models\/([^?]+)/.exec(percorso);
      if (req.method === "GET" && modello) {
        modelliChiesti.push(modello[1]!);
        res.writeHead(200, { "content-type": "application/json" });
        return res.end(JSON.stringify({ id: modello[1], type: "model", display_name: modello[1]!.replace("claude-", "Claude ").replace(/-/g, " "), created_at: "2026-10-01T00:00:00Z" }));
      }
      if (req.method !== "POST" || !percorso.startsWith("/v1/messages")) return errore(res, 404, "not_found_error");
      const corpo = JSON.parse(Buffer.concat(pezzi).toString("utf8")) as Richiesta;
      richieste.push({ corpo, intestazioni: req.headers, percorso });
      const battuta = typeof copione === "function" ? copione(corpo, n) : copione[n] ?? { blocchi: [{ type: "text", text: "Fatto." }] };
      n += 1;
      const rispondi = (): void => {
        if (battuta.errore) return errore(res, battuta.errore.stato, battuta.errore.tipo, battuta.errore.codice);
        const blocchi = battuta.blocchi ?? [];
        const fine = battuta.fine ?? (blocchi.some((b) => b.type === "tool_use") ? "tool_use" : "end_turn");
        const uso = { input_tokens: 1200, output_tokens: 300, cache_creation_input_tokens: 0, cache_read_input_tokens: 0, ...battuta.uso };
        res.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-cache" });
        const evento = (tipo: string, dati: unknown): void => { res.write(`event: ${tipo}\ndata: ${JSON.stringify({ type: tipo, ...(dati as object) })}\n\n`); };
        evento("message_start", { message: { id: `msg_prova_${n}`, type: "message", role: "assistant", model: battuta.modello ?? corpo.model, content: [], stop_reason: null, stop_sequence: null, usage: { ...uso, output_tokens: 1 } } });
        blocchi.forEach((b, i) => {
          if (b.type === "text") {
            evento("content_block_start", { index: i, content_block: { type: "text", text: "" } });
            for (let k = 0; k < b.text.length; k += 12) evento("content_block_delta", { index: i, delta: { type: "text_delta", text: b.text.slice(k, k + 12) } });
          } else if (b.type === "thinking") {
            evento("content_block_start", { index: i, content_block: { type: "thinking", thinking: "", signature: "" } });
            evento("content_block_delta", { index: i, delta: { type: "thinking_delta", thinking: b.thinking } });
            evento("content_block_delta", { index: i, delta: { type: "signature_delta", signature: "firma-di-prova" } });
          } else {
            evento("content_block_start", { index: i, content_block: { type: "tool_use", id: `toolu_prova_${n}_${i}`, name: b.name, input: {} } });
            const json = JSON.stringify(b.input);
            for (let k = 0; k < json.length; k += 40) evento("content_block_delta", { index: i, delta: { type: "input_json_delta", partial_json: json.slice(k, k + 40) } });
          }
          evento("content_block_stop", { index: i });
        });
        evento("message_delta", { delta: { stop_reason: fine, stop_sequence: null }, usage: uso });
        evento("message_stop", {});
        res.end();
      };
      if (battuta.attesa) setTimeout(rispondi, battuta.attesa); else rispondi();
    });
  });
  await new Promise<void>((ok) => server.listen(0, "127.0.0.1", ok));
  const porta = (server.address() as { port: number }).port;
  return {
    indirizzo: `http://127.0.0.1:${porta}`, richieste, modelliChiesti,
    copione: (c) => { copione = c; n = 0; richieste.length = 0; },
    chiudi: () => new Promise<void>((ok) => { server.closeAllConnections(); server.close(() => ok()); }),
  };
}
