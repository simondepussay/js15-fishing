// ミニゲーム
// 1) 追う：右へ泳ぐ円の中にカーソルを入れておくと、アタリのゲージがたまる
// 2) テンション：円が赤くなる。中の円がいっぱいになった瞬間に円をクリック
//    ぴったりなほどゲージが上がる。ゲージは自然に下がり、上にいるほど速く下がる
//    100% で釣れる / 0% でがらくた

const Game = (() => {
  const $ = (id) => document.getElementById(id);
  const world = $("world");
  const target = $("target");
  const fill = target.querySelector(".target__fill");
  const hook = target.querySelector(".target__hook");
  const gauge = $("gauge");
  const gaugeFill = gauge.querySelector(".gauge__fill");
  const gaugeText = gauge.querySelector(".gauge__value");
  const combo = $("combo");
  const hint = $("hint");
  const fx = $("fx");

  // gain：1回の remplissage のあいだに下がった分（loss）に足す量
  // GOOD でも少しだけプラス、PERFECT は大きくプラス
  const GRADES = [
    { name: "PERFECT", max: 0.06, extra: 0.22, cls: "perfect" },
    { name: "GREAT",   max: 0.12, extra: 0.09, cls: "great" },
    { name: "GOOD",    max: 0.20, extra: 0.03, cls: "good" },
  ];
  const decayRate = (g) => 0.02 + 0.09 * g; // 1秒あたり
  const MISS = -0.07;
  const LATE_WINDOW = 0.22; // いっぱいになってから待ってくれる時間（秒）

  let s = null; // 1回分の状態
  let mouse = { x: -999, y: -999 };
  const touch = matchMedia("(pointer: coarse)").matches; // スマホ・タブレット

  addEventListener("pointermove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });
  addEventListener("pointerdown", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; }); // スマホ：指を置いた場所

  function start(callbacks) {
    s = {
      cb: callbacks,
      phase: "follow",
      t: 0,
      last: performance.now(),
      bite: 0,
      gauge: 0.2,
      period: 1.05 + Math.random() * 0.3,
      cycle: 0,
      perfects: 0,
      streak: 0,
      phaseX: 0,
      x: 0, y: 0, r: 50,
    };
    document.getElementById("quitBtn").hidden = false;
    world.classList.remove("tension", "landed", "lost");
    target.className = "target is-follow";
    target.hidden = false;
    gauge.hidden = true;
    combo.hidden = true;
    setHint(touch ? "円の中に指を置いて追いかけよう" : "円の中にカーソルを入れて追いかけよう");
    requestAnimationFrame(loop);
  }

  function loop(now) {
    if (!s) return;
    const dt = Math.min(0.05, (now - s.last) / 1000);
    s.last = now;
    s.t += dt;
    move(dt);
    if (s.phase === "follow") follow(dt);
    else if (s.phase === "tension") tension(dt);
    if (s) requestAnimationFrame(loop);
  }

  // 円の動き：右へ泳いで、端で折り返す。大きさも変わる
  function move(dt) {
    const speed = s.phase === "tension" ? 0.07 : 0.11;
    s.phaseX += dt * speed * Math.PI;
    const u = 0.5 - 0.5 * Math.cos(s.phaseX);         // 0 → 1 → 0
    const W = innerWidth, H = innerHeight;
    s.x = W * (0.12 + 0.68 * u);
    s.y = H * (0.52 + 0.16 * Math.sin(s.t * 1.2) + 0.05 * Math.sin(s.t * 3.3));
    // スマホでも押しやすいよう、最小の大きさを決めておく
    const base = Math.max(Math.min(W, H) * (s.phase === "tension" ? 0.095 : 0.085), s.phase === "tension" ? 44 : 40);
    s.r = base * (1 + 0.35 * Math.sin(s.t * 1.8) + 0.1 * Math.sin(s.t * 4.1));
    const back = Math.sin(s.phaseX) < 0; // 左向きに戻っている
    target.style.transform = `translate(${s.x - s.r}px, ${s.y - s.r}px)`;
    target.style.width = target.style.height = s.r * 2 + "px";
    target.classList.toggle("is-back", back);
  }

  function inside(x, y) {
    const b = target.getBoundingClientRect(); // ズームや揺れも計算に入る
    const cx = b.left + b.width / 2, cy = b.top + b.height / 2;
    return Math.hypot(x - cx, y - cy) <= b.width / 2;
  }

  // ---- 1) 追う ----
  function follow(dt) {
    const ok = inside(mouse.x, mouse.y);
    target.classList.toggle("is-on", ok);
    s.bite += ok ? dt / 2.4 : -dt / 1.6;
    s.bite = Math.max(0, s.bite);
    hook.style.setProperty("--p", Math.min(1, s.bite));
    if (s.bite >= 1) bite();
  }

  function bite() {
    s.phase = "tension";
    s.cycle = 0;
    target.className = "target is-tension";
    world.classList.add("tension");
    gauge.hidden = false;
    combo.hidden = false;
    updateCombo();
    popup("アタリ！", s.x, s.y - s.r - 20, "bite");
    setHint(touch ? "中の円がいっぱいになった瞬間に、円をタップ！" : "中の円がいっぱいになった瞬間に、円をクリック！");
  }

  // ---- 2) テンション ----
  function tension(dt) {
    const T = s.period * (1 - 0.15 * s.gauge);
    s.cycle += dt;
    const f = Math.min(1, s.cycle / T);
    fill.style.transform = `scale(${f})`;
    target.classList.toggle("is-full", f >= 1);

    if (s.cycle > T + LATE_WINDOW) {
      judge(null, "おそい");
      if (!s) return;
      s.cycle = 0;
    }

    // ゲージは自然に下がる。上にいるほど速く下がる
    s.gauge -= decayRate(s.gauge) * dt;
    showGauge();
    if (s.gauge <= 0) return end(false);
    if (s.gauge >= 1) return end(true);
  }

  function onPress(e) {
    if (!s || s.phase !== "tension") return;
    if (e.target.closest("button, .book, .modal")) return;
    const T = s.period * (1 - 0.15 * s.gauge);
    if (!inside(e.clientX, e.clientY)) {
      judge(null, "はずれ", e.clientX, e.clientY);
    } else {
      const err = s.cycle - T; // マイナス：はやい / プラス：おそい
      const grade = GRADES.find((g) => Math.abs(err) <= g.max);
      judge(grade || null, err < 0 ? "はやい" : "おそい", e.clientX, e.clientY, err);
    }
    if (!s) return;
    s.cycle = 0;
    fill.style.transform = "scale(0)";
    target.classList.remove("is-full");
  }
  addEventListener("pointerdown", onPress);

  function judge(grade, missText, x = s.x, y = s.y, err) {
    const ms = err == null ? "" : `${err > 0 ? "+" : ""}${Math.round(err * 1000)}ms`;
    if (grade) {
      const T = s.period * (1 - 0.15 * s.gauge);
      const loss = decayRate(s.gauge) * T; // 円がいっぱいになるまでに下がった分
      s.gauge += loss + grade.extra;
      if (grade.name === "PERFECT") {
        s.perfects++;
        s.streak++;
      } else {
        s.streak = 0;
      }
      popup(grade.name, x, y - 30, grade.cls, ms);
      burst(grade.cls);
    } else {
      s.gauge += MISS;
      s.streak = 0;
      popup("MISS", x, y - 30, "miss", missText + (ms ? " " + ms : ""));
      world.classList.remove("jolt"); void world.offsetWidth; world.classList.add("jolt");
    }
    s.gauge = Math.max(0, Math.min(1, s.gauge));
    updateCombo();
    showGauge();
    if (s.gauge >= 1) end(true);
    else if (s.gauge <= 0) end(false);
  }

  function showGauge() {
    const p = Math.round(s.gauge * 100);
    gaugeFill.style.height = s.gauge * 100 + "%";
    gaugeText.textContent = p + "%";
    world.style.setProperty("--danger", (1 - s.gauge).toFixed(3));
    gauge.classList.toggle("is-low", s.gauge < 0.2);
    gauge.classList.toggle("is-high", s.gauge > 0.75);
  }

  function updateCombo() {
    combo.querySelector(".combo__count").textContent = s.perfects;
    combo.querySelector(".combo__streak").textContent = s.streak > 1 ? `${s.streak} 連続` : "";
    combo.querySelector(".combo__chance").textContent =
      `レア以上の確率 ${Math.round(rareChance(s.perfects) * 100)}%`;
  }

  function end(win) {
    const done = s;
    s = null;
    document.getElementById("quitBtn").hidden = true; // 結果の演出中はやめられない
    target.className = "target";
    world.classList.remove("tension", "jolt");
    world.classList.add(win ? "landed" : "lost");
    popup(win ? "釣れた！" : "逃げられた…", done.x, done.y, win ? "win" : "lose");
    setHint("");
    stats.perfects += done.perfects;
    stats.bestPerfects = Math.max(stats.bestPerfects, done.perfects);
    setTimeout(() => {
      target.hidden = true;
      gauge.hidden = true;
      combo.hidden = true;
      world.classList.remove("landed", "lost");
      world.style.setProperty("--danger", 0);
      if (win) done.cb.onLand(done.perfects);
      else done.cb.onLose(done.perfects);
    }, 1100);
  }

  function cancel() {
    if (!s) return;
    const done = s;
    s = null;
    target.hidden = true;
    gauge.hidden = true;
    combo.hidden = true;
    target.className = "target";
    world.classList.remove("tension", "jolt");
    world.style.setProperty("--danger", 0);
    setHint("");
    done.cb.onCancel();
  }

  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && s && !document.querySelector(".book.is-open")) cancel();
  });

  // ---- 演出 ----
  function popup(text, x, y, cls, sub = "") {
    const el = document.createElement("div");
    el.className = "pop pop--" + cls;
    el.innerHTML = `<strong>${text}</strong>${sub ? `<small>${sub}</small>` : ""}`;
    el.style.left = x + "px";
    el.style.top = y + "px";
    fx.appendChild(el);
    setTimeout(() => el.remove(), 1000);
  }

  function burst(cls) {
    const b = document.createElement("div");
    b.className = "burst burst--" + cls;
    target.appendChild(b);
    setTimeout(() => b.remove(), 500);
  }

  function setHint(t) {
    hint.textContent = t;
    hint.hidden = !t;
  }

  return {
    start,
    cancel,
    get playing() { return !!s; },
  };
})();
