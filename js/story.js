// おはなし（絵本）：おじいちゃんをさがす旅。1ページ = 絵（4:3）＋ その下に俳句（5・7・5 の3行）
// need：読めるようになる条件
//   null = はじめから / 海の id = その海を開放したら / "fish:<id>" = その魚を釣ったら
// art：仮の絵（STORY_ART のどれを使うか）。本物の絵ができたら img に画像のパスを入れれば、そちらが出る。

const STORY = [
  // 序章
  { id: "yume",     art: "full",    need: null, text: ["祖父の夢", "港にひらく", "海の窓"] },
  { id: "hitonami", art: "full",    need: null, text: ["人の波", "水そうの前", "笑い声"] },
  { id: "funade",   art: "boat",    need: null, text: ["まだ知らぬ", "魚に会いたく", "船を出す"] },
  { id: "nagi",     art: "first",   need: null, text: ["その日だけ", "船は帰らず", "凪の海"] },
  { id: "sabi",     art: "museum",  need: null, text: ["さびる窓", "客は日ごとに", "誰もなし"] },
  { id: "chikai",   art: "grandpa", need: null, text: ["十八の", "今日こそたどる", "祖父の跡"] },
  { id: "nisshi",   art: "first",   need: null, text: ["祖父の竿", "日誌を胸に", "港から"] },
  // 黒潮の沖
  { id: "kage",     art: "boat",    need: "kuroshio", text: ["黒潮の", "沖に大きな", "影ひとつ"] },
  { id: "buoy",     art: "boat",    need: "kuroshio", text: ["流れつく", "祖父の船の名", "古いブイ"] },
  // 珊瑚の海
  { id: "boushi",   art: "coral",   need: "sango", text: ["珊瑚礁", "祖父の帽子が", "ゆれている"] },
  { id: "miya",     art: "coral",   need: "sango", text: ["島の人", "海の底には", "光る宮"] },
  // 深海：亀を追っていたと分かる
  { id: "bin",      art: "deep",    need: "shinkai", text: ["瓶の中", "「亀を追う」とだけ", "走り書き"] },
  { id: "ankou",    art: "angler",  need: "shinkai", text: ["灯を追えば", "鮟鱇の口", "また違う"] },
  // 竜宮の海
  { id: "mon",      art: "deep",    need: "ryugu", text: ["赤い門", "くぐれば鯛と", "平目舞う"] },
  { id: "ookime",   art: "deep",    need: "ryugu", text: ["大きな目", "波のあいだに", "見ひらいて"] },
  // 乙姫の亀を釣ったら
  { id: "kame",     art: "turtle",  need: "fish:otohimegame", text: ["亀が言う", "「あの人ならば", "ついてきて」"] },
  // おじいちゃんを釣ったら
  { id: "saikai",   art: "grandpa", need: "fish:ojiichan", text: ["海坊主", "そのうしろには", "祖父の顔"] },
  { id: "mikka",    art: "grandpa", need: "fish:ojiichan", text: ["一年が", "祖父には三日", "竜の宮"] },
  { id: "futatabi", art: "end",     need: "fish:ojiichan", text: ["ふたたびの", "人の波寄す", "海の窓"] },
];

// 読めるかどうか（seas：開放した海、catches：釣った数）
function storyOpen(p, seas, catches = {}) {
  if (!p.need) return true;
  if (p.need.startsWith("fish:")) return (catches[p.need.slice(5)] || 0) > 0;
  return seas.includes(p.need);
}
// まだ読めないページのヒント（おじいちゃんの名前は出さない）
function storyHint(p) {
  if (p.need === "fish:otohimegame") return _t("伝説の亀を釣ると読めます");
  if (p.need === "fish:ojiichan") return _t("竜宮の海で、だれかを見つけると読めます");
  const sea = SEAS.find((s) => s.id === p.need);
  return _t("{sea}を開放すると読めます", { sea: sea ? sea.name : "" });
}

// ---------- 仮の絵（400×300） ----------
const STORY_ART = (() => {
  const C = { ink: "#123246", navy: "#1D3A5F", tq: "#2BA3AA", tq2: "#5BC7CD", coral: "#FF7A59", sun: "#F5B82E", pink: "#FF6F9E", sand: "#F3E3C3", skin: "#F2D2B0" };
  const sky = (a, b) => `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="400" height="300" fill="url(#g)"/>`;
  const sea = (y, c = C.tq2, c2 = C.tq) => `<path d="M0 ${y} Q100 ${y - 14} 200 ${y} T400 ${y} V300 H0Z" fill="${c}"/><path d="M0 ${y + 30} Q110 ${y + 18} 210 ${y + 30} T400 ${y + 28} V300 H0Z" fill="${c2}"/>`;
  const bub = (x, y, r, c = "#fff") => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}" stroke-opacity=".7" stroke-width="${r * .35}"/>`;
  const fish = (x, y, s, c, flip) => `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})"><ellipse rx="16" ry="10" fill="${c}"/><path d="M14 0 L26 -9 L26 9Z" fill="${c}"/><circle cx="-8" cy="-2" r="2.6" fill="#fff"/><circle cx="-8.6" cy="-2" r="1.3" fill="${C.ink}"/></g>`;
  const cheeks = (dx, y) => `<circle cx="${-dx}" cy="${y}" r="4" fill="${C.pink}" opacity=".45"/><circle cx="${dx}" cy="${y}" r="4" fill="${C.pink}" opacity=".45"/>`;
  const eyes = (dx, y, r = 3) => `<circle cx="${-dx}" cy="${y}" r="${r}" fill="${C.ink}"/><circle cx="${dx}" cy="${y}" r="${r}" fill="${C.ink}"/>`;
  const smile = (y, w = 6) => `<path d="M${-w} ${y} Q0 ${y + w * .8} ${w} ${y}" stroke="${C.ink}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;

  const grandpa = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">
    <path d="M-38 70 Q-40 20 0 18 Q40 20 38 70Z" fill="#6C8FA8"/><path d="M-10 20 L0 44 L10 20Z" fill="#fff"/>
    <circle r="32" fill="${C.skin}"/><path d="M-33 -4 Q-30 -30 0 -32 Q30 -30 33 -4 Q28 -16 0 -18 Q-28 -16 -33 -4Z" fill="#E9EEF2"/>
    <path d="M-22 14 Q0 34 22 14 Q14 30 0 31 Q-14 30 -22 14Z" fill="#E9EEF2"/>
    <rect x="-24" y="-6" width="18" height="12" rx="5" fill="none" stroke="${C.ink}" stroke-width="2"/><rect x="6" y="-6" width="18" height="12" rx="5" fill="none" stroke="${C.ink}" stroke-width="2"/><line x1="-6" y1="0" x2="6" y2="0" stroke="${C.ink}" stroke-width="2"/>
    ${eyes(15, 0, 2.6)}${cheeks(24, 10)}</g>`;
  const penguin = (x, y, s = 1, wave) => `<g transform="translate(${x} ${y}) scale(${s})">
    <ellipse rx="30" ry="40" fill="${C.navy}"/><ellipse cy="8" rx="20" ry="28" fill="#fff"/>
    <path d="M-28 -4 Q-46 ${wave ? -28 : 10} -38 ${wave ? -34 : 22}" stroke="${C.navy}" stroke-width="11" stroke-linecap="round" fill="none"/>
    <path d="M28 -4 Q40 10 34 22" stroke="${C.navy}" stroke-width="11" stroke-linecap="round" fill="none"/>
    ${eyes(9, -14)}<path d="M-6 -6 L6 -6 L0 2Z" fill="${C.sun}"/>${cheeks(16, -2)}
    <ellipse cx="-10" cy="40" rx="9" ry="4" fill="${C.sun}"/><ellipse cx="10" cy="40" rx="9" ry="4" fill="${C.sun}"/>
    <rect x="-16" y="-46" width="32" height="10" rx="4" fill="${C.coral}"/><rect x="-20" y="-38" width="40" height="5" rx="2.5" fill="${C.coral}"/></g>`;
  const turtle = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">
    <ellipse cx="-30" cy="22" rx="12" ry="7" fill="#7ED6A7"/><ellipse cx="26" cy="22" rx="12" ry="7" fill="#7ED6A7"/>
    <ellipse rx="40" ry="26" fill="#2F9E6E"/><path d="M-30 -6 Q0 -36 30 -6" fill="#3FBF86"/>
    <path d="M-14 -18 L0 -8 L14 -18 M0 -8 V14" stroke="#2F9E6E" stroke-width="3" fill="none"/>
    <circle cx="48" cy="-4" r="15" fill="#7ED6A7"/><circle cx="52" cy="-8" r="2.8" fill="${C.ink}"/><path d="M48 2 Q54 6 59 1" stroke="${C.ink}" stroke-width="2" fill="none" stroke-linecap="round"/>
    <circle cx="55" cy="0" r="3" fill="${C.pink}" opacity=".45"/></g>`;
  const octopus = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">
    ${[-24, -14, -4, 6, 16, 26].map((dx, i) => `<path d="M${dx} 14 q${i % 2 ? 8 : -8} 18 ${i % 2 ? -2 : 2} 34" stroke="${C.pink}" stroke-width="9" fill="none" stroke-linecap="round"/>`).join("")}
    <ellipse cy="-6" rx="32" ry="30" fill="${C.pink}"/>${eyes(11, -4, 3.4)}${smile(8, 6)}<circle cx="-20" cy="6" r="4.5" fill="#fff" opacity=".35"/>
    <path d="M30 4 q18 -20 30 -14" stroke="${C.pink}" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="62" cy="-16" r="7" fill="${C.sun}"/><text x="62" y="-12.5" font-size="9" text-anchor="middle" font-weight="800" fill="#fff">¥</text></g>`;
  const angler = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">
    <path d="M-6 -30 Q-6 -62 22 -62" stroke="#8C7BD8" stroke-width="4" fill="none"/><circle cx="24" cy="-62" r="16" fill="${C.sun}" opacity=".25"/><circle cx="24" cy="-62" r="8" fill="${C.sun}"/>
    <path d="M30 0 L58 -18 L58 18Z" fill="#6A4BD6"/><ellipse rx="38" ry="30" fill="#7E63E6"/>
    <path d="M-34 6 Q-16 22 4 10" stroke="#fff" stroke-width="2.4" fill="none"/>${[-28, -20, -12, -4].map((dx) => `<path d="M${dx} 9 l3 -6 l3 6" fill="#fff"/>`).join("")}
    <circle cx="-14" cy="-10" r="6" fill="#fff"/><circle cx="-14" cy="-10" r="3" fill="${C.ink}"/><circle cx="-22" cy="0" r="4" fill="${C.pink}" opacity=".5"/></g>`;
  const building = (x, y, s = 1, lit = 0) => `<g transform="translate(${x} ${y}) scale(${s})">
    <rect x="-90" y="-50" width="180" height="100" rx="6" fill="#fff" stroke="${C.navy}" stroke-width="4"/>
    <path d="M-104 -46 L0 -96 L104 -46Z" fill="${lit ? C.coral : "#B8C4CC"}"/><text y="-56" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">水族館</text>
    ${[-62, -18, 26].map((wx, i) => `<rect x="${wx}" y="-30" width="36" height="30" rx="4" fill="${i < lit ? C.tq2 : "#C9D6DE"}"/>${i < lit ? fish(wx + 18, -15, .55, i === 1 ? C.sun : C.coral, i % 2) : ""}`).join("")}
    <rect x="-14" y="14" width="28" height="36" rx="3" fill="${C.navy}"/>
    ${lit ? "" : `<path d="M-80 -40 l20 0 M60 40 l18 -6" stroke="#9AA9B8" stroke-width="3" stroke-linecap="round"/><path d="M70 -46 q6 -14 18 -10" stroke="#9AA9B8" stroke-width="2" fill="none"/>`}</g>`;

  return {
    museum: sky("#C9D9E2", "#EEF3F6") + `<circle cx="330" cy="58" r="26" fill="#fff" opacity=".7"/>` + sea(230, "#9FB5C2", "#7E97A6") + building(190, 170, 1, 0) + `<path d="M0 230 H120 V250 H0Z" fill="#B59A7A"/>`,
    grandpa: sky("#FDE9C9", "#FFF6E6") + `<rect x="0" y="210" width="400" height="90" fill="#E9D6B3"/>` + grandpa(160, 150, 1.6) + `<g transform="translate(270 180) rotate(-20)"><circle r="18" fill="none" stroke="${C.sun}" stroke-width="7"/><rect x="14" y="-4" width="56" height="8" rx="3" fill="${C.sun}"/><rect x="56" y="4" width="8" height="12" fill="${C.sun}"/><rect x="44" y="4" width="8" height="9" fill="${C.sun}"/></g>` + `<path d="M300 110 l6 -14 l6 14 l14 6 l-14 6 l-6 14 l-6 -14 l-14 -6z" fill="${C.sun}" opacity=".8"/>`,
    penguin: sky("#D6F0F2", "#F4FBFC") + `<rect x="40" y="70" width="230" height="170" rx="14" fill="${C.tq2}" opacity=".35" stroke="${C.tq}" stroke-width="5"/>` + fish(110, 140, 1.2, C.coral) + fish(190, 190, .9, C.sun, true) + bub(80, 110, 8) + bub(230, 100, 6) + penguin(300, 186, 1.4, true) + `<path d="M0 250 H400 V300 H0Z" fill="#E3EEF2"/>`,
    first: sky("#BFE9EE", "#E8F8FA") + sea(190) + `<path d="M40 190 L40 120 Q40 96 66 96 L120 96" stroke="${C.navy}" stroke-width="5" fill="none"/><path d="M120 96 L120 200" stroke="${C.ink}" stroke-width="1.6"/>` + fish(120, 214, 1.4, C.coral) + building(300, 140, .6, 1) + bub(200, 240, 7) + bub(250, 270, 5) + `<circle cx="340" cy="54" r="22" fill="${C.sun}"/>`,
    boat: sky("#9FD3F0", "#DDF1FB") + sea(170, "#2E74C8", "#2354A5") + `<g transform="translate(200 160)"><path d="M-80 0 H80 L60 30 H-60Z" fill="${C.coral}"/><rect x="-30" y="-36" width="50" height="36" rx="4" fill="#fff" stroke="${C.navy}" stroke-width="3"/><rect x="-6" y="-66" width="6" height="32" fill="${C.navy}"/><path d="M0 -66 L40 -50 L0 -40Z" fill="${C.sun}"/></g>` + `<g opacity=".55">${fish(90, 240, 2.4, "#123D7A")}${fish(320, 262, 1.8, "#123D7A", true)}</g>` + `<circle cx="60" cy="56" r="24" fill="#fff" opacity=".85"/>`,
    turtle: sky("#7FB9E6", "#B9DCF5") + sea(40, "#4F8FD0", "#3A78BD") + bub(80, 120, 8) + bub(320, 90, 6) + bub(300, 220, 9) + turtle(190, 170, 2) + penguin(330, 240, .7),
    coral: sky("#9EE3E3", "#E2F8F6") + `<rect y="230" width="400" height="70" fill="${C.sand}"/>` + [[60, C.coral], [130, C.pink], [270, C.sun], [340, C.coral]].map(([x, c], i) => `<g transform="translate(${x} 240)"><path d="M0 0 V-${60 + i * 10} M0 -30 Q-20 -40 -22 -62 M0 -40 Q20 -50 18 -74" stroke="${c}" stroke-width="10" stroke-linecap="round" fill="none"/></g>`).join("") + fish(200, 110, 1.3, C.sun) + fish(250, 160, 1, C.coral, true) + fish(150, 170, .9, "#5B8FD6") + `<g transform="translate(200 214)"><ellipse rx="26" ry="10" fill="#B07AD8"/></g>`,
    octopus: sky("#FFD9C9", "#FFF1EA") + `<rect y="240" width="400" height="60" fill="${C.sand}"/>` + octopus(170, 160, 1.9) + `<g transform="translate(320 200)"><rect x="-34" y="-22" width="68" height="44" rx="8" fill="#fff" stroke="${C.navy}" stroke-width="3"/><text y="7" text-anchor="middle" font-size="20" font-weight="800" fill="${C.coral}">¥¥¥</text></g>` + penguin(330, 110, .6),
    deep: `<rect width="400" height="300" fill="#140F3A"/>` + [...Array(18)].map((_, i) => `<circle cx="${(i * 97) % 400}" cy="${(i * 61) % 300}" r="${1 + (i % 3)}" fill="#fff" opacity=".25"/>`).join("") + `<circle cx="250" cy="130" r="40" fill="${C.sun}" opacity=".12"/><circle cx="250" cy="130" r="18" fill="${C.sun}" opacity=".35"/><circle cx="250" cy="130" r="7" fill="${C.sun}"/>` + `<g transform="translate(110 220)" opacity=".9"><path d="M-60 0 H60 L50 20 H-50Z" fill="${C.coral}"/><rect x="-14" y="-20" width="28" height="20" rx="10" fill="#fff" opacity=".8"/></g>` + bub(140, 180, 4) + bub(150, 160, 3),
    angler: `<rect width="400" height="300" fill="#1B1450"/>` + `<circle cx="226" cy="88" r="70" fill="${C.sun}" opacity=".08"/>` + angler(200, 170, 2) + penguin(330, 230, .55) + turtle(70, 240, .5),
    full: sky("#BFE9EE", "#F2FBFC") + building(200, 160, 1.3, 3) + [60, 96, 304, 340].map((x, i) => `<g transform="translate(${x} 262)"><circle cy="-30" r="12" fill="${[C.skin, "#E0B48C", C.skin, "#C99A72"][i]}"/><rect x="-12" y="-18" width="24" height="30" rx="10" fill="${[C.tq, C.coral, C.sun, "#5B8FD6"][i]}"/></g>`).join("") + `<path d="M0 274 H400 V300 H0Z" fill="#E3EEF2"/>` + [0, 1, 2, 3, 4].map((i) => `<path d="M${80 + i * 60} 30 l4 -10 l4 10 l10 4 l-10 4 l-4 10 l-4 -10 l-10 -4z" fill="${C.sun}"/>`).join(""),
    end: sky("#FDE9C9", "#FFF6E6") + `<rect y="236" width="400" height="64" fill="#E9D6B3"/>` + grandpa(90, 170, 1.1) + penguin(190, 196, .9, true) + turtle(270, 236, .6) + octopus(310, 170, .7) + angler(350, 228, .55) + [40, 160, 250, 360].map((x, i) => `<circle cx="${x}" cy="${40 + (i % 2) * 20}" r="5" fill="${[C.coral, C.sun, C.pink, C.tq][i]}"/>`).join(""),
  };
})();

function storySVG(id) {
  const key = (STORY.find((p) => p.id === id) || {}).art || id;
  return `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${(STORY_ART[key] || "").replace(/id="g"/, `id="g-${id}"`).replace(/url\(#g\)/, `url(#g-${id})`)}</svg>`;
}
