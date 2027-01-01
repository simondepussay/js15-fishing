// iPhone（秒）と web 版（ミリ秒）の時刻がまざらないか。node tests/time.test.js
const assert = require("assert"), Module = require("module"), S = require("../js/sync.js");
const H = 3600e3, now = Date.now(), sec = (t) => t / 1000, C = S.clone;
assert.strictEqual(require("fs").readFileSync(__dirname + "/../js/sync.js", "utf8"), require("fs").readFileSync(__dirname + "/../api/save/sync.js", "utf8"));
// 1. 秒 → ミリ秒、もう一度やっても同じ。toSec でもどる
const phone = { catches: {}, stats: { fullAt: sec(now - H), fedAt: sec(now - H), gateAt: sec(now), starved: 19197, tanks: [{ fedAt: sec(now - 2 * H), fullAt: sec(now), starved: 19197 }], log: [{ name: "a", at: sec(now) }], medals: { first: sec(now) } } };
const web = S.fixTimes(C(phone), now);
assert.strictEqual(web.stats.fedAt, now - H); assert.strictEqual(web.stats.starved, 0); assert.strictEqual(web.stats.tanks[0].starved, 0); assert.strictEqual(web.stats.medals.first, now); assert.strictEqual(web.stats.log[0].at, now);
assert.deepStrictEqual(S.fixTimes(C(web), now), web);
assert.strictEqual(S.toSec(C(web)).stats.fedAt, sec(now - H));
assert.deepStrictEqual(S.fixTimes(S.toSec(C(web)), now), web);
// 2. 本物の api/save を、メモリの上の表で動かす
let row = null;
const keep = (e) => { if (e.partitionKey === "save") row = e; };
const table = { createTable: async () => {}, getEntity: async (p) => { if (p !== "save" || !row) throw Object.assign(new Error("404"), { statusCode: 404 }); return { ...row, etag: "1" }; }, updateEntity: async (e) => keep(e), createEntity: async (e) => keep(e), upsertEntity: async (e) => keep(e) };
const load = Module._load;
Module._load = function (n, ...a) {
  if (n === "@azure/data-tables") return { TableClient: { fromConnectionString: () => table }, odata: () => "" };
  if (n === "./remove.js") return { remove: async () => true, isRemoved: async () => false, sweep: async () => {} };
  return load.call(this, n, ...a);
};
process.env.STORAGE_CONNECTION = "test";
const api = require("../api/save/index.js");
const me = Buffer.from(JSON.stringify({ userId: "u", userDetails: "t", identityProvider: "github", userRoles: ["authenticated"] })).toString("base64");
const call = async (method, body, h = {}) => { const c = { log: Object.assign(() => {}, { error() {} }) }; await api(c, { method, body, headers: { "x-ms-client-principal": me, ...h } }); return c.res; };
const OLD = { "user-agent": "TsuriGame/5 CFNetwork/3800 Darwin/27.0.0" }, NEW = { ...OLD, "x-tsuri-time": "ms" };
(async () => {
  const fish = [{ id: "madai", s: 1 }, { id: "aji", s: 0 }];
  let r = await call("PUT", { catches: { madai: 1 }, stats: { ...C(phone.stats), aquaFish: fish, graves: [] } }, OLD);
  assert.strictEqual(r.status, 200);
  // 前の iPhone 版が えさをあげる（秒）→ 表の中はミリ秒、web 版もミリ秒、前の iPhone 版には秒で返る
  r = await call("POST", { id: "a", ops: [{ o: "set", p: ["stats", "fedAt"], v: sec(now) }, { o: "set", p: ["stats", "tanks"], v: [{ fedAt: sec(now), fullAt: sec(now), full: 1, starved: 0 }] }, { o: "log", p: ["stats", "log"], v: [{ name: "b", at: sec(now + 5) }] }] }, OLD);
  assert.strictEqual(r.status, 200);
  const st = JSON.parse(row.data).stats;
  assert.strictEqual(st.fedAt, now); assert.strictEqual(st.tanks[0].fedAt, now); assert.deepStrictEqual(st.log.map((x) => x.name), ["b", "a"]);
  assert.strictEqual(r.body.stats.fedAt, sec(now));
  assert.strictEqual((await call("GET", null, OLD)).body.stats.fedAt, sec(now));
  assert.strictEqual((await call("GET", null, NEW)).body.stats.fedAt, now);
  assert.strictEqual((await call("GET")).body.stats.fedAt, now);
  // web 版で「えさなしの回数」は 0：魚は死なない
  const w = (await call("GET")).body.stats;
  assert.strictEqual(Math.floor((now - w.fedAt) / (26 * H)), 0); assert.strictEqual(w.aquaFish.length, 2);
  console.log("OK : iPhone et site utilisent les mêmes heures");
})().catch((e) => { console.error(e); process.exit(1); });
