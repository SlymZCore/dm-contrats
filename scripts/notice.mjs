// L'avis tel qu'il est cloué sur le panneau. Le papier dépend de la richesse, la main de l'instruction. Tout texte est échappé.
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const hash = s => { let h = 7; for (const c of String(s)) h = (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0; return h; };

/** Main hésitante : chaque mot monte, descend ou penche un peu, toujours de la même façon pour un même avis. */
function hand(text, literacy) {
  if (literacy > 1) return esc(text);
  const k = literacy ? .45 : 1;
  return String(text ?? "").split(/(\s+)/).map((w, i) => {
    if (!w.trim()) return w;
    const h = hash(w + i), r = ((h % 100) / 100 - .5) * 5 * k, y = (((h >> 7) % 100) / 100 - .5) * 3.4 * k, s = 1 + (((h >> 13) % 100) / 100 - .5) * .15 * k;
    return `<span class="dmcg-w" style="transform:translateY(${y.toFixed(1)}px) rotate(${r.toFixed(1)}deg) scale(${s.toFixed(2)})">${esc(w)}</span>`;
  }).join("");
}

const NAIL = '<i class="dmcg-nail"></i>';
export function renderNotice(pub, { drawingUrl = null } = {}) {
  const lit = Math.min(3, Math.max(0, pub.literacy | 0)), rich = Math.min(3, Math.max(0, pub.wealth | 0)), h = hash(pub.title + pub.signature), t = s => hand(s, lit);
  const vars = `--tilt:${(((h % 17) - 8) / 8 * [1.5, .9, .5, .2][rich]).toFixed(2)}deg;--sx:${20 + (h >> 4) % 60}%;--sy:${25 + (h >> 9) % 55}%;--spin:${(h >> 3) % 50 - 25}deg`;
  const figure = drawingUrl && pub.drawing ? `<figure class="dmcg-drawing" data-skill="${pub.drawing.skill | 0}"><img src="${esc(drawingUrl)}" alt="${esc(pub.drawing.caption)}"><figcaption>${t(pub.drawing.caption)}</figcaption></figure>` : "";
  const paras = (pub.paragraphs ?? []).map(p => `<p>${t(p)}</p>`), early = figure && pub.drawing.skill < 2; // le maladroit dessine dans la marge, les autres en pleine page
  return `<article class="dmcg-notice" data-literacy="${lit}" data-wealth="${rich}" style="${vars}"><div class="dmcg-sheet"><div class="dmcg-paper"></div>
<div class="dmcg-nails">${NAIL.repeat([1, 2, 4, 4][rich])}</div>
<header class="dmcg-title">${t(pub.title)}</header>
${early ? "" : figure}<div class="dmcg-body"><p class="dmcg-salut">${t(pub.salutation)}</p>${early ? figure : ""}${paras.join("")}</div>
<div class="dmcg-reward">${t(pub.reward)}</div>
<footer class="dmcg-foot"><p class="dmcg-contact">${t(pub.contact)}</p><p class="dmcg-sign">${t(pub.signature)}</p>${pub.postscript ? `<p class="dmcg-ps"><span>P.-S.</span> ${t(pub.postscript)}</p>` : ""}</footer>
${rich === 3 ? '<div class="dmcg-seal"><i></i></div>' : rich === 2 ? '<div class="dmcg-stamp"><i></i></div>' : ""}</div></article>`;
}
