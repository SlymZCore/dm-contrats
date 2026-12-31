import { CLIENTS, contractTypes, describeMonster, generate, NAMINGS, PAYMENTS, TWISTS } from "./generator.mjs";
import { renderNotice } from "./notice.mjs";
import { escapeHTML as esc, secretHTML } from "./secret.mjs";
import { drawMonster, pinToScene, saveContract, showToPlayers, worldMonsters } from "./foundry.mjs";

const { ApplicationV2 } = foundry.applications.api;
const { cleanHTML } = foundry.utils;
const option = (value, label, selected) => `<option value="${esc(value)}" ${value === selected ? "selected" : ""}>${esc(label)}</option>`;

export class ContractGenerator extends ApplicationV2 {
  static DEFAULT_OPTIONS = {
    id: "dm-contrats", classes: ["dmct-app"], tag: "section",
    window: { title: "Contrats de monstres", icon: "fa-solid fa-scroll", resizable: true, minimizable: true },
    position: { width: 1180, height: 780 },
    actions: { roll: ContractGenerator.#roll, show: ContractGenerator.#show, save: ContractGenerator.#save, pin: ContractGenerator.#pin }
  };

  picks = { monsterId: "", typeKey: "", clientKey: "", twist: "auto", payment: "auto", naming: "auto", place: "" };
  contract = null;
  #drawing = null;
  #entry = null;
  #turn = 0;

  async _prepareContext() {
    this.monsters = worldMonsters();
    if (this.monsters.length && !this.contract) await this.#generate();
    return {};
  }

  async #generate() {
    const turn = ++this.#turn, { monsterId, typeKey, clientKey, twist, payment, naming, place } = this.picks;
    const contract = generate({ monsters: this.monsters, monsterId: monsterId || null, typeKey: typeKey || null, clientKey: clientKey || null, twist, payment, naming, place, seed: foundry.utils.randomID() });
    const plan = contract.public.drawing;
    const drawing = plan ? await drawMonster(this.monsters.find(m => m.id === plan.monsterId), { skill: plan.skill, seed: contract.seed }) : null;
    if (turn !== this.#turn) return;   // un tirage plus récent est déjà parti
    if (!drawing) contract.public.drawing = null;
    this.contract = contract; this.#drawing = drawing; this.#entry = null;
  }

  async _renderHTML() {
    if (!this.contract) return `<p class="dmct-empty">Ce monde n’a aucun acteur de type monstre. Importes-en un, puis rouvre cette fenêtre.</p>`;
    const { picks: k, contract: c } = this, monster = this.monsters.find(m => m.id === k.monsterId);
    const groups = new Map();
    for (const m of this.monsters) {
      const { nameFr } = describeMonster(m), label = nameFr.toLowerCase() === m.name.toLowerCase() ? m.name : `${m.name} (${nameFr})`;
      const key = CONFIG.WITCHER?.monster?.types?.[m.category] ?? m.category;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push([m.id, label]);
    }
    const monsters = [...groups].map(([key, list]) => [game.i18n.localize(key), list]).sort(([a], [b]) => a.localeCompare(b))
      .map(([label, list]) => `<optgroup label="${esc(label)}">${list.sort((a, b) => a[1].localeCompare(b[1])).map(([id, name]) => option(id, name, k.monsterId)).join("")}</optgroup>`).join("");
    const select = (name, label, first, list, disabled = false) => `<label>${label}<select name="${name}" ${disabled ? "disabled" : ""}>${first.map(([v, t]) => option(v, t, k[name])).join("")}${list.map(x => option(x.key, x.label, k[name])).join("")}</select></label>`;
    return `<form class="dmct-controls" autocomplete="off">
        <label>Monstre<select name="monsterId">${option("", "Au hasard", k.monsterId)}${monsters}</select></label>
        ${select("typeKey", "Type de contrat", [["", monster ? "Au hasard" : "Choisis d’abord un monstre"]], monster ? contractTypes(monster) : [], !monster)}
        ${select("clientKey", "Demandeur", [["", "Au hasard"]], CLIENTS)}
        ${select("payment", "Paiement", [["auto", "Au hasard"]], PAYMENTS)}
        ${select("twist", "Retournement", [["auto", "Au hasard (rare)"], ["none", "Aucun"]], TWISTS)}
        ${select("naming", "Nom du monstre dans l’annonce", [["auto", "Selon le demandeur"]], NAMINGS)}
        <label>Lieu<input type="text" name="place" value="${esc(k.place)}" placeholder="Au hasard" maxlength="60"></label>
        <button type="button" class="dmct-primary" data-action="roll"><i class="fa-solid fa-dice" inert></i> Nouveau contrat</button>
      </form>
      <div class="dmct-public" tabindex="0" aria-label="Annonce visible par les joueurs">${renderNotice(c.public, { drawingUrl: this.#drawing })}</div>
      <aside class="dmct-gm" tabindex="0" aria-label="Fiche secrète du MJ"><h2><i class="fa-solid fa-eye-slash" inert></i> Pour toi seulement</h2>${secretHTML(c.secret, { actor: id => game.actors.get(id) })}</aside>
      <footer class="dmct-foot">
        <button type="button" data-action="save"><i class="fa-solid fa-book" inert></i> Enregistrer au journal</button>
        <button type="button" data-action="pin"><i class="fa-solid fa-thumbtack" inert></i> Punaiser sur la scène</button>
        <button type="button" class="dmct-primary" data-action="show"><i class="fa-solid fa-eye" inert></i> Montrer aux joueurs</button>
      </footer>`;
  }
  _replaceHTML(result, content) {
    const focus = content.contains(document.activeElement) ? document.activeElement : null;
    const selector = focus?.name ? `[name="${focus.name}"]` : focus?.dataset.action ? `[data-action="${focus.dataset.action}"]` : null;
    content.innerHTML = result;
    if (selector) content.querySelector(selector)?.focus({ preventScroll: true });
  }
  _onFirstRender(context, options) {
    super._onFirstRender?.(context, options);
    this.element.addEventListener("submit", event => event.preventDefault());
    this.element.addEventListener("change", event => this.#onChange(event));
  }

  async #onChange({ target }) {
    if (!(target.name in this.picks)) return;
    this.picks[target.name] = target.value.trim();
    if (target.name === "monsterId") {
      const monster = this.monsters.find(m => m.id === target.value);
      if (!monster || !contractTypes(monster).some(t => t.key === this.picks.typeKey)) this.picks.typeKey = "";
    }
    await this.#generate();
    this.render();
  }
  static async #roll() { await this.#generate(); this.render(); }

  /** Une seule paire de journaux par contrat, même après plusieurs clics. */
  #saved() {
    if (this.#entry) return this.#entry;
    const pending = this.#entry = saveContract(this.contract, this.#drawing);
    pending.catch(() => { if (this.#entry === pending) this.#entry = null; });
    return pending;
  }
  static async #save() { await attempt(async () => { const e = await this.#saved(); ui.notifications.info(`« ${e.name} » est dans le journal, avec sa fiche secrète. Les joueurs ne voient encore rien.`); }); }
  static async #show() { await attempt(async () => { const e = await this.#saved(); await showToPlayers(e); ui.notifications.info(`« ${e.name} » est affiché chez les joueurs.`); }); }
  static async #pin() { await attempt(async () => { await pinToScene(this.contract); ui.notifications.info("L’annonce est punaisée au centre de la vue, visible par les joueurs."); }); }
}

async function attempt(action) {
  try { await action(); } catch (error) { console.error("dm-contrats", error); ui.notifications.error(`Contrat : ${error.message}`); }
}

/** Fenêtre des joueurs : l'annonce seule. */
export class NoticeViewer extends ApplicationV2 {
  static DEFAULT_OPTIONS = { classes: ["dmct-viewer"], window: { icon: "fa-solid fa-scroll", resizable: true }, position: { width: 620, height: "auto" } };
  constructor(entry) {
    super({ id: `dm-contrats-${entry.id}`, window: { title: entry.name } });
    this.entry = entry;
  }
  async _renderHTML() { return cleanHTML(this.entry.pages.contents[0]?.text.content ?? ""); }
  _replaceHTML(result, content) { content.innerHTML = result; }
}
