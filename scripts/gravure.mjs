// Transforme une illustration en dessin à la main : on devine la créature, on repasse ses contours, on hachure ses ombres.
import {rng} from "./rng.mjs";

const lisse = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// Flou de boîte répété trois fois, proche d'un flou gaussien.
function flou(src, w, h, sigma) {
  let a = Float32Array.from(src), b = new Float32Array(a.length); const r = Math.max(1, Math.round(sigma * .98));
  for (let p = 0; p < 3; p++) for (const [n, m, pas, saut] of [[h, w, 1, w], [w, h, w, 1]]) {
    for (let i = 0; i < n; i++) {
      const o = i * saut; let s = a[o] * (r + 1); for (let k = 1; k <= r; k++) s += a[o + Math.min(k, m - 1) * pas];
      for (let j = 0; j < m; j++) { b[o + j * pas] = s / (2 * r + 1); s += a[o + Math.min(j + r + 1, m - 1) * pas] - a[o + Math.max(j - r, 0) * pas]; }
    }
    [a, b] = [b, a];
  }
  return a;
}
// Lecture bilinéaire d'une petite grille en coordonnées 0..1.
function lire(g, gw, gh, u, v) {
  const x = Math.min(gw - 1.001, Math.max(0, u * (gw - 1))), y = Math.min(gh - 1.001, Math.max(0, v * (gh - 1))), i = x | 0, j = y | 0, fx = x - i, fy = y - j, o = j * gw + i;
  return (g[o] * (1 - fx) + g[o + 1] * fx) * (1 - fy) + (g[o + gw] * (1 - fx) + g[o + gw + 1] * fx) * fy;
}
// Bruit lisse, entre -1 et 1, dont les bosses mesurent environ « pas » pixels.
function bruit(r, w, h, pas) {
  const gw = Math.ceil(w / pas) + 3, gh = Math.ceil(h / pas) + 3, g = Float32Array.from({length: gw * gh}, () => r.next() * 2 - 1);
  return (x, y) => { const X = x / pas, Y = y / pas, i = X | 0, j = Y | 0; let fx = X - i, fy = Y - j; fx *= fx * (3 - 2 * fx); fy *= fy * (3 - 2 * fy); const o = j * gw + i; return (g[o] * (1 - fx) + g[o + 1] * fx) * (1 - fy) + (g[o + gw] * (1 - fx) + g[o + gw + 1] * fx) * fy; };
}

// Où est la créature ? Couleurs et netteté du centre contre celles des bords, affinées par passes (le décor peint est plus flou).
function silhouette(rgb, L, A, w, h) {
  const gw = 112, gh = Math.max(8, Math.round(gw * h / w)), n = gw * gh;
  let vide = 0; for (let i = 0; i < A.length; i += 7) vide += A[i] < .1; vide /= A.length / 7;
  if (vide > .04) return {g: null, vide: true};
  const net = new Float32Array(w * h), doux = flou(L, w, h, 2.5); for (let i = 0; i < net.length; i++) net[i] = Math.abs(L[i] - doux[i]);
  const netF = flou(net, w, h, w / 45), c = [0, 1, 2].map(() => new Float32Array(n)), N = new Float32Array(n);
  for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) {
    const X0 = x * w / gw | 0, Y0 = y * h / gh | 0, X1 = Math.max(X0 + 1, (x + 1) * w / gw | 0), Y1 = Math.max(Y0 + 1, (y + 1) * h / gh | 0); let k = 0, s = [0, 0, 0];
    for (let Y = Y0; Y < Y1; Y += 2) for (let X = X0; X < X1; X += 2) { const o = (Y * w + X) * 4; s[0] += rgb[o]; s[1] += rgb[o + 1]; s[2] += rgb[o + 2]; k++; }
    for (let q = 0; q < 3; q++) c[q][y * gw + x] = s[q] / k; N[y * gw + x] = netF[Y0 * w + X0];
  }
  const rang = f => { const t = [...f].sort((a, b) => a - b); return (v, k) => { let a = 0, b = t.length; while (a < b) { const m = a + b >> 1; t[m] < v ? a = m + 1 : b = m; } return Math.min(k - 1, a / t.length * k | 0); }; };
  const rc = c.map(rang), rn = rang(N), cle = new Uint16Array(n), K = 7;
  for (let i = 0; i < n; i++) cle[i] = ((rc[0](c[0][i], K) * K + rc[1](c[1][i], K)) * K + rc[2](c[2][i], K)) * 4 + rn(N[i], 4);
  const prior = new Float32Array(n); for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) { const u = x / gw * 2 - 1, v = y / gh * 2 - .96; prior[y * gw + x] = .04 + .9 * Math.exp(-(Math.abs(u / .74) ** 2.6) - Math.abs(v / .86) ** 3); }
  let p = prior;
  for (let t = 0; t < 7; t++) {
    const F = new Float32Array(K ** 3 * 4).fill(.15), B = new Float32Array(K ** 3 * 4).fill(.15); let sf = 0, sb = 0;
    for (let i = 0; i < n; i++) { F[cle[i]] += p[i]; B[cle[i]] += 1 - p[i]; sf += p[i]; sb += 1 - p[i]; }
    const q = new Float32Array(n); for (let i = 0; i < n; i++) { const a = prior[i] * (F[cle[i]] / sf) ** 1.2, b = (1 - prior[i]) * (B[cle[i]] / sb) ** 1.2; q[i] = a / (a + b); }
    p = flou(q, gw, gh, 1.6);
  }
  // On garde le morceau principal, celui du centre.
  const vu = new Uint8Array(n); let mieux = null;
  for (let i = 0; i < n; i++) if (!vu[i] && p[i] > .42) { const pile = [i], bloc = []; vu[i] = 1; let poids = 0; while (pile.length) { const o = pile.pop(), x = o % gw; bloc.push(o); poids += p[o] * prior[o]; for (const v of [x && o - 1, x < gw - 1 && o + 1, o - gw, o + gw]) if (v > 0 && v < n && !vu[v] && p[v] > .42) { vu[v] = 1; pile.push(v); } } if (!mieux || poids > mieux.poids) mieux = {poids, bloc}; }
  const g = new Float32Array(n); for (const o of mieux?.bloc ?? []) g[o] = 1;
  const part = (mieux?.bloc.length ?? 0) / n; // si le tri échoue, on se rabat sur le centre de l'image
  const fin = flou(g, gw, gh, 1.8); for (let i = 0; i < n; i++) g[i] = part < .1 || part > .8 ? prior[i] : Math.max(fin[i], .16 * prior[i]);
  return {g, gw, gh};
}

const MAIN = {
  1: {trait: 2.1, force: 11, seuil: .075, tremble: 8, pas: 80, double: .55, hachure: 12, epais: .12, noir: .62, croise: 9, grain: .55, courbe: 0, ombre: 0},
  2: {trait: 1.5, force: 10, seuil: .07, tremble: 2.2, pas: 45, double: .28, hachure: 8.2, epais: .28, noir: .42, croise: .78, grain: .35, courbe: 16, ombre: .1},
  3: {trait: .95, force: 12, seuil: .05, tremble: .8, pas: 50, double: 0, hachure: 4.6, epais: .46, noir: .24, croise: .58, grain: .12, courbe: 34, ombre: .08},
};

// Rectangle utile : ce qui dépasse une opacité donnée, avec une marge.
function rogner({data, width: w, height: h}, opacite, marge) {
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (data[(y * w + x) * 4 + 3] > opacite) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; y1 = y; }
  if (x1 < 0) return {data, width: w, height: h};
  x0 = Math.max(0, x0 - marge); y0 = Math.max(0, y0 - marge); x1 = Math.min(w - 1, x1 + marge); y1 = Math.min(h - 1, y1 + marge);
  const W = x1 - x0 + 1, H = y1 - y0 + 1, d = new Uint8ClampedArray(W * H * 4);
  for (let y = 0; y < H; y++) { const o = ((y + y0) * w + x0) * 4; d.set(data.subarray(o, o + W * 4), y * W * 4); }
  return {data: d, width: W, height: H};
}

export function sketch(image, {skill = 2, seed = "0"} = {}) {
  // Une image encadrée de bandes transparentes n'est pas une image détourée : on ôte d'abord les bandes.
  const {data, width: w, height: h} = rogner(image, 128, 0);
  const M = MAIN[skill] ?? MAIN[2], r = rng(seed + "dessin"), n = w * h, ech = Math.max(w, h) / 700;
  const L = new Float32Array(n), A = new Float32Array(n);
  for (let i = 0, o = 0; i < n; i++, o += 4) { const a = data[o + 3] / 255; A[i] = a; L[i] = (data[o] * .299 + data[o + 1] * .587 + data[o + 2] * .114) / 255 * a + (1 - a); }
  const sil = silhouette(data, L, A, w, h);
  const masque = new Float32Array(n), Aflou = sil.vide ? flou(A, w, h, 1.5) : null;
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) masque[i] = Aflou ? Aflou[i] : lire(sil.g, sil.gw, sil.gh, x / w, y / h);
  // Lumière ramenée à un contraste local constant : une image sombre donne autant de traits qu'une claire.
  const large = Math.max(w, h) / (skill === 1 ? 13 : 22), V = L.map(v => Math.pow(v, .8)), moy = flou(V, w, h, large), carre = new Float32Array(n); for (let i = 0; i < n; i++) carre[i] = (V[i] - moy[i]) ** 2;
  const ecart = flou(carre, w, h, large), Z = new Float32Array(n); for (let i = 0; i < n; i++) Z[i] = (V[i] - moy[i]) / (Math.sqrt(Math.max(0, ecart[i])) + .035);
  // Un trait naît là où la lumière, ou la couleur, devient plus sombre que son voisinage.
  const trait = new Float32Array(n), C = new Float32Array(n);
  for (let i = 0, o = 0; i < n; i++, o += 4) C[i] = (data[o] - data[o + 2]) / 255 * A[i];
  const tracer = (f, taille, poids) => { const fin = flou(f, w, h, taille * ech), gros = flou(f, w, h, taille * 1.9 * ech); for (let i = 0; i < n; i++) trait[i] = Math.max(trait[i], poids * lisse(M.seuil, M.seuil + 1.6 / M.force, gros[i] - fin[i])); };
  tracer(Z, M.trait, 1); if (skill === 3) tracer(Z, 1.9, .8);
  const cm = flou(C, w, h, large); for (let i = 0; i < n; i++) C[i] = (cm[i] - C[i]) * 5; // une teinte qui change fait aussi un bord
  tracer(C, M.trait * 1.3, .75); if (skill === 2) tracer(Z, M.trait * 2.2, .9);
  // Ombres : mélange du ton réel (étalé sur la créature seule) et du modelé local.
  const ton = flou(L, w, h, 3.2 * ech), modele = flou(Z, w, h, (skill === 3 ? 1.6 : 2.6) * ech), hist = new Float32Array(256); let tot = 0;
  for (let i = 0; i < n; i += 3) if (masque[i] > .5) { hist[Math.min(255, ton[i] * 255 | 0)]++; tot++; }
  const rang = new Float32Array(256); for (let i = 0, c = 0; i < 256; i++) { c += hist[i]; rang[i] = tot ? c / tot : i / 255; }
  const forme = flou(L, w, h, 9 * ech);
  // Une image détourée donne un contour franc ; ailleurs, les bords de l'image suffisent.
  const bord = new Float32Array(n), dilue = flou(masque, w, h, 2 * ech); if (sil.vide) for (let i = 0; i < n; i++) bord[i] = Math.max(0, 1 - Math.abs(dilue[i] - .5) * 5.5);

  const tx = bruit(r, w, h, M.pas * ech), ty = bruit(r, w, h, M.pas * ech), t2x = bruit(r, w, h, M.pas * .8 * ech), t2y = bruit(r, w, h, M.pas * .8 * ech), vx = bruit(r, w, h, 9 * ech), coupe = bruit(r, w, h, 26 * ech), marge = bruit(r, w, h, 55 * ech), grain = bruit(r, w, h, 1.7), T = M.tremble * ech;
  const angle = .7 + r.next() * .35, ca = Math.cos(angle), sa = Math.sin(angle), angle2 = angle + 1.15, cb = Math.cos(angle2), sb = Math.sin(angle2), pas = M.hachure * ech;
  const lu = (f, x, y) => { const X = x < 0 ? 0 : x > w - 1 ? w - 1 : x | 0, Y = y < 0 ? 0 : y > h - 1 ? h - 1 : y | 0; return f[Y * w + X]; };
  const ligne = (u, ep) => { const d = Math.abs(u - Math.floor(u) - .5); return ep <= 0 ? 0 : 1 - lisse(ep * .5 - .09, ep * .5 + .09, d); };
  const out = new Uint8ClampedArray(n * 4);
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
    // Papier libre près des bords, selon une limite irrégulière.
    const loin = Math.min(x, w - x, y, h - y) / Math.min(w, h), cadre = lisse(sil.vide ? -.03 : .012, sil.vide ? .02 : .1, loin + marge(x, y) * .035); if (!cadre) continue;
    const dx = tx(x, y) * T, dy = ty(x, y) * T, X = x + dx, Y = y + dy, m = lu(masque, X, Y), dans = lisse(.3, .62, m + marge(x, y) * .06);
    let encre = lu(trait, X, Y) * (.1 * lisse(.05, .3, m) * (skill > 1 ? 1 : .3) + .9 * dans);
    encre = Math.max(encre, lu(bord, X, Y) * .8);
    if (M.double) { const X2 = x + t2x(x, y) * T * 1.5, Y2 = y + t2y(x, y) * T * 1.5; encre = Math.max(encre, M.double * lu(trait, X2, Y2) * lisse(.35, .6, lu(masque, X2, Y2))); }
    if (dans > .02) {
      const nuit = Math.min(1, Math.max(0, .46 * (1 - rang[Math.min(255, lu(ton, X, Y) * 255 | 0)]) + .54 * (.48 - .5 * lu(modele, X, Y)))) * dans;
      if (nuit > M.noir) {
        const p = lu(forme, X, Y) * M.courbe * ech, v = vx(x, y) * T * .35, ep = M.epais * lisse(M.noir, 1, nuit) + .1, leve = lisse(-.75, -.45, coupe(x, y) + (nuit - M.noir) * 1.5);
        let hach = ligne((x * ca + y * sa + p + v + dx) / pas, ep) * leve;
        if (nuit > M.croise) hach = Math.max(hach, ligne((x * cb + y * sb - p + v + dy) / pas, ep * lisse(M.croise - .1, 1, nuit) + .06));
        encre = Math.max(encre, hach * (.62 + .3 * nuit), M.ombre * nuit);
      }
    }
    encre *= cadre * (1 - M.grain * (.5 + .5 * grain(x, y))) * (.88 + .12 * coupe(x, y));
    if (encre > .02) { const o = i * 4; out[o] = 44; out[o + 1] = 32; out[o + 2] = 24; out[o + 3] = Math.min(1, encre * (skill === 1 ? 1.45 : 1.2)) * 255; }
  }
  return rogner({data: out, width: w, height: h}, 60, Math.round(8 * ech));
}
