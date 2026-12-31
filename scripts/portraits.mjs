/* Illustrations détourées livrées avec le système, par espèce : elles donnent des dessins bien plus nets qu'un tableau avec décor. */
const FILES = {
  amalgame: "Corpse Amalgam.png", arachas: "Tw3_journal_arachas.webp", archespore: "Archespore.png", armure: "Living Armor.webp", avorton: "Tw3_journal_botchling.webp",
  barghest: "Barghest.png", bes: "Bes.webp", boeuf: "Cow.webp", brumelin: "Fogler.png", bullvore: "Bullvore.png", casglydd: "Casglydd.webp",
  chat: "Cat.webp", chatgarou: "Werecat.webp", cheval: "Horse.webp", chien: "Dog.webp", cocatrix: "Cockatrice.png", cyclope: "Cyclops.png",
  dragon: "Dragon.webp", efeu: "Fire_Elemental.png", eglace: "Ice_Elemental.png", endriague: "Endrega_warrior.png", eterre: "Tw3_journal_earthelemental.webp", epouvanteur: "Frightener.webp",
  fiellon: "Fiend.png", frappeur: "Knockers.webp", garkain: "Garkain.png", garou: "Werewolf.png", glustyworp: "Glustyworp.webp", golem: "Golem.png", goule: "Ghoul.png",
  griffon: "Griffin_creature.png", guenaude: "Grave_hag.png", harpie: "Harpy.png", katakan: "Katakan.png", leshen: "Leshen.png", loup: "Tw3_journal_wolf.webp", warg: "Tw3_journal_wolf.webp",
  manticore: "Manticore.webp", marilwyd: "Mari Lwyd.webp", midi: "Noonwraith.png", nekker: "Nekker.png", noyeur: "Drowner.png", oiseau: "Bird.webp", ours: "Tw3_journal_bear.webp",
  panthere: "Tw3_journal_panther.webp", penitent: "Penitent.png", pesta: "Plague_maiden.png", phenix: "Phoenix.webp", plumard: "Plummard.png", putrefacteur: "Rotfiend.png", reine: "Endrega_worker.png",
  sanglier: "Tw3_journal_wild_boar.webp", scolopendre: "giant_centipede.png", scorpion: "Gigascorpion.webp", serpent: "Serpent.webp", shaelmaar: "Shaelmaar.png", sirene: "Siren.png",
  spectre: "Wraith.png", succube: "Succubus.png", superieur: "highervampire.webp", sylvain: "Sylvan.png", troll: "Troll.png", trollroc: "Rock_troll.png", vendigo: "Vendigo.webp", wyverne: "Wyvern.png"
};
export const cutout = species => FILES[species] ? `systems/witcher-ttrpg-death-march/assets/monster_images/${FILES[species]}` : "";
