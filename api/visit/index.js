// POST /api/visit : 1日ごとの合計に足す（count.js）。名前・ID・IPアドレスは保存しない
const { TableClient } = require("@azure/data-tables");
const { parse, bump, HOST } = require("./count.js");
const table = TableClient.fromConnectionString(process.env.STORAGE_CONNECTION, "daily");

module.exports = async function (context, req) {
  if ((req.headers.origin || "") !== "https://" + HOST) return (context.res = { status: 403 });
  const inc = parse(req.body);
  if (!inc) return (context.res = { status: 400 });
  try { await bump(table, inc); } catch (e) { context.log.error("visit: " + e.message); }
  context.res = { status: 204 };
};
