// 水族館とショップ
// ・釣った魚を最大20匹まで水槽に入れる（サイズごと）。魚を売ると値打ちの 87〜92% がもらえる（釣ったときは10%だけ）
// ・ショップで飾りを買い、水槽の中に自由に置く（値段はどんどん高くなる）

const AQUA_MAX = 20;
// 水槽はぜんぶで5つまで。2つめから ×10 ずつ高くなる。魚はどの水槽にも入れられる
const TANK_PRICES = [0, 500000, 5000000, 50000000, 500000000];
const TANK_MAX = TANK_PRICES.length;

// 値段は 300 × 3^n（2けたに丸める）
const SHOP_ITEMS = [
  { id: "mizukusa", name: _t("水草") },
  { id: "kaigara",  name: _t("貝がら") },
  { id: "hitode",   name: _t("ヒトデ") },
  { id: "iwa",      name: _t("岩") },
  { id: "sango",    name: _t("サンゴ") },
  { id: "tsubo",    name: _t("つぼ") },
  { id: "takara",   name: _t("宝箱") },
  { id: "chinbotsu", name: _t("沈没船") },
  { id: "torii",    name: _t("海の鳥居") },
  { id: "sensui",   name: _t("潜水艦") },
  { id: "moai",     name: _t("モアイ像") },
  { id: "kutulu",   name: _t("クトゥルフの神殿") },
].map((item, n) => {
  const raw = 300 * Math.pow(3, n);
  const p = Math.pow(10, Math.floor(Math.log10(raw)) - 1);
  return Object.assign(item, { price: Math.round(raw / p) * p, w: [70, 54, 54, 110, 100, 80, 100, 220, 170, 200, 130, 220][n] });
});

// 同じ飾りを持っているほど高くなる（1つ持つごとに 1.5倍）
function itemPrice(d) {
  const have = stats.aquaItems.filter((it) => it.id === d.id).length;
  const raw = d.price * Math.pow(1.5, have);
  const p = Math.pow(10, Math.max(0, Math.floor(Math.log10(raw)) - 1));
  return Math.round(raw / p) * p;
}

// 魚ごとのくらし方
// zone: 泳ぐ高さ（0 = 水面の近く / 1 = 砂の上）　school: 同じ魚どうしで群れる
// hide: 飾りのかげに隠れる　bottom: ときどき砂の上で休む　pace: 泳ぐ速さ　puff: たたくとふくらむ
// die: えさなしで26時間たつごとに死んでしまう確率（2回目は2倍、3回目は3倍…）
// night: 夜に元気になる（昼はのんびり）　rise: 夜は上の方へ上がる　glow: 夜に光る
// それ以外の魚は、夜になると下の方でゆっくり休む
const HABITS = {
  maaji:          { zone: [0.25, 0.55], school: true, die: 0.12 },
  maiwashi:       { zone: [0.05, 0.35], school: true, pace: 1.2, die: 0.25 },
  kasago:         { zone: [0.75, 1],    hide: true, bottom: true, pace: 0.5, die: 0.05, night: true },
  mahaze:         { zone: [0.85, 1],    bottom: true, pace: 0.6, die: 0.06 },
  madai:          { zone: [0.4, 0.75], die: 0.1 },
  suzuki:         { zone: [0.25, 0.6], die: 0.08 },
  kawahagi:       { zone: [0.5, 0.85],  hide: true, pace: 0.7, die: 0.1 },
  mejina:         { zone: [0.35, 0.7],  hide: true, die: 0.08 },
  hirame:         { zone: [0.92, 1],    bottom: true, pace: 0.5, die: 0.06 },
  katsuo:         { zone: [0.1, 0.45],  school: true, pace: 1.4, die: 0.2 },
  manbou:         { zone: [0.05, 0.4],  pace: 0.5, die: 0.2 },
  ryugu:          { zone: [0.3, 0.6],   pace: 0.4, die: 0.25 },
  harisenbon:     { zone: [0.5, 0.85],  hide: true, pace: 0.6, puff: true, die: 0.06, night: true },
  shiira:         { zone: [0, 0.3],     pace: 1.3, die: 0.15 },
  kihada:         { zone: [0.1, 0.45],  school: true, pace: 1.4, die: 0.2 },
  rouninaji:      { zone: [0.3, 0.7],   pace: 1.1, die: 0.08 },
  bashoukajiki:   { zone: [0, 0.35],    pace: 1.5, die: 0.2 },
  manta:          { zone: [0.1, 0.45],  pace: 0.6, die: 0.15 },
  kakurekumanomi: { zone: [0.55, 0.9],  hide: true, school: true, pace: 0.8, die: 0.12 },
  minamihakofugu: { zone: [0.5, 0.85],  pace: 0.5, die: 0.1 },
  nanyouhagi:     { zone: [0.35, 0.7],  school: true, die: 0.12 },
  tsunodashi:     { zone: [0.4, 0.75], die: 0.15 },
  nishikiyakko:   { zone: [0.55, 0.9],  hide: true, die: 0.15, night: true },
  jinbeezame:     { zone: [0.1, 0.45],  pace: 0.45, die: 0.1 },
  hadakaiwashi:   { zone: [0.55, 0.85], school: true, pace: 1.1, die: 0.2, night: true, rise: true, glow: true },
  houraieso:      { zone: [0.7, 0.95],  pace: 0.6, die: 0.05, night: true, glow: true },
  demenigisu:     { zone: [0.65, 0.9],  pace: 0.4, die: 0.08, night: true },
  mitsukurizame:  { zone: [0.75, 1],    pace: 0.6, die: 0.05, night: true },
  chouchinankou:  { zone: [0.85, 1],    bottom: true, pace: 0.3, die: 0.03, night: true, glow: true },
  coelacanth:     { zone: [0.8, 1],     hide: true, pace: 0.4, die: 0.04, night: true },
  tatsu:          { zone: [0.3, 0.7],   hide: true, pace: 0.3, die: 0.1 },
  sakuradai:      { zone: [0.3, 0.65],  school: true, die: 0.1 },
  otohimekurage:  { zone: [0.05, 0.5],  pace: 0.3, die: 0.15, rise: true, glow: true },
  nishikigoi:     { zone: [0.35, 0.75], pace: 0.7, die: 0.03 },
  chochinfugu:    { zone: [0.4, 0.8],   puff: true, pace: 0.6, die: 0.08, night: true, glow: true },
  kappa:          { zone: [0.95, 1],    bottom: true, pace: 0.5, die: 0.04 },
  silkhatgani:    { zone: [0.97, 1],    bottom: true, pace: 0.4, die: 0.04 },
  onibieso:       { zone: [0.6, 0.9],   pace: 0.8, die: 0.08, night: true, glow: true },
  ougondai:       { zone: [0.3, 0.7],   pace: 0.8, die: 0.06 },
  ryuguankou:     { zone: [0.8, 1],     bottom: true, pace: 0.3, die: 0.04, night: true, glow: true },
  daiouika:       { zone: [0.4, 0.8],   pace: 0.7, die: 0.08, night: true },
  otohimegame:    { zone: [0.2, 0.7],   pace: 0.45, die: 0.02 },
  // おじいちゃん：砂の上を歩き、釣りをしたり、魚にえさをあげたり、手をふったりする
  ojiichan:       { zone: [0.97, 1],    bottom: true, pace: 0.35, die: 0, grandpa: true },
};
const HABIT_DEFAULT = { zone: [0.15, 0.75], die: 0.1 };
// 水族館のくらし：おなか・入館料・セット
const HOUR = 3600 * 1000;
const HUNGER_TIME = 24 * HOUR; // おなかいっぱいから、からっぽになるまで
const GATE_RATE = 0.06;        // 入館料：1時間に、展示している魚の値打ちの 6%
const GATE_MAX = 12 * HOUR;    // 入館料がたまるのは12時間分まで
const SET_BONUS = 0.25;        // セット（1つの海の魚を全種類）1つにつき +25%
// えさ1つぶで増えるおなか = PELLET_REF ÷ 水槽の魚の食べる量の合計
// 食べる量は体長の2乗（大きな魚ほど、ぐんと多く食べる）。30 cm の魚がちょうど 30
// 例：30 cm の魚が10匹なら 1つぶ +4%。マンボウ（約190 cm）はマアジ（約27 cm）の約18倍食べる
const PELLET_REF = 12;
const STARVE = 26 * HOUR;      // えさなしでこれだけたつごとに、魚が死んでしまうことがある

// 飾りの効果：水槽に置いてある飾りだけ。同じ飾りは3つまで効果が重なる
// cap: 入館料をためられる量　rate: 入館料のたまる速さ　live: えさなしでも死ににくい
// slow: おなかが減るのがゆっくり　pellet: えさ1つぶのおなか
const ITEM_BONUS = {
  mizukusa:  { cap: 0.01 },
  kaigara:   { rate: 0.02 },
  hitode:    { live: 0.02 },
  iwa:       { cap: 0.2 },
  sango:     { slow: 0.1 },
  tsubo:     { rate: 0.2 },
  takara:    { pellet: 0.3 },
  chinbotsu: { live: 0.3 },
  torii:     { rate: 0.5 },
  sensui:    { cap: 1 },
  moai:      { tank: 30 },
  kutulu:    { tank: 40 },
};
const BONUS_MAX_SAME = 3;
const BONUS_TEXT = {
  cap: (v) => _t("ためられる入館料 +{v}%", { v }),
  rate: (v) => _t("入館料の速さ +{v}%", { v }),
  live: (v) => _t("えさなしで生き残る +{v}%", { v }),
  slow: (v) => _t("おなかが減りにくい +{v}%", { v }),
  pellet: (v) => _t("えさ1つぶ +{v}%", { v }),
  tank: (v) => _t("水槽の魚 {v}匹まで", { v }),
};
function bonusText(b) {
  return Object.keys(BONUS_TEXT).filter((k) => b[k] && !(k === "tank" && b[k] <= AQUA_MAX))
    .map((k) => BONUS_TEXT[k](k === "tank" ? b[k] : Math.round(b[k] * 100))).join(_t("・"));
}

// 魚が隠れられる飾り
const COVERS = ["mizukusa", "iwa", "sango", "tsubo", "takara", "chinbotsu", "sensui", "moai", "kutulu"];

function itemSVG(id) {
  const art = {
    mizukusa: `<g class="sway"><path d="M50,120 C38,90 58,70 46,30 C70,64 56,92 62,120 Z" fill="#3DA684"/></g>
      <g class="sway"><path d="M66,120 C70,96 56,78 66,50 C84,80 76,100 80,120 Z" fill="#5FC79B"/></g>
      <g class="sway"><path d="M34,120 C30,104 22,92 28,70 C44,92 40,106 46,120 Z" fill="#2E8C6E"/></g>`,
    kaigara: `<path d="M20,110 C20,70 100,70 100,110 Z" fill="#FFD6C9" stroke="#E79C88" stroke-width="3"/>
      ${[30, 45, 60, 75, 90].map((x) => `<path d="M60,112 L${x},78" stroke="#E79C88" stroke-width="2.5"/>`).join("")}
      <rect x="48" y="106" width="24" height="10" rx="4" fill="#E79C88"/>`,
    hitode: `<path d="M60,48 l10,26 l28,2 l-22,18 l8,26 l-24,-15 l-24,15 l8,-26 l-22,-18 l28,-2 Z" fill="#FF8C42" stroke="#D8692A" stroke-width="3" stroke-linejoin="round"/>
      ${[[60, 64], [78, 80], [70, 100], [50, 100], [42, 80]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.5" fill="#FFD3A8"/>`).join("")}`,
    iwa: `<path d="M8,120 C10,90 30,66 56,64 C80,52 106,70 112,96 C116,108 114,116 112,120 Z" fill="#7D8C99"/>
      <path d="M30,84 C44,72 58,70 70,74 C58,80 46,86 36,98 Z" fill="#9FAEB9"/>
      <path d="M70,120 C76,100 92,90 108,96 C112,108 112,116 112,120 Z" fill="#65737F"/>`,
    sango: `<g class="sway"><path d="M60,118 V80 M60,92 L36,62 M36,62 L28,40 M36,62 L46,40 M60,82 L84,52 M84,52 L80,30 M84,52 L100,40" fill="none" stroke="#FF6F91" stroke-width="9" stroke-linecap="round"/></g>
      <ellipse cx="60" cy="116" rx="24" ry="6" fill="#E85A7E"/>`,
    tsubo: `<path d="M44,30 h32 v10 q22,14 22,42 q0,30 -18,36 h-40 q-18,-6 -18,-36 q0,-28 22,-42 Z" fill="#C8875A" stroke="#8E5A36" stroke-width="3"/>
      <path d="M30,74 h60 M32,90 h56" stroke="#8E5A36" stroke-width="3"/><ellipse cx="60" cy="30" rx="18" ry="5" fill="#5A3A22"/>`,
    takara: `<rect x="16" y="64" width="88" height="52" rx="4" fill="#A0622D" stroke="#6E3F18" stroke-width="3"/>
      <path d="M16,64 C16,36 104,36 104,64 Z" fill="#B8733A" stroke="#6E3F18" stroke-width="3"/>
      <path d="M16,64 h88 M36,46 V116 M84,46 V116" stroke="#E8B84A" stroke-width="5"/>
      <rect x="52" y="60" width="16" height="18" rx="3" fill="#E8B84A"/>
      <circle cx="30" cy="62" r="5" fill="#FFE27A"/><circle cx="92" cy="60" r="4" fill="#FFE27A"/><circle cx="60" cy="52" r="5" fill="#FFE27A"/>`,
    chinbotsu: `<g transform="rotate(-8 60 90)">
      <path d="M6,82 h108 l-16,32 h-80 Z" fill="#6B4A32" stroke="#4A3120" stroke-width="2"/>
      <path d="M6,82 h108" stroke="#8A6446" stroke-width="5"/>
      ${[24, 44, 64, 84].map((x) => `<circle cx="${x}" cy="96" r="4" fill="#2A3A4F"/>`).join("")}
      <path d="M50,82 V30 M50,40 h26 M76,40 l-6,30" stroke="#4A3120" stroke-width="3" fill="none"/>
      <path d="M52,42 q20,12 16,30 L52,70 Z" fill="#E9E1CF" opacity=".8"/>
      <path d="M90,82 V54 l-8,-6" stroke="#4A3120" stroke-width="3" fill="none"/></g>
      <path d="M0,118 q30,-8 60,-2 t60,0 V120 H0 Z" fill="#D9B877"/>`,
    torii: `<path d="M14,30 q46,-14 92,0 l-4,10 q-42,-10 -84,0 Z" fill="#E2443E"/>
      <rect x="20" y="44" width="80" height="8" fill="#E2443E"/><rect x="54" y="38" width="12" height="14" fill="#E2443E"/>
      <rect x="28" y="40" width="10" height="80" fill="#E2443E"/><rect x="82" y="40" width="10" height="80" fill="#E2443E"/>
      <path d="M14,28 q46,-14 92,0" stroke="#3E4A50" stroke-width="4" fill="none"/>
      <rect x="26" y="112" width="14" height="8" fill="#3E4A50"/><rect x="80" y="112" width="14" height="8" fill="#3E4A50"/>`,
    sensui: `<ellipse cx="60" cy="78" rx="52" ry="22" fill="#F2C230" stroke="#B38A12" stroke-width="3"/>
      <rect x="44" y="40" width="28" height="22" rx="6" fill="#F2C230" stroke="#B38A12" stroke-width="3"/>
      <path d="M58,40 V26 h10" stroke="#3E4A50" stroke-width="3" fill="none"/>
      ${[38, 60, 82].map((x) => `<circle cx="${x}" cy="78" r="7" fill="#9FD4F5" stroke="#B38A12" stroke-width="2.5"/>`).join("")}
      <path d="M112,78 l10,-10 v20 Z" fill="#3E4A50"/><path d="M60,100 v8 h-14" stroke="#B38A12" stroke-width="3" fill="none"/>`,
    moai: `<rect x="42" y="2" width="38" height="11" rx="5" fill="#B5654A"/>
      <path d="M38,118 L36,58 C34,28 44,12 61,12 C78,12 86,28 84,48 L86,118 Z" fill="#8E9A9C" stroke="#5E6A6C" stroke-width="3"/>
      <path d="M42,44 H82" stroke="#5E6A6C" stroke-width="6" stroke-linecap="round"/>
      <rect x="46" y="48" width="12" height="7" rx="3" fill="#4C5759"/><rect x="68" y="48" width="12" height="7" rx="3" fill="#4C5759"/>
      <path d="M62,48 L72,78 H58 Z" fill="#7B8789"/>
      <path d="M52,90 H78" stroke="#5E6A6C" stroke-width="4" stroke-linecap="round"/>
      <path d="M48,100 q14,8 32,0" stroke="#5E6A6C" stroke-width="3" fill="none"/>
      <ellipse cx="44" cy="112" rx="9" ry="5" fill="#5FA37E"/><ellipse cx="80" cy="30" rx="6" ry="3" fill="#5FA37E"/>`,
    kutulu: `<g class="sway"><path d="M18,54 C2,34 18,12 32,22 C24,22 18,32 28,46 Z" fill="#6B4E8C"/></g>
      <g class="sway"><path d="M102,54 C118,34 102,12 88,22 C96,22 102,32 92,46 Z" fill="#6B4E8C"/></g>
      <path d="M12,52 L60,20 L108,52 Z" fill="#4A6B5E" stroke="#2F463E" stroke-width="3"/>
      <ellipse cx="60" cy="40" rx="9" ry="6" fill="#B8F25A"/><rect x="58.5" y="35" width="3" height="10" rx="1.5" fill="#1E2E2A"/>
      <rect x="16" y="52" width="88" height="6" fill="#3E5A52"/>
      ${[22, 86].map((x) => `<rect x="${x}" y="58" width="12" height="40" fill="#5C7D6F" stroke="#2F463E" stroke-width="2"/>`).join("")}
      <rect x="40" y="58" width="40" height="40" fill="#1E2E2A"/>
      <circle cx="53" cy="74" r="3" fill="#B8F25A"/><circle cx="67" cy="74" r="3" fill="#B8F25A"/>
      <path d="M46,98 C46,86 52,86 52,92 M60,98 C60,84 66,84 66,92 M74,98 C74,86 68,88 70,92" stroke="#6B4E8C" stroke-width="4" fill="none" stroke-linecap="round"/>
      <rect x="18" y="98" width="84" height="9" fill="#3E5A52"/><rect x="10" y="107" width="100" height="11" fill="#2F463E"/>`,
  }[id];
  return `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${art}</svg>`;
}

const Aquarium = (() => {
  const $ = (id) => document.getElementById(id);
  const root = $("aqua");
  const tank = $("tank");
  const fishLayer = $("tankFish");
  const itemLayer = $("tankItems");
  const panel = $("aquaPanel");
  const tools = $("itemTools");

  let tab = "fish";
  let swimmers = [];
  let raf = 0;
  let selected = null;
  let uid = Date.now();
  let openId = null; // サブメニューを開いている魚

  // ---------- 水槽がいくつか ----------
  // 1つめの水槽のおなかなどは stats にそのまま（前の記録と同じ）、2つめからは stats.tanks[i-1]
  let cur = 0; // いま見ている水槽
  const tOf = (x) => x.t || 0;
  function tankCount() {
    if (!Array.isArray(stats.tanks)) stats.tanks = [];
    return 1 + stats.tanks.length;
  }
  const tankIds = () => Array.from({ length: tankCount() }, (_, i) => i);
  function T(t = cur) { tankCount(); return t === 0 ? stats : stats.tanks[t - 1]; }
  function fishOf(t = cur) { return stats.aquaFish.filter((a) => tOf(a) === t); }
  function itemsOf(t = cur) { return stats.aquaItems.filter((it) => tOf(it) === t); }
  function gravesOf(t = cur) { return stats.graves.filter((g) => tOf(g) === t); }
  function decoOf(t = cur) { return (stats.tankDeco || [])[t] || "port"; }
  // 水槽の名前：札をタップして変えられる（空なら「水槽1」など）
  function nameOf(t = cur) { const n = (stats.tankNames || [])[t]; return n && n.trim() ? n.trim() : _t("水槽{n}", { n: t + 1 }); }
  const escH = (v) => String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const nameW = (v) => `${Math.max(2.4, [...v].reduce((w, c) => w + (c.charCodeAt(0) > 255 ? 1.08 : 0.62), 0) + 0.4)}em`;
  const inCur = (id, s) => fishOf().filter((a) => a.id === id && (s == null || a.s === s)).length;
  // 記録には、1つめの水槽なら t を書かない（前の記録と同じ形のまま）
  const withT = (o) => { if (cur) o.t = cur; else delete o.t; return o; };

  // ---------- 開く・閉じる ----------

  function open(which = "fish") {
    if (Game.playing) return;
    tab = which;
    root.hidden = false;
    document.body.classList.add("aqua-open");
    if (cur >= tankCount()) cur = 0;
    showHall(false);
    renderTank();
    renderPanel();
    signsStart();
    cancelAnimationFrame(raf);
    let last = performance.now(), lifeT = 0;
    welcome();
    updateLife();
    setLight(true);
    const loop = (now) => {
      // 最初のフレームは now が last より少し前のことがあるので、マイナスにしない
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
      if (!inHall) swim(dt); // 廊下にいるあいだは、大きい水槽は止めておく
      else walk(dt);
      lifeT += Math.max(0, now - last);
      // 入館料・おなか・時刻は1秒ごと
      if (lifeT > 1000) { lifeT = 0; starve(); updateLife(); target = lightTarget(); if (inHall) hallTick(); }
      fadeLight(dt); // 昼と夜はゆっくり変わる
      last = now;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
  }

  function close() {
    root.hidden = true;
    document.body.classList.remove("aqua-open");
    cancelAnimationFrame(raf);
    stopQueue();
    signsStop();
    select(null);
    food.forEach((p) => p.el.remove());
    food = [];
  }

  // ---------- 水槽の床：奥の岩・まん中の砂だな・手前の砂。水槽と廊下の窓で同じ絵（％の位置が同じ）----------
  const FLOOR_MIN = 64;   // 飾りはこれより上に置けない（砂だなの上の線）
  const FLOOR = {
    port:     { back: "#9DB4C2", front: "#7893A6", terr: "#DCC796", sand: "#E8D3A2", sand2: "#D4B475" },
    kuroshio: { back: "#56789B", front: "#3B5B80", terr: "#CBC4A8", sand: "#E0DAC2", sand2: "#BFB698" },
    sango:    { back: "#E9B3A8", front: "#D9928A", terr: "#F1E3CC", sand: "#FAF1E2", sand2: "#E9D6B8" },
    shinkai:  { back: "#22324D", front: "#16233A", terr: "#2B3C5A", sand: "#374A6A", sand2: "#25344F" },
    ryugu:    { back: "#4E9A86", front: "#357A68", terr: "#D9CFA2", sand: "#E8DEB2", sand2: "#CDBE87" },
  };
  // x は 0〜1000 で書いて、横長（1600）に広げる
  const wide = (d) => d.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g, (m, x, y) => `${Math.round(x * 1.6)},${y}`);
  const FLOOR_PATHS = {
    back: wide("M0,540 Q40,400 120,470 Q180,340 260,450 Q320,400 380,480 Q450,330 540,440 Q620,360 690,460 Q760,390 830,470 Q900,350 1000,450 L1000,780 L0,780 Z"),
    front: wide("M0,610 Q70,540 150,585 Q220,530 300,590 Q370,560 430,615 L560,615 Q620,550 700,592 Q780,540 860,600 Q930,560 1000,592 L1000,800 L0,800 Z"),
    terr: wide("M0,662 C200,628 380,672 560,642 C740,615 880,655 1000,636 L1000,1000 L0,1000 Z"),
    sand: wide("M0,822 C180,790 340,842 520,806 C700,776 850,826 1000,796 L1000,1000 L0,1000 Z"),
    lines: wide("M60,900 q60,-14 120,-4 M300,915 q80,-16 160,-6 M620,885 q70,-14 140,-2 M820,900 q60,-10 120,0 M180,720 q50,-12 100,-4 M640,690 q60,-10 120,0"),
  };
  function floorExtras(deco) {
    if (deco === "sango") {   // 岩の上の小さなサンゴ
      return [[150, 585, "#FF8FA3"], [300, 590, "#FFB36B"], [700, 592, "#FF8FA3"], [860, 600, "#B98CF0"], [540, 470, "#FFB36B"]].map(([x, y, c]) =>
        `<g transform="translate(${x * 1.6} ${y})" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round"><path d="M0 0 V-34 M0 -18 L-16 -32 M0 -24 L14 -40"/></g>`).join("");
    }
    if (deco === "shinkai") {   // 岩に光る小さな点
      return [[120, 560], [260, 600], [410, 520], [640, 600], [780, 560], [930, 610], [520, 700], [880, 860]].map(([x, y]) =>
        `<circle cx="${x * 1.6}" cy="${y}" r="5" fill="#8FF0E0" opacity=".85"/>`).join("");
    }
    if (deco === "ryugu") {   // 奥の赤い塀（竜宮）
      return `<g transform="translate(${620 * 1.6} 0)"><rect x="0" y="560" width="300" height="100" fill="#C8453A" stroke="#1D3A5F" stroke-opacity=".45" stroke-width="3"/>
        <path d="M-18 562 L318 562 L298 528 L2 528 Z" fill="#2F4F6F"/><path d="M50 575 V660 M125 575 V660 M175 575 V660 M250 575 V660" stroke="#9E2F27" stroke-width="7"/></g>`;
    }
    if (deco === "kuroshio") {   // 奥にゆれる海藻のかげ
      return [[90, 520], [470, 470], [930, 500]].map(([x, y]) =>
        `<path d="M${x * 1.6} 640 q-20 -60 0 -110 q20 -50 0 ${y - 640 + 110}" fill="none" stroke="#2C4C6E" stroke-width="10" stroke-linecap="round" opacity=".7"/>`).join("");
    }
    return "";
  }
  function floorSVG(deco) {
    const c = FLOOR[deco] || FLOOR.port, P = FLOOR_PATHS;
    const edge = `stroke="#1D3A5F" stroke-opacity=".28" stroke-width="2" vector-effect="non-scaling-stroke"`;
    const id = "fl" + deco;
    return `<svg viewBox="0 0 1600 1000" preserveAspectRatio="none" aria-hidden="true">
      <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.sand}"/><stop offset="1" stop-color="${c.sand2}"/></linearGradient></defs>
      <path d="${P.back}" fill="${c.back}" ${edge}/>
      <path d="${P.front}" fill="${c.front}" ${edge}/>
      ${floorExtras(deco)}
      <path d="${P.terr}" fill="${c.terr}" ${edge}/>
      <path d="${P.sand}" fill="url(#${id})" ${edge}/>
      <path d="${P.lines}" fill="none" stroke="rgba(255,255,255,.3)" stroke-width="3" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
    </svg>`;
  }
  const tankFloor = document.getElementById("tankFloor");
  function setFloor() {
    if (tankFloor.dataset.deco === decoOf()) return;
    tankFloor.dataset.deco = decoOf();
    tankFloor.innerHTML = floorSVG(decoOf());
  }

  // ---------- 水槽 ----------

  function renderTank() {
    tank.dataset.deco = decoOf();
    setFloor();
    syncEmpty();
    syncBonus();
    // 飾り
    itemLayer.innerHTML = "";
    itemsOf().filter((it) => it.placed).forEach((it) => itemLayer.appendChild(itemEl(it)));
    gravesOf().forEach((g) => itemLayer.appendChild(graveEl(g)));
    // 魚：本当の大きさ（cm）で描く。奥にいる魚ほど小さく見える
    fishLayer.innerHTML = "";
    const W = tank.clientWidth, H = tank.clientHeight;
    swimmers = fishOf().map((a, i) => {
      const f = fishData.find((x) => x.id === a.id);
      const cm = specimenCm(f, a.s);
      const depth = ((i * 37) % 100) / 100;               // 0 = 奥 / 1 = 手前
      // 長さ → 画面の幅：そのままだと 5 cm と 12 m の差が大きすぎるので、平方根でちぢめる
      // 水槽より大きくならないよう、大きい魚はなめらかにちぢめる（大小の順番は変わらない）
      // 水槽がせまい（スマホ）ほど、みんな小さく
      const zoom = Math.max(0.5, Math.min(1, W / 880));
      const raw = 17 * zoom * Math.sqrt(cm), half = W * 0.35;
      const w = raw <= half ? raw : half + half * (1 - Math.exp(-(raw - half) / half));
      const el = document.createElement("div");
      el.className = "swimmer" + ((HABITS[a.id] || {}).glow ? " is-glow" : "");
      el.innerHTML = fishSVG(f);
      el.style.width = w + "px";
      el.dataset.label = [f.name, SIZES[a.s].name, cm + " cm"].join(_t("・"));
      fishLayer.appendChild(el);
      const h = HABITS[a.id] || HABIT_DEFAULT;
      const pace = h.pace || 1;
      const goalY = h.zone[0] + Math.random() * (h.zone[1] - h.zone[0]);
      const baseY = 0.1 + 0.6 * goalY;
      const dir = Math.random() < 0.5 ? -1 : 1;
      const agi = (0.55 + Math.random() * 0.9) * Math.sqrt(pace); // すばやさ：魚ごとにちがう
      return {
        id: a.id, h, goalY,
        nextGoal: 2 + Math.random() * 6,     // 泳ぐ高さを変えるまで
        nextTurn: 4 + Math.random() * 10,    // 気まぐれにUターンするまで
        nextHide: 3 + Math.random() * 12,    // 隠れに行くまで
        hide: null,                          // { uid, ox, t } 隠れている飾り
        resting: false, restT: 2 + Math.random() * 6,
        scare: null, scareT: 0,              // びっくりした場所と残り時間
        peek: null, peekT: 0,                // ふり向いて見る場所
        puffT: 0, puffK: 1,
        leader: null, slot: 0,               // 群れ：先頭の魚と自分の位置
        agi,
        feedD: 0.7 + Math.random() * 0.3,     // えさのとき出てくる深さ（みんな同じにしない）
        el, w, cm,
        x: (Math.random() * 0.8 + 0.1) * W,
        y: baseY * H,
        d: depth, baseD: depth, baseY,
        dir,                                // 普段の泳ぐ向き
        speed: (18 + Math.random() * 22) * agi * Math.sqrt(pace), // px/s（手前ほど速く見える）
        vx: 0, vy: 0,
        face: dir > 0 ? -1 : 1,
        t: Math.random() * 10,
        look: { x: 0, y: 0 },                // 目の向き（-1〜1）、両目で共通
        nextLook: Math.random() * 2,
        aim: null, nextAim: 0,               // えさを探すときの目標（少しずつずれる）
      };
    });
    // 群れ：同じ魚が何匹かいたら、最初の1匹が先頭、ほかはそのうしろにつく
    const heads = {};
    swimmers.forEach((s) => {
      if (!s.h.school) return;
      const L = heads[s.id];
      if (!L) { heads[s.id] = s; s.count = 0; return; }
      s.leader = L;
      s.slot = ++L.count;
      s.d = s.baseD = Math.max(0, Math.min(1, L.baseD + (s.slot % 2 ? -0.06 : 0.06)));
      s.x = L.x + (Math.random() - 0.5) * 60;
      s.y = L.y + (Math.random() - 0.5) * 40;
    });
  }

  // ---------- 隠れる ----------

  // 飾りの見た目の大きさ（placeEl と同じ計算）と、うしろに隠れる深さ
  function coverOf(it, W, H) {
    const def = SHOP_ITEMS.find((d) => d.id === it.id);
    const w = def.w * (0.5 + 0.7 * (it.y / 100));
    return {
      x: (it.x / 100) * W,
      y: (it.y / 100) * H - w * 0.35,
      w,
      d: Math.max(0, (it.y * 10 - 100) / 1000 - 0.05), // 飾りの z-index より奥
    };
  }

  // いちばん近くて、体が隠れるくらい大きい飾りへ向かう
  function startHide(s, time) {
    const W = tank.clientWidth, H = tank.clientHeight;
    let best = null, bd = Infinity;
    itemsOf().forEach((it) => {
      if (!it.placed || !COVERS.includes(it.id)) return;
      const c = coverOf(it, W, H);
      if (s.w * scaleOf(c.d) > c.w * 1.1) return; // 大きすぎて隠れられない
      const d = Math.hypot(c.x - s.x, c.y - s.y);
      if (d < bd) { bd = d; best = it; }
    });
    if (!best) return false;
    s.hide = { uid: best.uid, ox: (Math.random() - 0.5) * 0.4, t: time };
    s.resting = false;
    return true;
  }

  // ---------- 水槽をたたく ----------
  // 近い魚はびっくりして逃げる（隠れる魚は飾りのかげへ）。遠い魚はふり向くだけ

  function tap(x, y) {
    // 波紋：クリックした所を中心に、輪が1つ広がりながら消える
    const wave = document.createElement("i");
    wave.className = "tap-wave";
    wave.style.left = x + "px";
    wave.style.top = y + "px";
    foodLayer.appendChild(wave);
    setTimeout(() => wave.remove(), 1200);
    const W = tank.clientWidth;
    swimmers.forEach((s) => {
      if (s.h.grandpa) { grandpaAct(s, "wave"); return; }
      const d = Math.hypot(s.x - x, s.y - y) || 1;
      const k = 1 - d / (W * 0.45);
      s.peek = { x, y };
      s.peekT = 1 + Math.random();
      if (k <= 0) return;
      s.scare = { x, y };
      s.scareT = 0.5 + 1.3 * k;
      s.vx += ((s.x - x) / d) * 260 * k * s.agi;
      s.vy += ((s.y - y) / d) * 160 * k * s.agi;
      s.resting = false;
      if (s.h.puff) s.puffT = 3 + Math.random() * 2;
      if (s.h.hide && !s.leader && startHide(s, 6 + Math.random() * 6)) s.scareT = 0;
    });
  }

  // 水槽の中での大きさ（cm）：サイズ段階のまん中あたり
  function specimenCm(f, s) {
    const [min, max] = f.size;
    const k = SIZES[s];
    const t = (k.from + k.to) / 2;
    return Math.round(s === 4 ? max * t : min + (max - min) * t);
  }

  // ---------- 泳ぐ・えさを食べる ----------

  function swim(dt) {
    const W = tank.clientWidth, H = tank.clientHeight;
    moveFood(dt, W, H);
    const feeding = food.length > 0;
    hungry = fishOf().length > 0 && fullness() < 0.25;
    const floor = H * 0.72; // これより下（砂の中）には入らない
    swimmers.forEach((s) => {
      s.t += dt;
      const len = s.w * scaleOf(s.d);
      let dvx, dvy, k;
      if (s.h.grandpa) {
        ({ dvx, dvy, k } = grandpaLive(s, dt, len, W, H, floor));
      } else if (feeding) {
        // えさの近くへ。目標は少しずつずれるので、手さぐりで近づく
        s.nextAim -= dt;
        const mouth = mouthOf(s, len);
        if (!s.aim || s.nextAim <= 0 || !food.includes(s.aim.p) || s.aim.p.eaten) {
          const p = pickFood(s, mouth);
          const miss = Math.min(70, 16 + Math.hypot(p.x - mouth.x, p.y - mouth.y) * 0.3) / s.agi;
          s.aim = { p, ox: (Math.random() - 0.5) * 2 * miss, oy: (Math.random() - 0.5) * 2 * miss };
          s.nextAim = (0.35 + Math.random() * 0.6) / s.agi;
        }
        const tx = s.aim.p.x + s.aim.ox, ty = s.aim.p.y + s.aim.oy;
        const dx = tx - mouth.x, dy = ty - mouth.y;
        const dist = Math.hypot(dx, dy) || 1;
        const v = Math.min(120, 35 + dist * 0.8) * s.agi;
        dvx = (dx / dist) * v;
        dvy = (dy / dist) * v;
        k = 2.2 * s.agi; // ゆっくり向きを変える（すばやい魚ほど早く）
        s.d += (s.feedD - s.d) * Math.min(1, dt * 1.5); // 手前へ出てくる
        // 口がえさにさわったら食べる
        food.forEach((p) => {
          if (!p.eaten && Math.hypot(p.x - mouth.x, p.y - mouth.y) < Math.max(10, len * 0.12)) eat(p);
        });
      } else {
        ({ dvx, dvy, k } = live(s, dt, len, W, H, floor));
      }
      if (feeding && !s.h.grandpa) { s.hide = null; s.resting = false; }
      // ほかの魚と重ならないよう、近くて同じくらいの深さなら離れる
      swimmers.forEach((o) => {
        if (o === s || Math.abs(o.d - s.d) > 0.3) return;
        const ol = o.w * scaleOf(o.d);
        const ex = o.x - s.x, ey = (o.y - s.y) * 1.6; // 魚は横長なので、たての重なりを強く見る
        const d = Math.hypot(ex, ey) || 1;
        const want = (len + ol) * 0.42;
        if (d < want) {
          const push = (want - d) * 4;
          dvx -= (ex / d) * push;
          dvy -= (ey / d) * push;
        }
      });
      s.vx += (dvx - s.vx) * Math.min(1, dt * k);
      s.vy += (dvy - s.vy) * Math.min(1, dt * k);
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.x = Math.max(-len * 0.3, Math.min(W + len * 0.3, s.x));
      // 隠れているときだけ、手前の砂の上の飾りのうしろまで下りられる
      const low = s.hide ? H * 0.97 : floor;
      s.y = Math.max(H * 0.04 + len * 0.15, Math.min(low - len * 0.15, s.y));
      if (Math.abs(s.vx) > 6) s.face = s.vx > 0 ? -1 : 1; // 絵は左向き。右へ泳ぐときは反転
      if (!feeding && !s.h.grandpa) s.dir = s.face === -1 ? 1 : -1;

      // ハリセンボンはふくらむ
      s.puffT = Math.max(0, s.puffT - dt);
      s.puffK += ((s.puffT > 0 ? 1.45 : 1) - s.puffK) * Math.min(1, dt * (s.puffT > 0 ? 10 : 1.5));
      const nsc = scaleOf(s.d);
      s.el.style.transform = `translate(${s.x - s.w / 2}px, ${s.y - s.w * 0.25}px) scale(${s.face * nsc * s.puffK}, ${nsc * s.puffK})`;
      s.el.style.zIndex = Math.round(100 + s.d * 1000);
      s.el.style.opacity = (0.7 + 0.3 * s.d).toFixed(2);
      s.peekT = Math.max(0, s.peekT - dt);
      const target = feeding && s.aim ? s.aim.p : s.peekT > 0 ? s.peek : null;
      lookAt(s, s.x, s.y, s.face, dt, target);
    });
  }

  // 普段のくらし：びっくり → 隠れる → 群れについていく → ひとりで泳ぐ・休む
  function live(s, dt, len, W, H, floor) {
    const top = H * 0.08, bot = floor - len * 0.15;
    const zoneY = (f) => top + (bot - top) * f;
    const clamp = (v, m) => Math.max(-m, Math.min(m, v));
    let dvx, dvy, k, tdd = s.baseD, dk = 0.6;
    s.scareT = Math.max(0, s.scareT - dt);

    // 隠れている飾りが片づけられたら、やめる
    const it = s.hide && stats.aquaItems.find((x) => x.uid === s.hide.uid && x.placed);
    if (s.hide && !it) s.hide = null;

    if (s.scareT > 0 && s.scare) {
      // たたいた場所から、奥へ逃げる
      const ex = s.x - s.scare.x, ey = s.y - s.scare.y, d = Math.hypot(ex, ey) || 1;
      const v = s.speed * 3.5 + 60;
      dvx = (ex / d) * v;
      dvy = (ey / d) * v * 0.5;
      k = 4;
      tdd = Math.max(0, s.baseD - 0.35);
      dk = 2;
    } else if (s.hide) {
      // 飾りのうしろへ行って、じっとする
      s.hide.t -= dt;
      const c = coverOf(it, W, H);
      const dx = c.x + c.w * s.hide.ox - s.x, dy = c.y - s.y;
      dvx = clamp(dx * 1.4, s.speed * 2.2 + 30);
      dvy = clamp(dy * 1.4, s.speed * 1.6 + 20) + Math.sin(s.t * 2) * 3;
      k = 2.5;
      tdd = Math.min(s.baseD, c.d);
      dk = Math.hypot(dx, dy) < c.w ? 2 : 0.8; // 近づいてから奥へ回りこむ
      if (s.hide.t <= 0) {
        s.hide = null;
        s.nextHide = 8 + Math.random() * 16;
      }
    } else if (s.leader) {
      // 群れ：先頭のななめうしろに並ぶ
      const L = s.leader, ll = L.w * scaleOf(L.d);
      const side = s.slot % 2 ? -1 : 1, row = Math.ceil(s.slot / 2);
      const tx = L.x + L.face * ll * (0.45 + 0.4 * row) + Math.sin(s.t * 1.7 + s.slot) * 6;
      const ty = L.y + side * ll * (0.22 + 0.12 * row) + Math.cos(s.t * 1.3 + s.slot) * 4;
      dvx = L.vx + clamp((tx - s.x) * 1.6, 160);
      dvy = L.vy + clamp((ty - s.y) * 1.6, 120);
      k = 3 * s.agi;
      tdd = Math.max(0, Math.min(1, L.d + side * 0.06));
      dk = 1.5;
    } else {
      // ひとりで：ときどき高さを変え、気まぐれにUターン。底の魚は砂の上で休む
      const h = s.h, margin = len / 2;
      const dark = night > 0.6;
      const sleepy = dark && !h.night; // 夜：昼の魚は下の方で休む
      if ((s.nextGoal -= dt) <= 0) {
        // おなかがすいていると、えさを待って水面の近くに上がってくる
        s.goalY = hungry && Math.random() < 0.6 ? Math.random() * 0.12
          : dark && h.rise ? 0.05 + Math.random() * 0.35
          : sleepy ? Math.min(1, h.zone[1] + 0.15) - Math.random() * 0.15
          : h.zone[0] + Math.random() * (h.zone[1] - h.zone[0]);
        s.nextGoal = 3 + Math.random() * 6;
      }
      if ((s.nextTurn -= dt) <= 0) {
        if (s.x > margin * 2 && s.x < W - margin * 2 && Math.random() < 0.6) s.dir *= -1;
        s.nextTurn = 5 + Math.random() * 10;
      }
      if (h.hide && (s.nextHide -= dt) <= 0 && !startHide(s, 4 + Math.random() * 6)) s.nextHide = 6;
      if (h.bottom && (s.restT -= dt) <= 0) {
        s.resting = !s.resting;
        s.restT = s.resting ? 3 + Math.random() * 6 : 4 + Math.random() * 8;
      }
      if (s.x < margin) s.dir = 1;
      if (s.x > W - margin) s.dir = -1;
      const y = s.resting ? bot : zoneY(s.goalY) + Math.sin(s.t * 1.3) * H * 0.015;
      const awake = h.night ? (dark ? 1.25 : 0.7) : sleepy ? 0.3 : 1;
      dvx = s.dir * s.speed * (0.6 + 0.6 * s.d) * (s.resting ? 0.05 : hungry ? 0.7 : 1) * awake;
      dvy = (y - s.y) * (s.resting ? 1.5 : 0.8);
      k = s.resting ? 2.5 : 1.5;
    }
    s.d += (tdd - s.d) * Math.min(1, dt * dk);
    return { dvx, dvy, k };
  }

  // ---------- おじいちゃん ----------
  // 歩く → 立ち止まって釣りをする → ときどき魚にえさをあげる（お金はかからない）
  function grandpaAct(s, act) {
    s.act = act;
    s.actT = act === "wave" ? 2.2 : act === "fish" ? 6 + Math.random() * 6 : act === "feed" ? 2.4 : 5 + Math.random() * 7;
    s.el.classList.toggle("is-fishing", act === "fish");
    s.el.classList.toggle("is-feeding", act === "feed");
    s.el.classList.toggle("is-waving", act === "wave");
    if (act === "feed") setTimeout(() => grandpaToss(s), 900);
    if (act === "wave" || act === "fish") s.face = s.x > tank.clientWidth / 2 ? 1 : -1;
  }
  function grandpaToss(s) {
    if (root.hidden) return;
    const H = tank.clientHeight;
    for (let i = 0; i < 5; i++) {
      const el = document.createElement("i");
      el.className = "pellet";
      foodLayer.appendChild(el);
      food.push({
        el, x: s.x + (Math.random() - 0.5) * 30, y: s.y - s.w * 0.3,
        vx: (Math.random() - 0.5) * 80, vy: -60 - Math.random() * 40,
        rest: H * (0.6 + Math.random() * 0.1), life: 30, eaten: false, sway: Math.random() * 6,
      });
    }
  }
  function grandpaLive(s, dt, len, W, H, floor) {
    if (!s.act) grandpaAct(s, "walk");
    s.actT -= dt;
    if (s.actT <= 0) {
      const r = Math.random();
      const hungryTank = fishOf().length > 1 && fullness() < 0.85;
      grandpaAct(s, s.act !== "walk" ? "walk" : hungryTank && r < 0.35 ? "feed" : r < 0.75 ? "fish" : "walk");
    }
    const margin = len / 2;
    if (s.x < margin) s.dir = 1;
    if (s.x > W - margin) s.dir = -1;
    const y = floor - len * 0.15 + Math.sin(s.t * 6) * (s.act === "walk" ? 1.5 : 0);
    const dvx = s.act === "walk" ? s.dir * s.speed * 0.6 : 0;
    return { dvx, dvy: (y - s.y) * 2, k: 3 };
  }

  // えさ選び：近いつぶ。ほかの魚がねらっているつぶは少し避ける
  function pickFood(s, m) {
    let best = food[0], bd = Infinity;
    food.forEach((p) => {
      if (p.eaten) return;
      const crowd = swimmers.filter((o) => o !== s && o.aim && o.aim.p === p).length;
      const d = Math.hypot(p.x - m.x, p.y - m.y) * (1 + crowd * 0.8);
      if (d < bd) { bd = d; best = p; }
    });
    return best;
  }

  // 奥（d=0）は小さく、手前（d=1）は大きく
  function scaleOf(d) {
    return 0.55 + 0.45 * d;
  }
  function mouthOf(s, len) {
    return { x: s.x - s.face * len * 0.45, y: s.y + len * 0.02 };
  }
  // 目：えさ、マウス、またはときどき別の場所を見る
  let mouse = null;
  tank.addEventListener("pointermove", (e) => {
    const b = tank.getBoundingClientRect();
    mouse = { x: e.clientX - b.left - tank.clientLeft, y: e.clientY - b.top - tank.clientTop };
  });
  tank.addEventListener("pointerleave", () => { mouse = null; });

  function lookAt(s, fx, fy, flip, dt, target) {
    let tx, ty;
    const p = target || (mouse && Math.hypot(mouse.x - fx, mouse.y - fy) < 320 ? mouse : null);
    if (p) {
      const d = Math.hypot(p.x - fx, p.y - fy) || 1;
      tx = (p.x - fx) / d;
      ty = (p.y - fy) / d;
      s.random = null;
    } else {
      s.nextLook -= dt;
      if (!s.random || s.nextLook <= 0) {
        const a = Math.random() * Math.PI * 2, r = Math.random();
        s.random = { x: Math.cos(a) * r, y: Math.sin(a) * r * 0.7 };
        s.nextLook = 1 + Math.random() * 3;
      }
      tx = s.random.x;
      ty = s.random.y;
    }
    // なめらかに動かす
    const k = Math.min(1, dt * 8);
    s.look.x += (tx - s.look.x) * k;
    s.look.y += (ty - s.look.y) * k;
    // 体が反転しているときは、絵の中の向きも反転
    s.el.style.setProperty("--lx", (s.look.x * flip).toFixed(3));
    s.el.style.setProperty("--ly", s.look.y.toFixed(3));
  }

  // ---------- えさ ----------
  // えさの缶をドラッグして水槽に落とすと、つぶが広がりながら沈む

  const foodLayer = $("tankFood");
  const feedBtn = $("feedBtn");
  let food = [];

  const FOOD_PRICE = 500;

  function sprinkle(x, y) {
    if (money() < FOOD_PRICE) {
      showNotice(_t("えさを買うお金がありません（{p}）。", { p: yen(FOOD_PRICE) }));
      return;
    }
    stats.spent += FOOD_PRICE;
    Sound.sfx("nourriture");
    save();
    slot();
    renderCollection(catches, openDetail);
    const W = tank.clientWidth, H = tank.clientHeight;
    for (let i = 0; i < 14; i++) {
      const el = document.createElement("i");
      el.className = "pellet";
      foodLayer.appendChild(el);
      const a = Math.random() * Math.PI * 2, sp = 30 + Math.random() * 90;
      food.push({
        el, x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp * 0.6 - 20,
        rest: H * (0.6 + Math.random() * 0.1), // 砂の上で止まる高さ（魚が届くところ）
        life: 30,
        eaten: false,
        sway: Math.random() * 6,
      });
    }
    food.forEach((p) => { p.x = Math.max(6, Math.min(W - 6, p.x)); });
  }

  function moveFood(dt, W, H) {
    food.forEach((p) => {
      p.sway += dt;
      p.vx *= Math.pow(0.25, dt);                 // 水の抵抗
      p.vy += (16 - p.vy) * Math.min(1, dt * 1.5); // ゆっくり沈む
      p.x += (p.vx + Math.sin(p.sway * 2) * 6) * dt;
      p.y = Math.min(p.rest, p.y + p.vy * dt);
      p.x = Math.max(4, Math.min(W - 4, p.x));
      p.life -= dt;
      p.el.style.transform = `translate(${p.x}px, ${p.y}px)`;
      if (p.life < 3) p.el.style.opacity = Math.max(0, p.life / 3);
    });
    const gone = food.filter((p) => p.eaten || p.life <= 0);
    if (gone.length) {
      gone.forEach((p) => p.el.remove());
      food = food.filter((p) => !gone.includes(p));
    }
  }

  function eat(p) {
    p.eaten = true;
    feedFull(pelletFull());
    save();
    updateLife();
    const pop = document.createElement("i");
    pop.className = "pellet-pop";
    pop.style.transform = `translate(${p.x}px, ${p.y}px)`;
    foodLayer.appendChild(pop);
    setTimeout(() => pop.remove(), 500);
  }

  // 缶をドラッグ（クリックだけなら、まん中あたりにまく）
  let feedDrag = null;
  feedBtn.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    e.stopPropagation();
    feedBtn.setPointerCapture(e.pointerId);
    feedDrag = { sx: e.clientX, sy: e.clientY, moved: false };
    feedBtn.classList.add("is-drag");
  });
  feedBtn.addEventListener("pointermove", (e) => {
    if (!feedDrag) return;
    const dx = e.clientX - feedDrag.sx, dy = e.clientY - feedDrag.sy;
    if (Math.abs(dx) + Math.abs(dy) > 6) feedDrag.moved = true;
    feedBtn.style.transform = `translate(${dx}px, ${dy}px) rotate(${Math.max(-60, Math.min(0, -dx / 3))}deg)`;
  });
  const dropFeed = (e) => {
    if (!feedDrag) return;
    const b = tank.getBoundingClientRect();
    const inside = e.clientX > b.left && e.clientX < b.right && e.clientY > b.top && e.clientY < b.bottom;
    if (feedDrag.moved && inside) sprinkle(e.clientX - b.left - tank.clientLeft, e.clientY - b.top - tank.clientTop);
    else if (!feedDrag.moved) sprinkle(b.width * (0.35 + Math.random() * 0.3), b.height * 0.2);
    feedDrag = null;
    feedBtn.classList.remove("is-drag");
    feedBtn.style.transform = "";
  };
  feedBtn.addEventListener("pointerup", dropFeed);
  feedBtn.addEventListener("pointercancel", dropFeed);

  // 飾り：下のまん中が (x%, y%)。下にあるほど手前なので大きく
  function itemEl(it) {
    const def = SHOP_ITEMS.find((d) => d.id === it.id);
    const el = document.createElement("button");
    el.type = "button";
    el.className = "deco" + (selected === it.uid ? " is-selected" : "");
    el.dataset.uid = it.uid;
    el.setAttribute("aria-label", def.name + _t("（ドラッグで移動）"));
    el.innerHTML = itemSVG(it.id);
    placeEl(el, it, def);
    return el;
  }

  function placeEl(el, it, def) {
    if (it.y < FLOOR_MIN) it.y = FLOOR_MIN;   // 前の版で水の中に置いた飾りは、砂だなの上へ
    const scale = 0.5 + 0.7 * (it.y / 100);
    el.style.left = it.x + "%";
    el.style.top = it.y + "%";
    el.style.width = def.w * scale + "px";
    el.style.zIndex = Math.round(it.y * 10);
    el.style.setProperty("--flip", it.flip ? -1 : 1);
  }

  // ドラッグで自由に置く
  let drag = null;
  itemLayer.addEventListener("pointerdown", (e) => {
    const el = e.target.closest(".deco");
    if (!el) return;
    e.preventDefault();
    const it = stats.aquaItems.find((x) => x.uid === +el.dataset.uid);
    drag = { el, it, sx: e.clientX, sy: e.clientY, x: it.x, y: it.y, moved: false };
    el.setPointerCapture(e.pointerId);
    select(it.uid);
  });
  itemLayer.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const b = tank.getBoundingClientRect();
    const dx = ((e.clientX - drag.sx) / b.width) * 100;
    const dy = ((e.clientY - drag.sy) / b.height) * 100;
    if (Math.abs(dx) + Math.abs(dy) > 0.5) drag.moved = true;
    drag.it.x = Math.max(2, Math.min(98, drag.x + dx));
    drag.it.y = Math.max(FLOOR_MIN, Math.min(99, drag.y + dy));
    placeEl(drag.el, drag.it, SHOP_ITEMS.find((d) => d.id === drag.it.id));
    showTools();
  });
  itemLayer.addEventListener("pointerup", () => {
    if (!drag) return;
    if (drag.moved) save();
    drag = null;
  });

  function select(u) {
    selected = u;
    itemLayer.querySelectorAll(".deco").forEach((el) => el.classList.toggle("is-selected", +el.dataset.uid === u));
    showTools();
  }

  function showTools() {
    const el = selected != null && itemLayer.querySelector(`[data-uid="${selected}"]`);
    if (!el) { tools.hidden = true; return; }
    const b = el.getBoundingClientRect(), t = tank.getBoundingClientRect();
    tools.hidden = false;
    tools.style.left = b.left - t.left + b.width / 2 + "px";
    tools.style.top = Math.max(8, b.top - t.top - 44) + "px";
  }

  tools.addEventListener("click", (e) => {
    const it = stats.aquaItems.find((x) => x.uid === selected);
    if (!it) return;
    const act = e.target.closest("[data-act]")?.dataset.act;
    if (act === "flip") it.flip = !it.flip;
    if (act === "store") {
      it.placed = false;
      const max = calcBonus(cur).tank;
      if (fishOf().length > max) {
        it.placed = true;
        return showNotice(_t("しまうと水槽は {max} 匹までになります。先に魚を {n} 匹出してね。", { max, n: fishOf().length - max }));
      }
      selected = null;
    }
    save();
    renderTank();
    renderPanel();
    select(selected);
  });

  tank.addEventListener("pointerdown", (e) => {
    if (e.target.closest(".deco, .item-tools, .feed, .grave, .daynight")) return;
    select(null);
    const b = tank.getBoundingClientRect();
    tap(e.clientX - b.left - tank.clientLeft, e.clientY - b.top - tank.clientTop);
  });

  // ---------- 昼と夜 ----------
  // ふつうは本当の時刻で：7〜17時は昼、17〜19時は夕方、19〜5時は夜、5〜7時は朝
  // ボタンで「自動 → 昼 → 夜」を切りかえられる（このブラウザに覚える）

  const LIGHT_KEY = "js15-fishing-light";
  const LIGHT_MODES = { auto: _t("自動"), day: _t("昼"), night: _t("夜") };
  let lightMode = LIGHT_MODES[localStorage.getItem(LIGHT_KEY)] ? localStorage.getItem(LIGHT_KEY) : "auto";
  let night = 0, dusk = 0, target = { night: 0, dusk: 0 };

  function clockLight(d = new Date()) {
    const h = d.getHours() + d.getMinutes() / 60;
    const n = h < 5 || h >= 19 ? 1 : h < 7 ? 1 - (h - 5) / 2 : h < 17 ? 0 : (h - 17) / 2;
    const k = Math.max(0, 1 - Math.abs(h - 18) / 1.3, 0.8 * (1 - Math.abs(h - 6) / 1.3)); // 夕焼け・朝焼け
    return { night: n, dusk: k };
  }
  function lightTarget() {
    if (lightMode === "day") return { night: 0, dusk: 0 };
    if (lightMode === "night") return { night: 1, dusk: 0 };
    return clockLight();
  }
  // now = true：すぐに（開いたとき）。ふだんはゆっくり変わる
  function setLight(now) {
    target = lightTarget();
    if (now) { night = target.night; dusk = target.dusk; }
    fadeLight(0);
    const icon = lightMode === "night"
      ? `<path d="M22 6 a11 11 0 1 0 8 18 a9 9 0 1 1 -8 -18 Z" fill="#FFE27A"/>`
      : lightMode === "day"
      ? `<circle cx="18" cy="18" r="6.5" fill="#FFC93C"/>${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<rect x="16.8" y="3" width="2.4" height="6" rx="1.2" fill="#FFC93C" transform="rotate(${a} 18 18)"/>`).join("")}`
      : `<path d="M18 5 a13 13 0 0 1 0 26 Z" fill="#2E4A7A"/><path d="M18 5 a13 13 0 0 0 0 26 Z" fill="#FFC93C"/><circle cx="18" cy="18" r="13" fill="none" stroke="#fff" stroke-width="2"/>`;
    $("lightBtn").innerHTML = `<svg viewBox="0 0 36 36" aria-hidden="true">${icon}</svg><span>${LIGHT_MODES[lightMode]}</span>`;
    $("lightBtn").setAttribute("aria-label", _t("明るさ：{m}（クリックで切りかえ）", { m: LIGHT_MODES[lightMode] }));
  }
  function fadeLight(dt) {
    const k = dt ? Math.min(1, dt * 1.2) : 0;
    night += (target.night - night) * k;
    dusk += (target.dusk - dusk) * k;
    tank.style.setProperty("--night", night.toFixed(3));
    tank.style.setProperty("--dusk", dusk.toFixed(3));
    tank.classList.toggle("is-night", night > 0.5);
    // 廊下の窓も同じ明るさに
    const hl = $("hall");
    hl.style.setProperty("--night", night.toFixed(3));
    hl.style.setProperty("--dusk", dusk.toFixed(3));
  }
  $("lightBtn").addEventListener("click", () => {
    const order = ["auto", "day", "night"];
    lightMode = order[(order.indexOf(lightMode) + 1) % order.length];
    localStorage.setItem(LIGHT_KEY, lightMode);
    setLight(false);
    updateLamp();
    showNotice(lightMode === "auto" ? _t("明るさを本当の時刻に合わせます。") : _t("水族館を{m}にしました。", { m: LIGHT_MODES[lightMode] }));
  });

  // ---------- お墓 ----------
  // 死んでしまった魚の十字架。水槽のいちばん下（手前の砂）に立ち、クリックすると消える

  function graveEl(g) {
    const f = fishData.find((x) => x.id === g.id);
    const el = document.createElement("button");
    el.type = "button";
    el.className = "grave";
    el.dataset.grave = g.uid;
    el.style.left = g.x + "%";
    el.title = _t("{fish}（{s}）のお墓：クリックで片づける", { fish: f ? f.name : "", s: SIZES[g.s].name });
    el.setAttribute("aria-label", el.title);
    el.innerHTML = `<svg viewBox="0 0 40 60" aria-hidden="true">
      <ellipse cx="20" cy="56" rx="16" ry="4" fill="rgba(120,90,40,.35)"/>
      <path d="M16 4 h8 v12 h10 v8 h-10 v32 h-8 v-32 h-10 v-8 h10 Z" fill="#F4EFE4" stroke="#8C7B62" stroke-width="2.5" stroke-linejoin="round"/>
    </svg>`;
    return el;
  }

  itemLayer.addEventListener("click", (e) => {
    const el = e.target.closest(".grave");
    if (!el) return;
    stats.graves = stats.graves.filter((g) => g.uid !== +el.dataset.grave);
    save();
    el.classList.add("is-gone");
    el.addEventListener("animationend", () => el.remove());
  });

  // ---------- くらし：おなか・入館料・セット ----------

  let hungry = false;

  // 飾りの効果の合計。置き方が変わったら、それまでの分を古い効果で計算してから切りかえる
  let curBonus = {};
  function calcBonus(t) {
    const b = { cap: 0, rate: 0, live: 0, slow: 0, pellet: 0, tank: 0 };
    const n = {};
    itemsOf(t).filter((it) => it.placed).forEach((it) => {
      n[it.id] = (n[it.id] || 0) + 1;
      if (n[it.id] > BONUS_MAX_SAME) return;
      const e = ITEM_BONUS[it.id] || {};
      for (const k in e) b[k] = k === "tank" ? Math.max(b[k], e[k]) : b[k] + e[k];
    });
    b.live = Math.min(0.9, b.live);
    b.tank = Math.max(AQUA_MAX, b.tank || 0);
    return b;
  }
  // 水槽に入れられる魚の数（モアイ像で30、クトゥルフの神殿で40）
  function aquaMax(t = cur) {
    syncBonus();
    return bonus(t).tank;
  }
  function bonus(t = cur) {
    if (!curBonus[t]) curBonus[t] = calcBonus(t);
    return curBonus[t];
  }
  function syncBonus() {
    const now = Date.now();
    let done = false;
    tankIds().forEach((t) => {
      const next = calcBonus(t), old = curBonus[t];
      if (old && JSON.stringify(next) === JSON.stringify(old)) return;
      if (old) {
        if (!done) { accrue(now); done = true; }
        const st = T(t);
        if (st.fullAt) { st.full = fullness(now, t); st.fullAt = now; }
      }
      curBonus[t] = next;
    });
  }

  // いまのおなか（0〜1）：最後にえさを食べてから、少しずつ減る
  function fullness(now = Date.now(), t = cur) {
    const st = T(t);
    if (st.full == null) st.full = 0.6;
    if (!st.fullAt) st.fullAt = now;
    const e = st.emptyAt ? Math.min(now, st.emptyAt) : now; // 魚がいない間は減らない
    return Math.max(0, st.full - (e - st.fullAt) / (HUNGER_TIME * (1 + bonus(t).slow)));
  }
  // 水槽が空のあいだは、おなかも「えさなしの時間」も止める
  function syncEmpty(now = Date.now()) {
    let changed = false;
    tankIds().forEach((t) => {
      const st = T(t), empty = !fishOf(t).length;
      if (!st.emptyRule) {
        // 前のバージョンから：すでに空なら、最後のえさから止まっていたことにする
        st.emptyRule = 1;
        if (empty) st.emptyAt = Math.min(now, Math.max(st.fedAt || now, st.fullAt || 0));
        changed = true;
      } else if (empty && !st.emptyAt) {
        st.emptyAt = now;
        changed = true;
      } else if (!empty && st.emptyAt) {
        const pause = Math.max(0, now - st.emptyAt);
        if (st.fullAt) st.fullAt += pause;
        if (st.fedAt) st.fedAt += pause;
        delete st.emptyAt;
        changed = true;
      }
    });
    if (changed) save();
  }

  function feedFull(amount, t = cur) {
    const now = Date.now(), st = T(t);
    accrue(now);
    st.full = Math.min(1, fullness(now, t) + amount);
    st.fullAt = now;
    st.fedAt = now;
    st.starved = 0;
  }

  // えさなしで26時間たつごとに、魚ごとの確率で死んでしまう（回を重ねるほど確率が上がる）
  // 死んでしまったときの知らせを返す（quiet なら自分では出さない）
  function starve(quiet = false, now = Date.now()) {
    const dead = [];
    let acc = false;
    tankIds().forEach((tk) => {
      const st = T(tk);
      if (!st.fedAt) { st.fedAt = now; st.starved = 0; return; }
      const e = st.emptyAt ? Math.min(now, st.emptyAt) : now;
      const k = Math.floor((e - st.fedAt) / STARVE);
      if ((st.starved || 0) >= k) return;
      if (!acc) { accrue(now); acc = true; }
      st.starved = st.starved || 0;
      while (st.starved < k) {
        st.starved++;
        stats.aquaFish = stats.aquaFish.filter((a) => {
          if (tOf(a) !== tk) return true;
          const p = Math.min(0.95, (HABITS[a.id] || HABIT_DEFAULT).die * st.starved) * (1 - bonus(tk).live);
          if (Math.random() >= p) return true;
          const b = bagOf(a.id)[a.s];
          b[1] = Math.max(0, b[1] - (b[0] ? b[1] / b[0] : 0)); // 持っている魚からも減らす
          b[0] = Math.max(0, b[0] - 1);
          dead.push(a);
          // 砂の上に十字架を立てる（クリックで消える）
          const g = { uid: uid++, id: a.id, s: a.s, x: 6 + Math.random() * 88 };
          if (tk) g.t = tk;
          stats.graves.push(g);
          return false;
        });
      }
      if (!fishOf(tk).length) st.emptyAt = Math.min(now, st.fedAt + k * STARVE);
    });
    if (!acc) return "";
    stats.dead += dead.length;
    save();
    if (!dead.length) return "";
    const names = dead.map((a) => `${fishData.find((f) => f.id === a.id).name}（${SIZES[a.s].name}）`);
    const msg = _t("えさがなくて、{names}が死んでしまいました…", { names: names.join(_t("、")) });
    if (!quiet) showNotice(msg);
    if (!root.hidden) { renderTank(); renderPanel(); }
    return msg;
  }
  // 水槽の魚の食べる量の合計と、えさ1つぶのおなか（1つぶ 0.2%〜25%）
  function appetite(cm) {
    return 30 * Math.pow(cm / 30, 2);
  }
  function tankCm(t = cur) {
    return fishOf(t).reduce((a, x) => {
      const f = fishData.find((y) => y.id === x.id);
      return a + (f && !f.grandpa ? appetite(specimenCm(f, x.s)) : 0);
    }, 0);
  }
  function pelletFull(t = cur) {
    const cm = tankCm(t);
    return cm ? Math.min(0.25, Math.max(0.002, PELLET_REF / cm)) * (1 + bonus(t).pellet) : 0;
  }

  // おなかが半分以上なら入館料は満額、からっぽだと 30%
  function hungerK(f) {
    return 0.3 + 0.7 * Math.min(1, f / 0.5);
  }
  // 魚1匹の値打ち：釣ったときの値段（そのサイズの平均）
  function worth(a) {
    const [n, sum] = bagOf(a.id)[a.s];
    return n ? sum / n : 0;
  }
  // セット：1つの海の魚が全種類、水槽にいる
  // セット：1つの海の魚が全種類、同じ水槽にいる（水槽ごとに +25%）
  function setsDone(t = cur) {
    const tf = fishOf(t);
    return SEAS.filter((sea) => {
      const fs = fishData.filter((f) => f.sea === sea.id && !f.grandpa);
      return fs.length && fs.every((f) => tf.some((a) => a.id === f.id));
    });
  }
  // 1つの水槽の1時間の入館料（おなか f のとき）
  function tankRate(t, f) {
    const base = fishOf(t).reduce((a, x) => a + worth(x), 0) * GATE_RATE;
    return base * hungerK(f) * (1 + SET_BONUS * setsDone(t).length) * (1 + bonus(t).rate);
  }
  // 水族館ぜんぶの1時間の入館料（その時刻の、水槽ごとのおなかで）
  function perHour(time = Date.now()) {
    return tankIds().reduce((a, t) => a + tankRate(t, fullness(time, t)), 0);
  }
  // ためられる入館料（水槽ごとに 12時間分 × 飾りの効果）
  function gateMax() {
    return tankIds().reduce((a, t) => a + (tankRate(t, 1) * GATE_MAX * (1 + bonus(t).cap)) / HOUR, 0);
  }
  // 前に計算したときから今までの入館料を足す（12時間分まで）
  function accrue(now = Date.now()) {
    if (!stats.gateAt) { stats.gateAt = now; return; }
    const dt = Math.max(0, now - stats.gateAt);
    stats.gateAt = now;
    const add = (perHour(now - dt / 2) * dt) / HOUR; // 途中のおなかは、まん中の時刻で
    const max = gateMax();
    stats.gate = Math.max(stats.gate, Math.min(max, stats.gate + add));
  }

  function collect() {
    accrue();
    const v = Math.floor(stats.gate);
    if (v < 1) return;
    stats.gate -= v;
    stats.gateEarned += v;
    Sound.sfx("piece");
    save();
    slot();
    renderCollection(catches, openDetail);
    showNotice(_t("入館料 {p} を受け取りました。", { p: yen(v) }));
    updateLife();
  }

  // 開いたとき：留守のあいだのことを知らせる
  function welcome() {
    const msg = [starve(true)].filter(Boolean);
    accrue();
    const v = Math.floor(stats.gate);
    if (v >= 1) msg.push(_t("入館料が {p} たまっています。", { p: yen(v) }));
    const hung = tankIds().filter((t) => fishOf(t).length && fullness(Date.now(), t) < 0.25);
    if (hung.length) msg.push(tankCount() > 1 ? _t("{tanks}の魚たちがおなかをすかせています。えさをあげよう！", { tanks: hung.map((t) => nameOf(t)).join(_t("・")) }) : _t("魚たちがおなかをすかせています。えさをあげよう！"));
    if (msg.length) showNotice(msg.join(_t("　")));
  }

  // ---------- 入館料（行列と がま口）・おなか ----------
  const NS = "http://www.w3.org/2000/svg";
  const PURSE = "M134 46C128 62 130 88 168 88C206 88 208 62 202 46C190 38 146 38 134 46Z";
  const BELLY = "M30 8c0 12-18 14-20 38-3 32 20 50 44 48 24-2 36-20 34-38-2-18-16-20-22-32C62 14 66 4 56 4c-10 0-7 12-14 12S38 2 30 8z";
  const GUESTS = ["#F07C5A", "#2BA3AA", "#6B4FA0", "#FFB547", "#1F6F80", "#E86A92", "#5BB58A"];
  $("gateTake").innerHTML = `<svg viewBox="0 0 214 96" aria-hidden="true">
    <rect x="0" y="86" width="214" height="5" rx="2.5" fill="#E2EEF0"/>
    <g class="gate__queue"></g>
    <rect x="94" y="32" width="26" height="54" rx="4" fill="#9AA7AE"/><rect x="99" y="38" width="16" height="44" rx="3" fill="#C9D2D6"/><circle cx="112" cy="60" r="1.8" fill="#6F7C82"/>
    <g class="purse">
      <defs><clipPath id="purseClip"><path d="${PURSE}"/></clipPath></defs>
      <g class="purse__knob purse__knob--back"><path d="M166 41L173 29" stroke="#4A3208" stroke-width="3.2" stroke-linecap="round"/><circle cx="173" cy="28" r="4.2" fill="#EDC03E" stroke="#4A3208" stroke-width="2.4"/></g>
      <path d="${PURSE}" fill="#FFF6DA"/>
      <g clip-path="url(#purseClip)"><path class="purse__gold" fill="#EDC03E"/></g>
      <path d="${PURSE}" fill="none" stroke="#4A3208" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M136 46C148 39 188 39 200 46" fill="none" stroke="#B9871F" stroke-width="5" stroke-linecap="round"/>
      <path d="M136 43.4C148 36.4 188 36.4 200 43.4" fill="none" stroke="#4A3208" stroke-width="1.6" stroke-linecap="round"/>
      <g class="purse__knob purse__knob--front"><path d="M170 41L163 29" stroke="#4A3208" stroke-width="3.2" stroke-linecap="round"/><circle cx="163" cy="28" r="4.2" fill="#EDC03E" stroke="#4A3208" stroke-width="2.4"/></g>
      <text class="purse__amt" x="168" y="71" text-anchor="middle"></text>
    </g>
  </svg>`;
  const queueG = $("gateTake").querySelector(".gate__queue");
  let queue = [], queueTimer = 0, queueEvery = 0, queueLen = 0, guestN = 0;
  const slotX = (i) => 82 - i * 18;
  function placeQueue() {
    queue.forEach((g, i) => { g.style.transform = `translate(${slotX(i)}px,86px)`; g.style.animationDelay = i * 0.13 + "s"; });
  }
  function addGuest() {
    const g = document.createElementNS(NS, "g");
    const c = GUESTS[guestN++ % GUESTS.length];
    g.setAttribute("class", "guest");
    g.innerHTML = `<circle cx="0" cy="-30" r="6" fill="${c}"/><path d="M-7 0v-12a7 7 0 0 1 14 0v12z" fill="${c}"/>`;
    g.style.opacity = 0;
    g.style.transform = `translate(${slotX(queue.length) - 14}px,86px)`;
    queueG.appendChild(g);
    queue.push(g);
    g.getBoundingClientRect(); // いまの位置を確定してから動かす
    g.style.opacity = 1;
    placeQueue();
  }
  function guestIn() {
    const g = queue.shift();
    if (!g) return;
    g.classList.add("is-in");
    g.style.transform = "translate(107px,86px)";
    setTimeout(() => { g.style.opacity = 0; }, 350);
    setTimeout(() => g.remove(), 1000);
    placeQueue();
    setTimeout(() => { if (queueEvery && queue.length < queueLen) addGuest(); }, 500);
  }
  // 魚が多いほど、行列が長く、早く進む。魚がいなければだれも来ない
  function runQueue() {
    const n = root.hidden ? 0 : stats.aquaFish.length;
    const every = n ? Math.max(1200, 4000 - n * 160) : 0;
    const len = n ? (n >= 8 ? 4 : n >= 3 ? 3 : 2) : 0;
    if (every !== queueEvery) { clearInterval(queueTimer); queueEvery = every; if (every) queueTimer = setInterval(guestIn, every); }
    queueLen = len;
    while (queue.length > len) queue.pop().remove();
    while (queue.length < len) addGuest();
  }
  function stopQueue() {
    clearInterval(queueTimer); queueEvery = 0;
    queue.forEach((g) => g.remove()); queue = [];
  }

  function waveD(y, x0 = -40, x1 = 260) {
    let d = `M${x0} ${y}`;
    for (let x = x0; x < x1; x += 20) d += " q5 -4 10 0 t10 0";
    return d + ` V120 H${x0}Z`;
  }
  let bellyFace = "";
  function bellySVG(f) {
    const face = f >= 0.6 ? "happy" : f >= 0.3 ? "ok" : f > 0.005 ? "sad" : "cry";
    const faces = {
      happy: `<circle cx="38" cy="54" r="3.2"/><circle cx="58" cy="54" r="3.2"/><path d="M40 64q8 8 16 0" class="belly__line"/>`,
      ok: `<circle cx="38" cy="54" r="3.2"/><circle cx="58" cy="54" r="3.2"/><path d="M41 66h14" class="belly__line"/>`,
      sad: `<path d="M34 50l7 3M62 50l-7 3" class="belly__line" stroke-width="2.5"/><circle cx="38" cy="56" r="3"/><circle cx="58" cy="56" r="3"/><path d="M40 70q8 -7 16 0" class="belly__line"/>`,
      cry: `<path d="M33 54q5 -4 10 0M53 54q5 -4 10 0" class="belly__line"/><path d="M40 72q8 -9 16 0" class="belly__line"/><path class="tear" d="M36 58q-3 6 0 9q3-3 0-9z"/><path class="tear tear--b" d="M60 58q-3 6 0 9q3-3 0-9z"/>`,
    };
    if (face !== bellyFace) {
      bellyFace = face;
      $("belly").innerHTML = `<svg viewBox="0 0 96 100" aria-hidden="true"><defs><clipPath id="bellyClip"><path d="${BELLY}"/></clipPath></defs>
        <path d="${BELLY}" fill="#FFF1EC"/><g clip-path="url(#bellyClip)"><path class="belly__food" fill="#F7A184"/></g>
        <path d="${BELLY}" fill="none" stroke="#D9603F" stroke-width="3.5"/><g class="belly__face">${faces[face]}</g></svg>`;
    }
    $("belly").querySelector(".belly__food").setAttribute("d", f > 0.005 ? waveD(96 - f * 82, -40, 140) : "M0 0");
  }

  function updateLife() {
    syncBonus();
    accrue();
    const f = fullness(), rate = perHour(), max = gateMax();
    const empty = !stats.aquaFish.length, tankEmpty = !fishOf().length;
    const v = Math.floor(stats.gate);
    const lv = max ? Math.min(1, stats.gate / max) : 0;
    const purse = $("gateTake");
    purse.querySelector(".purse__gold").setAttribute("d", lv > 0 ? waveD(88 - lv * 51, 80, 260) : "M0 0");
    purse.querySelector(".purse__amt").textContent = yen(v);
    purse.disabled = v < 1;
    purse.title = empty ? _t("魚を入れると、お客さんが来ます。")
      : _t("入館料 {p}（1時間 {r}）", { p: yen(v), r: yen(Math.round(rate)) }) + (stats.gate >= max * 0.999 ? _t("　いっぱいです。タップで受け取る") : _t("　タップで受け取る"));
    purse.setAttribute("aria-label", _t("入館料 {p} を受け取る", { p: yen(v) }));
    bellySVG(tankEmpty ? 1 : f);
    const since = T().fedAt ? (Date.now() - T().fedAt) / HOUR : 0;
    $("belly").title = tankEmpty ? "" : since >= 18 ? _t("最後のえさから {h} 時間。26時間たつと死んでしまう魚も…", { h: Math.floor(since) })
      : f >= 0.5 ? _t("まんぷく") : _t("おなかがすいています。えさをあげよう");
    $("belly").setAttribute("aria-label", _t("おなか {n}%", { n: Math.round(f * 100) }));
    runQueue();
  }

  function slot() {
    $("slotLabel").textContent = tab === "fish" ? _t("水槽") : _t("所持金");
    $("slotValue").textContent = tab === "fish" ? `${fishOf().length} / ${aquaMax()}` : yen(money());
  }

  // 受け取る：がま口がはねて、口が開き、きらきら
  function collectAnim() {
    const g = $("gateTake").querySelector(".purse");
    g.classList.remove("is-pop");
    void g.getBBox();
    g.classList.add("is-pop");
    const svg = $("gateTake").querySelector("svg");
    [[150, 22], [186, 20], [168, 10], [200, 34], [136, 32]].forEach(([x, y], k) => {
      const p = document.createElementNS(NS, "path");
      p.setAttribute("d", `M${x} ${y - 6}Q${x} ${y} ${x + 6} ${y}Q${x} ${y} ${x} ${y + 6}Q${x} ${y} ${x - 6} ${y}Q${x} ${y} ${x} ${y - 6}Z`);
      p.setAttribute("class", "sparkle");
      p.style.animationDelay = k * 0.06 + "s";
      svg.appendChild(p);
      setTimeout(() => p.remove(), 1100);
    });
    setTimeout(() => g.classList.remove("is-pop"), 900);
  }

  $("gateTake").addEventListener("click", () => { if (Math.floor(stats.gate) >= 1) { collectAnim(); collect(); } });

  // タブ：真鍮の棒にぶら下がった看板。ばねで揺れる（選んだ看板は少し下がる）
  const signs = [...$("aquaTabs").querySelectorAll(".hsign")].map((n, i) => ({ n, plate: n.querySelector(".hsign__plate"), str: n.querySelector(".hsign__str"), a: 0, v: 0, L: 12, Lv: 0, ph: i * 1.7 }));
  let signRaf = 0, signT = 0;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  function signFrame(t) {
    const dt = Math.min(32, t - (signT || t)) / 16.67;
    signT = t;
    signs.forEach((s) => {
      const target = s.n.dataset.tab === tab ? 24 : 12;
      if (calm.matches) { s.a = 0; s.L = target; }
      else {
        s.v += (-s.a * 0.045 + Math.sin(t / 1400 + s.ph) * 0.005) * dt;
        s.v *= Math.pow(0.95, dt);
        s.a += s.v * dt;
        s.Lv += (target - s.L) * 0.08 * dt;
        s.Lv *= Math.pow(0.8, dt);
        s.L += s.Lv * dt;
      }
      const w = s.plate.offsetWidth;
      s.plate.style.marginTop = s.L.toFixed(1) + "px";
      s.str.setAttribute("width", w);
      s.str.setAttribute("height", s.L + 12);
      // 二本のひも：棒の輪から、看板の上の二つの鋲まで
      s.str.innerHTML = `<path d="M${w / 2} 4L9.5 ${(s.L + 9.5).toFixed(1)}M${w / 2} 4L${w - 9.5} ${(s.L + 9.5).toFixed(1)}" />`;
      s.n.style.transform = `rotate(${s.a.toFixed(2)}deg)`;
    });
    signRaf = requestAnimationFrame(signFrame);
  }
  function signsStart() { cancelAnimationFrame(signRaf); signT = 0; signRaf = requestAnimationFrame(signFrame); }
  function signsStop() { cancelAnimationFrame(signRaf); }
  $("aquaTabs").addEventListener("click", (e) => {
    const s = signs.find((x) => x.n.contains(e.target));
    if (!s) return;
    const was = s.n.dataset.tab === tab;
    s.v += s.n.dataset.tab ? (was ? 4 : (Math.random() < 0.5 ? -9 : 9)) : 3;
    if (s.n.dataset.tab && !was) { s.Lv += 3; signs[2].v += 2.5; }
  }, true);
  signs.forEach((s) => s.n.addEventListener("pointerenter", () => { s.v += 1.6; }));

  // 背景：らせん（青い帯とオレンジの帯）が下へ流れる。一度だけ描く
  (function helix() {
    const P = 240, H = P * 5, W = 330, blues = ["#1E3A5F", "#1F6F80", "#2BA3AA", "#5BC7CD"];
    let back = "", front = "";
    for (let y = 0; y < H; y += 6) {
      const t = (y / P) * Math.PI * 2;
      [[0, blues[Math.floor(((y % (P * 2)) / (P * 2)) * blues.length)]], [Math.PI, "#F07C5A"]].forEach(([ph, c]) => {
        const x = W / 2 + Math.sin(t + ph) * W * 0.42, depth = Math.cos(t + ph), w = 18 + depth * 10;
        const r = `<rect x="${(x - w / 2).toFixed(1)}" y="${y}" width="${w.toFixed(1)}" height="7" rx="3" fill="${c}" opacity="${depth > 0 ? 0.4 : 0.15}"/>`;
        if (depth > 0) front += r; else back += r;
      });
    }
    $("aquaHelix").innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="330" height="1200">${back}${front}</svg>`;
  })();

  // ---------- 廊下：水槽をえらぶ・大きく見る・パネルをたたむ ----------
  const hall = $("hall"), hallTrack = $("hallTrack"), hallMap = $("hallMap");
  let inHall = true;
  const seaOf = (id) => SEAS.find((x) => x.id === id) || SEAS[0];
  const PAINT = `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 12.5c2 .5 3.5-.5 3.5-2.2 0-1 .8-1.6 1.6-1.4l5.4-5.4a1 1 0 0 0-1.4-1.4L6.7 7.5C5 7.4 3.8 8.5 4 10c.1 1-.4 1.8-1 2.5z" fill="#fff" stroke="#1D3A5F" stroke-width="1.3" stroke-linejoin="round"/></svg>`;

  // 小さい窓の魚：CSS だけで行ったり来たり（重くならないよう 1つの窓に 10 匹まで）
  function miniFish(t) {
    return fishOf(t).slice(0, 10).map((a, i) => {
      const f = fishData.find((x) => x.id === a.id);
      if (!f) return "";
      const cm = specimenCm(f, a.s), w = Math.max(26, Math.min(130, 9 * Math.sqrt(cm)));
      const y = 12 + ((i * 29) % 52), d = 7 + ((i * 13) % 9);
      return `<span class="hall__fish" style="--y:${y}%;--w:${w}px;--d:${d}s;--delay:-${(i * 2.3) % d}s;--x0:${4 + (i * 7) % 18}cqw;--x1:calc(${78 - (i * 5) % 20}cqw - ${w}px)"><span>${fishSVG(f)}</span></span>`;
    }).join("");
  }
  // 廊下の窓にも、水槽に置いた飾りを同じ位置で見せる（大きさは水槽の幅に合わせて縮める）
  function miniDeco(t) {
    const ref = tank.clientWidth || 1000;
    return itemsOf(t).filter((it) => it.placed).map((it) => {
      const def = SHOP_ITEMS.find((d) => d.id === it.id);
      if (!def) return "";
      const y = Math.max(FLOOR_MIN, it.y);
      const w = (def.w * (0.5 + 0.7 * (y / 100)) / ref) * 100;
      return `<span class="hall__deco" style="left:${it.x}%;top:${y}%;width:${w.toFixed(2)}cqw;z-index:${Math.round(it.y)};--flip:${it.flip ? -1 : 1}">${itemSVG(it.id)}</span>`;
    }).join("");
  }
  function plateOf(t) {
    const hungry = fishOf(t).length && fullness(Date.now(), t) < 0.25;
    const sets = setsDone(t).length;
    return `<div class="hall__plate"><input class="hall__name" data-name="${t}" value="${escH(nameOf(t))}" maxlength="10" spellcheck="false" autocomplete="off" enterkeyhint="done" style="width:${nameW(nameOf(t))}" aria-label="${escH(_t("{name}の名前を変える", { name: nameOf(t) }))}" title="${_t("タップして名前を変える")}"><span class="hall__count">${fishOf(t).length} / ${aquaMax(t)}</span>${sets ? `<span class="hall__set" title="${_t("セット完成：この水槽の入館料 +{n}%", { n: sets * 25 })}">${"★".repeat(sets)}</span>` : ""}${hungry ? `<span class="hall__hungry">${_t("おなかすいた")}</span>` : ""}<button type="button" class="hall__paint" data-paint="${t}" style="--c:${seaOf(decoOf(t)).color}" aria-label="${escH(_t("{name}の飾りつけを変える（いま：{sea}）", { name: nameOf(t), sea: seaOf(decoOf(t)).name }))}" title="${_t("飾りつけ：{sea}", { sea: seaOf(decoOf(t)).name })}">${PAINT}</button></div>`;
  }
  // メダルのショーケース：廊下のいちばん手前（部屋番号 -1）。もらったメダルが2段の棚にならぶ
  const SEEN_KEY = "tsuri-medals-seen";
  function showcaseRoom() {
    const list = typeof Medals !== "undefined" ? Medals.LIST : [];
    const has = (m) => !!(stats.medals && stats.medals[m.id]);
    const seen = localStorage.getItem(SEEN_KEY);
    const seenSet = new Set((seen || "").split(","));
    const mine = list.filter(has).map((m) => m.id);
    localStorage.setItem(SEEN_KEY, ["_", ...mine].join(","));
    const disc = (m) => {
      const on = has(m), drop = on && seen !== null && !seenSet.has(m.id);
      return `<button type="button" class="case__m${on ? " is-on" : ""}${drop ? " is-new" : ""}" data-medal="${m.id}" aria-label="${escH(on ? m.name : _t("まだもらっていない"))}"><i style="--c:${m.c}">${on ? m.k : "?"}</i></button>`;
    };
    const row = (a) => `<div class="case__row">${a.map(disc).join("")}</div><i class="case__shelf"></i>`;
    return `<section class="hall__room hall__case" data-room="-1">
      <div class="case__tip" id="caseTip" aria-live="polite"></div>
      <b class="case__plate">${_t("メダル {n} / {all}", { n: mine.length, all: list.length })}</b>
      <div class="case__glass">${row(list.slice(0, 8))}${row(list.slice(8))}<i class="case__shine"></i></div><i class="case__base"></i>
    </section>`;
  }
  function renderHall() {
    const n = tankCount();
    const rooms = tankIds().map((t) => `<section class="hall__room" data-room="${t}">
      <button type="button" class="hall__win" data-tank="${t}" data-deco="${decoOf(t)}" aria-label="${escH(_t("{name}を大きく見る（{n}匹）", { name: nameOf(t), n: fishOf(t).length }))}">
        <i class="hall__bed">${floorSVG(decoOf(t))}</i>${miniDeco(t)}${fishOf(t).length ? miniFish(t) : `<span class="hall__empty">${_t("まだ魚がいません")}</span>`}<i class="hall__shine"></i>
      </button>${plateOf(t)}</section>`);
    if (n < TANK_MAX) {
      const price = TANK_PRICES[n], can = money() >= price;
      rooms.push(`<section class="hall__room" data-room="${n}"><div class="hall__win hall__lock">
        <button type="button" class="hall__buy" data-buytank ${can ? "" : 'aria-disabled="true"'}><span>${_t("新しい水槽")}</span><b>${yen(price)}</b>${can ? "" : `<small>${_t("お金が足りない")}</small>`}</button>
      </div><div class="hall__plate"><b>${_t("水槽{n}", { n: n + 1 })}</b><span class="hall__count">${_t("まだない")}</span></div></section>`);
    }
    hallTrack.innerHTML = showcaseRoom() + rooms.join("");
    buildVisitors();
    hallMap.innerHTML = `<button type="button" class="is-case" data-go="-1" aria-label="${_t("メダル")}">★</button>` + tankIds().map((t) => `<button type="button" data-go="${t}" aria-label="${escH(nameOf(t))}"></button>`).join("")
      + (n < TANK_MAX ? `<button type="button" class="is-buy" data-go="${n}" aria-label="${_t("新しい水槽")}">+</button>` : "");
    mapOn();
  }
  const roomAt = () => Math.round(hallTrack.scrollLeft / Math.max(1, hallTrack.clientWidth)) - 1;   // 0 番目はショーケース（-1）
  const leftOf = (t) => (t + 1) * hallTrack.clientWidth;
  function mapOn() {
    const k = roomAt();
    hallMap.querySelectorAll("[data-go]").forEach((b) => b.classList.toggle("is-on", +b.dataset.go === k));
  }
  hallTrack.addEventListener("scroll", mapOn, { passive: true });
  // 1秒ごと：札（おなか・数）と がま口の中身だけ書きかえる
  function hallTick() {
    hallTrack.querySelectorAll(".hall__room[data-room]").forEach((r) => {
      const t = +r.dataset.room;
      const pl = r.querySelector(".hall__plate");
      if (t >= 0 && t < tankCount() && !pl.contains(document.activeElement)) pl.outerHTML = plateOf(t);
    });
  }

  // ---------- 廊下のお客さん：物語の人波と同じ絵。めずらしい魚の前で立ちどまる ----------
  const V_COLS = ["#2BA3AA", "#FF7A59", "#F5B82E", "#6C8FA8", "#FF6F9E", "#7ED6A7", "#9A8BE0"];
  const V_SKIN = ["#F2D2B0", "#E0B48C", "#C8956B"];
  const V_HAIR = ["#4A3428", "#2B2420", "#8A5A3A", "#D9D2C5"];
  const VI = 'stroke="#1D3A5F" stroke-width="1.6" stroke-linejoin="round"';
  let visitors = [], visSeed = 0;
  const vr = () => { visSeed = (visSeed * 9301 + 49297) % 233280; return visSeed / 233280; };
  // おもしろいお客さん：4人に1人くらい。体（s）・顔（fr）・うしろ姿（bk）
  const vEyes = (y = 14, a = 17, b = 23) => `<circle cx="${a}" cy="${y}" r="1.3" fill="#1D3A5F"/><circle cx="${b}" cy="${y}" r="1.3" fill="#1D3A5F"/>`;
  const vLegs = (c = "#36506E") => `<g class="v-legs"><rect class="v-l" x="13" y="44" width="6" height="13" rx="3" fill="${c}" ${VI}/><rect class="v-r" x="21" y="44" width="6" height="13" rx="3" fill="${c}" ${VI}/></g>`;
  const vBody = (c) => `<rect x="9" y="22" width="22" height="25" rx="9" fill="${c}" ${VI}/>`;
  const OCTO = `<g class="v-ten"><path d="M10 9 Q8 14 6 17 M14 10 Q13 15 11 18 M26 10 Q27 15 29 18 M30 9 Q32 14 34 17" fill="none" stroke="#E2504A" stroke-width="2.6" stroke-linecap="round"/></g><path d="M9 10 Q9 -3 20 -3 Q31 -3 31 10 Q20 13 9 10Z" fill="#FF5C57" ${VI}/>`;
  const ALIEN = `<path d="M14 4 Q10 -2 8 -4 M26 4 Q30 -2 32 -4" fill="none" stroke="#1D3A5F" stroke-width="1.6"/><circle cx="8" cy="-4" r="2.2" fill="#F5B82E" ${VI}/><circle cx="32" cy="-4" r="2.2" fill="#F5B82E" ${VI}/>`;
  const ANT = `<path d="M20 4 V-2" stroke="#1D3A5F" stroke-width="1.6"/><circle class="v-ant" cx="20" cy="-3" r="2.4" fill="#FF7A59" ${VI}/>`;
  const FISHHEAD = (c) => `<path d="M6 14 Q12 0 26 4 Q34 7 34 14 Q34 21 26 24 Q12 28 6 14Z" fill="${c}" ${VI}/>`;
  const SHARKHOOD = (c) => `<path d="M20 -6 L25 4 L15 4Z" fill="${c}" ${VI}/><path d="M8 18 Q6 3 20 3 Q34 3 32 18 Q32 25 20 25 Q8 25 8 18Z" fill="${c}" ${VI}/>`;
  const V_FUNNY = [
    { s: vLegs() + vBody("#2BA3AA"), // 魚かぶり
      fr: FISHHEAD("#FF8A4C") + `<path d="M6 14 L0 8 L1 20Z" fill="#FF8A4C" ${VI}/><circle cx="26" cy="11" r="3.6" fill="#fff" ${VI}/><circle cx="27" cy="11" r="1.5" fill="#1D3A5F"/><path d="M31 17 Q28 19 26 17" fill="none" ${VI}/><path d="M15 6 Q18 14 15 22" fill="none" stroke="#1D3A5F" stroke-width="1.2"/>`,
      bk: FISHHEAD("#E8733A") + `<path d="M14 4 Q20 -3 27 4" fill="#FF8A4C" ${VI}/>` },
    { s: vLegs("#5B6B7A") + vBody("#8A97A3"), // 潜水士
      fr: `<circle cx="20" cy="13" r="12" fill="#E0A21A" ${VI}/><circle cx="20" cy="13" r="7" fill="#BFE6EE" ${VI}/><circle cx="20" cy="13" r="5" fill="#F2D2B0"/>${vEyes(12.5, 18, 22)}<path d="M18 15.5 Q20 17 22 15.5" fill="none" stroke="#1D3A5F" stroke-width="1"/><circle cx="9.5" cy="13" r="1.3" fill="#1D3A5F"/><circle cx="30.5" cy="13" r="1.3" fill="#1D3A5F"/><circle cx="20" cy="2.5" r="1.3" fill="#1D3A5F"/>`,
      bk: `<circle cx="20" cy="13" r="12" fill="#C98A12" ${VI}/><circle cx="20" cy="13" r="4" fill="#E0A21A" ${VI}/><path d="M20 25 Q30 30 28 40" fill="none" stroke="#1D3A5F" stroke-width="2"/>` },
    { s: vLegs() + vBody("#F5B82E"), // タコぼうし
      fr: `<circle cx="20" cy="15" r="8.5" fill="#E0B48C" ${VI}/>${vEyes(16)}<path d="M18 19 Q20 20.5 22 19" fill="none" stroke="#1D3A5F" stroke-width="1"/>${OCTO}<circle cx="16" cy="4" r="2" fill="#fff" ${VI}/><circle cx="24" cy="4" r="2" fill="#fff" ${VI}/><circle cx="16.5" cy="4.3" r=".9" fill="#1D3A5F"/><circle cx="24.5" cy="4.3" r=".9" fill="#1D3A5F"/>`,
      bk: `<circle cx="20" cy="15" r="8.5" fill="#4A3428" ${VI}/>${OCTO}` },
    { s: vLegs() + vBody("#9A8BE0"), // アフロ
      fr: `<circle cx="20" cy="9" r="15" fill="#FF6F9E" ${VI}/><circle cx="8" cy="6" r="2" fill="#E0507F"/><circle cx="30" cy="3" r="2.4" fill="#E0507F"/><circle cx="22" cy="-2" r="1.8" fill="#E0507F"/><circle cx="20" cy="15" r="7.5" fill="#C8956B" ${VI}/>${vEyes(15)}<path d="M17 18 Q20 20.5 23 18" fill="none" stroke="#1D3A5F" stroke-width="1"/>`,
      bk: `<circle cx="20" cy="9" r="15" fill="#FF6F9E" ${VI}/><circle cx="12" cy="12" r="2.4" fill="#E0507F"/><circle cx="27" cy="6" r="2" fill="#E0507F"/><circle cx="18" cy="2" r="1.8" fill="#E0507F"/>` },
    { s: vLegs("#7C8C9C") + vBody("#B9C6D2"), // ロボット
      fr: `${ANT}<rect x="9" y="4" width="22" height="17" rx="4" fill="#D7E1EA" ${VI}/><rect x="12" y="8" width="16" height="7" rx="2" fill="#1D3A5F"/><circle cx="16" cy="11.5" r="1.8" fill="#7EF0E0"/><circle cx="24" cy="11.5" r="1.8" fill="#7EF0E0"/><path d="M15 18 H25" stroke="#1D3A5F" stroke-width="1.4" stroke-dasharray="2 1.5"/>`,
      bk: `${ANT}<rect x="9" y="4" width="22" height="17" rx="4" fill="#B9C6D2" ${VI}/><circle cx="14" cy="9" r="1.2" fill="#1D3A5F"/><circle cx="26" cy="9" r="1.2" fill="#1D3A5F"/><rect x="15" y="12" width="10" height="5" rx="1.5" fill="#D7E1EA" ${VI}/>` },
    { s: vLegs("#4E8A5C") + vBody("#7ED6A7"), // うちゅうじん
      fr: `${ALIEN}<ellipse cx="20" cy="12" rx="12" ry="11" fill="#8BE08F" ${VI}/><ellipse cx="15" cy="13" rx="3.6" ry="4.6" fill="#1D3A5F" transform="rotate(-18 15 13)"/><ellipse cx="25" cy="13" rx="3.6" ry="4.6" fill="#1D3A5F" transform="rotate(18 25 13)"/><circle cx="14" cy="11.5" r="1" fill="#fff"/><circle cx="24" cy="11.5" r="1" fill="#fff"/><path d="M18.5 19.5 Q20 20.5 21.5 19.5" fill="none" stroke="#1D3A5F" stroke-width="1"/>`,
      bk: `${ALIEN}<ellipse cx="20" cy="12" rx="12" ry="11" fill="#74C97A" ${VI}/>` },
    { s: vLegs() + vBody("#6C8FA8"), // サメのフード
      fr: SHARKHOOD("#6C8FA8") + `<circle cx="20" cy="15" r="7" fill="#F2D2B0" ${VI}/><path d="M13 10 L15 12 L17 10 L19 12 L21 10 L23 12 L25 10 L27 12" fill="#fff" ${VI}/>${vEyes(15.5)}<circle cx="20" cy="19" r="1.3" fill="#1D3A5F"/>`,
      bk: SHARKHOOD("#5A7C94") + `<path d="M20 4 V24" stroke="#1D3A5F" stroke-width="1"/>` },
    { s: vLegs("#F5B82E") + `<rect x="8" y="20" width="24" height="28" rx="11" fill="#2B3A4F" ${VI}/><ellipse cx="20" cy="35" rx="7.5" ry="11" fill="#F3EDE2"/><path d="M8 26 Q2 33 6 39" fill="#2B3A4F" ${VI}/><path d="M32 26 Q38 33 34 39" fill="#2B3A4F" ${VI}/>`, // ペンギン
      fr: `<circle cx="20" cy="12" r="10.5" fill="#2B3A4F" ${VI}/><ellipse cx="20" cy="15" rx="6.5" ry="6" fill="#F2D2B0" ${VI}/>${vEyes(14)}<path d="M18 18 L22 18 L20 21Z" fill="#F5B82E" ${VI}/>`,
      bk: `<circle cx="20" cy="12" r="10.5" fill="#2B3A4F" ${VI}/><path d="M14 4 Q20 1 26 4" fill="none" stroke="#45597A" stroke-width="1.4"/>` },
  ];
  const isFunny = (k) => (k * 7 + 3) % 4 === 0;
  function personSVG(k, kid) {
    if (isFunny(k)) {
      const f = V_FUNNY[(k * 5 + Math.floor(k / 4)) % V_FUNNY.length];
      return `<svg viewBox="0 0 40 64" aria-hidden="true"><g transform="translate(0 ${kid ? 22 : 8}) scale(${kid ? .72 : 1}) translate(${kid ? 7.8 : 0} 0)">${f.s}<g>${f.fr}</g><g class="v-back">${f.bk}</g></g></svg>`;
    }
    const c = V_COLS[k % V_COLS.length], sk = V_SKIN[k % 3], hr = V_HAIR[k % 4];
    const leg = kid ? 9 : 13, top = kid ? 22 : 8;
    return `<svg viewBox="0 0 40 64" aria-hidden="true"><g transform="translate(0 ${top}) scale(${kid ? .72 : 1}) translate(${kid ? 7.8 : 0} 0)">
      ${k % 5 === 1 && kid ? `<path d="M27 20 L33 2" stroke="#1D3A5F" stroke-width="1.4"/><ellipse cx="34" cy="-4" rx="6" ry="7" fill="#FF6F9E" ${VI}/>` : ""}
      <g class="v-legs"><rect class="v-l" x="13" y="${44 - leg + 13}" width="6" height="${leg}" rx="3" fill="#36506E" ${VI}/><rect class="v-r" x="21" y="${44 - leg + 13}" width="6" height="${leg}" rx="3" fill="#36506E" ${VI}/></g>
      <rect x="9" y="22" width="22" height="${kid ? 26 : 25}" rx="9" fill="${c}" ${VI}/>
      <circle cx="20" cy="14" r="9" fill="${sk}" ${VI}/>
      <path d="M11 13 Q12 4 20 4 Q28 4 29 13 Q24 9 20 9.5 Q15 9 11 13Z" fill="${hr}" ${VI}/>
      <circle class="v-back" cx="20" cy="14" r="9" fill="${hr}" ${VI}/>
      ${k % 6 === 3 && !kid ? `<path d="M9 9 H31 M13 9 Q13 0 20 0 Q27 0 27 9" fill="#F3EDE2" ${VI}/>` : ""}
    </g></svg>`;
  }
  // めずらしさ：水槽にいちばん めずらしい魚がいれば、そのぶん よく立ちどまる
  function rareOf(t) {
    let best = 0;
    for (const a of fishOf(t)) {
      const f = fishData.find((x) => x.id === a.id);
      if (!f) continue;
      const r = f.rarity === "LEGENDARY" ? 3 : f.rarity === "RARE" ? 2 : f.rarity === "UNCOMMON" ? 1 : 0;
      if (r > best) best = r;
    }
    return best;
  }
  function buildVisitors() {
    visitors = [];
    visSeed = 7;
    hallTrack.querySelectorAll(".hall__room[data-room]").forEach((room) => {
      const t = +room.dataset.room;
      if (t >= tankCount()) return;
      const n = t < 0 ? 2 : fishOf(t).length ? Math.min(5, 1 + Math.floor(fishOf(t).length / 4)) : 0;
      if (!n) return;
      const lane = document.createElement("div");
      lane.className = "hall__visitors";
      lane.setAttribute("aria-hidden", "true");
      room.appendChild(lane);
      const rare = t < 0 ? 2 : rareOf(t);
      for (let i = 0; i < n; i++) {
        const k = (t + 8) * 3 + i, kid = (k % 3) === 1;
        const el = document.createElement("span");
        el.className = "hall__vis" + (kid ? " is-kid" : "");
        el.innerHTML = `<i class="hall__say"></i>${personSVG(k, kid)}`;
        el.style.zIndex = String(2 + (i % 3));
        lane.appendChild(el);
        visitors.push({ el, lane, rare, show: t < 0, x: vr(), dir: vr() < .5 ? -1 : 1, v: (kid ? .07 : .05) + vr() * .03, stop: 0, done: false, wait: 0 });
      }
    });
    visitors.forEach((p) => place(p));
  }
  function place(p) {
    const w = p.lane.clientWidth;
    p.el.style.transform = `translateX(${(p.x * w).toFixed(1)}px) scaleX(${p.dir})`;
  }
  function say(p, txt) {
    const b = p.el.querySelector(".hall__say");
    b.textContent = txt;
    b.classList.remove("is-on");
    void b.offsetWidth;
    if (txt) b.classList.add("is-on");
  }
  // さわると びくっ と跳ねる
  function jump(el) {
    const p = visitors.find((v) => v.el === el);
    if (p) say(p, "！");
    Sound.sfx("sursaut");
    el.classList.remove("is-jump");
    void el.offsetWidth;
    el.classList.add("is-jump");
    clearTimeout(el._jt);
    el._jt = setTimeout(() => el.classList.remove("is-jump"), 560);
  }
  function walk(dt) {
    if (calm.matches || !visitors.length) return;
    for (const p of visitors) {
      if (p.wait > 0) { p.wait -= dt; continue; } // 外で少し待ってから入ってくる
      if (p.stop > 0) {
        p.stop -= dt;
        if (p.stop <= 0) { p.el.classList.remove("is-look"); say(p, ""); }
        continue;
      }
      p.x += p.dir * p.v * dt;
      p.el.classList.add("is-walk");
      const front = p.x > .3 && p.x < .7;
      if (!front) p.done = false;
      // ガラスの前：めずらしい魚がいるほど、よく立ちどまる
      if (front && !p.done) {
        p.done = true;
        const chance = [.25, .45, .75, .95][p.rare];
        if (Math.random() < chance) {
          p.stop = 2.2 + Math.random() * 2.8 + p.rare * .6;
          p.el.classList.remove("is-walk");
          p.el.classList.add("is-look");
          say(p, p.rare === 3 ? "♥" : p.rare === 2 ? "！" : "");
          if (p.rare >= 2 && !p.show) { stats.looks = (stats.looks || 0) + 1; if (stats.looks % 5 === 0) save(); }
        }
      }
      if (p.x < -.08 || p.x > 1.08) { p.dir = p.x < 0 ? 1 : -1; p.wait = 1 + Math.random() * 4; p.el.classList.remove("is-walk"); }
      place(p);
    }
  }
  addEventListener("resize", () => visitors.forEach(place));

  function winRadius(win) {
    const cs = getComputedStyle(win);
    return `${cs.borderTopLeftRadius} ${cs.borderTopRightRadius} ${cs.borderBottomRightRadius} ${cs.borderBottomLeftRadius}`;
  }
  function insetOf(win) {
    const r = win.getBoundingClientRect(), tr = tank.getBoundingClientRect();
    return `inset(${r.top - tr.top}px ${tr.right - r.right}px ${tr.bottom - r.bottom}px ${r.left - tr.left}px round ${winRadius(win)})`;
  }
  const EASE = "cubic-bezier(.6, 0, .2, 1)";

  function medalTip(btn) {
    const tip = $("caseTip");
    if (!tip) return;
    hallTrack.querySelectorAll(".case__m.is-sel").forEach((b) => b.classList.remove("is-sel"));
    if (!btn || tip.dataset.id === btn.dataset.medal) { tip.classList.remove("is-on"); tip.dataset.id = ""; return; }
    const m = Medals.LIST.find((x) => x.id === btn.dataset.medal);
    const on = btn.classList.contains("is-on");
    btn.classList.add("is-sel");
    tip.dataset.id = m.id;
    tip.innerHTML = `<b>${escH(on ? m.name : "???")}</b><span>${escH(on ? m.desc : _t("まだもらっていない"))}</span>`;
    tip.classList.remove("is-on"); void tip.offsetWidth; tip.classList.add("is-on");
  }
  function showHall(anim) {
    inHall = true;
    root.classList.add("in-hall");
    select(null);
    renderHall();
    hall.hidden = false;
    hall.classList.remove("is-leaving");
    hall.classList.toggle("is-coming", !!anim);
    hallTrack.scrollLeft = leftOf(cur);
    mapOn();
  }
  function enterTank(t) {
    const win = hallTrack.querySelector(`.hall__win[data-tank="${t}"]`);
    cur = t;
    openId = null;
    select(null);
    food.forEach((p) => p.el.remove());
    food = [];
    root.classList.remove("in-hall");
    renderTank();
    renderPanel();
    updateLife();
    const from = win ? insetOf(win) : "inset(30% 20% round 18px)";
    inHall = false;
    hall.classList.remove("is-coming");
    hall.classList.add("is-leaving");
    tank.animate([{ clipPath: from }, { clipPath: "inset(0px 0px 0px 0px round 12px)" }], { duration: 600, easing: EASE });
    setTimeout(() => { if (!inHall) { hall.hidden = true; hall.classList.remove("is-leaving"); } }, 240);
    $("aquaBack").focus({ preventScroll: true });
  }
  function toHall() {
    if (inHall) return;
    showHall(true);
    const win = hallTrack.querySelector(`.hall__win[data-tank="${cur}"]`);
    if (win) tank.animate([{ clipPath: "inset(0px 0px 0px 0px round 12px)" }, { clipPath: insetOf(win) }], { duration: 480, easing: EASE });
    food.forEach((p) => p.el.remove());
    food = [];
  }
  function buyTank() {
    const n = tankCount(), price = TANK_PRICES[n];
    if (n >= TANK_MAX) return;
    if (money() < price) return showNotice(_t("新しい水槽には {p} いります。", { p: yen(price) }));
    const now = Date.now();
    accrue(now);
    stats.spent += price;
    Sound.sfx("achat");
    stats.tanks.push({ full: 0.6, fullAt: now, fedAt: now, starved: 0, emptyAt: now, emptyRule: 1 });
    if (!Array.isArray(stats.tankDeco)) stats.tankDeco = ["port"];
    stats.tankDeco[n] = stats.sea || "port";
    save();
    renderCollection(catches, openDetail);
    renderHall();
    hallTrack.scrollTo({ left: leftOf(n) });
    const w = hallTrack.querySelector(`.hall__win[data-tank="${n}"]`);
    if (w) w.animate([{ transform: "scale(.6)", opacity: 0 }, { transform: "scale(1.06)", opacity: 1, offset: .7 }, { transform: "scale(1)" }], { duration: 650, easing: "cubic-bezier(.3,1.4,.5,1)" });
    showNotice(_t("水槽{n}ができました（{p}）。タップして魚を入れよう！", { n: n + 1, p: yen(price) }));
  }
  // 飾りつけ：開いている海を順番に
  function paint(t) {
    const open = SEAS.filter((x) => stats.seas.includes(x.id)).map((x) => x.id);
    const i = open.indexOf(decoOf(t));
    if (!Array.isArray(stats.tankDeco)) stats.tankDeco = ["port"];
    stats.tankDeco[t] = open[(i + 1) % open.length];
    save();
    const win = hallTrack.querySelector(`.hall__win[data-tank="${t}"]`);
    if (win) win.dataset.deco = decoOf(t);
    hallTick();
    if (win) win.querySelector(".hall__bed").innerHTML = floorSVG(decoOf(t));
    if (t === cur) { tank.dataset.deco = decoOf(t); setFloor(); }
  }
  hall.addEventListener("click", (e) => {
    const win = e.target.closest(".hall__win[data-tank]");
    const go = e.target.closest("[data-go]");
    const pt = e.target.closest("[data-paint]");
    if (pt) return paint(+pt.dataset.paint);
    const vis = e.target.closest(".hall__vis");
    if (vis) return jump(vis);
    if (e.target.closest("[data-buytank]")) return buyTank();
    const md = e.target.closest("[data-medal]");
    if (md) return medalTip(md);
    if (e.target.closest(".hall__case")) return medalTip(null);
    if (go) return hallTrack.scrollTo({ left: leftOf(+go.dataset.go), behavior: "smooth" });
    if (win) enterTank(+win.dataset.tank);
  });
  // 名前を変える：入力中は幅を合わせ、Enter か外をタップで決定
  // 名前をタップしたら全体を選ぶ：そのまま打てば新しい名前になる
  hall.addEventListener("focusin", (e) => { const n = e.target.closest(".hall__name"); if (n) setTimeout(() => n.select(), 0); });
  hall.addEventListener("input", (e) => { const n = e.target.closest(".hall__name"); if (n) n.style.width = nameW(n.value || " "); });
  hall.addEventListener("keydown", (e) => { const n = e.target.closest(".hall__name"); if (!n) return; if (e.key === "Enter") n.blur(); if (e.key === "Escape") { n.value = nameOf(+n.dataset.name); n.blur(); } e.stopPropagation(); });
  hall.addEventListener("focusin", (e) => { const n = e.target.closest(".hall__name"); if (n) n.select(); });
  hall.addEventListener("focusout", (e) => {
    const n = e.target.closest(".hall__name");
    if (!n) return;
    const t = +n.dataset.name, v = n.value.replace(/\s+/g, " ").trim().slice(0, 10);
    if (!Array.isArray(stats.tankNames)) stats.tankNames = [];
    const old = nameOf(t);
    stats.tankNames[t] = v && v !== _t("水槽{n}", { n: t + 1 }) ? v : "";
    if (nameOf(t) !== old) save();
    hallMap.querySelector(`[data-go="${t}"]`)?.setAttribute("aria-label", nameOf(t));
    setTimeout(hallTick, 0);
  });
  $("aquaBack").addEventListener("click", toHall);
  $("aquaFold").addEventListener("click", () => {
    const folded = root.classList.toggle("is-folded");
    $("aquaFold").setAttribute("aria-expanded", String(!folded));
    $("aquaFold").setAttribute("aria-label", folded ? _t("パネルを出す") : _t("パネルをたたむ"));
    select(null);
  });

  // ---------- パネル ----------

  // 海の札：魚の形。水槽に入っている種類 / その海の種類（全部そろうと +25%）
  let aquaSea = null;
  function seaTag(sea, on, done) {
    const fs = fishData.filter((x) => x.sea === sea.id && !x.grandpa);
    const n = fs.filter((x) => fishOf().some((a) => a.id === x.id)).length;
    const label = `${sea.name} ${n}/${fs.length}${done ? " ★" : ""}`;
    const w = Math.round(label.length * 12.5 + 44);
    return `<button type="button" class="seatag${on ? " is-on" : ""}" data-sea="${sea.id}" aria-pressed="${on}" title="${done ? _t("セット完成：入館料 +25%") : _t("この海の魚を全種類入れると入館料 +25%")}">
      <svg viewBox="0 0 ${w} 34" width="${w}" height="34" aria-hidden="true"><path d="M14 4h${w - 34}q8 13 0 26H14Q2 17 14 4z" fill="${sea.color}"/><path d="M${w - 20} 17l12-10v20z" fill="${sea.color}"/><circle cx="12" cy="13" r="2" fill="#fff"/>
      <text x="${(w - 20) / 2 + 6}" y="21.5" text-anchor="middle">${label}</text></svg></button>`;
  }
  // ふちの欠けた切符（ボタン・値段）
  function ticket(txt, cls) {
    return `<span class="ticket ${cls || ""}">${txt}</span>`;
  }

  function renderPanel() {
    root.querySelectorAll("[data-tab]").forEach((b) => b.classList.toggle("is-current", b.dataset.tab === tab));
    slot();
    const seas = $("aquaSets");
    seas.hidden = tab !== "fish";
    if (tab === "fish") {
      if (!aquaSea || !stats.seas.includes(aquaSea)) aquaSea = stats.sea || "port";
      const done = setsDone();
      seas.innerHTML = SEAS.filter((x) => stats.seas.includes(x.id)).map((x) => seaTag(x, x.id === aquaSea, done.includes(x))).join("");
    }
    const y = panel.scrollTop;
    panel.innerHTML = tab === "fish" ? fishPanel() : shopPanel();
    panel.scrollTop = y;
    placePop();
  }

  // 吹き出しは上に。上に場所がなければカードの下に
  // （吹き出しは「ぼよん」と大きくなりながら出るので、getBoundingClientRect ではなく、動かない大きさ offsetHeight で測る）
  function placePop() {
    const pop = panel.querySelector(".abub");
    if (!pop) return;
    const card = pop.parentElement.getBoundingClientRect(), pr = panel.getBoundingClientRect();
    // 上の海のタグ（パネルに重なっている）より下でないと見えない
    const seas = $("aquaSets");
    const sr = !seas.hidden && seas.getBoundingClientRect();
    const limit = Math.max(pr.top, sr && sr.bottom > pr.top && sr.top < pr.bottom ? sr.bottom : pr.top) + 4;
    const h = pop.offsetHeight + 8;
    if (card.top - h < limit) pop.classList.replace("abub--up", "abub--down");
    const bottom = pop.classList.contains("abub--down") ? card.bottom + h : card.bottom;
    if (bottom > pr.bottom) panel.scrollTop += bottom - pr.bottom + 10;
  }

  function fishPanel() {
    const list = fishData.filter((f) => f.sea === aquaSea && owned(f.id) > 0);
    if (!list.length) return `<p class="aqua__empty">${_t("この海の魚はまだいません。釣ってから来よう！")}</p>`;
    return list.map((f) => {
      const n = owned(f.id), t = inCur(f.id), open = openId === f.id;
      const sizes = bagOf(f.id).map((b, k) => (b[0] ? SIZES[k].name : "")).filter(Boolean).join(_t("・"));
      return `<div class="acard${open ? " is-open" : ""}">
        ${open ? sizeMenu(f) : ""}
        <button type="button" class="acard__main" data-pick="${f.id}" aria-expanded="${open}">
          <span class="acard__art" style="--c:${(SEAS.find((x) => x.id === f.sea) || SEAS[0]).color}">${fishSVG(f)}</span>
          <span class="acard__name">${f.name}<small>${_t("持っている {n} 匹", { n })}${_t("・")}${sizes}</small></span>
          ${t ? `<span class="acard__in" aria-label="${_t("水槽 {n} 匹", { n: t })}">${Array.from({ length: Math.min(t, 4) }, (_, k) => `<i style="--s:${11 - k * 2.5}px"></i>`).join("")}</span>` : ""}
        </button>
      </div>`;
    }).join("");
  }

  function onlySize(id) {
    return bagOf(id).findIndex((b) => b[0] > 0);
  }

  // 吹き出し：サイズごとに 入れる・出す・売る
  function sizeMenu(f) {
    const full = fishOf().length >= aquaMax();
    return `<div class="abub abub--up">${bagOf(f.id).map((b, s) => {
      if (!b[0]) return "";
      const t = inCur(f.id, s), free = b[0] - inTank(f.id, s);
      return `<div class="abub__row">
        <span class="abub__size">${SIZES[s].name} ×${b[0]}${t ? `<small>${_t("水槽 {n}", { n: t })}</small>` : ""}${free < b[0] - t ? `<small>${_t("ほかの水槽 {n}", { n: b[0] - t - free })}</small>` : ""}</span>
        <button type="button" data-in="${f.id}:${s}" ${free > 0 && !full ? "" : "disabled"}>${ticket(_t("入れる"), "ticket--in")}</button>
        <button type="button" data-out="${f.id}:${s}" ${t ? "" : "disabled"}>${ticket(_t("出す"), "ticket--out")}</button>
        <button type="button" data-sell="${f.id}:${s}" ${free > 0 ? "" : "disabled"}>${ticket(_t("売る {p}", { p: yen(sellPrice(f.id, s)) }), "ticket--sell")}</button>
      </div>`;
    }).join("")}</div>`;
  }

  function shopPanel() {
    syncBonus();
    const stored = stats.aquaItems.filter((it) => !it.placed);
    const card = (key, d, right, menu) => `<div class="acard${openId === key ? " is-open" : ""}">
      ${openId === key ? menu : ""}
      <button type="button" class="acard__main" data-open="${key}" aria-expanded="${openId === key}">
        <span class="acard__art acard__art--item">${itemSVG(d.id)}</span>
        <span class="acard__name">${d.name}${right.small ? `<small>${right.small}</small>` : ""}</span>
        ${right.price || ""}
      </button>
    </div>`;
    const now = bonusText(bonus());
    return `${now ? `<p class="aqua__bonus"><b>${_t("いまの効果")}</b>${now}</p>` : ""}
      ${stored.map((it) => {
        const d = SHOP_ITEMS.find((x) => x.id === it.id);
        return card("s" + it.uid, d, { small: _t("しまってある") },
          `<div class="abub abub--up"><div class="abub__row"><span class="abub__text">${bonusText(ITEM_BONUS[d.id] || {})}</span>
          <button type="button" data-place="${it.uid}">${ticket(_t("置く"), "ticket--in")}</button></div></div>`);
      }).join("")}
      ${SHOP_ITEMS.map((d) => {
        const have = stats.aquaItems.filter((it) => it.id === d.id).length;
        const price = itemPrice(d);
        const can = money() >= price;
        return card("b" + d.id, d, { small: have ? _t("持っている {n}", { n: have }) : "", price: ticket(yen(price), can ? "ticket--price" : "ticket--price is-off") },
          `<div class="abub abub--up"><div class="abub__row"><span class="abub__text">${bonusText(ITEM_BONUS[d.id] || {})}</span>
          <button type="button" data-buy="${d.id}" ${can ? "" : "disabled"}>${ticket(can ? _t("買う {p}", { p: yen(price) }) : _t("お金が足りない"), "ticket--in")}</button></div></div>`);
      }).join("")}`;
  }

  panel.addEventListener("click", (e) => {
    const pick = e.target.closest("[data-pick]");
    const opener = e.target.closest("[data-open]");
    const put = e.target.closest("[data-in]");
    const out = e.target.closest("[data-out]");
    const sell = e.target.closest("[data-sell]");
    const buy = e.target.closest("[data-buy]");
    const place = e.target.closest("[data-place]");
    const key = (el, name) => { const [id, s] = el.dataset[name].split(":"); return { id, s: +s }; };
    if (pick || opener) {
      const id = pick ? pick.dataset.pick : opener.dataset.open;
      openId = openId === id ? null : id;
      renderPanel();
      return;
    } else if (put) {
      const k = key(put, "in");
      if (fishOf().length >= aquaMax()) return showNotice(_t("水槽はいっぱいです（{n} 匹まで）。", { n: aquaMax() }));
      stats.aquaFish.push(withT(k));
    } else if (out) {
      const k = key(out, "out");
      removeFromTank(k.id, k.s);
    } else if (sell) {
      const k = key(sell, "sell");
      const f = fishData.find((x) => x.id === k.id);
      const price = sellFish(k.id, k.s);
      if (!price) return;
      Sound.sfx("piece");
      if (owned(k.id) < 1) openId = null;
      showNotice(_t("{fish}（{s}）を {p} で売りました。", { fish: f.name, s: SIZES[k.s].name, p: yen(price) }));
    } else if (buy) {
      const d = SHOP_ITEMS.find((x) => x.id === buy.dataset.buy);
      const price = itemPrice(d);
      if (money() < price) return;
      stats.spent += price;
      Sound.sfx("achat");
      const it = withT({ uid: uid++, id: d.id, x: 30 + Math.random() * 40, y: 80 + Math.random() * 12, flip: false, placed: true });
      stats.aquaItems.push(it);
      selected = it.uid;
      openId = null;
      showNotice(_t("{item}を買いました（{p}）。ドラッグで動かせます。", { item: d.name, p: yen(price) }));
    } else if (place) {
      const it = stats.aquaItems.find((x) => x.uid === +place.dataset.place);
      it.placed = true;
      withT(it);
      selected = it.uid;
      openId = null;
    } else {
      if (openId && !e.target.closest(".abub")) { openId = null; renderPanel(); }
      return;
    }
    save();
    renderCollection(catches, openDetail);
    renderTank();
    renderPanel();
    updateLife();
    select(selected);
  });

  $("aquaSets").addEventListener("click", (e) => {
    const b = e.target.closest("[data-sea]");
    if (!b) return;
    aquaSea = b.dataset.sea;
    openId = null;
    panel.scrollTop = 0;
    renderPanel();
  });

  function removeFromTank(id, s) {
    const i = stats.aquaFish.findIndex((x) => x.id === id && x.s === s && tOf(x) === cur);
    if (i >= 0) stats.aquaFish.splice(i, 1);
  }

  root.addEventListener("click", (e) => {
    const t = e.target.closest("[data-tab]");
    if (t) { tab = t.dataset.tab; openId = null; panel.scrollTop = 0; renderPanel(); }
    if (e.target.closest("[data-aqua-close]")) close();
  });

  addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || root.hidden) return;
    if (inHall) close(); else toHall();
  });
  addEventListener("resize", () => { if (!root.hidden) showTools(); });

  $("aquaBtn").addEventListener("click", () => open("fish"));
  // 灯台：水族館が「夜」のとき（自動なら本当の夜）だけ光る
  function updateLamp() {
    document.body.classList.toggle("lamp-on", lightTarget().night > 0.5);
  }
  updateLamp();
  setInterval(updateLamp, 60 * 1000);

  // ページを開いたときにも（水族館を開かなくても）確かめる
  setTimeout(() => { syncEmpty(); starve(); }, 0);

  return { open, close };
})();
