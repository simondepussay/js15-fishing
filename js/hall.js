// 水族館の廊下：メダル → 入口 → カフェ・ショップ → 広間 → ふれあい・写真 → 水槽。横に歩いて見る
//
// 記録やお金には さわらない。まわり（host）から「いまのようす」をもらって描き、したことを知らせるだけ：
//   host.state()  … { count, max, price, money, rate, seas, name, ups, ref, ready, guide, tanks, medals, quests }
//   host.light()  … { night, dusk }（0〜1）
//   host.enter(t) host.buyTank() host.rename(t, 名前) host.buyShop(id) host.setName(名前)
//   host.setQuests(q) host.claim(i) host.look() host.sfx(音, 大きさ) host.gong() host.close()
// だから iPhone アプリも 同じ廊下を使える（tools/export-data.mjs が hall.html にまとめる）
//
// 重くならないように：お客さんは 1人ずつ別の層で、動かすのは transform だけ。画面の外の人は止めて かくす

// お店：入館料がふえる（g）。sp はお客さんが立つ場所
const HALL_SHOPS = [
  { id: "cafe",     x: 820,  price: 80000,   g: 0.15, name: _t("カフェ"),           desc: _t("お客さんが ひと休みして、長くいてくれる"), sp: [[-50, 508], [14, 508], [66, 512]] },
  { id: "boutique", x: 1070, price: 250000,  g: 0.2,  name: _t("おみやげ屋"),       desc: _t("お客さんが ぬいぐるみを買って帰る"), sp: [[-58, 508], [4, 508], [62, 512]] },
  { id: "tactile",  x: 1690, price: 900000,  g: 0.25, name: _t("ふれあい水槽"),     desc: _t("ヒトデにさわれる。ウニにも、一回だけ"), sp: [[-92, 508], [-28, 520], [36, 520], [96, 508]] },
  { id: "photo",    x: 2010, price: 3000000, g: 0.3,  name: _t("海坊主と写真"),     desc: _t("顔を出して、はいチーズ。みんな さけぶ"), sp: [[0, 500]] },
];
const hallBonus = (ups) => 1 + HALL_SHOPS.reduce((a, u) => a + ((ups || []).includes(u.id) ? u.g : 0), 0);

const Hall = (() => {
  const { INK, s, plush, personSVG, V_FUNNY, GUESTS, guestSVG, staff, APPAREIL, TASSE, SEASONS, SHOPS } = HallArt;
  const X0 = -560, TANK0 = 2480, STEP = 450, HALLX = 1380, TICKET = 500;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  // お金：コンマなし、3けたごとに細いすきま。about は 上から3けたに切り下げ（¥117 813 → ¥117 000）
  const money = (n) => "¥" + String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, "\u202f");
  const about = (n) => { const p = 10 ** Math.max(0, Math.floor(Math.log10(Math.max(1, n))) - 2); return money(Math.floor(n / p + 1e-9) * p); };
  const secs = () => performance.now() / 1000;
  const nameW = (v) => `${Math.max(2.4, [...v].reduce((w, c) => w + (c.charCodeAt(0) > 255 ? 1.08 : 0.62), 0) + 0.4)}em`;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const fish = (id) => fishData.find((f) => f.id === id);
  const tankX = (t) => TANK0 + t * STEP;
  // 絵の中の id は、それを使う <svg> が消えても残るように 1か所（defs）にまとめる
  const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    <linearGradient id="hcol"><stop offset="0" stop-color="#FFF9EC"/><stop offset=".45" stop-color="#E6DCCB"/><stop offset="1" stop-color="#9E977F"/></linearGradient>
    <radialGradient id="hpool"><stop offset="0" stop-color="currentColor" stop-opacity=".6"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></radialGradient>
    <radialGradient id="hlamp"><stop offset="0" stop-color="#FFE7A8" stop-opacity=".5"/><stop offset="1" stop-color="#FFE7A8" stop-opacity="0"/></radialGradient>
    <linearGradient id="hsun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE2B8" stop-opacity=".38"/><stop offset="1" stop-color="#FFE2B8" stop-opacity="0"/></linearGradient>
    <linearGradient id="hj" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7EC3EE"/><stop offset="1" stop-color="#E6F6FB"/></linearGradient>
    <linearGradient id="hn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0E1A45"/><stop offset="1" stop-color="#34508C"/></linearGradient>
  </defs></svg>`;

  let host, root, track, world, map, rain;
  let look = 210, laid = 0; // look：いま見ているところ（画面の大きさが変わっても保つ）、laid：前に並べたときの幅
  let S = null, u = 1, X1 = 3240, top0 = 0, on = false;
  let actors = [], piece = null, season = "", forced = null, bits = [], taps = 0, last = 0, stopClock = 0;
  const $ = (q) => root.querySelector(q);
  const sfx = (n, v) => host.sfx(n, v);

  // ---------- 季節 ----------
  const LUNAR = { 2027: "02-06", 2028: "01-26", 2029: "02-13", 2030: "02-03", 2031: "01-23", 2032: "02-11", 2033: "01-31", 2034: "02-19", 2035: "02-08", 2036: "01-28" };
  function seasonOf(d) {
    const k = (d.getMonth() + 1) * 100 + d.getDate();
    if (k >= 1231 || k <= 103) return "nouvelan";
    const l = LUNAR[d.getFullYear()];
    if (l) { const n = (d - new Date(`${d.getFullYear()}-${l}T00:00:00`)) / 86400000; if (n >= 0 && n < 7) return "lunaire"; }
    if (k >= 320 && k <= 412) return "sakura";
    if (k >= 701 && k <= 815) return "ete";
    if (k >= 922 && k <= 1014) return "automne";
    if (k >= 1024 && k <= 1101) return "halloween";
    if (k >= 1201 && k <= 1226) return "noel";
    return "";
  }
  const PIECE_NAME = { halloween: _t("大なべ"), noel: _t("クリスマスツリー"), nouvelan: _t("年越しの時計"), lunaire: _t("おどる獅子"), ete: _t("アイス屋さん"), sakura: _t("桜の木"), automne: _t("落ち葉の山") };
  // 季節のあいさつは、世界のことばで
  const WORDS = {
    halloween: [_t("おかしをくれなきゃ 魚をもらうぞ！"), _t("ばあ！ …ごめん、くせで。"), _t("これ イカ？ 大好き。"), _t("仮装？ これが ほんとの姿だよ。")],
    noel: [_t("魚のほうが あったかそう。"), _t("サンタさんに マグロをたのんだ。"), _t("はっくしょん！"), "Merry Christmas!", "¡Feliz Navidad!", "Joyeux Noël !"],
    nouvelan: ["Happy New Year!", "Bonne année !", "¡Feliz año nuevo!", "Frohes neues Jahr!", "明けましておめでとう！", "새해 복 많이 받으세요!", "新年快乐！"],
    lunaire: ["新年快乐！", "새해 복 많이 받으세요!", "Chúc mừng năm mới!", "Happy Lunar New Year!", _t("魚は えんぎがいいんだ。")],
    ete: [_t("やっと すずしい！"), _t("エビ味を ひとつください。"), _t("片面だけ 日焼けした。"), _t("この中で 泳いでもいい？")],
    sakura: [_t("お茶に 花びらが。かんぺき。"), _t("花を見にきた。あと おやつ。"), _t("お花見だ！ おにぎり だれ持ってる？"), _t("はくしょん。花粉です。")],
    automne: [_t("いま 足もとで カサッていった。"), _t("スープ？ どこ？ いま行く。"), _t("マフラーに 口を食べられた。"), _t("木も 服をぬぐんだね。")],
  };
  const TREAT = { halloween: "bonbon", noel: "neige", nouvelan: "conf", lunaire: "or", ete: "glace", sakura: "petale", automne: "feuille" };

  // ---------- せりふ ----------
  const WHO = {
    chef:    { n: _t("すし職人"),       q: _t("{fish}を ひとつ！ …見るだけです。見るだけ。ほんとに。"), no: _t("{fish}が いない。静かに 包丁をしまいます。") },
    sumo:    { n: _t("おすもうさん"),   q: _t("{fish}が見たい。おなかの大きさで 勝負する。"), no: _t("このために おやつを ぬいたのに。おやつを！") },
    chat:    { n: _t("ねこ"),           q: _t("ニャー。{fish}。ニャー。（もう ナプキンをつけている）"), no: _t("ニャー。（やく：うそつき）") },
    fantome: { n: _t("おばけ"),         q: _t("{fish}を見ないまま 死んでしまった。それだけが 心のこり。"), no: _t("待てるよ、永遠に。でも すねる。") },
    kappa:   { n: _t("ふつうの人間"),   q: _t("わたしのような ごくふつうの人間は、{fish}が見たいです。"), no: _t("われわれ ふつうの人間は、がっかりです。ゴボッ。") },
    pirate:  { n: _t("海賊"),           q: _t("{fish}を見せろ。そしたら この木の足をやる！"), no: _t("{fish}が いないだと？ 板の上を歩け！") },
    photo:   { n: _t("カメラマン"),     q: _t("{fish}を 横顔で。まばたきは なしでお願いします。"), no: _t("ガラスの写真が 400枚。ガラスだけの。") },
    star:    { n: _t("スター"),         q: _t("{fish}と わたしの ツーショット。ファンが 泣くわ。"), no: _t("からっぽの水槽を ファンに見られた。はずかしい。") },
  };
  const GRUMBLE = [_t("きっぷ。きっぷ。きっぷ……"), _t("つばさがあるのに、はんこを押してる。"), _t("給料が魚？ 求人に書いてあったよ！"), _t("つぎの休みは 2031年。"), _t("いいえ、わたしは 展示じゃありません。"), _t("5年も勉強した。流氷を。"), _t("笑ってていいですよ。こっちは 仕事中。"), _t("上司に クールでいろと言われた。")];
  const SAY = {
    cafe: [_t("おいしい！"), _t("海そうの味がする。"), _t("カニ…クリーム？"), _t("ありがとう！")],
    boutique: [_t("これください！"), _t("名前は ジェラール。"), _t("コレクションに ひとつ。")],
    tactile: [_t("ふにゃふにゃ！"), _t("いたっ。ウニだ。"), _t("あくしゅしてくれた！"), _t("あはは！")],
    shoot: [_t("笑って！"), _t("「プランクトン」って言って！"), _t("うごかないで！")],
    shot: [_t("目、つぶっちゃった！"), _t("がくに入れよう。"), _t("いちばん いい角度。")],
    any: [_t("おお！"), _t("いま 目が合った。"), _t("しーっ、ねてる。"), _t("あしたも来よう。"),
      _t("まばたき、しないね！"), _t("あの子、わたしに にてる。"), _t("うちの おふろより 広い。"), _t("あんなふうに およぎたい。"), _t("しゃしん、ぶれた！"), _t("なにを 食べるのかな？"), _t("いま 手をふってくれた！"), _t("名前、つけていい？"), _t("ガラスに はなが くっついた。"), _t("かくれるの、うまいなあ。"), _t("はやい！ もういない！"), _t("これで 3周目です。"), _t("おなかが すいてきた。ごめん。"), _t("ずっと 見ていられる。"), _t("へんな顔！ すき！"), _t("あわを かぞえてた。412。"), _t("出口、どっちだっけ？"), _t("うちの ねこには ないしょ。"), _t("だれが そうじしてるの？"), _t("いま、ため息ついた？"), _t("わたしも 釣りざおが ほしいなあ。"), _t("きっぷ売り場で 竿も 買えるの？"), _t("帰りに 竿を 買っちゃおうかな。")],
    ice: [_t("バニラ！"), _t("いちご！"), _t("いわし！"), _t("ダブルで！")],
  };

  // ---------- 置く ----------
  // 廊下の座標（高さ 600）で置く箱。--u が画面での大きさ
  const at = (x, y, w, h) => `--x:${x - X0};--y:${y};--w:${w};--h:${h}`;
  const art = (x, y, w, h, body, cls = "", attr = "") => `<svg class="hbox ${cls}" style="${at(x, y, w, h)}" viewBox="${x} ${y} ${w} ${h}" ${attr} aria-hidden="true">${body}</svg>`;

  const column = (x) => `<rect x="${x - 17}" y="40" width="34" height="432" fill="url(#hcol)" ${s()}/><rect x="${x - 25}" y="456" width="50" height="18" rx="4" fill="#D8CDB8" ${s()}/><rect x="${x - 25}" y="34" width="50" height="16" rx="4" fill="#D8CDB8" ${s()}/><path d="M${x + 25} 474 h70 l44 40 h-78z" fill="#0B1A33" opacity=".2"/>`;
  const pool = (x, w, c) => `<ellipse cx="${x}" cy="520" rx="${w}" ry="42" fill="url(#hpool)" style="color:${c}"/>`;

  function backSVG(n) {
    const L = X1 - X0, cols = [620, 2235];
    for (let i = 0; i < n; i++) cols.push(tankX(i) + STEP / 2);
    const lines = Array.from({ length: Math.ceil(L / 110) + 1 }, (_, i) => X0 + i * 110);
    return `<path d="${Array.from({ length: Math.ceil(L / 90) }, (_, i) => `M${X0 + i * 90} -400V474`).join("")}" stroke="#fff" stroke-width="2" opacity=".035"/>
      <path d="${lines.map((x) => `M${x} 474L${HALLX + (x - HALLX) * 1.3} 900`).join("")}M${X0} 500H${X1}M${X0} 540H${X1}M${X0} 602H${X1}M${X0} 700H${X1}" ${s(1.6)} opacity=".22" fill="none"/>
      <rect x="${X0 - 20}" y="462" width="${L + 40}" height="14" fill="#F3EDE2" ${s()}/><rect x="${X0 - 20}" y="20" width="${L + 40}" height="18" fill="#F3EDE2" ${s()}/>
      ${pool(HALLX, 230, "#7FE3EA")}${Array.from({ length: n }, (_, i) => pool(tankX(i), 230, "#7FE3EA")).join("")}
      ${cols.map(column).join("")}`;
  }
  const STARS = Array.from({ length: 16 }, (_, i) => `<circle cx="${90 + (i * 61) % 244}" cy="${196 + (i * 37) % 120}" r="${(1.2 + (i % 3) * 0.6).toFixed(1)}" fill="#fff"/>`).join("");
  const DOOR = "M82 464 V262 A128 88 0 0 1 338 262 V464Z";
  const doorSVG = `<path class="h-sun" d="M70 474 H360 L520 640 H0Z" fill="url(#hsun)"/>
    <rect x="62" y="150" width="296" height="314" rx="14" fill="#F3EDE2" ${s()}/><clipPath id="hdoor"><path d="${DOOR}"/></clipPath>
    <g clip-path="url(#hdoor)"><rect x="80" y="170" width="262" height="300" fill="url(#hj)"/><circle cx="270" cy="232" r="21" fill="#FFE07A" ${s(2)}/><path d="M104 256 q4 -16 20 -13 q10 -14 24 0 q16 -2 15 13z" fill="#fff"/>
      <g class="h-night"><rect x="80" y="170" width="262" height="300" fill="url(#hn)"/>${STARS}<path d="M278 208 a22 22 0 1 0 17 36 a18 18 0 1 1 -17 -36z" fill="#FFE9A8" ${s(2)}/></g>
      <rect x="80" y="374" width="262" height="60" fill="#4FA9C9"/><path d="M80 376 q16 -6 32 0 t32 0 t32 0 t32 0 t32 0 t32 0 t32 0 t32 0" stroke="#fff" stroke-width="3" fill="none" opacity=".8"/><rect x="80" y="420" width="262" height="50" fill="#E9D6B3"/>
      <path d="M120 372 h42 l-7 11 h-28z" fill="#FF7A59" ${s()}/><path d="M140 370 v-32 l20 28z" fill="#fff" ${s()}/><rect class="h-shade" x="80" y="372" width="262" height="100" fill="#0E1A45"/></g>
    <path d="M210 176 V464 M82 300 H338" ${s(5)}/><path d="${DOOR}" fill="none" ${s(5)}/><path d="M196 370 v26 M224 370 v26" stroke="#F5B82E" stroke-width="6" stroke-linecap="round"/>`;
  const ticketSVG = `<path d="M-72 0 h150 l52 32 h-160z" fill="#0B1A33" opacity=".24"/><rect x="-72" y="-170" width="144" height="170" rx="10" fill="#2BA3AA" ${s()}/><rect x="-58" y="-140" width="116" height="74" rx="8" fill="#16324F" ${s()}/>
    <g data-staff="ticket"><g transform="translate(0 4)">${V_FUNNY[7].s}${V_FUNNY[7].fr}<path d="M9 5 Q20 -9 31 5Z" fill="#F5B82E" ${s(1.6)}/><path d="M7 5 H33" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><text class="zz" x="30" y="-2" font-size="13" font-weight="900" fill="#fff" opacity="0">z z</text></g></g>
    <rect x="-80" y="-70" width="160" height="18" rx="6" fill="#F3EDE2" ${s()}/><rect x="-72" y="-52" width="144" height="52" fill="#24808A" ${s()}/><g transform="rotate(-8 0 -26)"><path d="M-34 -40 H34 V-32 A6 6 0 0 0 34 -20 V-12 H-34 V-20 A6 6 0 0 0 -34 -32Z" fill="#F5B82E" ${s()}/><path d="M14 -38 V-14" ${s(2)} stroke-dasharray="3 5"/><path d="M-20 -26 q9 -9 18 0 q-9 9 -18 0 M-3 -26 l8 -6 v12z" fill="#fff" ${s(1.8)}/></g>
    <path d="M-84 -170 H84 L66 -194 H-66Z" fill="#F5B82E" ${s()}/>
    <path d="M-44 -194 v-10 M44 -194 v-10" ${s(3)}/><rect x="-60" y="-250" width="120" height="46" rx="10" fill="#F9F6EC" ${s()}/><path d="M-46 -214 L22 -240" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M-46 -214 L22 -240" stroke="#D9B25F" stroke-width="3.4" stroke-linecap="round"/><path d="M-46 -214 l15 -5.8" stroke="#8B5A33" stroke-width="4" stroke-linecap="round"/><path d="M22 -240 Q34 -240 34 -229" fill="none" ${s(1.8)}/><path d="M26 -221 q8 -9 15 0 l6 -5 v10 l-6 -5 q-7 9 -15 0z" fill="#FF7A59" ${s(2)}/>`;
  const domeSVG = `<circle cx="${HALLX}" cy="150" r="330" fill="url(#hlamp)"/><path d="M${HALLX - 210} 38 A210 118 0 0 0 ${HALLX + 210} 38Z" fill="#8FC8D8" ${s()}/><path class="h-dome" d="M${HALLX - 210} 38 A210 118 0 0 0 ${HALLX + 210} 38Z" fill="#14235A"/>
    <path d="M${HALLX - 140} 38 A140 108 0 0 0 ${HALLX + 140} 38 M${HALLX - 70} 38 A70 116 0 0 0 ${HALLX + 70} 38 M${HALLX} 38 V154 M${HALLX - 186} 92 H${HALLX + 186}" fill="none" ${s(2.4)} opacity=".5"/><ellipse cx="${HALLX + 20}" cy="500" rx="170" ry="26" fill="#0B1A33" opacity=".25"/>`;
  const baseSVG = `<rect x="${HALLX - 116}" y="152" width="232" height="28" rx="8" fill="#F3EDE2" ${s()}/><path d="M${HALLX - 124} 454 H${HALLX + 124} L${HALLX + 146} 492 H${HALLX - 146}Z" fill="#F3EDE2" ${s()}/><path d="M${HALLX - 146} 492 H${HALLX + 146} V504 H${HALLX - 146}Z" fill="#C9B89A" ${s()}/><path d="M${HALLX - 114} 476 q14 -13 28 0${" t28 0".repeat(7)}" fill="none" stroke="#5BC7CD" stroke-width="5" stroke-linecap="round"/>`;
  const cylinder = () => `<div class="hbox hcyl" style="${at(HALLX - 100, 176, 200, 280)}">${["maiwashi", "madai", "kakurekumanomi", "katsuo", "nanyouhagi", "tsunodashi"].map((id, i) => `<span style="top:${8 + i * 14}%;animation-delay:-${(i * 2.1).toFixed(1)}s">${fishSVG(fish(id))}</span>`).join("")}<i></i></div>`;

  // ---------- 水槽の窓 ----------
  function miniFish(t) {
    return t.fish.slice(0, 10).map((a, i) => {
      const f = fish(a.id);
      if (!f) return "";
      const w = Math.max(26, Math.min(130, 9 * Math.sqrt(a.cm)));
      const y = 12 + ((i * 29) % 52), d = 7 + ((i * 13) % 9);
      return `<span class="hall__fish" style="--y:${y}%;--w:calc(${w.toFixed(1)}px * max(1, var(--u)));--d:${d}s;--delay:-${(i * 2.3) % d}s;--x0:${4 + (i * 7) % 18}cqw;--x1:calc(${78 - (i * 5) % 20}cqw - var(--w))"><span>${fishSVG(f)}</span></span>`;
    }).join("");
  }
  // 水槽に置いた飾りを同じ位置で見せる（大きさは水槽の幅に合わせて縮める）
  const miniDeco = (t) => t.items.map((it) => {
    const def = SHOP_ITEMS.find((d) => d.id === it.id);
    if (!def) return "";
    const y = Math.max(HallArt.FLOOR_MIN, it.y), w = (def.w * (0.5 + 0.7 * (y / 100)) / (S.ref || 1000)) * 100;
    return `<span class="hall__deco" style="left:${it.x}%;top:${y}%;width:${w.toFixed(2)}cqw;z-index:${Math.round(it.y)};--flip:${it.flip ? -1 : 1}">${itemSVG(it.id)}</span>`;
  }).join("");
  const seaOf = (id) => SEAS.find((x) => x.id === id) || SEAS[0];
  function plate(i) {
    const t = S.tanks[i];
    return `<div class="hall__plate" data-plate="${i}"><input class="hall__name" data-name="${i}" value="${esc(t.name)}" maxlength="10" spellcheck="false" autocomplete="off" enterkeyhint="done" style="width:${nameW(t.name)}" aria-label="${esc(_t("{name}の名前を変える", { name: t.name }))}" title="${_t("タップして名前を変える")}"><span class="hall__count">${t.fish.length} / ${t.cap}</span>${t.sets ? `<span class="hall__set" title="${_t("セット完成：この水槽の入館料 +{n}%", { n: t.sets * 25 })}">${"★".repeat(t.sets)}</span>` : ""}${t.hungry ? `<span class="hall__hungry">${_t("おなかすいた")}</span>` : ""}</div>`;
  }
  const inWin = (t) => `<i class="hall__bed">${HallArt.floorSVG(t.deco)}</i>${miniDeco(t)}${t.fish.length ? miniFish(t) : `<span class="hall__empty">${_t("まだ魚がいません")}</span>`}<i class="hall__shine"></i>`;
  function room(i) {
    const t = S.tanks[i], x = tankX(i);
    return `<div class="hbox hall__room" data-room="${i}" style="${at(x - 190, 78, 380, 352)}"><button type="button" class="hall__win" data-tank="${i}" data-deco="${t.deco}" aria-label="${esc(_t("{name}を大きく見る（{n}匹）", { name: t.name, n: t.fish.length }))}">${inWin(t)}</button>${plate(i)}</div>`;
  }
  function nextRoom() {
    const can = S.money >= S.price;
    return `<div class="hbox hall__room" data-room="${S.count}" style="${at(tankX(S.count) - 190, 78, 380, 352)}"><div class="hall__win hall__lock"><button type="button" class="hall__buy" data-buytank ${can ? "" : 'aria-disabled="true"'}><span>${_t("新しい水槽")}</span><b>${money(S.price)}</b>${can ? "" : `<small>${_t("お金が足りない")}</small>`}</button></div><div class="hall__plate"><b>${_t("水槽{n}", { n: S.count + 1 })}</b><span class="hall__count">${_t("まだない")}</span></div></div>`;
  }

  // ---------- メダルのショーケース ----------
  const SEEN_KEY = "tsuri-medals-seen";
  function showcase() {
    let seen = null;
    try { seen = localStorage.getItem(SEEN_KEY); } catch (_) {}
    const old = new Set((seen || "").split(",")), mine = S.medals.filter((m) => m.on);
    try { localStorage.setItem(SEEN_KEY, ["_", ...mine.map((m) => m.id)].join(",")); } catch (_) {}
    const disc = (m) => `<button type="button" class="case__m${m.on ? " is-on" : ""}${m.on && seen !== null && !old.has(m.id) ? " is-new" : ""}" data-medal="${m.id}" aria-label="${esc(m.on ? m.name : _t("まだもらっていない"))}"><i style="--c:${m.c}">${m.on ? m.k : "?"}</i></button>`;
    const row = (a) => `<div class="case__row">${a.map(disc).join("")}</div><i class="case__shelf"></i>`;
    return `<div class="hbox hall__case" style="${at(-455, 60, 400, 414)}"><div class="case__box"><div class="case__tip" aria-live="polite"></div>
      <b class="case__plate">${_t("メダル {n} / {all}", { n: mine.length, all: S.medals.length })}</b>
      <div class="case__glass">${row(S.medals.slice(0, 8))}${row(S.medals.slice(8))}<i class="case__shine"></i></div><i class="case__base"></i></div></div>`;
  }
  function medalTip(btn) {
    const tip = $(".case__tip");
    root.querySelectorAll(".case__m.is-sel").forEach((b) => b.classList.remove("is-sel"));
    if (!btn || tip.dataset.id === btn.dataset.medal) { tip.classList.remove("is-on"); tip.dataset.id = ""; return; }
    const m = S.medals.find((x) => x.id === btn.dataset.medal);
    btn.classList.add("is-sel");
    tip.dataset.id = m.id;
    tip.innerHTML = `<b>${esc(m.on ? m.name : "???")}</b><span>${esc(m.on ? m.desc : _t("まだもらっていない"))}</span>`;
    tip.classList.remove("is-on"); void tip.offsetWidth; tip.classList.add("is-on");
  }

  // ---------- お店 ----------
  const has = (id) => S.ups.includes(id);
  function shop(U, fresh) {
    const b = has(U.id), box = [U.x - 175, 236, 350, 264];
    const drawn = `<g transform="translate(${U.x} 474)"><ellipse cx="0" cy="3" rx="125" ry="13" fill="#0B1A33" opacity=".28"/>${SHOPS[U.id]}</g>`;
    return `<div class="hall__shop${b ? "" : " is-off"}${fresh ? " is-fresh" : ""}" data-shop="${U.id}">${art(...box, drawn)}
      <button type="button" class="hbox hall__up" data-up="${U.id}" style="${at(U.x - 105, 280, 210, 194)}" aria-label="${esc(U.name)}">${b ? "" : `<i>+</i><b>${money(U.price)}</b>`}</button></div>`;
  }

  // ---------- 全部を描く ----------
  function render() {
    S = host.state();
    const rooms = S.count + (S.count < S.max ? 1 : 0);
    X1 = tankX(rooms - 1) + 310;
    world.innerHTML = DEFS + art(X0, 0, X1 - X0, 600, backSVG(rooms), "hall__back") + `<svg class="hbox hall__deck" style="${at(X0, 0, X1 - X0, 600)}" viewBox="${X0} 0 ${X1 - X0} 600" aria-hidden="true"></svg>`
      + showcase() + art(0, 140, 520, 500, doorSVG, "hall__door") + `<button type="button" class="hbox hall__sign" data-sign style="${at(62, 82, 296, 60)}"></button>`
      + art(TICKET - 95, 206, 230, 304, `<g transform="translate(${TICKET} 474)">${ticketSVG}</g>`) + `<button type="button" class="hbox hall__tap" data-ticket style="${at(TICKET - 80, 224, 160, 250)}" aria-label="${_t("きっぷ売り場")}"></button>`
      + art(HALLX - 330, 0, 660, 540, domeSVG) + cylinder() + art(HALLX - 150, 148, 300, 360, baseSVG)
      + HALL_SHOPS.map((U) => shop(U)).join("") + S.tanks.map((_, i) => room(i)).join("") + (S.count < S.max ? nextRoom() : "")
      + `<i class="hall__flash hbox" style="${at(1670, 120, 800, 600)}"></i><div class="hall__voice" style="${at(TICKET, 318, 0, 0)}"></div>`;
    sign();
    $(".hall__gain").hidden = !S.ready; // はじめての案内のあいだは、カメの吹き出しの場所
    map.innerHTML = [["-255", "is-case", _t("メダル"), "★"], ["210", "is-door", _t("入口"), ""], ["945", "is-shop", _t("カフェとおみやげ"), ""], [HALLX, "is-dome", _t("広間"), ""], ["1850", "is-star", _t("ふれあいと写真"), ""]]
      .map(([x, c, n, k]) => `<button type="button" class="${c}" data-go="${x}" aria-label="${esc(n)}" title="${esc(n)}">${k}</button>`).join("")
      + S.tanks.map((t, i) => `<button type="button" data-go="${tankX(i)}" data-goto="${i}" aria-label="${esc(t.name)}" title="${esc(t.name)}"></button>`).join("")
      + (S.count < S.max ? `<button type="button" class="is-buy" data-go="${tankX(S.count)}" aria-label="${_t("新しい水槽")}">+</button>` : "");
    quests();
    people();
    gain();
    setSeason(forced ?? seasonOf(new Date()));
    lay();
    lamp();
  }
  function sign() {
    const n = S.name || _t("＿＿＿水族館"), w = [...n].reduce((a, c) => a + (c.charCodeAt(0) > 0x2E80 ? 1 : 0.6), 0);
    const el = $(".hall__sign");
    el.innerHTML = `<span style="font-size:calc(var(--u) * ${Math.min(27, 258 / Math.max(5, w)).toFixed(1)}px)">${esc(n)}</span>`;
    el.setAttribute("aria-label", _t("水族館の名前を変える（いま：{name}）", { name: n }));
  }
  function gain(up) {
    const el = $(".hall__gain");
    const html = `<span>${_t("入館料")} <b>${about(S.rate)}</b> ${_t("／1時間")}</span><span>${_t("合計")} <b>${about(S.money)}</b></span>`;
    if (el.dataset.h !== html) { el.dataset.h = html; el.innerHTML = html; }
    if (up) { el.classList.remove("is-up"); void el.offsetWidth; el.classList.add("is-up"); }
  }
  function lay() {
    if (!root || root.hidden) return;
    const w = root.clientWidth, h = root.clientHeight;
    if (!w || !h) return; // まだ画面に出ていない：大きさが決まったら resize でもう一度
    const head = 38 + parseFloat(getComputedStyle($(".hall__head")).paddingTop); // アプリでは 上のノッチのぶん下げる
    u = Math.min((h - head) / 600, w / 400);
    top0 = head + (h - head - 600 * u) * 0.4;
    root.style.setProperty("--u", u.toFixed(4));
    root.style.setProperty("--floor", `${(top0 + 474 * u).toFixed(1)}px`);
    root.style.setProperty("--ps", Math.max(0.94, Math.min(1.6, u)).toFixed(2));
    world.style.cssText = `width:${((X1 - X0) * u).toFixed(1)}px;top:${top0.toFixed(1)}px;height:${600 * u}px`;
    track.scrollLeft = (look - X0) * u - w / 2;
    laid = w;
    actors.forEach(put);
    if (piece) put(piece);
    mapOn();
  }
  const goTo = (x, smooth) => { if (!smooth) look = x; if (track.clientWidth) track.scrollTo({ left: (x - X0) * u - track.clientWidth / 2, behavior: smooth ? "smooth" : "instant" }); };
  // はじめての案内の矢印：いちばん近い水槽の上に。水槽が画面の外なら、はしで「こっち」と横を向く（タップでそこへ）
  let aim = 0;
  function pointAt() {
    const el = $(".hall__guide");
    el.hidden = !S || !S.guide || !track.clientWidth;
    if (el.hidden) return;
    const w = track.clientWidth, at = (i) => (tankX(i) - X0) * u - track.scrollLeft;
    aim = S.tanks.reduce((b, _, i) => (Math.abs(at(i) - w / 2) < Math.abs(at(b) - w / 2) ? i : b), 0);
    const win = $(`.hall__win[data-tank="${aim}"]`);
    if (!win) { el.hidden = true; return; }
    const r = win.getBoundingClientRect(), y0 = root.getBoundingClientRect().top, x = at(aim), side = x < 40 ? -1 : x > w - 40 ? 1 : 0;
    el.classList.toggle("is-side", !!side);
    el.style.setProperty("--turn", side ? `${side * -90}deg` : "0deg");
    el.style.left = `${side ? (side < 0 ? 34 : w - 34) : x}px`;
    el.style.top = `${side ? r.top - y0 + r.height * 0.45 : r.top - y0 + 26}px`;
  }
  function mapOn() {
    if (!track.clientWidth) return;
    pointAt();
    const x = (track.scrollLeft + track.clientWidth / 2) / u + X0;
    if (laid === track.clientWidth) look = x;
    let best = null, d = 1e9;
    map.querySelectorAll("[data-go]").forEach((b) => { const k = Math.abs(+b.dataset.go - x); if (k < d) { d = k; best = b; } });
    if (!best || best.classList.contains("is-on")) return;
    map.querySelectorAll(".is-on").forEach((b) => b.classList.remove("is-on"));
    best.classList.add("is-on");
    map.scrollTo({ left: best.offsetLeft - map.clientWidth / 2, behavior: "smooth" });
  }

  // ---------- 注文：1日3つ ----------
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
  // 新しい注文を出すか：日付が進んだときだけ。時差で1日先のリストは、そのまま使う
  const stale = (q) => { if (!q) return true; const n = (s) => { const [y, m, d] = String(s).split("-"); return Date.UTC(y, m - 1, d) / 864e5; }, d = n(today()) - n(q.day); return !(d === 0 || d === -1); };
  const shown = (id) => S.tanks.some((t) => t.fish.some((a) => a.id === id));
  function quests() {
    if (!S.ready || !stale(S.quests)) return;
    const last = S.quests ? S.quests.list.map((q) => q.f) : []; // 前の日と同じ魚は、なるべく出さない
    const open = SEAS.map((x) => x.id).filter((id) => S.seas.includes(id)), used = [];
    const who = Object.keys(WHO).sort(() => Math.random() - 0.5).slice(0, 3);
    // 1つめは いちばん新しい海から、2つめは もう展示している魚、3つめは どこからでも
    const list = ["new", "shown", "any"].map((kind, i) => {
      let P = fishData.filter((f) => open.includes(f.sea) && !f.grandpa && !used.includes(f.id));
      const N = P.filter((f) => !last.includes(f.id));
      if (N.length) P = N;
      const E = P.filter((f) => shown(f.id));
      if (kind === "shown" && E.length) P = E;
      else {
        const rest = P.filter((f) => !shown(f.id));
        if (rest.length) P = rest;
        if (kind === "new") { const L = P.filter((f) => f.sea === open[open.length - 1]); if (L.length) P = L; }
        const r = Math.random(), R = r < 0.4 ? "COMMON" : r < 0.75 ? "UNCOMMON" : r < 0.95 ? "RARE" : "LEGENDARY", Q = P.filter((f) => f.rarity === R);
        if (Q.length) P = Q;
      }
      const f = pick(P);
      used.push(f.id);
      return { w: who[i], f: f.id, g: Math.max(500, Math.round((f.value * 3) / 100) * 100) };
    });
    S.quests = { day: today(), list };
    host.setQuests(S.quests);
  }
  const line = (k, q) => { const m = WHO[q.w][k].replace("{fish}", fish(q.f).name); return m[0].toUpperCase() + m.slice(1); };
  function card(i, mad) {
    const q = S.quests.list[i], f = fish(q.f);
    sheet(`<div class="hsheet__who"><svg viewBox="-6 -14 54 82" aria-hidden="true">${guestSVG(q.w)}${mad ? `<path d="M34 -6 l6 -5 M37 0 l8 -2 M30 -9 l2 -6" stroke="#D8342B" stroke-width="2.6" stroke-linecap="round"/>` : ""}</svg><div><h3>${esc(WHO[q.w].n)}</h3><p${mad ? ' class="is-mad"' : ""}>${esc(line(mad ? "no" : "q", q))}</p></div></div>
      <div class="hsheet__fish">${fishSVG(f)}<span><b>${esc(f.name)}</b><small>${esc(seaOf(f.sea).name)}　${"★".repeat(RARITY[f.rarity].stars)}</small><small>${_t("お礼")} <b>${money(q.g)}</b></small></span></div>`
      + buttons(mad ? [["shut", _t("ごめんなさい…")]] : [["shut", _t("あとで")], ["done", _t("はい、どうぞ！"), i]]));
  }
  function give(i) {
    const q = S.quests.list[i], o = actors.find((a) => a.q === i);
    if (q.ok) return sheet();
    if (!shown(q.f)) { sfx("miss", 0.7); if (o) hop(o); return card(i, true); }
    q.ok = 1;
    host.claim(i, q.g);
    S = host.state();
    sheet();
    gain(true);
    sfx("medaille", 0.6); sfx("piece", 0.6);
    if (!o) return;
    hop(o);
    const b = o.el.querySelector(".hall__want");
    if (b) { b.className = "hall__love"; b.textContent = "♥"; }
    setTimeout(() => { o.q = null; o.stop = false; o.y0 = 512; o.back = true; b?.remove(); }, 2600);
  }

  // ---------- お客さん ----------
  const strip = (svg) => svg.replace(/^<svg[^>]*>|<\/svg>$/g, "");
  function hat(o) {
    if (!season || (o.id === "fantome" && !["noel", "halloween"].includes(season))) return "";
    const H = SEASONS[season].hats, kid = o.kid && !o.id;
    return `<g transform="translate(0 ${kid ? 22 : 8}) scale(${kid ? 0.72 : 1}) translate(${kid ? 7.8 : 0} 0)">${H[o.n % H.length]}</g>`;
  }
  const dress = (o) => { o.el.querySelector(".cost").innerHTML = hat(o); };
  // お客さんの数は 入館料に合わせる：¥40 で 3人、¥1000 で 8人、¥10万 で 15人、¥1000万 で 21人。0 なら だれも来ない
  const crowd = () => (S.rate < 1 ? 0 : Math.min(24, Math.round(1 + 3.4 * Math.log10(1 + S.rate / 10))));
  function people() {
    actors.forEach((o) => o.el.remove());
    actors = [];
    const list = [], spots = [632, 1545, 2245];
    const Q = S.ready && S.quests ? S.quests.list : [];
    Q.forEach((q, i) => { if (!q.ok) list.push({ q: i, id: q.w, x: spots[i], y: 556, stop: true }); });
    const free = Object.keys(GUESTS).filter((k) => !Q.some((q) => q.w === k));
    const span = X1 - X0 - 300, n = crowd();
    for (let i = 0; i < n; i++) list.push({ x: X0 + 100 + (i * 617) % span, y: lane(i), id: i % 3 === 0 ? free[(i / 3) % free.length] : null, k: i * 5 + 2, kid: i % 4 === 1 });
    if (has("photo")) list.push({ staff: true, id: "x", x: 2175, y: 514, stop: true, art: staff("#E0B48C", "#4A3428", APPAREIL) });
    list.forEach((o, i) => {
      o.n = i;
      o.art = o.art || (o.id ? guestSVG(o.id) : strip(personSVG(o.k, o.kid)));
      o.d = i % 2 ? -1 : 1; o.v = 22 + Math.random() * 18; o.wait = 0; o.y0 = o.y; o.pause = 3 + Math.random() * 16;
      const el = o.el = document.createElement("div");
      el.className = "hv";
      el.innerHTML = `<svg class="hv__shade" viewBox="-20 -8 74 36"><path d="M-16 0 Q0 -7 16 0 L52 24 Q34 32 20 26Z" fill="#0B1A33" opacity=".24"/><ellipse rx="17" ry="4.5" fill="#0B1A33" opacity=".3"/></svg><div class="hv__flip"><svg class="hv__body" viewBox="0 0 40 65">${o.art}<g class="cost"></g><g class="hand" transform="translate(20 65)"></g></svg></div>`;
      if (o.q != null) {
        el.setAttribute("role", "button"); el.tabIndex = 0;
        el.setAttribute("aria-label", _t("{who}：{fish}が見たい", { who: WHO[o.id].n, fish: fish(Q[o.q].f).name }));
        el.insertAdjacentHTML("beforeend", `<div class="hall__want">${fishSVG(fish(Q[o.q].f))}</div>`);
      }
      el._o = o;
      dress(o);
      world.append(el);
      put(o);
      actors.push(o);
    });
    piece = { x: HALLX, y: 556, el: document.createElement("div"), fixed: true };
    piece.el.className = "hv hv--piece";
    world.append(piece.el);
    put(piece);
  }
  // 飾りの前（下の列）か うしろ（上の列）を歩く。つき抜けない
  const lane = (i) => (i % 2 ? 580 + (i * 5) % 11 : 511 + (i * 5) % 16);
  function put(o) {
    const k = o.fixed ? 1 : 0.82 + (o.y - 500) / 330;
    o.el.style.transform = `translate3d(${((o.x - X0) * u).toFixed(1)}px,${(o.y * u).toFixed(1)}px,0) scale(${k.toFixed(3)})`;
    const z = 100 + Math.round(o.y);
    if (o.z !== z) { o.z = z; o.el.style.zIndex = z; }
  }
  const face = (o) => { if (o.fd !== o.d) { o.fd = o.d; o.el.children[1].style.transform = o.d < 0 ? "scaleX(-1)" : ""; } };
  function pose(o, p) { if (o.pose !== p) { if (o.pose) o.el.classList.remove("is-" + o.pose); if (p) o.el.classList.add("is-" + p); o.pose = p; } }
  function hop(o, wait = 0) {
    setTimeout(() => { o.el.classList.remove("is-jump"); void o.el.offsetWidth; o.el.classList.add("is-jump"); clearTimeout(o.jt); o.jt = setTimeout(() => o.el.classList.remove("is-jump"), 560); }, wait);
  }
  // お客さんのひとこと：ぜんぶ言いおわるまで、同じことばは出さない
  let bag = [], said = "";
  function chat() {
    if (!bag.length) {
      bag = [...SAY.any].sort(() => Math.random() - 0.5);
      if (bag[bag.length - 1] === said) bag.reverse();
    }
    return said = bag.pop();
  }
  function talk(o, m, ms = 2900) {
    const box = o.el || o;
    box.querySelector(".hall__bub")?.remove();
    const b = document.createElement("div");
    b.className = "hall__bub"; b.textContent = m;
    box.append(b);
    box.classList.add("is-talk");
    clearTimeout(box._t);
    box._t = setTimeout(() => { b.remove(); box.classList.remove("is-talk"); }, ms);
  }
  const hand = (o, h) => { o.el.querySelector(".hand").innerHTML = h; };
  const roomy = (k, i) => !actors.some((o) => o.go && o.go.k === k && o.go.i === i);
  function send(o, only) {
    const L = HALL_SHOPS.filter((U) => has(U.id) && (!only || U.id === only));
    for (let t = 0; t < 6 && L.length; t++) {
      const U = pick(L), i = Math.floor(Math.random() * U.sp.length);
      if (roomy(U.id, i)) { o.go = { k: U.id, i, x: U.x + U.sp[i][0], y: U.sp[i][1], U }; pose(o, ""); o.wait = 0; return; }
    }
  }
  const later = (o, ms, f) => { const g = o.go; setTimeout(() => { if (on && o.go === g) f(); }, ms); };
  function arrive(o) {
    const g = o.go, t = secs();
    g.use = true;
    pose(o, "");
    if (g.k === "cafe") { g.end = t + 5; later(o, 900, () => { hand(o, TASSE); talk(o, pick(SAY.cafe)); }); }
    if (g.k === "boutique") { g.end = t + 3.5; later(o, 1400, () => { hand(o, plush(16, -26, pick(["#FF7A59", "#5BC7CD", "#FF6F9E", "#7ED6A7"]), 0.8)); talk(o, pick(SAY.boutique)); if (seen(o.x)) sfx("piece", 0.25); }); }
    if (g.k === "tactile") { g.end = t + 5; o.d = g.x < g.U.x ? 1 : -1; pose(o, "touch"); later(o, 800, () => talk(o, pick(SAY.tactile))); }
    if (g.k === "photo") {
      g.end = t + 5;
      o.el.style.display = "none";
      const kid = o.kid && !o.id, head = $(".umi-head");
      if (head) head.innerHTML = `<g transform="translate(${kid ? -31 : -37} ${kid ? -124 : -101}) scale(1.85)">${o.art}${hat(o)}</g>`;
      later(o, 700, () => { const f = actors.find((v) => v.staff); if (f) talk(f, pick(SAY.shoot)); });
      later(o, 2600, () => {
        if (seen(g.U.x)) sfx("bouton", 0.3);
        $(".hall__flash").animate([{ opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 0 }], { duration: 550, easing: "ease-out" });
        actors.forEach((v) => { if (!v.stop && v !== o && Math.abs(v.x - g.U.x) < 230) hop(v); });
      });
    }
  }
  function leave(o) {
    const k = o.go.k;
    pose(o, "");
    if (k === "photo") {
      o.el.style.display = "";
      const head = $(".umi-head"); if (head) head.innerHTML = "";
      hand(o, `<rect x="8" y="-34" width="17" height="19" rx="2" fill="#fff" ${s(1.7)}/><rect x="10" y="-32" width="13" height="11" fill="#1B2A47"/><circle cx="16.5" cy="-26" r="3" fill="#F2D2B0"/>`);
      hop(o); talk(o, pick(SAY.shot));
    }
    if (k === "cafe") hand(o, "");
    o.go = null; o.back = true; o.pause = 14 + Math.random() * 24;
  }
  const seen = (x) => Math.abs(x - (track.scrollLeft / u + X0 + track.clientWidth / u / 2)) < track.clientWidth / u / 2 + 100;

  // 広間のかざりのまわりでは、列を変えない（つき抜けないように）
  const near = (x) => Math.abs(x - HALLX) < 190;
  function walkTo(o, dt) {
    const g = o.go, dx = g.x - o.x, dy = g.y - o.y, v = 52 * dt;
    if (Math.abs(dx) < 3 && Math.abs(dy) < 2) return arrive(o);
    if (Math.abs(dy) > 2 && near(o.x)) { // まず かざりの横まで出る
      const side = o.x < HALLX ? -1 : 1, out = (g.x < HALLX) === (o.x < HALLX) ? side : -side;
      o.d = out; o.x += out * v;
    } else if (Math.abs(dx) > 70) { o.d = dx < 0 ? -1 : 1; o.x += o.d * v; }
    else {
      const D = Math.hypot(dx, dy);
      if (Math.abs(dx) > 1) o.d = dx < 0 ? -1 : 1;
      o.x += (dx / D) * Math.min(D, v); o.y += (dy / D) * Math.min(D, v);
    }
    pose(o, "walk");
  }
  function stroll(o, dt) {
    if ((o.pause -= dt) < 0) { o.pause = 8 + Math.random() * 20; if (o.pose !== "look") send(o); if (o.go) return; }
    if (o.wait > 0) { if ((o.wait -= dt) > 0) return; pose(o, ""); }
    o.x += o.d * o.v * dt;
    pose(o, "walk");
    if (o.x < X0 + 60 || o.x > X1 - 60) o.d = o.x < X0 + 60 ? 1 : -1;
    if (o.back && !near(o.x)) { o.y += Math.sign(o.y0 - o.y) * Math.min(Math.abs(o.y0 - o.y), 30 * dt); if (o.y === o.y0) o.back = false; }
    // ガラスの前：めずらしい魚がいるほど、よく立ちどまる
    const t = Math.round((o.x - TANK0) / STEP), T = S.tanks[t];
    if (T && Math.abs(o.x - tankX(t)) < 110) {
      if (o.saw !== t) {
        o.saw = t;
        if (T.fish.length && Math.random() < [0.25, 0.45, 0.75, 0.95][T.rare]) {
          o.wait = 2.2 + Math.random() * 2.8 + T.rare * 0.6;
          pose(o, "look");
          if (T.rare >= 2) { talk(o, T.rare === 3 ? "♥" : "！", o.wait * 1000); host.look(); }
        }
      }
    } else {
      o.saw = -1;
      if (Math.random() < dt * 0.1) { o.wait = 1.5 + Math.random() * 3; pose(o, ""); }
    }
  }
  function shooter(o, dt) { // 写真のスタッフ
    const busy = actors.some((v) => v.go && v.go.k === "photo" && v.go.use);
    if (busy) o.to = 2165;
    else if ((o.t = (o.t || 0) - dt) < 0) { o.t = 3 + Math.random() * 4; o.to = 2140 + Math.random() * 95; }
    const D = (o.to || o.x) - o.x;
    if (Math.abs(D) > 1) { o.d = D < 0 ? -1 : 1; o.x += Math.sign(D) * Math.min(Math.abs(D), 46 * dt); pose(o, "walk"); }
    else { if (busy) o.d = -1; pose(o, ""); }
  }

  // ---------- カウンターの中のスタッフ：それぞれ自分の仕事をする ----------
  const STAFF = {
    cafe:     { x: 0, to: 0, a: -62, b: 44, y: -122, t: 1, v: 34, k: 1.45, at: 820, o: `<g transform="translate(20 65)">${TASSE}</g>` },
    boutique: { x: 0, to: 0, a: -64, b: 30, y: -124, t: 2, v: 34, k: 1.45, at: 1070, o: plush(24, 30, "#7ED6A7", 0.75) },
    ticket:   { x: 0, to: 0, a: -23, b: 23, y: -142, t: 1, v: 16, k: 1.4, at: TICKET },
  };
  function work(id, T, dt) {
    const e = STAFF[id], g = world.querySelector(`[data-staff="${id}"]`), pin = id === "ticket";
    if (!g) return;
    const client = !pin && actors.find((o) => o.go && o.go.use && o.go.k === id);
    const hold = (h) => { const H = g.querySelector(".hold"); if (H) H.innerHTML = h; };
    if (client && e.client !== client) { e.client = client; e.to = Math.max(e.a, Math.min(e.b, client.go.U.sp[client.go.i][0])); e.t = 0; e.act = "serve"; hold(e.o); }
    else if (!client) e.client = null;
    const D = e.to - e.x, mv = Math.abs(D) > 1;
    if (mv) { e.d = D < 0 ? -1 : 1; e.x += Math.sign(D) * Math.min(Math.abs(D), e.v * dt); }
    else if (!client && (e.t -= dt) < 0) {
      e.t = 2 + Math.random() * 4; e.to = e.a + Math.random() * (e.b - e.a);
      e.act = pin ? pick(["stamp", "stamp", "sleep", "look"]) : pick(["tidy", "rest", "wipe"]);
      hold(e.act === "tidy" ? e.o : "");
    }
    const nap = pin && e.act === "sleep" && !mv, z = g.querySelector(".zz");
    if (z) z.setAttribute("opacity", nap ? 1 : 0);
    const dy = mv ? -Math.abs(Math.sin(T * 8)) * 3 : e.act === "stamp" ? Math.abs(Math.sin(T * 5)) * 5 : nap ? 7 + Math.sin(T * 1.5) * 2 : Math.sin(T * 2);
    const dx = e.act === "wipe" && !mv ? Math.sin(T * 6) * 5 : 0, rot = nap ? 11 : mv ? Math.sin(T * 8) * 3 : 0;
    g.setAttribute("transform", `translate(${(e.x + dx).toFixed(1)} ${(e.y + dy).toFixed(1)}) rotate(${rot.toFixed(1)} 0 60) scale(${(e.d || 1) * e.k} ${e.k}) translate(-20 0)`);
  }
  let gi = 0, nextGrumble = 0;
  const grumble = () => { talk($(".hall__voice"), GRUMBLE[gi++ % GRUMBLE.length], 3600); nextGrumble = secs() + 45 + Math.random() * 45; };

  // ---------- 1コマ ----------
  let half = 0;
  function tick(dt) {
    if (!on || !S || RodShop.open) return; // 売り場を開いているあいだ、後ろの廊下は止める
    const T = secs();
    if (T - last > 1) second(T);
    if (calm.matches) return;
    const v0 = track.scrollLeft / u + X0 - 90, v1 = v0 + track.clientWidth / u + 180;
    half ^= 1;
    if (half) for (const id in STAFF) if ((id === "ticket" || has(id)) && STAFF[id].at > v0 - 120 && STAFF[id].at < v1 + 120) work(id, T, dt * 2);
    for (const o of actors) {
      if (o.staff) shooter(o, dt);
      else if (o.go) { if (!o.go.use) walkTo(o, dt); else if (T > o.go.end) leave(o); else if (o.go.k === "tactile" && Math.random() < dt * 0.6 && seen(o.x)) drip(o); }
      else if (!o.stop) stroll(o, dt);
      const out = o.x < v0 || o.x > v1;
      if (o.out !== out) { o.out = out; o.el.classList.toggle("is-out", out); }
      if (out) continue;
      if (o.pose === "walk" || o.moved) { put(o); o.moved = o.pose === "walk"; }
      face(o);
    }
    fall(dt);
  }
  function second(T) {
    last = T;
    const s2 = host.state(), more = s2.count !== S.count;
    const day = S.ready && S.quests && stale(S.quests);
    S = s2;
    if (more || day || $(".hall__gain").hidden === S.ready) return render();
    S.tanks.forEach((_, i) => { const p = $(`[data-plate="${i}"]`); if (p && !p.contains(document.activeElement)) { const h = plate(i); if (p._h !== h) { p.outerHTML = h; $(`[data-plate="${i}"]`)._h = h; } } });
    // 見えていない窓は、魚を止めておく
    root.querySelectorAll(".hall__room").forEach((r) => r.classList.toggle("is-out", !seen(tankX(+r.dataset.room)) && Math.abs(tankX(+r.dataset.room) - (track.scrollLeft + track.clientWidth / 2) / u - X0) > 700));
    gain();
    pointAt();
    lamp();
    const k = forced ?? seasonOf(new Date());
    if (k !== season) setSeason(k);
    clock();
    if (!nextGrumble) nextGrumble = T + 12;
    if (T > nextGrumble && seen(TICKET)) grumble();
  }
  function lamp() {
    const { night, dusk } = host.light();
    root.style.setProperty("--night", night.toFixed(3));
    root.style.setProperty("--dusk", dusk.toFixed(3));
  }

  // ---------- 季節のかざり ----------
  function setSeason(k) {
    season = k; taps = 0; bits = []; stopClock = 0;
    const F = SEASONS[k];
    root.style.setProperty("--tint", F ? F.wall : "transparent");
    root.style.setProperty("--tint-o", F ? F.op : 0);
    $(".hall__deck").innerHTML = F ? F.deco() : "";
    piece.el.innerHTML = F ? `<button type="button" data-piece aria-label="${esc(PIECE_NAME[k])}"><svg viewBox="-110 -180 220 200" aria-hidden="true">${F.piece}</svg></button>` : "";
    actors.forEach(dress);
    clock();
  }
  const whereIs = (el) => { const r = el.getBoundingClientRect(), R = root.getBoundingClientRect(); return [r.left - R.left + r.width / 2, r.top - R.top + r.height * 0.35]; };
  const spray = (n, x, y, ty, up = 260) => { for (let i = 0; i < n; i++) bits.push({ x, y, vx: (Math.random() - 0.5) * 340, vy: -up * (0.5 + Math.random() * 0.8), ty, r: 5 + Math.random() * 5, a: Math.random() * 6, va: (Math.random() - 0.5) * 8, g: 420, l: 3 }); };
  function firework(x, y) {
    const c = pick(["#FFD54A", "#FF6F9E", "#5BC7CD", "#FFFFFF", "#7ED6A7"]);
    for (let i = 0; i < 44; i++) { const a = (i / 44) * 6.283, v = (i % 2 ? 190 : 120) + Math.random() * 20; bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, ty: "dot", c, r: 3, a: 0, va: 0, g: 70, l: 1.5 }); }
  }
  function drip(o) {
    const [x, y] = whereIs(o.el.children[1]);
    for (let i = 0; i < 3; i++) bits.push({ x: x + o.d * 22, y: y + 10, vx: (Math.random() - 0.5) * 60, vy: -90 - Math.random() * 50, ty: "dot", c: "#CFF6FA", r: 2.5, a: 0, va: 0, g: 420, l: 0.7 });
  }
  const LEAF = new Path2D(HallArt.LEAF);
  const FALL = { bat: [7, 1.2], neige: [60, 14], or: [26, 6], petale: [40, 10], conf: [30, 8], bulles: [18, 3], feuille: [22, 5] };
  function fall(dt) {
    const F = SEASONS[season];
    if (!F && !bits.length) { if (rain.width > 1) rain.width = rain.height = 1; return; }
    const k = Math.min(2, devicePixelRatio || 1), w = root.clientWidth, h = root.clientHeight;
    if (rain.width !== Math.round(w * k) || rain.height !== Math.round(h * k)) { rain.width = Math.round(w * k); rain.height = Math.round(h * k); }
    const x = rain.getContext("2d");
    x.setTransform(k, 0, 0, k, 0, 0);
    x.clearRect(0, 0, w, h);
    if (F && !document.hidden) {
      const [max, per] = FALL[F.pa];
      if (bits.reduce((a, q) => a + !q.g, 0) < max && Math.random() < dt * per) bits.push(F.pa === "bat"
        ? { x: -20, y: 60 + Math.random() * h * 0.35, vx: 70 + Math.random() * 70, vy: 0, ty: "bat", r: 9 + Math.random() * 7, a: Math.random() * 6, va: 0, l: 30 }
        : { x: Math.random() * w * 1.1, y: -10, vx: -14 + Math.random() * 10, vy: 24 + Math.random() * 34, ty: F.pa, r: F.pa === "neige" ? 1.5 + Math.random() * 3 : 4 + Math.random() * 3, a: Math.random() * 6, va: Math.random() * 2, l: 40 });
    }
    bits = bits.filter((q) => (q.l -= dt) > 0 && q.y < h + 20 && q.x < w + 40);
    for (const q of bits) {
      q.a += q.va * dt; q.vy += (q.g || 0) * dt;
      q.x += (q.vx + (q.g ? 0 : Math.sin(q.a + q.y * 0.02) * 12)) * dt; q.y += q.vy * dt;
      x.save(); x.translate(q.x, q.y); x.globalAlpha = Math.min(1, q.l * 2) * 0.95;
      drawBit(x, q, Math.floor(q.r * 7));
      x.restore();
    }
  }
  function drawBit(x, q, k) {
    const dot = (r, f, t) => { x.beginPath(); x.arc(0, 0, r, 0, 7); if (f) { x.fillStyle = f; x.fill(); } if (t) { x.strokeStyle = t; x.lineWidth = 1.5; x.stroke(); } };
    const bright = ["#FF7A59", "#8BE08F", "#C79BE8", "#FFD54A"][k & 3];
    switch (q.ty) {
      case "bulles": x.globalAlpha = 0.6; return dot(q.r * 1.3, 0, "#fff");
      case "glace": return dot(q.r, ["#FFF4D6", "#FF9EBB", "#A8E6CF"][k % 3], INK);
      case "neige": return dot(q.r, "#fff");
      case "dot": return dot(q.r, q.c);
      case "feuille": x.rotate(q.a); x.scale(q.r / 7, q.r / 7); x.fillStyle = ["#E2572B", "#F5B82E", "#B5402A", "#E08A2E"][k & 3]; x.strokeStyle = INK; x.lineWidth = 1.5; x.fill(LEAF); return x.stroke(LEAF);
      case "bat": {
        const r = q.r;
        x.scale(1, 0.7 + 0.5 * Math.sin(performance.now() / 70 + q.a)); x.fillStyle = "#1A1230";
        x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(-r * 0.8, -r, -r * 1.8, -r * 0.4); x.quadraticCurveTo(-r, 0, 0, r * 0.5); x.quadraticCurveTo(r, 0, r * 1.8, -r * 0.4); x.quadraticCurveTo(r * 0.8, -r, 0, 0); return x.fill();
      }
      case "petale": x.rotate(q.a); x.fillStyle = "#FFC4D8"; x.beginPath(); x.ellipse(0, 0, q.r, q.r * 0.55, 0, 0, 7); return x.fill();
      case "bonbon":
        x.rotate(q.a); x.fillStyle = bright; x.strokeStyle = INK; x.lineWidth = 1.5; x.beginPath();
        for (const d of [-1, 1]) { x.moveTo(d * q.r * 1.8, -q.r * 0.6); x.lineTo(0, 0); x.lineTo(d * q.r * 1.8, q.r * 0.6); x.closePath(); }
        x.fill(); x.stroke(); return dot(q.r, bright, INK);
      default: x.rotate(q.a); x.fillStyle = q.ty === "or" ? "#F5C84A" : bright; x.fillRect(-q.r / 2, -q.r / 2, q.r, q.r * Math.abs(Math.cos(q.a * 2)));
    }
  }
  const allHop = () => actors.forEach((o, i) => { if (!o.out) hop(o, i * 40); });
  const visible = () => actors.filter((o) => !o.out && o.q == null && !(o.go && o.go.k === "photo"));

  function touchPiece() {
    const [cx, cy] = whereIs(piece.el.firstChild), b = piece.el.firstChild;
    b.animate([{ transform: "none" }, { transform: "scale(1.09, .9)", offset: 0.35 }, { transform: "none" }], { duration: 500, easing: "cubic-bezier(.3,1.8,.5,1)" });
    taps++;
    if (season === "halloween") { spray(26, cx, cy, "bonbon", 380); sfx("bulle", 0.8); sfx("sursaut", 0.5); allHop(); }
    if (season === "noel") {
      const c = ["#FF7A59", "#FFD54A", "#5BC7CD", "#FF6F9E"][taps % 4], P = [[-34, -30], [4, -26], [36, -32], [-18, -66], [20, -68], [0, -104], [-48, -22], [50, -20]][taps - 1];
      if (P) $(".xmas-balls").insertAdjacentHTML("beforeend", `<g transform="translate(${P})">${plush(0, 0, c, 0.62)}</g>`);
      spray(16, cx, cy, "neige", 220); sfx("piece", 0.6);
      if (taps === 8) { allHop(); sfx("medaille", 0.6); }
    }
    if (season === "nouvelan") { firework(cx - 60 + Math.random() * 120, cy - 60); spray(18, cx, cy, "conf", 320); sfx("bulle", 0.5); visible().forEach((o, i) => i % 2 || talk(o, pick(WORDS.nouvelan))); }
    if (season === "lunaire") { spray(26, cx, cy, "or", 320); sfx("medaille", 0.6); allHop(); }
    if (season === "ete") { spray(20, cx, cy, "glace", 320); sfx("achat", 0.7); visible().forEach((o, i) => i % 3 || talk(o, pick(SAY.ice))); }
    if (season === "sakura") { spray(46, cx, cy, "petale", 300); sfx("page", 0.8); visible().forEach((o, i) => { if (!o.stop && !o.go && i % 2) { o.wait = 6; pose(o, "sit"); } }); }
    if (season === "automne") {
      spray(44, cx, cy + 20, "feuille", 360); sfx("page", 0.9); sfx("sursaut", 0.5);
      const o = visible().filter((v) => !v.stop && !v.go).sort((a, b2) => Math.abs(a.x - HALLX) - Math.abs(b2.x - HALLX))[0];
      if (o) { hop(o); talk(o, _t("落ち葉ばくだん！")); }
    }
  }

  // 年越しの時計：12月31日は のこり時間、0時に花火、そのあとは新しい年
  function clock() {
    const h = $(".clock-hands");
    if (!h || secs() < stopClock) return;
    const d = new Date(), eve = d.getMonth() === 11, year = d.getFullYear() + (eve ? 1 : 0);
    const left = eve ? Math.ceil((new Date(year, 0, 1) - d) / 1000) : 0, two = (n) => String(n).padStart(2, "0");
    $(".clock-left").textContent = left > 0 ? `${two(Math.floor(left / 3600))}:${two(Math.floor(left / 60) % 60)}:${two(left % 60)}` : year;
    if (left > 0 && left <= 1) setTimeout(() => midnight(year), 1000);
    if (left > 0 && left <= 10) {
      h.innerHTML = `<text y="-95" text-anchor="middle" font-size="58" font-weight="900" fill="#D8342B" ${s(2)}>${left}</text>`;
      if (on) { sfx("bouton", 0.8); if (left <= 5) visible().forEach((o, i) => i % 3 === left % 3 && talk(o, `${left} !`)); }
      return;
    }
    const T = d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds();
    h.innerHTML = `<g transform="translate(0 -116)"><path transform="rotate(${(T / 43200) * 360})" d="M0 0 V-22" ${s(6)}/><path transform="rotate(${(T / 3600) * 360})" d="M0 0 V-34" ${s(4)}/><path transform="rotate(${(T % 60) * 6})" d="M0 6 V-36" stroke="#D8342B" stroke-width="2"/><circle r="4" fill="#D8342B" ${s(2)}/></g>`;
  }
  function midnight(year) {
    if (!on || season !== "nouvelan") return;
    stopClock = secs() + 12;
    $(".clock-left").textContent = year;
    $(".clock-hands").innerHTML = `<g transform="translate(0 -116)"><path d="M0 0 V-34" ${s(6)}/><circle r="4" fill="#D8342B" ${s(2)}/></g>`;
    host.gong();
    allHop();
    visible().forEach((o, i) => i % 2 || talk(o, WORDS.nouvelan[(i / 2) % 7]));
    const w = root.clientWidth, h = root.clientHeight;
    for (let k = 0; k < 22; k++) setTimeout(() => { if (on) { firework(w * (0.08 + Math.random() * 0.84), h * (0.1 + Math.random() * 0.36)); sfx("bulle", 0.4); } }, k * 300);
    setTimeout(() => { if (on) { allHop(); sfx("medaille", 0.6); } }, 3000);
  }

  // ---------- 下から出る紙 ----------
  const buttons = (L) => `<div class="hsheet__btns">${L.map(([k, t, v]) => `<button type="button" class="${k === "shut" ? "" : "is-main"}" data-sheet="${k}"${v != null ? ` data-v="${v}"` : ""}>${t}</button>`).join("")}</div>`;
  let backTo = null;
  function sheet(html) {
    const old = $(".hsheet");
    if (old) old.remove(); else backTo = document.activeElement;
    if (!html) { if (backTo && backTo.isConnected && root.contains(backTo)) backTo.focus({ preventScroll: true }); return; }
    const el = document.createElement("div");
    el.className = "hsheet";
    el.setAttribute("role", "dialog");
    el.innerHTML = html;
    root.append(el);
    (el.querySelector("input") || el.querySelector(".is-main") || el.querySelector("button")).focus({ preventScroll: true });
  }
  function shopSheet(U) {
    const lack = S.money < U.price;
    goTo(U.x, true);
    sheet(`<h3>${esc(U.name)}</h3><p>${esc(U.desc)}<br><b>${_t("入館料 +{n}%", { n: Math.round(U.g * 100) })}</b></p>${lack ? `<p class="is-mad">${_t("お金が足りない")}（${money(U.price)}）</p>` : ""}`
      + buttons(lack ? [["shut", _t("閉じる")]] : [["shut", _t("閉じる")], ["build", _t("つくる {p}", { p: money(U.price) }), U.id]]));
  }
  function build(U) {
    if (has(U.id) || S.money < U.price) return sheet();
    host.buyShop(U.id);
    S = host.state();
    sheet();
    const old = $(`[data-shop="${U.id}"]`);
    old.insertAdjacentHTML("afterend", shop(U, true));
    old.remove();
    sfx("achat", 0.8);
    people();
    setSeason(season);
    gain(true);
    actors.filter((o) => !o.stop).sort((a, b) => Math.abs(a.x - U.x) - Math.abs(b.x - U.x)).slice(0, Math.min(3, U.sp.length)).forEach((o) => send(o, U.id));
  }
  // まだ名前がないとき：「＿＿＿」をぬいた残り（例：「Aquarium 」）から書きはじめる
  const blank = () => _t("＿＿＿水族館").replace(/[_＿]+/, "");
  const nameSheet = () => sheet(`<h3>${_t("水族館の名前")}</h3><input maxlength="20" value="${esc(S.name || blank())}" aria-label="${_t("水族館の名前")}" autocomplete="off" spellcheck="false" enterkeyhint="done">` + buttons([["shut", _t("キャンセル")], ["name", _t("看板をかける")]]));
  function setName() {
    const v = $(".hsheet input").value.replace(/\s+/g, " ").trim().slice(0, 20);
    host.setName(v === blank().trim() || /^[_＿\s]*$/.test(v) ? "" : v);
    S = host.state();
    sheet(); sign();
    sfx("achat", 0.6);
    spray(18, ...whereIs($(".hall__sign")), "conf", 200);
  }

  function click(e) {
    const q = (k) => e.target.closest(k);
    let b;
    if ((b = q("[data-sheet]"))) {
      sfx("bouton", 0.3);
      const k = b.dataset.sheet, v = b.dataset.v;
      if (k === "shut") return sheet();
      if (k === "done") return give(+v);
      if (k === "build") return build(HALL_SHOPS.find((U) => U.id === v));
      if (k === "name") return setName();
    }
    if (q(".hsheet")) return;
    if (q("[data-close]")) return host.close();
    if ($(".hsheet")) sheet();
    if ((b = q("[data-go]"))) return goTo(+b.dataset.go, true);
    if (q(".hall__name")) return;
    if ((b = q(".hv"))) {
      if (q("[data-piece]")) return touchPiece();
      const o = b._o;
      if (!o) return;
      if (o.q != null) { sfx("bouton", 0.3); return card(o.q); }
      hop(o); sfx("sursaut", 0.5);
      if (season) { talk(o, pick(WORDS[season])); spray(6, ...whereIs(b.children[1]), TREAT[season], 150); } else talk(o, chat());
      return;
    }
    if (q("[data-buytank]")) return host.buyTank();
    if (q("[data-sign]")) { sfx("bouton", 0.3); return nameSheet(); }
    if (q("[data-ticket]")) {
      if (!S.ready) return grumble(); // はじめての案内のあいだは ぼやくだけ
      sfx("bouton", 0.3);
      sheet();
      return RodShop.show(root, host, S.sea, () => { S = host.state(); gain(); });
    }
    if ((b = q("[data-up]"))) {
      const U = HALL_SHOPS.find((x) => x.id === b.dataset.up);
      if (!has(U.id)) { sfx("bouton", 0.3); return shopSheet(U); }
      const o = actors.filter((v) => !v.stop && !v.go).sort((a, c) => Math.abs(a.x - U.x) - Math.abs(c.x - U.x))[0];
      if (o) send(o, U.id);
      return;
    }
    if ((b = q("[data-medal]"))) return medalTip(b);
    if (q(".hall__case")) return medalTip(null);
    if ((b = q(".hall__win[data-tank]"))) host.enter(+b.dataset.tank);
  }
  // 1つの水槽だけ描きなおす
  function refresh(i) {
    S = host.state();
    const win = $(`.hall__win[data-tank="${i}"]`);
    win.dataset.deco = S.tanks[i].deco;
    win.innerHTML = inWin(S.tanks[i]);
    $(`[data-plate="${i}"]`).outerHTML = plate(i);
  }

  function mount(el, h) {
    host = h; root = el;
    root.innerHTML = `<i class="hall__tint"></i><div class="hall__track" id="hallTrack"><div class="hall__world"></div></div><canvas class="hall__rain" aria-hidden="true"></canvas>
      <div class="hall__head"><div class="hall__gain" hidden></div><div class="hall__map" role="group" aria-label="${_t("廊下の地図")}"></div><button type="button" class="modal__close" data-close aria-label="${_t("閉じる")}">×</button></div>
      <button type="button" class="hall__guide" aria-label="${_t("水槽をタップして 中をのぞこう")}" hidden><svg viewBox="0 0 48 44" aria-hidden="true"><path d="M7 6 H41 Q45 6 43 10 L27 37 Q24 41 21 37 L5 10 Q3 6 7 6 Z" fill="#FF7A2F" stroke="#fff" stroke-width="5" stroke-linejoin="round"/></svg></button>`;
    track = $(".hall__track"); world = $(".hall__world"); map = $(".hall__map"); rain = $(".hall__rain");
    root.addEventListener("click", click);
    $(".hall__guide").addEventListener("click", (e) => { e.stopPropagation(); goTo(tankX(aim), true); });
    track.addEventListener("scroll", mapOn, { passive: true });
    track.addEventListener("wheel", (e) => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { track.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
    // マウスでは つかんで動かせる
    let grab = null;
    track.addEventListener("pointerdown", (e) => { if (e.pointerType === "mouse" && !e.target.closest("input")) grab = { x: e.clientX, s: track.scrollLeft, far: false }; });
    addEventListener("pointermove", (e) => { if (!grab) return; const d = e.clientX - grab.x; if (Math.abs(d) > 6) grab.far = true; if (grab.far) track.scrollLeft = grab.s - d; });
    addEventListener("pointerup", () => {
      if (grab && grab.far) { // 動かしたあとの click は なかったことにする
        const eat = (e) => { e.stopPropagation(); e.preventDefault(); };
        addEventListener("click", eat, { capture: true, once: true });
        setTimeout(() => removeEventListener("click", eat, { capture: true }), 0);
      }
      grab = null;
    });
    root.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && $(".hsheet")) { e.stopPropagation(); return sheet(); }
      const n = e.target.closest(".hall__name");
      if (n) { if (e.key === "Enter") n.blur(); if (e.key === "Escape") { n.value = S.tanks[+n.dataset.name].name; n.blur(); } return e.stopPropagation(); }
      if (e.target.matches(".hsheet input")) { if (e.key === "Enter") setName(); return; }
      if ((e.key === "Enter" || e.key === " ") && e.target.matches(".hv")) { e.preventDefault(); e.target.children[1].dispatchEvent(new MouseEvent("click", { bubbles: true })); }
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") track.scrollBy({ left: (e.key === "ArrowRight" ? 1 : -1) * 260 * u, behavior: "smooth" });
    });
    // 名前をタップしたら全体を選ぶ。入力中は幅を合わせ、Enter か外をタップで決定
    root.addEventListener("focusin", (e) => { const n = e.target.closest(".hall__name"); if (n) setTimeout(() => n.select(), 0); });
    root.addEventListener("input", (e) => { const n = e.target.closest(".hall__name"); if (n) n.style.width = nameW(n.value || " "); });
    root.addEventListener("focusout", (e) => {
      const n = e.target.closest(".hall__name");
      if (!n) return;
      host.rename(+n.dataset.name, n.value.replace(/\s+/g, " ").trim().slice(0, 10));
      setTimeout(() => { last = 0; }, 0);
    });
    addEventListener("resize", lay);
  }
  // where：水槽の番号、"door"、なければ いまの場所のまま
  function show(where) {
    on = true; laid = 0;
    if (where != null) look = where === "door" ? 210 : tankX(where);
    render();
    if (where != null) goTo(where === "door" ? 210 : tankX(where), false);
    mapOn();
    last = 0;
  }
  const hide = () => { on = false; sheet(); RodShop.close(); };

  return { mount, show, hide, tick, render, tankX, season: (k) => { forced = k; if (on) setSeason(k ?? seasonOf(new Date())); } };
})();
