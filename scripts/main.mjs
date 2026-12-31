import { MODULE_ID, SOCKET, SYSTEM_ID } from "./foundry.mjs";

async function open(actorId = "") {
  if (!game.user.isGM) return ui.notifications.warn("Seul le MJ peut écrire des contrats.");
  const { ContractGenerator } = await import("./app.mjs");
  const app = foundry.applications.instances.get(MODULE_ID) ?? new ContractGenerator();
  if (actorId) { Object.assign(app.picks, { monsterId: actorId, typeKey: "" }); app.contract = null; }
  await app.render({ force: true });
  app.bringToFront();
  return app;
}

async function onSocket({ type, entryId } = {}, senderId) {
  if (type !== "show" || !game.users.get(senderId)?.isGM) return;
  const entry = game.journal.get(entryId);
  if (!entry?.testUserPermission(game.user, "OBSERVER")) return;
  const { NoticeViewer } = await import("./app.mjs");
  new NoticeViewer(entry).render({ force: true });
}

function addButton(_app, element) {
  if (!game.user.isGM || element.querySelector(".dmct-open")) return;
  const header = element.querySelector(".directory-header .header-actions") ?? element.querySelector(".directory-header");
  if (!header) return;
  const button = document.createElement("button");
  button.type = "button"; button.className = "dmct-open";
  button.innerHTML = '<i class="fa-solid fa-scroll" inert></i><span>Contrat de monstre</span>';
  button.addEventListener("click", () => open());
  header.append(button);
}

Hooks.once("init", () => {
  if (game.system.id !== SYSTEM_ID) return;
  game.modules.get(MODULE_ID).api = { open };
  Hooks.on("renderJournalDirectory", addButton);
  Hooks.on("getActorContextOptions", (_app, options) => {
    const actor = li => game.actors.get(li.closest("[data-entry-id]").dataset.entryId);
    options.push({ label: "Écrire un contrat", icon: "fa-solid fa-scroll", visible: li => game.user.isGM && actor(li)?.type === "monster", onClick: (_event, li) => open(actor(li).id) });
  });
});
Hooks.once("ready", () => { if (game.system.id === SYSTEM_ID) game.socket.on(SOCKET, onSocket); });
