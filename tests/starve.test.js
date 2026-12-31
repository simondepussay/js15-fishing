// node tests/starve.test.js : une vieille copie ne doit pas tuer des poissons nourris ailleurs
const assert = require("assert"), S = require("../js/sync.js"), C = S.clone, H = 36e5, now = Date.now();
const F = [{ id: "madai", s: 1 }, { id: "madai", s: 1 }, { id: "aji", s: 0, t: 1 }];
const bag = () => ({ madai: [[0, 0], [2, 200], [0, 0], [0, 0], [0, 0]], aji: [[1, 30], [0, 0], [0, 0], [0, 0], [0, 0]] });
const base = { catches: {}, stats: { aquaFish: C(F), graves: [], dead: 0, full: 1, fullAt: now - 200 * H, fedAt: now - 200 * H, starved: 0, tanks: [{ full: 1, fullAt: now - 200 * H, fedAt: now - 200 * H, starved: 0 }], bag: bag() } };
const mort = (b) => { const c = C(b), s = c.stats; s.graves = s.aquaFish.map((f, i) => ({ uid: 9 + i, id: f.id, s: f.s, x: 5, ...(f.t ? { t: 1 } : {}) })); s.aquaFish = []; s.dead = 3; s.starved = 7; s.emptyAt = now; s.tanks[0].starved = 7; s.tanks[0].emptyAt = now; s.bag.madai[1] = [0, 0]; s.bag.aji[0] = [0, 0]; return c; };
const nourri = C(base); nourri.stats.fedAt = nourri.stats.fullAt = now - 2 * H; Object.assign(nourri.stats.tanks[0], { fedAt: now - 2 * H, fullAt: now - 2 * H });
const tri = (s) => s.aquaFish.map((x) => JSON.stringify(x)).sort();
// 1. nourris ailleurs : tout revient, avec ou sans l'état du client (ancienne app)
for (const cur of [undefined, mort(base)]) {
  const r = S.apply(C(nourri), S.guard(nourri, S.diff(base, mort(base)), cur, now)).stats;
  assert.deepStrictEqual(r, nourri.stats);
}
// 2. vraiment pas nourris : la mort compte
const ops = S.diff(base, mort(base)); let r = S.apply(C(base), S.guard(base, ops, mort(base), now)).stats;
assert.strictEqual(r.aquaFish.length, 0); assert.strictEqual(r.dead, 3); assert.strictEqual(r.starved, 7);
// 3. déjà décidé : le même envoi ne tue pas une deuxième fois
const apres = C(base); apres.stats.starved = 7; apres.stats.tanks[0].starved = 7;
assert.strictEqual(S.apply(C(apres), S.guard(apres, ops, undefined, now)).stats.aquaFish.length, 3);
// 4. pêche, vente et repas faits hors connexion restent
const c = mort(base); c.catches.aji = 2; c.stats.sold = 50; c.stats.fedAt = now - H; c.stats.full = 0.9;
r = S.apply(C(nourri), S.guard(nourri, S.diff(base, c), undefined, now));
assert.strictEqual(r.catches.aji, 2); assert.strictEqual(r.stats.sold, 50); assert.strictEqual(r.stats.fedAt, now - H); assert.deepStrictEqual(tri(r.stats), tri(nourri.stats)); assert.strictEqual(r.stats.dead, 0);
// 5. nourris plus tard ailleurs, il y a plus de 26 h : le vieux calcul est refusé
const vieux = C(base); vieux.stats.fedAt = now - 30 * H; vieux.stats.tanks[0].fedAt = now - 30 * H;
assert.strictEqual(S.apply(C(vieux), S.guard(vieux, ops, mort(base), now)).stats.aquaFish.length, 3);
// 6. retirer un poisson du bassin reste possible, et rien de cassé n'est accepté
const ote = C(base); ote.stats.aquaFish.pop();
assert.strictEqual(S.apply(C(nourri), S.guard(nourri, S.diff(base, ote), ote, now)).stats.aquaFish.length, 2);
assert.deepStrictEqual(S.guard(nourri, [], undefined, now), []);
console.log("OK : les poissons nourris restent en vie");
const casse = [{ o: "keyed", p: ["stats", "graves"], put: [{ id: "aji", s: 0, uid: 1 }] }, { o: "multi", p: ["stats", "aquaFish"], v: [{ k: "{", d: -1 }] }];
assert.strictEqual(S.guard(nourri, casse, undefined, now), casse);
