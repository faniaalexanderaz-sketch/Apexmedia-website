import "server-only";

/* Lettura della foto con Gemini di Google (piano gratuito di AI Studio), usata quando
   manca ANTHROPIC_API_KEY. Il modello "flash" si sceglie da solo; se il limite gratuito
   di uno è finito si prova il successivo. Si può forzare con GEMINI_MODEL. */

const BASE = "https://generativelanguage.googleapis.com/v1beta";

export class GeminiError extends Error {
  constructor(public key: "photo.noKey" | "photo.busy" | "photo.aiError" | "photo.unreadable") {
    super(key);
  }
}

type Modello = { name: string; supportedGenerationMethods?: string[] };
let cache: { at: number; list: string[] } | null = null;

async function models(key: string): Promise<string[]> {
  if (process.env.GEMINI_MODEL) return [process.env.GEMINI_MODEL];
  if (cache && Date.now() - cache.at < 6 * 3600_000) return cache.list;
  const r = await fetch(`${BASE}/models?pageSize=200`, { headers: { "x-goog-api-key": key } });
  if (r.status === 400 || r.status === 401 || r.status === 403) throw new GeminiError("photo.noKey");
  if (!r.ok) throw new GeminiError("photo.aiError");
  const j = (await r.json()) as { models?: Modello[] };
  const names = new Set((j.models ?? []).filter((m) => m.supportedGenerationMethods?.includes("generateContent")).map((m) => m.name.replace(/^models\//, "")));
  const ver = (n: string) => Number(n.match(/^gemini-([\d.]+)-/)?.[1] ?? 0);
  const top = (re: RegExp) => [...names].filter((n) => re.test(n)).sort((a, b) => ver(b) - ver(a))[0];
  const list = [
    names.has("gemini-flash-latest") ? "gemini-flash-latest" : null,
    top(/^gemini-[\d.]+-flash$/),
    names.has("gemini-flash-lite-latest") ? "gemini-flash-lite-latest" : null,
    top(/^gemini-[\d.]+-flash-lite$/),
  ].filter((x, i, t): x is string => Boolean(x) && t.indexOf(x) === i);
  if (!list.length) list.push("gemini-flash-latest");
  cache = { at: Date.now(), list };
  return list;
}

type Resp = { candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] } }[]; promptFeedback?: { blockReason?: string } };

/** Manda la foto e la richiesta a Gemini, restituisce il JSON letto (non ancora validato). */
export async function readWithGemini(prompt: string, mime: string, base64: string, schema: object): Promise<unknown> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new GeminiError("photo.noKey");
  for (const m of (await models(key)).slice(0, 3)) {
    const r = await fetch(`${BASE}/models/${m}:generateContent`, {
      method: "POST",
      signal: AbortSignal.timeout(90_000),
      headers: { "content-type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ inline_data: { mime_type: mime, data: base64 } }, { text: prompt }] }],
        generationConfig: { responseMimeType: "application/json", responseSchema: schema, maxOutputTokens: 16384, temperature: 0 },
      }),
    }).catch(() => null);
    if (!r || r.status === 429 || r.status === 404 || r.status === 503 || r.status === 500) continue;
    if (r.status === 400 || r.status === 401 || r.status === 403) {
      const t = await r.text().catch(() => "");
      if (/api key/i.test(t)) throw new GeminiError("photo.noKey");
      console.error("[foto quaderno] gemini", r.status, t.slice(0, 300));
      throw new GeminiError("photo.aiError");
    }
    if (!r.ok) continue;
    const j = (await r.json()) as Resp;
    if (j.promptFeedback?.blockReason) throw new GeminiError("photo.unreadable");
    const text = (j.candidates?.[0]?.content?.parts ?? []).filter((p) => !p.thought).map((p) => p.text ?? "").join("").trim();
    try {
      return JSON.parse(text);
    } catch {
      throw new GeminiError("photo.unreadable");
    }
  }
  throw new GeminiError("photo.busy");
}
