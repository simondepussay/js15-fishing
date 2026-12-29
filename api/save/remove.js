// アカウントの削除（DELETE /api/save）
//   1. しるし（partition "delete"）を書く：ほかの端末の古いトークンで、記録がまた作られないように
//   2. 記録（ゲームの記録・ニックネーム・表示名）を消す
//   3. アカウントそのものを External ID から消す（Microsoft Graph）
// 3 ができなかったときは、しるしを done: false のまま残し、あとで（1時間に1回まで）もう一度ためす。
const TENANT = process.env.ENTRA_TENANT_ID;
const CLIENT = process.env.ENTRA_DELETE_CLIENT_ID;     // infra/suppression.sh が設定する
const SECRET = process.env.ENTRA_DELETE_CLIENT_SECRET;
const KEEP = 2 * 24 * 3600 * 1000; // トークンの期限（約1時間）より長く、しるしを残す
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

async function removeUser(oid) {
  if (!TENANT || !CLIENT || !SECRET) throw new Error("directory deletion is not configured");
  if (!UUID.test(oid)) throw new Error("bad user id");
  const t = await fetch(`https://login.microsoftonline.com/${TENANT}/oauth2/v2.0/token`, {
    method: "POST",
    body: new URLSearchParams({ grant_type: "client_credentials", client_id: CLIENT, client_secret: SECRET, scope: "https://graph.microsoft.com/.default" }),
  });
  if (!t.ok) throw new Error("token " + t.status);
  const { access_token } = await t.json();
  const r = await fetch(`https://graph.microsoft.com/v1.0/users/${oid}`, { method: "DELETE", headers: { Authorization: `Bearer ${access_token}` } });
  if (!r.ok && r.status !== 404) throw new Error("graph " + r.status); // 404 = もう消えている
}

async function dropRow(table, partition, row) {
  try { await table.deleteEntity(partition, row); } catch (e) { if (e.statusCode !== 404) throw e; }
}

async function isRemoved(table, oid) {
  try { await table.getEntity("delete", oid); return true; } catch (e) { if (e.statusCode === 404) return false; throw e; }
}

const mark = (table, oid, done) => table.upsertEntity({ partitionKey: "delete", rowKey: oid, done, at: String(Date.now()) }, "Replace");

// 前にできなかった削除をもう一度。終わって2日たったしるしは消す
let swept = 0;
async function sweep(table, log) {
  if (Date.now() - swept < 3600 * 1000) return;
  swept = Date.now();
  let n = 0;
  for await (const e of table.listEntities({ queryOptions: { filter: "PartitionKey eq 'delete'" } })) {
    if (++n > 20) break;
    try {
      if (e.done) { if (Date.now() - Number(e.at) > KEEP) await dropRow(table, "delete", e.rowKey); continue; }
      await removeUser(e.rowKey);
      await mark(table, e.rowKey, true);
    } catch (err) { log("retry failed: " + err.message); }
  }
}

// true = アカウントも消えた / false = 記録は消えた。アカウントはあとで消す
async function remove(table, oid, log) {
  await mark(table, oid, false);
  await dropRow(table, "save", oid);
  let done = false;
  try {
    await removeUser(oid);
    await mark(table, oid, true);
    done = true;
  } catch (err) { log("account deletion pending: " + err.message); }
  return done;
}

module.exports = { remove, isRemoved, sweep };
