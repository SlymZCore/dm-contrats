// Illustration peinte -> dessin à la main, à l'encre ou au fusain, sur fond transparent.
// 1. isoler le sujet  2. égaliser les ombres  3. suivre les contours et les tracer comme des traits  4. hachurer les ombres
// Rien n'est filtré « en bloc » : chaque marque est un trait de plume qui a un début, une pression et une fin.

const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

function rngFrom(seed) {
  const st = new Int32Array([2166136261]);
  for (const c of String(seed)) st[0] = Math.imul(st[0] ^ c.charCodeAt(0), 16777619);
  return () => { let t = st[0] = (st[0] + 0x6d2b79f5) | 0; t = Math.imul(t ^ (t >>> 15), 1 | t); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** Flou en boîte O(n), répété pour approcher une gaussienne. Les colonnes se somment ligne par ligne (mémoire contiguë). */
function blur(src, w, h, r, passes = 2) {
  r = Math.max(1, Math.round(r));
  let a = Float32Array.from(src), b = new Float32Array(a.length);
  const col = new Float64Array(w);
  while (passes--) {
    for (let y = 0; y < h; y++) {
      const o = y * w; let sum = 0, cnt = Math.min(r, w);
      for (let x = 0; x < cnt; x++) sum += a[o + x];
      for (let x = 0; x < w; x++) {
        if (x + r < w) { sum += a[o + x + r]; cnt++; }
        if (x > r) { sum -= a[o + x - r - 1]; cnt--; }
        b[o + x] = sum / cnt;
      }
    }
    col.fill(0); let cnt = Math.min(r, h);
    for (let y = 0; y < cnt; y++) for (let x = 0; x < w; x++) col[x] += b[y * w + x];
    for (let y = 0; y < h; y++) {
      if (y + r < h) { const o = (y + r) * w; cnt++; for (let x = 0; x < w; x++) col[x] += b[o + x]; }
      if (y > r) { const o = (y - r - 1) * w; cnt--; for (let x = 0; x < w; x++) col[x] -= b[o + x]; }
      const o = y * w, inv = 1 / cnt; for (let x = 0; x < w; x++) a[o + x] = col[x] * inv;
    }
  }
  return a;
}

/** Grand flou : calculé sur une vignette au quart, puis agrandi. */
function wideBlur(src, W, H, r, passes = 2) {
  const f = Math.min(4, Math.floor(r / 3)); if (f < 2) return blur(src, W, H, r, passes);
  const w = Math.ceil(W / f), h = Math.ceil(H / f), s = new Float32Array(w * h), c = new Uint8Array(w * h);
  for (let y = 0; y < H; y++) { const o = (y / f | 0) * w; for (let x = 0; x < W; x++) { const j = o + (x / f | 0); s[j] += src[y * W + x]; c[j]++; } }
  for (let j = 0; j < s.length; j++) s[j] /= c[j];
  return enlarge(blur(s, w, h, r / f, passes), w, h, W, H);
}

function enlarge(s, w, h, W, H) {
  const out = new Float32Array(W * H), X = new Int32Array(W), U = new Float32Array(W);
  for (let x = 0; x < W; x++) { const v = clamp((x + .5) / W * w - .5, 0, w - 1.001); X[x] = v; U[x] = v - X[x]; }
  for (let y = 0; y < H; y++) {
    const v = clamp((y + .5) / H * h - .5, 0, h - 1.001), y0 = v | 0, q = v - y0, o = y0 * w;
    for (let x = 0; x < W; x++) { const j = o + X[x], u = U[x]; out[y * W + x] = (s[j] * (1 - u) + s[j + 1] * u) * (1 - q) + (s[j + w] * (1 - u) + s[j + w + 1] * u) * q; }
  }
  return out;
}

/** Filtre guidé : lisse la peinture, garde les arêtes. */
function guided(guide, src, w, h, r, eps) {
  const n = w * h, mul = (a, b) => { const o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = a[i] * b[i]; return o; };
  const mg = blur(guide, w, h, r, 1), ms = blur(src, w, h, r, 1), gg = blur(mul(guide, guide), w, h, r, 1), gs = blur(mul(guide, src), w, h, r, 1);
  const a = new Float32Array(n), b = new Float32Array(n);
  for (let i = 0; i < n; i++) { a[i] = (gs[i] - mg[i] * ms[i]) / (gg[i] - mg[i] * mg[i] + eps); b[i] = ms[i] - a[i] * mg[i]; }
  const ma = blur(a, w, h, r, 1), mb = blur(b, w, h, r, 1), o = new Float32Array(n);
  for (let i = 0; i < n; i++) o[i] = ma[i] * guide[i] + mb[i];
  return o;
}

/** Où est le monstre ? Modèle de couleurs sujet/décor affiné par itérations, avec trois a priori : centre, netteté, bords. */
function subject(planes, detail, alpha, W, H, box) {
  const k = Math.max(W, H) / 88, w = Math.max(8, Math.round(W / k)), h = Math.max(8, Math.round(H / k)), n = w * h;
  const shrink = p => {
    const o = new Float32Array(n), c = new Float32Array(n);
    for (let y = 0; y < H; y++) { const yy = Math.min(h - 1, (y / H * h) | 0) * w; for (let x = 0; x < W; x++) { const j = yy + Math.min(w - 1, (x / W * w) | 0); o[j] += p[y * W + x]; c[j]++; } }
    for (let j = 0; j < n; j++) o[j] /= c[j] || 1;
    return o;
  };
  const f = planes.map(shrink), A = shrink(alpha), D = blur(shrink(detail), w, h, 2, 1);
  const sorted = Float32Array.from(D).sort(), d50 = sorted[n >> 1] || 1e-4;
  // k-moyennes sur la couleur : la palette du tableau
  const K = 14, cen = [], lab = new Uint8Array(n);
  for (let c = 0; c < K; c++) { const j = ((c + 0.5) / K * n) | 0; cen.push(f.map(p => p[(j * 7919) % n])); }
  for (let it = 0; it < 7; it++) {
    const s = cen.map(() => [0, 0, 0, 0]);
    for (let j = 0; j < n; j++) {
      let best = 0, bd = 9;
      for (let c = 0; c < K; c++) { const q = cen[c], d = (f[0][j] - q[0]) ** 2 + 2 * (f[1][j] - q[1]) ** 2 + 2 * (f[2][j] - q[2]) ** 2; if (d < bd) { bd = d; best = c; } }
      lab[j] = best; const t = s[best]; t[0] += f[0][j]; t[1] += f[1][j]; t[2] += f[2][j]; t[3]++;
    }
    s.forEach((t, c) => { if (t[3]) cen[c] = [t[0] / t[3], t[1] / t[3], t[2] / t[3]]; });
  }
  const prior = new Float32Array(n); let m = new Float32Array(n);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const j = y * w + x, dx = (((x + .5) / w * W - box[0]) / (box[2] - box[0]) - .5) / .36, dy = (((y + .5) / h * H - box[1]) / (box[3] - box[1]) - .45) / .37;
    prior[j] = 2.2 - 1.75 * (dx * dx + dy * dy) + 1.1 * clamp(Math.log(D[j] / d50 + 1e-3), -1.2, 1.2);
    m[j] = 1 / (1 + Math.exp(-prior[j]));
  }
  for (let it = 0; it < 6; it++) {
    const fg = new Float32Array(K), all = new Float32Array(K); let F = 0;
    for (let j = 0; j < n; j++) { fg[lab[j]] += m[j]; all[lab[j]]++; F += m[j]; }
    const u = new Float32Array(n);
    for (let j = 0; j < n; j++) { const c = lab[j], pf = fg[c] / F + 1e-3, pb = (all[c] - fg[c]) / (n - F) + 1e-3; u[j] = prior[j] + 1.0 * clamp(Math.log(pf / pb), -1.8, 1.8); }
    // lissage qui respecte les arêtes : un voisin de même couleur a la même étiquette
    for (let s = 0; s < 10; s++) {
      const o = new Float32Array(n);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const j = y * w + x; let a = u[j] * .35 + (m[j] * 4 - 2) * .2, b = .55;
        for (const q of [x ? j - 1 : j, x < w - 1 ? j + 1 : j, y ? j - w : j, y < h - 1 ? j + w : j]) {
          const e = Math.exp(-90 * ((f[0][j] - f[0][q]) ** 2 + 2 * (f[1][j] - f[1][q]) ** 2 + 2 * (f[2][j] - f[2][q]) ** 2));
          a += e * (m[q] * 6 - 3); b += e;
        }
        o[j] = 1 / (1 + Math.exp(-1.6 * a / b));
      }
      m = o;
    }
  }
  // agrandir, puis recoller aux arêtes de l'image
  for (let j = 0; j < n; j++) m[j] *= A[j];
  const up = enlarge(m, w, h, W, H);
  return guided(planes[0], up, W, H, Math.round(k * 1.5), 1e-3);
}

const STYLE = {
  1: { ink: [38, 29, 24], pre: 5, minLen: 32, hi: .12, lo: .05, width: 5, wobble: 2.2, warp: 15, gap: 12, len: 40, tones: [.31], fine: .05, eps: .012, fade: .5, twice: .5, grain: .42, dark: .7 },
  2: { ink: [36, 26, 20], pre: 4, minLen: 17, hi: .13, lo: .055, width: 2.1, wobble: .9, warp: 3.5, gap: 7.2, len: 30, tones: [.47, .25], fine: .1, eps: .009, fade: .30, twice: .16, grain: .25, dark: .88 },
  3: { ink: [30, 24, 22], pre: 2, minLen: 7, hi: .075, lo: .03, width: 1.55, wobble: .3, warp: 0, gap: 4.2, len: 26, tones: [.52, .35, .22, .12], fine: .24, eps: .0035, fade: .22, twice: 0, grain: .08, dark: .9 },
};

export function sketch({ data, width: W, height: H }, { skill = 2, seed = "" } = {}) {
  const S = STYLE[clamp(Math.round(skill), 1, 3)], n = W * H, rnd = rngFrom("dessin" + seed), k = Math.max(W, H) / 700;
  const L = new Float32Array(n), rg = new Float32Array(n), yb = new Float32Array(n), alpha = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const a = data[i * 4 + 3] / 255, r = data[i * 4] / 255 * a + 1 - a, g = data[i * 4 + 1] / 255 * a + 1 - a, b = data[i * 4 + 2] / 255 * a + 1 - a;
    L[i] = Math.pow(.3 * r + .59 * g + .11 * b, .6); rg[i] = r - g; yb[i] = (r + g) / 2 - b; alpha[i] = a;
  }
  const detail = new Float32Array(n), l1 = blur(L, W, H, 1, 1);
  for (let i = 0; i < n; i++) detail[i] = Math.abs(L[i] - l1[i]);
  // illustration déjà détourée : sa transparence donne le sujet ; simple marge transparente : on ne garde que le cadre utile
  const box = [W, H, 0, 0]; let solid = 0;
  for (let i = 0; i < n; i++) if (alpha[i] > .5) { const x = i % W, y = (i / W) | 0; solid++; box[0] = Math.min(box[0], x); box[1] = Math.min(box[1], y); box[2] = Math.max(box[2], x); box[3] = Math.max(box[3], y); }
  if (!solid) return { data: new Uint8ClampedArray(n * 4), width: W, height: H };
  const cut = solid / ((box[2] - box[0] + 1) * (box[3] - box[1] + 1)) < .93;
  const mask = cut ? alpha : subject([L, rg, yb], detail, alpha, W, H, box);

  // --- valeurs : contraste local + rang de luminosité dans le sujet, pour qu'un monstre noir dans la nuit reste lisible
  const R = Math.max(W, H) / 11, mean = wideBlur(L, W, H, R, 2), sq = new Float32Array(n);
  for (let i = 0; i < n; i++) sq[i] = (L[i] - mean[i]) ** 2;
  const dev = wideBlur(sq, W, H, R, 2), mean2 = wideBlur(L, W, H, R / 4, 2), sq2 = new Float32Array(n);
  for (let i = 0; i < n; i++) sq2[i] = (L[i] - mean2[i]) ** 2;
  const dev2 = wideBlur(sq2, W, H, R / 4, 2), hist = new Float32Array(256); let sum = 0;
  for (let i = 0; i < n; i++) { hist[clamp(L[i] * 255 | 0, 0, 255)] += mask[i]; sum += mask[i]; }
  for (let v = 0, c = 0; v < 256; v++) { c += hist[v]; hist[v] = c / (sum || 1); }
  let tone = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const rank = hist[clamp(L[i] * 255 | 0, 0, 255)], far = (L[i] - mean[i]) / (2.9 * Math.sqrt(Math.max(0, dev[i])) + .06), close = (L[i] - mean2[i]) / (2.6 * Math.sqrt(Math.max(0, dev2[i])) + .05);
    tone[i] = clamp(.5 + 1.3 * (.46 * (rank - .5) + .4 * far + S.fine * close));
  }
  tone = guided(tone, tone, W, H, Math.round(S.pre * k) + 1, S.eps);
  if (S.pre > 2) tone = blur(tone, W, H, S.pre * k * .4, 1);

  // --- direction des formes (tenseur de structure lissé)
  const gx = new Float32Array(n), gy = new Float32Array(n);
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = y * W + x, a = tone[i - W - 1], b = tone[i - W], c = tone[i - W + 1], d = tone[i - 1], e = tone[i + 1], f = tone[i + W - 1], g = tone[i + W], q = tone[i + W + 1];
    gx[i] = (c + 2 * e + q - a - 2 * d - f) / 4; gy[i] = (f + 2 * g + q - a - 2 * b - c) / 4;
  }
  const xx = new Float32Array(n), yy = new Float32Array(n), xy = new Float32Array(n), mag = new Float32Array(n);
  for (let i = 0; i < n; i++) { xx[i] = gx[i] * gx[i]; yy[i] = gy[i] * gy[i]; xy[i] = gx[i] * gy[i]; mag[i] = Math.sqrt(Math.max(0, xx[i] + yy[i])); }
  const field = r => { const a = wideBlur(xx, W, H, r), b = wideBlur(yy, W, H, r), c = wideBlur(xy, W, H, r), t = new Float32Array(n), co = new Float32Array(n); for (let i = 0; i < n; i++) { t[i] = .5 * Math.atan2(2 * c[i], a[i] - b[i]) + Math.PI / 2; co[i] = Math.sqrt((a[i] - b[i]) ** 2 + 4 * c[i] * c[i]) / (a[i] + b[i] + 1e-6); } return [t, co]; };
  const [near] = field(2.2 * k), [wide, sure] = field(12 * k);

  // --- la feuille : chaque trait est une suite de touches de plume
  const ink = new Float32Array(n);
  const wx = [], wy = []; // déformation maladroite, commune à tous les traits pour que le dessin reste cohérent
  for (let j = 0; j < 4; j++) { wx.push([rnd() * 6, (1 + j) * 2.1 / H, (rnd() - .5) * 2 / (1 + j)]); wy.push([rnd() * 6, (1 + j) * 2.1 / W, (rnd() - .5) * 2 / (1 + j)]); }
  const bend = (x, y) => { let a = x, b = y; if (S.warp) for (let j = 0; j < 4; j++) { a += S.warp * k * wx[j][2] * Math.sin(wx[j][0] + y * wx[j][1] * 3); b += S.warp * k * wy[j][2] * Math.sin(wy[j][0] + x * wy[j][1] * 3); } return [a, b]; };
  const dab = (x, y, r, a) => {
    const x0 = Math.max(0, Math.floor(x - r - 1)), x1 = Math.min(W - 1, Math.ceil(x + r + 1)), y0 = Math.max(0, Math.floor(y - r - 1)), y1 = Math.min(H - 1, Math.ceil(y + r + 1));
    for (let v = y0; v <= y1; v++) for (let u = x0; u <= x1; u++) { const c = clamp(r + .5 - Math.sqrt((u - x) * (u - x) + (v - y) * (v - y))) * a, i = v * W + u; if (c > ink[i]) ink[i] = c; }
  };
  const stroke = (pts, width, force, wob = S.wobble) => {
    const p1 = rnd() * 6, p2 = rnd() * 6, f1 = (.05 + rnd() * .04) / k, f2 = (.16 + rnd() * .1) / k, drift = (rnd() - .5) * wob * 2, m = pts.length;
    let px = null, py;
    for (let i = 0; i < m; i++) {
      const [x0, y0] = pts[i], q = i / Math.max(1, m - 1), w = wob * k;
      const [x, y] = bend(x0 + w * (Math.sin(p1 + i * f1) + .4 * Math.sin(p2 + i * f2)) + drift * q, y0 + w * (Math.cos(p2 + i * f1) + .4 * Math.cos(p1 + i * f2)));
      const taper = Math.min(1, q * 5 + .25, (1 - q) * 4 + .12), press = taper * (.82 + .18 * Math.sin(p1 + i * f1 * 1.7)), r = width * k * press / 2;
      const steps = px === null ? 1 : Math.max(1, Math.ceil(Math.hypot(x - px, y - py) / .8));
      for (let s = 1; s <= steps; s++) dab(px === null ? x : px + (x - px) * s / steps, px === null ? y : py + (y - py) * s / steps, Math.max(.35, r), force * Math.min(1, .45 + r));
      px = x; py = y;
    }
  };

  // --- bords fondus : loin du sujet, les traits s'arrêtent un à un au lieu de pâlir tous ensemble
  const edge = (x, y) => { const u = Math.min(x - box[0], box[2] - x) / (box[2] - box[0]), v = Math.min(y - box[1], box[3] - y) / (box[3] - box[1]); return cut ? 1 : smooth(.008, .07, u) * smooth(.008, .07, v) * smooth(0, .16, u + v - .06); };
  const halo = wideBlur(mask, W, H, 14 * k, 2), keep = new Float32Array(n), ph = [rnd() * 6, rnd() * 6, rnd() * 6];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, wav = .08 * Math.sin(ph[0] + x * .021 / k + 2 * Math.sin(ph[1] + y * .013 / k)) + .06 * Math.sin(ph[2] + y * .031 / k + x * .012 / k);
    keep[i] = smooth(S.fade, S.fade + .5, Math.max(mask[i], halo[i] * 1.15) + wav) * clamp(edge(x, y) * 1.25 + wav);
  }

  // --- contours : on suit les crêtes du gradient, de la plus franche à la plus timide
  const local = wideBlur(mag, W, H, 26 * k, 1), resp = new Float32Array(n), seeds = [];
  for (let i = 0; i < n; i++) resp[i] = mag[i] / (local[i] * 1.5 + .055) * .16 * Math.sqrt(Math.max(0, keep[i]));
  const at = (a, x, y) => a[clamp(y + .5 | 0, 0, H - 1) * W + clamp(x + .5 | 0, 0, W - 1)];
  for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) {
    const i = y * W + x, v = resp[i]; if (v < S.hi) continue;
    const c = Math.cos(near[i] + Math.PI / 2), s = Math.sin(near[i] + Math.PI / 2);
    if (v >= at(resp, x + c, y + s) && v >= at(resp, x - c, y - s)) seeds.push(i);
  }
  seeds.sort((a, b) => resp[b] - resp[a] || a - b);
  const used = new Uint8Array(n), block = Math.max(1, Math.round((S.pre * .55 + .8) * k));
  const walk = (x, y, dir) => {
    const out = []; let t = at(near, x, y) + (dir < 0 ? Math.PI : 0);
    for (let s = 0; s < 260 * k; s++) {
      let a = at(near, x, y); if (Math.cos(a - t) < 0) a += Math.PI;
      let turn = Math.atan2(Math.sin(a - t), Math.cos(a - t)); if (Math.abs(turn) > .9) break; t += turn * .6;
      x += Math.cos(t); y += Math.sin(t);
      const c = -Math.sin(t), d = Math.cos(t), v0 = at(resp, x, y), vp = at(resp, x + c, y + d), vm = at(resp, x - c, y - d);
      if (vp > v0 && vp >= vm) { x += c * .5; y += d * .5; } else if (vm > v0) { x -= c * .5; y -= d * .5; }
      if (x < 2 || y < 2 || x > W - 3 || y > H - 3 || Math.max(v0, vp, vm) < S.lo || (s > 2 && at(used, x, y))) break;
      out.push([x, y]);
    }
    return out;
  };
  const lines = [];
  for (const i of seeds) {
    if (used[i]) continue;
    const x = i % W, y = (i / W) | 0, pts = [...walk(x, y, -1).reverse(), [x, y], ...walk(x, y, 1)];
    if (pts.length < S.minLen * k) { used[i] = 1; continue; }
    let force = 0, a0 = W, a1 = 0, b0 = H, b1 = 0;
    for (const [a, b] of pts) { a0 = Math.min(a0, a); a1 = Math.max(a1, a); b0 = Math.min(b0, b); b1 = Math.max(b1, b); }
    if (Math.hypot(a1 - a0, b1 - b0) < 11 * k && at(halo, x, y) < .97) continue; // braises, flocons, poussières : pas dignes d'un trait
    for (const [a, b] of pts) { force += at(resp, a, b); for (let v = -block; v <= block; v++) for (let u = -block; u <= block; u++) { const q = clamp((b | 0) + v, 0, H - 1) * W + clamp((a | 0) + u, 0, W - 1); used[q] = 1; } }
    lines.push([pts, force / pts.length]);
  }

  // --- hachures : couches croisées, chacune ne descend que dans sa part d'ombre
  const angle = -Math.PI / 4 + (rnd() - .5) * .35;
  S.tones.forEach((limit, layer) => {
    const gap = S.gap * k * (1 + layer * .12), base = angle + [0, 1.15, .55, -.5][layer];
    for (let y = gap / 2; y < H; y += gap) for (let x = gap / 2; x < W; x += gap * 1.25) {
      const sx = x + (rnd() - .5) * gap * 1.3, sy = y + (rnd() - .5) * gap * 1.3, r1 = rnd(), r2 = rnd(), r3 = rnd();
      if (sx < 1 || sy < 1 || sx > W - 2 || sy > H - 2) continue;
      const dark = limit - at(tone, sx, sy), kp = at(keep, sx, sy);
      if (dark < 0 || r1 > kp * 1.15 || r2 > .35 + dark * 5) continue;
      const half = S.len * k * (.45 + r3 * .55) * (.6 + clamp(dark * 2) * .6), go = dir => {
        const out = []; let u = sx, v = sy, t = null;
        for (let s = 0; s < half; s++) {
          let f = at(wide, u, v); if (Math.cos(f - base) < 0) f += Math.PI; // la hachure épouse la forme sans quitter son angle
          const d = Math.atan2(Math.sin(f - base), Math.cos(f - base)), want = base + d * .7 * smooth(.1, .5, at(sure, u, v)); t = t === null ? want : t + (want - t) * .12;
          u += Math.cos(t) * dir; v += Math.sin(t) * dir;
          if (u < 1 || v < 1 || u > W - 2 || v > H - 2 || at(tone, u, v) > limit + .035 || at(keep, u, v) < r1 * .5) break;
          out.push([u, v]);
        }
        return out;
      };
      const pts = [...go(-1).reverse(), [sx, sy], ...go(1)];
      if (pts.length < 5 * k) continue;
      stroke(pts, S.width * (.5 + clamp(dark * 1.6) * .5), S.dark * (.62 + .38 * r3), S.wobble * .5);
    }
  });
  for (const [pts, f] of lines) {
    const force = clamp(.45 + f * 1.9, 0, 1), width = S.width * (.65 + clamp(f * 2.6) * .95);
    stroke(pts, width, force);
    if (rnd() < S.twice) stroke(pts.slice((pts.length * rnd() * .3) | 0), width * .7, force * .7, S.wobble * 1.8); // le trait repris à côté
  }

  // --- encre ou fusain sur la fibre du papier
  const noise = new Float32Array(n); for (let i = 0; i < n; i++) noise[i] = rnd();
  const fib = blur(noise, W, H, 1, 1), out = new Uint8ClampedArray(n * 4);
  for (let i = 0; i < n; i++) {
    const g = clamp((fib[i] - .5) * 3 + .5), v = ink[i] * (1 - S.grain * smooth(.3, .85, g)) * (.9 + .1 * noise[i]);
    out[i * 4] = S.ink[0]; out[i * 4 + 1] = S.ink[1]; out[i * 4 + 2] = S.ink[2]; out[i * 4 + 3] = 290 * v;
  }
  // recadrer sur l'encre : le dessin occupe toute la place qu'on lui donne
  let x0 = W, x1 = 0, y0 = H, y1 = 0;
  for (let i = 0; i < n; i++) if (out[i * 4 + 3] > 60) { const x = i % W, y = (i / W) | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (x1 <= x0 || y1 <= y0) return { data: out, width: W, height: H };
  const m = Math.round(5 * k); x0 = Math.max(0, x0 - m); y0 = Math.max(0, y0 - m); x1 = Math.min(W - 1, x1 + m); y1 = Math.min(H - 1, y1 + m);
  const w = x1 - x0 + 1, h = y1 - y0 + 1, crop = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) crop.set(out.subarray(((y + y0) * W + x0) * 4, ((y + y0) * W + x0 + w) * 4), y * w * 4);
  return { data: crop, width: w, height: h };
}
