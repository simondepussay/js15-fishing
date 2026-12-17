// GET /api/save : ログイン中のユーザーの記録を返す
// PUT /api/save : 記録を保存する
const { TableClient } = require("@azure/data-tables");

const table = TableClient.fromConnectionString(process.env.STORAGE_CONNECTION, "saves");
const MAX = 32 * 1024; // 1人あたり 32KB まで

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
    return p && p.userId ? { userId: p.userId, name: p.userDetails || "" } : null;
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

module.exports = async function (context, req) {
  const u = await user(req);
  if (!u) return (context.res = { status: 401, body: { error: "login required" } });

  if (req.method === "GET") {
    try {
      const e = await table.getEntity("save", u.userId);
      context.res = { headers: { "Content-Type": "application/json" }, body: e.data };
    } catch (err) {
      if (err.statusCode === 404) context.res = { status: 204 };
      else throw err;
    }
    return;
  }

  const body = req.body;
  if (!body || typeof body !== "object" || typeof body.catches !== "object" || typeof body.stats !== "object") {
    return (context.res = { status: 400, body: { error: "bad save" } });
  }
  const data = JSON.stringify({ catches: body.catches, stats: body.stats, savedAt: Date.now() });
  if (data.length > MAX) return (context.res = { status: 413, body: { error: "too large" } });

  await table.upsertEntity(
    { partitionKey: "save", rowKey: u.userId, data, name: u.name },
    "Replace"
  );
  context.res = { status: 204 };
};
