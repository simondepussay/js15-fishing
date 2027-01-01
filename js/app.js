// 釣りの本体：fish() と reset()

const SAVE_KEY = "js15-fishing-v1";

// 魚のidをキー、獲得数を値とするオブジェクト
let catches = {};
// 記録（本の「記録」ページで使う）
let stats = newStats();

function newStats() {
  return {
    totalValue: 0,  // 総額
    luck: 0,        // 幸運の泡でためた「レア以上」のポイント（0.05 = +5）。1匹釣ると使い切る
    adBoosts: 0,    // そのうち動画で足した回数（3回まで）
    catchCut: 0,    // 釣ったときにもらわなかった分（値打ちの90%）。売ればもらえる
    fights: 0,      // 挑戦した回数
    landed: 0,      // 魚が釣れた回数
    perfects: 0,    // PERFECT の合計
    bestPerfects: 0,
    junk: {},       // がらくた id → 個数
    best: {},       // 魚 id → 最大サイズ
    first: {},      // 魚 id → はじめて釣った日
    log: [],        // 最近の釣果
    spent: 0,       // 海の開放に使ったお金
    seas: ["port"], // 開放した海
    sea: "port",    // いまの海
    aquaFish: [],   // 水槽の魚 { id, s }（s = サイズの段階）、最大20
    onboard: null,  // はじめての案内："story" → "cast" → "aqua" → "done"（null = まだ決めていない）
    bag: {},        // 持っている魚：id → サイズ段階ごとの [匹数, 釣ったときの値段の合計]
    sold: 0,        // 魚を売って得たお金
    playSec: 0,     // 遊んだ時間（秒）。画面が見えていて、2分以内にさわったときだけ数える
    bestCatch: null, // いちばんの大物 { id, size, s, value }
    nickname: "",   // ニックネーム（釣り免許証）
    licenseNo: "",
    licenseDate: "",
    aquaItems: [],  // 水槽の飾り { uid, id, x, y, flip, placed }
    full: 0.6,      // 水槽の魚のおなか（0〜1）。fullAt から24時間でからっぽになる
    fullAt: 0,
    gate: 0,        // たまっている入館料（まだ受け取っていない）
    gateAt: 0,      // 入館料を最後に計算した時刻
    gateEarned: 0,  // 受け取った入館料の合計
    fedAt: 0,       // 最後に魚がえさを食べた時刻
    starved: 0,     // そのあと、26時間ごとの「死んでしまうか」をもう何回決めたか
    dead: 0,        // 死んでしまった魚の数
    graves: [],     // 水槽の下のお墓（十字架）{ uid, id, s, x, t }。クリックすると消える
    tanks: [],      // 2つめからの水槽 { full, fullAt, fedAt, starved, emptyAt, emptyRule }（1つめは上の項目）
    tankDeco: ["port"], // 水槽ごとの飾りつけ（海の id）
    medals: null,   // メダル id → 手に入れた時刻（null = まだ一度も判定していない）
    rods: [],       // 買った釣りざお「海:種類」（js/rods.js）
    gear: {},       // 海ごとに装備しているさお { port: "rare,size" }（はずしたら ""）
    shops: [],      // 廊下に作ったお店（HALL_SHOPS の id）。入館料がふえる
    aquaName: "",   // 水族館の名前（空なら「海の水族館」）
    quests: null,   // きょうの注文 { day, list: [{ w: だれ, f: 魚, g: お礼, ok }] }
    questEarned: 0, // 注文のお礼の合計
    looks: 0,       // お客さんが めずらしい魚の前で立ちどまった回数
  };
}

// サイズの段階：小・中・大・特大・ヌシ（ヌシはとても大きく、とてもまれ）
const SIZES = [
  { name: _t("小"),   p: 0.30,  from: 0,    to: 0.25, mult: 0.7, tank: 0.75 },
  { name: _t("中"),   p: 0.40,  from: 0.25, to: 0.55, mult: 1,   tank: 0.9 },
  { name: _t("大"),   p: 0.22,  from: 0.55, to: 0.85, mult: 1.5, tank: 1.05 },
  { name: _t("特大"), p: 0.075, from: 0.85, to: 1,    mult: 2.5, tank: 1.25 },
  { name: _t("ヌシ"), p: 0.005, from: 1.6,  to: 2.2,  mult: 10,  tank: 1.8 }, // 最大サイズの 1.6〜2.2 倍
];

function rollSize() {
  let r = Math.random();
  for (let i = 0; i < SIZES.length; i++) {
    if (r < SIZES[i].p) return i;
    r -= SIZES[i].p;
  }
  return 1;
}

// 持っている魚（サイズ段階ごと）
function bagOf(id) {
  if (!stats.bag[id]) stats.bag[id] = SIZES.map(() => [0, 0]);
  return stats.bag[id];
}
function owned(id) {
  return stats.bag[id] ? stats.bag[id].reduce((a, b) => a + b[0], 0) : 0;
}
function inTank(id, s) {
  return stats.aquaFish.filter((f) => f.id === id && (s == null || f.s === s)).length;
}
// 釣ったときにもらえるのは値打ちの 10%。売ると値打ち（その段階の平均）の 87〜92% がもらえる
const CATCH_PAY = 0.1;
// 売り値の割合：売るたびに引きなおす（ボタンに出る値段と、もらえる値段がいつも同じ）
let sellRate = 0.87 + Math.random() * 0.05;
function sellPrice(id, s) {
  const [n, sum] = bagOf(id)[s];
  return n ? Math.max(1, Math.round((sum / n) * sellRate)) : 0;
}
function sellFish(id, s) {
  if (id === "ojiichan") return 0; // おじいちゃんは売れない
  const b = bagOf(id)[s];
  if (b[0] - inTank(id, s) <= 0) return 0;
  const price = sellPrice(id, s);
  b[1] -= b[1] / b[0]; // 平均の値打ちは変えない
  b[0] -= 1;
  sellRate = 0.87 + Math.random() * 0.05;
  if (b[0] === 0) b[1] = 0;
  stats.sold += price;
  return price;
}

// fishingPool からランダムに1匹
function drawFromPool() {
  const index = Math.floor(Math.random() * fishingPool.length);
  return fishingPool[index];
}

// PERFECT はレアな魚の「重み」を少しずつ上げる（上限 10 回分）
// 10 回で：アンコモン ×1.3、レア ×1.8、レジェンド ×2.2。コモンは変わらない
const PERFECT_BOOST = { COMMON: 0, UNCOMMON: 0.03, RARE: 0.08, LEGENDARY: 0.12 };
function weightOf(f, perfects) {
  const b = Math.min(perfects, 10);
  return 1 + PERFECT_BOOST[f.rarity] * b;
}

// 重みつきで1匹えらぶ（fishingPool にはコモンが多く入っている）
function drawWeighted(perfects) {
  let total = 0;
  for (const f of fishingPool) total += weightOf(f, perfects);
  let r = Math.random() * total;
  for (const f of fishingPool) {
    r -= weightOf(f, perfects);
    if (r <= 0) return f;
  }
  return fishingPool[fishingPool.length - 1];
}

// レア以上が出る確率（表示用）
function rareChance(perfects) {
  let total = 0, rare = 0;
  for (const f of fishingPool) {
    const w = weightOf(f, perfects);
    total += w;
    if (RARITY[f.rarity].stars >= 3) rare += w;
  }
  return rare / total;
}

// 「釣りをする」：1匹釣る
// rareBonus：黒潮の潮流などで「レア以上の確率」に足すポイント（0.2 = +20）
// from：釣りの円の場所。あれば そこから「引きあげ」の演出をして、終わったらカードを出す
function fish(perfects = 0, rareBonus = 0, from = null) {
  let caught = perfects > 0 ? drawWeighted(perfects) : drawFromPool();
  if (rareBonus > 0) {
    const base = rareChance(perfects);
    const rares = fishingPool.filter((f) => RARITY[f.rarity].stars >= 3);
    // この確率でレア以上を選び直すと、全体で base + rareBonus になる
    if (rares.length && base < 1 && Math.random() < Math.min(1, rareBonus / (1 - base))) {
      caught = rares[Math.floor(Math.random() * rares.length)];
    }
  }

  // 獲得数をふやす（はじめてなら 1）
  const had = bagOf(caught.id).map((b) => Math.max(0, b[0])); // 釣る前に持っていた数（サイズごと）
  if (catches[caught.id]) {
    catches[caught.id] = catches[caught.id] + 1;
  } else {
    catches[caught.id] = 1;
    stats.first[caught.id] = new Date().toISOString().slice(0, 10);
  }

  // サイズ（5段階）と価値
  const [min, max] = caught.size;
  const rod = caught.grandpa ? [] : rodsOf(stats, stats.sea);
  let s = caught.grandpa ? 1 : rollSize(); // おじいちゃんはいつも 148 cm
  if (rod.includes("size") && s < 3 && Math.random() < RODS.size.up) s++;
  const k = SIZES[s];
  const t = k.from + (k.to - k.from) * Math.random();
  const size = Math.round((s === 4 ? max * t : min + (max - min) * t) * (rod.includes("size") ? RODS.size.cm : 1));
  const value = Math.round(caught.value * k.mult * (0.9 + 0.2 * Math.random()) * (1 + 0.05 * Math.min(perfects, 10)) * (rod.includes("value") ? RODS.value.mul : 1));

  const pay = Math.max(1, Math.round(value * CATCH_PAY));
  stats.totalValue += value;
  stats.catchCut += value - pay;
  stats.landed++;
  const b = bagOf(caught.id)[s];
  if (!(b[0] > 0)) { b[0] = 0; b[1] = 0; }
  b[0] += 1;
  b[1] += value;
  if (!stats.best[caught.id] || size > stats.best[caught.id]) stats.best[caught.id] = size;
  if (!stats.bestCatch || value > stats.bestCatch.value) stats.bestCatch = { id: caught.id, size, s, value };
  addLog(caught.name, size, value);

  const firstEver = stats.landed === 1;
  // はじめての案内のあいだは「水槽に入れる」を出す（1匹目を売ってしまっても、つぎの魚で）
  const toAqua = firstEver || stats.onboard === "aqua";
  const info = { size, value, perfects, sizeClass: s, had, firstEver, toAqua };
  const show = () => {
    renderResult(caught, catches[caught.id], info);
    Catch.share(caught, info);
    renderCollection(catches, openDetail);
    showNotice((s === 4 ? _t("ヌシだ！ ") : "") + _t("{fish}（{size} cm・{s}）が釣れた！ +{p}", { fish: caught.name, size, s: k.name, p: yen(pay) }));
    if (typeof Onboard !== "undefined") Onboard.caught(firstEver);
    if (typeof Ads !== "undefined") Ads.afterCatch(caught);
    if (typeof Luck !== "undefined") Luck.render();
    save(); // メダルの判定も ここで（演出のあとに出す）
  };
  save(); // 演出の途中でページを閉じても、釣った魚は残る
  if (typeof Visit !== "undefined") Visit.fish();
  if (from) Catch.play(caught, s, from, show); else show();
  return caught;
}

// ゲージが0になったとき：がらくた
function fishJunk(perfects = 0) {
  const junk = junkData[Math.floor(Math.random() * junkData.length)];
  stats.junk[junk.id] = (stats.junk[junk.id] || 0) + 1;
  stats.totalValue += junk.value;
  addLog(junk.name, null, junk.value);

  renderResult(junk, stats.junk[junk.id], { junk: true, value: junk.value, perfects });
  renderCollection(catches, openDetail);
  showNotice(_t("魚に逃げられた……。{junk}が釣れた。", { junk: junk.name }));
  if (typeof Ads !== "undefined") Ads.afterCatch(null);
  save();
}

function addLog(name, size, value) {
  stats.log.unshift({ name, size, value, at: Date.now() });
  stats.log = stats.log.slice(0, 8);
}

// 「リセット」：釣果と図鑑を初期状態に戻す
function reset() {
  catches = {};
  const id = identityOf(stats); // ニックネームと免許証はアカウントのものなので、リセットしても残す
  stats = Object.assign(newStats(), id);
  renderResult(null);
  setSea("port");
  showNotice(_t("釣果と図鑑をリセットしました。"));
  save();
}

// ---------- 海 ----------

function money() {
  return stats.totalValue - (stats.catchCut || 0) + stats.sold + stats.gateEarned + (stats.questEarned || 0) - stats.spent;
}

// 次の海を開くには、ひとつ前の海の魚を全種類（12種類）1回は釣っていること
function seaMissing(sea) {
  const i = SEAS.findIndex((s) => s.id === sea.id);
  if (i <= 0) return [];
  return fishData.filter((f) => f.sea === SEAS[i - 1].id && !catches[f.id]);
}

function setSea(id) {
  stats.sea = id;
  buildPool(id);
  renderCollection(catches, openDetail);
}

async function pickSea(id) {
  if (Game.playing) return;
  const sea = SEAS.find((s) => s.id === id);
  if (stats.seas.includes(id)) {
    if (stats.sea === id) return;
    setSea(id);
    renderResult(null);
    showNotice(_t("{sea}へ移動しました。", { sea: sea.name }));
    save();
    return;
  }
  // 紹介のパネル（お金が足りないときは「あと いくら」だけ）
  if (!(await seaAsk(sea, money())) || money() < sea.price || seaMissing(sea).length || stats.seas.includes(id)) return;
  stats.spent += sea.price;
  Sound.sfx("achat");
  stats.seas.push(id);
  setSea(id);
  renderResult(null);
  showNotice(_t("{sea}を開放しました！ 新しい魚が待っています。", { sea: sea.name }));
  save();
}

// 海のピル：ふだんは今の海だけ。押すと広がって、海ごとに分かれる
const seasBox = document.getElementById("seas");
function openSeas(on) {
  if (seasBox.classList.contains("is-open") === on) return;
  seasBox.classList.toggle("is-open", on);
  // 今の海の泡が、ぷにっとはずむ
  seasBox.classList.remove("is-boing");
  void seasBox.offsetWidth;
  seasBox.classList.add("is-boing");
  clearTimeout(openSeas.t);
  openSeas.t = setTimeout(() => seasBox.classList.remove("is-boing"), 600);
  seasBox.setAttribute("aria-expanded", on);
}
seasBox.addEventListener("click", (e) => {
  const b = e.target.closest("[data-sea]");
  if (!b || Game.playing) return;
  if (!seasBox.classList.contains("is-open")) return openSeas(true);
  openSeas(false);
  pickSea(b.dataset.sea);
});
document.addEventListener("pointerdown", (e) => {
  if (!seasBox.contains(e.target)) openSeas(false);
});
addEventListener("keydown", (e) => {
  if (e.key === "Escape") openSeas(false);
});

// ---------- 保存（ブラウザ） ----------

// ニックネームと釣り免許証はアカウントに保存する（ブラウザには保存しない）
const IDENTITY = ["nickname", "licenseNo", "licenseDate"];

function identityOf(st) {
  const id = {};
  IDENTITY.forEach((k) => { if (st && st[k]) id[k] = st[k]; });
  return id;
}

// ブラウザ用：ニックネームと免許証を取りのぞいて保存
function storeLocal(data) {
  const st = Object.assign({}, data.stats);
  IDENTITY.forEach((k) => delete st[k]);
  localStorage.setItem(SAVE_KEY, JSON.stringify(Object.assign({}, data, { stats: st })));
}

// 遊んだ時間：10秒ごとに数える。ほかのタブ・アプリにいるときや、2分さわっていないときは数えない
let lastTouch = Date.now(), playPending = 0;
["pointerdown", "keydown", "wheel", "touchstart"].forEach((ev) => addEventListener(ev, () => { lastTouch = Date.now(); }, { passive: true, capture: true }));
setInterval(() => {
  if (document.visibilityState !== "visible" || Date.now() - lastTouch > 120000) return;
  stats.playSec = (stats.playSec || 0) + 10;
  if (typeof Visit !== "undefined") Visit.tick(10);
  if ((playPending += 10) >= 60) { playPending = 0; save(); }
}, 10000);
function playTimeText(sec) {
  const m = Math.floor((sec || 0) / 60), h = Math.floor(m / 60);
  return h ? _t("{h} 時間 {m} 分", { h, m: m % 60 }) : _t("{m} 分", { m });
}

function save() {
  const data = { catches, stats, savedAt: Date.now() };
  storeLocal(data);
  if (typeof Account !== "undefined") Account.push(data);
  if (typeof Medals !== "undefined") Medals.check();
}

function load(data) {
  if (!data) {
    try { data = JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) { data = null; }
  }
  if (data && typeof Sync !== "undefined") Sync.fixTimes(data); // iPhone から届いた秒の時刻
  catches = (data && data.catches) || {};
  stats = Object.assign(newStats(), (data && data.stats) || {});
  migrate();
  if (!stats.seas.includes(stats.sea)) stats.sea = "port";
  setSea(stats.sea);
  if (typeof Account !== "undefined") Account.refresh();
  if (typeof Onboard !== "undefined") Onboard.sync();
}

// 古い記録（サイズ段階がないころ）を新しい形に
function migrate() {
  fishData.forEach((f) => {
    const n = catches[f.id] || 0;
    if (n && !stats.bag[f.id]) {
      bagOf(f.id)[1] = [n, n * f.value]; // 「中」として持っていたことにする
    }
  });
  // 2台の端末のセーブを合わせると、匹数がマイナスになることがある → 0 にもどす
  Object.values(stats.bag).forEach((sizes) => sizes.forEach((b) => {
    if (!(b[0] > 0)) { b[0] = 0; b[1] = 0; }
    if (!(b[1] >= 0)) b[1] = 0;
  }));
  stats.aquaFish = stats.aquaFish
    .map((x) => (typeof x === "string" ? { id: x, s: 1 } : x))
    .filter((x) => x && fishData.some((f) => f.id === x.id));
  // 持っている数より多く水槽にいたら減らす
  const seen = {};
  stats.aquaFish = stats.aquaFish.filter((x) => {
    const key = x.id + ":" + x.s;
    seen[key] = (seen[key] || 0) + 1;
    return seen[key] <= bagOf(x.id)[x.s][0];
  });
  if (!stats.bestCatch) {
    let top = null;
    Object.keys(stats.best).forEach((id) => {
      const f = fishData.find((x) => x.id === id);
      if (f && (!top || f.value > top.value)) top = { id, size: stats.best[id], s: null, value: f.value };
    });
    stats.bestCatch = top;
  }
}

// ---------- ボタン ----------

function startFishing() {
  if (Game.playing || startFishing.waiting) return;
  if (typeof Ads === "undefined") return beginFishing();
  startFishing.waiting = true;
  Ads.beforeCast(() => { startFishing.waiting = false; beginFishing(); });
}

// 星の竿：この海で「レア以上」に足すポイント
const rodRare = () => (rodsOf(stats, stats.sea).includes("rare") ? RODS.rare.add : 0);

function beginFishing() {
  if (Game.playing || Catch.busy) return;
  renderResult(null);
  stats.fights++;
  document.body.classList.add("is-playing");
  if (typeof Onboard !== "undefined") Onboard.cast();
  Game.start({
    onLand(perfects, rareBonus, from) {
      document.body.classList.remove("is-playing");
      const luck = stats.luck || 0;
      stats.luck = 0;
      fish(perfects, rareBonus + luck + rodRare(), from);
    },
    onLose(perfects) {
      document.body.classList.remove("is-playing");
      fishJunk(perfects);
    },
    onEscape() {
      document.body.classList.remove("is-playing");
      showNotice(_t("海坊主に見つかって、魚が逃げてしまった……。何も釣れなかった。"));
      save();
    },
    onCancel() {
      document.body.classList.remove("is-playing");
      showNotice(_t("釣りをやめました。"));
    },
  });
}

document.getElementById("fishBtn").addEventListener("click", startFishing);

// 釣りの途中でやめる（何も釣れない）
document.getElementById("quitBtn").addEventListener("click", () => Game.cancel());


document.getElementById("result").addEventListener("click", (e) => {
  if (e.target.closest('[data-action="again"]')) return startFishing();
  // はじめての1匹：そのまま水槽に入れて、水族館へ
  const toAqua = e.target.closest("[data-to-aqua]");
  if (toAqua) {
    const [id, s] = toAqua.dataset.toAqua.split(":");
    if (inTank(id, +s) < bagOf(id)[+s][0] && stats.aquaFish.length < AQUA_MAX) stats.aquaFish.push({ id, s: +s });
    renderResult(null);
    save();
    Aquarium.open("fish");
    return;
  }
  // 釣った魚をその場で売る（水槽と同じ値段：そのサイズの平均の10%）
  const sell = e.target.closest("[data-sell-now]");
  if (sell) {
    const [id, s] = sell.dataset.sellNow.split(":");
    const price = sellFish(id, +s);
    if (!price) return;
    Sound.sfx("piece");
    sell.disabled = true;
    sell.textContent = _t("{p} で売った", { p: yen(price) });
    renderCollection(catches, openDetail); // ボタンに「売った」と出るので、お知らせは出さない
    save();
  }
});

// 下のドック：楕円の波。上のふちが ゆっくり波打つ（iOS 版と同じ）
(function dockWave() {
  const path = document.getElementById("dockPath");
  if (!path) return;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const shape = (t) => {
    let d = "M0,200";
    for (let i = 0; i <= 60; i++) {
      const x = i / 60, u = Math.abs(2 * x - 1);
      // 楕円：まん中が高く、両はしは なめらかに細くなって消える
      const h = 178 * Math.pow(Math.max(0, 1 - u * u), 1.2);
      const k = x * Math.PI * 2;
      const wave = 6 * Math.sin(k * 1.5 + t) + 2.5 * Math.sin(k * 3.2 - t * 1.3);
      d += ` L${(x * 1000).toFixed(1)},${Math.min(200, 200 - h + wave * (h / 178)).toFixed(1)}`;
    }
    return d + " L1000,200 Z";
  };
  if (still) { path.setAttribute("d", shape(0)); return; }
  const loop = (ms) => {
    if (!document.body.classList.contains("is-playing")) path.setAttribute("d", shape(ms / 1000 * 0.9));
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
})();

load();
showNotice(_t("「釣りをする」を押してはじめよう。遊び方は「チュートリアル」へ。"));
