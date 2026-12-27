// ---------- 広告（Google H5 Games Ads / Ad Placement API）----------
// iPhone 版と同じルール：
//  ・動画を見て「レア以上 +10」：幸運の泡と同じ stats.luck にたまる。3回まで（+30）。1匹釣ると使い切る
//    いつも出すのではなく、コモンが 1〜4 回つづくと出る確率が 25 → 50 → 75 → 100%
//  ・ときどき全画面の広告（ごほうびなし）：6回釣ってから、「釣る」のたびに 25%。3分はあける
//  ・はじめての3匹のあいだ（案内）は出さない
// AdSense の承認がおりたら CLIENT を自分の ca-pub-… にして、TEST を false にする。
const Ads = (() => {
  const CLIENT = "ca-pub-0000000000000000"; // ← 自分の AdSense のサイト運営者 ID
  const TEST = true; // true のあいだは Google のテスト広告だけ（本物の広告は出ない）
  const MAX_BOOSTS = 3;
  const BOOST = 0.1;

  let ready = false; // スクリプトを読みこめたか（広告ブロッカーなら false のまま）
  let commonStreak = 0;
  let fightsSinceAd = 0;
  let lastInterstitial = 0;
  let offer = null; // { show: showAdFn } 動画が用意できたとき（用意できないときは帯を出さない）

  function load() {
    window.adsbygoogle = window.adsbygoogle || [];
    window.adBreak = window.adConfig = function (o) { window.adsbygoogle.push(o); };
    const s = document.createElement("script");
    s.async = true;
    s.crossOrigin = "anonymous";
    s.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + CLIENT;
    if (TEST) s.dataset.adbreakTest = "on";
    s.dataset.adFrequencyHint = "180s";
    s.onload = () => { ready = true; adConfig({ preloadAdBreaks: "on", sound: "off" }); };
    document.head.appendChild(s);
  }

  const boosts = () => stats.adBoosts || 0;
  const left = () => Math.max(0, MAX_BOOSTS - boosts());
  const tutorial = () => (stats.landed || 0) < 3;

  // 1匹釣れたとき（junk は miss）。動画をすすめるか決める
  function afterCatch(fish) {
    fightsSinceAd++;
    offer = null;
    if (fish) {
      commonStreak = fish.rarity === "COMMON" ? commonStreak + 1 : 0;
      stats.adBoosts = 0; // luck は使い切った
    }
    if (!fish || !ready || tutorial() || left() === 0) return;
    const chance = [0, 0.25, 0.5, 0.75, 1][Math.min(commonStreak, 4)];
    const force = new URLSearchParams(location.search).has("adoffer"); // テスト用：毎回
    if (!force && Math.random() >= chance) return;
    requestReward();
  }

  // Google に動画をたのむ。用意できたら beforeReward で帯を出す
  function requestReward() {
    let viewed = false;
    adBreak({
      type: "reward",
      name: "rare-boost",
      beforeReward(showAdFn) { offer = { show: showAdFn }; render(); },
      adViewed() { viewed = true; grant(); },
      adDismissed() {},
      adBreakDone() {
        offer = null;
        render();
        // 見おわったら、まだ重ねられるうちは つぎの動画をすすめる（広告が閉じてから少し待つ）
        if (viewed && left() > 0) setTimeout(() => { if (!document.getElementById("result").hidden) requestReward(); }, 400);
      },
    });
  }

  function grant() {
    if (left() === 0) return;
    stats.adBoosts = boosts() + 1;
    fightsSinceAd = 0; // 自分で動画を見たら、全画面広告はしばらく出さない
    stats.luck = Math.round(((stats.luck || 0) + BOOST) * 100) / 100;
    if (typeof Luck !== "undefined") Luck.render();
    save();
  }

  // 結果カードの下の帯
  function render() {
    const box = document.getElementById("result");
    if (!box) return;
    let el = box.querySelector(".adoffer");
    const want = offer && !box.hidden && left() > 0;
    if (!want) { el?.remove(); return; }
    if (!el) {
      el = document.createElement("button");
      el.type = "button";
      el.className = "adoffer";
      box.appendChild(el);
    }
    const now = Math.round((stats.luck || 0) * 100);
    const nb = (t) => t.replace(/ %/g, "\u00a0%"); // « 10 % » : le % ne part pas seul à la ligne
    el.innerHTML = `<span class="adoffer__play" aria-hidden="true"></span>
      <span class="adoffer__txt"><b>${nb(_t("動画を見て レア以上 +10%"))}</b>
      <small>${nb(now > 0 ? _t("つぎの一匹：いま +{v}%", { v: now }) : _t("つぎの一匹だけ・あと {adBoostsLeft} 回", { adBoostsLeft: left() }))}</small></span>
      <span class="adoffer__dots" aria-hidden="true">${Array.from({ length: MAX_BOOSTS }, (_, i) => `<i class="${i < boosts() ? "on" : ""}"></i>`).join("")}</span>`;
  }

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".adoffer") || !offer) return;
    const go = offer.show;
    offer = null;
    go(); // かならず、プレイヤーのタップから呼ぶ
  });

  // 「釣る」を押したとき：ときどき全画面の広告。終わってから begin() を呼ぶ
  function beforeCast(begin) {
    const due = ready && !tutorial() && fightsSinceAd >= 6 && Date.now() - lastInterstitial > 180000;
    const force = new URLSearchParams(location.search).has("interstitial"); // テスト用
    if (!force && !(due && Math.random() < 0.25)) return begin();
    let done = false;
    let showing = false;
    const go = () => { if (!done) { done = true; begin(); } };
    fightsSinceAd = 0;
    lastInterstitial = Date.now();
    adBreak({ type: "next", name: "cast", beforeAd() { showing = true; }, adBreakDone: go });
    // 広告が始まらなければ、待たせずに釣りを始める
    setTimeout(() => { if (!showing) go(); }, 1500);
  }

  load();
  return { afterCatch, beforeCast, render };
})();
