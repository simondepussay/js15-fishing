// GET /api/report : 毎朝のメール用の合計（tools/rapport-quotidien）。ヘッダー x-report-key が合うときだけ返す
const { TableClient } = require("@azure/data-tables");
const { timingSafeEqual, createHash } = require("crypto");
const { jst } = require("../visit/count.js");
const open = (name) => TableClient.fromConnectionString(process.env.STORAGE_CONNECTION, name);
const daily = open("daily"), saves = open("saves");
const DAY = 24 * 3600 * 1000;

const hash = (s) => createHash("sha256").update(String(s)).digest();
const allowed = (k) => !!process.env.REPORT_KEY && !!k && timingSafeEqual(hash(k), hash(process.env.REPORT_KEY));

module.exports = async function (context, req) {
  if (!allowed(req.headers["x-report-key"])) return (context.res = { status: 401 });
  // きのうまでの8日分（新しい順）。記録のない日は 0
  const days = [];
  for (let i = 1; i <= 8; i++) {
    const day = jst(Date.now() - i * DAY), row = { day };
    try {
      const e = await daily.getEntity("day", day);
      for (const k in e) if (typeof e[k] === "number") row[k] = e[k];
    } catch (e) { if (e.statusCode !== 404) throw e; }
    days.push(row);
  }
  let accounts = 0;
  for await (const _ of saves.listEntities({ queryOptions: { filter: "PartitionKey eq 'save'", select: ["RowKey"] } })) accounts++;
  context.res = { status: 200, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" }, body: { days, accounts } };
};
