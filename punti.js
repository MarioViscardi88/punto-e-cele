// Punto e Cele — vista «Punti»: trasforma le linee di un disegno in punti da ricamo veri, della lunghezza scelta.
//   indietro   → punto indietro: trattini dritti uno dopo l'altro, che girano negli angoli
//   margherita → anellini a catenella lungo le linee; un petalo piccolo e chiuso resta un anellino solo, fermato in punta
// I disegni a tratti si campionano; quelli da foto (immagini) si riducono prima a linee sottili.
const PUNTI = (() => {
  const NS = "http://www.w3.org/2000/svg";
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const lunga = l => { let s = 0; for (let i = 1; i < l.length; i++) s += dist(l[i - 1], l[i]); return s; };

  /* ---------- dal disegno alle linee: [{ p: [[x,y]…], chiusa }] nelle unità del disegno ---------- */
  function daTratti(tratti, lato) {
    const m = document.createElementNS(NS, "svg"), p = document.createElementNS(NS, "path");
    m.setAttribute("style", "position:absolute;width:0;height:0"); m.append(p); document.body.append(m);
    const linee = [];
    for (const d of tratti) {
      p.setAttribute("d", d);
      let L = 0; try { L = p.getTotalLength(); } catch {}
      if (!(L > 0)) continue;
      const n = Math.max(2, Math.ceil(L / (lato / 400))), passo = L / n;
      let l = [];
      for (let i = 0; i <= n; i++) {
        const q = p.getPointAtLength(i * passo), a = [q.x, q.y];
        if (l.length && dist(l[l.length - 1], a) > passo * 1.6) { linee.push(l); l = []; }   // salto: comincia un altro pezzo
        l.push(a);
      }
      linee.push(l);
    }
    m.remove();
    return linee.filter(l => l.length > 1).map(l => ({ p: l, chiusa: l.length > 6 && dist(l[0], l[l.length - 1]) < lato / 80 }));
  }

  // immagine con linee nere su bianco → linee larghe un pixel → percorsi (in centesimi del lato)
  function daImmagine(tela) {
    const N = 512, c = document.createElement("canvas"); c.width = c.height = N;
    const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(tela, 0, 0, N, N);
    const px = x.getImageData(0, 0, N, N).data, g = new Uint8Array(N * N), bordo = Math.round(N * 0.02);
    for (let y = bordo; y < N - bordo; y++) for (let k = bordo; k < N - bordo; k++) {
      const i = y * N + k; g[i] = px[i * 4] + px[i * 4 + 1] + px[i * 4 + 2] < 400 ? 1 : 0;
    }
    const V = [-N, -N + 1, 1, N + 1, N, N - 1, -1, -N - 1];
    // assottigliamento di Zhang-Suen
    let vivi = []; for (let i = 0; i < N * N; i++) if (g[i]) vivi.push(i);
    for (let cambia = true; cambia;) {
      cambia = false;
      for (const giro of [0, 1]) {
        const via = [];
        for (const i of vivi) {
          const v = V.map(o => g[i + o]); let b = 0, a = 0;
          for (let k = 0; k < 8; k++) { b += v[k]; if (!v[k] && v[(k + 1) % 8]) a++; }
          if (b < 2 || b > 6 || a !== 1) continue;
          if (giro ? (v[0] && v[2] && v[6]) || (v[0] && v[4] && v[6]) : (v[0] && v[2] && v[4]) || (v[2] && v[4] && v[6])) continue;
          via.push(i);
        }
        if (via.length) { cambia = true; via.forEach(i => g[i] = 0); vivi = vivi.filter(i => g[i]); }
      }
    }
    const ORD = [-N, 1, N, -1, -N + 1, N + 1, N - 1, -N - 1];   // prima i vicini diritti, poi i diagonali
    const vicini = i => ORD.filter(o => g[i + o]).map(o => i + o);
    const visto = new Uint8Array(N * N), linee = [];
    const segui = da => {
      const l = [da]; visto[da] = 1;
      for (let i = da; ;) {
        const n = l.length, dir = n > 4 ? [i % N - l[n - 5] % N, (i / N | 0) - (l[n - 5] / N | 0)] : null;
        const f = vicini(i).filter(j => !visto[j]);
        if (!f.length) break;
        // agli incroci si va il più dritto possibile
        if (dir && f.length > 1) f.sort((a, b) => { const s = j => { const u = j % N - i % N, w = (j / N | 0) - (i / N | 0); return (u * dir[0] + w * dir[1]) / Math.hypot(u, w); }; return s(b) - s(a); });
        i = f[0]; visto[i] = 1; l.push(i);
      }
      return l;
    };
    const punti = l => l.map(i => [(i % N + 0.5) / N * 100, ((i / N | 0) + 0.5) / N * 100]);
    const liscia = (l, ch) => l.map((q, i) => {
      if (!ch && (i === 0 || i === l.length - 1)) return q;
      let a = 0, b = 0, n = 0;
      for (let k = -3; k <= 3; k++) { let j = i + k; if (ch) j = (j + l.length) % l.length; if (j < 0 || j >= l.length) continue; a += l[j][0]; b += l[j][1]; n++; }
      return [a / n, b / n];
    });
    const aggiungi = l => {
      if (l.length < 7) return;
      const q = punti(l), ch = l.length > 12 && dist(q[0], q[q.length - 1]) < 1.2;
      const s = liscia(q, ch); if (ch) s.push(s[0]);
      linee.push({ p: s, chiusa: ch });
    };
    for (const i of vivi) if (!visto[i] && vicini(i).length === 1) aggiungi(segui(i));
    for (const i of vivi) if (!visto[i]) aggiungi(segui(i));
    return linee;
  }

  /* ---------- dalle linee ai punti ---------- */
  // spezza dove la linea fa un angolo vero, così un punto non lo taglia
  function pezzi(l, passo) {
    const p = l.p, cum = [0]; for (let i = 1; i < p.length; i++) cum.push(cum[i - 1] + dist(p[i - 1], p[i]));
    const w = Math.max(2, Math.round(passo * 0.35 / (cum[cum.length - 1] / (p.length - 1)))), tagli = [0];
    let i = w;
    while (i < p.length - w) {
      let migliore = -1, forza = 0.9, fine = Math.min(p.length - w, i + w);   // 0.9 rad ≈ 50°
      for (let k = i; k < fine; k++) {
        const a = Math.atan2(p[k][1] - p[k - w][1], p[k][0] - p[k - w][0]), b = Math.atan2(p[k + w][1] - p[k][1], p[k + w][0] - p[k][0]);
        const t = Math.abs(Math.atan2(Math.sin(b - a), Math.cos(b - a)));
        if (t > forza) { forza = t; migliore = k; }
      }
      if (migliore > 0) { tagli.push(migliore); i = migliore + w; } else i = fine;
    }
    tagli.push(p.length - 1);
    return tagli.slice(1).map((t, k) => p.slice(tagli[k], t + 1)).filter(q => q.length > 1);
  }
  // divide un pezzo in tratti uguali, il più vicino possibile alla lunghezza scelta
  function dividi(q, passo) {
    const L = lunga(q), n = Math.max(1, Math.round(L / passo)), s = L / n, out = [q[0]];
    let fatto = 0, i = 1;
    for (let k = 1; k < n; k++) {
      while (i < q.length - 1 && fatto + dist(q[i - 1], q[i]) < k * s) { fatto += dist(q[i - 1], q[i]); i++; }
      const d = dist(q[i - 1], q[i]) || 1, t = (k * s - fatto) / d;
      out.push([q[i - 1][0] + (q[i][0] - q[i - 1][0]) * t, q[i - 1][1] + (q[i][1] - q[i - 1][1]) * t]);
    }
    out.push(q[q.length - 1]);
    return out;
  }
  const f = v => +v.toFixed(3);
  // anellino: stretto dove comincia, tondo in fondo
  function anello(a, b) {
    const x = b[0] - a[0], y = b[1] - a[1], P = (u, v) => f(a[0] + x * u - y * v) + " " + f(a[1] + y * u + x * v);
    return `M${P(0, 0)}C${P(0.3, 0.42)} ${P(1.06, 0.46)} ${P(1.04, 0)}C${P(1.06, -0.46)} ${P(0.3, -0.42)} ${P(0, 0)}`;
  }
  // una goccia chiusa è un punto margherita: resta intera, con il puntino che la ferma in punta; anche i cerchietti restano interi
  function petalo(l, k, lato, petaloMax) {
    const giro = lunga(l.p); if (giro > petaloMax || giro > lato * 0.45) return "";
    const p = l.p, w = Math.max(2, Math.round(p.length / 12)); let base = 0, forza = 0;
    for (let i = 0; i < p.length; i++) {
      const A = p[(i - w + p.length) % p.length], B = p[(i + w) % p.length];
      const a = Math.atan2(p[i][1] - A[1], p[i][0] - A[0]), b = Math.atan2(B[1] - p[i][1], B[0] - p[i][0]), t = Math.abs(Math.atan2(Math.sin(b - a), Math.cos(b - a)));
      if (t > forza) { forza = t; base = i; }
    }
    if (forza < 1 && giro > lato * 0.14) return "";   // tonda e grande: si fa a catenella
    let d = "M" + p.map(q => f(q[0]) + " " + f(q[1])).join("L") + "Z";
    if (forza >= 1 && giro > lato * 0.1) {
      const o = p[base], punta = p.reduce((m, q) => dist(q, o) > dist(m, o) ? q : m, o), r = dist(punta, o);
      const u = [(punta[0] - o[0]) / r, (punta[1] - o[1]) / r], c = k;
      if (r > c) d += `M${f(punta[0] - u[0] * c * 0.35)} ${f(punta[1] - u[1] * c * 0.35)}L${f(punta[0] + u[0] * c * 0.65)} ${f(punta[1] + u[1] * c * 0.65)}`;
    }
    return d;
  }
  // passo = lunghezza del punto, filo = spessore, petaloMax = giro massimo di un petalo; tutto nelle unità del disegno, largo «lato»
  function tracciato(linee, tecnica, passo, filo, lato, petaloMax) {
    let d = "";
    for (const l of linee) {
      const uno = tecnica === "margherita" && l.chiusa ? petalo(l, passo * 0.35, lato, petaloMax) : "";
      if (uno) { d += uno; continue; }
      for (const q of pezzi(l, passo)) {
        const v = dividi(q, passo);
        for (let i = 1; i < v.length; i++) {
          const a = v[i - 1], b = v[i], L = dist(a, b); if (!L) continue;
          if (tecnica === "margherita") { d += anello(a, b); continue; }
          const g = Math.min(L * 0.3, filo / 2 + passo * 0.06), x = (b[0] - a[0]) / L * g, y = (b[1] - a[1]) / L * g;
          d += `M${f(a[0] + x)} ${f(a[1] + y)}L${f(b[0] - x)} ${f(b[1] - y)}`;
        }
      }
    }
    return d;
  }
  return { daTratti, daImmagine, tracciato };
})();
window.PUNTI = PUNTI;
