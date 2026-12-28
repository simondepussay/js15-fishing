const assert = require("assert");
// node tests/sync.test.js
const Sync = require("../js/sync.js");
const C = (x) => JSON.parse(JSON.stringify(x));
// serveur : applique les opérations, ignore les id déjà vus
let server = { catches: {}, stats: { totalValue: 0, spent: 0, sold: 0, seas: ["port"], sea: "port", aquaFish: [], aquaItems: [], graves: [], log: [], best: {}, first: {}, bag: {}, junk: {}, bestPerfects: 0 } };
const seen = new Set();
function post(id, ops) { if (!seen.has(id)) { Sync.apply(server, ops); seen.add(id); } return C(server); }
function client() { return { base: C(server), cur: C(server) }; }
function sync(c, id) { const ops = Sync.diff(c.base, c.cur); const s = post(id, ops); c.base = C(s); c.cur = C(s); return ops; }
const tel = client(), pc = client();
// téléphone : 3 poissons + ouvre une mer + une déco
for (let i = 0; i < 3; i++) { tel.cur.catches.madai = (tel.cur.catches.madai || 0) + 1; tel.cur.stats.totalValue += 100; tel.cur.stats.log.unshift({ name: "マダイ", at: 1000 + i }); }
tel.cur.stats.bag.madai = [[0,0],[3,300],[0,0],[0,0],[0,0]];
tel.cur.stats.seas.push("kuroshio"); tel.cur.stats.spent += 20000; tel.cur.stats.sea = "kuroshio";
tel.cur.stats.aquaItems.push({ uid: 1, id: "kusa", x: 10, placed: true });
tel.cur.stats.aquaFish.push({ id: "madai", s: 1 });
tel.cur.stats.best.madai = 50; tel.cur.stats.first.madai = "2026-12-18"; tel.cur.stats.bestPerfects = 3;
// ordinateur, en même temps, sans rien savoir : 1 poisson, 1 vente, une autre déco
pc.cur.catches.aji = 1; pc.cur.stats.totalValue += 40; pc.cur.stats.sold += 15; pc.cur.stats.log.unshift({ name: "アジ", at: 2000 });
pc.cur.stats.aquaItems.push({ uid: 2, id: "iwa", x: 50, placed: true });
pc.cur.stats.aquaFish.push({ id: "aji", s: 0 });
pc.cur.stats.best.madai = 70; pc.cur.stats.bestPerfects = 2;
sync(tel, "t1");
sync(pc, "p1");
const s = server.stats;
assert.deepStrictEqual(server.catches, { madai: 3, aji: 1 });
assert.strictEqual(s.totalValue, 340); assert.strictEqual(s.spent, 20000); assert.strictEqual(s.sold, 15);
assert.deepStrictEqual(s.seas, ["port", "kuroshio"]);
assert.deepStrictEqual(s.aquaItems.map((x) => x.uid).sort(), [1, 2]);
assert.strictEqual(s.aquaFish.length, 2);
assert.strictEqual(s.best.madai, 70); assert.strictEqual(s.bestPerfects, 3);
assert.deepStrictEqual(s.log.map((x) => x.at), [2000, 1002, 1001, 1000]);
assert.deepStrictEqual(s.bag.madai[1], [3, 300]);
// le téléphone relit : rebase de ses changements pendants
tel.cur.stats.aquaItems[0].x = 99; tel.cur.stats.aquaFish = []; // déplace la déco, sort le poisson
const pend = Sync.diff(tel.base, tel.cur);
tel.cur = Sync.apply(C(server), pend); tel.base = C(server);
assert.strictEqual(tel.cur.stats.aquaItems.find((x) => x.uid === 1).x, 99);
assert.deepStrictEqual(tel.cur.stats.aquaFish, [{ id: "aji", s: 0 }]);
assert.strictEqual(tel.cur.stats.totalValue, 340);
sync(tel, "t2");
// renvoi du même id : rien n'est compté deux fois
post("t1", [{ o: "add", p: ["stats", "totalValue"], v: 300 }]);
assert.strictEqual(server.stats.totalValue, 340);
// sécurité : pas de pollution de prototype
Sync.apply(server, [{ o: "set", p: ["stats", "__proto__", "x"], v: 1 }, { o: "set", p: ["constructor", "y"], v: 1 }]);
assert.strictEqual({}.x, undefined);
// bag créé avec 5 tailles
Sync.apply(server, [{ o: "add", p: ["stats", "bag", "tai", 2, 0], v: 1 }]);
assert.strictEqual(server.stats.bag.tai.length, 5);
// お店と注文のお礼：2台で同時でも、どちらも残る
const a = client(), b = client();
a.cur.stats.shops = ["cafe"]; a.cur.stats.questEarned = 500; a.cur.stats.aquaName = "うみ";
b.cur.stats.shops = ["boutique"]; b.cur.stats.questEarned = 900;
sync(a, "h1"); sync(b, "h2");
assert.deepStrictEqual(server.stats.shops.sort(), ["boutique", "cafe"]);
assert.strictEqual(server.stats.questEarned, 1400); assert.strictEqual(server.stats.aquaName, "うみ");
console.log("OK : tout est fusionné", JSON.stringify({ catches: server.catches, money: s.totalValue + s.sold - s.spent }));
