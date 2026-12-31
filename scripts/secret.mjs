/** Fiche du MJ en HTML. Sans dépendance à Foundry, pour être testée seule. actor(id) -> { name, img } | null. */
export const escapeHTML = s => String(s ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const esc = escapeHTML;

export function secretHTML(s, { links = false, actor = () => null } = {}) {
  const cap = t => t.charAt(0).toUpperCase() + t.slice(1), plain = t => esc(t).replace(/[{}[\]]/g, "");
  const card = (m, label) => {
    const a = m.id ? actor(m.id) : null, sheet = a?.name ?? m.nameFr;
    return `<div class="dmct-beast">${a?.img ? `<img src="${esc(a.img)}" alt="">` : ""}<div><small>${label}</small><strong>${esc(cap(m.nameFr))}</strong>${m.id ? `<span>Fiche : ${links ? `@UUID[Actor.${m.id}]{${plain(sheet)}}` : esc(sheet)}</span>` : ""}</div></div>`;
  };
  const p = s.payment, same = s.real.nameFr === s.believed.nameFr;
  const line = (label, text) => text ? `<p><strong>${label} :</strong> ${esc(text)}</p>` : "";
  return `<section class="dmct-secret">
    ${same ? card(s.real, "Le monstre") : card(s.real, "Le vrai monstre") + card(s.believed, "Accusé à tort")}
    <p class="dmct-known">${s.known ? `L’annonce le nomme : « ${esc(s.believed.nameFr)} ».` : `Le demandeur ne sait pas ce que c’est. L’annonce dit seulement « ${esc(s.calledAs)} ».`}</p>
    <p>${esc(s.summary)}</p>
    ${s.twist ? `<div class="dmct-twist"><h3>Retournement : ${esc(s.twist.label)}</h3><p>${esc(s.twist.reveal)}</p><p>${esc(s.twist.consequence)}</p></div>` : ""}
    <h3>La vérité</h3><p>${esc(s.truth)}</p>
    <h3>Le demandeur</h3><p><strong>${esc(s.client.name)}</strong>, ${esc(s.client.label)}. ${esc(s.client.personality)}</p>${line("Cache", s.client.hides)}
    <h3>Le paiement : ${esc(p.label)}</h3>
    <table><thead><tr><th>Annoncé</th><th>Maximum négociable</th><th>Réellement versé</th></tr></thead><tbody><tr><td>${esc(p.announced)} c.</td><td>${esc(p.maxNegotiated)} c.</td><td>${esc(p.actual)} c.</td></tr></tbody></table>
    <p>${esc(p.behavior)}</p>${line("Moyen de pression", p.leverage)}
    <h3>Indices</h3><ul>${s.clues.map(c => `<li>${esc(c.text)} <em>(${esc(c.skill)}, SD ${esc(c.dc)})</em></li>`).join("")}</ul>
    <h3>Complication</h3><p>${esc(s.complication)}</p>
    <h3>Issues possibles</h3><ul>${s.resolutions.map(r => `<li>${esc(r)}</li>`).join("")}</ul>
  </section>`;
}
