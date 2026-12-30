// 釣りざお：きっぷ売り場（廊下）で買う。1本は1つの海だけで使える。同じ海の竿は いっしょに装備できて、効き目もかさなる
// 値段は「次の海の値段」の何割か（竜宮の海の次はないので、50億を次の海の値段とみなす）
// ・rare  … レア以上の確率 +15
// ・size  … 大きさ（cm）1.2倍＋35% でサイズの段階が1つ上（特大まで。ヌシには変わらない）
// ・value … 値打ち 1.4倍
const RODS = {
  rare:  { k: 0.7,  add: 0.15 },
  size:  { k: 0.2,  cm: 1.2, up: 0.35 },
  value: { k: 0.45, mul: 1.4 },
};
const ROD_LAST = 5000000000;
function rodPrice(sea, kind) {
  const i = SEAS.findIndex((s) => s.id === sea);
  return Math.round((SEAS[i + 1] ? SEAS[i + 1].price : ROD_LAST) * RODS[kind].k);
}
const rodId = (sea, kind) => sea + ":" + kind;
// いま使えるさお（持っていて、装備しているもの）の一覧。セーブでは "rare,size" のように「,」でつなぐ
function rodsOf(save, sea) {
  const on = String((save.gear || {})[sea] || "").split(",");
  return Object.keys(RODS).filter((k) => on.includes(k) && (save.rods || []).includes(rodId(sea, k)));
}

// ---------- 売り場の画面（廊下の上に出る。アプリでも同じものを使う） ----------
const RodShop = (() => {
  const N = "#1D3A5F", st = (w = 2.6) => `stroke="${N}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const money = (n) => "¥" + String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, "\u202f");
  const pct = (v) => new Intl.NumberFormat(I18N.lang, { style: "percent" }).format(Math.round(v * 100) / 100);
  const KINDS = Object.keys(RODS);
  const NAME = { rare: _t("星の竿"), size: _t("ジャンボ竿"), value: _t("お宝竿") };
  const TAG = { rare: _t("レア＋"), size: _t("サイズ"), value: _t("値打ち") };
  const SAY = {
    idle: [_t("竿は いっしょに 装備できます。組合も みとめました。"), _t("組合のきまりで、竿は いちどに3本まで。"), _t("休けいは 12時から 12時3分。組合のおかげです。"), _t("いすを たのんだら、いすのポスターが来た。"), _t("きっぷも 竿も売る。給料は ひとりぶん。イワシで。"), _t("わたしが 組合の代表です。組合員は わたしだけ。"), _t("ストは 17時から。仕事が終わるのも 17時。"), _t("このつばさは 工具を持つようには できてない。"), _t("暖房を たのんだ。それから 自分がだれか 思い出した。"), _t("5年も勉強した。流氷を。")],
    rare: [_t("星が寄ってくる竿です。わたしには 来ませんけど。")], size: [_t("大きい魚むけ。小さい魚には 組合があるので。")], value: [_t("わたしより 給料のいい魚が釣れます。")],
    poor: [_t("お金が足りない？ おたがいさまです。"), _t("ツケは なし。組合も くれません。")],
    buy: [_t("お買い上げ！ わたしの取り分は ゼロ。組合に言います。"), _t("どうも。これで 氷が半分 買えます。")],
    on: [_t("よくお似合いで。わたしの制服より。"), _t("装備しました。ぬらして返さないでください。")], two: [_t("2本 いっぺんに？ 効き目も かさなります。わたしの疲れみたいに。")], three: [_t("3本とも？ うでは 2本しか ないのに。")], off: [_t("しまいました。また 仕事がふえた。")],
    lock: [_t("その海は 閉まってます。わたしの休暇ねがいと同じ。")],
  };
  const SHORT = { port: "港", kuroshio: "黒潮", sango: "珊瑚", shinkai: "深海", ryugu: "竜宮" }; // 日本語（ほかの言語は s.tab）
  const LOOK = { port: ["#D9B25F", "#8B5A33", "#5BC7CD"], kuroshio: ["#3E74C9", "#16285E", "#BFE0FF"], sango: ["#FF8A6B", "#C9446A", "#FFE0B8"], shinkai: ["#6A4BD6", "#231A4E", "#7EF0E0"], ryugu: ["#D5362F", "#7A1420", "#F5C542"] };
  const BG = { port: ["#BFEFF2", "#2BA3AA"], kuroshio: ["#7FB2EE", "#1D3F86"], sango: ["#A9F0E6", "#19A3A0"], shinkai: ["#3A2C86", "#0D0A2B"], ryugu: ["#8FE0CF", "#145C63"] };
  const EMB = {
    rare: (x, y, r) => `<path d="${[...Array(10)].map((_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; return (i ? "L" : "M") + (x + Math.cos(a) * q).toFixed(1) + " " + (y + Math.sin(a) * q).toFixed(1); }).join("")}Z" fill="#FFD84D" ${st(2)}/>`,
    size: (x, y, r) => `<path d="M${x - r} ${y} q${r * .8} ${-r * .95} ${r * 1.45} 0 l${r * .55} ${-r * .55} v${r * 1.1} l${-r * .55} ${-r * .55} q${-r * .65} ${r * .95} ${-r * 1.45} 0z" fill="#FF8A6B" ${st(2)}/><circle cx="${x - r * .4}" cy="${y - r * .1}" r="1.6" fill="${N}"/>`,
    value: (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r * .85}" fill="#F5B82E" ${st(2)}/><text x="${x}" y="${y + r * .42}" text-anchor="middle" font-size="${r * 1.2}" font-weight="900" fill="${N}">¥</text>` };
  // une canne debout, 72 × 250 : poignée en bas, leurre en haut
  function rod(sea, kind) {
    const [a, b, c] = LOOK[sea];
    const deco = { port: [60, 92, 124].map((y) => `<path d="M28.5 ${y} h7" ${st(2.2)}/>`).join("") + `<path d="M36 92 q12 -8 14 -16 q-12 2 -14 16" fill="#7ED6A7" ${st(1.8)}/>`,
      kuroshio: [54, 74, 94, 114, 134].map((y) => `<path d="M28.5 ${y + 4} l7 -7" stroke="${c}" stroke-width="3"/>`).join(""),
      sango: `<path d="M35 118 q12 -4 13 -18 M44 108 q8 0 10 -7 M29 88 q-11 -3 -12 -16 M20 80 q-7 0 -9 -6" fill="none" stroke="${N}" stroke-width="8" stroke-linecap="round"/><path d="M35 118 q12 -4 13 -18 M44 108 q8 0 10 -7 M29 88 q-11 -3 -12 -16 M20 80 q-7 0 -9 -6" fill="none" stroke="${a}" stroke-width="4" stroke-linecap="round"/>`,
      shinkai: `<circle cx="32" cy="100" r="15" fill="${c}" opacity=".25"/>` + [60, 80, 100, 120].map((y) => `<circle cx="32" cy="${y}" r="3" fill="${c}"/>`).join(""),
      ryugu: `<path d="M27 136 q12 -8 10 -16 q-12 -8 -10 -16 q12 -8 10 -16 q-10 -8 -8 -16" fill="none" stroke="${c}" stroke-width="3.4" stroke-linecap="round"/><circle cx="32" cy="146" r="5" fill="#fff" ${st(1.8)}/>` }[sea];
    return `<svg viewBox="0 0 72 250" aria-hidden="true"><path d="M32 12 Q48 4 50 18" fill="none" ${st(2)}/>
      <path d="M29.5 14 h5 l2.5 150 h-10z" fill="${a}" ${st(2.4)}/>${deco}
      ${[34, 70, 110].map((y) => `<path d="M36 ${y} a4 4 0 1 1 0 7" fill="none" ${st(2)}/>`).join("")}
      <rect x="25" y="162" width="14" height="76" rx="6" fill="${b}" ${st()}/><rect x="25" y="162" width="14" height="8" fill="${c}" ${st(2)}/><rect x="25" y="226" width="14" height="12" rx="4" fill="${c}" ${st(2)}/>
      <path d="M39 184 h8" ${st(4)}/><circle cx="53" cy="186" r="15" fill="#fff" ${st()}/>${EMB[kind](53, 186, 9.5)}
      <g class="gxl"><path d="M50 18 v16" fill="none" stroke="#fff" stroke-width="1.8"/>${EMB[kind](50, 46, 12)}</g></svg>`;
  }
  const booth = `<svg viewBox="0 0 390 340" aria-hidden="true">
    <rect x="-700" y="-600" width="1800" height="940" fill="#5FB7BE"/>${[...Array(30)].map((_, i) => `<path d="M${i * 52 - 604} -600 V300" stroke="#4FA6AE" stroke-width="3"/>`).join("")}
    <rect x="157" y="43" width="228" height="222" rx="20" fill="#F3EDE2" ${st(3)}/>
    <g class="pin"><path d="M26 212 Q4 244 14 272 Q26 268 34 244Z M108 212 Q128 238 120 270 Q108 268 100 244Z" fill="#2B3A4F" ${st()}/>
      <path d="M24 300 V214 Q24 180 67 180 Q110 180 110 214 V300Z" fill="#2B3A4F" ${st()}/><path d="M38 300 V240 Q38 208 67 208 Q96 208 96 240 V300Z" fill="#F9F6EC"/>
      <circle cx="67" cy="172" r="37" fill="#2B3A4F" ${st()}/><path d="M67 164 Q58 150 47 155 Q37 162 40 178 Q46 199 67 200 Q88 199 94 178 Q97 162 87 155 Q76 150 67 164Z" fill="#F9F6EC"/>
      <circle cx="54" cy="171" r="4.6" fill="${N}"/><circle cx="80" cy="171" r="4.6" fill="${N}"/><circle cx="55.5" cy="169.5" r="1.5" fill="#fff"/><circle cx="81.5" cy="169.5" r="1.5" fill="#fff"/>
      <g fill="#F9F6EC"><rect x="47" y="164" width="14" height="6"/><rect x="73" y="164" width="14" height="6"/></g><path d="M47 170 h14 M73 170 h14" ${st(2.6)}/>
      <g class="lids"><rect x="48" y="166" width="12" height="11" fill="#F9F6EC"/><rect x="74" y="166" width="12" height="11" fill="#F9F6EC"/><path d="M48 173 h12 M74 173 h12" ${st(2.6)}/></g>
      <path d="M56 180 Q67 174 78 180 Q74 190 67 191 Q60 190 56 180Z" fill="#F5B82E" ${st(2.2)}/><path d="M58 182 Q67 185 76 182" fill="none" ${st(1.8)}/>
      <path d="M34 146 Q40 116 67 116 Q94 116 100 146Z" fill="#F5B82E" ${st()}/><path d="M28 147 Q67 134 106 147 Q104 155 67 151 Q30 155 28 147Z" fill="#E09A1C" ${st()}/><circle cx="67" cy="131" r="7.5" fill="#fff" ${st(2)}/><path d="M61.5 131 q4 -4.4 7.6 0 l3 -2.6 v5.2 l-3 -2.6 q-3.6 4.4 -7.6 0" fill="#2BA3AA"/>
      <path d="M56 206 L67 212 L78 206 V218 L67 212 L56 218Z" fill="#C4481F" ${st(2)}/>
      <g transform="translate(52 244)"><circle r="12" fill="#E2504A" ${st(2.2)}/><path d="M-6.5 0 q5 -6 10 0 l3.5 -3.4 v6.8 l-3.5 -3.4 q-5 6 -10 0" fill="#fff"/></g></g>
  </svg>`;
  const awn = `<svg aria-hidden="true"><defs><pattern id="gxawn" width="60" height="38" patternUnits="userSpaceOnUse"><path d="M0 -4 h30 v26 q-15 18 -30 0z" fill="#F5B82E" ${st()}/><path d="M30 -4 h30 v26 q-15 18 -30 0z" fill="#fff" ${st()}/></pattern></defs><rect width="100%" height="38" fill="url(#gxawn)"/><path d="M0 1.5 H4000" stroke="${N}" stroke-width="3"/></svg>`;
  const counter = `<svg viewBox="0 0 390 340" aria-hidden="true" style="pointer-events:none">
    
    <rect x="-700" y="276" width="1800" height="18" rx="6" fill="#F3EDE2" ${st()}/><rect x="-700" y="293" width="1800" height="50" fill="#24808A" ${st()}/>
    <g transform="translate(127 268) rotate(5)"><path d="M0 9 V2" ${st(4)}/><rect x="-24" y="-28" width="48" height="32" rx="5" fill="#fff" ${st(2.2)}/><text y="-15" text-anchor="middle" font-size="9.5" font-weight="900" fill="#C4481F">${esc(_t("スト決行"))}</text><text y="-3" text-anchor="middle" font-size="8.5" font-weight="800" fill="${N}">${esc(_t("17時から"))}</text></g>
    <g transform="translate(16 272)"><rect x="0" y="-6" width="30" height="9" rx="3" fill="#44597A" ${st(2)}/><path d="M10 -6 v-9 h10 v9" fill="#C4481F" ${st(2)}/></g></svg>`;


  const seaFish = (sea) => fishData.filter((f) => f.sea === sea && !f.grandpa);
  function baseRare(sea) {
    let all = 0, hi = 0;
    seaFish(sea).forEach((f) => { if (sea === "ryugu" && f.rarity === "LEGENDARY") return; const r = RARITY[f.rarity]; all += r.weight; if (r.stars >= 3) hi += r.weight; });
    return hi / all;
  }

  let root = null, el = null, host = null, S = null, sea = "port", kind = "rare", last = "", timer = 0, back = null, onClose = null;
  const $ = (q) => el.querySelector(q);
  const has = (k = kind) => (S.rods || []).includes(rodId(sea, k));
  const worn = (id = sea) => rodsOf(S, id);
  const open = () => S.seas.includes(sea);
  const short = () => rodPrice(sea, kind) - S.money;
  const pick = (k) => { let t; do t = SAY[k][Math.floor(Math.random() * SAY[k].length)]; while (t === last && SAY[k].length > 1); return last = t; };

  // さおなし → さおあり
  function effect() {
    const f = seaFish(sea).find((x) => x.rarity === "UNCOMMON"), w = _t("この竿なら");
    const pair = (a, b) => `<div class="gx__fx"><div>${a}</div><i>→</i><div class="to">${b}</div></div>`;
    if (kind === "rare") {
      const p = baseRare(sea), dots = (v) => `<span class="dots">${Array.from({ length: 20 }, (_, i) => `<u class="${i < Math.round(v * 20) ? "r" : ""}"></u>`).join("")}</span>`;
      return pair(`<small>${_t("レア以上")}</small><b>${pct(p)}</b>${dots(p)}`, `<small>${w}</small><b>${pct(p + RODS.rare.add)}</b>${dots(p + RODS.rare.add)}`);
    }
    const pic = (k) => `<span class="pic"><span style="--k:${k}">${fishSVG(f)}</span></span>`, name = `<small>${esc(f.name)}</small>`;
    if (kind === "size") {
      const cm = Math.round((f.size[0] + f.size[1]) / 2);
      return pair(`${pic(0.78)}${name}<b>${cm} cm</b>`, `${pic(1.12)}<small>${w}</small><b>${Math.round(cm * RODS.size.cm)} cm</b>`)
        + `<p class="gx__txt">${_t("{n}の確率で サイズが1つ上がる（{l}）", { n: `<b>${pct(RODS.size.up)}</b>`, l: `<span class="gx__nb">${[_t("小"), _t("中"), _t("大"), _t("特大")].join(" → ")}</span>` })}</p>`;
    }
    return pair(`${pic(0.95)}${name}<b>${money(f.value)}</b>`, `${pic(0.95)}<small>${w}</small><b>${money(f.value * RODS.value.mul)}</b>`);
  }

  // 海が変わったら場面ごと描く。ほかは変わるところだけ
  function scene() {
    const s = SEAS.find((x) => x.id === sea), L = seaFish(sea).slice(4, 7);
    $(".gx__card").style.setProperty("--c", s.color);
    $(".gx__sign b").textContent = s.name;
    $(".gx__sea").className = "gx__sea" + (open() ? "" : " is-lock");
    $(".gx__sea").style.backgroundImage = `linear-gradient(${BG[sea]})`;
    $(".gx__sea").innerHTML = L.map((x, i) => `<span style="top:${12 + i * 27}%;animation-delay:-${i * 3.9 + 1}s">${fishSVG(x)}</span>`).join("");
    el.querySelectorAll(".gx__rod").forEach((b) => { b.innerHTML = rod(sea, b.dataset.kind); });
  }
  function paint(say) {
    const s = SEAS.find((x) => x.id === sea), own = has(), on = worn().includes(kind), lack = short();
    $(".gx__money").textContent = money(S.money);
    el.querySelectorAll(".gx__seas button").forEach((b) => {
      const id = b.dataset.rodsea;
      b.className = `${id === sea ? "is-on" : ""} ${S.seas.includes(id) ? "" : "is-lock"} ${worn(id).length ? "is-gear" : ""}`;
      b.setAttribute("aria-pressed", id === sea);
    });
    el.querySelectorAll(".gx__rod").forEach((b) => { b.classList.toggle("is-on", b.dataset.kind === kind); b.setAttribute("aria-pressed", b.dataset.kind === kind); });
    $(".gx__plates").innerHTML = KINDS.map((k) => `<span class="${k === kind ? "is-on" : ""} ${has(k) ? "is-own" : ""}">${worn().includes(k) ? "✓ " : ""}${TAG[k]}</span>`).join("");
    $(".gx__what").innerHTML = `<div class="gx__name"><h3>${NAME[kind]}</h3><span class="gx__only">${_t("{sea}だけ", { sea: esc(s.name) })}</span></div>${effect()}`;
    const buy = $(".buy"), eq = $(".eq");
    buy.disabled = own || !open() || lack > 0;
    buy.innerHTML = own ? _t("購入ずみ") : `${open() ? _t("買う") : _t("まだ行けない海")}<small>${open() && lack > 0 ? _t("あと {p}", { p: money(lack) }) : money(rodPrice(sea, kind))}</small>`;
    eq.disabled = !own;
    eq.classList.toggle("is-worn", on);
    eq.setAttribute("aria-pressed", on);
    eq.innerHTML = on ? `✓ ${_t("装備中")}<small>${_t("タップではずす")}</small>` : _t("装備する");
    voice(say);
  }
  function voice(t) {
    const b = $(".gx__say"), n = b.cloneNode();
    n.textContent = t;
    b.replaceWith(n);
    clearInterval(timer);
    timer = setInterval(() => { if (!document.hidden) voice(pick("idle")); }, 9000);
  }
  function sold() {
    const g = $(".gx__stage"), o = g.querySelector(".gx__sold");
    if (o) o.remove();
    g.classList.remove("is-stamp"); void g.offsetWidth; g.classList.add("is-stamp");
    g.insertAdjacentHTML("beforeend", `<span class="gx__sold" aria-hidden="true">${_t("お買い上げ")}</span>`);
  }

  function click(e) {
    e.stopPropagation();
    const b = e.target.closest("button");
    if (!b) return e.target === el ? close() : undefined;
    if (b.classList.contains("gx__x")) { host.sfx("bouton", 0.3); return close(); }
    if (b.dataset.rodsea) {
      host.sfx("bouton", 0.3);
      sea = b.dataset.rodsea; kind = worn()[0] || kind;
      scene();
      return paint(pick(open() ? "idle" : "lock"));
    }
    if (b.dataset.kind) {
      host.sfx("bouton", 0.3);
      kind = b.dataset.kind;
      return paint(pick(!open() ? "lock" : !has() && short() > 0 ? "poor" : kind));
    }
    if (b.classList.contains("buy")) {
      if (has() || !open() || short() > 0) return;
      host.buyRod(sea, kind);
      S = host.state();
      if (!has()) return paint(pick("poor"));
      host.sfx("achat", 0.8);
      paint(pick("buy"));
      sold();
      return $(".eq").focus({ preventScroll: true });
    }
    if (b.classList.contains("eq") && has()) {
      const now = worn(), on = now.includes(kind);
      host.wearRod(sea, KINDS.filter((k) => (k === kind ? !on : now.includes(k))).join(","));
      S = host.state();
      host.sfx("bouton", 0.5);
      paint(pick(on ? "off" : ["on", "two", "three"][now.length]));
    }
  }

  function show(into, h, at, closed) {
    if (el) return;
    root = into; host = h; onClose = closed; back = document.activeElement;
    S = host.state();
    sea = S.seas.includes(at) ? at : S.seas[S.seas.length - 1];
    kind = worn()[0] || "rare";
    el = document.createElement("div");
    el.className = "gx";
    el.innerHTML = `<section class="gx__card" role="dialog" aria-modal="true" aria-label="${_t("釣りざお売り場")}">
      <header class="gx__top"><div class="gx__bar"><h2>${_t("釣りざお売り場")}</h2><span class="gx__money"></span><button type="button" class="gx__x" aria-label="${_t("閉じる")}">✕</button></div>
        <nav class="gx__seas">${SEAS.map((s) => `<button type="button" data-rodsea="${s.id}" style="--c:${s.color}" aria-label="${esc(s.name)}">${esc(s.tab || SHORT[s.id])}</button>`).join("")}</nav></header>
      <div class="gx__scene"><div class="gx__awn">${awn}</div><div class="gx__sign"><b></b></div><div class="gx__stage">${booth}<div class="gx__sea"></div>
        ${KINDS.map((k, i) => `<button type="button" class="gx__rod" data-kind="${k}" aria-label="${NAME[k]}" style="left:${41 + i * 19.4}%"></button>`).join("")}
        ${counter}<div class="gx__plates" aria-hidden="true"></div><div class="gx__say" role="status"></div></div></div>
      <div class="gx__info"><div class="gx__what"></div><div class="gx__go"><button type="button" class="buy"></button><button type="button" class="eq"></button></div></div></section>`;
    el.addEventListener("click", click);
    el.addEventListener("pointerdown", (e) => e.stopPropagation());
    el.addEventListener("keydown", (e) => {
      e.stopPropagation();
      if (e.key === "Escape") return close();
      if (e.key !== "Tab") return;
      const L = [...el.querySelectorAll("button:not(:disabled)")], a = L[0], z = L[L.length - 1]; // 画面の中だけを回る
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    });
    root.append(el);
    scene();
    paint(pick("idle"));
    $(".gx__x").focus({ preventScroll: true });
  }
  function close() {
    if (!el) return;
    clearInterval(timer);
    el.remove();
    el = null;
    if (back && back.isConnected) back.focus({ preventScroll: true });
    if (onClose) onClose();
  }
  return { show, close, get open() { return !!el; } };
})();
