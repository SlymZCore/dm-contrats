// Le demandeur ne sait pas toujours ce qui le menace : l'annonce parle alors d'une « bête », jamais de l'espèce.
import { noun } from "./francais.mjs";

const EXPERTS = "erudit mage elfe bourreau";
const FAMOUS = /^(noyeur|goule|spectre|troll|trollroc|dragon|garou|golem|griffon)$/;   // même un enfant connaît leur nom
const NAMED_BY_NATURE = "trophee motarret oeuf petit retrouver livrer".split(" ");                  // demander cela suppose de savoir

export const needsName = typeKey => NAMED_BY_NATURE.includes(typeKey);

/** Part des demandeurs ignorants, selon l'instruction, le métier et la célébrité du monstre. */
export function ignores({ naming, x, type, tw, cl, r }) {
  if (x.human || x.dom || x.s.fam === "beast" || needsName(type.key) || tw?.mode === "confusion") return false;
  if (naming !== "auto") return naming === "inconnu";
  const p = EXPERTS.split(" ").includes(cl.key) ? .08 : [.8, .7, .6, .5][cl.literacy];
  return r.chance(FAMOUS.test(x.s.key) ? p / 2 : p);
}

const WORDS = { specter: ["chose f", "apparition f"], elementa: ["chose f", "créature f"], vampire: ["créature f", "monstre m"], insectoid: ["bête f", "vermine f", "monstre m"] };
const ANY = ["bête f", "monstre m", "créature f", "chose f"];
/** Le nom vague employé par le demandeur : { one, grp }. */
export function vague(x, r) {
  const words = (WORDS[x.s.fam] ?? ANY).filter(w => !x.s.grp || !w.startsWith("chose")), [n, g] = r.pick(words).split(" "), one = noun(n, g);
  return { one, grp: x.s.grp ? noun(`${x.s.grp[0].split(" ")[0]} de ${n}s`, x.s.grp[1] ?? "f") : one };
}

export const DUNNO = {
  b: ["On sait pas ce que c'est.", "Personne a de nom pour ça.", "Me demandez pas ce que c'est, c'est pour ça que j'écris.", "Chacun dit un nom différent, alors on en dit plus aucun.", "Le vieux dit un nom, la vieille en dit un autre, et ils se parlent plus.", "Ce que c'est, on vous le laisse. Nous on veut juste que ça s'arrête.", "J'ai jamais vu ça, et j'en ai vu.", "C'est pas un loup. C'est tout ce qu'on sait."],
  h: ["J'ignore de quelle espèce il s'agit, et ne prétendrai pas le contraire.", "Nul ici n'a su mettre un nom sur ce que nous avons vu.", "On m'a proposé quatre noms d'espèces, tous avec la même assurance ; je les ai écartés ensemble.", "L'identification reste à la charge de celui qui acceptera.", "Le seul livre qui aurait pu nous renseigner a servi à caler une table.", "Je décris ce que l'on m'a rapporté ; le nom de la chose est votre métier.", "Les avis divergent sur la nature du danger, non sur son existence.", "Je préfère avouer mon ignorance que payer pour la mauvaise huile."]
};
