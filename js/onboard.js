// はじめて遊ぶ人への案内
// 1) おはなしのプロローグが自動で開く（スキップできる）
// 2) 亀が「まずは 一匹 釣ってみよう」、釣りボタンがはずむ
// 3) はじめての1匹のあと：水族館ボタンがはずむ → 水族館で短い案内
// いつも：左上に「つぎの目標」（いまの海の魚が何種そろったか → つぎの海）

const Onboard = (() => {
  const $ = (id) => document.getElementById(id);
  const body = document.body;

  // 亀と吹き出し
  const guide = document.createElement("div");
  guide.className = "guide";
  guide.hidden = true;
  const turtle = fishData.find((f) => f.id === "otohimegame");
  guide.innerHTML = `
    <div class="guide__turtle">${turtle ? fishSVG(turtle) : ""}</div>
    <p class="guide__say"><b>${_t("おじいちゃんを さがしに行こう！")}</b><span>${_t("まずは 一匹 釣ってみよう")}</span></p>`;
  body.appendChild(guide);

  // つぎの目標
  const goal = document.createElement("div");
  goal.className = "goal";
  goal.hidden = true;
  body.appendChild(goal);

  // 水族館ボタンの上の矢印
  const arrow = document.createElement("span");
  arrow.className = "guide-arrow";
  arrow.textContent = "▼";
  arrow.hidden = true;
  body.appendChild(arrow);

  let started = false;

  function step() { return stats.onboard; }
  function setStep(v) {
    stats.onboard = v;
    paint();
    save();
  }

  // 記録を読みこんだとき：まだ決めていなければ、遊んだことがあるかで決める
  function sync() {
    if (stats.onboard == null) stats.onboard = (stats.fights || stats.landed) ? "done" : "story";
    // 別の端末で遊んだ記録が届いたら、案内はやめる
    if (stats.onboard !== "done" && (stats.landed || 0) > 1) stats.onboard = "done";
    // 案内のあいだは、最初のお知らせ（「釣りをする」を押して…）は亀が言うので出さない
    if (stats.onboard === "story" || stats.onboard === "cast") $("notice").textContent = "";
    paint();
    if (stats.onboard === "story" && !started) {
      started = true;
      // アカウントの記録が届くのを少しだけ待つ
      setTimeout(() => {
        if (stats.onboard !== "story" || Game.playing) return paint();
        Book.startPrologue(() => setStep("cast"));
      }, 700);
    }
  }

  // 釣りを始めた
  function cast() {
    paint();
  }

  // 魚が釣れた（firstEver = はじめての1匹）
  function caught(firstEver) {
    if (firstEver && stats.onboard !== "done") stats.onboard = "aqua";
    paint();
  }

  // 水族館を開いた
  let emptyTold = false;
  function aquaOpened() {
    if (stats.onboard !== "aqua") return;
    // 1匹目を売ってしまった：水槽はからっぽ。つぎの魚を入れてもらう（案内はつづける）
    if (!(stats.aquaFish || []).length) {
      if (!emptyTold) { emptyTold = true; setTimeout(() => aquaTip(_t("釣った魚は ここに かざれるよ"), _t("つぎの一匹は「水槽に入れる」をタップしよう")), 900); }
      return;
    }
    stats.onboard = "done";
    paint();
    save();
    // 水族館のなかでは下のお知らせが見えないので、亀の吹き出しで
    setTimeout(() => aquaTip(_t("お客さんが来たよ！"), _t("魚がいると、入館料がたまっていくよ")), 900);
    setTimeout(() => aquaTip(_t("水槽をタップして 中をのぞこう"), _t("えさやりと 入館料の がま口は 中にあるよ")), 7500);
  }

  function aquaTip(title, sub) {
    const root = $("aqua");
    if (!root || root.hidden) return;
    root.querySelectorAll(".aqua-tip").forEach((e) => e.remove());
    const el = document.createElement("div");
    el.className = "aqua-tip";
    el.innerHTML = `<div class="aqua-tip__turtle">${turtle ? fishSVG(turtle) : ""}</div><p><b>${title}</b><span>${sub}</span></p>`;
    root.appendChild(el);
    el.addEventListener("click", () => el.remove());
    setTimeout(() => { el.classList.add("is-out"); setTimeout(() => el.remove(), 500); }, 5600);
  }

  // いまの海の進み具合と、つぎの目標
  function goalHTML() {
    const opened = SEAS.filter((s) => stats.seas.includes(s.id));
    const sea = opened[opened.length - 1];
    const list = fishData.filter((f) => f.sea === sea.id && !f.grandpa);
    const have = list.filter((f) => catches[f.id]).length;
    const next = SEAS[SEAS.indexOf(sea) + 1];
    if (have < list.length) {
      return `<p class="goal__k">${_t("つぎの目標")}</p><p class="goal__t">${_t("{sea}の魚を {n}種 釣ろう", { sea: sea.name, n: list.length })}</p>
        <div class="goal__bar"><i style="width:${(have / list.length) * 100}%;background:${sea.color}"></i></div>
        <p class="goal__s">${have} / ${list.length}${next ? `　→ ${next.name}` : ""}</p>`;
    }
    if (next) {
      const m = Math.max(0, money());
      return `<p class="goal__k">${_t("つぎの目標")}</p><p class="goal__t">${_t("{sea}を開放しよう", { sea: next.name })}</p>
        <div class="goal__bar"><i style="width:${Math.min(100, (m / next.price) * 100)}%;background:${next.color}"></i></div>
        <p class="goal__s">${yen(Math.min(m, next.price))} / ${yen(next.price)}</p>`;
    }
    return "";
  }

  // 画面の状態を、いまの段階に合わせる
  function paint() {
    const st = step();
    const playing = Game.playing;
    if (st === "aqua" && body.classList.contains("aqua-open")) return aquaOpened();
    body.classList.toggle("ob-cast", st === "cast" && !playing);
    body.classList.toggle("ob-aqua", st === "aqua" && !playing);
    guide.hidden = !(st === "cast" && !playing);
    arrow.hidden = !(st === "aqua" && !playing);
    if (!arrow.hidden) {
      const b = $("aquaBtn").getBoundingClientRect();
      arrow.style.left = b.left + b.width / 2 + "px";
      arrow.style.top = b.top - 30 + "px";
    }
    const html = (stats.landed || 0) >= 1 ? goalHTML() : "";
    goal.hidden = !html;
    if (html && goal.innerHTML !== html) goal.innerHTML = html;
  }

  // 釣り・本・水族館が開いたり閉じたりしたら描き直す
  new MutationObserver(paint).observe(body, { attributes: true, attributeFilter: ["class"] });
  addEventListener("resize", paint);
  setInterval(() => { if (!document.hidden) paint(); }, 1500); // 所持金が変わったときの目標

  sync();
  return { sync, cast, caught, paint };
})();
