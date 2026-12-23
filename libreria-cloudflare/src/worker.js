// Punto e Cele — libreria condivisa su Cloudflare (Worker + D1).
// Risponde come la REST di Supabase usata da app.js:
//   GET  /rest/v1/disegni  → elenco, più recente in alto (max 500)
//   POST /rest/v1/disegni  → aggiunge un disegno
//   POST /disegna          → disegno nuovo da un soggetto (Gemini, tracciati SVG)
//   POST /da-foto          → disegno da una foto (Gemini Flash Image, immagine)
//   GET  /immagine/<id>    → l'immagine di un disegno fatto da foto
//   POST /punto-croce      → immagine a colori piatti per uno schema a punto croce (da parola, foto o disegno)
//   POST /colora           → versione a colori di un disegno del ricamo (fatta una volta, poi riusata)
//   POST /contorni         → lo stesso disegno con l'outline a colori, una tinta per parte (fatto una volta, poi riusato)
//   GET/POST /rest/v1/schemi → galleria condivisa degli schemi a punto croce accettati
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
// Ogni disegno va cucito davvero: linee poche e larghe. Le regole cambiano con la tecnica.
const TECNICA = {
  indietro: `Si ricama a PUNTO INDIETRO: ogni linea diventa una fila di piccoli punti dritti lunghi circa 3 unità. Quindi:
- Pochi tracciati e lunghi, che la mano segue senza staccarsi: in tutto 8-16, decorini compresi. Se un dettaglio non serve a riconoscere il soggetto, toglilo.
- Curve larghe e morbide; niente zigzag, riccioli, tratteggi, frange, trame, peli o piume.
- Nessun dettaglio più piccolo di 5 unità (tranne gli occhi: un cerchietto di raggio 1.5) e almeno 4 unità tra due linee vicine: mai linee doppie o quasi parallele attaccate.`,
  margherita: `Si ricama a PUNTO MARGHERITA (anellini di filo a goccia, staccati) e catenella (anellini in fila lungo una linea). Quindi:
- Costruisci il soggetto il più possibile con gocce: ogni petalo, foglia, piuma, ala, spiga, goccia o raggio è UN tracciato chiuso a forma di goccia, a punta dove nasce e tondo in fondo, lungo 7-14 unità e largo circa la metà, per esempio "M50 50 C46 45 46 38 50 37 C54 38 54 45 50 50 Z".
- I fiori si vedono sempre di fronte, tondi e regolari: 5-8 gocce uguali a raggiera, a distanza uguale una dall'altra, con la punta appoggiata al cerchietto del centro (raggio 2-3). Le gocce non si toccano e non si accavallano mai, né tra loro né con altre linee.
- Gambi e contorni sono linee singole, lunghe e morbide, da fare a catenella: poche, senza angoli stretti, ad almeno 6 unità una dall'altra.
- Se il soggetto non è un fiore, prima viene il suo contorno semplice, con proporzioni giuste e riconoscibile al primo sguardo; poi 3-8 gocce ne fanno le parti adatte (orecchie, ali, piume, foglie, raggi) o lo decorano dentro le zone vuote.
- In tutto 10-30 tracciati. Niente zigzag, tratteggi, trame o dettagli minuscoli.`,
};
const tecnicaDi = x => x === "margherita" ? "margherita" : "indietro";
const PROMPT = (s, tec = "indietro") => `Disegna "${s}" come disegno a linea per ricamo, in stile naif.
Regole di stile:
- Solo contorni, nessun riempimento, nessun testo. Un solo colore (non indicarlo).
- Forme semplici e ingenue, come un bel disegno fatto a mano da un adulto per un ricamo: contorni chiusi con angoli arrotondati, al massimo 1-3 linee interne, solo se servono a riconoscerlo.
${TECNICA[tec]}
- Se due parti si sovrappongono, quella davanti è intera e la linea di quella dietro si interrompe dove passa sotto.
- Il soggetto deve essere riconoscibile al primo sguardo.
- Intorno, se c'è posto, 1-2 decorini semplici: ${tec === "margherita" ? "un fiorellino di 5 gocce o due foglioline a goccia" : "una stellina a 5 punte (contorno, raggio almeno 5) o qualche puntino (cerchietto raggio 1.5)"}.
- Spazio di disegno: viewBox 0 0 100 100, tutto tra 6 e 94. Coordinate con al massimo 1 decimale.
- Tracciati SVG (attributo d), usa M L C Q A Z; un tracciato per ogni linea.
Rispondi SOLO con JSON valido, senza altro testo:
{"titolo":"nome breve in italiano","tratti":["M...","M..."]}`;

// Modifica: ridisegna partendo dal disegno attuale e dalla richiesta (es. «più stilizzato», «fanne un altro»)
const PROMPT_MODIFICA = (s, modifica, prec, tec) => `Questo è un disegno a linea per ricamo di "${s}" (viewBox ${prec.vb}), come tracciati SVG:
${JSON.stringify(prec.tratti)}

Richiesta di modifica: "${modifica}"

Ridisegnalo applicando la richiesta. Se chiede un disegno diverso, nuovo o un altro, fai un disegno completamente nuovo dello stesso soggetto, senza ripartire da questo; altrimenti tieni quello che va bene e cambia solo ciò che serve.
` + PROMPT(s, tec).slice(PROMPT(s, tec).indexOf("Regole di stile:"));

// ogni disegno nuovo (da parola o da foto) entra subito nella galleria condivisa
async function inGalleria(env, d) {
  const id = crypto.randomUUID();
  await env.DB.prepare("INSERT INTO disegni (id, titolo, vb, tratti, fonte, creato, img_id) VALUES (?, ?, ?, ?, ?, ?, ?)")
    .bind(id, d.titolo, d.vb, JSON.stringify(d.tratti), d.fonte, new Date().toISOString(), d.img_id || null).run();
  return id;
}

const pulito = (x, max) => String(x || "").replace(/["\n\r`]/g, " ").trim().slice(0, max + 1);

async function disegna(req, env) {
  let corpo = {};
  try { corpo = await req.json(); } catch {}
  const soggetto = pulito(corpo.soggetto, 80), modifica = pulito(corpo.modifica, 200), tec = tecnicaDi(corpo.tecnica);
  if (!soggetto || soggetto.length > 80) return json({ errore: "Scrivi un soggetto più breve." }, 400);
  if (modifica.length > 200) return json({ errore: "Scrivi una richiesta più breve." }, 400);
  let prec = null;
  if (modifica && corpo.precedente) {
    const p = corpo.precedente, tratti = Array.isArray(p.tratti) ? p.tratti.filter(t => typeof t === "string" && D_OK.test(t)).slice(0, 120) : [];
    if (typeof p.vb === "string" && VB.test(p.vb) && tratti.length && JSON.stringify(tratti).length < 60000) prec = { vb: p.vb, tratti };
  }
  const testoPrompt = prec ? PROMPT_MODIFICA(soggetto, modifica, prec, tec) : modifica ? PROMPT(`${soggetto} (${modifica})`, tec) : PROMPT(soggetto, tec);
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
      if (g.status === 402) return json({ errore: "Il disegnatore è fermo: è finito il credito di Gemini. Va ricaricato su Google AI Studio." }, 503);
      if (!g.ok) continue;
      const j = await g.json();
      const testo = (j.candidates?.[0]?.content?.parts || []).map(p => p.text || "").join("");
      const d = JSON.parse(testo.slice(testo.indexOf("{"), testo.lastIndexOf("}") + 1));
      const tratti = (Array.isArray(d.tratti) ? d.tratti : []).filter(t => typeof t === "string" && D_OK.test(t)).slice(0, 120);
      if (!tratti.length) continue;
      const nuovo = { titolo: String(d.titolo || soggetto).slice(0, 80), vb: "0 0 100 100", tratti, fonte: "gemini" };
      return json(nuovo);   // in galleria va solo se l'utente lo accetta (POST /rest/v1/disegni)
    } catch {}
  }
  return json({ errore: "Il disegno non è venuto. Riprova." }, 502);
}

// ---------- disegni da foto con Gemini Flash Image ----------
const MAX_FOTO_AL_GIORNO = 50; // le immagini costano: tetto più basso
const MODELLO_FOTO = "gemini-3.1-flash-image";
const STILE_FOTO = tec => `Linee nere continue e pulite, tutte dello stesso spessore medio, su sfondo bianco pieno. Solo contorni: nessun riempimento, nessuna ombra, nessun grigio, nessun testo nell'immagine, nessuna cornice o riquadro attorno.
È lo schema da ricopiare, non il ricamo finito: linee lisce e vuote dentro; NON disegnare filo, punti, cuciture, tessuto o trama.
Rispetta la posa, le proporzioni e l'espressione; dei segni particolari tieni solo i 2-3 che lo rendono riconoscibile. Ignora lo sfondo.
${tec === "margherita" ? `Va ricamato a punto margherita e catenella: usa dove si può gocce chiuse, grandi e ben staccate, al massimo 15 (petali, foglie, piume, decorazioni), a punta dove nascono e tonde in fondo; il resto sono poche linee singole, lunghe e morbide.` : `Va ricamato a punto indietro: poche linee singole, lunghe e morbide, ben distanziate tra loro.`} Niente peli, tratteggi, trame, linee doppie o dettagli minuscoli: se un dettaglio non serve a riconoscere il soggetto, toglilo.
Forme semplici e ingenue, come un bel disegno fatto a mano da un adulto per un ricamo. Intorno al massimo 1-2 decorini semplici. Formato quadrato, soggetto centrato con margine intorno.`;
const TITOLO_FOTO = `Prima dell'immagine scrivi solo un titolo brevissimo in italiano per il disegno (massimo 4 parole, senza virgolette).`;

const daBase64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const aBase64 = u8 => { let s = ""; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode(...u8.subarray(i, i + 0x8000)); return btoa(s); };

async function conta(env, chiave, max) {
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS uso (giorno TEXT PRIMARY KEY, n INTEGER NOT NULL)").run();
  const r = await env.DB.prepare(
    "INSERT INTO uso (giorno, n) VALUES (?, 1) ON CONFLICT(giorno) DO UPDATE SET n = n + 1 RETURNING n"
  ).bind(chiave).first();
  return r.n <= max;
}

async function daFoto(req, env) {
  const testo = await req.text();
  if (testo.length > 3000000) return json({ errore: "La foto è troppo grande." }, 413);
  let c = {};
  try { c = JSON.parse(testo); } catch {}
  const foto = String(c.foto || "");
  if (!/^[A-Za-z0-9+/=]{100,}$/.test(foto)) return json({ errore: "Manca la foto." }, 400);
  const modifica = pulito(c.modifica, 200), tec = tecnicaDi(c.tecnica);
  if (modifica.length > 200) return json({ errore: "Scrivi una richiesta più breve." }, 400);
  let prec = null;
  if (modifica && typeof c.precedente === "string" && /^[a-f0-9-]{36}$/.test(c.precedente)) {
    const r = await env.DB.prepare("SELECT dati FROM immagini WHERE id = ?").bind(c.precedente).first();
    if (r) prec = aBase64(new Uint8Array(r.dati));
  }
  const giorno = new Date().toISOString().slice(0, 10);
  if (!(await conta(env, "foto:" + giorno, MAX_FOTO_AL_GIORNO)))
    return json({ errore: "Per oggi i disegni da foto sono finiti. Riprova domani." }, 429);

  const parti = [{ inline_data: { mime_type: "image/jpeg", data: foto } }];
  if (prec) {
    parti.push({ inline_data: { mime_type: "image/png", data: prec } });
    parti.push({ text: `La prima immagine è la foto originale, la seconda è il disegno a linea per ricamo fatto da quella foto.
Richiesta di modifica: "${modifica}".
Rifai il disegno applicando la richiesta. Se chiede un disegno diverso, nuovo o un altro, rifallo da capo dalla foto; altrimenti tieni quello che va bene e cambia solo ciò che serve.
${STILE_FOTO(tec)}
${TITOLO_FOTO}` });
  } else {
    parti.push({ text: `Ridisegna il soggetto principale di questa foto come disegno a linea per ricamo, in stile naif.${modifica ? `\nIn più: ${modifica}.` : ""}
${STILE_FOTO(tec)}
${TITOLO_FOTO}` });
  }
  for (let tentativo = 0; tentativo < 2; tentativo++) {
    try {
      const g = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${env.GEMINI_MODEL_FOTO || MODELLO_FOTO}:generateContent`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-goog-api-key": env.GEMINI_KEY },
        body: JSON.stringify({ contents: [{ parts: parti }], generationConfig: { responseModalities: ["TEXT", "IMAGE"], imageConfig: { aspectRatio: "1:1" } } }),
      });
      if (g.status === 402) return json({ errore: "Il disegnatore è fermo: è finito il credito di Gemini. Va ricaricato su Google AI Studio." }, 503);
      if (!g.ok) continue;
      const j = await g.json();
      const ps = (j.candidates?.[0]?.content?.parts || []).filter(p => !p.thought);
      const img = ps.find(p => p.inlineData || p.inline_data);
      if (!img) continue;
      const dati = img.inlineData || img.inline_data;
      const titolo = ps.map(p => p.text || "").join(" ").replace(/[*"«»\n]/g, " ").replace(/\s+/g, " ").trim().slice(0, 60) || "Dalla foto";
      const id = crypto.randomUUID();
      await env.DB.prepare("CREATE TABLE IF NOT EXISTS immagini (id TEXT PRIMARY KEY, tipo TEXT NOT NULL, dati BLOB NOT NULL, salvata INTEGER NOT NULL DEFAULT 0, creato TEXT NOT NULL)").run();
      await env.DB.prepare("INSERT INTO immagini (id, tipo, dati, salvata, creato) VALUES (?, ?, ?, 0, ?)")
        .bind(id, dati.mimeType || dati.mime_type || "image/png", daBase64(dati.data), new Date().toISOString()).run();
      // le immagini mai salvate in libreria si tolgono dopo 2 giorni
      await env.DB.prepare("DELETE FROM immagini WHERE salvata = 0 AND creato < ?").bind(new Date(Date.now() - 2 * 864e5).toISOString()).run();
      const nuovo = { titolo, vb: "0 0 100 100", tratti: [], fonte: "foto", img_id: id };
      return json(nuovo);   // in galleria va solo se l'utente lo accetta (POST /rest/v1/disegni)
    } catch {}
  }
  return json({ errore: "Il disegno non è venuto. Riprova." }, 502);
}

// ---------- schemi a punto croce: Gemini fa un'immagine a colori piatti, l'app la trasforma in quadretti ----------
const MAX_PC_AL_GIORNO = 80;
const STILE_PC = n => `Stile: illustrazione piatta tipo adesivo o icona, forme semplici e piene, colori piatti e saturi (al massimo ${n} colori in tutto), contorni scuri netti dove servono, nessuna sfumatura, nessuna ombra, nessuna texture, nessun testo. IMPORTANTE: NON disegnare griglie, quadretti, righe, carta millimetrata, pixel, punti o crocette: solo l'illustrazione pulita su sfondo bianco pieno e uniforme (la griglia del ricamo la aggiunge poi il programma). Soggetto unico, grande e centrato, con un piccolo margine bianco intorno. Formato quadrato. Deve restare riconoscibile anche ridotto a 60x60 quadretti.`;

async function puntoCroce(req, env) {
  const testo = await req.text();
  if (testo.length > 3000000) return json({ errore: "L'immagine è troppo grande." }, 413);
  let c = {};
  try { c = JSON.parse(testo); } catch {}
  const soggetto = pulito(c.soggetto, 80), modifica = pulito(c.modifica, 200);
  const n = Math.min(40, Math.max(2, parseInt(c.colori) || 12));
  const img64 = s => typeof s === "string" && /^[A-Za-z0-9+/=]{100,}$/.test(s) ? s : "";
  const foto = img64(c.foto), disegno = img64(c.disegno);
  if (!soggetto && !foto && !disegno) return json({ errore: "Scrivi un soggetto o scegli una foto." }, 400);
  if (soggetto.length > 80 || modifica.length > 200) return json({ errore: "Scrivi un testo più breve." }, 400);
  let prec = null;
  if (modifica && typeof c.precedente === "string" && /^[a-f0-9-]{36}$/.test(c.precedente)) {
    const r = await env.DB.prepare("SELECT dati FROM immagini WHERE id = ?").bind(c.precedente).first();
    if (r) prec = aBase64(new Uint8Array(r.dati));
  }
  if (!(await conta(env, "pc:" + new Date().toISOString().slice(0, 10), MAX_PC_AL_GIORNO)))
    return json({ errore: "Per oggi gli schemi nuovi sono finiti. Riprova domani." }, 429);
  const parti = [];
  if (prec) {
    parti.push({ inline_data: { mime_type: "image/png", data: prec } });
    parti.push({ text: `Questa è un'illustrazione piatta${soggetto ? ` di "${soggetto}"` : ""}. Richiesta di modifica: "${modifica}". Rifalla applicando la richiesta; se chiede un'immagine diversa o un'altra, rifalla da capo.\n${STILE_PC(n)}\n${TITOLO_FOTO}` });
  } else if (foto) {
    parti.push({ inline_data: { mime_type: "image/jpeg", data: foto } });
    parti.push({ text: `Trasforma il soggetto principale di questa foto in un'illustrazione piatta, rispettando posa, colori e segni particolari. Ignora lo sfondo.${modifica ? `\nIn più: ${modifica}.` : ""}\n${STILE_PC(n)}\n${TITOLO_FOTO}` });
  } else if (disegno) {
    parti.push({ inline_data: { mime_type: "image/png", data: disegno } });
    parti.push({ text: `Questo è un disegno a linea${soggetto ? ` di "${soggetto}"` : ""}. Coloralo come illustrazione piatta: tieni le stesse forme e la stessa composizione, riempi le zone con colori adatti al soggetto, contorni scuri.${modifica ? `\nIn più: ${modifica}.` : ""}\n${STILE_PC(n)}\n${TITOLO_FOTO}` });
  } else {
    parti.push({ text: `Disegna "${soggetto}"${modifica ? ` (${modifica})` : ""} come illustrazione piatta da ricamare.\n${STILE_PC(n)}\n${TITOLO_FOTO}` });
  }
  for (let tentativo = 0; tentativo < 2; tentativo++) {
    try {
      const g = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${env.GEMINI_MODEL_FOTO || MODELLO_FOTO}:generateContent`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-goog-api-key": env.GEMINI_KEY },
        body: JSON.stringify({ contents: [{ parts: parti }], generationConfig: { responseModalities: ["TEXT", "IMAGE"], imageConfig: { aspectRatio: "1:1" } } }),
      });
      if (g.status === 402) return json({ errore: "Il disegnatore è fermo: è finito il credito di Gemini. Va ricaricato su Google AI Studio." }, 503);
      if (!g.ok) continue;
      const j = await g.json();
      const ps = (j.candidates?.[0]?.content?.parts || []).filter(p => !p.thought);
      const img = ps.find(p => p.inlineData || p.inline_data);
      if (!img) continue;
      const dati = img.inlineData || img.inline_data;
      const titolo = ps.map(p => p.text || "").join(" ").replace(/[*"«»\n]/g, " ").replace(/\s+/g, " ").trim().slice(0, 60) || soggetto || "Schema";
      const id = crypto.randomUUID();
      await env.DB.prepare("INSERT INTO immagini (id, tipo, dati, salvata, creato) VALUES (?, ?, ?, 0, ?)")
        .bind(id, dati.mimeType || dati.mime_type || "image/png", daBase64(dati.data), new Date().toISOString()).run();
      await env.DB.prepare("DELETE FROM immagini WHERE salvata = 0 AND creato < ?").bind(new Date(Date.now() - 2 * 864e5).toISOString()).run();
      return json({ titolo, img_id: id });
    } catch {}
  }
  return json({ errore: "Lo schema non è venuto. Riprova." }, 502);
}

// ---------- disegni del ricamo a colori: ogni disegno si colora una volta sola e resta per tutti ----------
const MAX_COLORI_AL_GIORNO = 60;
const PROMPT_COLORA = s => `Questo è un disegno a linea per ricamo${s ? ` di "${s}"` : ""}. Coloralo e basta.
- Tieni ESATTAMENTE le stesse linee nella stessa posizione, con la stessa grandezza e lo stesso margine intorno: non ridisegnare, non spostare, non ingrandire, non aggiungere e non togliere niente.
- Contorni neri, netti, continui, dello stesso spessore dell'originale.
- Riempi le zone con colori piatti, vivaci e luminosi adatti al soggetto (al massimo 10 colori, come fili da ricamo). Anche i decorini piccoli sono colorati. Evita i riempimenti neri o molto scuri: le linee devono restare leggibili.
- Nessuna sfumatura, ombra, texture, griglia o testo. Sfondo bianco pieno e uniforme. Formato quadrato.`;

// outline a colori: ogni parte del soggetto ha la sua tinta; i colori sono gli stessi di contorni.js
const PROMPT_CONTORNI = s => `Questo è un disegno a linea per ricamo${s ? ` di "${s}"` : ""}: linee nere su bianco. Ricolora SOLO le linee, dividendo il disegno in parti.
- Tieni ESATTAMENTE le stesse linee, nella stessa posizione, con lo stesso spessore e la stessa grandezza: non ridisegnare, non spostare, non aggiungere e non togliere niente.
- NESSUN riempimento: dentro le forme e nello sfondo resta tutto bianco pieno. Si colorano soltanto i contorni.
- Dividi in parti sensate per il tipo di soggetto, da 4 a 10. Per un animale: testa, orecchie, corpo, ogni zampa, coda, macchie. Per una persona: capelli, viso, maglia, pantaloni, scarpe, oggetti in mano. Per un fiore o una pianta: petali, centro, gambo, foglie. Per un oggetto: i suoi pezzi principali. Ogni decorino attorno è una parte.
- Ogni parte ha UN solo colore, uguale per tutta la sua linea; due parti che si toccano hanno sempre colori diversi. Scegli tinte adatte al soggetto quando si può.
- Usa solo questi colori, pieni e senza sfumature: rosso #FF3B30, arancione #FF9500, giallo #FFD60A, verde #34C759, azzurro #32ADE6, blu #3355FF, viola #AF52DE, rosa #FF5FA2. Nessuna linea resta nera.
- Nessuna ombra, texture, griglia o testo. Formato quadrato.`;

async function colora(req, env, contorni = false) {
  const testo = await req.text();
  if (testo.length > 3000000) return json({ errore: "Il disegno è troppo grande." }, 413);
  let c = {};
  try { c = JSON.parse(testo); } catch {}
  const soggetto = pulito(c.soggetto, 80).slice(0, 80);
  const disegno = typeof c.disegno === "string" && /^[A-Za-z0-9+/=]{100,}$/.test(c.disegno) ? c.disegno : "";
  const origine = typeof c.img_id === "string" && /^[a-f0-9-]{36}$/.test(c.img_id) ? c.img_id
    : Array.isArray(c.tratti) && c.tratti.length ? JSON.stringify(c.tratti) : "";
  if (!disegno || !origine) return json({ errore: "Manca il disegno." }, 400);
  const chiave = [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode((contorni ? "contorni:" : "") + origine)))].map(b => b.toString(16).padStart(2, "0")).join("");
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS colorati (chiave TEXT PRIMARY KEY, img_id TEXT NOT NULL, creato TEXT NOT NULL)").run();
  if (!c.rifai) {
    const r = await env.DB.prepare("SELECT img_id FROM colorati WHERE chiave = ?").bind(chiave).first();
    if (r) return json({ img_id: r.img_id });
  }
  if (!(await conta(env, "colora:" + new Date().toISOString().slice(0, 10), MAX_COLORI_AL_GIORNO)))
    return json({ errore: "Per oggi i disegni a colori nuovi sono finiti. Riprova domani." }, 429);
  const richiesta = contorni ? PROMPT_CONTORNI(soggetto) + (c.rifai ? "\n- Dividi in parti diverse dal solito, un po' più numerose." : "")
    : PROMPT_COLORA(soggetto) + (c.rifai ? "\n- Scegli una combinazione di colori originale, diversa da quella più ovvia." : "");
  for (let tentativo = 0; tentativo < 2; tentativo++) {
    try {
      const g = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${env.GEMINI_MODEL_FOTO || MODELLO_FOTO}:generateContent`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-goog-api-key": env.GEMINI_KEY },
        body: JSON.stringify({ contents: [{ parts: [{ inline_data: { mime_type: "image/png", data: disegno } }, { text: richiesta }] }], generationConfig: { responseModalities: ["TEXT", "IMAGE"], imageConfig: { aspectRatio: "1:1" } } }),
      });
      if (g.status === 402) return json({ errore: "Il disegnatore è fermo: è finito il credito di Gemini. Va ricaricato su Google AI Studio." }, 503);
      if (!g.ok) continue;
      const j = await g.json();
      const img = (j.candidates?.[0]?.content?.parts || []).filter(p => !p.thought).find(p => p.inlineData || p.inline_data);
      if (!img) continue;
      const dati = img.inlineData || img.inline_data, id = crypto.randomUUID(), ora = new Date().toISOString();
      await env.DB.prepare("INSERT INTO immagini (id, tipo, dati, salvata, creato) VALUES (?, ?, ?, 1, ?)")
        .bind(id, dati.mimeType || dati.mime_type || "image/png", daBase64(dati.data), ora).run();
      await env.DB.prepare("INSERT INTO colorati (chiave, img_id, creato) VALUES (?, ?, ?) ON CONFLICT(chiave) DO UPDATE SET img_id = excluded.img_id, creato = excluded.creato")
        .bind(chiave, id, ora).run();
      return json({ img_id: id });
    } catch {}
  }
  return json({ errore: "I colori non sono venuti. Riprova." }, 502);
}

// galleria degli schemi: {titolo, w, h, colori:[numeri DMC], celle: una lettera per quadretto ("." = vuoto), img_id?}
const CELLE_OK = /^[.A-Za-z0-9]+$/;
async function schemi(req, env, url) {
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS schemi (id TEXT PRIMARY KEY, titolo TEXT NOT NULL, w INTEGER NOT NULL, h INTEGER NOT NULL, colori TEXT NOT NULL, celle TEXT NOT NULL, img_id TEXT, creato TEXT NOT NULL)").run();
  if (req.method === "GET") {
    const lim = Math.min(500, Math.max(1, parseInt(url.searchParams.get("limit")) || 500));
    const off = Math.max(0, parseInt(url.searchParams.get("offset")) || 0);
    const { results } = await env.DB.prepare("SELECT id, titolo, w, h, colori, celle, img_id, creato FROM schemi ORDER BY creato DESC LIMIT ? OFFSET ?").bind(lim, off).all();
    return json(results.map(r => ({ ...r, colori: JSON.parse(r.colori), img_id: r.img_id || undefined })));
  }
  if (req.method === "POST") {
    const testo = await req.text();
    if (testo.length > 300000) return json({ errore: "troppo grande" }, 413);
    let d; try { d = JSON.parse(testo); } catch { return json({ errore: "json" }, 400); }
    const titolo = String(d.titolo || "").trim(), w = d.w | 0, h = d.h | 0;
    const colori = Array.isArray(d.colori) ? d.colori.map(String) : [];
    if (!titolo || titolo.length > 120) return json({ errore: "titolo" }, 400);
    if (w < 5 || h < 5 || w > 300 || h > 300) return json({ errore: "misure" }, 400);
    if (!colori.length || colori.length > 62 || !colori.every(x => /^[A-Za-z0-9]{1,6}$/.test(x))) return json({ errore: "colori" }, 400);
    if (typeof d.celle !== "string" || d.celle.length !== w * h || !CELLE_OK.test(d.celle)) return json({ errore: "celle" }, 400);
    let imgId = null;
    if (typeof d.img_id === "string" && /^[a-f0-9-]{36}$/.test(d.img_id)) {
      const r = await env.DB.prepare("UPDATE immagini SET salvata = 1 WHERE id = ? RETURNING id").bind(d.img_id).first();
      if (r) imgId = r.id;
    }
    const id = crypto.randomUUID();
    await env.DB.prepare("INSERT INTO schemi (id, titolo, w, h, colori, celle, img_id, creato) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
      .bind(id, titolo, w, h, JSON.stringify(colori), d.celle, imgId, new Date().toISOString()).run();
    return json({ id }, 201);
  }
  return json({ errore: "metodo" }, 405);
}

async function immagine(id, env) {
  if (!/^[a-f0-9-]{36}$/.test(id)) return json({ errore: "non trovato" }, 404);
  const r = await env.DB.prepare("SELECT tipo, dati FROM immagini WHERE id = ?").bind(id).first();
  if (!r) return json({ errore: "non trovato" }, 404);
  return new Response(new Uint8Array(r.dati), { headers: { ...CORS, "Content-Type": r.tipo, "Cache-Control": "public, max-age=31536000, immutable" } });
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
    if (url.pathname === "/disegna" && req.method === "POST") return disegna(req, env);
    if (url.pathname === "/da-foto" && req.method === "POST") return daFoto(req, env);
    if (url.pathname.startsWith("/immagine/") && req.method === "GET") return immagine(url.pathname.slice(10), env);
    if (url.pathname === "/punto-croce" && req.method === "POST") return puntoCroce(req, env);
    if (url.pathname === "/colora" && req.method === "POST") return colora(req, env);
    if (url.pathname === "/contorni" && req.method === "POST") return colora(req, env, true);
    if (url.pathname === "/rest/v1/schemi") return schemi(req, env, url);
    if (url.pathname !== "/rest/v1/disegni") return json({ errore: "non trovato" }, 404);

    if (req.method === "GET") {
      // a pagine: ?limit=10&offset=20 (come Supabase); senza, i più recenti 500
      const lim = Math.min(500, Math.max(1, parseInt(url.searchParams.get("limit")) || 500));
      const off = Math.max(0, parseInt(url.searchParams.get("offset")) || 0);
      const { results } = await env.DB.prepare(
        "SELECT id, titolo, vb, tratti, fonte, creato, img_id, colori FROM disegni ORDER BY creato DESC LIMIT ? OFFSET ?"
      ).bind(lim, off).all();
      return json(results.map(r => { const { img_id, colori, ...x } = r; return { ...x, tratti: JSON.parse(r.tratti), ...(img_id ? { img_id } : {}), ...(colori ? { colori: JSON.parse(colori) } : {}) }; }));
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
      // disegno da foto: niente tratti, solo l'immagine già sul server
      let imgId = null;
      if (typeof d.img_id === "string" && /^[a-f0-9-]{36}$/.test(d.img_id)) {
        const r = await env.DB.prepare("UPDATE immagini SET salvata = 1 WHERE id = ? RETURNING id").bind(d.img_id).first();
        if (!r) return json({ errore: "immagine" }, 400);
        imgId = r.id; d.tratti = [];
      } else if (!Array.isArray(d.tratti) || !d.tratti.length || !d.tratti.every(t => typeof t === "string"))
        return json({ errore: "tratti" }, 400);
      if (fonte.length >= 40) return json({ errore: "fonte" }, 400);
      // outline a colori: quale immagine dice le parti (fatta da /contorni) e un colore per parte
      let colori = null;
      if (d.colori) {
        const { mappa, colori: c } = d.colori;
        if (typeof mappa !== "string" || !/^[a-f0-9-]{36}$/.test(mappa) || !Array.isArray(c) || !c.length || c.length > 300 || !c.every(x => typeof x === "string" && /^#[0-9a-fA-F]{6}$/.test(x)))
          return json({ errore: "colori" }, 400);
        if (!(await env.DB.prepare("SELECT id FROM immagini WHERE id = ?").bind(mappa).first())) return json({ errore: "colori" }, 400);
        colori = JSON.stringify({ mappa, colori: c });
      }
      await env.DB.prepare(
        "INSERT INTO disegni (id, titolo, vb, tratti, fonte, creato, img_id, colori) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
      ).bind(crypto.randomUUID(), titolo, d.vb, JSON.stringify(d.tratti), fonte, new Date().toISOString(), imgId, colori).run();
      return new Response(null, { status: 201, headers: CORS });
    }

    return json({ errore: "metodo" }, 405);
  },
};
