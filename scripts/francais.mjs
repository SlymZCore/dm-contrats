// Hasard reproductible, grammaire française et fautes d'orthographe.
export function rngFrom(seed) {
  let h = 1779033703;
  for (const c of String(seed)) h = Math.imul(h ^ c.codePointAt(0), 3432918353), h = (h << 13) | (h >>> 19);
  const next = () => { h = (h + 0x6D2B79F5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  for (let i = 0; i < 4; i++) next();
  const r = { next, chance: p => next() < p, int: (a, b) => a + Math.floor(next() * (b - a + 1)), pick: a => a[Math.floor(next() * a.length)] };
  r.weighted = (items, w) => { const ws = items.map(w); let t = next() * ws.reduce((a, b) => a + b, 0); for (let i = 0; i < items.length; i++) if ((t -= ws[i]) < 0) return items[i]; return items.at(-1); };
  return r;
}
export const norm = s => String(s ?? "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/œ/g, "oe");
export const cap = s => s.replace(/^([«\s"]*)(\p{L})/u, (_, a, b) => a + b.toUpperCase());
/** Minuscule initiale, sauf si le texte s'ouvre sur un nom propre. */
export const low = s => /^\p{Lu}\p{Ll}+ (\p{Lu}|de |est |fuit |n')/u.test(s) && !/^(Le|La|Les|Un|Une|Ce|Il|Elle|On) /.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1);
const vowel = s => /^[aeiou]/.test(norm(s)) || /^(herb|homm|herit|hotel|huiss|hosp)/.test(norm(s));

/** Toutes les formes d'un groupe nominal. proper : nom propre sans article. */
export function noun(n, g = "m", proper = false) {
  const v = vowel(n), f = g === "f";
  const le = proper ? n : v ? "l'" + n : (f ? "la " : "le ") + n;
  return { n, g, proper, le, un: proper ? n : (f ? "une " : "un ") + n, de: (v ? "d'" : "de ") + n,
    du: proper ? (v ? "d'" : "de ") + n : v || f ? "de " + le : "du " + n, au: proper ? "à " + n : v || f ? "à " + le : "au " + n,
    il: f ? "elle" : "il", lui: f ? "elle" : "lui", e: f ? "e" : "", p: f ? "la" : "le" };
}
/** Contractions et élisions que l'assemblage des morceaux a pu laisser passer. */
export const elide = s => s
  .replace(/(?<![\p{L}'])(de|que|ne|je|se|me|jusque|puisque|lorsque) (?=(?:[aeiouàâéèêëîïôûœ]|h(?:erb|omme|érit|ôtel))(?!nz|ui\b))/giu, (_, w) => w.slice(0, -1) + "'")
  .replace(/\b(le|la) (?=(?:aver|attrap|arrêt|achèv|éloign|interdi|excit|aid|a |ont |y )\p{L}*)/gu, "l'").replace(/ {2,}/g, " ");

/** Remplit les jetons {clef} ; majuscule initiale = résultat en majuscule ; {e:masc|fém} choisit selon l'accord. */
export function fill(text, ctx) {
  const one = s => s.replace(/\{([^{}]+)\}/g, (_, raw) => {
    const [key, alt] = raw.split(":"), k = key in ctx ? key : key.charAt(0).toLowerCase() + key.slice(1);
    if (!(k in ctx)) throw new Error("jeton inconnu : " + raw);
    if (alt) { const [m, f] = alt.split("|"); return ctx[k] ? f : m; }
    return k === key ? ctx[k] : cap(ctx[k]);
  });
  let out = text; for (let i = 0; i < 3 && /\{[^{}]+\}/.test(out); i++) out = one(out);
  return sentence(elide(out));
}
export const sentence = s => cap(s).replace(/([.!?] |« )(\p{Ll})/gu, (_, a, b) => a === "« " ? _ : a + b.toUpperCase());

/* ───────── fautes ───────── */
const PHON = { "beaucoup": "bocou", "quelqu'un": "quelcun", "c'est": "sé", "s'est": "sé", "c'était": "sété", "j'ai": "jé", "qui": "ki", "quoi": "koi", "et": "é", "est": "é", "jamais": "jamé", "mais": "mé", "fait": "fé", "faut": "fo", "trop": "tro", "chez": "ché", "vous": "vou", "nous": "nou", "avec": "avèc", "argent": "arjan", "sorceleur": "sorseleur", "nuit": "nui", "temps": "tan", "gens": "jans", "faire": "fère", "tête": "taite", "bête": "baite", "peur": "peure", "enfant": "anfan", "maison": "méson", "monsieur": "mossieu", "femme": "fame", "homme": "ome", "hommes": "omes", "plus": "plu", "dans": "dan", "sans": "san", "sont": "son", "ont": "on", "était": "été", "étaient": "étè", "avait": "avè", "c'étaient": "sété", "quand": "kan", "comme": "come", "après": "apré", "eau": "o", "l'eau": "lo", "aussi": "osi", "chose": "chause", "dit": "di", "deux": "deu", "trois": "troi", "tout": "tou", "tous": "tousse", "très": "trè", "pas": "pa", "ses": "cé", "ces": "sé", "les": "lé", "des": "dé", "mes": "mé", "nos": "no", "sang": "san", "corps": "cor", "pied": "pié", "pieds": "pié", "village": "vilaje", "besoin": "bezoin", "prix": "pri", "viande": "viende", "vivant": "vivan", "mort": "mor", "morts": "mors", "voilà": "voila", "là": "la", "à": "a", "où": "ou", "récompense": "récompance", "couronnes": "couronne", "merci": "mersi", "bois": "boi", "loup": "lou", "soir": "soire", "vient": "vien", "veut": "veu", "peut": "peu", "vieux": "vieu", "yeux": "zieu", "épée": "épé", "ça": "sa", "cette": "sète", "elle": "èle", "elles": "èle", "aujourd'hui": "ojourdui" };
const RULES = [[/eaux?$/, "o"], [/ph/, "f"], [/([bcdflmnpt])\1/, "$1"], [/tion/, "sion"], [/(?<=\p{L}{3})(?:er|ez)$/u, "é"], [/(?<=\p{L}{3})é(e?s?)$/u, "er"], [/(?<=\p{L}{3})aient$/u, "è"], [/(?<=\p{L}{3})ait$/u, "è"], [/(?<=\p{L}{3})ent$/u, "an"], [/ç/, "ss"], [/qu(?=[aeo])/, "k"], [/au/, "o"], [/ai(?=[^nlm])/, "é"], [/ss/, "s"], [/en(?=[^neu\p{Lu}])/u, "an"], [/an(?=[^nea])/, "en"], [/^h/, ""], [/ge/, "je"], [/(?<=\p{L}{3})[stdxp]$/u, ""], [/î|ê|è|ë/, "e"], [/ille/, "iye"], [/y/, "i"], [/z/, "s"], [/c(?=[ei])/, "s"]];
const LIGHT = [[/^à$/, "a"], [/^où$/, "ou"], [/^ses$/, "ces"], [/^ces$/, "ses"], [/^c'est$/, "s'est"], [/^s'est$/, "c'est"], [/^leur$/, "leurs"], [/^quand$/, "quant"], [/^sont$/, "son"], [/(?<=\p{L}{3})er$/u, "é"], [/(?<=\p{L}{3})é$/u, "er"], [/(?<=\p{L}{3})és$/u, "é"], [/(?<=\p{L}{3})ait$/u, "ais"], [/ê/, "è"], [/î/, "i"], [/ô/, "o"], [/([nltpm])\1/, "$1"], [/(?<=\p{L}{3})s$/u, ""], [/è/, "é"], [/ph/, "f"]];
/** Fautes d'un même scripteur : un mot mal su est mal écrit partout pareil. keep = noms à laisser lisibles. */
export function misspeller(level, rng, keep = []) {
  if (level > 1) return s => s;
  const safe = new Set(keep.flatMap(k => k.split(/[\s']/)).filter(w => /^\p{Lu}/u.test(w)).map(norm)), memo = new Map();
  const bend = w => {
    if (level === 0) {
      if (PHON[w] && rng.chance(.8)) return PHON[w];
      let out = w, left = rng.int(1, 3);
      if (w.length > 3 && rng.chance(.82)) for (const [re, by] of [...RULES].sort(() => rng.next() - .5)) if (left && re.test(out)) { out = out.replace(re, by); left--; }
      if (/^[ldnsjm]'\p{L}/u.test(out) && rng.chance(.3)) out = out.replace("'", "");
      return out;
    }
    if (!rng.chance(w.length < 4 ? .12 : .17)) return w;
    const r = LIGHT.filter(([re]) => re.test(w)); if (!r.length) return w;
    const [re, by] = rng.pick(r); return w.replace(re, by);
  };
  return text => text.replace(/[\p{L}]+(?:'[\p{L}]+)*/gu, tok => {
    if (safe.has(norm(tok)) || safe.has(norm(tok.split("'").at(-1)))) return tok;
    const w = tok.toLowerCase(); if (!memo.has(w)) { const b = bend(w); memo.set(w, !b || /^(null|undefined|nan)$/.test(b) ? w : b); }
    const b = memo.get(w); return b === w ? tok : /^\p{Lu}/u.test(tok) ? cap(b) : b;
  }).replace(/ ;/g, ",");
}
