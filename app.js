/* Punto e Cele — app.js
   Disegni a linea in stile ricamo naif, da ricalcare con il tessuto appoggiato allo schermo.
   Licenza MIT. Disegni pronti: Lucide (ISC). */
{
const $ = id => document.getElementById(id);
const NS = "http://www.w3.org/2000/svg";
const CFG = window.PEC_CONFIG || {};
const CONDIVISA = !!(CFG.supabaseUrl && CFG.supabaseKey);
const MODELLO = "claude-sonnet-5-5";

/* ---------- disegni ---------- */
// un disegno: { id?, titolo, vb: "x y w h", tratti: [d,...], fonte, creato }
const FALCE_MARTELLO=["M35.4 31.2 L35.6 30.7 L35.7 30.3 L35.6 29.8 L35.3 29.3 L30.1 24.1 L29.5 23.8 L29.0 23.8 L28.6 23.9 L28.2 24.2 L13.0 39.4 L12.7 39.8 L12.6 40.2 L12.6 40.6 L12.7 41.0 L13.0 41.4 L18.1 46.5 L18.5 46.8 L19.1 46.9 L19.6 46.8 L20.0 46.5 L25.9 40.7 L65.0 79.8 L65.8 80.4 L66.5 80.5 L67.2 80.5 L68.1 80.1 L68.9 79.3 L69.2 78.5 L69.2 77.5 L69.1 77.1 L68.7 76.5 L29.4 37.1 L35.4 31.2", "M10.7 27.7 L12.4 24.8 L14.4 22.2 L16.5 19.8 L19.5 17.1 L22.1 15.3 L25.4 13.4 L28.3 12.3 L31.9 11.2 L34.8 10.7 L38.4 10.4 L41.3 10.6 L44.9 11.1 L47.6 11.8 L50.8 13.1 L53.9 14.7 L56.7 16.6 L59.2 18.8 L61.4 21.3 L63.3 24.1 L64.8 27.0 L66.0 30.0 L66.7 33.2 L67.1 36.4 L67.2 38.3 L67.1 40.2 L66.7 43.3 L65.9 46.4 L64.8 49.4 L63.9 51.1 L62.9 52.7 L61.0 55.3 L58.9 57.6 L56.5 59.6 L53.7 61.4", "M48.8 63.6 L46.0 64.4 L42.8 64.9 L39.6 65.0 L36.9 64.8 L33.6 64.2 L30.4 63.2 L27.9 62.1 L25.0 60.5 L21.4 65.0 L22.7 66.0 L24.8 67.4 L27.0 68.6 L29.3 69.6 L30.8 70.2 L33.2 70.9 L35.6 71.5 L37.3 71.7 L39.8 72.0 L42.3 72.0 L43.9 72.0 L46.4 71.7 L48.1 71.4 L50.5 70.9 L52.8 70.1 L54.6 69.4", "M59.3 67.0 L62.3 64.9 L63.5 63.9 L65.4 62.2 L67.6 59.7 L69.0 57.7 L70.0 56.3 L71.2 54.1 L71.9 52.6 L72.8 50.3 L73.4 48.7 L73.8 47.1 L74.3 44.7 L74.7 41.4 L74.8 39.7 L74.8 37.2 L74.7 35.6 L74.3 33.1 L74.0 31.5 L73.3 29.1 L72.2 25.9 L71.1 23.7 L70.3 22.2 L69.4 20.8 L68.0 18.8 L65.8 16.3 L64.0 14.5 L62.8 13.4 L61.5 12.4 L59.4 11.0 L58.0 10.1 L55.8 9.0 L52.7 7.8 L50.3 7.0 L48.7 6.6 L46.2 6.2 L44.6 6.0 L41.2 5.9 L38.8 6.0 L37.1 6.2 L34.7 6.7 L33.0 7.1 L31.4 7.6 L29.1 8.4 L26.1 9.8 L24.0 11.1 L22.6 12.0 L21.2 13.0 L19.4 14.6 L17.0 17.0 L15.4 18.9 L14.5 20.3 L13.1 22.4 L12.3 23.9 L11.3 26.1 L10.7 27.7", "M8.9 76.2 L8.4 76.9 L8.2 77.9 L8.4 79.0 L8.9 79.7 L9.8 80.5 L10.8 80.9 L11.6 81.0 L12.7 80.7 L13.5 80.0 L24.2 67.0", "M24.3 61.3 L23.6 60.9 L22.5 60.8 L21.4 61.1 L20.8 61.6 L8.9 76.2", "M18.5 64.6 L22.6 68.5", "M76.9 9.0 L80.2 11.6 L80.3 11.7 L80.3 12.0 L79.2 15.9 L82.6 13.7 L82.8 13.6 L83.1 13.7 L86.5 15.9 L85.4 12.0 L85.4 11.7 L85.5 11.6 L88.8 9.0 L84.6 8.8 L84.4 8.7 L84.3 8.6 L82.8 4.7 L81.4 8.6 L81.3 8.7 L81.1 8.8 L76.9 9.0", "M76.8 90.1 L79.4 81.8 L81.0 75.1 L81.6 72.0 L82.2 68.3 L83.0 60.0", "M77.6 77.5 L77.4 77.8 L77.4 78.3 L77.5 78.9 L77.8 79.6 L78.2 80.3 L78.7 80.8 L79.1 81.1 L79.4 81.1 L79.6 80.8 L79.7 80.3 L79.5 79.6 L79.3 78.9 L78.9 78.3 L78.4 77.8 L78.0 77.5 L77.6 77.5", "M83.1 79.0 L82.8 78.8 L82.3 78.8 L81.6 79.0 L81.0 79.4 L80.3 79.9 L79.9 80.3 L79.7 80.8 L79.7 81.1 L80.0 81.3 L80.5 81.3 L81.1 81.1 L81.8 80.7 L82.4 80.3 L82.9 79.8 L83.1 79.3 L83.1 79.0", "M78.4 74.1 L78.2 74.4 L78.2 74.9 L78.3 75.6 L78.7 76.3 L79.1 76.9 L79.5 77.4 L80.0 77.7 L80.3 77.6 L80.5 77.4 L80.5 76.9 L80.4 76.2 L80.1 75.5 L79.6 74.9 L79.2 74.4 L78.7 74.1 L78.4 74.1", "M83.9 75.4 L83.6 75.3 L83.1 75.3 L82.4 75.5 L81.8 75.9 L81.2 76.4 L80.7 76.9 L80.5 77.4 L80.6 77.7 L80.9 77.9 L81.4 77.8 L82.0 77.6 L82.7 77.2 L83.3 76.7 L83.7 76.2 L83.9 75.8 L83.9 75.4", "M79.0 70.8 L78.8 71.0 L78.8 71.6 L79.0 72.2 L79.4 72.9 L79.8 73.5 L80.3 74.0 L80.7 74.2 L81.1 74.2 L81.3 73.9 L81.3 73.4 L81.1 72.8 L80.7 72.1 L80.3 71.4 L79.8 71.0 L79.4 70.7 L79.0 70.8", "M84.5 71.8 L84.2 71.7 L83.7 71.7 L83.1 72.0 L82.5 72.4 L81.9 72.9 L81.5 73.4 L81.3 73.9 L81.3 74.2 L81.6 74.4 L82.2 74.3 L82.8 74.1 L83.4 73.7 L84.0 73.2 L84.4 72.6 L84.6 72.2 L84.5 71.8", "M79.5 67.4 L79.3 67.7 L79.4 68.2 L79.6 68.8 L79.9 69.5 L80.4 70.1 L80.9 70.5 L81.4 70.8 L81.7 70.7 L81.9 70.4 L81.9 69.9 L81.6 69.3 L81.3 68.6 L80.8 68.0 L80.3 67.5 L79.8 67.3 L79.5 67.4", "M85.1 68.2 L84.8 68.1 L84.3 68.2 L83.6 68.4 L83.0 68.9 L82.5 69.4 L82.1 69.9 L81.9 70.4 L82.0 70.8 L82.3 70.9 L82.8 70.8 L83.4 70.5 L84.0 70.1 L84.6 69.6 L85.0 69.0 L85.1 68.6 L85.1 68.2", "M79.9 63.9 L79.7 64.2 L79.8 64.7 L80.0 65.4 L80.4 66.0 L80.9 66.6 L81.4 67.1 L81.8 67.3 L82.2 67.2 L82.3 66.9 L82.3 66.4 L82.1 65.8 L81.7 65.1 L81.2 64.5 L80.7 64.1 L80.2 63.9 L79.9 63.9", "M85.5 64.6 L85.2 64.5 L84.7 64.6 L84.1 64.9 L83.4 65.3 L82.9 65.9 L82.5 66.4 L82.4 66.9 L82.5 67.2 L82.8 67.4 L83.3 67.3 L83.9 67.0 L84.5 66.5 L85.0 66.0 L85.4 65.4 L85.6 64.9 L85.5 64.6", "M80.2 60.5 L80.0 60.8 L80.1 61.3 L80.3 61.9 L80.7 62.6 L81.2 63.1 L81.8 63.6 L82.2 63.8 L82.6 63.7 L82.7 63.4 L82.7 62.9 L82.4 62.3 L82.0 61.6 L81.5 61.0 L81.0 60.6 L80.5 60.4 L80.2 60.5", "M85.8 61.0 L85.5 60.9 L85.0 61.0 L84.4 61.3 L83.8 61.8 L83.2 62.3 L82.9 62.9 L82.7 63.4 L82.8 63.7 L83.2 63.8 L83.6 63.7 L84.2 63.4 L84.8 63.0 L85.4 62.4 L85.7 61.8 L85.9 61.3 L85.8 61.0", "M83.4 55.2 L83.0 55.4 L82.7 55.9 L82.4 56.6 L82.2 57.5 L82.2 58.5 L82.4 59.3 L82.7 59.8 L83.0 60.0 L83.4 59.9 L83.8 59.4 L84.1 58.6 L84.2 57.7 L84.2 56.8 L84.1 56.0 L83.8 55.4 L83.4 55.2", "M68.7 4.9 L68.6 4.6 L68.5 4.3 L68.2 4.1 L67.8 4.0 L67.5 4.1 L67.2 4.3 L67.0 4.6 L66.9 4.9 L67.0 5.2 L67.2 5.5 L67.5 5.7 L67.8 5.8 L68.2 5.7 L68.5 5.5 L68.6 5.2 L68.7 4.9", "M91.8 26.9 L91.7 26.6 L91.5 26.3 L91.2 26.1 L90.9 26.0 L90.5 26.1 L90.2 26.3 L90.0 26.6 L90.0 26.9 L90.0 27.3 L90.2 27.6 L90.5 27.8 L90.9 27.9 L91.2 27.8 L91.5 27.6 L91.7 27.3 L91.8 26.9", "M86.8 95.1 L86.7 94.8 L86.5 94.5 L86.2 94.3 L85.9 94.2 L85.5 94.3 L85.2 94.5 L85.0 94.8 L85.0 95.1 L85.0 95.4 L85.2 95.7 L85.5 95.9 L85.9 96.0 L86.2 95.9 L86.5 95.7 L86.7 95.4 L86.8 95.1"];
const PREDEFINITI = [{
  titolo: "Falce e martello", vb: "0 0 100 100", tratti: FALCE_MARTELLO, fonte: "punto e cele",
  parole: ["falce e martello", "falce", "martello", "comunismo", "comunista", "pci", "unione sovietica", "urss"]
}];

const D_OK = /^[MmLlHhVvCcSsQqTtAaZz0-9eE.,\s+-]{1,6000}$/;
const pulisci = tratti => (Array.isArray(tratti) ? tratti : []).filter(d => typeof d === "string" && D_OK.test(d)).slice(0, 120);
const VB_OK = /^-?[\d.]+ -?[\d.]+ [\d.]+ [\d.]+$/;

// tremolio a mano libera: ricampiona il tracciato e lo sposta di poco con un rumore morbido
const misura = document.createElementNS(NS, "svg");
misura.setAttribute("style", "position:absolute;width:0;height:0;overflow:hidden");
const misuraP = document.createElementNS(NS, "path");
misura.append(misuraP);
const cacheMano = new Map();
function aMano(d, lato) {
  const k = lato + "|" + d;
  if (cacheMano.has(k)) return cacheMano.get(k);
  if (!misura.isConnected) document.body.append(misura);
  misuraP.setAttribute("d", d);
  let out = d;
  try {
    const L = misuraP.getTotalLength();
    const passo = lato / 160, a = lato * 0.0075, f = 9 / lato;
    const rel = /.m/.test(d), subs = d.split(/(?=M)/).length > 1;
    if (rel) out = d;
    else if (L > 0 && !subs) {
      const n = Math.max(2, Math.ceil(L / passo)), pts = [];
      for (let i = 0; i <= n; i++) {
        const q = misuraP.getPointAtLength(L * i / n);
        const x = q.x + a * (Math.sin(q.x * f + 1.3) + 0.6 * Math.sin(q.y * f * 2.1 + 4.1));
        const y = q.y + a * (Math.sin(q.y * f + 2.7) + 0.6 * Math.sin(q.x * f * 1.9 + 0.4));
        pts.push(x.toFixed(2) + " " + y.toFixed(2));
      }
      out = "M" + pts.join("L") + (/[Zz]\s*$/.test(d) ? "Z" : "");
    } else if (subs) {
      out = d.split(/(?=M)/).map(x => aMano(x, lato)).join("");
    }
  } catch {}
  cacheMano.set(k, out);
  return out;
}

function svgDi(dis, opz = {}) {
  const s = document.createElementNS(NS, "svg");
  const vb = VB_OK.test(dis.vb || "") ? dis.vb : "0 0 24 24";
  s.setAttribute("viewBox", vb);
  s.setAttribute("aria-hidden", "true");
  const lato = Math.max(+vb.split(" ")[2], +vb.split(" ")[3]);
  const g = document.createElementNS(NS, "g");
  for (const d of pulisci(dis.tratti)) {
    const p = document.createElementNS(NS, "path");
    p.setAttribute("d", aMano(d, lato));
    p.setAttribute("vector-effect", "non-scaling-stroke");
    p.style.strokeWidth = (opz.linea || 3) + "px";
    g.append(p);
  }
  s.append(g);
  return s;
}

// decorini naif intorno a un disegno pronto (stellina, asterisco, puntini)
function conDecorini(dis) {
  const [x, y, w, h] = dis.vb.split(" ").map(Number);
  const L = Math.max(w, h), m = L * 0.32;
  const vb = `${x - m} ${y - m} ${w + 2 * m} ${h + 2 * m}`;
  let seme = [...dis.titolo].reduce((a, c) => a + c.charCodeAt(0), 0);
  const caso = () => (seme = (seme * 9301 + 49297) % 233280) / 233280;
  const n = v => +v.toFixed(2);
  const stella = (cx, cy, r) => {
    let d = "";
    for (let k = 0; k < 10; k++) {
      const a = (-90 + 36 * k) * Math.PI / 180, rr = k % 2 ? r * 0.42 : r;
      d += (k ? "L" : "M") + n(cx + rr * Math.cos(a)) + " " + n(cy + rr * Math.sin(a));
    }
    return d + "Z";
  };
  const asterisco = (cx, cy, r) => [0, 45, 90, 135].map(a => {
    const c = Math.cos(a * Math.PI / 180) * r, s = Math.sin(a * Math.PI / 180) * r;
    return `M${n(cx - c)} ${n(cy - s)}L${n(cx + c)} ${n(cy + s)}`;
  }).join("");
  const punto = (cx, cy, r) => `M${n(cx - r)} ${n(cy)}a${n(r)} ${n(r)} 0 1 0 ${n(2 * r)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-2 * r)} 0`;
  const ang = [[x + w + m * 0.5, y - m * 0.45], [x - m * 0.5, y - m * 0.2], [x + w + m * 0.55, y + h * 0.55], [x - m * 0.45, y + h + m * 0.4], [x + w * 0.6, y + h + m * 0.55]];
  const extra = [
    stella(ang[0][0], ang[0][1], L * 0.12),
    asterisco(ang[1][0], ang[1][1], L * 0.08),
    punto(ang[2][0], ang[2][1], L * 0.025),
    punto(ang[3][0], ang[3][1], L * 0.025),
    punto(ang[4][0] + (caso() - 0.5) * w * 0.3, ang[4][1], L * 0.025)
  ];
  return { ...dis, vb, tratti: [...dis.tratti, ...extra], decorini: true };
}

/* ---------- ricerca ---------- */
const norm = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
const CATALOGO = [
  ...PREDEFINITI.map(p => ({ p, it: p.parole.map(norm), en: [] })),
  ...(window.ICONE || []).map(i => ({ i, it: i.it.map(norm), en: [i.n.replace(/-/g, " "), ...i.t].map(norm) }))
];
function cerca(q) {
  q = norm(q);
  if (!q) return [];
  const parole = q.split(" ").filter(w => w.length > 1 && !["il", "lo", "la", "le", "gli", "un", "una", "uno", "di", "da", "con", "per", "del", "della", "dei", "e", "a"].includes(w));
  const punti = [];
  for (const c of CATALOGO) {
    let p = 0;
    for (const t of c.it) {
      if (t === q) p = Math.max(p, 100);
      else if (t.startsWith(q)) p = Math.max(p, 80);
      else if (parole.length && parole.every(w => t.split(" ").some(x => x.startsWith(w)))) p = Math.max(p, 60);
      else if (parole.some(w => w.length > 2 && t.split(" ").some(x => x.startsWith(w)))) p = Math.max(p, 30);
    }
    for (const t of c.en) {
      if (t === q) p = Math.max(p, 50);
      else if (parole.some(w => w.length > 2 && t.split(" ").some(x => x.startsWith(w)))) p = Math.max(p, 12);
    }
    if (p) punti.push([p, c]);
  }
  punti.sort((a, b) => b[0] - a[0]);
  return punti.slice(0, 30).map(([, c]) => c.p ? { ...c.p } : {
    titolo: c.i.it[0] ? c.i.it[0][0].toUpperCase() + c.i.it[0].slice(1) : c.i.n.replace(/-/g, " "),
    vb: "0 0 24 24", tratti: c.i.d, fonte: "lucide"
  });
}

/* ---------- libreria (Supabase o locale) ---------- */
const LOC = "pec_libreria";
const leggiLocale = () => { try { return JSON.parse(localStorage.getItem(LOC)) || []; } catch { return []; } };
const scriviLocale = l => { try { localStorage.setItem(LOC, JSON.stringify(l.slice(0, 300))); } catch {} };
const SB = CONDIVISA ? CFG.supabaseUrl.replace(/\/$/, "") + "/rest/v1/disegni" : "";
const sbHead = { apikey: CFG.supabaseKey, Authorization: "Bearer " + CFG.supabaseKey, "Content-Type": "application/json" };

async function caricaLibreria() {
  if (!CONDIVISA) {
    let l = leggiLocale();
    if (!l.length && !localStorage.getItem(LOC + "_seme")) {
      l = [{ ...PREDEFINITI[0], id: "locale-fm", creato: new Date().toISOString() }];
      scriviLocale(l); try { localStorage.setItem(LOC + "_seme", "1"); } catch {}
    }
    return l;
  }
  const r = await fetch(SB + "?select=id,titolo,vb,tratti,fonte,creato&order=creato.desc&limit=500", { headers: sbHead });
  if (!r.ok) throw new Error("libreria " + r.status);
  return r.json();
}
async function salvaInLibreria(dis) {
  const riga = { titolo: String(dis.titolo).slice(0, 120), vb: dis.vb, tratti: pulisci(dis.tratti), fonte: dis.fonte || "" };
  if (!CONDIVISA) {
    const l = leggiLocale();
    l.unshift({ ...riga, id: "locale-" + Date.now(), creato: new Date().toISOString() });
    scriviLocale(l);
    return;
  }
  const r = await fetch(SB, { method: "POST", headers: { ...sbHead, Prefer: "return=minimal" }, body: JSON.stringify(riga) });
  if (!r.ok) throw new Error("salvataggio " + r.status);
}

const quando = iso => {
  const d = new Date(iso);
  return isNaN(d) ? "" : d.toLocaleDateString("it-IT", { day: "numeric", month: "short", year: "numeric" }) + ", " + d.toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" });
};

function scheda(dis, sottotitolo, alClic) {
  const w = document.createElement("div");
  w.className = "scheda";
  const b = document.createElement("button");
  b.type = "button"; b.className = "tela";
  b.setAttribute("aria-label", dis.titolo);
  b.append(svgDi(dis, { linea: 2.4 }));
  b.addEventListener("click", alClic);
  const t = document.createElement("b"); t.textContent = dis.titolo;
  w.append(b, t);
  if (sottotitolo) { const s = document.createElement("small"); s.textContent = sottotitolo; w.append(s); }
  return w;
}

let libreria = [];
async function mostraLibreria() {
  $("avvisoLocale").classList.toggle("nascosto", CONDIVISA);
  try { libreria = await caricaLibreria(); }
  catch (e) { $("libreriaVuota").textContent = "Non riesco a caricare la libreria condivisa. Riprova tra poco."; $("libreriaVuota").classList.remove("nascosto"); return; }
  const g = $("grigliaLibreria");
  g.replaceChildren(...libreria.map(d => scheda(d, quando(d.creato), () => apriAnteprima({ ...d, giaInLibreria: true }))));
  $("libreriaVuota").textContent = "Ancora nessun disegno. Cerca un soggetto qui sopra.";
  $("libreriaVuota").classList.toggle("nascosto", libreria.length > 0);
}

/* ---------- Claude (facoltativo, chiave dell'utente) ---------- */
const chiave = () => { try { return localStorage.getItem("pec_chiave") || ""; } catch { return ""; } };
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

async function disegnaConClaude(soggetto) {
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "content-type": "application/json", "x-api-key": chiave(), "anthropic-version": "2023-06-01", "anthropic-dangerous-direct-browser-access": "true" },
    body: JSON.stringify({ model: MODELLO, max_tokens: 6000, messages: [{ role: "user", content: PROMPT(soggetto) }] })
  });
  if (r.status === 401) throw new Error("La chiave Claude non è valida.");
  if (!r.ok) throw new Error("Claude non ha risposto (" + r.status + "). Riprova.");
  const j = await r.json();
  const testo = (j.content || []).map(c => c.text || "").join("");
  const js = JSON.parse(testo.slice(testo.indexOf("{"), testo.lastIndexOf("}") + 1));
  const tratti = pulisci(js.tratti);
  if (!tratti.length) throw new Error("Il disegno è venuto vuoto. Riprova.");
  return { titolo: String(js.titolo || soggetto).slice(0, 80), vb: "0 0 100 100", tratti, fonte: "claude", soggetto };
}

/* ---------- home: ricerca ---------- */
function mostraRisultati(q) {
  const ris = cerca(q);
  $("risultati").classList.remove("nascosto");
  $("titoloRisultati").textContent = ris.length ? `Disegni per «${q}»` : `«${q}»`;
  const g = $("grigliaRisultati");
  const schede = ris.map(d => scheda(d, d.fonte === "lucide" ? "disegno pronto" : "", () => apriAnteprima(d)));
  if (chiave()) {
    const w = document.createElement("div"); w.className = "scheda";
    const b = document.createElement("button"); b.type = "button"; b.className = "tela claude";
    b.textContent = `Fallo disegnare a Claude: «${q}»`;
    b.addEventListener("click", () => generaEApri(q));
    w.append(b); schede.unshift(w);
  }
  g.replaceChildren(...schede);
  const niente = $("nienteRisultati");
  niente.classList.toggle("nascosto", ris.length > 0);
  niente.textContent = chiave()
    ? "Nessun disegno pronto per questa parola: fallo disegnare a Claude, oppure prova con un sinonimo."
    : "Nessun disegno pronto per questa parola. Prova con un sinonimo (es. «micio» → «gatto»), oppure aggiungi una chiave Claude per farlo disegnare da zero.";
  $("risultati").scrollIntoView({ behavior: "smooth", block: "start" });
}
$("formCerca").addEventListener("submit", e => { e.preventDefault(); const q = $("soggetto").value.trim(); if (q) { $("soggetto").blur(); mostraRisultati(q); } });

// voce
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
if (SR) {
  const mic = $("mic"); mic.classList.remove("nascosto");
  let rec = null;
  mic.addEventListener("click", () => {
    if (rec) { rec.stop(); return; }
    rec = new SR(); rec.lang = "it-IT"; rec.interimResults = true;
    mic.classList.add("ascolta");
    rec.onresult = e => { $("soggetto").value = [...e.results].map(r => r[0].transcript).join(" "); if (e.results[e.results.length - 1].isFinal) rec.stop(); };
    rec.onend = () => { mic.classList.remove("ascolta"); rec = null; const q = $("soggetto").value.trim(); if (q) mostraRisultati(q); };
    rec.onerror = () => { mic.classList.remove("ascolta"); };
    try { rec.start(); } catch { mic.classList.remove("ascolta"); rec = null; }
  });
}

// chiave
$("apriChiave").addEventListener("click", () => { $("pannelloChiave").classList.toggle("nascosto"); $("chiave").value = chiave(); });
$("salvaChiave").addEventListener("click", () => { try { localStorage.setItem("pec_chiave", $("chiave").value.trim()); } catch {} $("pannelloChiave").classList.add("nascosto"); const q = $("soggetto").value.trim(); if (q) mostraRisultati(q); });
$("togliChiave").addEventListener("click", () => { try { localStorage.removeItem("pec_chiave"); } catch {} $("chiave").value = ""; $("pannelloChiave").classList.add("nascosto"); });

/* ---------- anteprima ---------- */
let corrente = null, base = null;
function disegnaAnteprima() {
  const d = $("decorini").checked && base.fonte === "lucide" ? conDecorini(base) : base;
  corrente = d;
  $("telaAnteprima").replaceChildren(svgDi(d, { linea: 3 }));
}
function apriAnteprima(d) {
  base = d;
  $("titoloAnteprima").textContent = d.titolo;
  $("decorini").checked = false;
  $("rigaDecorini").classList.toggle("nascosto", d.fonte !== "lucide" || !!d.giaInLibreria);
  $("rifai").classList.toggle("nascosto", d.fonte !== "claude" || !!d.giaInLibreria || !d.soggetto);
  $("vaiRicalca").disabled = false;
  disegnaAnteprima();
  $("anteprima").classList.remove("nascosto");
  $("anteprima").scrollTop = 0;
}
async function generaEApri(q) {
  base = null;
  $("titoloAnteprima").textContent = q;
  $("rigaDecorini").classList.add("nascosto"); $("rifai").classList.add("nascosto");
  $("vaiRicalca").disabled = true;
  const st = document.createElement("div"); st.className = "stato"; st.textContent = "Claude sta disegnando…";
  $("telaAnteprima").replaceChildren(st);
  $("anteprima").classList.remove("nascosto");
  try { apriAnteprima(await disegnaConClaude(q)); }
  catch (e) { st.textContent = e.message || "Qualcosa è andato storto. Riprova."; }
}
$("decorini").addEventListener("change", disegnaAnteprima);
$("indietro").addEventListener("click", () => $("anteprima").classList.add("nascosto"));
$("rifai").addEventListener("click", () => base && generaEApri(base.soggetto));
$("vaiRicalca").addEventListener("click", () => corrente && apriRicalco(corrente));

/* ---------- ricalco ---------- */
let svgR = null, pos = { x: 0, y: 0 }, bloccato = false, wake = null;
function aggiornaR() {
  const lato = Math.min(innerWidth, innerHeight) * $("grandezza").value / 100;
  svgR.style.width = svgR.style.height = lato + "px";
  svgR.style.transform = `translate(calc(-50% + ${pos.x}px), calc(-50% + ${pos.y}px))`;
  svgR.querySelectorAll("path").forEach(p => p.style.strokeWidth = $("spessore").value + "px");
}
function apriRicalco(d) {
  pos = { x: 0, y: 0 };
  svgR = svgDi(d, { linea: +$("spessore").value });
  $("palco").replaceChildren(svgR);
  $("ricalco").classList.remove("nascosto");
  $("comandi").classList.remove("nascosto"); $("annulla").classList.remove("nascosto");
  $("blocco").classList.add("nascosto"); $("fatto").classList.add("nascosto");
  aggiornaR();
}
["grandezza", "spessore"].forEach(id => $(id).addEventListener("input", aggiornaR));
$("piu").addEventListener("click", () => { $("grandezza").value = +$("grandezza").value + 10; aggiornaR(); });
$("meno").addEventListener("click", () => { $("grandezza").value = +$("grandezza").value - 10; aggiornaR(); });
addEventListener("resize", () => svgR && aggiornaR());

// trascina per spostare (prima di OK)
let trasc = null;
$("palco").addEventListener("pointerdown", e => { if (bloccato) return; trasc = { x: e.clientX - pos.x, y: e.clientY - pos.y }; $("palco").setPointerCapture(e.pointerId); });
$("palco").addEventListener("pointermove", e => { if (!trasc || bloccato) return; pos = { x: e.clientX - trasc.x, y: e.clientY - trasc.y }; aggiornaR(); });
$("palco").addEventListener("pointerup", () => trasc = null);
$("palco").addEventListener("pointercancel", () => trasc = null);

function chiudiRicalco() {
  sblocca();
  $("ricalco").classList.add("nascosto");
}
$("annulla").addEventListener("click", chiudiRicalco);

// blocco del touch
const ferma = e => { if (bloccato && e.target !== $("fatto") && !$("fatto").contains(e.target)) e.preventDefault(); };
for (const ev of ["touchstart", "touchmove", "touchend", "gesturestart", "gesturechange", "contextmenu", "dblclick", "wheel"])
  document.addEventListener(ev, ferma, { passive: false, capture: true });

async function blocca() {
  bloccato = true;
  $("comandi").classList.add("nascosto"); $("annulla").classList.add("nascosto");
  $("blocco").classList.remove("nascosto"); $("fatto").classList.remove("nascosto");
  try { const el = document.documentElement; await (el.requestFullscreen ? el.requestFullscreen() : el.webkitRequestFullscreen && el.webkitRequestFullscreen()); } catch {}
  try { wake = await navigator.wakeLock?.request("screen"); } catch {}
}
function sblocca() {
  bloccato = false;
  try { wake && wake.release(); } catch {} wake = null;
  try { if (document.fullscreenElement) document.exitFullscreen(); else if (document.webkitFullscreenElement) document.webkitExitFullscreen(); } catch {}
}
$("ok").addEventListener("click", blocca);

// "Fatto": tieni premuto 3 secondi
let timer = null;
const fatto = $("fatto");
const annullaPressione = () => { clearTimeout(timer); timer = null; fatto.classList.remove("carica"); };
fatto.addEventListener("pointerdown", e => {
  e.preventDefault();
  fatto.classList.add("carica");
  timer = setTimeout(async () => {
    annullaPressione();
    const d = corrente;
    chiudiRicalco();
    $("anteprima").classList.add("nascosto");
    if (d && !base?.giaInLibreria) { try { await salvaInLibreria(d); } catch {} }
    $("soggetto").value = ""; $("risultati").classList.add("nascosto");
    scrollTo(0, 0);
    mostraLibreria();
  }, 3000);
});
["pointerup", "pointerleave", "pointercancel"].forEach(ev => fatto.addEventListener(ev, annullaPressione));

/* ---------- avvio ---------- */
if (CFG.codice) $("linkCodice").href = CFG.codice;
mostraLibreria();
setInterval(() => { if (CONDIVISA && !document.hidden && $("ricalco").classList.contains("nascosto")) mostraLibreria(); }, 60000);
}
