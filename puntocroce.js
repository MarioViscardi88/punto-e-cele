// Punto e Cele — schemi a punto croce.
// Un'immagine (fatta da Gemini a colori piatti, una foto o un disegno del ricamo) diventa una griglia di quadretti
// con i colori dei fili DMC (e l'Anchor più simile). Usa da app.js: $, NS, icona, mettiIcone, svgDi, urlImmagine,
// riduciFoto, contoAllaRovescia, quando, CFG.
"use strict";

const PC = (() => {
  const { $, storia, CFG, quando, urlImmagine } = window.PEC;
  const SERVER = (CFG.supabaseUrl || "").replace(/\/$/, "");
  const LETTERE = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  const SIMBOLI = "●▲■◆★✚✕○△□◇☆♥♦♣♠▼◀▶✿✱⬢#%@&$=+~?ABCDEFGHJKLMNPRSTUVWXYZ";
  const TESSUTI = [
    { n: "Aida 11", c: 11 }, { n: "Aida 14", c: 14 }, { n: "Aida 16", c: 16 }, { n: "Aida 18", c: 18 },
    { n: "Lino 28 (su 2 fili)", c: 14 }, { n: "Lino 32 (su 2 fili)", c: 16 }, { n: "Lino 36 (su 2 fili)", c: 18 },
  ];
  const FILI = (window.FILI || []).filter(f => f.d !== "B5200");
  const perNumero = Object.fromEntries((window.FILI || []).map(f => [f.d, f]));

  /* ---------- colori: confronto nello spazio Lab (vicino a come li vede l'occhio) ---------- */
  const lin = c => (c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  const ft = v => v > 0.008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116;
  function lab(r, g, b) {
    r = lin(r); g = lin(g); b = lin(b);
    const x = ft((r * 0.4124 + g * 0.3576 + b * 0.1805) / 0.95047), y = ft(r * 0.2126 + g * 0.7152 + b * 0.0722), z = ft((r * 0.0193 + g * 0.1192 + b * 0.9505) / 1.08883);
    return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
  }
  const hexRgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  FILI.forEach(f => f.lab = lab(...hexRgb(f.h)));
  const d2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
  const filoVicino = (L, tra = FILI) => { let m = tra[0], dm = Infinity; for (const f of tra) { const d = d2(L, f.lab); if (d < dm) { dm = d; m = f; } } return m; };

  /* ---------- immagine → schema ---------- */
  const caricaImmagine = src => new Promise((ok, ko) => { const i = new Image(); i.crossOrigin = "anonymous"; i.onload = () => ok(i); i.onerror = ko; i.src = src; });
  // pixel dell'immagine (max 512 px), con il riquadro del soggetto (senza il bianco intorno)
  function pixel(img) {
    const k = Math.min(1, 512 / Math.max(img.naturalWidth || img.width, img.naturalHeight || img.height));
    const w = Math.round((img.naturalWidth || img.width) * k), h = Math.round((img.naturalHeight || img.height) * k);
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const x = c.getContext("2d", { willReadFrequently: true }); x.fillStyle = "#fff"; x.fillRect(0, 0, w, h); x.drawImage(img, 0, 0, w, h);
    const d = x.getImageData(0, 0, w, h).data;
    let x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (let y = 0; y < h; y++) for (let xx = 0; xx < w; xx++) {
      const i = (y * w + xx) * 4;
      if (!(d[i] > 235 && d[i + 1] > 235 && d[i + 2] > 235)) { if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    }
    if (x1 < 0) { x0 = 0; y0 = 0; x1 = w - 1; y1 = h - 1; }
    return { d, w, h, box: [x0, y0, x1 + 1, y1 + 1] };
  }
  // k-means sui colori del soggetto → K colori → filo DMC più vicino a ciascuno
  function sceltaFili(pix, K) {
    const camp = [];
    const passo = Math.max(1, Math.floor(Math.sqrt(pix.w * pix.h / 6000)));
    for (let y = pix.box[1]; y < pix.box[3]; y += passo) for (let x = pix.box[0]; x < pix.box[2]; x += passo) {
      const i = (y * pix.w + x) * 4, r = pix.d[i], g = pix.d[i + 1], b = pix.d[i + 2];
      if (r > 235 && g > 235 && b > 235) continue;
      camp.push(lab(r, g, b));
    }
    if (!camp.length) return [perNumero["310"]];
    let cen = [camp[Math.floor(Math.random() * camp.length)]];
    while (cen.length < Math.min(K, camp.length)) {   // k-means++: centri iniziali lontani tra loro
      let tot = 0; const dd = camp.map(p => { const m = Math.min(...cen.map(c => d2(p, c))); tot += m; return m; });
      let r = Math.random() * tot, i = 0; while ((r -= dd[i]) > 0 && i < dd.length - 1) i++;
      cen.push(camp[i]);
    }
    for (let it = 0; it < 10; it++) {
      const s = cen.map(() => [0, 0, 0, 0]);
      for (const p of camp) { let m = 0, dm = Infinity; cen.forEach((c, j) => { const d = d2(p, c); if (d < dm) { dm = d; m = j; } }); const t = s[m]; t[0] += p[0]; t[1] += p[1]; t[2] += p[2]; t[3]++; }
      cen = s.map((t, j) => t[3] ? [t[0] / t[3], t[1] / t[3], t[2] / t[3]] : cen[j]);
    }
    const fili = [];
    for (const c of cen) { const f = filoVicino(c); if (!fili.includes(f)) fili.push(f); }
    return fili;
  }
  // griglia: ogni quadretto prende il filo più frequente tra i suoi pixel; vuoto se è quasi tutto bianco
  function griglia(pix, W, fili, soglia = 0.55) {
    const [x0, y0, x1, y1] = pix.box, bw = x1 - x0, bh = y1 - y0;
    const H = Math.max(5, Math.round(W * bh / bw));
    const cel = new Array(W * H).fill(-1);
    const cache = new Map();
    for (let gy = 0; gy < H; gy++) for (let gx = 0; gx < W; gx++) {
      const ax = x0 + gx * bw / W, bx = x0 + (gx + 1) * bw / W, ay = y0 + gy * bh / H, by = y0 + (gy + 1) * bh / H;
      const voti = new Map(); let bianchi = 0, tot = 0;
      const sx = Math.max(1, (bx - ax) / 6), sy = Math.max(1, (by - ay) / 6);
      for (let y = ay + sy / 2; y < by; y += sy) for (let x = ax + sx / 2; x < bx; x += sx) {
        const i = ((y | 0) * pix.w + (x | 0)) * 4, r = pix.d[i], g = pix.d[i + 1], b = pix.d[i + 2];
        tot++;
        if (r > 235 && g > 235 && b > 235) { bianchi++; continue; }
        const key = (r >> 3) << 10 | (g >> 3) << 5 | (b >> 3);
        let j = cache.get(key);
        if (j === undefined) { const f = filoVicino(lab(r, g, b), fili); j = fili.indexOf(f); cache.set(key, j); }
        voti.set(j, (voti.get(j) || 0) + 1);
      }
      if (!tot || bianchi / tot > soglia) continue;
      let m = -1, vm = 0; for (const [j, v] of voti) if (v > vm) { vm = v; m = j; }
      cel[gy * W + gx] = m;
    }
    pulisci(cel, W, H);
    return { w: W, h: H, cel };
  }
  // toglie i punti isolati (un quadretto da solo di un colore diverso da tutti i vicini)
  function pulisci(cel, W, H) {
    const copia = cel.slice();
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const v = copia[y * W + x]; if (v < 0) continue;
      const vic = [];
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < W && Y < H) vic.push(copia[Y * W + X]); }
      if (vic.length && !vic.includes(v)) {
        const n = new Map(); vic.forEach(u => n.set(u, (n.get(u) || 0) + 1));
        const [best, cnt] = [...n].sort((a, b) => b[1] - a[1])[0];
        if (cnt >= 3) cel[y * W + x] = best;
      }
    }
  }
  // togli i fili che non sono rimasti in nessun quadretto
  function compatta(s) {
    const usati = [...new Set(s.cel.filter(v => v >= 0))].sort((a, b) => a - b);
    const mappa = new Map(usati.map((v, i) => [v, i]));
    return { ...s, fili: usati.map(v => s.fili[v]), cel: s.cel.map(v => v < 0 ? -1 : mappa.get(v)) };
  }

  // disegno a linea (tracciati o immagine bianca su nero) → immagine nera su bianco, per lo schema a un colore
  async function immagineDaDisegno(dis, lato = 768, spessorePx = 18) {
    const c = document.createElement("canvas"); c.width = c.height = lato;
    const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, lato, lato);
    if (dis.img_id) {
      const img = await caricaImmagine(urlImmagine(dis));
      x.drawImage(img, 0, 0, lato, lato);
      if (spessorePx > 0) {   // ingrossa le linee scure dell'immagine
        const tmp = document.createElement("canvas"); tmp.width = tmp.height = lato;
        const t = tmp.getContext("2d"); t.drawImage(c, 0, 0);
        x.globalCompositeOperation = "darken";
        const r = Math.round(spessorePx / 6);
        for (let dx = -r; dx <= r; dx += Math.max(1, r)) for (let dy = -r; dy <= r; dy += Math.max(1, r)) x.drawImage(tmp, dx, dy);
        x.globalCompositeOperation = "source-over";
      }
    } else {
      const vb = (dis.vb || "0 0 24 24").split(/\s+/).map(Number);
      const k = lato * 0.86 / Math.max(vb[2], vb[3]);
      x.translate(lato * 0.07 - vb[0] * k, lato * 0.07 - vb[1] * k); x.scale(k, k);
      x.strokeStyle = "#000"; x.lineCap = "round"; x.lineJoin = "round"; x.lineWidth = spessorePx / k;
      for (const d of dis.tratti || []) { try { x.stroke(new Path2D(d)); } catch {} }
    }
    return c;
  }

  /* ---------- schema corrente ---------- */
  let S = null;   // {titolo, w, h, cel:[indice filo | -1], fili:[filo], img_id, fonte, id?, salvato}
  let sorgente = null;   // {tipo: "immagine"|"linea", img (canvas o Image), dis?}
  let vista = "entrambi", modo = "ricama", pennello = 0, fatti = new Set();
  const opz = { larghezza: 60, colori: 12, tessuto: 1, coloreLinea: "310" };

  function calcola() {
    if (!sorgente) return;
    const pix = pixel(sorgente.img);
    let s;
    if (sorgente.tipo === "linea") {
      const f = perNumero[opz.coloreLinea] || perNumero["310"];
      s = griglia(pix, opz.larghezza, [f], 0.84);
      s.fili = [f];
    } else {
      if (!sorgente.fili || sorgente.nColori !== opz.colori) { sorgente.fili = sceltaFili(pix, opz.colori); sorgente.nColori = opz.colori; }
      s = griglia(pix, opz.larghezza, sorgente.fili, sorgente.tipo === "schema" ? 0.5 : 0.55); s.fili = sorgente.fili;
    }
    s = compatta(s);
    S = { ...S, ...s, salvato: false, id: undefined, mis: misAdesso() };
    fatti = new Set();
    disegnaTutto();
  }

  /* ---------- «torna com'era»: gli ultimi 5 schemi visti ---------- */
  const misAdesso = () => ({ larghezza: opz.larghezza, colori: opz.colori, coloreLinea: opz.coloreLinea });
  const statoSchema = () => ({ S: { ...S, cel: S.cel.slice() }, sorgente: sorgente && { ...sorgente }, mis: S.mis || misAdesso(), fatti: new Set(fatti), richiesta: ultimaRichiesta });
  const storiaS = storia($("storiaSchema"), statoSchema, s => {
    S = { ...s.S, cel: s.S.cel.slice() }; sorgente = s.sorgente && { ...s.sorgente }; fatti = new Set(s.fatti); ultimaRichiesta = s.richiesta;
    Object.assign(opz, s.mis); if (pennello >= S.fili.length) pennello = 0;
    $("pcLarghezza").value = $("pcLarghezzaN").textContent = opz.larghezza; $("pcColori").value = $("pcColoriN").textContent = opz.colori; $("pcColoreLinea").value = opz.coloreLinea;
    salvaFatti(); disegnaTutto();
  });

  /* ---------- codifica per il server: una lettera per quadretto ---------- */
  const codifica = s => s.cel.map(v => v < 0 ? "." : LETTERE[v]).join("");
  const decodifica = r => ({ titolo: r.titolo, w: r.w, h: r.h, fili: r.colori.map(n => perNumero[n] || { d: n, n: "?", h: "#888888", a: "" }),
    cel: [...r.celle].map(ch => ch === "." ? -1 : LETTERE.indexOf(ch)), img_id: r.img_id, id: r.id, creato: r.creato, salvato: true });

  /* ---------- server ---------- */
  async function chiediImmagine(corpo) {
    const r = await fetch(SERVER + "/punto-croce", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ colori: opz.colori, ...corpo }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.errore || "Lo schema non è venuto. Riprova.");
    return j;
  }
  async function caricaSchemi(lim = 500, off = 0) {
    const r = await fetch(`${SERVER}/rest/v1/schemi?limit=${lim}&offset=${off}`);
    if (!r.ok) throw new Error("schemi " + r.status);
    return (await r.json()).map(decodifica);
  }
  async function salva() {
    const corpo = { titolo: S.titolo, w: S.w, h: S.h, colori: S.fili.map(f => f.d), celle: codifica(S), ...(S.img_id ? { img_id: S.img_id } : {}) };
    const r = await fetch(SERVER + "/rest/v1/schemi", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corpo) });
    if (!r.ok) throw new Error("salvataggio");
    const j = await r.json(); S.id = j.id; S.salvato = true;
    const vecchi = localStorage.getItem("pc-fatti-nuovo"); if (vecchi) { localStorage.setItem("pc-fatti-" + S.id, vecchi); localStorage.removeItem("pc-fatti-nuovo"); }
  }

  /* ---------- miniatura di uno schema ---------- */
  function miniatura(s, lato = 300) {
    const c = document.createElement("canvas"); c.width = c.height = lato; c.className = "mini-pc";
    const x = c.getContext("2d"); x.fillStyle = "#f7f2e8"; x.fillRect(0, 0, lato, lato);
    const k = lato * 0.9 / Math.max(s.w, s.h), ox = (lato - s.w * k) / 2, oy = (lato - s.h * k) / 2;
    s.cel.forEach((v, i) => { if (v < 0) return; x.fillStyle = s.fili[v].h; x.fillRect(ox + (i % s.w) * k, oy + Math.floor(i / s.w) * k, Math.ceil(k), Math.ceil(k)); });
    return c;
  }

  /* ---------- visualizzatore: canvas con zoom, numeri ogni 10, segna fatti, modifica a mano ---------- */
  let cv, ctx, z = 12, ox = 0, oy = 0;
  const MARG = 26;   // spazio per i numeri
  function adatta() {
    const r = cv.getBoundingClientRect();
    z = Math.max(2, Math.min((r.width - MARG - 10) / S.w, (r.height - MARG - 10) / S.h));
    ox = MARG + ((r.width - MARG) - S.w * z) / 2; oy = MARG + ((r.height - MARG) - S.h * z) / 2;
  }
  function disegnaTutto() {
    if (!S || !cv) return;
    $("pcTitolo").textContent = S.titolo || "Schema";
    $("pcSalva").classList.toggle("nascosto", !!S.salvato);
    $("pcScarta").classList.toggle("nascosto", !!S.salvato);
    $("pcSalvato").classList.toggle("nascosto", !S.salvato);
    misure(); legenda(); adatta(); render();
  }
  function render() {
    const dpr = devicePixelRatio || 1, r = cv.getBoundingClientRect();
    if (cv.width !== Math.round(r.width * dpr) || cv.height !== Math.round(r.height * dpr)) { cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr); }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = "#efe8dc"; ctx.fillRect(0, 0, r.width, r.height);
    ctx.fillStyle = "#fff"; ctx.fillRect(ox, oy, S.w * z, S.h * z);
    const gx0 = Math.max(0, Math.floor(-ox / z)), gy0 = Math.max(0, Math.floor(-oy / z));
    const gx1 = Math.min(S.w, Math.ceil((r.width - ox) / z)), gy1 = Math.min(S.h, Math.ceil((r.height - oy) / z));
    const colori = vista !== "simboli", simboli = vista !== "colori" && z >= 9;
    ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = `${Math.round(z * 0.72)}px system-ui, sans-serif`;
    for (let y = gy0; y < gy1; y++) for (let x = gx0; x < gx1; x++) {
      const v = S.cel[y * S.w + x]; if (v < 0) continue;
      const f = S.fili[v], px = ox + x * z, py = oy + y * z;
      if (colori) { ctx.fillStyle = f.h; ctx.fillRect(px, py, z + 0.5, z + 0.5); }
      if (simboli) {
        const [R, G, B] = hexRgb(f.h); const chiaro = colori ? (R * 0.3 + G * 0.59 + B * 0.11) > 140 : true;
        ctx.fillStyle = chiaro ? "#1b1a18" : "#fff"; ctx.fillText(SIMBOLI[v % SIMBOLI.length], px + z / 2, py + z / 2 + 0.5);
      }
      if (fatti.has(y * S.w + x)) {
        ctx.fillStyle = "rgba(27,26,24,.55)"; ctx.fillRect(px, py, z, z);
        if (z >= 7) { ctx.strokeStyle = "#fff"; ctx.lineWidth = Math.max(1, z / 9); ctx.beginPath(); ctx.moveTo(px + z * .22, py + z * .22); ctx.lineTo(px + z * .78, py + z * .78); ctx.moveTo(px + z * .78, py + z * .22); ctx.lineTo(px + z * .22, py + z * .78); ctx.stroke(); }
      }
    }
    // griglia: sottile ogni quadretto, spessa ogni 10
    for (let x = gx0; x <= gx1; x++) {
      const dieci = x % 10 === 0; if (!dieci && z < 5) continue;
      ctx.strokeStyle = dieci ? "#1b1a18" : "rgba(27,26,24,.18)"; ctx.lineWidth = dieci ? 1.4 : 1;
      ctx.beginPath(); ctx.moveTo(ox + x * z, oy + gy0 * z); ctx.lineTo(ox + x * z, oy + gy1 * z); ctx.stroke();
    }
    for (let y = gy0; y <= gy1; y++) {
      const dieci = y % 10 === 0; if (!dieci && z < 5) continue;
      ctx.strokeStyle = dieci ? "#1b1a18" : "rgba(27,26,24,.18)"; ctx.lineWidth = dieci ? 1.4 : 1;
      ctx.beginPath(); ctx.moveTo(ox + gx0 * z, oy + y * z); ctx.lineTo(ox + gx1 * z, oy + y * z); ctx.stroke();
    }
    ctx.strokeStyle = "#1b1a18"; ctx.lineWidth = 2; ctx.strokeRect(ox, oy, S.w * z, S.h * z);
    // numeri ogni 10, su una fascia sempre visibile in alto e a sinistra
    const ny = Math.max(MARG / 2 - 2, oy - 12), nx = Math.max(MARG - 7, ox - 6);   // i numeri stanno vicino alla griglia, o sul bordo se la griglia esce
    ctx.fillStyle = "#efe8dc"; if (oy < MARG) ctx.fillRect(0, 0, r.width, MARG - 4); if (ox < MARG) ctx.fillRect(0, 0, MARG - 4, r.height);
    ctx.fillStyle = "#6d665c"; ctx.font = "600 11px Nunito, system-ui, sans-serif";
    for (let x = 10; x <= S.w; x += 10) { const px = ox + x * z; if (px > MARG && px < r.width) ctx.fillText(x, px, ny); }
    ctx.save(); ctx.textAlign = "right";
    for (let y = 10; y <= S.h; y += 10) { const py = oy + y * z; if (py > MARG && py < r.height) ctx.fillText(y, nx, py); }
    ctx.restore();
  }
  // gesti: un dito sposta (o segna/dipinge se è un tocco), due dita ingrandiscono
  const dita = new Map(); let gesto = null;
  function inizioGesto() {
    const p = [...dita.values()];
    if (p.length === 1) gesto = { tipo: "uno", x: p[0].x, y: p[0].y, ox, oy, mosso: false, dipinti: new Set() };
    else if (p.length >= 2) {
      const [a, b] = p; const dx = b.x - a.x, dy = b.y - a.y;
      gesto = { tipo: "due", d: Math.hypot(dx, dy) || 1, cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2, z, ox, oy };
    }
  }
  const cellaDa = (cx, cy) => { const r = cv.getBoundingClientRect(); const x = Math.floor((cx - r.left - ox) / z), y = Math.floor((cy - r.top - oy) / z); return x >= 0 && y >= 0 && x < S.w && y < S.h ? y * S.w + x : -1; };
  function agisci(i) {
    if (i < 0) return;
    if (modo === "ricama") {
      if (S.cel[i] < 0) return;
      fatti.has(i) ? fatti.delete(i) : fatti.add(i);
      salvaFatti();
    } else if (modo === "modifica") {
      if (S.cel[i] === pennello) return;
      if (gesto && !gesto.segnato) { gesto.segnato = true; storiaS.segna(statoSchema()); }   // una passata = un passo
      const prima = S.cel[i]; S.cel[i] = pennello; if (pennello < 0) fatti.delete(i); aggiornaConto(); if (prima !== pennello) { S.salvato = false; $("pcSalva").classList.remove("nascosto"); $("pcSalvato").classList.add("nascosto"); }
    }
  }
  function abilitaGesti() {
    cv.addEventListener("pointerdown", e => { cv.setPointerCapture(e.pointerId); dita.set(e.pointerId, { x: e.clientX, y: e.clientY }); inizioGesto(); e.preventDefault(); });
    cv.addEventListener("pointermove", e => {
      if (!dita.has(e.pointerId) || !gesto) return;
      dita.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const p = [...dita.values()];
      if (gesto.tipo === "uno" && p.length === 1) {
        const dx = p[0].x - gesto.x, dy = p[0].y - gesto.y;
        if (modo === "modifica" && (e.pointerType === "pen" || gesto.dipinge)) {   // in modifica, trascinare dipinge
          gesto.dipinge = true; const i = cellaDa(p[0].x, p[0].y); if (i >= 0 && !gesto.dipinti.has(i)) { gesto.dipinti.add(i); agisci(i); render(); legenda(); }
          return;
        }
        if (Math.hypot(dx, dy) > 6) gesto.mosso = true;
        if (gesto.mosso) { ox = gesto.ox + dx; oy = gesto.oy + dy; render(); }
      } else if (gesto.tipo === "due" && p.length >= 2) {
        const [a, b] = p, d = Math.hypot(b.x - a.x, b.y - a.y) || 1, cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2;
        const r = cv.getBoundingClientRect();
        const nz = Math.max(2, Math.min(60, gesto.z * d / gesto.d));
        const gx = (gesto.cx - r.left - gesto.ox) / gesto.z, gy = (gesto.cy - r.top - gesto.oy) / gesto.z;
        z = nz; ox = cx - r.left - gx * z; oy = cy - r.top - gy * z; render();
      }
    });
    const fine = e => {
      if (!dita.has(e.pointerId)) return;
      const era = gesto; dita.delete(e.pointerId);
      if (era && era.tipo === "uno" && !era.mosso && !era.dipinge && dita.size === 0) { agisci(cellaDa(e.clientX, e.clientY)); render(); if (modo === "modifica") legenda(); }
      inizioGesto(); if (!dita.size) gesto = null;
    };
    cv.addEventListener("pointerup", fine); cv.addEventListener("pointercancel", fine);
    cv.addEventListener("wheel", e => {   // rotellina / trackpad sul Mac
      e.preventDefault(); const r = cv.getBoundingClientRect(), k = Math.exp(-e.deltaY * 0.0025);
      const gx = (e.clientX - r.left - ox) / z, gy = (e.clientY - r.top - oy) / z;
      z = Math.max(2, Math.min(60, z * k)); ox = e.clientX - r.left - gx * z; oy = e.clientY - r.top - gy * z; render();
    }, { passive: false });
    ["gesturestart", "gesturechange"].forEach(t => cv.addEventListener(t, e => e.preventDefault()));
    let ultimaLarg = 0;
    addEventListener("resize", () => {
      if ($("pc").classList.contains("nascosto") || !S) return;
      const w = cv.getBoundingClientRect().width; if (Math.abs(w - ultimaLarg) > 40) { ultimaLarg = w; adatta(); } render();
    });
  }
  const chiaveFatti = () => "pc-fatti-" + (S.id || "nuovo");
  function salvaFatti() { try { localStorage.setItem(chiaveFatti(), JSON.stringify([...fatti])); } catch {} aggiornaConto(); }
  function caricaFatti() { try { fatti = new Set(JSON.parse(localStorage.getItem(chiaveFatti()) || "[]")); } catch { fatti = new Set(); } }

  /* ---------- misure, legenda, fili da comprare ---------- */
  const cm = (n, c) => (n / c * 2.54).toFixed(1).replace(".", ",");
  function misure() {
    const t = TESSUTI[opz.tessuto];
    $("pcPuntiN").textContent = `${S.w} × ${S.h}`;
    $("pcMisure").textContent = `${S.w} × ${S.h} quadretti · su ${t.n}: ${cm(S.w, t.c)} × ${cm(S.h, t.c)} cm (più il margine per il telaio)`;
    $("pcCm").value = cm(S.w, t.c).replace(",", ".");
    aggiornaConto();
  }
  function aggiornaConto() {
    const tot = S.cel.filter(v => v >= 0).length;
    $("pcConto").textContent = `${tot} punti${fatti.size ? ` · fatti ${fatti.size} (${Math.round(fatti.size / tot * 100)}%)` : ""}`;
  }
  function legenda() {
    const t = TESSUTI[opz.tessuto], conta = S.fili.map(() => 0);
    S.cel.forEach(v => v >= 0 && conta[v]++);
    const puntiPerMatassa = 1800 * t.c / 14;   // stima: 2 capi, una matassa da 8 m
    const righe = S.fili.map((f, i) => {
      const r = document.createElement("button"); r.type = "button"; r.className = "filo" + (modo === "modifica" && pennello === i ? " scelto" : "");
      r.innerHTML = `<span class="campione" style="background:${f.h}">${vista !== "colori" ? SIMBOLI[i % SIMBOLI.length] : ""}</span>
        <span class="num"><b>DMC ${f.d}</b><small>Anchor ${f.a || "–"}</small></span>
        <span class="nomefilo">${f.n}</span><span class="quanti">${conta[i]} punti · ${Math.max(1, Math.ceil(conta[i] / puntiPerMatassa))} matass${Math.ceil(conta[i] / puntiPerMatassa) > 1 ? "e" : "a"}</span>`;
      r.querySelector(".campione").style.color = (() => { const [R, G, B] = hexRgb(f.h); return R * 0.3 + G * 0.59 + B * 0.11 > 140 ? "#1b1a18" : "#fff"; })();
      r.addEventListener("click", () => { if (modo !== "modifica") return; pennello = i; legenda(); });
      return r;
    });
    if (modo === "modifica") {
      const g = document.createElement("button"); g.type = "button"; g.className = "filo" + (pennello === -1 ? " scelto" : "");
      g.innerHTML = `<span class="campione gomma"></span><span class="num"><b>Gomma</b><small>toglie il punto</small></span>`;
      g.addEventListener("click", () => { pennello = -1; legenda(); });
      righe.push(g);
    }
    $("pcLegenda").replaceChildren(...righe);
    compra(conta);
  }

  /* ---------- da comprare: fili su Spazio Ricamo (spunte e quantità, poi un tocco = tutto nel carrello), tela, ago ---------- */
  const AGHI = [22, 24, 26, 26, 26, 28, 28];   // stesso ordine di TESSUTI
  const euro = n => n.toFixed(2).replace(".", ",") + " €";
  // scelte per ogni schema: fili tolti (quelli che si hanno in casa) e quantità cambiate a mano
  const chiaveSpesa = () => "pc-spesa-" + S.id;
  function spesa() {
    if (!S.spesa) { try { S.spesa = S.id && JSON.parse(localStorage.getItem(chiaveSpesa())); } catch {} S.spesa = S.spesa || { via: [], q: {} }; }
    return S.spesa;
  }
  const ricordaSpesa = () => { if (S.id) try { localStorage.setItem(chiaveSpesa(), JSON.stringify(S.spesa)); } catch {} };
  const matassine = n => `${n} matassin${n === 1 ? "a" : "e"}`;
  function compra(conta) {
    const N = window.NEGOZIO, box = $("pcCompra");
    if (!N || !box) return;
    const t = TESSUTI[opz.tessuto], ppm = 1800 * t.c / 14, sp = spesa();
    // la quantità cambiata a mano vale finché il calcolo resta quello (se cambia lo schema si ricomincia dal calcolo)
    const voci = S.fili.map((f, i) => {
      const serve = Math.max(1, Math.ceil(conta[i] / ppm)), mia = sp.q[f.d];
      return { f, serve, q: mia && mia[1] === serve ? mia[0] : serve, id: N.id[f.d], si: !sp.via.includes(f.d) };
    }).filter((v, i) => conta[i] > 0);
    const tw = Math.ceil(S.w / t.c * 2.54 + 10), th = Math.ceil(S.h / t.c * 2.54 + 10);
    const crea = (tag, classe) => { const e = document.createElement(tag); if (classe) e.className = classe; return e; };
    const testa = crea("p", "pc-compra-testa"), tutti = crea("div", "compra-tutti");
    testa.innerHTML = `Togli la spunta ai fili che hai già. Il tasto apre <a href="${N.sito}" target="spazioricamo">${N.nome}</a> con le matassine nel carrello, e paghi lì (prezzo indicativo, spedizione gratis da ${N.gratisDa} €).`;
    tutti.innerHTML = `<a class="bottone" target="spazioricamo"></a><small></small>
      <label class="compra-tutte"><input type="checkbox"><b>Tutte le matassine</b><span></span></label>`;
    const [vai, nota, tutte] = [tutti.querySelector("a"), tutti.querySelector("small"), tutti.querySelector("input")];
    const righe = voci.map(v => {
      const r = crea("div", "compra-riga");
      r.innerHTML = `<label><input type="checkbox" aria-label="DMC ${v.f.d}"><span class="campione" style="background:${v.f.h}"></span><span><b>DMC ${v.f.d}</b><small>${v.f.n}</small></span></label>
        ${v.id ? "" : `<a class="metti" href="${N.sito}?s=${encodeURIComponent("DMC " + v.f.d)}&post_type=product" target="spazioricamo">Cercalo</a>`}
        <span class="quante"><button type="button" aria-label="Una matassina in meno di DMC ${v.f.d}">−</button><b></b><button type="button" aria-label="Una matassina in più di DMC ${v.f.d}">+</button></span>`;
      const [meno, piu] = r.querySelectorAll(".quante button");
      const cambia = d => { v.q = Math.min(50, Math.max(1, v.q + d)); if (v.q === v.serve) delete sp.q[v.f.d]; else sp.q[v.f.d] = [v.q, v.serve]; ricordaSpesa(); aggiorna(); };
      meno.addEventListener("click", () => cambia(-1)); piu.addEventListener("click", () => cambia(1));
      r.querySelector("input").addEventListener("change", e => spunta([v], e.target.checked));
      v.aggiorna = () => { r.classList.toggle("no", !v.si); r.querySelector("input").checked = v.si; r.querySelector(".quante b").textContent = v.q; meno.disabled = !v.si || v.q <= 1; piu.disabled = !v.si || v.q >= 50; };
      return r;
    });
    const spunta = (quali, si) => {
      quali.forEach(v => v.si = si);
      const nomi = new Set(quali.map(v => v.f.d));
      sp.via = sp.via.filter(d => !nomi.has(d)); if (!si) sp.via.push(...nomi);
      ricordaSpesa(); aggiorna();
    };
    tutte.addEventListener("change", () => spunta(voci, tutte.checked));
    function aggiorna() {
      voci.forEach(v => v.aggiorna());
      const scelte = voci.filter(v => v.si), nel = scelte.filter(v => v.id), senza = scelte.length - nel.length, tot = nel.reduce((s, v) => s + v.q, 0);
      if (nel.length) vai.href = `${N.tutti}?products=${nel.map(v => v.id + ":" + v.q).join(",")}`; else vai.removeAttribute("href");
      vai.classList.toggle("spento", !nel.length); vai.setAttribute("aria-disabled", String(!nel.length));
      vai.textContent = !nel.length ? "Scegli almeno un filo" : `Aggiungi ${matassine(tot)} · ${euro(tot * N.prezzo).replace(" ", "\u00a0")}`;
      nota.textContent = "Il carrello riparte da questi fili: tela e ago aggiungili dopo." + (senza === 1 ? " Un filo non è nel loro catalogo: cercalo qui sotto." : senza ? ` ${senza} fili non sono nel loro catalogo: cercali qui sotto.` : "");
      tutte.checked = scelte.length === voci.length; tutte.indeterminate = scelte.length > 0 && scelte.length < voci.length;
      tutti.querySelector("label span").textContent = `${scelte.length} di ${voci.length} fili`;
    }
    aggiorna();
    const altro = crea("div", "compra-altro");
    altro.innerHTML = `<p><b>Tela ${t.n}</b>: un pezzo di almeno ${tw} × ${th} cm (con 5 cm di margine per lato) · <a href="${N.aida}" target="spazioricamo">vedi le tele</a></p>
      <p><b>Ago da punto croce n. ${AGHI[opz.tessuto]}</b> (punta arrotondata) · <a href="${N.aghi}" target="spazioricamo">vedi gli aghi</a></p>`;
    const tasti = crea("div", "riga");
    tasti.innerHTML = `<a class="bottone" href="${N.carrello}" target="spazioricamo">Apri il carrello</a>
      <button type="button" class="chiaro" id="pcCopiaLista">Copia la lista</button>`;
    box.replaceChildren(testa, tutti, ...righe, altro, tasti);
    $("pcCopiaLista").addEventListener("click", async e => {
      const testo = [`Punto croce «${S.titolo}» — ${S.w} × ${S.h} punti`, ...voci.filter(v => v.si).map(v => `DMC ${v.f.d} (${v.f.n}) × ${matassine(v.q)}`),
        `Tela ${t.n}: almeno ${tw} × ${th} cm`, `Ago da punto croce n. ${AGHI[opz.tessuto]}`].join("\n");
      try { await navigator.clipboard.writeText(testo); e.target.textContent = "Copiata ✓"; } catch { prompt("Copia la lista:", testo); }
    });
  }

  /* ---------- stampa: legenda + griglia divisa in pagine A4 ---------- */
  function stampa() {
    const COL = 50, RIG = 66, t = TESSUTI[opz.tessuto], conta = S.fili.map(() => 0);
    S.cel.forEach(v => v >= 0 && conta[v]++);
    const pagine = [];
    const intest = `<header><h1>${S.titolo}</h1><p>${S.w} × ${S.h} quadretti · ${t.n}: ${cm(S.w, t.c)} × ${cm(S.h, t.c)} cm · Punto e Cele</p></header>`;
    const leg = S.fili.map((f, i) => `<tr><td><span class="cs" style="background:${f.h}">${SIMBOLI[i % SIMBOLI.length]}</span></td><td>DMC ${f.d}</td><td>Anchor ${f.a || "–"}</td><td>${f.n}</td><td>${conta[i]} punti</td></tr>`).join("");
    pagine.push(`<section class="pg">${intest}<div class="mini"></div><table class="leg"><tr><th></th><th>DMC</th><th>Anchor</th><th>Colore</th><th>Punti</th></tr>${leg}</table></section>`);
    const nx = Math.ceil(S.w / COL), ny = Math.ceil(S.h / RIG);
    for (let py = 0; py < ny; py++) for (let px = 0; px < nx; px++) {
      const x0 = px * COL, y0 = py * RIG, x1 = Math.min(S.w, x0 + COL), y1 = Math.min(S.h, y0 + RIG);
      let g = `<table class="gr"><tr><td></td>${Array.from({ length: x1 - x0 }, (_, k) => `<td class="n">${(x0 + k + 1) % 10 === 0 ? x0 + k + 1 : ""}</td>`).join("")}</tr>`;
      for (let y = y0; y < y1; y++) {
        g += `<tr><td class="n">${(y + 1) % 10 === 0 ? y + 1 : ""}</td>`;
        for (let x = x0; x < x1; x++) {
          const v = S.cel[y * S.w + x], cls = `${(x + 1) % 10 === 0 ? "r10" : ""} ${(y + 1) % 10 === 0 ? "b10" : ""}`;
          g += v < 0 ? `<td class="${cls}"></td>` : `<td class="${cls}" style="background:${S.fili[v].h};color:${(() => { const [R, G, B] = hexRgb(S.fili[v].h); return R * 0.3 + G * 0.59 + B * 0.11 > 140 ? "#000" : "#fff"; })()}">${SIMBOLI[v % SIMBOLI.length]}</td>`;
        }
        g += "</tr>";
      }
      g += "</table>";
      pagine.push(`<section class="pg"><p class="pz">${S.titolo} · parte ${py * nx + px + 1} di ${nx * ny} · colonne ${x0 + 1}–${x1}, righe ${y0 + 1}–${y1}</p>${g}</section>`);
    }
    const box = $("pcStampa");
    box.innerHTML = pagine.join("");
    box.querySelector(".mini").append(miniatura(S, 600));
    document.body.classList.add("stampa-pc");
    const via = () => { document.body.classList.remove("stampa-pc"); box.innerHTML = ""; removeEventListener("afterprint", via); };
    addEventListener("afterprint", via);
    setTimeout(() => print(), 80);
  }

  /* ---------- schermata ---------- */
  let lavoro = false;
  async function produci(titolo, fai, secondi = 12, cambia = false) {
    if (lavoro) return;
    lavoro = true;
    const prima = cambia && S ? statoSchema() : null;
    storiaS.spegni(true);
    apri();
    $("pcTitolo").textContent = titolo || "Schema nuovo";
    const st = $("pcAttesa"); st.classList.remove("nascosto");
    const ferma = contoAllaRovescia(st, secondi, "Preparo lo schema");
    try {
      const nuovo = await fai();
      if (prima) storiaS.segna(prima); else storiaS.azzera();
      S = { titolo: nuovo.titolo, img_id: nuovo.img_id, fonte: nuovo.fonte, salvato: false, w: 0, h: 0, cel: [], fili: [] };
      sorgente = nuovo.sorgente;
      $("pcFotoDiretta").classList.toggle("nascosto", !ultimaFoto || !("foto" in ultimaRichiesta));
      st.classList.add("nascosto");
      calcola();
      localStorage.removeItem("pc-fatti-nuovo");
    } catch (e) {
      st.replaceChildren(Object.assign(document.createElement("p"), { className: "errore", textContent: e.message || "Qualcosa è andato storto. Riprova." }));
      if (prima) setTimeout(() => { if (!lavoro) st.classList.add("nascosto"); }, 3000);   // lo schema di prima è ancora lì sotto
    } finally { ferma(); lavoro = false; storiaS.spegni(false); }
  }
  const daGemini = corpo => async () => {
    const j = await chiediImmagine(corpo);
    const img = await caricaImmagine(`${SERVER}/immagine/${j.img_id}`);
    return { titolo: j.titolo, img_id: j.img_id, fonte: "gemini", sorgente: { tipo: "immagine", img } };
  };
  let ultimaRichiesta = {};
  function daParola(q) { ultimaRichiesta = { soggetto: q }; produci(q, daGemini({ soggetto: q })); }
  function daFoto(foto) { ultimaFoto = foto; ultimaRichiesta = { foto }; produci("La tua foto", daGemini({ foto })); }
  let ultimaFoto = null;
  // dalla foto si può anche fare lo schema direttamente, senza Gemini
  function fotoDiretta(foto) {
    ultimaRichiesta = {};
    produci("La tua foto", async () => ({ titolo: "Dalla foto", fonte: "foto", sorgente: { tipo: "immagine", img: await caricaImmagine("data:image/jpeg;base64," + foto) } }), 1);
  }
  // da un disegno del ricamo: a un colore (segue le linee) oppure colorato da Gemini
  function daDisegno(dis, come) {
    if (come === "linea") {
      opz.larghezza = Math.max(opz.larghezza, 80); $("pcLarghezza").value = opz.larghezza; $("pcLarghezzaN").textContent = opz.larghezza;
      produci(dis.titolo, async () => ({ titolo: dis.titolo, fonte: "linea", sorgente: { tipo: "linea", img: await immagineDaDisegno(dis, 960, dis.img_id ? 0 : 14), dis } }), 1);
    } else {
      produci(dis.titolo, async () => {
        const c = await immagineDaDisegno(dis, 512, 7);
        const disegno = c.toDataURL("image/png").split(",")[1];
        ultimaRichiesta = { disegno, soggetto: dis.titolo };
        return daGemini({ disegno, soggetto: dis.titolo })();
      });
    }
  }
  function modifica(testo) {
    testo = testo.trim(); if (!testo || !S) return;
    if (/meno colori/i.test(testo)) { storiaS.segna(statoSchema()); opz.colori = Math.max(2, Math.round(opz.colori * 0.6)); $("pcColori").value = opz.colori; $("pcColoriN").textContent = opz.colori; calcola(); return; }
    if (!S.img_id) { alert("Per questo schema si possono cambiare grandezza e colori qui sotto, o modificarlo a mano."); return; }
    produci(S.titolo, daGemini({ ...ultimaRichiesta, foto: undefined, disegno: undefined, soggetto: ultimaRichiesta.soggetto || S.titolo, modifica: testo, precedente: S.img_id }), 12, true);
  }

  function apri() {
    $("pc").classList.remove("nascosto");
    if (!cv) { cv = $("pcTela"); ctx = cv.getContext("2d"); abilitaGesti(); }
    $("pcAttesa").classList.add("nascosto");
    impostaModo("ricama");
  }
  function chiudi() { $("pc").classList.add("nascosto"); mostraHome(); }
  function apriSchema(s) {
    storiaS.azzera(); S = { ...s, cel: s.cel.slice() }; apri(); caricaFatti();
    opz.larghezza = S.w; $("pcLarghezza").value = S.w; $("pcLarghezzaN").textContent = S.w;
    opz.colori = S.fili.length; $("pcColori").value = opz.colori; $("pcColoriN").textContent = opz.colori;
    // per cambiare la misura: la griglia stessa come immagine (stessi fili); se c'è, poi l'immagine originale
    sorgente = { tipo: "schema", img: immagineDaSchema(S), fili: S.fili, nColori: opz.colori };
    S.mis = misAdesso();
    if (S.img_id) caricaImmagine(`${SERVER}/immagine/${S.img_id}`).then(img => { if (S && S.img_id === s.img_id) sorgente = { tipo: "immagine", img, fili: s.fili, nColori: opz.colori }; }).catch(() => {});
    disegnaTutto();
  }
  function immagineDaSchema(s) {
    const k = 8, c = document.createElement("canvas"); c.width = s.w * k; c.height = s.h * k;
    const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height);
    s.cel.forEach((v, i) => { if (v >= 0) { x.fillStyle = s.fili[v].h; x.fillRect((i % s.w) * k, Math.floor(i / s.w) * k, k, k); } });
    return c;
  }
  function impostaModo(m) {
    modo = m;
    document.querySelectorAll("#pcModi button").forEach(b => b.classList.toggle("attivo", b.dataset.modo === m));
    $("pcSpiega").textContent = m === "ricama" ? "Tocca un quadretto per segnarlo come fatto (e ritoccalo per togliere il segno). Un dito sposta, due dita ingrandiscono."
      : "Scegli un colore nella legenda (o la gomma) e tocca i quadretti; con la matita dell'iPad puoi anche trascinare. Due dita ingrandiscono.";
    if (S) legenda();
  }

  /* ---------- home del punto croce: galleria degli schemi ---------- */
  const nascostiPC = new Set(JSON.parse(localStorage.getItem("pc-nascosti") || "[]"));
  let tutti = [], pagina = 0;
  async function mostraHome() {
    try { tutti = (await caricaSchemi()).filter(s => !nascostiPC.has(s.id)); } catch { tutti = []; $("pcVuoto").textContent = "Non riesco a caricare gli schemi. Riprova tra poco."; }
    pagina = Math.min(pagina, Math.max(0, Math.ceil(tutti.length / 10) - 1));
    const l = tutti.slice(pagina * 10, pagina * 10 + 10);
    $("pcGriglia").replaceChildren(...l.map(s => {
      const w = document.createElement("div"); w.className = "scheda";
      const b = document.createElement("button"); b.type = "button"; b.className = "tela tela-pc"; b.setAttribute("aria-label", s.titolo);
      b.append(miniatura(s)); b.addEventListener("click", () => apriSchema(s));
      const riga = document.createElement("div"); riga.className = "nome";
      const t = document.createElement("b"); t.textContent = s.titolo; riga.append(t);
      const x = document.createElement("button"); x.type = "button"; x.className = "cancella"; x.setAttribute("aria-label", "Cancella " + s.titolo); x.append(icona("trash"));
      x.addEventListener("click", () => { if (!confirm(`Cancellare «${s.titolo}»?\nSparisce solo da questo dispositivo: gli altri continuano a vederlo.`)) return; nascostiPC.add(s.id); localStorage.setItem("pc-nascosti", JSON.stringify([...nascostiPC])); mostraHome(); });
      const tasti = document.createElement("span"); tasti.className = "tasti"; tasti.append(x); riga.append(tasti);
      const sm = document.createElement("small"); sm.textContent = `${s.w}×${s.h} · ${s.fili.length} colori · ${quando(s.creato)}`;
      w.append(b, riga, sm); return w;
    }));
    $("pcVuoto").classList.toggle("nascosto", tutti.length > 0);
    const tot = Math.ceil(tutti.length / 10);
    $("pcPagine").classList.toggle("nascosto", tot <= 1);
    $("pcPrima").disabled = pagina === 0; $("pcDopo").disabled = pagina >= tot - 1;
    $("pcPagina").textContent = `Pagina ${pagina + 1} di ${tot}`;
  }

  /* ---------- interruttore Ricamo / Margherita / Punto croce ---------- */
  const attivo = () => document.body.classList.contains("modo-pc");
  // Ricamo e Margherita hanno gli stessi disegni: cambia la tecnica (come si disegna e come si vedono i punti)
  const MODI = {
    ricamo: ["Cosa vuoi ricamare?", "Scegli il tuo soggetto"],
    margherita: ["Cosa vuoi ricamare?", "Disegni a punto margherita"],
    pc: ["Cosa vuoi a punto croce?", "Schemi a punto croce"]
  };
  function imposta(m) {
    if (!MODI[m]) m = "ricamo";
    document.body.classList.toggle("modo-pc", m === "pc");
    document.body.classList.toggle("modo-margherita", m === "margherita");
    document.querySelectorAll("#interruttore button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.modo === m)));
    $("soggetto").placeholder = MODI[m][0];
    $("sottotitolo").textContent = MODI[m][1];
    try { localStorage.setItem("pec-modo", m); } catch {}
    if (m === "pc") mostraHome();
  }

  function avvia() {
    document.querySelectorAll("#interruttore button").forEach(b => b.addEventListener("click", () => imposta(b.dataset.modo)));
    $("pcEsci").addEventListener("click", chiudi);
    $("pcScarta").addEventListener("click", () => { if (S && !S.salvato && !confirm("Scartare questo schema? Non verrà salvato.")) return; chiudi(); });
    $("pcSalva").addEventListener("click", async () => {
      $("pcSalva").disabled = true;
      try { await salva(); disegnaTutto(); } catch { alert("Non riesco a salvare lo schema. Riprova."); }
      $("pcSalva").disabled = false;
    });
    $("pcStampaBtn").addEventListener("click", stampa);
    document.querySelectorAll("#pcVista button").forEach(b => b.addEventListener("click", () => {
      vista = b.dataset.v; document.querySelectorAll("#pcVista button").forEach(x => x.classList.toggle("attivo", x === b)); legenda(); render();
    }));
    document.querySelectorAll("#pcModi button").forEach(b => b.addEventListener("click", () => impostaModo(b.dataset.modo)));
    $("pcAdatta").addEventListener("click", () => { adatta(); render(); });
    $("pcTessuto").replaceChildren(...TESSUTI.map((t, i) => Object.assign(document.createElement("option"), { value: i, textContent: t.n, selected: i === opz.tessuto })));
    $("pcTessuto").addEventListener("change", e => { opz.tessuto = +e.target.value; if (S) { misure(); legenda(); } });
    const rifai = () => { if (!sorgente || !S) return; if (!S.mis || Object.entries(misAdesso()).some(([k, v]) => S.mis[k] !== v)) storiaS.segna(statoSchema()); calcola(); };
    const punti = d => {
      opz.larghezza = Math.max(20, Math.min(200, opz.larghezza + d));
      $("pcLarghezza").value = opz.larghezza; $("pcLarghezzaN").textContent = opz.larghezza; rifai();
    };
    $("pcMeno").addEventListener("click", () => punti(-10));
    $("pcPiu").addEventListener("click", () => punti(10));
    $("pcVaiGiu").addEventListener("click", () => $("pcMisure").scrollIntoView({ behavior: "smooth", block: "start" }));
    $("pcLarghezza").addEventListener("input", e => { opz.larghezza = +e.target.value; $("pcLarghezzaN").textContent = opz.larghezza; });
    $("pcLarghezza").addEventListener("change", rifai);
    $("pcCm").addEventListener("change", e => {
      const v = parseFloat(String(e.target.value).replace(",", ".")); if (!(v > 0)) return;
      opz.larghezza = Math.max(10, Math.min(250, Math.round(v / 2.54 * TESSUTI[opz.tessuto].c)));
      $("pcLarghezza").value = opz.larghezza; $("pcLarghezzaN").textContent = opz.larghezza; rifai();
    });
    $("pcColori").addEventListener("input", e => { opz.colori = +e.target.value; $("pcColoriN").textContent = opz.colori; });
    $("pcColori").addEventListener("change", rifai);
    $("pcFormModifica").addEventListener("submit", e => { e.preventDefault(); modifica($("pcModifica").value); $("pcModifica").value = ""; });
    document.querySelectorAll("#pcSuggerimenti button").forEach(b => b.addEventListener("click", () => modifica(b.dataset.m)));
    $("pcFotoDiretta").addEventListener("click", () => ultimaFoto && fotoDiretta(ultimaFoto));
    $("pcPrima").addEventListener("click", () => { pagina--; mostraHome(); });
    $("pcDopo").addEventListener("click", () => { pagina++; mostraHome(); });
    // «Fanne un punto croce» dal ricamo e dall'anteprima dei disegni
    const scegli = dis => { if (!dis) return; $("pcScelta").dataset.pronto = "1"; sceltaDisegno = dis; $("pcScelta").classList.remove("nascosto"); };
    $("faiPCAnteprima").addEventListener("click", () => scegli(window.PEC.corrente()));
    $("faiPCRicalco").addEventListener("click", () => scegli(window.PEC.corrente()));
    $("pcSceltaLinea").addEventListener("click", () => { $("pcScelta").classList.add("nascosto"); chiudiAltro(); daDisegno(sceltaDisegno, "linea"); });
    $("pcSceltaColori").addEventListener("click", () => { $("pcScelta").classList.add("nascosto"); chiudiAltro(); daDisegno(sceltaDisegno, "colori"); });
    $("pcSceltaNo").addEventListener("click", () => $("pcScelta").classList.add("nascosto"));
    $("pcColoreLinea").replaceChildren(...["310", "321", "797", "699", "3865", "Ecru", "3371", "554"].map(n => {
      const f = perNumero[n]; return Object.assign(document.createElement("option"), { value: n, textContent: `DMC ${n} · ${f ? f.n : ""}`, selected: n === opz.coloreLinea });
    }));
    $("pcColoreLinea").addEventListener("change", e => { opz.coloreLinea = e.target.value; });
    imposta(localStorage.getItem("pec-modo"));
  }
  let sceltaDisegno = null;
  function chiudiAltro() {
    if (!$("ricalco").classList.contains("nascosto")) $("annulla").click();
    $("anteprima").classList.add("nascosto");
    imposta("pc");
  }

  return { avvia, attivo, cerca: daParola, daFoto, fotoDiretta };
})();
window.PC = PC;
PC.avvia();
