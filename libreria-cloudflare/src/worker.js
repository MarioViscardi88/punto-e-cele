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

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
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
