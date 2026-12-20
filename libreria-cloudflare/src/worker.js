// Punto e Cele — libreria condivisa su Cloudflare (Worker + D1).
// Risponde come la REST di Supabase usata da app.js:
//   GET  /rest/v1/disegni  → elenco, più recente in alto (max 500)
//   POST /rest/v1/disegni  → aggiunge un disegno
// Niente modifiche né cancellazioni dall'app: si fanno dal pannello Cloudflare (D1).

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, apikey, Authorization, Prefer",
  "Access-Control-Max-Age": "86400",
};
const json = (dati, status = 200) =>
  new Response(JSON.stringify(dati), { status, headers: { ...CORS, "Content-Type": "application/json" } });

const VB = /^-?[0-9.]+ -?[0-9.]+ [0-9.]+ [0-9.]+$/;
const D_OK = /^[MmLlHhVvCcSsQqTtAaZz0-9eE.,\s+-]{1,6000}$/;

// ---------- disegni nuovi con Gemini (chiave solo qui, come secret GEMINI_KEY) ----------
const MAX_AL_GIORNO = 300; // tetto per tutta l'app, per non consumare la chiave
const PROMPT = s => `Disegna "${s}" come disegno a linea per ricamo, in stile naif.
Regole di stile:
- Solo contorni, nessun riempimento, nessun testo. Un solo colore (non indicarlo).
- Forme semplici e ingenue, come un bel disegno fatto a mano da un adulto per un ricamo: contorni chiusi con angoli arrotondati, pochi dettagli interni (1-4 linee corte: una fascetta, un riflesso, una riga).
- Se due parti si sovrappongono, quella davanti è intera e la linea di quella dietro si interrompe dove passa sotto.
- Il soggetto deve essere riconoscibile al primo sguardo.
- Intorno aggiungi 2-4 decorini piccoli e leggeri: una stellina a 5 punte (contorno), un asterisco, qualche puntino (cerchietto raggio 1.2-1.8), oppure un rametto/spiga se c'entra.
- Spazio di disegno: viewBox 0 0 100 100, tutto tra 6 e 94. Coordinate con al massimo 1 decimale.
- Massimo 40 tracciati SVG (attributo d), usa M L C Q A Z.
Rispondi SOLO con JSON valido, senza altro testo:
{"titolo":"nome breve in italiano","tratti":["M...","M..."]}`;

// Modifica: ridisegna partendo dal disegno attuale e dalla richiesta (es. «più stilizzato», «fanne un altro»)
const PROMPT_MODIFICA = (s, modifica, prec) => `Questo è un disegno a linea per ricamo di "${s}" (viewBox ${prec.vb}), come tracciati SVG:
${JSON.stringify(prec.tratti)}

Richiesta di modifica: "${modifica}"

Ridisegnalo applicando la richiesta. Se chiede un disegno diverso, nuovo o un altro, fai un disegno completamente nuovo dello stesso soggetto, senza ripartire da questo; altrimenti tieni quello che va bene e cambia solo ciò che serve.
` + PROMPT(s).slice(PROMPT(s).indexOf("Regole di stile:"));

const pulito = (x, max) => String(x || "").replace(/["\n\r`]/g, " ").trim().slice(0, max + 1);

async function disegna(req, env) {
  let corpo = {};
  try { corpo = await req.json(); } catch {}
  const soggetto = pulito(corpo.soggetto, 80), modifica = pulito(corpo.modifica, 200);
  if (!soggetto || soggetto.length > 80) return json({ errore: "Scrivi un soggetto più breve." }, 400);
  if (modifica.length > 200) return json({ errore: "Scrivi una richiesta più breve." }, 400);
  let prec = null;
  if (modifica && corpo.precedente) {
    const p = corpo.precedente, tratti = Array.isArray(p.tratti) ? p.tratti.filter(t => typeof t === "string" && D_OK.test(t)).slice(0, 120) : [];
    if (typeof p.vb === "string" && VB.test(p.vb) && tratti.length && JSON.stringify(tratti).length < 60000) prec = { vb: p.vb, tratti };
  }
  const testoPrompt = prec ? PROMPT_MODIFICA(soggetto, modifica, prec) : modifica ? PROMPT(`${soggetto} (${modifica})`) : PROMPT(soggetto);
  const giorno = new Date().toISOString().slice(0, 10);
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS uso (giorno TEXT PRIMARY KEY, n INTEGER NOT NULL)").run();
  const r = await env.DB.prepare(
    "INSERT INTO uso (giorno, n) VALUES (?, 1) ON CONFLICT(giorno) DO UPDATE SET n = n + 1 RETURNING n"
  ).bind(giorno).first();
  if (r.n > MAX_AL_GIORNO) return json({ errore: "Per oggi i disegni nuovi sono finiti. Riprova domani, o scegli un disegno pronto." }, 429);
  const modello = env.GEMINI_MODEL || "gemini-3.5-flash";
  for (let tentativo = 0; tentativo < 2; tentativo++) {
    try {
      const g = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${modello}:generateContent`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-goog-api-key": env.GEMINI_KEY },
        body: JSON.stringify({ contents: [{ parts: [{ text: testoPrompt }] }], generationConfig: { responseMimeType: "application/json" } }),
      });
      if (!g.ok) continue;
      const j = await g.json();
      const testo = (j.candidates?.[0]?.content?.parts || []).map(p => p.text || "").join("");
      const d = JSON.parse(testo.slice(testo.indexOf("{"), testo.lastIndexOf("}") + 1));
      const tratti = (Array.isArray(d.tratti) ? d.tratti : []).filter(t => typeof t === "string" && D_OK.test(t)).slice(0, 120);
      if (!tratti.length) continue;
      return json({ titolo: String(d.titolo || soggetto).slice(0, 80), vb: "0 0 100 100", tratti, fonte: "gemini" });
    } catch {}
  }
  return json({ errore: "Il disegno non è venuto. Riprova." }, 502);
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
    if (url.pathname === "/disegna" && req.method === "POST") return disegna(req, env);
    if (url.pathname !== "/rest/v1/disegni") return json({ errore: "non trovato" }, 404);

    if (req.method === "GET") {
      const { results } = await env.DB.prepare(
        "SELECT id, titolo, vb, tratti, fonte, creato FROM disegni ORDER BY creato DESC LIMIT 500"
      ).all();
      return json(results.map(r => ({ ...r, tratti: JSON.parse(r.tratti) })));
    }

    if (req.method === "POST") {
      const testo = await req.text();
      if (testo.length > 200000) return json({ errore: "troppo grande" }, 413);
      let d;
      try { d = JSON.parse(testo); } catch { return json({ errore: "json" }, 400); }
      const titolo = String(d.titolo || "").trim();
      const fonte = String(d.fonte || "");
      if (!titolo || titolo.length > 120) return json({ errore: "titolo" }, 400);
      if (typeof d.vb !== "string" || !VB.test(d.vb)) return json({ errore: "vb" }, 400);
      if (!Array.isArray(d.tratti) || !d.tratti.length || !d.tratti.every(t => typeof t === "string"))
        return json({ errore: "tratti" }, 400);
      if (fonte.length >= 40) return json({ errore: "fonte" }, 400);
      await env.DB.prepare(
        "INSERT INTO disegni (id, titolo, vb, tratti, fonte, creato) VALUES (?, ?, ?, ?, ?, ?)"
      ).bind(crypto.randomUUID(), titolo, d.vb, JSON.stringify(d.tratti), fonte, new Date().toISOString()).run();
      return new Response(null, { status: 201, headers: CORS });
    }

    return json({ errore: "metodo" }, 405);
  },
};
