// Reconnaissance des acteurs : nom anglais ou français -> espèce et grammaire, sinon repli par catégorie.
import { SPECIES, byKey } from "./species.mjs";
import { AVIS } from "./types.mjs";
import { noun } from "./francais.mjs";

const HUMANS = [[/smuggler/i, "contrebandier"], [/circus/i, "saltimbanque"], [/charlatan/i, "charlatan"], [/thief/i, "voleur"], [/thug/i, "malfrat"], [/writer/i, "écrivain"], [/musician/i, "ménestrel"], [/prostitute/i, "courtisane", "f"], [/alchemist/i, "alchimiste"], [/artisan/i, "artisan"], [/cultist/i, "cultiste"], [/^merchant/i, "marchand"], [/^scholar/i, "érudit"], [/^scout/i, "éclaireur"], [/bandit veteran/i, "bandit aguerri"], [/^bandit/i, "bandit"], [/sorceress/i, "magicienne", "f"], [/^courier/i, "coursier"], [/^laborer/i, "journalier"], [/scoia'?tael/i, "archer scoia'tael"], [/dwarf miner/i, "mineur nain"], [/^mage$/i, "mage"]];
export const NICK = ["Court-Pouce", "la Taupe", "Sans-Merci", "Œil-de-Verre", "Trois-Dés", "le Rouquin", "Bec-de-Lièvre", "Doigts-Fins"];
// Une finale en -a ou -e est féminine, sauf exceptions ; quelques prénoms féminins s'entendent autrement.
const isFemale = n => (/[ae]$/i.test(n) && !/^(luca|pierre|philippe|cadfane)$/i.test(n)) || /^(catrin|erin|enid|bronwyn|margot|asdis|skuld|ingrid|astrid|sigrid|triss|yennefer)$/i.test(n);
const FAMILY = { elemental: "elementa" };
const DEFAULTS = { beast: "loup", necrophage: "goule", specter: "spectre", cursedone: "garou", hybrid: "manticore", insectoid: "endriague", elementa: "eterre", relict: "fiellon", ogroid: "troll", draconid: "wyverne", vampire: "katakan" };
const GENERIC = { vu: ["Personne ici n'a de mot pour ça. On a essayé plusieurs mots, et des gros.", "On voit une forme qui n'est ni d'une bête ni d'un homme, et elle nous voit aussi.", "Le garde a vu passer la chose et depuis il a rendu ses clefs."], tr: ["Du bétail a disparu, puis le vacher parti le chercher.", "Une porte a été enfoncée et tout ce qui vivait derrière est mort.", "On a retrouvé un colporteur sans sa balle, sans son chapeau et sans vie."],
  sig: "Des marques que nul manuel ne décrit, toujours les mêmes, laissées à intervalles réguliers", arme: "Rien n'est écrit sur cette créature : il faut l'observer une nuit entière avant de choisir l'argent, l'acier ou la fuite", gite: "dans un creux que les autres animaux évitent" };
const DOMESTIC = { vu: ["L'animal n'est pas d'ici, et il a l'air de le savoir.", "On l'a vu deux fois, à deux endroits, l'air très occupé."], tr: ["Une clôture est couchée et le chien du voisin boude.", "Rien de cassé, mais tout le monde a une histoire à raconter."],
  sig: "Des traces que personne au village ne sait nommer", arme: "Il se méfie des gens pressés et se laisse prendre par les autres", gite: "à l'abri, pas très loin, là où personne n'a pensé à regarder" };
const PERSON = { fam: "humain", key: "humain", tags: " sap humain ", t: AVIS.map(t => t.key), l: ["ville", "route", "ruine"],
  vu: ["On a vu {le} quitter la ville par la porte des tanneurs, sans courir, ce qui est louche.", "Trois personnes jurent avoir croisé {le} le même soir, en trois endroits.", "{Le} a payé sa note avant de disparaître ; c'est à cela qu'on a compris que c'était grave.", "Quelqu'un a vendu un cheval {au}, et regrette surtout le cheval."],
  tr: ["On déplore un coffre ouvert, un garde assommé et une réputation ruinée.", "L'affaire a laissé deux blessés, un procès et beaucoup de questions.", "Une maison a brûlé la nuit de sa fuite, et l'on n'y a retrouvé que des clous."],
  sig: "Une chambre louée sous un autre nom, quittée à la hâte par la fenêtre", arme: "{Le} change de cachette mais pas d'habitudes : quelqu'un {luiobj} porte à manger", gite: "dans un grenier, chez quelqu'un qui {luiobj} doit la vie" };
const DRAGON = { black: "noir", green: "vert", brown: "brun", red: "rouge", white: "blanc" };

function personOf(name) {
  const job = HUMANS.find(([re]) => re.test(name)); let t;
  const [n, g, proper] = job ? [job[1], job[2] ?? "m"] : (t = /^father (\S+)/i.exec(name)) ? ["père " + t[1], "m"] : (t = /^the witch of (.+)/i.exec(name)) ? ["sorcière de " + t[1], "f"] : (t = /^(.+)'s minion/i.exec(name)) ? ["sbire de " + t[1], "m"]
    : [name.replace(/\s*\(.*\)/, "").replace(/\bof\b/g, "de"), isFemale(name.split(/\s/)[0]) ? "f" : "m", true];
  return { s: { ...PERSON, n, g, generic: !!job }, one: noun(n, g, proper) };
}
function beastOf(name, cat) {
  // Un nom trompeur ne suffit pas (« Leshen » peut baptiser un chien) : la catégorie doit suivre.
  let s = SPECIES.find(x => x.re.test(name) && (!DEFAULTS[cat] || x.fam === cat));
  if (!s) {
    const d = byKey[DEFAULTS[cat]] ?? byKey.fiellon, known = name === "créature inconnue", tame = cat === "beast";
    s = { ...(tame ? DOMESTIC : GENERIC), key: "inconnu:" + name, fam: d.fam, n: tame ? "animal nommé " + name : known ? name : "créature nommée " + name, g: tame ? "m" : "f", t: tame ? byKey.chien.t : d.t.filter(k => !/^(nid|oeuf)$/.test(k)), l: tame ? byKey.chien.l : d.l, tags: tame ? " dom " : d.tags.replace(/couve|vol|garou|maudit|vieux/g, ""), nameFr: name };
  }
  const color = s.key === "dragon" && DRAGON[/black|green|brown|red|white/i.exec(name)?.[0].toLowerCase()];
  return { s, one: noun(s.n + (color ? " " + color : s.key === "arachas" && /bloated/i.test(name) ? " boursouflé" : ""), s.g) };
}

const cache = new Map();
/** { s : fiche d'espèce, one : un individu, grp : le groupe s'il vit à plusieurs, nameFr, has(tag) } */
export function profile(m) {
  const name = String(m?.name ?? "").trim() || "créature inconnue", raw = String(m?.category ?? "").toLowerCase(), cat = FAMILY[raw] ?? raw, id = name + "|" + cat + "|" + !!m?.isPeople;
  if (!cache.has(id)) {
    const { s, one } = (cat === "humanoid" || m?.isPeople) && !byKey.cheval.re.test(name) ? personOf(name) : beastOf(name, cat);
    cache.set(id, { s, one, grp: s.grp ? noun(...s.grp) : one, nameFr: s.nameFr ?? one.n, has: t => s.tags.includes(` ${t} `) });
  }
  return cache.get(id);
}
