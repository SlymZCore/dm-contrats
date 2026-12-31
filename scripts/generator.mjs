// Générateur de contrats : on établit d'abord la vérité (affaire ou retournement), l'annonce n'en montre que la surface.
import { SPECIES, byKey } from "./species.mjs";
import { CONFUSIONS, KIN, BEHIND, SEALED } from "./confusions.mjs";
import { PLOTS } from "./intrigues.mjs";
import { TYPES, AVIS, AFFAIRES, OBJETS } from "./types.mjs";
import { TWISTS as TW, PAYMENTS as PAY, SCENES } from "./retournements.mjs";
import { VARIANTS } from "./variantes.mjs";
import { CLIENTS as CL, NAMES, SURNAMES, COULEURS } from "./demandeurs.mjs";
import { VILLAGES, SITES, OU, TEMOIN, BIENS, SIGNATURE, IMPREVUS, person } from "./figurants.mjs";
import { profile, NICK } from "./monstres.mjs";
import { ignores, needsName, vague, DUNNO } from "./ignorance.mjs";
import { rngFrom, norm, cap, low, noun, fill, elide, misspeller } from "./francais.mjs";

const pub = a => a.map(({ key, label }) => ({ key, label }));
export const CLIENTS = CL.map(({ key, label, wealth, literacy, drawing }) => ({ key, label, wealth, literacy, drawing }));
export const NAMINGS = [{ key: "nomme", label: "Nommé" }, { key: "inconnu", label: "Inconnu du demandeur" }];
export const TWISTS = pub(TW), PAYMENTS = pub(PAY);
export function describeMonster(monster) { const p = profile(monster ?? {}); return { species: p.s.key, nameFr: p.nameFr, family: p.s.fam }; }
export function contractTypes(monster) { return profile(monster ?? {}).s.t.map(k => ({ key: k, label: typeOf(k).label })); }
const typeOf = k => TYPES.find(t => t.key === k) ?? AVIS.find(t => t.key === k);
const has = (list, k) => !!list && list.split(" ").includes(k);
const allowed = (rule, type) => (!rule.only || has(rule.only, type)) && !has(rule.no, type);

/* ───────── nature du monstre ───────── */
/** Ce que les règles ont besoin de savoir d'un monstre, en plus de sa fiche. */
function nature(p) {
  const { s, nameFr, has: tag } = p, k = s.key, dom = tag("dom"), human = s.fam === "humain";
  const beastly = !dom && !/^guenaude/.test(k) && (tag("faune") || s.fam === "necrophage" || /plumard|garkain|ekimmara|garou|vendigo/.test(k)); // un animal de chair, en somme
  const claws = beastly && !/^(troll|trollroc|frappeur|cyclope|shaelmaar|follet|sylvain|phenix|leshen|barbegazi)$/.test(k);
  return { s, nameFr, has: tag, dom, human, beastly, claws, brute: !claws && (/^(troll|trollroc|frappeur|cyclope|shaelmaar)$/.test(k) || s.fam === "elementa"),
    person: tag("garou") || k === "succube" || k === "vendigo" || (s.fam === "vampire" && tag("sap")), // peut tenir une plume et signer une annonce
    gentle: /^(follet|sylvain|succube|lubberkin)$/.test(k), corpse: !human && !["specter", "elementa"].includes(s.fam) };
}
/** Un retournement change de texte selon qu'il touche une bête, un esprit, un animal ordinaire ou une personne. */
const BASE = { second_monstre: x => x.beastly && !x.has("sap"), crime_maquille: x => x.claws, fausse_victime: x => x.beastly, guet_apens: x => x.beastly, deja_mort: x => x.beastly, maitre: x => x.beastly && !x.has("sap"), demandeur_monstre: x => x.person };
function variant(tw, x) {
  const v = VARIANTS[tw.key] ?? {};
  if (x.human) return { ...tw, mode: null, scene: "hum", ...v.hum };
  if (x.dom) return { ...tw, scene: "alt", ...(v.dom ?? v.alt) };
  if (tw.key === "crime_maquille" && x.brute) return { ...tw, scene: "brute", ...v.brute };
  return !BASE[tw.key] || BASE[tw.key](x) ? { ...tw, scene: "base" } : { ...tw, scene: "alt", ...v.alt };
}
const confusions = s => CONFUSIONS[s.key] ?? CONFUSIONS[KIN[s.key]] ?? [];
/** Espèces qui peuvent se cacher derrière un monstre (ou sous lui), de préférence dans le même milieu. */
function lurkers(mode, x) {
  const same = (a, b) => norm(a).includes(norm(b)) || norm(b).includes(norm(a));
  const l = (mode === "scelle" ? SEALED : BEHIND[x.s.fam] ?? BEHIND.beast).split(" ").filter(k => k !== x.s.key && !same(x.nameFr, byKey[k].n));
  const near = l.filter(k => byKey[k].l.some(e => x.s.l.includes(e)));
  return near.length ? near : l;
}
/** Préfère les créatures présentes dans le monde du MJ. */
function choose(keys, pool, r) {
  const here = keys.filter(k => pool.some(a => a.p.s.key === k)), key = r.pick(here.length ? here : keys), l = pool.filter(a => a.p.s.key === key);
  const a = l.length ? r.pick(l) : null;
  return { key, id: a?.m.id ?? null, bounty: +a?.m.bounty || 0, ...(a?.p ?? profile({ name: byKey[key].n })) };
}
// Une affaire qui convient à presque tous les monstres ne doit pas étouffer celles qui n'en servent que trois.
const RARITY = new Map(PLOTS.map(q => [q, 1 / (.1 + SPECIES.filter(s => q.ok(nature(profile({ name: s.n })))).length / SPECIES.length)]));

/* ───────── grammaire du contexte ───────── */
const put = (ctx, k, p) => Object.assign(ctx, { [k]: p.le, ["d" + k]: p.du, ["a" + k]: p.au, ["e" + k]: p.e, ["il" + k]: p.il, ["il_" + k]: p.il, ["n" + k]: p.name, ["le_" + k]: p.p, ["lui_" + k]: p.lui, ["lui" + k]: p.lui });
const forms = (ctx, i, grp, one) => Object.assign(ctx, { ["le" + i]: grp.le, ["un" + i]: grp.un, ["du" + i]: grp.du, ["au" + i]: grp.au, ["il" + i]: grp.il, ["e" + i]: grp.e, ["de" + i]: one.de });
/** Dans un même texte, « le marchand Leopold Orlof » redevient « Leopold » dès la deuxième mention. */
const shortener = (people, known) => t => people.reduce((s, p) => {
  let n = known && p.short ? 1 : 0; const nick = p.short ?? noun(p.name.split(" ")[0], p.g, true);
  return s.replace(new RegExp(`(de la |de l'|du |à la |à l'|au |la |le |l')?${p.n}`, "gi"), (all, art = "") => !n++ ? all : /^d/i.test(art) ? nick.du : /^[àa]/i.test(art) ? nick.au : nick.proper ? nick.n : /^[LD]/.test(art) ? cap(nick.le) : nick.le);
}, t);
const deep = (o, f) => typeof o === "string" ? f(o) : Array.isArray(o) ? o.map(v => deep(v, f)) : o && typeof o === "object" ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, k === "name" || k === "nameFr" ? v : deep(v, f)])) : o;
const round = n => { const s = n < 50 ? 1 : n < 200 ? 5 : n < 1000 ? 10 : 50; return Math.max(5, Math.round(n / s) * s); };

/* ───────── génération ───────── */
export function generate(opts = {}) {
  const seed = opts.seed ?? "contrat"; let c;
  for (let i = 0; i < 25; i++) { // le vrai nom peut se glisser par hasard dans l'annonce : on retire alors
    c = build(opts, seed, rngFrom(seed + "§" + i));
    const s = c.secret, hidden = [s.known || s.believed, s.real.nameFr !== s.believed.nameFr && s.real].filter(m => m?.nameFr).map(m => m.nameFr);
    if (!leaks(c.public, hidden)) break;
  }
  return c;
}
function leaks(p, names) { const text = norm([p.title, p.salutation, ...p.paragraphs, p.reward, p.contact, p.signature, p.postscript, p.drawing?.caption].join("\n")); return names.some(n => text.includes(norm(n))); }

/** Le monstre cru, le type et le retournement se choisissent ensemble. */
function subject({ monsterId, typeKey, twist, naming }, pool, r) {
  const wanted = TW.find(t => t.key === twist), kindsOf = p => typeKey && p.s.t.includes(typeKey) ? [typeKey] : p.s.t;
  const human = a => a.p.s.fam === "humain";
  let me = monsterId === null ? null : pool.find(a => a.m.id === monsterId);
  if (!me) {
    let l = pool.filter(a => !human(a) && a.m.bounty > 0); if (!l.length) l = pool.filter(a => !human(a)); if (!l.length) l = pool;
    const ok = l.filter(a => (!typeKey || a.p.s.t.includes(typeKey)) && (!wanted || kindsOf(a.p).some(t => allowed(wanted, t))));
    if (ok.length) l = ok;
    const key = r.pick([...new Set(l.map(a => a.p.s.key))]); me = r.pick(l.filter(a => a.p.s.key === key));
  }
  const x = nature(me.p), all = kindsOf(me.p), free = naming === "inconnu" && all.length > 1 ? all.filter(t => !needsName(t)) : all, kinds = free.length ? free : all, fits = w => x.human || kinds.some(t => allowed(w, t));
  let tw = wanted ?? null;
  if (twist === "auto" && r.chance(.125)) tw = r.weighted(TW.filter(w => fits(w) && !(naming === "inconnu" && w.mode === "confusion")), w => w.w);
  const strict = tw && !x.human ? kinds.filter(t => allowed(tw, t)) : kinds;
  return { ...me, x, type: typeOf(r.pick(strict.length ? strict : kinds)), tw: tw && variant(tw, x) }; // choisi à la main, un retournement est toujours honoré
}

function pickClient(clientKey, { x, type, tw, bounty }, r) {
  const wet = x.s.l.some(l => /eau|cote|marais/.test(l));
  return CL.find(c => c.key === clientKey) ?? r.weighted(CL, c => {
    if ((type.cl && !has(type.cl, c.q) && !has(type.cl, c.key)) || has(tw?.nc, c.key)) return 0;
    if (c.q === "enfant" && (x.human || type.key === "delivrer" || tw?.key === "demandeur_monstre")) return 0;
    const purse = bounty >= 900 ? (c.wealth >= 2 ? 1.6 : .35) : bounty <= 60 ? (c.wealth <= 1 ? 1.3 : .6) : 1;
    return c.w0 * purse * (c.eau && !wet ? .15 : 1);
  });
}

function build({ monsters = [], monsterId = null, typeKey = null, clientKey = null, twist = "auto", payment = "auto", naming = "auto", place = "" }, seed, r) {
  const pool = (monsters.length ? monsters : [{ id: null, name: "créature inconnue", category: "" }]).map(m => ({ m, p: profile(m) }));
  const { m, p, x, type, tw } = subject({ monsterId, typeKey, twist, naming }, pool, r), s = p.s;
  const bounty = +m.bounty || (x.human ? 60 : x.dom ? r.int(25, 90) : { necrophage: 200, vampire: 1500, draconid: 1200, beast: 60 }[s.fam] ?? 700);
  const cl = pickClient(clientKey, { x, type, tw, bounty }, r), lit = cl.literacy, reg = lit >= 2 ? "h" : "b", used = new Set();

  // 1. Les personnes et la grammaire communes à tous les textes. Chaque nom n'a qu'un seul rôle, donc un seul sort.
  const female = !cl.m || (cl.f && r.chance(.45)), g = female ? "f" : "m", first = r.pick(NAMES[cl.sur === "nilf" ? "nilf" : cl.n][g]); used.add(first);
  const sur = SURNAMES[cl.sur] ? " " + r.pick(SURNAMES[cl.sur]) : "", client = { ...noun(`${female ? cl.f : cl.m} ${first}${sur}`, g), name: first + sur };
  const L = String(place ?? "").replace(/[{}]/g, "").replace(/\s+/g, " ").trim() || r.pick(VILLAGES), town = noun(L, "m", true);
  const milieu = r.pick(s.l.filter(k => SITES[k])) ?? "route", site = noun(...r.pick(SITES[milieu]).split("|"));
  const ctx = { l: L, dl: town.de, al: town.au, s: site.le, ds: site.du, as: site.au }, F = t => fill(t, ctx);
  const dub = x.human && s.generic ? r.pick(NICK) : "", it = dub ? noun(`${s.n} surnommé${s.g === "f" ? "e" : ""} « ${dub} »`, s.g) : p.grp, one = dub ? it : p.one;
  forms(ctx, "", it, one); forms(ctx, "1", one, one);
  Object.assign(ctx, { le_p: it.p, lui: it.lui, luiobj: "lui", le1_p: one.p, sig: low(s.sig) });
  // v : la victime de l'affaire · w : la personne disparue · h : la personne hantée · k : le tiers · x : le coupable
  const w = person(r, used, type.trade), h = person(r, used);
  let v = tw?.vw && type.key === "disparu" ? w : person(r, used);
  const [objet, og, sien = objet] = r.pick(OBJETS); Object.assign(ctx, { objet, sien, le_o: og === "f" ? "la" : "le" });

  // 2. La vérité : une affaire ordinaire, ou un retournement.
  const suits = q => (x.human || q.ok(x)) && allowed(q, type.key) && (!type.pl || has(type.pl, q.k));
  const plots = (x.human ? AFFAIRES : PLOTS).filter(suits);
  const plot = tw ?? r.weighted(plots.length ? plots : PLOTS.filter(q => q.ok(x)), q => (RARITY.get(q) ?? 1) * (has(q.q, cl.key) ? 1.6 : 1));
  if (plot.vt) v = person(r, used, plot.vt.map(t => [t.slice(2), t.slice(2)]), "rural", true);
  const [kg, trade] = r.pick(plot.kt ?? ["m:voisin", "m:marchand de bestiaux", "f:logeuse", "m:cousin", "m:ancien soldat"]).split(":");
  const kName = r.pick(NAMES.ville[kg].filter(n => !used.has(n))), third = { ...noun(`${trade} ${kName}`, kg), name: kName }; used.add(kName);
  // On ne paie pas pour se faire démasquer : certains contrats excluent que le demandeur soit le coupable.
  const canBeGuilty = !!plot.cache && !has("innocenter oeuf petit invocateur", type.key) && (plot.q ? has(plot.q, cl.key) : cl.q !== "enfant");
  const mine = canBeGuilty && r.chance(tw ? .5 : .65);
  for (const [k, who] of Object.entries({ c: client, v, w, h, k: third, x: mine ? client : third })) put(ctx, k, who);
  const people = [client, third, v, w, h, ...(dub ? [{ ...it, short: noun(s.n, s.g) }] : [])], brief = shortener(people);

  const known = !ignores({ naming, x, type, tw, cl, r });
  const secret = tell({ r, x, s, tw, plot, type, cl, mine, pool, bounty, ctx, F, believed: { id: m.id ?? null, nameFr: p.nameFr }, known });
  // L'annonce a sa propre grammaire : « la bête » y remplace l'espèce quand le demandeur ne la connaît pas.
  const seenBy = { ...ctx }, P = t => fill(t, seenBy), nick = known ? null : vague(x, r);
  if (nick) { forms(seenBy, "", nick.grp, nick.one); forms(seenBy, "1", nick.one, nick.one); Object.assign(seenBy, { le_p: nick.grp.p, lui: nick.grp.lui, le1_p: nick.one.p }); }
  const face = write({ r, x, s, tw, plot, type, cl, reg, lit, mine, milieu, seen: secret.seen, female, first, client, ctx: seenBy, F: P, used, v, w, known });
  if (face.innocent) secret.truth += ` Fausse piste : la phrase « ${face.odd.replace(/[.]$/, "")} » est sans malice (${face.innocent}).`;
  const money = settle({ r, x, s, tw, type, cl, lit, bounty, worse: secret.worse, payment, ctx, F });

  // 3. L'annonce, avec le dessin s'il y a lieu et les fautes du scripteur.
  let paragraphs = face.paragraphs; const title = P(r.pick(type.tit[reg]));
  if (dub) paragraphs = brief([title, ...paragraphs].join("\n")).split("\n").slice(1);
  const E = misspeller(lit, r, [L, first, sur, v.name, w.name, h.name, face.witness, kName, site.n, "Oie", "Clous"]);
  const drawn = m.img && cl.drawing && (cl.drawing > 1 || cl.q === "enfant" || r.chance(.85));
  const contract = {
    seed, typeKey: type.key, clientKey: cl.key, twistKey: tw?.key ?? null, paymentKey: money.pay.key,
    public: {
      title: E(title), salutation: E(P(r.pick(cl.sal))) + (lit ? "," : ""), paragraphs: paragraphs.map(E), reward: E(money.reward), contact: E(P(cap(r.pick(cl.contact)))),
      signature: E(sign(cl, client, first, female, r)), postscript: r.chance(.55) ? E(P(r.pick(cl.ps))) : "", literacy: lit, wealth: cl.wealth,
      drawing: drawn ? { monsterId: m.id ?? null, skill: known ? cl.drawing : Math.min(2, cl.drawing), caption: E(P(r.pick(captions(cl, x)))) } : null },
    secret: {
      believed: secret.believed, real: secret.real, known, calledAs: seenBy.le, truth: secret.truth,
      summary: F(`${type.label} {as}, près {dl} : ${low(secret.reveal ?? secret.truth.split(/(?<=[.!?]) /).slice(0, secret.truth.indexOf(".") < 55 ? 2 : 1).join(" "))}`),
      client: { name: client.name, label: cl.label, personality: ((female ? cl.pers_f : cl.pers_m) ?? cl.pers) + ".", hides: secret.hides },
      payment: { label: money.pay.label, honest: money.pay.honest, announced: money.announced, actual: money.actual, maxNegotiated: money.maxNegotiated, behavior: money.behavior, leverage: money.leverage },
      twist: tw && { label: tw.label, reveal: secret.reveal, consequence: secret.conseq },
      clues: secret.clues, complication: F(plot.comp ?? r.pick(IMPREVUS)), resolutions: secret.resolutions },
  };
  const later = shortener(people, true), { truth, summary, ...rest } = contract.secret; // le surnom complet ne sert qu'à présenter la personne
  contract.secret = { ...deep(rest, later), summary: brief(summary), truth: brief(truth) };
  return contract;
}

/* ───────── la fiche du MJ ───────── */
function tell({ r, x, s, tw, plot, type, cl, mine, pool, bounty, ctx, F, believed, known }) {
  const [petHide, petLev] = r.pick(cl.pets), lethal = isLethal(type, x);
  ctx.lev = low(F((mine || (tw && !tw.cache && tw.lev)) && !tw?.pay ? plot.lev : petLev));
  ctx.dlev = `de ${ctx.lev}`.replace(/^de le /, "du ").replace(/^de les /, "des ");
  const out = { believed, real: typeof tw?.real === "string" ? { id: null, nameFr: tw.real } : believed, seen: null, worse: 0 };
  let foe = s, foeName = "{le}", clues = [...(plot.clues ?? [])], conf = null, res = plot.res;
  if (tw?.mode) {
    const rows = tw.mode === "confusion" ? confusions(s) : [], q = choose(rows.length ? rows.map(c => c[0]) : lurkers(tw.mode, x), pool, r);
    forms(ctx, "2", q.grp, q.one); ctx.sig2 = low(q.s.sig); foe = q.s; foeName = "{le2}"; out.worse = q.bounty;
    if (tw.mode !== "scelle") out.real = { id: q.id, nameFr: q.nameFr };
    if (tw.mode === "confusion") conf = rows.find(c => c[0] === q.key) ?? [q.key, r.pick(s.tr), "personne ici n'avait jamais vu ni l'un ni l'autre", "Rien de ce que l'on raconte {du} ne se retrouve sur place", "Les témoins décrivent leur peur avec précision, et la bête avec embarras"];
  }
  if (conf) {
    const dearer = out.worse > bounty * 1.15, cheaper = out.worse && out.worse < bounty * .7;
    out.seen = conf[1];
    out.truth = elide(F(`{Le} n'y est pour rien. Le vrai responsable est {un2}. L'erreur s'explique : ${conf[2]}.`));
    out.hides = dearer && cl.q !== "enfant" && r.chance(.4) ? F("{Il_c} a compris qu'il ne s'agit pas {du}, et n'en dit rien : la prime ne serait plus la même.") : F("{Il_c} doute de sa propre annonce depuis hier, et préfère que vous vous en aperceviez sans son aide. " + petHide);
    out.reveal = F("Ce n'est pas {le} : c'est {un2}.");
    out.conseq = F("Les préparatifs contre {le} (huiles, appâts, moment choisi) ne valent rien ici, ou presque. " + (dearer ? "La cible est plus dangereuse que le prix ne le laisse croire : renégocier est légitime." : cheaper ? "La cible vaut moins cher que prévu, ce que l'on ne manquera pas de remarquer si vous le dites." : "Le prix reste juste ; ce sont les précautions qui ne le sont plus."));
    clues = [[conf[3], "Connaissance des monstres", 14], [conf[4], "Vigilance", 13], [`${foe.sig}. ${r.pick(["C'est la signature {du2}.", "On a donc affaire {au2}.", "Rien de tout cela n'appartient {au}.", "Le chasseur averti pense aussitôt {au2}."])}`, "Survie", 15]];
    res = ["Se préparer contre {le2}, prévenir {c} et exiger un prix à la mesure du risque.",
      dearer ? "Prouver l'erreur, laisser {le} en paix et confier {le2} à plus fort que soi, contre une part de la prime." : "Prouver l'erreur et régler l'affaire à moindre risque ; {le} a été accusé{e} à tort et peut être laissé{e} tranquille.",
      lethal ? "Livrer {un1} quand même. La prime est payée, et les morts reprennent dans la semaine." : "S'en tenir à la lettre du contrat et laisser croire que c'était bien {le}. On vous remerciera, puis on vous écrira."];
  }
  out.truth ??= F(plot.why); out.hides ??= F(mine ? plot.cache : tw?.hides ?? petHide);
  if (tw) { out.reveal ??= F(tw.reveal); out.conseq ??= F(tw.conseq); }
  else clues.push(x.human ? [`${s.sig} ; la logeuse reconnaît le portrait {du}`, "Persuasion", 12] : [`${s.sig}. ${r.pick(SIGNATURE)}`, "Connaissance des monstres", 12]);
  if (tw && !known) clues.unshift([`${s.sig}. ${r.pick(SIGNATURE)}`, "Connaissance des monstres", 13]);
  if (typeof tw?.real !== "string") { // il reste quelqu'un à trouver
    clues.push([foe.arme, x.human ? "Connaissance de la rue" : "Formation de sorceleur", 14]);
    const near = /hante|humain|dom/.test(foe.tags) || x.gentle ? "" : ", à peu de distance {ds}";
    if (tw?.key !== "demandeur_monstre" || !(x.person || x.human)) out.truth += " " + F(r.pick([`On trouvera ${foeName} ${foe.gite}${near}.`, `C'est ${foe.gite}${near && near + ","} qu'il faut chercher ${foeName}.`]));
    if (type.secs && !(tw && type.key === "innocenter")) { const [text, clue] = r.pick(type.secs); out.truth += " " + F(text); if (clue) clues.push([clue, "Survie", 13]); }
  }
  const hard = bounty >= 1200 ? 2 : bounty >= 500 ? 1 : 0;
  out.clues = clues.slice(0, 5).map(([t, skill, dc]) => ({ text: F(t).replace(/[^.!?]$/, "$&."), skill, dc: dc + hard }));
  out.resolutions = [...(tw ? [] : [type.res]), ...res].slice(0, 3).map(F);
  return out;
}

/* ───────── le texte de l'annonce : seulement ce que le demandeur sait, ou veut bien écrire ───────── */
function write({ r, x, s, tw, plot, type, cl, reg, lit, mine, milieu, seen, female, ctx, F, used, v, w, known }) {
  const wit = person(r, used); put(ctx, "wit", wit);
  const quote = q => { const t = F(q); return lit >= 2 && r.chance(lit === 3 ? .8 : .5) ? F(r.pick(TEMOIN)) + t.replace(/[.]$/, "") + (/[!?]$/.test(t) ? " »" : ". »") : t; };
  // Ce qu'on a vu et constaté. Les mêmes viviers servent avec ou sans retournement.
  const shared = confusions(s).map(c => c[1]), see = seen ? "" : quote(r.pick(s.vu));
  const alone = !tw && !x.human && !x.dom && !x.gentle && !has("disparu releve", type.key) && r.chance(.22) ? r.pick(Object.keys(SCENES)) : null;
  const scene = SCENES[tw?.key]?.[tw.scene] ?? (alone && (SCENES[alone][x.brute ? "brute" : ""] ?? SCENES[alone][x.beastly ? "base" : "alt"]));
  put(ctx, "d", tw ? v : w);
  const harm = F(scene ? r.pick(scene[reg]) : seen ?? (r.chance(.35) && shared.length ? r.pick(shared) : r.pick(s.tr)));
  const deserted = !x.dom && !x.human && !x.gentle && !/ville|ferme/.test(milieu) && r.chance(.35), where = F(r.pick(deserted ? OU.vide[reg] : OU[reg]));
  // Ce qu'il laisse échapper : sa propre faute s'il est coupable, ce qu'il a remarqué d'un tiers sinon.
  const hint = !tw && r.chance(.85) ? F(r.pick((mine ? plot.pub : plot.vu)[reg])) : "";
  let odd = "", innocent = "";
  if (!x.human && !x.dom && r.chance(tw ? .55 : .24)) {
    const o = r.pick((tw ? tw.odd : TW.flatMap(t => t.odd)).filter(o => !((cl.q === "enfant" || female) && /barbe/.test(o[0]))) );
    odd = o[reg === "b" ? 0 : 1]; if (!tw) innocent = o[2];
  } else if (r.chance(.65)) odd = r.chance(.7) ? F(r.pick(opinions(cl, x, type, known))) : r.pick(COULEURS[reg]);
  const dunno = known ? "" : r.pick(DUNNO[reg]);
  const demand = F(r.pick(type.dem[reg].filter(t => known || !/s'accordent sur/.test(t)))), opening = F(r.pick(cl.ouv)), closing = F(r.pick(cl.fin)), j = (...a) => a.filter(Boolean).join(" ");
  const shapes = lit === 0 ? [[j(opening, where), j(see, harm, dunno), j(hint, demand, odd), closing], [j(demand), j(opening, see, where), j(harm, dunno, hint), j(odd, closing)], [j(where, see), j(opening, harm, dunno, hint), j(odd, demand, closing)]]
    : [[opening, j(where, see, harm, dunno), j(hint, odd), j(demand, closing)], [j(where, harm), j(opening, see, dunno), demand, j(odd, hint, closing)], [j(opening, where), j(see, dunno, hint), j(harm, odd), demand, closing], [j(see, harm, where, dunno), j(opening, hint, odd), j(demand, closing)], [opening, demand, j(where, harm, see, dunno), j(hint, odd, closing)]];
  return { paragraphs: r.pick(shapes).filter(Boolean), odd, innocent, witness: wit.name };
}
/** Ce que le demandeur pense de ce genre de créature, quand l'opinion lui va vraiment. */
function opinions(cl, x, type, known) {
  const k = x.s.key, f = x.s.fam, fits = { ogroid: !x.s.grp, hybrid: !/succube|sirene/.test(k), vampire: k !== "plumard", relict: /leshen|sylvain|follet/.test(k), cursedone: /garou|vendigo/.test(k), draconid: k !== "phenix", specter: !/demon|hante/.test(x.s.tags) && k !== "pesta", beast: !x.dom, necrophage: !x.has("sap") }[f] ?? true;
  const own = known && fits && !has("innocenter retrouver livrer oeuf petit", type.key) && cl.avis[f];
  return [own || cl.avis.tous].flat();
}
function sign(cl, client, first, female, r) {
  const job = client.n.slice(0, client.n.indexOf(first)).trim();
  if (cl.q === "enfant") return `${first}, ${female ? "neuf ans, bientôt dix" : "neuf ans et demi"}`;
  if (cl.col) return `Pour le village, ${first}, ${job}`;
  return r.pick([`${client.name}, ${job}`, cl.literacy ? `Signé : ${client.name}, ${job}` : `${first}, ${job} (sa croix : X)`]);
}
const captions = (cl, x) => cl.q === "enfant" ? ["C'est ça. J'ai pas dessiné le sang.", "En vrai c'est plus gros et ça bouge", "{Le1}, vu{e1} par moi"] : x.human ? ["{Le}, d'après les témoins", "Portrait {du}"]
  : cl.drawing === 1 ? ["{Le1}, d'après les témoins", "À peu près ça", "Voilà la chose"] : cl.key === "peintre" ? ["Croquis pris sur le vif, puis en courant", "{Le1}, étude à l'encre"]
  : cl.key === "elfe" ? ["{Le1}, tel{e1:|le} que je l'ai vu{e1}", "De mémoire, et j'en ai beaucoup"] : cl.key === "forain" ? ["{Le1} ! Grandeur presque nature !", "En exclusivité : {le1}"] : cl.q === "savant" ? ["Fig. 1. {Le1}, d'après observation", "Planche première : {le1}"] : ["{Le1}, gravure exécutée sur commande", "Portrait supposé {du1}"];

/* ───────── l'argent ───────── */
/** Contrats où l'on rapporte une dépouille : eux seuls permettent de chicaner sur la tête. */
const isLethal = (type, x) => x.corpse && has("chasse nid trophee releve", type.key);
function settle({ r, x, s, tw, type, cl, lit, bounty, worse, payment, ctx, F }) {
  const heads = s.grp && bounty <= 40 ? r.int(4, 8) : 1, lethal = isLethal(type, x);
  const wish = Math.max(bounty, x.human ? 50 : 0) * type.f * heads * [.6, .85, 1.05, 1.3][cl.wealth] * (.9 + r.next() * .2);
  const announced = round(Math.min(Math.max(wish, [0, 15, 40, 60][cl.wealth]), [r.int(45, 95), r.int(300, 450), 2600, 9000][cl.wealth]));
  const can = q => q.honest || (!tw?.pay && !(cl.q === "enfant" && !has("insolvable rabat", q.key)) && !(q.key === "piege" && !cl.wealth) && !(q.key === "insolvable" && cl.wealth === 3));
  const pay = PAY.find(q => q.key === payment) ?? r.weighted(PAY, q => !can(q) ? 0 : q.w * (q.key === "insolvable" ? [2.2, 1.5, .8, 0][cl.wealth] : q.key === "genereux" && !cl.wealth ? .4 : 1));
  Object.assign(ctx, { p: ctx.c, dp: ctx.dc, ap: ctx.ac });
  const actual = pay.ratio === 1 ? announced : pay.ratio ? round(announced * pay.ratio) : 0;
  let maxNegotiated = Math.max(actual, round(announced * (pay.nego + r.next() * .1)));
  let behavior = F(tw?.pay && pay.honest ? tw.pay : r.pick(lethal && pay.tete ? [...pay.beh, ...pay.tete] : pay.beh));
  if (pay.honest && worse > bounty && cl.wealth) { maxNegotiated = Math.max(maxNegotiated, round(Math.min(worse, announced * 2))); behavior += ` Si la véritable nature du danger est prouvée avant le combat, on peut monter jusqu'à ${maxNegotiated} couronnes.`; }

  const sum = `${announced} couronnes`, extra = !cl.wealth || pay.key === "nature" || r.chance(.15) ? r.pick(BIENS[cl.q]) : "";
  let reward = r.pick([[`${sum}, on n'a pas plus`, `${sum} en pièces`, `On donne ${sum}`], [`${sum}, payées sur preuve`, `Récompense de ${sum}`, `${sum}, ${cl.col ? "prix discuté et voté" : "comptées devant vous"}`],
    [`Une prime de ${sum}, sur preuve`, `${sum}, payables à l'achèvement`, `Récompense : ${sum}, sans discussion ni crédit`, `${sum}, remises le jour même`],
    [`La somme de ${sum}, versée sur présentation des preuves requises`, `Une gratification de ${sum}, taxes déduites`, `${sum}, en pièces ayant cours légal`, `La prime est fixée à ${sum} ; elle ne sera pas répétée`]][lit]);
  if (heads > 1 && lit && has("nid chasse", type.key)) reward += `, pour environ ${["quatre", "cinq", "six", "sept", "huit"][heads - 4]} ${s.key === "archespore" ? "pieds" : "têtes"}`;
  if (pay.key === "deux_fois" || r.chance(.06)) reward += lit >= 2 ? " ; la moitié d'avance contre reçu" : ", la moitié avant";
  if (extra) reward += (lit < 2 ? ", et " : /^(deux|trois|six) /.test(extra) ? " ; s'y ajoutent " : " ; s'y ajoute ") + extra;
  return { pay, announced, actual, maxNegotiated, behavior, reward: cap(reward) + ".", leverage: F(tw?.pay ? cap(tw.lev) + "." : r.pick(pay.lev)) };
}
