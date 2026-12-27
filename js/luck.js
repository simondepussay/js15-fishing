// 幸運の泡：飾りの泡のいくつかが、ときどき色つきになる（場所・大きさ・速さは飾りの泡と同じ）。お金を払って割ると、次に釣る魚が「レア以上」になりやすい
// ・割った分だけ積み重なる（上限なし。確率は100%まで）。魚を1匹釣ると使い切る（逃げられたら残る）
// ・もうけるためのものではない（わざと損になる値段）。最後の数種類をそろえる手助け
// ・色ごとに効き目と値段がちがう。値段は開放した海の数で上がる
const LUCK_BUBBLES = [
  { id: "daidai",  color: "#FF8A3D", pts: 1,  price: 300,  weight: 40 },
  { id: "midori",  color: "#4CC38A", pts: 2,  price: 700,  weight: 28 },
  { id: "ki",      color: "#F5B82E", pts: 4,  price: 1600, weight: 18 },
  { id: "momo",    color: "#FF6F9E", pts: 7,  price: 3500, weight: 10 },
  { id: "murasaki", color: "#8A63E8", pts: 12, price: 8000, weight: 4 },
];
// 海を1つ開放するごとに値段は10倍（魚の値打ちと同じくらいの上がり方）
function luckPrice(b) {
  return b.price * Math.pow(10, Math.max(0, stats.seas.length - 1));
}

const Luck = (() => {
  const CHANCE = 0.2; // ひとまわり（泡が下から上までのぼる間）ごとに、1つの泡が色つきになる確率
  let tag = null;     // 値段の札（泡の層は半透明なので、札は画面の上に別に出す）

  function pickColor() {
    const total = LUCK_BUBBLES.reduce((a, b) => a + b.weight, 0);
    let r = Math.random() * total;
    for (const b of LUCK_BUBBLES) { r -= b.weight; if (r <= 0) return b; }
    return LUCK_BUBBLES[0];
  }
  // 釣り・水族館・本・パネルが開いているときや、タブが見えないときは色つきにしない
  const busy = () => ["is-playing", "aqua-open"].some((c) => document.body.classList.contains(c)) || document.hidden
    || !!document.querySelector("#book:not([hidden]), .ask:not([hidden]), .modal:not([hidden])");

  // 海の飾りの泡（背景の絵）を、1つずつの要素にする。見た目はそのまま
  function build(layer) {
    const cs = getComputedStyle(layer);
    const sizes = cs.backgroundSize.split(",").map((v) => parseFloat(v));
    const pos = cs.backgroundPosition.split(",").map((v) => v.trim().split(/\s+/).map((n) => parseFloat(n) / 100));
    sizes.forEach((sz, i) => {
      const b = document.createElement("i");
      b.className = "awa__b";
      b.style.setProperty("--sz", sz + "px");
      b.style.left = `calc((100% - ${sz}px) * ${pos[i][0]})`;
      b.style.top = `calc((100% - ${sz}px) * ${pos[i][1]})`;
      b.addEventListener("click", () => tap(b));
      layer.appendChild(b);
    });
    layer.classList.add("awa--dom");
    // ひとまわりごとに：前の色をもどして、新しく色をつける（のぼり始めは見えないので自然）
    layer.addEventListener("animationiteration", (e) => { if (e.target === layer) recolor(layer); });
  }

  function recolor(layer) {
    layer.querySelectorAll(".awa__b").forEach((b) => {
      if (b === tag?.owner) hideTag();
      b.classList.remove("is-luck", "is-popped", "is-armed");
      delete b.dataset.kind;
      if (!busy() && Math.random() < CHANCE) {
        const k = pickColor();
        b.dataset.kind = k.id;
        b.style.setProperty("--c", k.color);
        b.classList.add("is-luck");
      }
    });
  }

  function kindOf(b) { return LUCK_BUBBLES.find((k) => k.id === b.dataset.kind); }

  // マウス：上にのせると値段。タッチ：1回目で値段、2回目で割る
  function tap(b) {
    const k = kindOf(b);
    if (!k || b.classList.contains("is-popped")) return;
    if (tag?.owner !== b) { showTag(b, k); return; }
    pop(b, k);
  }

  function showTag(b, k, poor = false) {
    hideTag();
    const el = document.createElement("div");
    el.className = "luck__tag" + (poor ? " is-poor" : "");
    el.style.setProperty("--c", k.color);
    el.innerHTML = `${poor ? _t("お金が足りない") : _t("レア +{n}", { n: k.pts })}<b>${yen(luckPrice(k))}</b>`;
    document.body.appendChild(el);
    tag = { el, owner: b, raf: 0 };
    const follow = () => {
      const r = b.getBoundingClientRect();
      el.style.left = r.left + r.width / 2 + "px";
      el.style.top = r.top + "px";
      tag.raf = requestAnimationFrame(follow);
    };
    follow();
    requestAnimationFrame(() => el.classList.add("is-on"));
  }
  function hideTag() {
    if (!tag) return;
    cancelAnimationFrame(tag.raf);
    tag.el.remove();
    tag = null;
  }

  function pop(b, k) {
    const price = luckPrice(k);
    if (money() < price) { showTag(b, k, true); showNotice(_t("お金が足りない……（{p}）", { p: yen(price) })); return; }
    hideTag();
    stats.spent += price;
    stats.luck = Math.round(((stats.luck || 0) + k.pts / 100) * 100) / 100;
    b.classList.add("is-popped"); // このひとまわりの間は消えたまま
    Sound.sfx("bulle");
    flash(b, k.color);
    priceDrop(price);
    showNotice(_t("泡を割った！ 次の1匹はレア以上 +{n}", { n: Math.round(stats.luck * 100) }));
    render();
    renderCollection(catches, openDetail);
    save();
  }

  // 画面に泡の色の波紋が広がる
  function flash(el, color) {
    const r = el.getBoundingClientRect();
    const f = document.createElement("div");
    f.className = "luck-flash";
    f.style.setProperty("--c", color);
    f.style.setProperty("--x", r.left + r.width / 2 + "px");
    f.style.setProperty("--y", r.top + r.height / 2 + "px");
    document.body.appendChild(f);
    f.addEventListener("animationend", () => f.remove());
  }
  // 所持金の下に、払った金額が赤い矢印つきで下がっていく
  function priceDrop(price) {
    const box = document.getElementById("money").parentElement;
    const d = document.createElement("span");
    d.className = "money-drop";
    d.innerHTML = `<svg viewBox="0 0 12 14" aria-hidden="true"><path d="M6 1v11M1.5 7.5 6 12l4.5-4.5"/></svg>${yen(price)}`;
    box.appendChild(d);
    d.addEventListener("animationend", () => d.remove());
  }

  // 釣りボタンに、たまっているぶんを出す
  function render() {
    const btn = document.getElementById("fishBtn");
    let t = btn.querySelector(".luck-stock");
    const n = Math.round((stats.luck || 0) * 100);
    if (!n) { t?.remove(); btn.setAttribute("aria-label", _t("釣りをする")); return; }
    if (!t) { t = document.createElement("span"); t.className = "luck-stock"; btn.appendChild(t); }
    t.textContent = `+${n}`;
    btn.setAttribute("aria-label", _t("釣りをする（レア以上 +{n}）", { n }));
  }

  document.querySelectorAll("#world > .awa").forEach(build);
  document.addEventListener("pointerdown", (e) => { if (tag && !e.target.closest(".awa__b")) hideTag(); });
  document.addEventListener("pointerover", (e) => {
    if (e.pointerType !== "mouse") return;
    const b = e.target.closest?.(".awa__b.is-luck:not(.is-popped)");
    if (b && tag?.owner !== b) showTag(b, kindOf(b));
  });
  setTimeout(render, 0); // 読みこんだ記録の「+N」を出す
  return { render, recolor };
})();
