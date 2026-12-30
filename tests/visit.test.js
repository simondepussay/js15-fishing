// node tests/visit.test.js : compteur (/api/visit), rapport (/api/report), e-mail. Table simulée en mémoire
const assert = require("assert"), fs = require("fs"), vm = require("vm"), path = require("path"), Module = require("module");
const err = (statusCode) => Object.assign(new Error("" + statusCode), { statusCode });
const T = {};
class TableClient {
  constructor(n) { this.n = n; }
  static fromConnectionString(_, n) { return new TableClient(n); }
  async createTable() { T[this.n] = T[this.n] || new Map(); }
  async getEntity(p, r) { await 0; const e = T[this.n] && T[this.n].get(p + "|" + r); if (!e) throw err(404); return { ...e }; }
  async createEntity(e) { await 0; if (!T[this.n]) throw err(404); const k = e.partitionKey + "|" + e.rowKey; if (T[this.n].has(k)) throw err(409); T[this.n].set(k, { ...e, etag: "" + Math.random() }); }
  async updateEntity(e, _, { etag }) { await 0; const k = e.partitionKey + "|" + e.rowKey; if (T[this.n].get(k).etag !== etag) throw err(412); T[this.n].set(k, { ...e, etag: "" + Math.random() }); }
  async *listEntities() { for (const e of (T[this.n] || new Map()).values()) if (e.partitionKey === "save") yield e; }
}
const load = Module._load;
Module._load = function (r, ...a) { return r === "@azure/data-tables" ? { TableClient } : load.call(this, r, ...a); };
process.env.REPORT_KEY = "test";
const visit = require("../api/visit"), report = require("../api/report"), { bump, jst } = require("../api/visit/count.js");
const origin = "https://tsurigame.simondepussay.com";
const call = async (f, body, headers = { origin }) => { const c = { log: { error: (m) => { throw new Error(m); } } }; await f(c, { body, headers }); return c.res; };
(async () => {
  const V = (o) => ({ t: "visit", lang: "fr", dev: "phone", sea: "port", isNew: true, ...o });
  // plusieurs envois en même temps : aucun perdu
  const rs = await Promise.all([...Array(5)].map(() => call(visit, V())).concat(call(visit, V({ lang: "zh-Hans", dev: "computer", sea: "sango", isNew: false })), call(visit, { t: "fish" }), call(visit, { t: "time", s: 60 })));
  assert(rs.every((r) => r.status === 204));
  const e = T.daily.get("day|" + jst());
  assert.deepStrictEqual([e.visits, e.new, e.back, e.lang_fr, e.lang_zhHans, e.dev_phone, e.sea_sango, e.fish, e.sec], [6, 5, 1, 5, 1, 5, 1, 1, 60]);
  for (const b of [null, {}, "x", V({ lang: "xx" }), V({ dev: "__proto__" }), V({ isNew: 1 }), { t: "time", s: -5 }, { t: "time", s: 1e9 }, { t: "time", s: "60" }]) assert.strictEqual((await call(visit, b)).status, 400);
  assert.strictEqual((await call(visit, V(), { origin: "https://autre.example" })).status, 403);
  assert.strictEqual((await call(visit, V(), {})).status, 403);
  for (const h of [{}, { "x-report-key": "faux" }]) assert.strictEqual((await call(report, null, h)).status, 401);
  // hier et avant
  const D = 864e5, now = Date.now();
  await bump(new TableClient("daily"), { visits: 42, new: 30, back: 12, fish: 25, sec: 42 * 660, accounts: 2, lang_ja: 20, lang_fr: 12, lang_en: 10, dev_phone: 28, dev_computer: 14, sea_port: 38, sea_sango: 4 }, jst(now - D));
  for (const [i, n] of [[2, 34], [3, 18], [4, 0], [5, 9], [6, 27], [7, 15]]) if (n) await bump(new TableClient("daily"), { visits: n }, jst(now - i * D));
  T.saves = new Map([...Array(15)].map((_, i) => ["save|" + i, { partitionKey: "save" }]));
  T.saves.set("delete|1", { partitionKey: "delete" });
  const r = await call(report, null, { "x-report-key": "test" });
  assert.strictEqual(r.status, 200); assert.strictEqual(r.body.accounts, 15); assert.strictEqual(r.body.days.length, 8); assert.strictEqual(r.body.days[0].visits, 42);
  assert(!JSON.stringify(r.body).includes("etag"));
  // l'e-mail
  let mail; const g = { UrlFetchApp: { fetch: () => ({ getResponseCode: () => 200, getContentText: () => JSON.stringify(r.body) }) }, MailApp: { sendEmail: (m) => { mail = m; } }, Session: { getEffectiveUser: () => ({ getEmail: () => "moi@example.com" }) } };
  vm.createContext(g); vm.runInContext(fs.readFileSync(path.join(__dirname, "../tools/rapport-quotidien/Code.gs"), "utf8"), g);
  g.envoyer();
  assert(mail.subject === "Les 5 mers : 42 visites hier" && mail.body.includes("+8 par rapport à la veille") && mail.body.includes("11 min") && mail.body.includes("Corail"));
  const vide = g.message({ days: [...Array(8)].map((_, i) => ({ day: jst(now - (i + 1) * D) })), accounts: 0 });
  assert(!/NaN|undefined|Infinity/.test(vide.html + vide.texte + mail.htmlBody));
  if (process.argv[2]) fs.writeFileSync(process.argv[2], '<meta charset="utf-8"><body style="margin:20px;background:#fff">' + mail.htmlBody);
  console.log("OK\n" + mail.body);
})().catch((e) => { console.error(e); process.exit(1); });
