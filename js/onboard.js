// はじめて遊ぶ人への案内
// 1) おはなしのプロローグが自動で開く（スキップできる）
// 2) 亀が「まずは 一匹 釣ってみよう」、釣りボタンがはずむ
// 3) はじめての1匹のあと：亀が「水族館で かざろう」、水族館ボタンがはずむ
// 4) 水族館（廊下）：亀が「水槽をタップしよう」、水槽の上に矢印 → 5) 水槽の中：えさと入館料の説明、「わかった」でおわり
// 段階：story → cast → aqua → hall → tank → done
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

  // 水族館の中の矢印（水槽・がま口の上）
  const aquaArrow = document.createElement("span");
  aquaArrow.className = "guide-arrow guide-arrow--aqua";
  aquaArrow.textContent = "▼";
  aquaArrow.hidden = true;
  body.appendChild(aquaArrow);

  function say(title, sub) {
    const html = `<b>${title}</b><span>${sub}</span>`;
    const el = guide.querySelector(".guide__say");
    if (el.innerHTML !== html) el.innerHTML = html;
  }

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
    // （水族館の案内 aqua / hall / tank は、何匹釣ったあとでも つづける）
    if ((stats.onboard === "story" || stats.onboard === "cast") && (stats.landed || 0) > 1) stats.onboard = "done";
    // 案内のあいだは、最初のお知らせ（「釣りをする」を押して…）は亀が言うので出さない
    if (stats.onboard === "story" || stats.onboard === "cast") $("notice").textContent = "";
    paint();
    if (stats.onboard === "story" && !started) {
      started = true;
      // アカウントの記録が届くのを少しだけ待つ
      Splash.done.then(() => setTimeout(() => {
        if (stats.onboard !== "story" || Game.playing) return paint();
        Book.startPrologue(() => setStep("cast"));
      }, 700));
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

  // 水族館のなか：廊下では水槽を、水槽の中では えさ と がま口 を案内する
  function aquaGuide() {
    const root = $("aqua");
    const st = step();
    const inHall = root.classList.contains("in-hall");
    if (st === "aqua") {
      // 1匹目を売ってしまった：水槽はからっぽ。つぎの魚を入れてもらう（案内はつづける）
      if (!(stats.aquaFish || []).length) {
        pin("empty", _t("釣った魚は ここに かざれるよ"), _t("つぎの一匹は「水槽に入れる」をタップしよう"));
        return point(null);
      }
      return setStep("hall");
    }
    if (st === "hall") {
      if (!inHall) return setStep("tank");
      pin("hall", _t("ここが きみの水族館！"), _t("水槽をタップして 中をのぞこう"));
      return point(shownTank(root), true);
    }
    if (st === "tank") {
      if (inHall) {
        pin("hall", _t("ここが きみの水族館！"), _t("水槽をタップして 中をのぞこう"));
        return point(shownTank(root), true);
      }
      pin("tank", _t("水槽の 中だよ"), _t("えさをあげると 魚が元気に。たまった入館料は がま口をタップして 受け取ろう"), _t("わかった"));
      return point($("gateTake"));
    }
    pin(null);
    point(null);
  }

  // 廊下で いま見えている水槽（まん中に いちばん近いもの）
  function shownTank(root) {
    const mid = innerWidth / 2;
    let best = null, d = Infinity;
    root.querySelectorAll(".hall__win[data-tank]").forEach((w) => {
      const r = w.getBoundingClientRect();
      const k = Math.abs(r.left + r.width / 2 - mid);
      if (r.width && k < d) { d = k; best = w; }
    });
    return best;
  }

  // 消えない吹き出し（key がちがうときだけ作りなおす）。ok があれば、押すと案内おわり
  function pin(key, title, sub, ok) {
    const root = $("aqua");
    const old = root.querySelector(".aqua-tip--pin");
    if (old && old.dataset.key === key) return;
    if (old) old.remove();
    if (!key) return;
    root.querySelectorAll(".aqua-tip").forEach((e) => e.remove());
    const el = document.createElement("div");
    el.className = "aqua-tip aqua-tip--pin";
    el.dataset.key = key;
    el.innerHTML = `<div class="aqua-tip__turtle">${turtle ? fishSVG(turtle) : ""}</div><p><b>${title}</b><span>${sub}</span></p>${ok ? `<button type="button" class="aqua-tip__ok">${ok}</button>` : ""}`;
    root.appendChild(el);
    if (ok) el.querySelector(".aqua-tip__ok").addEventListener("click", () => { el.remove(); point(null); setStep("done"); });
  }

  // 矢印：el の上（down = 下向きの矢印を、要素の上のまん中に）
  function point(el, center) {
    const r = el && el.getBoundingClientRect();
    if (!r || !r.width) { aquaArrow.hidden = true; return; }
    aquaArrow.hidden = false;
    aquaArrow.style.left = r.left + r.width / 2 + "px";
    aquaArrow.style.top = (center ? r.top + r.height * 0.35 : r.top - 30) + "px";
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
    if (body.classList.contains("aqua-open")) { arrow.hidden = true; aquaGuide(); }
    else aquaArrow.hidden = true;
    // 釣れた魚のカードが出ているあいだは、カードの「水槽に入れる」を使ってもらう
    const card = !$("result").hidden;
    const toAqua = ["aqua", "hall", "tank"].includes(st);
    body.classList.toggle("ob-cast", st === "cast" && !playing);
    body.classList.toggle("ob-aqua", toAqua && !playing);
    if (st === "cast") say(_t("おじいちゃんを さがしに行こう！"), _t("まずは 一匹 釣ってみよう"));
    else if (toAqua) say(_t("やったね！ はじめての一匹"), _t("下の「水族館」ボタンで 魚をかざってみよう"));
    guide.hidden = !((st === "cast" || (toAqua && !card)) && !playing);
    body.classList.toggle("ob-guide", !guide.hidden); // 亀が話しているあいだは、下のお知らせを出さない
    arrow.hidden = !(toAqua && !playing && !body.classList.contains("aqua-open"));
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
  // 廊下 ⇄ 水槽 が変わったとき、廊下をスクロールしたとき
  const aquaRoot = $("aqua");
  if (aquaRoot) {
    new MutationObserver(paint).observe(aquaRoot, { attributes: true, attributeFilter: ["class"] });
    aquaRoot.addEventListener("scroll", () => { if (step() !== "done") paint(); }, true);
  }
  addEventListener("resize", paint);
  setInterval(() => { if (!document.hidden) paint(); }, 600); // 所持金が変わったときの目標

  sync();
  return { sync, cast, caught, paint };
})();
