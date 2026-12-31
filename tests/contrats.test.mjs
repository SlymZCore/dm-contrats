/* node --test "tests/*.test.mjs" */
import test from "node:test";
import assert from "node:assert/strict";
import { CLIENTS, contractTypes, generate, PAYMENTS, TWISTS } from "../scripts/generator.mjs";
import { renderNotice } from "../scripts/notice.mjs";
import { secretHTML } from "../scripts/secret.mjs";
import { sketch } from "../scripts/sketch.mjs";

const monster = (id, name, category, bounty) => ({ id, name, category, bounty, img: "x.png", isPeople: false, environment: "", intelligence: "Feral", organization: "", height: "" });
const monsters = [monster("a", "Griffin", "hybrid", 1200), monster("b", "Wyvern", "draconid", 1000), monster("c", "Drowner", "necrophage", 10), monster("d", "Troll", "ogroid", 800), monster("e", "Noonwraith", "specter", 800), monster("f", "Bandit", "humanoid", 10), monster("h", "Bear", "beast", 450), monster("i", "Phoenix", "draconid", 1200), monster("g", "Créature inconnue", "vampire", 0)];
const strings = o => typeof o === "string" ? [o] : o && typeof o === "object" ? Object.values(o).flatMap(strings) : [];

test("l'annonce ne nomme jamais le vrai monstre et reste déterministe", () => {
  for (let i = 0; i < 400; i++) {
    const options = { monsters, twist: TWISTS[i % TWISTS.length].key, seed: `t${i}` }, c = generate(options), { real, believed } = c.secret;
    assert.deepEqual(generate(options), c);
    if (real.nameFr !== believed.nameFr) assert.ok(!strings(c.public).join(" ").toLowerCase().includes(real.nameFr.toLowerCase()), `${c.seed} ${real.nameFr}`);
    assert.ok(!/undefined|NaN|\[object/.test(strings(c).join(" ")), c.seed);
  }
});
test("les choix du MJ sont respectés", () => {
  for (const m of monsters) for (const t of contractTypes(m)) { const c = generate({ monsters, monsterId: m.id, typeKey: t.key, seed: t.key }); assert.equal(c.typeKey, t.key); assert.equal(c.secret.believed.id, m.id); }
  for (const { key } of CLIENTS) assert.equal(generate({ monsters, clientKey: key, seed: key }).clientKey, key);
  for (const { key } of PAYMENTS) assert.equal(generate({ monsters, payment: key, seed: key }).paymentKey, key);
});
test("un demandeur ignorant ne nomme jamais le monstre, et la fiche du MJ le nomme toujours", () => {
  for (let i = 0; i < 400; i++) {
    const c = generate({ monsters, naming: "inconnu", seed: `k${i}` }), text = strings(c.public).join(" ").toLowerCase(), html = secretHTML(c.secret, { actor: id => monsters.find(m => m.id === id) });
    if (!c.secret.known) assert.ok(!text.includes(c.secret.believed.nameFr.toLowerCase()), c.seed);
    assert.ok(html.toLowerCase().includes(c.secret.real.nameFr.toLowerCase().replaceAll("'", "&#39;")));
  }
  for (let i = 0; i < 60; i++) {
    assert.ok(generate({ monsters, naming: "nomme", seed: `${i}` }).secret.known);
    assert.ok(!generate({ monsters, monsterId: "a", naming: "inconnu", seed: `${i}` }).secret.known);
  }
});
test("on ne réclame un œuf qu'aux espèces qui pondent", () => {
  const eggs = name => contractTypes(monsters.find(m => m.name === name)).some(t => t.key === "oeuf");
  assert.ok(eggs("Griffin") && eggs("Wyvern"));
  for (const name of ["Bear", "Phoenix", "Troll", "Noonwraith", "Drowner"]) {
    assert.ok(!eggs(name), name);
    const { id } = monsters.find(m => m.name === name);
    for (let i = 0; i < 80; i++) assert.ok(!/(?<!paie en )(?<!\p{L})œufs?(?!\p{L})/iu.test(strings(generate({ monsters, monsterId: id, clientKey: "erudit", seed: `o${i}` })).join(" ")), `${name} ${i}`);
  }
});
test("retournements rares, mauvais payeurs occasionnels", () => {
  const n = 1500, all = Array.from({ length: n }, (_, i) => generate({ monsters, seed: `f${i}` }));
  const twists = all.filter(c => c.twistKey).length / n, bad = all.filter(c => !c.secret.payment.honest).length / n;
  assert.ok(twists > .06 && twists < .17, `${twists}`); assert.ok(bad > .13 && bad < .27, `${bad}`);
});
test("un illettré ne dessine pas, sauf talent déclaré", () => {
  for (const client of CLIENTS.filter(c => !c.literacy && !c.drawing)) for (let i = 0; i < 20; i++) assert.equal(generate({ monsters, clientKey: client.key, seed: `${i}` }).public.drawing, null);
});
test("le HTML est échappé", () => {
  const c = generate({ monsters, seed: "h" });
  assert.ok(!renderNotice({ ...c.public, title: "<script>" }).includes("<script>"));
  assert.ok(!secretHTML({ ...c.secret, truth: "<script>" }).includes("<script>"));
});
test("une image détourée garde tout son sujet, même avec de grands vides unis", () => {
  const width = 300, height = 300, data = new Uint8ClampedArray(width * height * 4);
  for (let y = 40; y < 260; y++) for (let x = 40; x < 260; x++) if (Math.abs(x - 150) + Math.abs(y - 150) < 110) data.set([(x * 7) % 200, (y * 5) % 200, 60, 255], (y * width + x) * 4);
  for (const skill of [1, 2, 3]) { const out = sketch({ data: data.slice(), width, height }, { skill, seed: "s" }); assert.ok(out.width > 190 && out.height > 190, `${skill} ${out.width}x${out.height}`); }
});
