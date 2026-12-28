// 釣り免許証：ニックネームを決めると作られるカード
// 稼いだお金・いちばんの大物・開放した海などをまとめて見せる

const License = (() => {
  const root = document.getElementById("license");

  // 開放した海の数で等級が上がる
  const GRADES = [
    { name: _t("三級"), en: "3rd class", color: "#5BC7CD" },
    { name: _t("二級"), en: "2nd class", color: "#3D6FD6" },
    { name: _t("一級"), en: "1st class", color: "#E8705A" },
    { name: _t("名人"), en: "Master", color: "#6A4BD6" },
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
      <div class="license__card" style="--grade:${grade.color}" role="dialog" aria-label="${_t("釣り免許証")}">
        <header class="license__head">
          <p class="license__title">${_t("釣り免許証")}<small>FISHING LICENSE</small></p>
          <p class="license__grade">${grade.name}<small>${grade.en}</small></p>
        </header>
        <div class="license__body">
          <div class="license__photo">
            ${best ? fishSVG(best) : `<svg viewBox="0 0 120 80" aria-hidden="true"><path d="M60 8 V48 q0 14 -14 14 q-10 0 -12 -10" fill="none" stroke="#9FB7BC" stroke-width="5" stroke-linecap="round"/></svg>`}
            <small>${best ? _t("いちばんの大物") : _t("まだ大物なし")}</small>
          </div>
          <dl class="license__data">
            <div class="license__name"><dt>${_t("氏名")}</dt><dd>${esc(stats.nickname)}</dd></div>
            <div><dt>${_t("免許番号")}</dt><dd>${stats.licenseNo}</dd></div>
            <div><dt>${_t("交付")}</dt><dd>${stats.licenseDate.replace(/-/g, ".")}</dd></div>
            <div><dt>${_t("釣った魚")}</dt><dd>${_t("{n} 匹（図鑑 {f} / {all}）", { n: total, f: found, all: fishData.length })}</dd></div>
            <div><dt>${_t("遊んだ時間")}</dt><dd>${playTimeText(stats.playSec)}</dd></div>
            <div class="license__money"><dt>${_t("稼いだお金")}</dt><dd>${yen(stats.totalValue + stats.sold + stats.gateEarned)}</dd></div>
            <div class="license__best"><dt>${_t("いちばんの大物")}</dt><dd>${best ? `${best.name} ${b.size} cm${b.s != null ? _t("（{x}）", { x: SIZES[b.s].name }) : ""}<small>${yen(b.value)}</small>` : "—"}</dd></div>
          </dl>
        </div>
        <footer class="license__foot">
          <ul class="license__seas">${SEAS.map((s) => `<li class="${stats.seas.includes(s.id) ? "is-open" : ""}">${s.name}</li>`).join("")}</ul>
          <span class="license__stamp">${_t("釣<br>認")}</span>
        </footer>
        <button type="button" class="license__close" data-license-close aria-label="${_t("閉じる")}">×</button>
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
