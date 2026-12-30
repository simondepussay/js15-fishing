// 1日ごとの合計（table "daily"）。だれが来たかは記録しない：数字を足すだけ
//   partition "day" / row "2026-12-29"（日本時間）：visits, new, back, fish, sec, accounts, lang_ja, dev_phone, sea_port …
const LANGS = ["ja", "en", "fr", "de", "es", "ko", "zh-Hans", "zh-Hant"];
const DEVICES = ["phone", "tablet", "computer"];
const SEAS = ["port", "kuroshio", "sango", "shinkai", "ryugu"];
const HOST = "tsurigame.simondepussay.com";

const jst = (t = Date.now()) => new Date(t + 9 * 3600 * 1000).toISOString().slice(0, 10);
const col = (prefix, v) => prefix + "_" + v.replace("-", ""); // 列の名前に「-」は使えない

// ブラウザから届いたもの → 足す数。知っている形のほかは null（400 を返す）
function parse(b) {
  if (!b || typeof b !== "object") return null;
  if (b.t === "fish") return { fish: 1 };
  if (b.t === "time") return Number.isInteger(b.s) && b.s > 0 && b.s <= 3600 ? { sec: b.s } : null;
  if (b.t !== "visit" || !LANGS.includes(b.lang) || !DEVICES.includes(b.dev) || !SEAS.includes(b.sea) || typeof b.isNew !== "boolean") return null;
  return { visits: 1, [b.isNew ? "new" : "back"]: 1, [col("lang", b.lang)]: 1, [col("dev", b.dev)]: 1, [col("sea", b.sea)]: 1 };
}

// 同時に書いたら（etag がちがったら）読みなおして、もう一度足す
async function bump(table, inc, day = jst()) {
  for (let i = 0; i < 10; i++) {
    let e = null;
    try { e = await table.getEntity("day", day); } catch (err) { if (err.statusCode !== 404) throw err; }
    const row = { partitionKey: "day", rowKey: day };
    if (e) for (const k in e) if (typeof e[k] === "number") row[k] = e[k];
    for (const k in inc) row[k] = (row[k] || 0) + inc[k];
    try {
      if (e) await table.updateEntity(row, "Replace", { etag: e.etag });
      else await table.createEntity(row);
      return true;
    } catch (err) {
      const code = err.details && err.details.odataError && err.details.odataError.code;
      if (err.statusCode === 404 && !e) await table.createTable(); // はじめての1回だけ
      else if (err.statusCode !== 409 && err.statusCode !== 412) throw err;
      else if (code === "TableBeingDeleted") throw err;
      await new Promise((r) => setTimeout(r, Math.random() * 40 * (i + 1)));
    }
  }
  return false;
}

module.exports = { parse, bump, jst, HOST };
