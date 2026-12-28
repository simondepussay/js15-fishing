// メダル（実績）：条件を満たすと、横からメダルがすべりこむ。釣り手帳の「メダル」ページで一覧

const Medals = (() => {
  const fishIn = (t) => stats.aquaFish.filter((a) => (a.t || 0) === t);
  const tankCount = () => 1 + (Array.isArray(stats.tanks) ? stats.tanks.length : 0);
  const tanks = () => Array.from({ length: tankCount() }, (_, t) => t);
  const seaFish = (id) => fishData.filter((f) => f.sea === id && !f.grandpa);
  // 1つの水槽に、1つの海の魚が全部そろっている数
  const setsIn = (t) => SEAS.filter((sea) => {
    const fs = seaFish(sea.id), tf = fishIn(t);
    return fs.length && fs.every((f) => tf.some((a) => a.id === f.id));
  }).length;

  const LIST = [
    { id: "first", k: "釣", name: _t("はじめての一匹"), desc: _t("魚を1匹釣る"), goal: 1, c: "#2BA3AA", cur: () => stats.landed },
    { id: "angler", k: "竿", name: _t("釣り名人"), desc: _t("魚を1000匹釣る"), goal: 1000, c: "#2BA3AA", cur: () => stats.landed },
    { id: "perfect", k: "妙", name: _t("PERFECT の達人"), desc: _t("1回の勝負で PERFECT を10回"), goal: 10, c: "#FF7A59", cur: () => stats.bestPerfects },
    ...SEAS.map((sea) => ({
      id: "sea-" + sea.id, k: "海", name: _t("{sea}の図鑑", { sea: sea.name }), desc: _t("{sea}の魚を全部釣る", { sea: sea.name }), goal: seaFish(sea.id).length, c: sea.color,
      cur: () => seaFish(sea.id).filter((f) => catches[f.id]).length,
    })),
    { id: "junk", k: "拾", name: _t("がらくた集め"), desc: _t("がらくたを全種類ひろう"), goal: junkData.length, c: "#8A7A5C", cur: () => junkData.filter((j) => stats.junk[j.id]).length },
    { id: "full", k: "満", name: _t("満員の水槽"), desc: _t("1つの水槽に魚を20匹"), goal: 20, c: "#5FC3CB", cur: () => Math.max(...tanks().map((t) => fishIn(t).length)) },
    { id: "tank2", k: "館", name: _t("水族館を広げる"), desc: _t("水槽を2つにする"), goal: 2, c: "#9A8BE0", cur: tankCount },
    { id: "tank5", k: "館", name: _t("大水族館"), desc: _t("水槽を5つにする"), goal: 5, c: "#9A8BE0", cur: tankCount },
    { id: "set", k: "揃", name: _t("そろった水槽"), desc: _t("1つの水槽に、1つの海の魚を全部いれる"), goal: 1, c: "#F5B82E", cur: () => Math.max(...tanks().map(setsIn)) },
    { id: "looks", k: "見", name: _t("人気の魚"), desc: _t("お客さんが めずらしい魚の前で30回立ちどまる"), goal: 30, c: "#FF6F9E", cur: () => stats.looks || 0 },
    { id: "gate", k: "円", name: _t("にぎわう水族館"), desc: _t("入館料を合わせて100万円"), goal: 1000000, c: "#2F9E6E", cur: () => stats.gateEarned || 0, yen: true },
    { id: "oji", k: "祖", name: _t("おかえり"), desc: _t("おじいちゃんを見つける"), goal: 1, c: "#FF7A59", cur: () => catches.ojiichan || 0 },
  ];

  const got = (m) => !!(stats.medals && stats.medals[m.id]);
  const progress = (m) => Math.min(1, Math.max(0, (+m.cur() || 0) / m.goal));

  // メダルの絵：リボン＋丸い盾＋漢字一文字
  function svg(m, on) {
    const c = on ? m.c : "#C9C1B2";
    return `<svg class="medal__art" viewBox="0 0 60 72" aria-hidden="true">
      <path d="M18 2 L28 30 L22 34 L10 6Z" fill="${on ? "#FF7A59" : "#D8CFC0"}" stroke="#1D3A5F" stroke-width="2" stroke-linejoin="round"/>
      <path d="M42 2 L32 30 L38 34 L50 6Z" fill="${on ? "#2BA3AA" : "#CFC6B6"}" stroke="#1D3A5F" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="30" cy="46" r="22" fill="${on ? "#F5B82E" : "#DDD5C6"}" stroke="#1D3A5F" stroke-width="2.4"/>
      <circle cx="30" cy="46" r="16" fill="${c}" stroke="#1D3A5F" stroke-width="1.6"/>
      ${on ? `<path d="M17 38 Q22 30 30 30" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".55"/>` : ""}
      <text x="30" y="52.5" text-anchor="middle" font-size="17" font-weight="800" fill="${on ? "#fff" : "#F3EDE2"}" font-family="'Hiragino Mincho ProN','Yu Mincho',serif">${m.k}</text>
    </svg>`;
  }

  // ---------- 本のページ（1ページに8つ） ----------
  const PER = 8;
  function page(i) {
    const list = LIST.slice(i * PER, i * PER + PER);
    const n = LIST.filter(got).length;
    return `<h2 class="ptitle">${_t("メダル")} <small>${i ? _t("つづき") : `${n} / ${LIST.length}`}</small></h2>
      <ul class="medals">${list.map((m) => {
        const on = got(m), p = progress(m);
        const num = (v) => (m.yen ? (v >= 10000 ? yenShort(v) : yen(v)) : v);
        const d = on ? new Date(stats.medals[m.id]) : null;
        return `<li class="medal${on ? " is-on" : ""}">${svg(m, on)}<div><b>${m.name}</b><small>${m.desc}</small>
          ${on ? `<em>${d.getFullYear()}.${d.getMonth() + 1}.${d.getDate()}</em>`
            : `<i class="medal__bar"><span style="width:${(p * 100).toFixed(1)}%;background:${m.c}"></span></i><em>${num(Math.min(+m.cur() || 0, m.goal))} / ${num(m.goal)}</em>`}
        </div></li>`;
      }).join("")}</ul>`;
  }

  // ---------- すべりこむメダル ----------
  const queue = [];
  let showing = false;
  function toast(m) {
    queue.push(m);
    if (!showing) next();
  }
  function next() {
    const m = queue.shift();
    if (!m) { showing = false; return; }
    showing = true;
    const el = document.createElement("button");
    el.type = "button";
    el.className = "medal-toast";
    el.setAttribute("aria-label", _t("メダル「{m}」を手に入れた。釣り手帳で見る", { m: m.name }));
    el.innerHTML = `${svg(m, true)}<span><small>${_t("メダルを手に入れた！")}</small><b>${m.name}</b></span>`;
    el.addEventListener("click", () => {
      el.remove();
      if (typeof Book !== "undefined" && !(typeof Game !== "undefined" && Game.playing)) Book.show("tuto", MEDAL_PAGE);
    });
    document.body.appendChild(el);
    setTimeout(() => {
      el.classList.add("is-out");
      setTimeout(() => { el.remove(); next(); }, 450);
    }, 3800);
  }

  // ---------- 判定（save のたびに） ----------
  let busy = false;
  function check() {
    if (busy || Catch.busy) return; // 引きあげの演出のあとで もう一度よばれる
    const first = !stats.medals; // はじめて：今までの分は だまって付ける
    if (first) stats.medals = {};
    const now = Date.now(), fresh = [];
    for (const m of LIST) {
      if (got(m) || !m.goal) continue;
      if ((+m.cur() || 0) >= m.goal) { stats.medals[m.id] = now; fresh.push(m); }
    }
    if (!fresh.length && !first) return;
    busy = true;
    save();
    busy = false;
    if (!first) fresh.forEach(toast);
    if (!first && fresh.length) Sound.sfx("medaille");
  }

  const MEDAL_PAGE = 8;
  return { check, page, PAGES: Math.ceil(LIST.length / PER), MEDAL_PAGE, LIST, got };
})();
