// Punto e Cele — outline a colori: divide le linee di un disegno in parti (zampe, testa, foglie…).
// Gemini rifà il disegno con ogni parte di un colore diverso; da lì si prende solo «quale parte è dove»:
// le linee restano sempre quelle del disegno originale.
"use strict";
window.CONTORNI = (() => {
  // colori che Gemini usa per segnare le parti (gli stessi scritti nel worker): sono anche i colori di partenza
  const PARTI = ["#FF3B30", "#FF9500", "#FFD60A", "#34C759", "#32ADE6", "#3355FF", "#AF52DE", "#FF5FA2"];
  // colori tra cui scegliere: tutti ben visibili sul nero
  const SCELTA = ["#FFFFFF", "#B8B8B8", "#FF3B30", "#FF7A6B", "#FF9500", "#FFC078", "#B9773F", "#FFD60A", "#B6E34B", "#34C759", "#1FA187", "#5DE0E6", "#32ADE6", "#3F6BFF", "#AF52DE", "#D3A6FF", "#FF5FA2", "#FFB3D1"];
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const tinta = (r, g, b) => {
    const M = Math.max(r, g, b), c = M - Math.min(r, g, b);
    if (!c) return 0;
    const h = M === r ? ((g - b) / c + 6) % 6 : M === g ? (b - r) / c + 2 : (r - g) / c + 4;
    return h * 60;
  };
  const TINTE = PARTI.map(h => tinta(...rgb(h)));

  // allarga le etichette (>= 0) a tutti i pixel vuoti (-1): ognuno prende la più vicina
  function allarga(et, n) {
    const coda = new Int32Array(n * n); let a = 0, z = 0;
    for (let i = 0; i < et.length; i++) if (et[i] >= 0) coda[z++] = i;
    while (a < z) {
      const i = coda[a++], x = i % n, v = et[i];
      if (x > 0 && et[i - 1] < 0) { et[i - 1] = v; coda[z++] = i - 1; }
      if (x < n - 1 && et[i + 1] < 0) { et[i + 1] = v; coda[z++] = i + 1; }
      if (i >= n && et[i - n] < 0) { et[i - n] = v; coda[z++] = i - n; }
      if (i < et.length - n && et[i + n] < 0) { et[i + n] = v; coda[z++] = i + n; }
    }
    return et;
  }

  // linee, mappa: pixel RGBA n×n (disegno originale nero su bianco; stesso disegno con le parti colorate)
  // → { campo: parte di ogni pixel (anche fuori dalle linee: la più vicina), colori: colore di partenza di ogni parte }
  function dividi(linee, mappa, n) {
    const tot = n * n, et = new Int32Array(tot).fill(-1);
    for (let i = 0, k = 0; i < tot; i++, k += 4) {
      const r = mappa[k], g = mappa[k + 1], b = mappa[k + 2], M = Math.max(r, g, b), c = M - Math.min(r, g, b);
      if (c > 70) {
        const h = tinta(r, g, b); let m = 0, dm = 999;
        for (let j = 0; j < TINTE.length; j++) { let d = Math.abs(h - TINTE[j]); d = Math.min(d, 360 - d); if (d < dm) { dm = d; m = j; } }
        et[i] = m;
      } else if (M < 100) et[i] = PARTI.length;   // linea rimasta nera: parte bianca
    }
    if (!et.some(v => v >= 0)) return null;
    allarga(et, n);
    const linea = new Uint8Array(tot); let area = 0;
    for (let i = 0, k = 0; i < tot; i++, k += 4) if (linee[k] + linee[k + 1] + linee[k + 2] < 450) { linea[i] = 1; area++; }
    if (!area) return null;

    // pezzi di linea attaccati e della stessa parte
    const pezzo = new Int32Array(tot).fill(-1), pezzi = [], coda = new Int32Array(tot);
    for (let s = 0; s < tot; s++) {
      if (!linea[s] || pezzo[s] >= 0) continue;
      const id = pezzi.length, p = { v: et[s], n: 0, x0: n, y0: n, x1: 0, y1: 0, punti: [] };
      let a = 0, z = 0; coda[z++] = s; pezzo[s] = id;
      while (a < z) {
        const i = coda[a++], x = i % n, y = (i / n) | 0;
        if (p.n % 4 === 0) p.punti.push(i);
        p.n++; p.x0 = Math.min(p.x0, x); p.x1 = Math.max(p.x1, x); p.y0 = Math.min(p.y0, y); p.y1 = Math.max(p.y1, y);
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= n || Y >= n) continue;
          const j = Y * n + X; if (linea[j] && pezzo[j] < 0 && et[j] === p.v) { pezzo[j] = id; coda[z++] = j; }
        }
      }
      pezzi.push(p);
    }
    const padre = pezzi.map((_, i) => i);
    const capo = i => { while (padre[i] !== i) i = padre[i] = padre[padre[i]]; return i; };
    const unisci = (a, b) => {   // a entra in b
      a = capo(a); b = capo(b); if (a === b) return;
      const p = pezzi[a], q = pezzi[b]; padre[a] = b; q.n += p.n; for (const i of p.punti) q.punti.push(i);
      q.x0 = Math.min(q.x0, p.x0); q.y0 = Math.min(q.y0, p.y0); q.x1 = Math.max(q.x1, p.x1); q.y1 = Math.max(q.y1, p.y1);
    };
    // briciole attaccate a un pezzo più grande: sono sbavature, entrano nel vicino
    const contatti = new Map();
    for (let i = 0; i < tot; i++) if (pezzo[i] >= 0) for (const j of [i + 1, i + n]) if (j < tot && (j !== i + 1 || j % n) && pezzo[j] >= 0 && pezzo[j] !== pezzo[i]) {
      const a = Math.min(pezzo[i], pezzo[j]), b = Math.max(pezzo[i], pezzo[j]), k = a * 1e6 + b; contatti.set(k, (contatti.get(k) || 0) + 1);
    }
    const vicini = [...contatti].sort((a, b) => b[1] - a[1]).map(([k]) => [Math.floor(k / 1e6), k % 1e6]);
    for (let giro = 0; giro < 4; giro++) for (const [a, b] of vicini) {
      const A = capo(a), B = capo(b); if (A === B) continue;
      const [p, g] = pezzi[A].n < pezzi[B].n ? [A, B] : [B, A];
      if (pezzi[p].n < area * 0.012) unisci(p, g);
    }
    // particolari staccati (baffi, occhi, puntini della stessa parte) vanno con il pezzo uguale più vicino
    const vivi = () => pezzi.map((_, i) => i).filter(i => padre[i] === i);
    for (const a of vivi().sort((x, y) => pezzi[x].n - pezzi[y].n)) {
      if (padre[a] !== a || pezzi[a].n > area * 0.06) continue;
      let m = -1, dm = n * 0.035;
      for (const b of vivi()) {
        if (b === a || pezzi[b].v !== pezzi[a].v) continue;
        const p = pezzi[a], q = pezzi[b], d = Math.hypot(Math.max(0, p.x0 - q.x1, q.x0 - p.x1), Math.max(0, p.y0 - q.y1, q.y0 - p.y1));
        if (d >= dm) continue;   // i riquadri sono lontani: inutile guardare le linee
        for (const i of p.punti) for (const j of q.punti) {
          const v = Math.hypot(i % n - j % n, ((i / n) | 0) - ((j / n) | 0)); if (v < dm) { dm = v; m = b; }
        }
      }
      if (m >= 0) unisci(a, m);
    }
    const numero = new Map(vivi().map((i, k) => [i, k]));
    const campo = new Int32Array(tot).fill(-1);
    for (let i = 0; i < tot; i++) if (pezzo[i] >= 0) campo[i] = numero.get(capo(pezzo[i]));
    return { campo: allarga(campo, n), n, colori: [...numero.keys()].map(i => PARTI[pezzi[i].v] || "#FFFFFF") };
  }

  // riempie la tela con i colori delle parti; se una è scelta, le altre si attenuano
  function dipingi(tela, div, colori, scelta = -1) {
    const { n, campo } = div; tela.width = tela.height = n;
    const x = tela.getContext("2d"), im = x.createImageData(n, n), px = new Uint32Array(im.data.buffer);
    const c = colori.map((h, i) => { const k = scelta >= 0 && i !== scelta ? 0.3 : 1, [r, g, b] = rgb(h).map(v => Math.round(v * k)); return (255 << 24 | b << 16 | g << 8 | r) >>> 0; });
    for (let i = 0; i < px.length; i++) px[i] = c[campo[i]];
    x.putImageData(im, 0, 0);
  }
  return { dividi, dipingi, SCELTA };
})();
