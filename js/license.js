// 釣り免許証：ニックネームを決めると作られるカード
// 稼いだお金・いちばんの大物・開放した海などをまとめて見せる

const License = (() => {
  const root = document.getElementById("license");

  // 開放した海の数で等級が上がる
  const GRADES = [
    { name: "三級", en: "3rd class", color: "#5BC7CD" },
    { name: "二級", en: "2nd class", color: "#3D6FD6" },
    { name: "一級", en: "1st class", color: "#E8705A" },
    { name: "名人", en: "Master", color: "#6A4BD6" },
  ];

  function open() {
    if (!stats.nickname) return;
    const grade = GRADES[Math.min(stats.seas.length, GRADES.length) - 1];
    const total = Object.values(catches).reduce((a, n) => a + n, 0);
    const found = fishData.filter((f) => catches[f.id]).length;
    const best = stats.bestCatch && fishData.find((f) => f.id === stats.bestCatch.id);
    const b = stats.bestCatch;

    root.innerHTML = `
      <div class="license__backdrop" data-license-close></div>
      <div class="license__card" style="--grade:${grade.color}" role="dialog" aria-label="釣り免許証">
        <header class="license__head">
          <p class="license__title">釣り免許証<small>FISHING LICENSE</small></p>
          <p class="license__grade">${grade.name}<small>${grade.en}</small></p>
        </header>
        <div class="license__body">
          <div class="license__photo">
            ${best ? fishSVG(best) : `<svg viewBox="0 0 120 80" aria-hidden="true"><path d="M60 8 V48 q0 14 -14 14 q-10 0 -12 -10" fill="none" stroke="#9FB7BC" stroke-width="5" stroke-linecap="round"/></svg>`}
            <small>${best ? "いちばんの大物" : "まだ大物なし"}</small>
          </div>
          <dl class="license__data">
            <div class="license__name"><dt>氏名</dt><dd>${esc(stats.nickname)}</dd></div>
            <div><dt>免許番号</dt><dd>${stats.licenseNo}</dd></div>
            <div><dt>交付</dt><dd>${stats.licenseDate.replace(/-/g, ".")}</dd></div>
            <div><dt>釣った魚</dt><dd>${total} 匹（図鑑 ${found} / ${fishData.length}）</dd></div>
            <div class="license__money"><dt>稼いだお金</dt><dd>${yen(stats.totalValue + stats.sold + stats.gateEarned)}</dd></div>
            <div class="license__best"><dt>いちばんの大物</dt><dd>${best ? `${best.name} ${b.size} cm${b.s != null ? `（${SIZES[b.s].name}）` : ""}<small>${yen(b.value)}</small>` : "—"}</dd></div>
          </dl>
        </div>
        <footer class="license__foot">
          <ul class="license__seas">${SEAS.map((s) => `<li class="${stats.seas.includes(s.id) ? "is-open" : ""}">${s.name}</li>`).join("")}</ul>
          <span class="license__stamp">釣<br>認</span>
        </footer>
        <button type="button" class="license__close" data-license-close aria-label="閉じる">×</button>
      </div>`;
    root.hidden = false;
  }

  function close() {
    root.hidden = true;
    root.innerHTML = "";
  }

  root.addEventListener("click", (e) => {
    if (e.target.closest("[data-license-close]")) close();
  });
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !root.hidden) close();
  });

  function esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  return { open, close };
})();
