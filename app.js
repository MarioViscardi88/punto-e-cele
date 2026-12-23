/* Punto e Cele — app.js
   Disegni a linea in stile ricamo naif, da seguire con il tessuto appoggiato allo schermo.
   Licenza MIT. Disegni pronti: Lucide (ISC). */
{
const $ = id => document.getElementById(id);
const NS = "http://www.w3.org/2000/svg";
const CFG = window.PEC_CONFIG || {};
const CONDIVISA = !!(CFG.supabaseUrl && CFG.supabaseKey);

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

// icone dell'app: disegnate con lo stesso tratto a mano libera dei disegni (dalla raccolta Lucide)
function icona(nome) {
  const i = (window.ICONE || []).find(x => x.n === nome);
  const s = document.createElementNS(NS, "svg");
  s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("class", "icona"); s.setAttribute("aria-hidden", "true");
  for (const d of i ? i.d : []) { const p = document.createElementNS(NS, "path"); p.setAttribute("d", aMano(d, 24)); s.append(p); }
  return s;
}
function mettiIcone() {
  document.querySelectorAll("[data-icona]").forEach(el => { if (!el.querySelector(":scope > svg.icona")) el.prepend(icona(el.dataset.icona)); });
  document.querySelectorAll("[data-icona-dopo]").forEach(el => { if (!el.querySelector(":scope > svg.icona")) el.append(icona(el.dataset.iconaDopo)); });
}

// disegni da foto: sono immagini con linee nere su bianco; un filtro le rende linee bianche su trasparente
// (e nel ricalco le ingrossa o assottiglia con il cursore «Linea»)
const BASE_SERVER = (CFG.supabaseUrl || "").replace(/\/$/, "");
const urlImmagine = d => d.img || (d.img_id ? BASE_SERVER + "/immagine/" + d.img_id : "");
const LINEA_FOTO = 0.35; // spessore delle linee nell'immagine, in centesimi del lato
// bianco dove l'immagine è scura; poi una sfumatura (ingrossa) ritagliata netta (bordi puliti, niente grigio)
let nFiltri = 0;
function svgFoto(dis, sfuma = 0.35, ripido = false) {
  const s = document.createElementNS(NS, "svg");
  s.setAttribute("viewBox", "0 0 100 100");
  s.setAttribute("aria-hidden", "true");
  const id = "pf" + (++nFiltri);
  s.dataset.foto = id;
  s.innerHTML = `<defs><filter id="${id}" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB">
    <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  -0.333 -0.333 -0.333 1 0"/>
    <feComponentTransfer><feFuncA type="linear" slope="1.25" intercept="-0.25"/></feComponentTransfer>
    <feGaussianBlur stdDeviation="${sfuma}"/>
    <feComponentTransfer><feFuncA type="linear" slope="${ripido ? 14 : 5}" intercept="${ripido ? -1.4 : -0.2}"/></feComponentTransfer>
  </filter><clipPath id="${id}c"><rect x="2" y="2" width="96" height="96"/></clipPath></defs>
  <g clip-path="url(#${id}c)"><image x="0" y="0" width="100" height="100" preserveAspectRatio="xMidYMid meet" filter="url(#${id})"/></g>`;
  // il ritaglio toglie il bordino che Safari disegna attorno all'immagine
  const im = s.querySelector("image");
  im.style.opacity = "0";   // finché non è caricata, così non si vede un attimo il riquadro bianco
  im.addEventListener("load", () => im.style.opacity = "", { once: true });
  im.setAttribute("href", urlImmagine(dis));
  return s;
}
function svgDi(dis, opz = {}) {
  if (dis.img_id || dis.img) return svgFoto(dis, opz.ricalco ? 0.2 : 0.35, !!opz.ricalco);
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
  return punti.slice(0, 30).map(([forza, c]) => c.p ? { ...c.p, forza } : {
    forza,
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

async function caricaLibreria(limite = 10, da = 0) {
  if (!CONDIVISA) {
    let l = leggiLocale();
    if (!l.length && !localStorage.getItem(LOC + "_seme")) {
      l = [{ ...PREDEFINITI[0], id: "locale-fm", creato: new Date().toISOString() }];
      scriviLocale(l); try { localStorage.setItem(LOC + "_seme", "1"); } catch {}
    }
    return l.slice(da, da + limite);
  }
  const r = await fetch(SB + `?select=id,titolo,vb,tratti,fonte,creato,img_id,colori&order=creato.desc&limit=${limite}&offset=${da}`, { headers: sbHead });
  if (!r.ok) throw new Error("libreria " + r.status);
  return r.json();
}
async function salvaInLibreria(dis) {
  const riga = { titolo: String(dis.titolo).slice(0, 120), vb: dis.vb, tratti: pulisci(dis.tratti), fonte: dis.fonte || "", ...(dis.img_id ? { img_id: dis.img_id } : {}), ...(dis.colori ? { colori: dis.colori } : {}) };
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

// disegni cancellati: spariscono solo su questo telefono/iPad (restano nella galleria per gli altri)
const nascosti = new Set(JSON.parse(localStorage.getItem("pec-nascosti") || "[]"));
const visibili = l => l.filter(d => !nascosti.has(d.id));
function cancella(dis) {
  if (!confirm(`Cancellare «${dis.titolo}»?\nSparisce solo da questo dispositivo: gli altri continuano a vederlo.`)) return;
  nascosti.add(dis.id);
  localStorage.setItem("pec-nascosti", JSON.stringify([...nascosti]));
  mostraLibreria();
  if (!$("archivio").classList.contains("nascosto")) mostraArchivio(paginaArchivio);
}

// preferiti (cuoricino): salgono in cima a galleria e archivio, solo su questo dispositivo
const chiave = d => d.id || "pronto:" + d.titolo;
let preferiti = (() => { try { return JSON.parse(localStorage.getItem("pec-preferiti")) || []; } catch { return []; } })();
// chi apre l'app la prima volta trova questi in cima, con il cuore (poi li cambia come vuole)
const PREFERITI_INIZIALI = ["634f4cb2-4f41-4080-974a-71d37e29ea99", "falce-e-martello", "8e60ec6a-7b62-41ae-a888-76dbb66d27c4"];
let primaVolta = localStorage.getItem("pec-preferiti") === null;
const ePreferito = d => preferiti.some(p => chiave(p) === chiave(d));
const togliPreferiti = l => l.filter(d => !ePreferito(d));
function cambiaPreferito(dis) {
  if (ePreferito(dis)) preferiti = preferiti.filter(p => chiave(p) !== chiave(dis));
  else preferiti.unshift({ id: dis.id, titolo: dis.titolo, vb: dis.vb, tratti: dis.tratti, fonte: dis.fonte, creato: dis.creato, img_id: dis.img_id, colori: dis.colori });
  try { localStorage.setItem("pec-preferiti", JSON.stringify(preferiti)); } catch {}
  mostraLibreria();
  if (!$("archivio").classList.contains("nascosto")) { tuttiArchivio = null; mostraArchivio(paginaArchivio); }
}

function scheda(dis, sottotitolo, alClic) {
  const w = document.createElement("div");
  w.className = "scheda";
  const b = document.createElement("button");
  b.type = "button"; b.className = "tela";
  b.setAttribute("aria-label", dis.titolo);
  b.append(svgDi(dis, { linea: 2.4 }));
  if (dis.colori) coloraScheda(b, dis);
  b.addEventListener("click", alClic);
  const t = document.createElement("b"); t.textContent = dis.titolo;
  const riga = document.createElement("div"); riga.className = "nome"; riga.append(t);
  w.append(b, riga);
  if (sottotitolo) { const s = document.createElement("small"); s.textContent = sottotitolo; w.append(s); }
  const cuore = document.createElement("button");
  cuore.type = "button"; cuore.className = "cuore" + (ePreferito(dis) ? " si" : "");
  cuore.setAttribute("aria-label", (ePreferito(dis) ? "Togli dai preferiti " : "Metti nei preferiti ") + dis.titolo);
  cuore.setAttribute("aria-pressed", ePreferito(dis));
  cuore.append(icona("heart"));
  cuore.addEventListener("click", e => { e.stopPropagation(); cambiaPreferito(dis); });
  const tasti = document.createElement("span"); tasti.className = "tasti"; tasti.append(cuore);
  riga.append(tasti);
  if (dis.id) {
    const x = document.createElement("button");
    x.type = "button"; x.className = "cancella"; x.setAttribute("aria-label", "Cancella " + dis.titolo);
    x.append(icona("trash"));
    x.addEventListener("click", e => { e.stopPropagation(); cancella(dis); });
    tasti.append(x);
  }
  return w;
}

let libreria = [];
async function mostraLibreria() {
  $("avvisoLocale").classList.toggle("nascosto", CONDIVISA);
  if (primaVolta) {
    try {
      const tutti = await caricaLibreria(500, 0);
      preferiti = PREFERITI_INIZIALI.map(id => tutti.find(d => d.id === id)).filter(Boolean)
        .map(d => ({ id: d.id, titolo: d.titolo, vb: d.vb, tratti: d.tratti, fonte: d.fonte, creato: d.creato, img_id: d.img_id, colori: d.colori }));
      localStorage.setItem("pec-preferiti", JSON.stringify(preferiti));
      primaVolta = false;
    } catch {}
  }
  try { libreria = [...visibili(preferiti), ...togliPreferiti(visibili(await caricaLibreria(10 + nascosti.size + preferiti.length, 0))).slice(0, 10)]; }
  catch (e) { $("libreriaVuota").textContent = "Non riesco a caricare la libreria condivisa. Riprova tra poco."; $("libreriaVuota").classList.remove("nascosto"); return; }
  const g = $("grigliaLibreria");
  g.replaceChildren(...libreria.map(d => scheda(d, d.fonte === "lucide" ? "Disegno pronto" : quando(d.creato), () => apriRicalco(d.fonte === "lucide" ? d : { ...d, giaInLibreria: true }))));
  $("libreriaVuota").textContent = "Ancora nessun disegno. Cerca un soggetto qui sopra.";
  $("libreriaVuota").classList.toggle("nascosto", libreria.length > 0);
}

/* ---------- disegni nuovi: li fa Gemini attraverso il server della libreria ---------- */
const DISEGNATORE = (CFG.disegnatore || (CFG.supabaseUrl || "").replace(/\/$/, "") + "/disegna");
async function disegnaNuovo(soggetto, modifica = "", precedente = null) {
  let r;
  try {
    const corpo = { soggetto, modifica, tecnica: tecnica(), precedente: precedente && { vb: precedente.vb, tratti: precedente.tratti } };
    r = await fetch(DISEGNATORE, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corpo) });
  } catch { throw new Error("Non riesco a collegarmi. Controlla la connessione e riprova."); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.errore || "Il disegno non è venuto. Riprova.");
  const tratti = pulisci(j.tratti);
  if (!tratti.length) throw new Error("Il disegno è venuto vuoto. Riprova.");
  return { id: j.id, titolo: String(j.titolo || soggetto).slice(0, 80), vb: "0 0 100 100", tratti, fonte: "gemini", soggetto };
}

// foto → disegno: la foto viene rimpicciolita qui (max 1024 px) e mandata al server, che la fa ridisegnare a Gemini
async function riduciFoto(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image(); img.src = url; await img.decode();
    const k = Math.min(1, 1024 / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement("canvas");
    c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.85).split(",")[1];
  } finally { URL.revokeObjectURL(url); }
}
async function disegnaDaFoto(foto, modifica = "", precedente = null) {
  let r;
  try {
    r = await fetch(BASE_SERVER + "/da-foto", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ foto, modifica, tecnica: tecnica(), precedente: precedente?.img_id || null }) });
  } catch { throw new Error("Non riesco a collegarmi. Controlla la connessione e riprova."); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.img_id) throw new Error(j.errore || "Il disegno non è venuto. Riprova.");
  return { id: j.id, titolo: String(j.titolo || "Dalla foto").slice(0, 80), vb: "0 0 100 100", tratti: [], img_id: j.img_id, fonte: "foto", foto };
}

/* ---------- home: ricerca ---------- */
// forza >= 60: il disegno pronto corrisponde a tutte le parole importanti del soggetto
const FORTE = 60;
const tecnica = () => document.body.classList.contains("modo-margherita") ? "margherita" : "indietro";
function mostraRisultati(q) {
  const tutti = cerca(q), forti = tutti.filter(d => d.forza >= FORTE);
  const ris = forti.length ? forti : tutti;
  $("risultati").classList.remove("nascosto");
  $("titoloRisultati").textContent = ris.length ? `Disegni per «${q}»` : `«${q}»`;
  const g = $("grigliaRisultati");
  const schede = ris.map(d => scheda(d, d.fonte === "lucide" ? "disegno pronto" : "", () => apriRicalco(d)));
  const w = document.createElement("div"); w.className = "scheda";
  const b = document.createElement("button"); b.type = "button"; b.className = "tela nuovo";
  b.textContent = `Disegnalo nuovo: «${q}»`;
  b.addEventListener("click", () => generaEApri(q));
  w.append(b); schede.unshift(w);
  g.replaceChildren(...schede);
  $("nienteRisultati").classList.add("nascosto");
  $("proposta").classList.add("nascosto");
  $("risultati").scrollIntoView({ behavior: "smooth", block: "start" });
}
// soggetto che non c'è nella galleria: chiede «Lo disegno io?» e aspetta l'OK
let daDisegnare = "";
function proponi(q) {
  daDisegnare = q;
  $("risultati").classList.remove("nascosto");
  $("titoloRisultati").textContent = `«${q}»`;
  $("grigliaRisultati").replaceChildren();
  $("nienteRisultati").classList.add("nascosto");
  $("proposta").classList.remove("nascosto");
  $("risultati").scrollIntoView({ behavior: "smooth", block: "start" });
}
$("okDisegna").addEventListener("click", () => daDisegnare && generaEApri(daDisegnare));
function vai(q) { if (window.PC && PC.attivo()) return PC.cerca(q); if (cerca(q).some(d => d.forza >= FORTE)) mostraRisultati(q); else proponi(q); }
$("formCerca").addEventListener("submit", e => { e.preventDefault(); const q = $("soggetto").value.trim(); if (q) { $("soggetto").blur(); vai(q); } });

// voce: detta nel campo e poi esegue «poi»
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
function dettatura(mic, campo, poi) {
  if (!SR) return;
  mic.classList.remove("nascosto");
  let rec = null;
  mic.addEventListener("click", () => {
    if (rec) { rec.stop(); return; }
    rec = new SR(); rec.lang = "it-IT"; rec.interimResults = true;
    mic.classList.add("ascolta");
    rec.onresult = e => { campo.value = [...e.results].map(r => r[0].transcript).join(" "); if (e.results[e.results.length - 1].isFinal) rec.stop(); };
    rec.onend = () => { mic.classList.remove("ascolta"); rec = null; const q = campo.value.trim(); if (q) poi(q); };
    rec.onerror = () => { mic.classList.remove("ascolta"); };
    try { rec.start(); } catch { mic.classList.remove("ascolta"); rec = null; }
  });
}
dettatura($("mic"), $("soggetto"), vai);

// foto: un menu con «Scatta una foto» e «Carica una foto»
const touch = matchMedia("(pointer: coarse)").matches;
$("foto").addEventListener("click", () => $("menuFoto").classList.toggle("nascosto"));
$("chiudiMenuFoto").addEventListener("click", () => $("menuFoto").classList.add("nascosto"));
$("carica").addEventListener("click", () => { $("menuFoto").classList.add("nascosto"); $("sceltaFoto").click(); });
// sul telefono/iPad apre la fotocamera del sistema; sul computer la webcam dentro la pagina
$("scatta").addEventListener("click", () => { $("menuFoto").classList.add("nascosto"); touch ? $("scattaFoto").click() : apriWebcam(); });
async function fotoScelta(e) {
  const file = e.target.files && e.target.files[0];
  e.target.value = "";
  if (!file) return;
  let foto;
  try { foto = await riduciFoto(file); }
  catch { alert("Non riesco ad aprire questa foto. Prova con un'altra."); return; }
  if (window.PC && PC.attivo()) return PC.daFoto(foto);
  daFotoEApri(foto);
}
$("sceltaFoto").addEventListener("change", fotoScelta);
$("scattaFoto").addEventListener("change", fotoScelta);

let flusso = null;
async function apriWebcam() {
  try {
    flusso = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment", width: { ideal: 1920 } }, audio: false });
  } catch { $("scattaFoto").click(); return; }   // niente fotocamera: si sceglie un file
  $("video").srcObject = flusso;
  $("webcam").classList.remove("nascosto");
}
function chiudiWebcam() {
  try { flusso && flusso.getTracks().forEach(t => t.stop()); } catch {}
  flusso = null; $("video").srcObject = null;
  $("webcam").classList.add("nascosto");
}
$("chiudiWebcam").addEventListener("click", chiudiWebcam);
$("scattoWebcam").addEventListener("click", () => {
  const v = $("video");
  if (!v.videoWidth) return;
  const k = Math.min(1, 1024 / Math.max(v.videoWidth, v.videoHeight));
  const c = document.createElement("canvas");
  c.width = Math.round(v.videoWidth * k); c.height = Math.round(v.videoHeight * k);
  c.getContext("2d").drawImage(v, 0, 0, c.width, c.height);
  const foto = c.toDataURL("image/jpeg", 0.85).split(",")[1];
  chiudiWebcam();
  if (window.PC && PC.attivo()) return PC.daFoto(foto);
  daFotoEApri(foto);
});

/* ---------- archivio: tutti i disegni, 10 per pagina, dal più recente ---------- */
let paginaArchivio = 0, tuttiArchivio = null;
// i ~2000 disegni pronti, con il nome italiano quando c'è
let _pronti = null;
const PRONTI = () => _pronti || (_pronti = (window.ICONE || []).map(i => ({
  titolo: i.it[0] ? i.it[0][0].toUpperCase() + i.it[0].slice(1) : i.n.replace(/-/g, " "),
  vb: "0 0 24 24", tratti: i.d, fonte: "lucide"
})));
async function mostraArchivio(p) {
  paginaArchivio = Math.max(0, p);
  $("archivio").classList.remove("nascosto");
  $("archivio").scrollTop = 0;
  $("archivioVuoto").classList.add("nascosto");
  // prima i disegni fatti (dal più recente), poi tutti i disegni pronti della raccolta
  if (p === 0 || !tuttiArchivio) {
    let fatti = [];
    try { fatti = visibili(await caricaLibreria(500, 0)); } catch {}
    tuttiArchivio = [...visibili(preferiti), ...togliPreferiti([...fatti, ...PRONTI()])];
  }
  const tot = Math.ceil(tuttiArchivio.length / 10);
  paginaArchivio = Math.min(paginaArchivio, Math.max(0, tot - 1));
  const l = tuttiArchivio.slice(paginaArchivio * 10, paginaArchivio * 10 + 10);
  $("grigliaArchivio").replaceChildren(...l.map(d => d.fonte === "lucide"
    ? scheda(d, "Disegno pronto", () => apriRicalco(d))
    : scheda(d, quando(d.creato), () => apriRicalco({ ...d, giaInLibreria: true }))));
  $("archPrima").disabled = paginaArchivio === 0;
  $("archDopo").disabled = paginaArchivio >= tot - 1;
  $("archPagina").textContent = `Pagina ${paginaArchivio + 1} di ${tot}`;
  if (!l.length) { $("archivioVuoto").textContent = "Qui non ci sono altri disegni."; $("archivioVuoto").classList.remove("nascosto"); }
}
$("apriArchivio").addEventListener("click", () => mostraArchivio(0));
$("chiudiArchivio").addEventListener("click", () => $("archivio").classList.add("nascosto"));
$("archPrima").addEventListener("click", () => mostraArchivio(paginaArchivio - 1));
$("archDopo").addEventListener("click", () => mostraArchivio(paginaArchivio + 1));

/* ---------- conto alla rovescia mentre Gemini disegna: cifre a linea unica, con il tratto a mano libera ---------- */
const CIFRE = [
  ["M30 8 C48 8 54 30 54 50 C54 72 46 92 30 92 C14 92 6 72 6 50 C6 28 13 8 30 8 Z"],
  ["M16 26 L34 8 L34 92", "M18 92 L50 92"],
  ["M8 28 C10 12 22 6 32 6 C46 6 54 16 54 28 C54 46 36 60 8 92 L56 92"],
  ["M8 18 C14 8 24 6 32 6 C46 6 52 16 52 26 C52 38 42 46 28 46 C44 46 56 56 56 70 C56 84 44 94 30 94 C18 94 10 88 6 80"],
  ["M42 92 L42 8 L6 66 L56 66"],
  ["M52 8 L14 8 L10 44 C16 40 24 38 32 38 C46 38 56 50 56 64 C56 80 44 94 28 94 C18 94 10 88 6 82"],
  ["M48 12 C42 8 36 6 30 6 C14 6 6 30 6 56 C6 80 16 94 30 94 C44 94 54 82 54 68 C54 54 44 44 31 44 C18 44 8 54 6 62"],
  ["M6 8 L54 8 L24 92", "M18 50 L44 50"],
  ["M30 46 C16 46 10 36 10 26 C10 14 20 6 30 6 C40 6 50 14 50 26 C50 36 44 46 30 46 C14 46 6 58 6 70 C6 84 18 94 30 94 C42 94 54 84 54 70 C54 58 46 46 30 46 Z"],
  ["M54 38 C52 48 42 56 30 56 C16 56 6 46 6 32 C6 18 16 6 30 6 C46 6 54 20 54 40 C54 66 46 94 22 94 C16 94 12 92 8 88"]
];
function numeroDisegnato(n) {
  const cifre = String(n).split("").map(Number);
  const s = document.createElementNS(NS, "svg");
  s.setAttribute("viewBox", `-6 -6 ${cifre.length * 66 + 6} 112`); s.setAttribute("aria-hidden", "true");
  cifre.forEach((c, i) => {
    const g = document.createElementNS(NS, "g"); g.setAttribute("transform", `translate(${i * 66} 0)`);
    for (const d of CIFRE[c]) { const p = document.createElementNS(NS, "path"); p.setAttribute("d", aMano(d, 100)); g.append(p); }
    s.append(g);
  });
  return s;
}
function contoAllaRovescia(contenitore, da, testo) {
  const box = document.createElement("div"); box.className = "conto";
  const num = document.createElement("div"); num.className = "numero";
  const cap = document.createElement("p"); cap.textContent = testo;
  box.append(num, cap); contenitore.replaceChildren(box);
  let n = da;
  const passo = () => {
    if (n > 0) { num.replaceChildren(numeroDisegnato(n)); num.setAttribute("aria-label", n + " secondi"); }
    else cap.textContent = "Quasi pronto…";
    n--;
  };
  passo();
  const t = setInterval(passo, 1000);
  return () => clearInterval(t);
}

/* ---------- «torna com'era»: gli ultimi 5 stati visti, avanti e indietro ---------- */
// attuale(): stato di adesso; mostra(stato): lo rimette sullo schermo.
// tieni: se da uno stato vecchio si va altrove, quelli «dopo» restano tra i 5 (i disegni costano, non si perdono)
function storia(box, attuale, mostra, { tieni = false, quanti = 5 } = {}) {
  const [prima, avanti] = box.querySelectorAll("button");
  let passati = [], futuri = [], spento = false;
  const aggiorna = () => {
    box.classList.toggle("nascosto", spento || (!passati.length && !futuri.length));
    prima.disabled = !passati.length; avanti.disabled = !futuri.length;
  };
  const vai = (da, a) => { if (!da.length) return; const s = da.pop(); a.push(attuale()); mostra(s); aggiorna(); };
  prima.addEventListener("click", () => vai(passati, futuri));
  avanti.addEventListener("click", () => vai(futuri, passati));
  return {
    segna(stato) { passati = [...passati, ...(tieni ? futuri.reverse() : []), stato].slice(-quanti); futuri = []; aggiorna(); },
    azzera() { passati = []; futuri = []; aggiorna(); },
    spegni(si) { spento = si; aggiorna(); },
  };
}

/* ---------- anteprima dei disegni nuovi: si ricamano o si chiedono modifiche ---------- */
let corrente = null, base = null, lavoro = false;
function apriAnteprima(d) {
  base = corrente = d;
  $("titoloAnteprima").textContent = d.titolo;
  $("telaAnteprima").replaceChildren(svgDi(d, { linea: 3 }));
  $("vaiRicalca").disabled = false;
  $("modifica").value = "";
  $("anteprima").classList.remove("nascosto");
  $("anteprima").scrollTop = 0;
}
const storiaD = storia($("storiaDisegni"), () => base, apriAnteprima, { tieni: true });
async function produci(titolo, messaggio, fai, secondi = 20, cambia = false) {
  if (lavoro) return;
  lavoro = true;
  const prima = base;
  storiaD.spegni(true);
  base = corrente = null;
  if (titolo) $("titoloAnteprima").textContent = titolo;
  $("vaiRicalca").disabled = true;
  const st = document.createElement("div"); st.className = "stato";
  $("telaAnteprima").replaceChildren(st);
  const ferma = contoAllaRovescia(st, secondi, messaggio);
  $("anteprima").classList.remove("nascosto");
  $("anteprima").scrollTop = 0;
  try {
    const d = await fai();
    if (cambia && prima) storiaD.segna(prima); else storiaD.azzera();
    apriAnteprima({ ...d, giaInLibreria: false });   // in galleria solo quando si sceglie «Ricama»
  } catch (e) {
    ferma();
    st.textContent = e.message || "Qualcosa è andato storto. Riprova.";
    if (prima) { base = corrente = prima; $("vaiRicalca").disabled = false; setTimeout(() => { if (base === prima) apriAnteprima(prima); }, 2500); }
  }
  finally { ferma(); lavoro = false; storiaD.spegni(false); }
}
const generaEApri = (q, modifica = "", precedente = null) => produci(
  precedente ? "" : q,
  modifica ? "Lo sto cambiando" : "Sto disegnando",
  async () => ({ ...(await disegnaNuovo(q, modifica, precedente)), soggetto: q }), 20, !!precedente);
const daFotoEApri = (foto, modifica = "", precedente = null) => produci(
  precedente ? "" : "La tua foto",
  modifica ? "Lo sto cambiando" : "Sto disegnando la tua foto",
  () => disegnaDaFoto(foto, modifica, precedente), 10, !!precedente);
function chiediModifica(richiesta) {
  richiesta = richiesta.trim();
  if (!richiesta || !base) return;
  $("modifica").blur();
  if (base.fonte === "foto" && base.foto) daFotoEApri(base.foto, richiesta, base);
  else if (base.fonte === "foto") $("modifica").placeholder = "Per cambiarlo serve di nuovo la foto";
  else generaEApri(base.soggetto || base.titolo, richiesta, base);
}
$("formModifica").addEventListener("submit", e => { e.preventDefault(); chiediModifica($("modifica").value); });
document.querySelectorAll("#suggerimenti button").forEach(b => b.addEventListener("click", () => chiediModifica(b.dataset.m)));
dettatura($("micModifica"), $("modifica"), chiediModifica);
$("indietro").addEventListener("click", () => $("anteprima").classList.add("nascosto"));
// «Ricama»: il disegno è accettato, va nella galleria condivisa e si apre a schermo intero
function ricalcaAccettato() {
  if (!corrente || lavoro) return;
  const d = corrente;
  if (!d.giaInLibreria) {
    d.giaInLibreria = true;
    salvaInLibreria(d).then(mostraLibreria).catch(() => { d.giaInLibreria = false; });
  }
  apriRicalco(d);
}
$("vaiRicalca").addEventListener("click", ricalcaAccettato);
$("telaAnteprima").addEventListener("click", ricalcaAccettato);
// «Scarta»: il disegno non viene salvato da nessuna parte
$("scarta").addEventListener("click", () => {
  if (lavoro) return;
  base = corrente = null;
  storiaD.azzera();
  $("anteprima").classList.add("nascosto");
});

/* ---------- ricamo: il disegno a schermo intero ---------- */
// la tecnica la decide l'interruttore in alto: punto indietro (Ricamo) o margherita/catenella (Margherita)
const PUNTO_MM = { indietro: 3, margherita: 5 };
let punti = null;   // vista «Punti»: { linee, lato } del disegno aperto; null = si vede la linea
const mm = () => +$("lunghezza").value;
// quanti px è un millimetro su questo schermo: una stima, finché non si fa la taratura con la moneta
const PX_MM = () => { const v = +localStorage.getItem("pec-pxmm"); if (v > 2 && v < 12) return v;
  if (/iPhone/.test(navigator.userAgent)) return 6.04; return /iPad/.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform)) ? 5.2 : 4.4; };
let svgR = null, pos = { x: 0, y: 0 }, scala = 0.7, bloccato = false, wake = null;
let fermo = null;   // dopo OK: grandezza e posizione in px, che non cambiano più
const limita = v => Math.min(2.5, Math.max(0.15, v));
function aggiornaR() {
  const lato = fermo ? fermo.lato : Math.min(innerWidth, innerHeight) * scala;
  svgR.style.left = fermo ? fermo.x + "px" : ""; svgR.style.top = fermo ? fermo.y + "px" : "";
  svgR.style.width = svgR.style.height = lato + "px";
  svgR.style.transform = `translate(calc(-50% + ${pos.x}px), calc(-50% + ${pos.y}px))`;
  if (punti) disegnaPunti(lato);
  else svgR.querySelectorAll("path").forEach(p => p.style.strokeWidth = $("spessore").value + "px");
  if (parti) {   // il campo dei colori sta sopra le linee bianche e le tinge (moltiplica)
    const l = lato * parti.scala;
    parti.tela.style.width = parti.tela.style.height = l + "px";
    parti.tela.style.left = svgR.style.left; parti.tela.style.top = svgR.style.top; parti.tela.style.transform = svgR.style.transform;
  }
  const f = svgR.dataset.foto;
  if (f) {   // disegno da foto: la sfumatura porta la linea dell'immagine circa allo spessore scelto in px
    const manca = Math.max(0, +$("spessore").value - LINEA_FOTO * lato / 100);
    svgR.querySelector(`#${f} feGaussianBlur`).setAttribute("stdDeviation", (0.12 + Math.min(manca, 7) * 0.12 * 100 / lato).toFixed(3));
  }
}
// i punti hanno la lunghezza scelta in mm qualunque sia la grandezza del disegno: pizzicando se ne aggiungono o tolgono
function disegnaPunti(lato) {
  const k = punti.lato / lato, passo = mm() * PX_MM(), t = tecnica();
  const filo = Math.min(+$("spessore").value, passo * (t === "margherita" ? 0.1 : 0.4));
  const p = svgR.querySelector("path");
  p.setAttribute("d", PUNTI.tracciato(punti.linee, t, passo * k, filo * k, punti.lato, 70 * PX_MM() * k));
  p.style.strokeWidth = filo + "px";
}
function svgRicalco() {
  if (!punti) return svgDi(corrente, { linea: +$("spessore").value, ricalco: true });
  const s = document.createElementNS(NS, "svg"), p = document.createElementNS(NS, "path");
  s.setAttribute("viewBox", punti.vb); s.setAttribute("aria-hidden", "true");
  p.setAttribute("vector-effect", "non-scaling-stroke"); s.append(p);
  return s;
}
async function lineeDi(d) {
  if (d.img_id || d.img) return { vb: "0 0 100 100", lato: 100, linee: PUNTI.daImmagine(await telaDi(d)) };
  const vb = VB_OK.test(d.vb || "") ? d.vb : "0 0 24 24", lato = Math.max(+vb.split(" ")[2], +vb.split(" ")[3]);
  return { vb, lato, linee: PUNTI.daTratti(pulisci(d.tratti).map(t => aMano(t, lato)), lato) };
}
function segnaVista() {
  $("vistaLinea").setAttribute("aria-pressed", String(!punti)); $("vistaPunti").setAttribute("aria-pressed", String(!!punti));
  $("rigaPunti").classList.toggle("nascosto", !punti);
}
// Linea ↔ Punti: cambia solo il disegno, colori e posizione restano
async function mostraVista(conPunti) {
  const d = corrente;
  let p = null;
  if (conPunti) {
    try { p = d._linee || (d._linee = await lineeDi(d)); } catch {}
    if (d !== corrente || bloccato) return;
    if (!p || !p.linee.length) { alert("Non riesco a mostrare i punti di questo disegno."); return; }
  }
  punti = p; segnaVista();
  if (!svgR) return;
  const nuovo = svgRicalco(); svgR.replaceWith(nuovo); svgR = nuovo;
  pos === posato ? posa() : aggiornaR();
}
function scriviLunghezza() { $("lunghezzaMm").textContent = String(mm()).replace(".", ",") + " mm"; }
function preparaTecnica() {
  const t = tecnica(), v = +localStorage.getItem("pec-mm-" + t);
  $("lunghezza").value = v >= 2 && v <= 12 ? v : PUNTO_MM[t];
  scriviLunghezza(); punti = null; segnaVista();
}
$("vistaLinea").addEventListener("click", () => punti && mostraVista(false));
$("vistaPunti").addEventListener("click", () => !punti && mostraVista(true));
$("lunghezza").addEventListener("input", () => { scriviLunghezza(); try { localStorage.setItem("pec-mm-" + tecnica(), mm()); } catch {} if (svgR && punti) aggiornaR(); });
// taratura: il cerchio deve essere grande come una moneta da 1 euro (23,25 mm)
const MONETA = 23.25;
const cerchioMoneta = () => { $("moneta").style.width = $("moneta").style.height = $("misuraMoneta").value + "px"; };
$("tara").addEventListener("click", () => { $("misuraMoneta").value = PX_MM() * MONETA; cerchioMoneta(); $("taratura").classList.remove("nascosto"); });
$("misuraMoneta").addEventListener("input", cerchioMoneta);
$("taraNo").addEventListener("click", () => $("taratura").classList.add("nascosto"));
$("taraOk").addEventListener("click", () => { try { localStorage.setItem("pec-pxmm", $("misuraMoneta").value / MONETA); } catch {} $("taratura").classList.add("nascosto"); if (svgR) aggiornaR(); });

function apriRicalco(d) {
  if (d !== corrente) base = d;
  if (d !== disegnoC) { disegnoC = d; parti = ultimiColori = null; storiaC.azzera(); }
  corrente = d;
  pos = { x: 0, y: 0 }; scala = 0.7;
  preparaTecnica();
  mostraOutline();
  $("ricalco").classList.remove("nascosto");
  $("comandi").classList.remove("nascosto"); $("annulla").classList.remove("nascosto");
  $("blocco").classList.add("nascosto"); $("fatto").classList.add("nascosto");
  posa();
  if (d.colori) mostraColori();   // salvato a colori: si riapre a colori
}
// disegno intero al centro della parte libera, sopra i comandi (finché non lo si sposta o ingrandisce a mano)
let posato = null;
function posa() {
  const h = $("comandi").offsetHeight;
  scala = limita(Math.min(0.7, (innerHeight - h - 16) / Math.min(innerWidth, innerHeight)));
  pos = { x: 0, y: -h / 2 };
  posato = pos;
  aggiornaR();
}

/* outline bianco, oppure outline a colori diviso in parti (contorni.js): si tocca una parte e si sceglie il colore */
let giroColori = 0;   // cambia a ogni scelta: una risposta arrivata tardi non copre il disegno nuovo
let parti = null;     // { tela, div, colori, scelta, scala, chiave }
const LATO_PNG = 1024, MARGINE_PNG = 0.07;
let ultimiColori = null, disegnoC = null;   // i colori lasciati passando all'outline bianco, e di quale disegno sono
const statoColori = () => ({ ...parti, colori: parti.colori.slice(), scelta: -1 });
const storiaC = storia($("storiaColori"), statoColori, s => { montaColori(s); coloriCambiati(); });
// le parti scelte su questo dispositivo: «Altre parti» fatto da altri non le cambia
const chiaveParti = d => {
  let n = 0; const t = d.img_id || JSON.stringify(d.tratti || []);
  for (let i = 0; i < t.length; i++) n = (Math.imul(n, 31) + t.charCodeAt(i)) >>> 0;
  return "pec-parti-" + n.toString(36) + "-" + t.length;
};
function montaColori(s) {
  svgR = svgRicalco();
  parti = { ...s, colori: s.colori.slice(), scelta: -1 };
  ultimiColori = null;
  $("palco").replaceChildren(svgR, parti.tela);
  segnaTipo(true);
  scegliParte(-1);
  pos === posato ? posa() : aggiornaR();
}
function segnaTipo(colori, attesa = false) {
  $("tipoOutline").setAttribute("aria-pressed", String(!colori)); $("tipoColori").setAttribute("aria-pressed", String(colori));
  $("strumentiColori").classList.toggle("nascosto", !colori || attesa);
  $("notaRicalco").classList.toggle("nascosto", colori);
  $("ok").disabled = attesa;
  storiaC.spegni(!colori || attesa);
}
function mostraOutline() {
  giroColori++;
  if (parti) ultimiColori = statoColori();
  parti = null;
  svgR = svgRicalco();
  $("palco").replaceChildren(svgR);
  segnaTipo(false);
  aggiornaR();
}
const caricaImg = url => new Promise((ok, no) => { const i = new Image(); i.crossOrigin = "anonymous"; i.onload = () => ok(i); i.onerror = no; i.src = url; });
// il disegno come PNG, linee nere su bianco; quelli a tratti lasciano un margine attorno
async function telaDi(d) {
  const c = document.createElement("canvas"); c.width = c.height = LATO_PNG;
  const x = c.getContext("2d", { willReadFrequently: true }); x.fillStyle = "#fff"; x.fillRect(0, 0, LATO_PNG, LATO_PNG);
  if (d.img_id || d.img) x.drawImage(await caricaImg(urlImmagine(d)), 0, 0, LATO_PNG, LATO_PNG);
  else {
    const [vx, vy, vw, vh] = (VB_OK.test(d.vb || "") ? d.vb : "0 0 24 24").split(" ").map(Number);
    const L = Math.max(vw, vh), k = LATO_PNG * (1 - 2 * MARGINE_PNG) / L;
    x.save(); x.translate(LATO_PNG / 2, LATO_PNG / 2); x.scale(k, k); x.translate(-(vx + vw / 2), -(vy + vh / 2));
    x.strokeStyle = "#000"; x.lineCap = x.lineJoin = "round"; x.lineWidth = 9 / k;
    for (const t of pulisci(d.tratti)) x.stroke(new Path2D(aMano(t, L)));
    x.restore();
  }
  return c;
}
const pixelDi = c => c.getContext("2d").getImageData(0, 0, LATO_PNG, LATO_PNG).data;
const caricaMappa = id => caricaImg(BASE_SERVER + "/immagine/" + id);
function dividiDa(linee, img) {
  const mappa = document.createElement("canvas"); mappa.width = mappa.height = LATO_PNG;
  mappa.getContext("2d", { willReadFrequently: true }).drawImage(img, 0, 0, LATO_PNG, LATO_PNG);
  return CONTORNI.dividi(pixelDi(linee), pixelDi(mappa), LATO_PNG);
}
const scalaCampo = d => d.img_id || d.img ? 1 : 1 / (1 - 2 * MARGINE_PNG);

/* disegni a colori nella galleria: { mappa: id dell'immagine che dice le parti, colori: un colore per parte } */
const campi = new Map();   // miniature già calcolate
let filaCampi = Promise.resolve();   // una alla volta, per non bloccare lo schermo
const firmaColori = c => c.mappa + c.colori.join("").toLowerCase();
function campoPiccolo(d) {
  const k = chiaveParti(d) + firmaColori(d.colori);
  if (!campi.has(k)) {
    const p = filaCampi.then(async () => {
      const div = dividiDa(await telaDi(d), await caricaMappa(d.colori.mappa));
      const grande = document.createElement("canvas"), c = document.createElement("canvas"); c.width = c.height = 320;
      CONTORNI.dipingi(grande, div, d.colori.colori.length === div.colori.length ? d.colori.colori : div.colori);
      c.getContext("2d").drawImage(grande, 0, 0, 320, 320);
      return c;
    });
    p.catch(() => campi.delete(k));
    filaCampi = p.catch(() => {}).then(() => new Promise(r => setTimeout(r, 20)));
    campi.set(k, p);
  }
  return campi.get(k);
}
function coloraScheda(tela, d) {   // finché non è pronta si vede l'outline bianco
  campoPiccolo(d).then(sorgente => {
    const c = document.createElement("canvas"); c.width = c.height = 320; c.className = "campo-colori";
    c.style.width = c.style.height = 72 * scalaCampo(d) + "%";
    c.getContext("2d").drawImage(sorgente, 0, 0);
    tela.classList.add("a-colori"); tela.append(c);
  }).catch(() => {});
}
// con OK il disegno a colori è accettato: va nei «Disegni fatti» (ogni combinazione di colori una volta sola)
const coloriSalvati = new Set();
function salvaAColori() {
  const d = corrente, colori = { mappa: parti.id, colori: parti.colori.slice() }, k = chiaveParti(d) + firmaColori(colori);
  if (coloriSalvati.has(k) || (d.colori && firmaColori(d.colori) === firmaColori(colori))) return;
  coloriSalvati.add(k);
  salvaInLibreria({ ...d, fonte: "a colori", colori }).then(mostraLibreria).catch(() => coloriSalvati.delete(k));
}

async function mostraColori(rifai = false) {
  const giro = ++giroColori, d = corrente;
  if (!rifai && ultimiColori) return montaColori(ultimiColori);
  const prima = rifai && parti ? statoColori() : null;
  ultimiColori = prima;
  segnaTipo(true, true);
  const st = document.createElement("div"); st.className = "stato attesa-colori";
  svgR = null; parti = null; $("palco").replaceChildren(st);
  // parti già note (disegno salvato a colori, o già aperto qui): si caricano subito, senza conto alla rovescia
  let nota = "";
  if (!rifai) { nota = d.colori?.mappa || ""; if (!nota) try { nota = localStorage.getItem(chiaveParti(d)) || ""; } catch {} }
  if (!/^[a-f0-9-]{36}$/.test(nota)) nota = "";
  const ferma = nota ? () => {} : contoAllaRovescia(st, 15, rifai ? "Cerco altre parti" : "Divido il disegno in parti");
  try {
    const linee = await telaDi(d);
    const chiedi = async () => {
      const r = await fetch(BASE_SERVER + "/contorni", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ disegno: linee.toDataURL("image/png").split(",")[1], soggetto: d.titolo, rifai, ...(d.img_id ? { img_id: d.img_id } : { tratti: d.tratti }) }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.img_id) throw new Error(j.errore || "I colori non sono venuti. Riprova.");
      return j.img_id;
    };
    let id = nota, img = null;
    if (id) try { img = await caricaMappa(id); } catch {}
    if (!img) { id = await chiedi(); img = await caricaMappa(id); }
    if (giro !== giroColori) return;
    const div = dividiDa(linee, img);
    if (!div) throw new Error("I colori non sono venuti. Riprova.");
    const chiave = "pec-colori-" + id;
    let colori = div.colori.slice();
    if (d.colori && d.colori.mappa === id && d.colori.colori.length === colori.length) colori = d.colori.colori.slice();
    else try { const miei = JSON.parse(localStorage.getItem(chiave)); if (Array.isArray(miei) && miei.length === colori.length && miei.every(c => /^#[0-9a-f]{6}$/i.test(c))) colori = miei; } catch {}
    const tela = document.createElement("canvas"); tela.className = "campo-colori";
    if (prima) storiaC.segna(prima);
    montaColori({ tela, div, colori, scelta: -1, scala: scalaCampo(d), chiave, id });
    if (rifai) ricordaParti();
  } catch (e) {
    if (giro !== giroColori) return;
    ferma();
    st.textContent = e.name === "Error" ? e.message : "I colori non sono venuti. Controlla la connessione e riprova.";
    setTimeout(() => { if (giro === giroColori) prima ? montaColori(prima) : mostraOutline(); }, 3000);
  } finally { ferma(); }
}
function scegliParte(i) {
  parti.scelta = i;
  CONTORNI.dipingi(parti.tela, parti.div, parti.colori, i);
  $("aiutoColori").textContent = i < 0 ? "Tocca una parte del disegno per cambiarle colore" : "Ora scegli il colore di questa parte";
  $("paletta").classList.toggle("nascosto", i < 0); $("tuttiColori").classList.toggle("nascosto", i >= 0);
  document.querySelectorAll("#paletta button").forEach(b => b.setAttribute("aria-pressed", String(i >= 0 && b.dataset.c.toLowerCase() === parti.colori[i].toLowerCase())));
}
const ricordaParti = () => { try { localStorage.setItem(chiaveParti(corrente), parti.id); } catch {} };
function coloriCambiati() { try { localStorage.setItem(parti.chiave, JSON.stringify(parti.colori)); } catch {} ricordaParti(); scegliParte(parti.scelta); }
// tocco sullo schermo: la parte con la linea più vicina al dito (di nuovo sulla stessa, o lontano: nessuna)
function toccaParte(x, y) {
  const r = parti.tela.getBoundingClientRect(), n = parti.div.n, a = Math.floor((x - r.left) / r.width * n), b = Math.floor((y - r.top) / r.height * n);
  const i = a < 0 || b < 0 || a >= n || b >= n ? -1 : parti.div.campo[b * n + a];
  scegliParte(i === parti.scelta ? -1 : i);
}
$("paletta").replaceChildren(...CONTORNI.SCELTA.map(c => {
  const b = document.createElement("button"); b.type = "button"; b.dataset.c = c; b.style.background = c; b.setAttribute("aria-label", "Colore " + c);
  b.addEventListener("click", () => { if (!parti || parti.scelta < 0 || parti.colori[parti.scelta].toLowerCase() === c.toLowerCase()) return; storiaC.segna(statoColori()); parti.colori[parti.scelta] = c; coloriCambiati(); });
  return b;
}));
// colori a caso, senza ripetere quello che la parte ha già
$("altriColori").addEventListener("click", () => {
  if (!parti) return;
  storiaC.segna(statoColori());
  const vivi = CONTORNI.SCELTA.slice(2);
  parti.colori = parti.colori.map(c => { const v = vivi.filter(x => x !== c); return v[Math.floor(Math.random() * v.length)]; });
  parti.scelta = -1; coloriCambiati();
});
$("altreParti").addEventListener("click", () => mostraColori(true));
$("tipoOutline").addEventListener("click", mostraOutline);
$("tipoColori").addEventListener("click", () => { if ($("tipoColori").getAttribute("aria-pressed") !== "true") mostraColori(); });
$("spessore").addEventListener("input", () => svgR && aggiornaR());
const inPiedi = () => innerHeight > innerWidth;
const fissa = lato => { fermo = { lato, x: innerWidth / 2, y: innerHeight / 2, inPiedi: inPiedi() }; };
addEventListener("resize", () => {
  if (!svgR) return;
  // dopo OK la finestra può cambiare (schermo intero, barre di Safari) ma il disegno resta fermo;
  // solo se si gira il dispositivo lo si ricentra, sempre della stessa grandezza
  if (fermo && fermo.inPiedi !== inPiedi()) fissa(fermo.lato);
  aggiornaR();
});

// dita sullo schermo, solo prima di OK: uno sposta, due pizzicano per la grandezza.
// Dopo OK nessun tocco ha effetto (tranne «Fatto» tenuto premuto): mentre si segue il disegno non si muove.
const R = $("ricalco"), dita = new Map();
let gesto = null;
function nuovoGesto() {
  const p = [...dita.values()];
  if (p.length === 1) return { n: 1, x: p[0].x, y: p[0].y, pos: { ...pos } };
  if (p.length === 2) {
    const [a, b] = p;
    return { n: 2, d: Math.hypot(a.x - b.x, a.y - b.y) || 1, cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2, pos: { ...pos }, scala };
  }
  return null;
}
R.addEventListener("pointerdown", e => {
  if (bloccato || e.target.closest("button, input, label")) return;
  dita.set(e.pointerId, { x: e.clientX, y: e.clientY });
  try { R.setPointerCapture(e.pointerId); } catch {}
  gesto = nuovoGesto();
});
R.addEventListener("pointermove", e => {
  const q = dita.get(e.pointerId);
  if (!q) return;
  q.x = e.clientX; q.y = e.clientY;
  const p = [...dita.values()];
  if (!svgR || !gesto || p.length !== gesto.n) return;
  if (gesto.n === 1 && parti && !gesto.mosso && Math.hypot(p[0].x - gesto.x, p[0].y - gesto.y) < 8) return;   // forse è un tocco
  gesto.mosso = true;
  if (gesto.n === 1) pos = { x: gesto.pos.x + p[0].x - gesto.x, y: gesto.pos.y + p[0].y - gesto.y };
  else {
    const [a, b] = p;
    scala = limita(gesto.scala * Math.hypot(a.x - b.x, a.y - b.y) / gesto.d);
    pos = { x: gesto.pos.x + (a.x + b.x) / 2 - gesto.cx, y: gesto.pos.y + (a.y + b.y) / 2 - gesto.cy };
  }
  aggiornaR();
});
const staccaDito = e => {
  if (!dita.delete(e.pointerId)) return;
  if (parti && e.type === "pointerup" && gesto && gesto.n === 1 && !gesto.mosso && !gesto.resto) toccaParte(gesto.x, gesto.y);
  gesto = nuovoGesto();
  if (gesto) gesto.resto = true;   // dito rimasto dopo un pizzico: non è un tocco
};
["pointerup", "pointercancel"].forEach(ev => R.addEventListener(ev, staccaDito));
// sul Mac: pizzico del trackpad o rotella per provare la grandezza
R.addEventListener("wheel", e => { if (bloccato || !svgR) return; e.preventDefault(); scala = limita(scala * Math.exp(-e.deltaY * 0.002)); posato = null; aggiornaR(); }, { passive: false });

function chiudiRicalco() {
  sblocca();
  giroColori++;   // se stava colorando, il risultato non serve più
  dita.clear(); gesto = null;
  $("ricalco").classList.add("nascosto");
}
$("annulla").addEventListener("click", chiudiRicalco);

// blocco del touch
// nel ricamo il pizzico deve cambiare la grandezza del disegno, non fare lo zoom della pagina di Safari
const inRicalco = () => !$("ricalco").classList.contains("nascosto");
const ferma = e => {
  if (bloccato && !$("fatto").contains(e.target)) e.preventDefault();
  else if (inRicalco() && (e.type.startsWith("gesture") || e.type === "dblclick" || (e.touches && e.touches.length > 1))) e.preventDefault();
};
for (const ev of ["touchstart", "touchmove", "touchend", "gesturestart", "gesturechange", "contextmenu", "dblclick", "wheel"])
  document.addEventListener(ev, ferma, { passive: false, capture: true });

async function blocca() {
  if (!svgR) return;
  if (parti) { scegliParte(-1); salvaAColori(); }
  storiaC.spegni(true);
  bloccato = true;
  dita.clear(); gesto = null;
  fissa(Math.min(innerWidth, innerHeight) * scala); aggiornaR();
  $("comandi").classList.add("nascosto"); $("annulla").classList.add("nascosto");
  $("blocco").classList.remove("nascosto"); $("fatto").classList.remove("nascosto");
  try { const el = document.documentElement; await (el.requestFullscreen ? el.requestFullscreen() : el.webkitRequestFullscreen && el.webkitRequestFullscreen()); } catch {}
  try { wake = await navigator.wakeLock?.request("screen"); } catch {}
}
function sblocca() {
  bloccato = false; fermo = null;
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
    const d = corrente, colorato = !!parti;
    if (colorato) salvaAColori();   // se con OK non era riuscito
    chiudiRicalco();
    $("anteprima").classList.add("nascosto");
    if (d && !d.giaInLibreria && !colorato) { try { await salvaInLibreria(d); } catch {} }
    $("soggetto").value = ""; $("risultati").classList.add("nascosto");
    scrollTo(0, 0);
    mostraLibreria();
  }, 3000);
});
["pointerup", "pointerleave", "pointercancel"].forEach(ev => fatto.addEventListener(ev, annullaPressione));

/* ---------- avvio ---------- */
mettiIcone();
if (CFG.codice) $("linkCodice").href = CFG.codice;
mostraLibreria();
setInterval(() => { if (CONDIVISA && !document.hidden && $("ricalco").classList.contains("nascosto")) mostraLibreria(); }, 60000);
// quello che serve a puntocroce.js
window.PEC = { storia, $, CFG, quando, urlImmagine, corrente: () => corrente };
}
