/* Tout ce qui touche au monde : lecture des monstres, dessin, journaux, affichage aux joueurs. */
import { renderNotice } from "./notice.mjs";
import { describeMonster } from "./generator.mjs";
import { cutout } from "./portraits.mjs";
import { sketch, subjectBox } from "./sketch.mjs";
import { escapeHTML as esc, secretHTML } from "./secret.mjs";

export const MODULE_ID = "dm-contrats";
export const SYSTEM_ID = "witcher-ttrpg-death-march";
export const SOCKET = `module.${MODULE_ID}`;
const IMAGE = /\.(webp|png|jpe?g|avif)(\?.*)?$/i;

/** Portrait dessinable, ou "" : les icônes par défaut et les vidéos ne donnent pas un dessin de monstre. */
const portrait = img => IMAGE.test(img ?? "") && !/^icons\//.test(img) ? img : "";

export function worldMonsters() {
  return game.actors.filter(a => a.type === "monster").map(({ id, name, img, system: s }) => ({
    id, name, img: portrait(img), category: s.category, isPeople: s.isPeople, bounty: s.bounty, ...s.descriptors
  })).map(m => ({ ...m, img: m.img || cutout(describeMonster(m).species) }));
}

const loadImage = async path => { const image = new Image(); image.src = foundry.utils.getRoute(path); await image.decode(); return image; };

/** Dessin à la main du monstre annoncé, ou null si aucune illustration n'est lisible. */
export async function drawMonster(monster, { skill, seed }) {
  if (!monster) return null;
  for (const path of [monster.category !== "humanoid" && cutout(describeMonster(monster).species), monster.img]) {
    if (!path) continue;
    try {
      const image = await loadImage(path), canvas = document.createElement("canvas"), ctx = canvas.getContext("2d", { willReadFrequently: true });
      const pixels = (box, scale, margin) => {
        canvas.width = Math.round(box.width * scale) + 2 * margin; canvas.height = Math.round(box.height * scale) + 2 * margin;
        ctx.drawImage(image, box.x, box.y, box.width, box.height, margin, margin, box.width * scale, box.height * scale);
        return ctx.getImageData(0, 0, canvas.width, canvas.height);
      };
      const full = { x: 0, y: 0, width: image.naturalWidth, height: image.naturalHeight }, k = Math.min(1, 700 / Math.max(full.width, full.height));
      let source = pixels(full, k, 0);
      const box = subjectBox(source);   // sujet détouré : il doit remplir la feuille
      if (box) source = pixels({ x: box.x / k, y: box.y / k, width: box.width / k, height: box.height / k }, k * Math.min(3, 640 / Math.max(box.width, box.height)), 30);
      const out = sketch(source, { skill, seed });
      canvas.width = out.width; canvas.height = out.height;
      ctx.putImageData(new ImageData(new Uint8ClampedArray(out.data), out.width, out.height), 0, 0);
      return canvas.toDataURL("image/webp", 0.9);
    } catch (error) { console.warn(MODULE_ID, "illustration non dessinable", path, error); }
  }
  return null;
}

/** Le nom du fichier est aléatoire : les joueurs peuvent le lire. */
async function uploadDrawing(dataUrl) {
  const Picker = foundry.applications.apps.FilePicker.implementation, folder = `worlds/${game.world.id}/contrats`;
  try { await Picker.browse("data", folder); } catch { await Picker.createDirectory("data", folder); }
  const blob = await (await fetch(dataUrl)).blob(), ext = blob.type === "image/png" ? "png" : "webp";
  const { path } = await Picker.upload("data", folder, new File([blob], `${foundry.utils.randomID()}.${ext}`, { type: blob.type }), {}, { notify: false }) ?? {};
  if (!path) throw new Error("le dessin n’a pas pu être enregistré.");
  return path;
}

async function folder(name) {
  return game.folders.find(f => f.type === "JournalEntry" && f.name === name) ?? Folder.implementation.create({ name, type: "JournalEntry" });
}

/** Crée l'annonce (sans secret) et la fiche du MJ dans deux journaux séparés. Rend l'annonce. */
export async function saveContract(contract, drawing) {
  const drawingUrl = drawing ? await uploadDrawing(drawing) : null, NONE = CONST.DOCUMENT_OWNERSHIP_LEVELS.NONE;
  const page = (name, content) => ({ name, type: "text", title: { show: false }, text: { content, format: CONST.JOURNAL_ENTRY_PAGE_FORMATS.HTML } });
  const entry = await JournalEntry.implementation.create({
    name: contract.public.title, folder: (await folder("Contrats")).id, ownership: { default: NONE },
    pages: [page(contract.public.title, renderNotice(contract.public, { drawingUrl }))]
  });
  await JournalEntry.implementation.create({
    name: `Secret : ${contract.public.title}`, folder: (await folder("Contrats (secrets du MJ)")).id, ownership: { default: NONE },
    pages: [page("Fiche du MJ", `<p>@UUID[${entry.uuid}]{Voir l’annonce}</p>${secretHTML(contract.secret, { links: true, actor: id => game.actors.get(id) })}`)]
  });
  return entry;
}

export async function showToPlayers(entry) {
  const OBSERVER = CONST.DOCUMENT_OWNERSHIP_LEVELS.OBSERVER;
  if (entry.ownership.default < OBSERVER) await entry.update({ "ownership.default": OBSERVER });
  game.socket.emit(SOCKET, { type: "show", entryId: entry.id });
}

/** Punaise le texte sur la scène avec les parchemins du système (qui n'affichent pas d'image). */
export async function pinToScene(contract) {
  const scene = canvas?.scene;
  if (!scene) throw new Error("aucune scène n’est affichée.");
  const p = contract.public, { x, y } = canvas.stage.pivot;
  const lines = [p.salutation, ...p.paragraphs, p.reward, p.contact, p.signature, p.postscript].filter(Boolean);
  const list = foundry.utils.deepClone(scene.getFlag(SYSTEM_ID, "parchments") ?? []);
  list.push({
    id: foundry.utils.randomID(), itemUuid: null, x: x - 130, y: y - 160, scale: 1,
    snapshot: { name: p.title, img: "icons/sundries/scrolls/scroll-bound-sealed-tan.webp", description: lines.map(t => `<p>${esc(t)}</p>`).join(""), weight: 0, cost: 0, quantity: 1 }
  });
  await scene.setFlag(SYSTEM_ID, "parchments", list);
}
