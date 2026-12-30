// 開いたときの画面（iPhone アプリの読みこみ画面と同じ）：
// 空と海が 昼 → 夕焼け → 夜 → 朝 と めぐり、泡と魚のかげが動く。読みこみが終わったら「はじめる」
// <body> のいちばん上で読みこむので、ほかのファイルには たよらない（ことばと魚の絵は、届いてから入れる）
const Splash = (() => {
  const LOOP = 16, MAX_WAIT = 6000, MIN_SHOW = 900;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const el = document.createElement("div");
  el.className = "splash";
  el.tabIndex = -1;
  el.innerHTML = `
    <canvas class="splash__sky" aria-hidden="true"></canvas>
    <div class="splash__title"><div class="splash__fish" aria-hidden="true"></div><b>&nbsp;</b></div>
    <div class="splash__foot">
      <div class="splash__bar" role="progressbar" aria-valuemin="0" aria-valuemax="100"><i></i><span class="splash__swim" aria-hidden="true"></span></div>
      <button type="button" class="splash__go" hidden></button>
      <p class="splash__label" aria-live="polite"></p>
    </div>`;
  document.body.prepend(el);
  document.documentElement.classList.add("has-splash");
  const $ = (s) => el.querySelector(s);
  const cv = $(".splash__sky"), c = cv.getContext("2d"), bar = $(".splash__bar"), go = $(".splash__go");

  // ---------- 空と海 ----------
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, f) => a.map((v, i) => v + (b[i] - v) * f);
  const css = (v, a = 1) => `rgba(${v.map(Math.round).join()},${a})`;
  const DAY = ["#7FD3DA", "#C8F0F2", "#2BA3AA", "#1E3A5F"], DUSK = ["#F39A7B", "#FFD6A0", "#E08A6E", "#2A3560"];
  const NIGHT = ["#14224A", "#2F4A80", "#1C4F78", "#0C1A30"], DAWN = ["#F7B6A0", "#FFE6C2", "#4FB3B8", "#1E3A5F"];
  // 時刻と [空の上, 空の下, 海の上, 海の底]
  const KEYS = [[0, DAY], [0.3, DAY], [0.45, DUSK], [0.58, NIGHT], [0.82, NIGHT], [0.93, DAWN], [1, DAY]].map(([p, k]) => [p, k.map(hex)]);
  const clamp = (v) => Math.max(0, Math.min(1, v));
  const rand = (i, k) => { const x = Math.sin((i * 127 + k * 311) * 12.9898) * 43758.5453; return x - Math.floor(x); };
  const SHADOW = new Path2D("M0 10 Q12 0 28 6 L37 0 L34 10 L37 20 L28 14 Q12 20 0 10 Z");
  const dot = (x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, 7); };

  function draw(t) {
    const w = innerWidth, h = innerHeight, k = Math.min(2, devicePixelRatio || 1);
    if (cv.width !== Math.round(w * k) || cv.height !== Math.round(h * k)) { cv.width = Math.round(w * k); cv.height = Math.round(h * k); }
    c.setTransform(k, 0, 0, k, 0, 0);
    const p = (t / LOOP) % 1, i = KEYS.findLastIndex ? KEYS.findLastIndex((q) => q[0] <= p) : KEYS.filter((q) => q[0] <= p).length - 1;
    const [pa, ka] = KEYS[i], [pb, kb] = KEYS[Math.min(i + 1, KEYS.length - 1)];
    const f = pb > pa ? (p - pa) / (pb - pa) : 0, e = f * f * (3 - 2 * f);
    const [top, low, seaTop, seaLow] = ka.map((v, n) => mix(v, kb[n], e));
    const H = h * 0.44, night = clamp((p - 0.5) / 0.08) * clamp((0.9 - p) / 0.08);
    const fill = (y0, y1, a, b) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, css(a)); g.addColorStop(1, css(b)); c.fillStyle = g; };
    fill(0, H, top, low); c.fillRect(0, 0, w, h);
    if (night > 0) for (let n = 0; n < 24; n++) {
      c.fillStyle = `rgba(255,255,255,${night * (0.5 + 0.5 * Math.sin(t * 2 + n))})`;
      dot(rand(n, 1) * w, rand(n, 2) * H * 0.85, 1.3); c.fill();
    }
    // 太陽は右上から海へしずみ、月は左の海からのぼる
    if (p < 0.52) {
      const s = clamp(p / 0.5), sun = mix(hex("#FFE9A8"), hex("#FF9E6B"), s);
      const x = w * (0.78 - 0.12 * s), y = h * 0.12 + (H - h * 0.12 + 30) * s * s;
      const g = c.createRadialGradient(x, y, 20, x, y, 62); g.addColorStop(0, "rgba(255,211,107,.55)"); g.addColorStop(1, "rgba(255,211,107,0)");
      c.fillStyle = g; dot(x, y, 62); c.fill();
      c.fillStyle = css(sun); dot(x, y, 30); c.fill();
    }
    const m = (p - 0.5) / 0.45, moon = m > 0 && m < 1, mx = w * (0.18 + 0.5 * m);
    if (moon) {
      c.save(); c.translate(mx, H + 30 - Math.sin(m * Math.PI) * (H - h * 0.08)); c.rotate(-0.5);
      c.fillStyle = "#F6F1DC"; c.beginPath(); c.arc(0, 0, 23, 0.9, 5.38); c.arc(13, 0, 18.5, 4.95, 1.33, true); c.fill(); c.restore();
    }
    const wave = Math.sin(t * 1.2) * 6;
    fill(H, h, seaTop, seaLow);
    c.beginPath(); c.moveTo(0, H + wave); c.bezierCurveTo(w * 0.3, H - 18 + wave, w * 0.7, H + 18 - wave, w, H - wave); c.lineTo(w, h); c.lineTo(0, h); c.fill();
    if (moon) for (const [dx, dy, r, a] of [[0, 22, 35, 0.18], [6, 38, 23, 0.12]]) {
      c.fillStyle = `rgba(255,255,255,${a * night})`; c.beginPath(); c.ellipse(mx + dx, H + dy, r, 3, 0, 0, 7); c.fill();
    }
    for (let n = 0; n < 8; n++) {
      const depth = rand(n, 7), right = n % 2 === 0, q = (t * (0.025 + rand(n, 8) * 0.035) * Math.min(1, 700 / w) + rand(n, 9)) % 1, z = 0.7 + rand(n, 10) * 0.9;
      c.save();
      c.translate(right ? -40 + q * (w + 80) : w + 40 - q * (w + 80), H + 40 + depth * (h - H - 90) + Math.sin(t * 1.1 + n) * 6);
      c.rotate(Math.sin(t * 2.4 + n) * 0.07); c.scale(right ? -z : z, z); c.translate(-18, -10);
      c.fillStyle = css(seaLow, 0.32 + depth * 0.18); c.fill(SHADOW); c.restore();
    }
    c.lineWidth = 1.6;
    for (let n = 0; n < 18; n++) {
      const q = (t * (0.06 + rand(n, 3) * 0.08) + rand(n, 4)) % 1, a = q > 0.92 ? (1 - q) / 0.08 : 1;
      dot(rand(n, 6) * w + Math.sin(t * 1.6 + n) * 8, h + 20 - q * (h - H + 20), 4 + rand(n, 5) * 9);
      c.fillStyle = `rgba(255,255,255,${0.08 * a})`; c.fill(); c.strokeStyle = `rgba(255,255,255,${0.55 * a})`; c.stroke();
    }
  }

  // ---------- 進みぐあい ----------
  const t0 = performance.now();
  let raf = 0, prev = t0, at = 0, goal = 0.12, settled = false, ready = false, over = null;
  const done = new Promise((r) => { over = r; });
  const word = (s) => (typeof _t === "function" ? _t(s) : "");

  // 届いたものから入れる：ことば、魚の絵
  function dress() {
    const name = word("5つの海").toUpperCase(), b = $(".splash__title b"); // 訳のファイルが届いたら、そのことばの名前に
    if (name && b.textContent !== name) b.textContent = name;
    if (!ready && typeof _t === "function" && !$(".splash__label").textContent) $(".splash__label").textContent = word("読み込み中…");
    if ($(".splash__fish").firstChild || typeof fishData === "undefined" || typeof fishSVG !== "function") return;
    const art = (id) => { const f = fishData.find((x) => x.id === id); return f ? fishSVG(f) : ""; };
    $(".splash__fish").innerHTML = art("madai");
    $(".splash__swim").innerHTML = art("maaji");
  }
  function frame(now) {
    if (!el.isConnected) return;
    raf = requestAnimationFrame(frame);
    now = Math.max(now, prev); // 最初のコマの時刻は t0 より少し前のことがある
    dress();
    draw(still ? 0 : (now - t0) / 1000);
    if (ready) return;
    if (document.readyState === "interactive") goal = Math.max(goal, 0.6);
    if (document.readyState === "complete") goal = Math.max(goal, 0.85);
    if (settled && now - t0 > MIN_SHOW) goal = 1;
    at += (goal - at) * (1 - Math.exp(-(now - prev) / 130)); // 画面のコマ数によらず同じ速さ
    prev = now;
    bar.style.setProperty("--at", at.toFixed(3));
    bar.setAttribute("aria-valuenow", Math.round(at * 100));
    if (goal === 1 && at > 0.97) open();
  }
  function open() {
    ready = true;
    bar.hidden = true;
    go.hidden = false;
    go.textContent = word("はじめる") || "START";
    $(".splash__label").textContent = word("準備ができました");
    if (el.contains(document.activeElement)) go.focus({ preventScroll: true });
  }
  function leave() {
    if (!ready || el.classList.contains("is-leaving")) return;
    el.classList.add("is-leaving");
    document.documentElement.classList.remove("has-splash");
    behind.forEach((n) => { n.inert = false; });
    setTimeout(() => { cancelAnimationFrame(raf); el.remove(); over(); }, still ? 0 : 450);
  }

  // うしろのゲームは、はじめるまで さわれない・キーもとどかない
  let behind = [];
  addEventListener("DOMContentLoaded", () => { behind = [...document.body.children].filter((n) => n !== el && !n.inert); behind.forEach((n) => { n.inert = true; }); });
  el.addEventListener("keydown", (e) => e.stopPropagation());
  go.addEventListener("click", leave);
  addEventListener("load", () => {
    const wait = typeof Account !== "undefined" && Account.settled;
    Promise.race([wait || Promise.resolve(), new Promise((r) => setTimeout(r, MAX_WAIT))]).then(() => { settled = true; });
  });
  setTimeout(() => { settled = true; }, 12000); // 何かが止まっていても、かならず入れる

  draw(0);
  el.focus({ preventScroll: true });
  raf = requestAnimationFrame(frame);
  return { done };
})();
