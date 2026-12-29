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
  // はじめての釣り：お手本の手と「やさしいモード」
  const coachHand = document.createElement("div");
  coachHand.className = "coach-hand";
  coachHand.hidden = true;
  coachHand.innerHTML = `<svg viewBox="0 0 34 40" aria-hidden="true"><path d="M12 4c2-2 5 0 5 3v12l2-1c2-1 4 0 4 2l1-1c2-1 4 1 4 3v8c0 6-4 9-10 9h-2c-4 0-7-3-9-6L3 25c-1-2 1-4 3-3l3 3V7c0-2 1-3 3-3z"/></svg>`;
  document.body.appendChild(coachHand);
  const easyTag = document.createElement("p");
  easyTag.className = "easy-tag";
  easyTag.hidden = true;
  easyTag.textContent = _t("はじめての釣り：やさしいモード");
  document.body.appendChild(easyTag);
  const EASY_CATCHES = 3; // 最初の3匹は、ゲージが高めから始まり、ゆっくり下がる

  // gain：1回の remplissage のあいだに下がった分（loss）に足す量
  // GOOD でも少しだけプラス、PERFECT は大きくプラス
  const GRADES = [
    { name: "PERFECT", max: 0.06, extra: 0.22, cls: "perfect" },
    { name: "GREAT",   max: 0.12, extra: 0.09, cls: "great" },
    { name: "GOOD",    max: 0.20, extra: 0.03, cls: "good" },
  ];
  const decayRate = (g) => 0.02 + 0.09 * g; // 1秒あたり
  // 竜宮の海のしかけのくじ：40% しかけなし、のこりは港・黒潮・珊瑚・深海が 15% ずつ
  function ryuguMode() {
    const r = Math.random();
    if (r < 0.4) return "normal";
    return ["port", "kuroshio", "sango", "shinkai"][Math.min(3, Math.floor((r - 0.4) / 0.15))];
  }
  const MISS = -0.07;
  const LATE_WINDOW = 0.22; // いっぱいになってから待ってくれる時間（秒）

  let s = null; // 1回分の状態
  let mouse = { x: -999, y: -999 };
  const touch = matchMedia("(pointer: coarse)").matches; // スマホ・タブレット

  addEventListener("pointermove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });
  addEventListener("pointerdown", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; }); // スマホ：指を置いた場所

  function start(callbacks) {
    Sound.sfx("lancer");
    s = {
      cb: callbacks,
      phase: "follow",
      t: 0,
      last: performance.now(),
      bite: 0,
      gauge: 0.2,
      easy: false,           // やさしいモード（最初の3匹）
      first: false,          // はじめての1匹：がらくたにならない（ゲージは 5% より下がらない）
      coach: false,          // お手本の手を出す
      followOk: 0,           // 円の中にいた時間（1秒で手は消える）
      taps: 0,               // テンションで押した回数（3回で手は消える）
      period: 1.05 + Math.random() * 0.3,
      cycle: 0,
      perfects: 0,
      streak: 0,
      phaseX: 0,
      x: 0, y: 0, r: 50,
      ox: 0, vx: 0,          // 港の海：波で押されたずれ（ばねで戻る）
      boost: 1, boostTo: 1,  // 黒潮の沖：潮流の速さ
      rareBonus: 0,          // しかけによる「レア以上」のボーナス（いまは使っていない）
      sea: stats.sea,
      mode: stats.sea,       // しかけ。竜宮の海では毎回くじで決まる
    };
    if (s.sea === "ryugu") s.mode = ryuguMode();
    s.easy = (stats.landed || 0) < EASY_CATCHES;
    s.first = !stats.landed;
    s.coach = s.first;
    if (s.easy) s.gauge = 0.45;
    easyTag.hidden = !s.easy;
    buildPool(s.sea, s.mode); // 竜宮の海：まぼろしは「まっくら」の回だけ
    Gimmick.start();
    document.getElementById("quitBtn").hidden = false;
    world.classList.remove("tension", "landed", "lost");
    target.className = "target is-follow";
    target.hidden = false;
    gauge.hidden = true;
    combo.hidden = true;
    setHint(touch ? _t("円の中に指を置いて追いかけよう") : _t("円の中にカーソルを入れて追いかけよう"));
    if (s.sea === "ryugu") {
      const r = SEA_RULE[s.mode];
      popup(r ? r.name : _t("おだやか"), innerWidth / 2, innerHeight * 0.3, "mode", r ? _t("ほかの海のしかけ") : _t("しかけなし"));
    }
    requestAnimationFrame(loop);
  }

  function loop(now) {
    if (!s) return;
    const dt = Math.min(0.05, (now - s.last) / 1000);
    s.last = now;
    s.t += dt;
    Gimmick.update(dt);
    if (!s) return;
    move(dt);
    if (s.phase === "follow") follow(dt);
    else if (s.phase === "tension") tension(dt);
    if (s) coachTick();
    if (s) requestAnimationFrame(loop);
  }

  // 円の動き：右へ泳いで、端で折り返す。大きさも変わる
  function move(dt) {
    const speed = s.phase === "tension" ? 0.07 : 0.11;
    s.boost += (s.boostTo - s.boost) * Math.min(1, dt * 3);
    s.phaseX += dt * speed * s.boost * Math.PI;
    const u = 0.5 - 0.5 * Math.cos(s.phaseX);         // 0 → 1 → 0
    const W = innerWidth, H = innerHeight;
    // 波に押されたずれは、ばねでもとに戻る
    s.vx += (-28 * s.ox - 7 * s.vx) * dt;
    s.ox += s.vx * dt;
    s.x = Math.max(s.r, Math.min(W - s.r, W * (0.12 + 0.68 * u) + s.ox));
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
    if (ok) s.followOk += dt;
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
    popup(_t("アタリ！"), s.x, s.y - s.r - 20, "bite");
    Sound.sfx("mord");
    setHint(touch ? _t("中の円がいっぱいになった瞬間に、円をタップ！") : _t("中の円がいっぱいになった瞬間に、円をクリック！"));
    Gimmick.bite();
  }

  // ---- 2) テンション ----
  function tension(dt) {
    const T = s.period * (1 - 0.15 * s.gauge);
    s.cycle += dt;
    const f = Math.min(1, s.cycle / T);
    fill.style.transform = `scale(${f})`;
    target.classList.toggle("is-full", f >= 1);

    if (s.cycle > T + LATE_WINDOW) {
      judge(null, _t("おそい"));
      if (!s) return;
      s.cycle = 0;
    }

    // ゲージは自然に下がる。上にいるほど速く下がる
    s.gauge -= decayRate(s.gauge) * (s.easy ? 0.5 : 1) * dt;
    s.gauge = Math.min(s.gauge, Gimmick.cap());
    if (s.first) s.gauge = Math.max(0.05, s.gauge);
    showGauge();
    if (s.gauge <= 0) return end(false);
    if (s.gauge >= 1) return end(true);
  }

  function onPress(e) {
    if (!s || s.phase !== "tension") return;
    if (e.target.closest("button, .book, .modal")) return;
    if (Gimmick.press(e.clientX, e.clientY)) return; // 珊瑚の海：影の泡をクリックした
    const T = s.period * (1 - 0.15 * s.gauge);
    if (!inside(e.clientX, e.clientY)) {
      judge(null, _t("はずれ"), e.clientX, e.clientY);
    } else {
      const err = s.cycle - T; // マイナス：はやい / プラス：おそい
      const grade = GRADES.find((g) => Math.abs(err) <= g.max);
      judge(grade || null, err < 0 ? _t("はやい") : _t("おそい"), e.clientX, e.clientY, err);
    }
    if (!s) return;
    s.taps++;
    s.cycle = 0;
    fill.style.transform = "scale(0)";
    target.classList.remove("is-full");
  }
  addEventListener("pointerdown", onPress);

  function judge(grade, missText, x = s.x, y = s.y, err) {
    const ms = err == null ? "" : `${err > 0 ? "+" : ""}${Math.round(err * 1000)}ms`;
    if (grade) {
      const T = s.period * (1 - 0.15 * s.gauge);
      const loss = decayRate(s.gauge) * (s.easy ? 0.5 : 1) * T; // 円がいっぱいになるまでに下がった分
      s.gauge += loss + grade.extra;
      if (grade.name === "PERFECT") {
        s.perfects++;
        s.streak++;
      } else {
        s.streak = 0;
      }
      popup(grade.name, x, y - 30, grade.cls, ms);
      Sound.sfx(grade.cls);
      if (grade.name !== "GOOD") Sound.sfx("moulinet", 0.6);
      burst(grade.cls);
    } else {
      s.gauge += MISS;
      s.streak = 0;
      popup("MISS", x, y - 30, "miss", missText + (ms ? " " + ms : ""));
      Sound.sfx("miss");
      world.classList.remove("jolt"); void world.offsetWidth; world.classList.add("jolt");
    }
    s.gauge = Math.max(s.first ? 0.05 : 0, Math.min(Gimmick.cap(), s.gauge));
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
    combo.querySelector(".combo__streak").textContent = s.streak > 1 ? _t("{n} 連続", { n: s.streak }) : "";
    const luck = stats.luck || 0, rod = rodRare();
    const extra = [s.rareBonus ? _t("潮流 +20") : "", luck ? _t("泡 +{n}", { n: Math.round(luck * 100) }) : "", rod ? _t("竿 +{n}", { n: Math.round(rod * 100) }) : ""].filter(Boolean).join(_t("・"));
    combo.querySelector(".combo__chance").textContent =
      _t("レア以上の確率 {n}%", { n: Math.round(Math.min(1, rareChance(s.perfects) + s.rareBonus + luck + rod) * 100) }) + (extra ? _t("（{x}）", { x: extra }) : "");
  }

  function end(result) {
    const done = s;
    const escape = result === "escape";
    const win = result === true;
    Gimmick.stop();
    s = null;
    coachOff();
    document.getElementById("quitBtn").hidden = true; // 結果の演出中はやめられない
    target.className = "target";
    world.classList.remove("tension", "jolt");
    if (!win) world.classList.add("lost");
    // 釣れたときの演出は js/catch.js（引きあげ）
    if (!win) popup(escape ? _t("見つかった…") : _t("逃げられた…"), done.x, done.y, "lose");
    Sound.sfx(win ? "mord" : "fuite");
    setHint("");
    stats.perfects += done.perfects;
    stats.bestPerfects = Math.max(stats.bestPerfects, done.perfects);
    setTimeout(() => {
      target.hidden = true;
      gauge.hidden = true;
      combo.hidden = true;
      world.classList.remove("landed", "lost");
      world.style.setProperty("--danger", 0);
      buildPool(done.sea); // くじで変えた釣りの中身をもとに戻す
      if (win) done.cb.onLand(done.perfects, done.rareBonus, { x: done.x, y: done.y, r: done.r });
      else if (escape) done.cb.onEscape(done.perfects);
      else done.cb.onLose(done.perfects);
    }, win ? 60 : 1100);
  }

  function cancel() {
    if (!s) return;
    const done = s;
    Gimmick.stop();
    s = null;
    coachOff();
    target.hidden = true;
    gauge.hidden = true;
    combo.hidden = true;
    target.className = "target";
    world.classList.remove("tension", "jolt");
    world.style.setProperty("--danger", 0);
    setHint("");
    buildPool(done.sea);
    done.cb.onCancel();
  }

  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && s && !document.querySelector(".book.is-open")) cancel();
  });

  // ---- 海ごとのしかけ ----
  // 港の海：船の引き波が円を横に押す
  // 黒潮の沖：ときどき潮流が起き、その回の最後まで円がとても速い（レアのボーナスはなし）
  // 珊瑚の海：アタリのあと、影の泡が円のまわりを回る。全部クリックするまでゲージは 50% まで
  // 深海：まっくら。カーソルのまわりだけ明るい。ときどきチョウチンアンコウの光
  const CURRENT_CHANCE = 0.5; // 黒潮：1回の釣りで潮流が起きる確率
  const CURRENT_SPEED = 5;    // 潮流のときの円の速さ（ふだんの何倍）
  const UMI_CHANCE = 0.5;     // 竜宮の海：1回の釣りで海坊主が出る確率
  const UMI_OPEN = 3.2;       // 目が開ききるまでの秒数
  const UMI_CLOSES = 3;       // 何回閉じさせると帰っていくか
  const GRANDPA_CHANCE = 0.3; // 12種そろえたあと、海坊主を追いはらうと、この確率でおじいちゃんが見つかる
  const Gimmick = (() => {
    let layer = null, g = null;

    function el(cls, html = "") {
      const d = document.createElement("div");
      d.className = cls;
      d.innerHTML = html;
      layer.appendChild(d);
      return d;
    }
    const rand = (a, b) => a + Math.random() * (b - a);

    function start() {
      stop();
      layer = document.createElement("div");
      layer.className = "gimmick gimmick--" + s.mode;
      world.appendChild(layer);
      g = { next: rand(3.5, 6), wave: null, cur: 0, shadows: [], lure: null, lureNext: rand(5, 9) };
      if (s.sea === "ryugu" && Math.random() < UMI_CHANCE) g.umi = { wait: rand(1.5, 5), node: null };
      if (s.mode === "shinkai") {
        g.dark = document.createElement("div");
        g.dark.className = "dark";
        document.body.appendChild(g.dark);
        g.glow = document.createElement("div");
        g.glow.className = "lure";
        document.body.appendChild(g.glow);
      }
    }
    function stop() {
      if (layer) layer.remove();
      if (g && g.dark) { g.dark.remove(); g.glow.remove(); }
      world.classList.remove("is-current");
      layer = null;
      g = null;
    }

    function update(dt) {
      if (!g) return;
      if (s.mode === "port") port(dt);
      if (s.mode === "kuroshio") kuroshio(dt);
      if (s.mode === "sango") sango(dt);
      if (s.mode === "shinkai") shinkai(dt);
      if (g.umi) umibozu(dt);
    }

    // --- 港の海：船が横切り、少しあとに引き波が来る ---
    function port(dt) {
      g.next -= dt;
      if (!g.wave && g.next <= 0) {
        const dir = Math.random() < 0.5 ? 1 : -1; // 船の進む向き
        const boat = el("boat" + (dir < 0 ? " is-left" : ""), BOAT_SVG);
        boat.style.top = rand(10, 18) + "%";
        g.wave = { dir, boat, t: 0, hit: false, node: null };
        g.next = rand(6, 10);
      }
      const w = g.wave;
      if (!w) return;
      w.t += dt;
      const W = innerWidth, H = innerHeight;
      // 船が画面のまん中あたりを通ったとき、船から波の輪が広がる
      if (!w.node && w.t > 0.8) {
        const wb = world.getBoundingClientRect(), k = wb.width / W;
        const bb = w.boat.getBoundingClientRect();
        w.cx = (bb.left + bb.width / 2 - wb.left) / k;
        w.cy = (bb.bottom - wb.top) / k;
        w.max = Math.hypot(Math.max(w.cx, W - w.cx), H - w.cy) + 40;
        w.node = el("wake", WAKE_SVG);
        w.node.style.left = w.cx + "px";
        w.node.style.top = w.cy + "px";
        w.r0 = w.t;
      }
      if (w.node) {
        const k = Math.min(1, (w.t - w.r0) / 2.2);
        const R = w.max * (1 - Math.pow(1 - k, 2.2)); // はじめ速く、だんだんゆっくり
        w.node.style.width = w.node.style.height = R * 2 + "px";
        w.node.style.margin = -R + "px 0 0 " + -R + "px";
        w.node.style.opacity = (1 - k) * 0.95;
        const dx = s.x - w.cx, dy = s.y - w.cy, d = Math.hypot(dx, dy);
        if (!w.hit && R >= d - s.r * 0.3) {
          w.hit = true;
          Sound.sfx("vague");
          const side = Math.abs(dx) < 1 ? (Math.random() < 0.5 ? -1 : 1) : Math.sign(dx);
          s.vx += side * Math.max(560, W * 0.72) * Math.max(0.65, Math.abs(dx) / (d || 1));
          target.classList.remove("is-pushed"); void target.offsetWidth; target.classList.add("is-pushed");
        }
        if (k >= 1) {
          w.boat.remove(); w.node.remove();
          g.wave = null;
        }
      }
    }

    // --- 黒潮の沖：潮流（起きるかどうかは毎回ランダム。起きたら最後まで続く） ---
    function kuroshio(dt) {
      if (g.cur || g.noCurrent) return;
      if (g.noCurrent == null) {
        g.noCurrent = Math.random() >= CURRENT_CHANCE;
        g.next = rand(2, 9);
        if (g.noCurrent) return;
      }
      g.next -= dt;
      if (g.next > 0) return;
      g.cur = true;
      s.boostTo = CURRENT_SPEED;
      world.classList.add("is-current");
      el("current", Array.from({ length: 14 }, (_, i) =>
        `<i style="top:${5 + i * 6.8}%;--d:${(-Math.random() * 0.9).toFixed(2)}s;--w:${Math.round(rand(80, 260))}px"></i>`).join(""));

    }

    // --- 珊瑚の海：影の泡 ---
    function bite() {
      if (!g || s.mode !== "sango") return;
      const n = 3;
      for (let i = 0; i < n; i++) {
        const node = el("shade", SHADE_SVG);
        g.shadows.push({ node, a: (i / n) * Math.PI * 2, sp: rand(0.9, 1.5) * (i % 2 ? -1 : 1), d: rand(1.55, 1.95), x: 0, y: 0 });
      }
      document.getElementById("gauge").classList.add("is-capped");
      setHint(_t("影の泡をクリックして追いはらおう！ それまでゲージは 50% まで"));
    }
    function sango(dt) {
      g.shadows.forEach((h) => {
        h.a += h.sp * dt;
        const R = s.r * h.d;
        h.x = s.x + Math.cos(h.a) * R;
        h.y = s.y + Math.sin(h.a) * R * 0.8;
        h.node.style.transform = `translate(${h.x}px, ${h.y}px)`;
      });
    }
    function cap() {
      return g && g.shadows.length ? 0.5 : 1;
    }
    function press(x, y) {
      if (g && g.umi && g.umi.node && umiPress(x, y)) return true;
      if (!g || !g.shadows.length) return false;
      const b = world.getBoundingClientRect(); // テンション中はズームしている
      const k = b.width / innerWidth;
      const h = g.shadows.find((h) => Math.hypot(x - (b.left + h.x * k), y - (b.top + h.y * k)) < 34 * k + 8);
      if (!h) return false;
      g.shadows = g.shadows.filter((o) => o !== h);
      h.node.classList.add("is-pop");
      setTimeout(() => h.node.remove(), 450);
      Sound.sfx("bulle");
      popup(_t("ぱちん！"), x, y - 26, "pop", g.shadows.length ? _t("あと {n}", { n: g.shadows.length }) : _t("ゲージの上限が もどった！"));
      if (!g.shadows.length) {
        document.getElementById("gauge").classList.remove("is-capped");
        setHint(touch ? _t("中の円がいっぱいになった瞬間に、円をタップ！") : _t("中の円がいっぱいになった瞬間に、円をクリック！"));
      }
      return true;
    }

    // --- 深海：まっくら＋アンコウの光 ---
    function shinkai(dt) {
      g.dark.style.setProperty("--mx", mouse.x + "px");
      g.dark.style.setProperty("--my", mouse.y + "px");
      g.lureNext -= dt;
      if (!g.lure && g.lureNext <= 0) {
        g.lure = { t: 0, x: rand(0.15, 0.85) * innerWidth, y: rand(0.25, 0.75) * innerHeight, life: rand(2.2, 3.2) };
        g.lureNext = rand(6, 10);
      }
      if (g.lure) {
        const L = g.lure;
        L.t += dt;
        const k = Math.sin(Math.min(1, L.t / L.life) * Math.PI); // ふわっと明るくなって消える
        L.x += Math.sin(L.t * 1.7) * 18 * dt;
        L.y += Math.cos(L.t * 1.3) * 12 * dt;
        g.dark.style.setProperty("--lx", L.x + "px");
        g.dark.style.setProperty("--ly", L.y + "px");
        g.dark.style.setProperty("--lr", Math.round(110 * k) + "px");
        g.glow.style.setProperty("--lk", k.toFixed(3));
        g.glow.style.transform = `translate(${L.x}px, ${L.y}px)`;
        if (L.t >= L.life) { g.lure = null; g.dark.style.setProperty("--lr", "0px"); g.glow.style.setProperty("--lk", 0); }
      }
    }

    // --- 竜宮の海：海坊主 ---
    // アタリのあと、ときどき大きな頭が浮かんでくる。目をゆっくり開けていくので、
    // 目をタップして閉じさせる。開ききると見つかって、魚が逃げる（何も釣れない）
    function umibozu(dt) {
      const m = g.umi;
      if (s.phase !== "tension") return;
      if (!m.node) {
        m.wait -= dt;
        if (m.wait > 0) return;
        m.node = el("umibozu", UMI_SVG);
        Sound.sfx("umibozu");
        m.eyes = m.node.querySelectorAll(".umibozu__eye");
        m.k = 0; m.rest = 1.2; m.closes = 0; m.up = 0;
        setHint(_t("海坊主だ！ 目が開ききる前に、目をタップ！"));
      }
      m.up = Math.min(1, m.up + dt / 1.6);
      m.node.style.setProperty("--up", m.up.toFixed(3));
      if (m.leave != null) {
        m.leave += dt;
        m.node.style.setProperty("--up", Math.max(0, 1 - m.leave / 1.2).toFixed(3));
        if (m.leave > 1.2) { m.node.remove(); g.umi = null; }
        return;
      }
      if (m.rest > 0) m.rest -= dt;
      else m.k = Math.min(1, m.k + dt / UMI_OPEN);
      m.node.style.setProperty("--eye", m.k.toFixed(3));
      m.node.classList.toggle("is-wide", m.k > 0.7);
      if (m.k >= 1) end("escape");
    }
    function umiPress(x, y) {
      const m = g.umi;
      if (m.leave != null || m.up < 0.6) return false;
      const hit = [...m.eyes].some((e) => {
        const b = e.getBoundingClientRect();
        const r = Math.max(b.width, 40);
        return Math.hypot(x - (b.left + b.width / 2), y - (b.top + b.height / 2)) < r;
      });
      if (!hit) return false;
      m.k = 0; m.rest = 0.9; m.closes++;
      m.node.style.setProperty("--eye", 0);
      m.node.classList.remove("is-wide");
      Sound.sfx("pishat");
      popup(_t("ぴしゃっ"), x, y - 24, "pop", m.closes >= UMI_CLOSES ? _t("海坊主は しずんでいった") : _t("目を閉じた"));
      m.node.classList.remove("is-shut"); void m.node.offsetWidth; m.node.classList.add("is-shut");
      if (m.closes >= UMI_CLOSES) {
        m.leave = 0;
        const all = fishData.filter((f) => f.sea === "ryugu" && !f.grandpa).every((f) => catches[f.id]);
        if (all && !catches.ojiichan && Math.random() < GRANDPA_CHANCE) { // おじいちゃんは一度だけ
          fishingPool = fishData.filter((f) => f.grandpa); // 釣れるのはおじいちゃん
          popup("……！", x, y - 70, "mode", _t("海坊主のうしろに、だれかいる"));
        }
        setHint(touch ? _t("中の円がいっぱいになった瞬間に、円をタップ！") : _t("中の円がいっぱいになった瞬間に、円をクリック！"));
      }
      return true;
    }

    return { start, stop, update, bite, cap, press };
  })();

  const BOAT_SVG = `<svg viewBox="0 0 120 60" aria-hidden="true">
    <path d="M44 10 v26 M44 12 l26 22 h-26 Z" fill="#fff" stroke="#3E4A50" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M10 38 h100 l-12 14 h-76 Z" fill="#fff" stroke="#3E4A50" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M18 44 h86" stroke="#E2443E" stroke-width="3"/>
    <path d="M0 56 q10 -5 20 0 t20 0 t20 0 t20 0 t20 0 t20 0" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".9"/>
  </svg>`;
  // 引き波：船から広がる3本の輪（水の円と同じ線）
  const WAKE_SVG = `<svg viewBox="0 0 200 200" aria-hidden="true">
    <circle cx="100" cy="100" r="98"/><circle cx="100" cy="100" r="91"/><circle cx="100" cy="100" r="84"/>
  </svg>`;
  // 海坊主：水面から出た大きな黒い頭と、2つの目
  const UMI_SVG = `<svg viewBox="0 0 400 240" aria-hidden="true">
    <path d="M30 240 Q20 60 200 40 Q380 60 370 240Z" fill="#0A1322"/>
    <path d="M90 70 Q200 22 310 70" stroke="#1C2C44" stroke-width="6" fill="none" opacity=".8"/>
    <g class="umibozu__eye" style="--x:140px"><ellipse cx="140" cy="104" rx="34" ry="22" class="umibozu__glow"/><ellipse cx="140" cy="104" rx="26" ry="18" class="umibozu__iris"/><circle cx="140" cy="104" r="7" class="umibozu__pupil"/></g>
    <g class="umibozu__eye" style="--x:260px"><ellipse cx="260" cy="104" rx="34" ry="22" class="umibozu__glow"/><ellipse cx="260" cy="104" rx="26" ry="18" class="umibozu__iris"/><circle cx="260" cy="104" r="7" class="umibozu__pupil"/></g>
    <path d="M0 236 Q100 222 200 236 T400 232 V240 H0Z" fill="#132A44" opacity=".9"/>
  </svg>`;
  const SHADE_SVG = `<svg viewBox="0 0 70 70" aria-hidden="true">
    <circle cx="35" cy="35" r="31"/>
    <path class="shade__fish" d="M16 36 c6 -9 22 -11 32 -3 l8 -6 v16 l-8 -6 c-10 8 -26 6 -32 -1 Z"/>
    <circle class="shade__shine" cx="24" cy="22" r="6"/>
  </svg>`;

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

  // お手本の手：追うあいだは円についていき、テンションでは いっぱいになる瞬間に押す
  function coachTick() {
    const show = s.coach && ((s.phase === "follow" && s.followOk < 1) || (s.phase === "tension" && s.taps < 3));
    coachHand.hidden = !show;
    if (!show) return;
    const b = target.getBoundingClientRect();
    coachHand.style.transform = `translate(${b.left + b.width / 2 - 6}px, ${b.top + b.height / 2 - 4}px)`;
    if (s.phase === "tension") {
      const T = s.period * (1 - 0.15 * s.gauge);
      coachHand.classList.toggle("is-press", s.cycle / T > 0.9);
    } else coachHand.classList.remove("is-press");
  }
  function coachOff() {
    coachHand.hidden = true;
    easyTag.hidden = true;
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
