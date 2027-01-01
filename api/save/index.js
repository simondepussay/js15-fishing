// GET  /api/save : ログイン中のユーザーの記録を返す（rev = 何回目の記録か）
// POST /api/save : { id, ops } 前回からの変化（操作）を記録に足す。2台で同時に遊んでも消しあわない
// PUT  /api/save : 記録をまるごと置きかえる（reset: true なら「やり直し」：epoch が新しくなる）
// DELETE /api/save : アカウントと記録を消す（remove.js）。消したあとの古いトークンには 410
// epoch = やり直しの番号。やり直す前の記録をもとにした POST は 409 で断る（古い端末が消えた記録をもどさないように）
const { TableClient } = require("@azure/data-tables");

const table = TableClient.fromConnectionString(process.env.STORAGE_CONNECTION, "saves");
const MAX = 32 * 1024; // 1人あたり 32KB まで
// sync.js は js/sync.js のコピー（デプロイ前に cp js/sync.js api/save/sync.js）
const Sync = require("./sync.js");
// 新しいアカウントの数（1日ごとの合計）。数えられなくても、保存は止めない
const { bump } = require("../visit/count.js");
const daily = TableClient.fromConnectionString(process.env.STORAGE_CONNECTION, "daily");
const countNew = (context) => bump(daily, { accounts: 1 }).catch((e) => context.log.error("count: " + e.message));
const { remove, isRemoved, sweep } = require("./remove.js");

// ログイン：External ID のアクセストークンを x-tsuri-token ヘッダーで受け取る
// （Authorization ヘッダーは SWA が使うので使わない）。
// 署名・発行者・宛先・期限・権限 access をすべて確認する。
const { createRemoteJWKSet, jwtVerify } = require("jose");
const TENANT = process.env.ENTRA_TENANT_ID;
const AUDIENCE = process.env.ENTRA_API_CLIENT_ID;
const keys = TENANT
  ? createRemoteJWKSet(new URL(`https://${TENANT}.ciamlogin.com/${TENANT}/discovery/v2.0/keys`))
  : null;

// 旧方式：SWA のログイン（GitHub / Microsoft）。SWA が x-ms-client-principal を付ける
// （ブラウザが送った同じ名前のヘッダーは SWA が消すので、信用できる）。
function swaUser(req) {
  const h = req.headers["x-ms-client-principal"];
  if (!h) return null;
  try {
    const p = JSON.parse(Buffer.from(h, "base64").toString("utf8"));
    return p && p.userId ? { swa: true, userId: p.userId, name: p.userDetails || "" } : null;
  } catch (e) {
    return null;
  }
}

async function user(req) {
  const token = req.headers["x-tsuri-token"];
  if (!token) return swaUser(req);
  if (!keys || !AUDIENCE) return null;
  try {
    const { payload } = await jwtVerify(token, keys, {
      issuer: `https://${TENANT}.ciamlogin.com/${TENANT}/v2.0`,
      audience: AUDIENCE,
      algorithms: ["RS256"],
    });
    const scopes = typeof payload.scp === "string" ? payload.scp.split(" ") : [];
    if (!scopes.includes("access") || typeof payload.oid !== "string") return null;
    return { userId: payload.oid, name: payload.name || "", email: payload.email || "" };
  } catch (e) {
    return null;
  }
}

async function read(userId) {
  try {
    return await table.getEntity("save", userId);
  } catch (err) {
    if (err.statusCode === 404) return null;
    throw err;
  }
}

// 前の iPhone 版は時刻を秒で読む（新しい版は x-tsuri-time: ms を送る）：秒にもどして返す
const forClient = (req, data) => {
  const h = req.headers || {};
  return /CFNetwork/.test(h["user-agent"] || "") && h["x-tsuri-time"] !== "ms" ? Sync.toSec(Sync.clone(data)) : data;
};
const json = (body, status = 200) => ({ status, headers: { "Content-Type": "application/json" }, body });
const newEpoch = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

module.exports = async function (context, req) {
  const u = await user(req);
  if (!u) return (context.res = { status: 401, body: { error: "login required" } });

  if (!u.swa) {
    if (req.method === "DELETE") {
      const done = await remove(table, u.userId, (m) => context.log.error(m));
      return (context.res = json({ deleted: true, pending: !done }, done ? 200 : 202));
    }
    if (await isRemoved(table, u.userId)) return (context.res = json({ error: "deleted" }, 410));
  } else if (req.method === "DELETE") {
    return (context.res = { status: 405, body: { error: "not supported" } });
  }

  if (req.method === "GET") {
    try { await sweep(table, (m) => context.log.error(m)); } catch (e) { context.log.error("sweep: " + e.message); }
    const e = await read(u.userId);
    if (!e) return (context.res = { status: 204 });
    context.res = json({ ...forClient(req, Sync.fixTimes(JSON.parse(e.data))), rev: e.rev || 0, epoch: e.epoch || "" });
    return;
  }

  if (req.method === "POST") {
    const body = req.body || {};
    if (typeof body.id !== "string" || body.id.length > 64 || !Array.isArray(body.ops) || body.ops.length > 2000
      || (body.epoch != null && (typeof body.epoch !== "string" || body.epoch.length > 32))) {
      return (context.res = { status: 400, body: { error: "bad ops" } });
    }
    // ほかの端末と同時に書いたら（etag がちがったら）読みなおして、もう一度足す
    for (let attempt = 0; attempt < 8; attempt++) {
      const e = await read(u.userId);
      const data = Sync.fixTimes(e ? JSON.parse(e.data) : { catches: {}, stats: {} });
      const ids = e && e.ids ? JSON.parse(e.ids) : [];
      let rev = (e && e.rev) || 0;
      const epoch = (e && e.epoch) || "";
      if (ids.includes(body.id)) return (context.res = json({ ...forClient(req, data), rev, epoch })); // 送りなおし：もう足してある
      // やり直す前の記録をもとにした変化：足さずに、いまの記録を返す
      if ((body.epoch || "") !== epoch) return (context.res = json({ ...forClient(req, data), rev, epoch, error: "reset" }, 409));
      Sync.apply(data, Sync.guard(data, body.ops)); // 古い記録のまま開いた端末が、えさをもらった魚を死なせないように
      data.savedAt = Date.now();
      rev++;
      const text = JSON.stringify(data);
      if (text.length > MAX) return (context.res = { status: 413, body: { error: "too large" } });
      const entity = { partitionKey: "save", rowKey: u.userId, data: text, name: u.name, rev, epoch, ids: JSON.stringify([body.id, ...ids].slice(0, 30)) };
      try {
        if (e) await table.updateEntity(entity, "Replace", { etag: e.etag });
        else { await table.createEntity(entity); await countNew(context); }
        return (context.res = json({ ...forClient(req, data), rev, epoch }));
      } catch (err) {
        if (err.statusCode === 412 || err.statusCode === 409) continue;
        throw err;
      }
    }
    return (context.res = { status: 503, body: { error: "busy" } });
  }

  const body = req.body;
  if (!body || typeof body !== "object" || typeof body.catches !== "object" || typeof body.stats !== "object") {
    return (context.res = { status: 400, body: { error: "bad save" } });
  }
  const data = JSON.stringify({ ...Sync.fixTimes({ catches: body.catches, stats: body.stats }), savedAt: Date.now() });
  if (data.length > MAX) return (context.res = { status: 413, body: { error: "too large" } });

  const old = await read(u.userId);
  const epoch = body.reset === true ? newEpoch() : (old && old.epoch) || "";
  const rev = ((old && old.rev) || 0) + 1;
  await table.upsertEntity(
    { partitionKey: "save", rowKey: u.userId, data, name: u.name, rev, epoch, ids: (old && old.ids) || "[]" },
    "Replace"
  );
  if (!old) await countNew(context);
  context.res = json({ rev, epoch });
};
