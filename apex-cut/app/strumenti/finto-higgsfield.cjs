// Finto server Higgsfield per le prove: MCP su HTTP con accesso OAuth (registrazione, PKCE, gettoni che scadono e si rinnovano).
// Le risposte di saldo, preventivo, invio di un lavoro e attesa hanno la forma vista sul server vero il 27/12/2026 (una foto
// generata davvero). Per clip e voce la forma e' la stessa della foto: va confermata con la prima clip e la prima voce vere.
const http = require("node:http");
const crypto = require("node:crypto");
const zlib = require("node:zlib");

function png(w, h, rgb) {            // un PNG vero, tinta unita
  const riga = Buffer.concat([Buffer.from([0]), Buffer.alloc(w * 3, 0).map((_, i) => rgb[i % 3])]);
  const dati = zlib.deflateSync(Buffer.concat(Array.from({ length: h }, () => riga)));
  const pezzo = (tipo, d) => { const b = Buffer.concat([Buffer.from(tipo), d]); const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const c = Buffer.alloc(4); c.writeUInt32BE(zlib.crc32(b) >>> 0); return Buffer.concat([l, b, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), pezzo("IHDR", ihdr), pezzo("IDAT", dati), pezzo("IEND", Buffer.alloc(0))]);
}

function avvia(opzioni = {}) {
  const st = { crediti: opzioni.crediti ?? 13.42, registrazioni: 0, autorizzazioni: 0, gettoni: new Map(), rinnovi: 0, chiamate: [], generazioni: 0, attese: 0, codici: new Map(), rifiuta: false, lento: opzioni.attese ?? 1 };
  const STRUMENTI = ["balance", "estimate_image_cost", "estimate_video_cost", "estimate_audio_cost", "generate_image", "generate_image_batch", "generate_video", "generate_video_batch", "generate_audio", "jobs_wait", "list_voices"]
    .map((name) => ({ name, description: name, inputSchema: { type: "object", properties: {} } }));
  const lavori = new Map();
  const server = http.createServer((req, res) => {
    const base = `http://127.0.0.1:${server.address().port}`;
    const u = new URL(req.url, base);
    const json = (codice, o, h = {}) => { res.writeHead(codice, { "content-type": "application/json", ...h }); res.end(JSON.stringify(o)); };
    let corpo = "";
    req.on("data", (c) => { corpo += c; });
    req.on("end", () => {
      if (u.pathname.startsWith("/.well-known/oauth-protected-resource")) return json(200, { resource: `${base}/mcp`, authorization_servers: [base], scopes_supported: ["openid", "offline_access"] });
      if (u.pathname.startsWith("/.well-known/oauth-authorization-server") || u.pathname.startsWith("/.well-known/openid-configuration")) return json(200, {
        issuer: base, authorization_endpoint: `${base}/authorize`, token_endpoint: `${base}/token`, registration_endpoint: `${base}/register`,
        response_types_supported: ["code"], grant_types_supported: ["authorization_code", "refresh_token"], token_endpoint_auth_methods_supported: ["none"], code_challenge_methods_supported: ["S256"] });
      if (u.pathname === "/register" && req.method === "POST") { st.registrazioni++; const m = JSON.parse(corpo); st.ritorni = m.redirect_uris; return json(201, { ...m, client_id: "cliente-" + st.registrazioni }); }
      if (u.pathname === "/authorize") {
        st.autorizzazioni++;
        const ritorno = u.searchParams.get("redirect_uri");
        if (!st.ritorni.includes(ritorno) || !/^http:\/\/127\.0\.0\.1:\d+\/ritorno$/.test(ritorno)) return json(400, { error: "invalid_redirect" });
        if (st.rifiuta) { res.writeHead(302, { location: `${ritorno}?error=access_denied&state=${u.searchParams.get("state")}` }); return res.end(); }
        const codice = crypto.randomBytes(8).toString("hex"); st.codici.set(codice, u.searchParams.get("code_challenge"));
        res.writeHead(302, { location: `${ritorno}?code=${codice}&state=${u.searchParams.get("state")}` }); return res.end();
      }
      if (u.pathname === "/token" && req.method === "POST") {
        const p = new URLSearchParams(corpo);
        const nuovo = () => { const a = "accesso-" + crypto.randomBytes(12).toString("hex"), r = "rinnovo-" + crypto.randomBytes(12).toString("hex"); st.gettoni.set(a, true); st.rinnovo = r; return json(200, { access_token: a, refresh_token: r, token_type: "Bearer", expires_in: 3600 }); };
        if (p.get("grant_type") === "authorization_code") {
          const sfida = st.codici.get(p.get("code")); st.codici.delete(p.get("code"));
          const prova = crypto.createHash("sha256").update(p.get("code_verifier") ?? "").digest("base64url");
          if (!sfida || sfida !== prova) return json(400, { error: "invalid_grant" });
          return nuovo();
        }
        if (p.get("grant_type") === "refresh_token") { if (p.get("refresh_token") !== st.rinnovo) return json(400, { error: "invalid_grant" }); st.rinnovi++; return nuovo(); }
        return json(400, { error: "unsupported_grant_type" });
      }
      if (u.pathname.startsWith("/file/") && u.pathname.endsWith(".mp4")) { res.writeHead(200, { "content-type": "video/mp4" }); return res.end(opzioni.clip ?? Buffer.alloc(0)); }
      if (u.pathname.startsWith("/file/") && u.pathname.endsWith(".wav")) { res.writeHead(200, { "content-type": "audio/wav" }); return res.end(opzioni.voce ?? Buffer.alloc(44)); }
      if (u.pathname.startsWith("/file/")) { res.writeHead(200, { "content-type": "image/png" }); return res.end(png(90, 160, [0, 255, 0])); }
      if (u.pathname === "/mcp") {
        const gettone = (req.headers.authorization ?? "").replace(/^Bearer /, "");
        if (!st.gettoni.get(gettone)) return json(401, { error: "invalid_token" }, { "www-authenticate": `Bearer resource_metadata="${base}/.well-known/oauth-protected-resource"` });
        if (req.method !== "POST") { res.writeHead(405); return res.end(); }
        const m = JSON.parse(corpo);
        if (m.id === undefined) { res.writeHead(202); return res.end(); }
        const ok = (result) => json(200, { jsonrpc: "2.0", id: m.id, result });
        const inviato = (id, richiesta) => ok({ content: [{ type: "text", text: `If the finished output is needed, call jobs_wait with these exact arguments. Otherwise report the submitted job IDs.\n${JSON.stringify({ jobs: [{ index: 0, job_id: id }] })}` }, { type: "text", text: `Submitted 1 job.\n- ${id}  ${JSON.stringify(String(richiesta ?? "").slice(0, 120))}` }], isError: false });
        const testo = (o, isError = false) => ok({ content: [{ type: "text", text: typeof o === "string" ? o : JSON.stringify(o) }], isError });
        if (m.method === "initialize") return ok({ protocolVersion: m.params.protocolVersion, capabilities: { tools: {} }, serverInfo: { name: "finto-higgsfield", version: "1" } });
        if (m.method === "tools/list") return ok({ tools: STRUMENTI });
        if (m.method === "tools/call") {
          const { name, arguments: a } = m.params; st.chiamate.push({ name, a });
          if (name === "balance") return testo({ free_trial: { status: null, eligible: false }, credits: st.crediti, subscription_plan_type: "plus", parallel_upgrade_available: false, free_gens: [] });
          if (name === "estimate_image_cost") return testo({ cost: { credits: 0.5, credits_exact: 0.5 }, quote_ref: "quote:finto" });
          if (name === "list_voices") return testo("2 voice(s):\n- La mia voce (voice_id=11111111-1111-4111-8111-111111111111, voice_type=element)\n- Grady (voice_id=22222222-2222-4222-8222-222222222222, voice_type=preset)");
          if (name === "estimate_video_cost") return testo({ cost: { credits: 3, credits_exact: 3 }, quote_ref: "quote:finto" });
          if (name === "generate_video") {
            if (st.crediti < 3) return testo("Insufficient credits", true);
            st.generazioni++; st.crediti = Math.round((st.crediti - 3) * 100) / 100; const id = crypto.randomUUID(); lavori.set(id, 0); st.video = (st.video ?? new Set()).add(id);
            if (st.rifiutaVideo) { st.rifiutati = (st.rifiutati ?? new Set()).add(id); st.rifiutaVideo = false; }
            return inviato(id, a.params?.prompt);
          }
          if (name === "estimate_audio_cost") return testo({ cost: { credits: 1.05, credits_exact: 1.05 }, quote_ref: "quote:finto" });
          if (name === "generate_audio") {
            if (st.crediti < 1.05) return testo("Insufficient credits", true);
            st.generazioni++; st.crediti = Math.round((st.crediti - 1.05) * 100) / 100; const id = crypto.randomUUID(); lavori.set(id, 0); st.audio = (st.audio ?? new Set()).add(id);
            return testo({ jobs: [{ index: 0, job_id: id, status: "queued" }] });
          }
          if (name === "generate_image") {
            if (st.crediti < 0.5) return testo("Insufficient credits", true);
            st.generazioni++; st.crediti = Math.round((st.crediti - 0.5) * 100) / 100; const id = crypto.randomUUID(); lavori.set(id, 0);
            return testo({ jobs: [{ index: 0, job_id: id, status: "queued" }], wait_args: { jobs: [{ index: 0, job_id: id }] } });
          }
          if (name === "jobs_wait") {
            st.attese++; const id = a.jobs[0].job_id; const giri = lavori.get(id) + 1; lavori.set(id, giri);
            if (st.rifiutati?.has(id)) return testo({ all_terminal: true, jobs: [{ index: 0, job_id: id, status: "nsfw", error: "contenuto non ammesso" }] });
            if (opzioni.fallisce) return testo({ all_terminal: true, jobs: [{ index: 0, job_id: id, status: "nsfw", error: "contenuto non ammesso" }] });
            if (giri < st.lento) return testo({ all_terminal: false, poll_after_seconds: 1, jobs: [{ index: 0, job_id: id, status: "in_progress" }] });
            return testo({ summary: { total: 1, completed: 1, failed: 0, active: 0, errors: 0 }, all_terminal: true, jobs: [{ index: 0, job_id: id, status: "completed", type: st.audio?.has(id) ? "audio" : st.video?.has(id) ? "video" : "image", short_id: id.replace(/-/g, "").slice(0, 12), result_url: `${base}/file/${id}.${st.audio?.has(id) ? "wav" : st.video?.has(id) ? "mp4" : "png"}`, file_name: "risultato" }] });
          }
          return testo("unknown tool", true);
        }
        return json(200, { jsonrpc: "2.0", id: m.id, error: { code: -32601, message: "metodo sconosciuto" } });
      }
      res.writeHead(404); res.end();
    });
  });
  return new Promise((ok) => server.listen(0, "127.0.0.1", () => ok({ st, indirizzo: `http://127.0.0.1:${server.address().port}/mcp`, scadi: () => st.gettoni.clear(), chiudi: () => new Promise((f) => server.close(f)) })));
}
module.exports = { avvia };
