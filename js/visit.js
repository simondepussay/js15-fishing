// 1日ごとの合計だけを送る（api/visit）。名前・ID は送らない。
// このブラウザに残すのは、さいごに数えた日付と「きょう釣ったか」だけ。
// 数えないとき：公開サイトのほか／「追跡しないで」の設定／アドレスの最後に #ne-pas-compter をつけて開いたブラウザ
const Visit = (() => {
  const KEY = "fishsea.visit", HOST = "tsurigame.simondepussay.com";
  let S = {};
  try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  if (location.hash === "#ne-pas-compter") { S = { off: true }; keep(); }
  const on = location.hostname === HOST && !S.off && !navigator.globalPrivacyControl && navigator.doNotTrack !== "1";
  const today = () => new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10); // 日本時間
  const send = (b) => { try { fetch("/api/visit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b), keepalive: true }).catch(() => {}); } catch (e) {} };

  const device = () => {
    if (!matchMedia("(pointer: coarse)").matches) return "computer";
    return Math.min(screen.width, screen.height) >= 700 ? "tablet" : "phone";
  };
  // さわった人だけ数える（ロボットは さわらない）。1日に1回
  function visit() {
    if (!on || S.day === today()) return;
    const isNew = !S.day && !(stats.landed > 0 || stats.playSec > 0);
    S = { day: today() };
    keep();
    const far = SEAS.filter((s) => stats.seas.includes(s.id)).pop();
    send({ t: "visit", lang: I18N.lang, dev: device(), sea: far ? far.id : "port", isNew });
  }
  function fish() {
    visit();
    if (!on || S.fish) return;
    S.fish = 1;
    keep();
    send({ t: "fish" });
  }
  // 遊んだ秒数：ためておいて、1分ごとと、ページをはなれるときに送る
  let sec = 0;
  function flush() { if (on && sec > 0 && S.day) { send({ t: "time", s: sec }); sec = 0; } }
  function tick(s) { if (on && S.day && (sec += s) >= 60) flush(); }

  if (on) {
    ["pointerdown", "keydown"].forEach((ev) => addEventListener(ev, visit, { passive: true, capture: true }));
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") flush(); });
  }
  return { fish, tick };
})();
