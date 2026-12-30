// 釣れた瞬間の「引きあげ」：釣りの円がまんなかに来て、めずらしさの色になり、
// 魚の影が大きくなって、最後に水からとび出して結果カードにおさまる。
// めずらしいほど長く、はでになる。画面をさわると とばせる。
//
//   Catch.play(魚, サイズの段階, { x, y, r }, 終わったら呼ぶ関数)
//   Catch.share(魚, info) … 伝説の魚とヌシだけ、結果カードに「シェア」をつける

const Catch = (() => {
  // rise：引きあげの長さ、leap：とび出してからの長さ、hush：とび出す直前の静けさ（秒）
  // w：魚の大きさ（画面の短いほうに対して）、dark：海の暗さ
  const LEVELS = [
    { rise: 0.35, leap: 0.6, hush: 0,    w: 0.48, dark: 0,    c: "#5BC7CD", steps: 1, ring: 0.12, jump: 0.12, shake: 0,   blast: 2,  drops: 14,  rays: 0,  ray: 0,    flash: 0.2 },
    { rise: 0.95, leap: 0.8, hush: 0,    w: 0.58, dark: 0.12, c: "#2F9E6E", steps: 1, ring: 0.15, jump: 0.15, shake: 1,   blast: 5,  drops: 30,  rays: 10, ray: 0.3,  flash: 0.4 },
    { rise: 2.2,  leap: 1.2, hush: 0.14, w: 0.74, dark: 0.66, c: "#2F6BE0", steps: 2, ring: 0.17, jump: 0.17, shake: 2.5, blast: 10, drops: 60,  rays: 12, ray: 0.45, flash: 0.7 },
    { rise: 3.8,  leap: 1.8, hush: 0.5,  w: 0.94, dark: 0.76, c: "#E0327A", steps: 4, ring: 0.19, jump: 0.17, shake: 4.5, blast: 18, drops: 90,  rays: 16, ray: 0.7,  flash: 1 },
    { rise: 4.9,  leap: 2.1, hush: 0.65, w: 1.28, dark: 0.82, c: "#F5B82E", steps: 4, ring: 0.19, jump: 0.12, shake: 6,   blast: 26, drops: 120, rays: 20, ray: 0.8,  flash: 1 }, // ヌシ
  ];
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = (x) => Math.max(0, Math.min(1, x));
  const part = (t, a, b) => (b <= a ? +(t >= a) : clamp((t - a) / (b - a)));
  const mix = (a, b, k) => a + (b - a) * k;
  const inOut = (x) => x * x * (3 - 2 * x), out = (x) => 1 - (1 - x) ** 3;
  const TAU = Math.PI * 2;
  let busy = false, canvas = null, g = null;

  const levelOf = (f, size) => (size === 4 ? 4 : RARITY[f.rarity].stars - 1);

  // 魚の絵を画像にする（影の絵も作っておく：毎フレーム SVG を描かないため）
  function fishImage(f) {
    const svg = fishSVG(f);
    const vb = svg.match(/viewBox="([^"]+)"/)[1].split(/[ ,]+/).map(Number);
    const pad = Math.max(vb[2], vb[3]) * 0.14;
    const x = vb[0] - pad, y = vb[1] - pad, w = vb[2] + 2 * pad, h = vb[3] + 2 * pad, k = 900 / w;
    const inner = svg.replace(/^\s*<svg[^>]*>|<\/svg>\s*$/g, "");
    const src = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${900}" height="${h * k}"><style>.oj-rod,.oj-bag,.oj-up{display:none}</style>${inner}</svg>`;
    return new Promise((ok) => {
      const img = new Image();
      img.onload = () => {
        const dark = document.createElement("canvas");
        dark.width = 450; dark.height = Math.round((h * k) / 2);
        const d = dark.getContext("2d");
        d.drawImage(img, 0, 0, dark.width, dark.height);
        d.globalCompositeOperation = "source-in";
        d.fillStyle = "#0A1E38";
        d.fillRect(0, 0, dark.width, dark.height);
        ok({ img, dark, w, h, fishW: vb[2] });
      };
      img.onerror = () => ok(null);
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(src);
    });
  }

  function setup() {
    if (canvas) return;
    canvas = document.createElement("canvas");
    canvas.className = "rise";
    canvas.setAttribute("aria-hidden", "true");
    canvas.hidden = true;
    document.body.appendChild(canvas);
    g = canvas.getContext("2d");
  }

  async function play(f, size, from, done) {
    const finish = () => { busy = false; document.body.classList.remove("is-rising"); done(); };
    if (calm.matches) { Sound.sfx(levelOf(f, size) > 1 ? "rare" : "attrape"); return done(); }
    busy = true;
    document.body.classList.add("is-rising");
    let im = null;
    try { setup(); im = await fishImage(f); } catch (_) {}
    if (!im) return finish();
    run(f, levelOf(f, size), from || {}, im, finish);
  }

  function run(f, lv, from, im, finish) {
    const L = LEVELS[lv], R = L.rise, quiet = R - L.hush;
    const dpr = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight, M = Math.min(W, H), far = Math.hypot(W, H);
    canvas.width = W * dpr; canvas.height = H * dpr; canvas.hidden = false;
    const css = getComputedStyle(document.body), foam = css.getPropertyValue("--bubble").trim() || "#5BC7CD", font = css.fontFamily;
    const cx = W / 2, cy = H * 0.47;
    const start = { x: from.x || cx, y: from.y || cy, r: from.r || M * 0.09 };
    let fw = Math.min(M * L.w, W * (lv === 4 ? 0.9 : 0.84));
    if ((im.h / im.fishW) * fw > H * 0.7) fw = (H * 0.7 * im.fishW) / im.h;

    // とび出したときの文字：どの言葉でも画面の幅におさまる大きさにする
    const word = lv === 4 ? _t("ヌシ！ とても大きい！") : lv ? RARITY[f.rarity].label : _t("釣れた！");
    let px = lv > 2 ? 64 : lv ? 52 : 46;
    for (g.font = `800 ${px}px ${font}`; px > 16 && g.measureText(word).width > W * 0.86;) g.font = `800 ${(px -= 2)}px ${font}`;

    let T = 0, last = performance.now(), beat = 0, nextBeat = 0.1, step = [0.5, 0.5, 0.6, 0.95, 0.95][lv];
    let waves = [], drops = [], leapt = false, shown = false;
    Sound.tension(lv, R, L.hush);
    if (lv > 1) Sound.duck(R + 1.2);
    const skip = () => { if (T > 0.25 && T < R - 0.05) { T = R - 0.02; Sound.hush(); } };
    canvas.addEventListener("pointerdown", skip);

    const ring = (x, y, r, c, a, lw) => {
      if (r <= 0 || a <= 0) return;
      g.globalAlpha = a;
      g.beginPath(); g.arc(x, y, r, 0, TAU);
      if (lw) { g.lineWidth = lw; g.strokeStyle = c; g.stroke(); } else { g.fillStyle = c; g.fill(); }
      g.globalAlpha = 1;
    };
    const cover = (c, a) => { if (a <= 0) return; g.globalAlpha = a; g.fillStyle = c; g.fillRect(-40, -40, W + 80, H + 80); g.globalAlpha = 1; };
    const fishAt = (x, y, w, { shadow, a = 1, flip = 1, rot = 0, wag = 0 } = {}) => {
      if (a <= 0) return;
      const k = w / im.fishW;
      g.save();
      g.globalAlpha = a;
      g.translate(x, y); g.rotate(rot); g.scale(k * flip, k);
      if (wag) g.transform(1, Math.sin(wag) * 0.06, 0, 1, 0, 0);
      g.drawImage(shadow ? im.dark : im.img, -im.w / 2, -im.h / 2, im.w, im.h);
      g.restore();
    };

    // 引きあげ：円の中の影が大きくなる
    function rising(dt, t) {
      const hush = t > quiet, u = part(t, 0, quiet);
      const e = inOut(part(t, 0, Math.min(0.5, R * 0.6))), x = mix(start.x, cx, e), y = mix(start.y, cy, e);
      let r = mix(start.r, M * L.ring, e) * (1 + beat * 0.13);
      if (hush) r *= 1 - 0.45 * out(part(t, quiet, R - L.hush * 0.4));
      const glow = g.createRadialGradient(x, y, 1, x, y, M * (0.2 + 0.35 * u));
      glow.addColorStop(0, L.c); glow.addColorStop(1, L.c + "00");
      cover(glow, (lv ? 0.25 + 0.4 * u : 0.1) + beat * 0.2);
      // 影は、太鼓に合わせて何回かに分けて近づく
      const n = L.steps, i = Math.floor(u * n);
      const near = n > 1 ? clamp((i + inOut(clamp((u * n - i) * 1.4))) / n) : u;
      const w = mix(r * 0.9, fw * 0.82, near ** 1.7), a = t * (lv > 2 ? 1.1 : 2) + 1, turn = (1 - near) * M * 0.17;
      if (lv === 4 && t > 0.9 && t < 2.6) { // ヌシ：画面より大きな影が まず通りすぎる
        const z = part(t, 0.9, 2.6);
        fishAt(mix(W + fw, -fw, z), cy + M * 0.06, fw * 1.7, { shadow: 1, a: 0.8 * Math.sin(z * Math.PI) ** 0.4, wag: t * 4 });
      }
      if (lv !== 4 || t >= 2.5) fishAt(x + Math.sin(a) * turn, y + Math.sin(t * 2.3) * turn * 0.3, w, { shadow: 1, a: 0.9, flip: hush || Math.cos(a) <= 0 ? 1 : -1, wag: hush ? 0 : t * (lv > 2 ? 7 : 11) });
      ring(x, y, r, L.c, 0.12);
      if (u < 0.4) ring(x, y, r, "#E2443E", 1 - u / 0.4, 4); // 釣りの赤い円から はじまる
      ring(x, y, r, L.c, Math.min(1, u * 2.5), 4 + beat * 4);
      if (lv === 4) { // 目がひらく
        const open = inOut(part(t, 2.5, 2.85)) * (1 - part(t, R - 0.7, R - 0.42));
        if (open > 0) {
          g.save(); g.translate(x, y); g.scale(1, Math.max(0.02, open));
          ring(0, 0, r * 0.92, "#F5B82E", 1); ring(0, 0, r * 0.78, "#FFE9AE", 1);
          g.fillStyle = "#0A1226"; g.beginPath(); g.ellipse(Math.sin(t * 3.4) * r * 0.22, 0, r * 0.17, r * 0.66, 0, 0, TAU); g.fill();
          g.restore();
        }
      }
      if (!hush && Math.random() < dt * (7 + lv * 7)) drops.push({ x: x + (Math.random() - 0.5) * w, y: y + M * 0.1, vx: 0, vy: -M * (0.2 + Math.random() * 0.3), g: 0, r: 3 + Math.random() * 7, c: foam, life: 2, line: 1 });
    }

    function burst() {
      leapt = true;
      waves = [];
      drops = drops.filter((d) => !d.line);
      Sound.burst(lv);
      Sound.sfx(lv > 1 ? "rare" : "attrape", 0.9);
      if (lv > 2) Sound.sfx("vague");
      for (let i = 0; i < L.drops; i++) {
        const a = Math.random() * TAU, v = M * (0.3 + Math.random() * (0.5 + lv * 0.2));
        drops.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - M * 0.25, g: M * 0.9, r: 3 + Math.random() * (5 + lv * 1.5), c: i % 3 ? foam : L.c, life: 1.3 + Math.random(), line: i % 2 });
      }
      for (let i = 0; i <= lv; i++) waves.push({ r: -i * M * 0.09, c: i % 2 ? "#fff" : L.c });
    }

    // とび出す：めずらしいほど、いちばん高いところで ゆっくり。最後はカードの場所へ
    function leaping(dt, t) {
      if (!leapt) burst();
      const q = part(t, R, R + L.leap);
      if (L.rays) {
        const len = far * L.ray * out(part(q, 0, 0.25));
        g.save(); g.translate(cx, cy); g.rotate(t * 0.25);
        g.globalAlpha = (0.12 + lv * 0.04) * (1 - part(q, 0.75, 1));
        for (let i = 0; i < L.rays; i++) {
          g.rotate(TAU / L.rays);
          g.fillStyle = i % 2 ? L.c : "#FFF6D8";
          g.beginPath(); g.moveTo(0, 0); g.lineTo(len, -len * 0.08); g.lineTo(len, len * 0.08); g.fill();
        }
        g.restore(); g.globalAlpha = 1;
      }
      const k = lv < 2 ? q : q < 0.25 ? out(q / 0.25) * 0.42 : q < 0.75 ? 0.42 + (q - 0.25) * 0.32 : 0.58 + inOut((q - 0.75) / 0.25) * 0.42;
      const land = inOut(part(q, 0.78, 1)), up = Math.sin(k * Math.PI) * H * L.jump * (1 - part(q, 0.85, 1));
      fishAt(cx, mix(cy, H * 0.36, land) - up, mix(fw * (0.8 + 0.2 * out(part(q, 0, 0.2))), Math.min(W * 0.8, 310), land),
        { rot: mix(0.55, 0, out(part(k, 0, 0.6))) - Math.sin(k * Math.PI) * 0.22, wag: q < 0.8 ? t * (lv > 2 ? 6 : 13) : 0, a: 1 - part(t, R + L.leap, R + L.leap + 0.25) });
      if (lv > 1 && q < 0.85 && Math.random() < dt * lv * 14) drops.push({ x: cx + (Math.random() - 0.5) * fw, y: cy - M * 0.2 + (Math.random() - 0.5) * M * 0.5, vx: 0, vy: M * 0.03, g: 0, r: 2 + Math.random() * 3, c: lv === 4 ? "#FFE07A" : "#fff", life: 0.8 });
      cover("#fff", (1 - part(t, R, R + 0.4)) * L.flash);
      const w0 = R + L.leap * 0.16, show = part(t, w0, w0 + 0.28), a = show * (1 - part(q, 0.82, 0.95));
      if (a > 0) {
        const z = mix(lv > 2 ? 2.6 : 1.6, 1, out(show));
        const text = (s, y, c) => { g.strokeText(s, 0, y); g.fillStyle = c; g.fillText(s, 0, y); };
        g.save(); g.translate(cx, H * 0.8); g.scale(z, z);
        g.globalAlpha = a; g.textAlign = "center"; g.lineJoin = "round"; g.lineWidth = px * 0.22; g.strokeStyle = "#fff";
        g.font = `800 ${px}px ${font}`;
        text(word, 0, lv === 4 ? "#C77A00" : lv ? L.c : "#123282");
        if (lv) { g.font = `800 ${px * 0.5}px sans-serif`; text("★".repeat(RARITY[f.rarity].stars), px * 0.72, "#F5B82E"); }
        g.restore(); g.globalAlpha = 1;
      }
      if (q >= 1 && !shown) { shown = true; finish(); }
    }

    function frame(now) {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now; T += dt;
      const t = T;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, W, H);
      const shake = t < R ? beat * L.shake : (1 - part(t, R, R + 0.6)) * L.blast;
      g.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
      cover(lv < 3 ? "#0B4678" : "#08203C", L.dark * inOut(part(t, 0.1, Math.min(1.8, R * 0.5))) * (1 - part(t, R, R + 0.15))
        + (lv > 1 ? 0.3 : 0) * part(t, R + 0.1, R + 0.3) * (1 - part(t, R + L.leap * 0.85, R + L.leap)));
      beat *= Math.exp(-dt * 7);
      if (t < quiet && t >= nextBeat) { // 海の輪が、だんだん速く ひろがる
        beat = 1;
        waves.push({ r: 0, c: lv ? L.c : foam });
        nextBeat += step;
        step = Math.max(0.14, step * (lv > 2 ? 0.87 : 0.84));
      }
      waves = waves.filter((w) => (w.r += dt * M * (0.55 + lv * 0.12)) < far * 0.6);
      for (const w of waves) ring(cx, cy, w.r, w.c, 0.5 * (1 - w.r / (far * 0.6)), 4);
      if (t < R) rising(dt, t); else leaping(dt, t);
      drops = drops.filter((d) => (d.life -= dt) > 0);
      for (const d of drops) {
        d.x += d.vx * dt; d.y += d.vy * dt; d.vy += d.g * dt;
        ring(d.x, d.y, d.r, d.c, Math.min(1, d.life * 2), d.line ? 2.5 : 0);
      }
      if (t < R + L.leap + 0.3) return requestAnimationFrame(frame);
      canvas.removeEventListener("pointerdown", skip);
      if (!busy) { canvas.hidden = true; canvas.width = canvas.height = 1; } // 大きな画像のメモリを返す
    }
    requestAnimationFrame(frame);
  }

  // ---------- シェア（伝説の魚とヌシだけ） ----------
  const SKY = { port: ["#FFFFFF", "#D4F5F5"], kuroshio: ["#EEF4FC", "#BBD2F2"], sango: ["#E6FBF8", "#FFF6E6"], shinkai: ["#8F8CC8", "#2A2F66"], ryugu: ["#DDF7EF", "#8FD8C4"] };

  async function card(f, info) {
    const lv = levelOf(f, info.sizeClass), r = RARITY[f.rarity], im = await fishImage(f);
    const c = document.createElement("canvas"), x = c.getContext("2d");
    c.width = 1080; c.height = 1350;
    const sky = x.createLinearGradient(0, 0, 0, 1350), [top, low] = SKY[f.sea] || SKY.port;
    sky.addColorStop(0, top); sky.addColorStop(1, low);
    x.fillStyle = sky; x.fillRect(0, 0, 1080, 1350);
    x.strokeStyle = "rgba(91,199,205,.28)"; x.lineWidth = 8;
    for (let i = 1; i < 18; i++) { x.beginPath(); x.arc(540, 1700, i * 100, 0, TAU); x.stroke(); }
    const box = (a, b, w, h, rad) => { // 角の丸い四角（古いブラウザには roundRect がない）
      x.beginPath(); x.moveTo(a + rad, b);
      x.arcTo(a + w, b, a + w, b + h, rad); x.arcTo(a + w, b + h, a, b + h, rad); x.arcTo(a, b + h, a, b, rad); x.arcTo(a, b, a + w, b, rad);
      x.closePath();
    };
    x.save();
    x.shadowColor = "rgba(18,50,70,.22)"; x.shadowBlur = 60; x.shadowOffsetY = 24;
    x.fillStyle = "#fff"; box(90, 170, 900, 980, 56); x.fill();
    x.restore();
    x.lineWidth = 12; x.strokeStyle = "#FFD54A"; x.stroke();
    const font = getComputedStyle(document.body).fontFamily;
    x.textAlign = "center";
    const text = (s, a, b, size, col, max = 820) => {
      x.fillStyle = col;
      for (x.font = `800 ${size}px ${font}`; size > 14 && x.measureText(s).width > max;) x.font = `800 ${(size -= 2)}px ${font}`;
      x.fillText(s, a, b);
    };
    text(_t("5つの海") === "5つの海" ? "5つの海  THE 5 SEAS" : _t("5つの海"), 540, 112, 46, "#1F6F80");
    text(`${r.label}  ${"★".repeat(r.stars)}`, 540, 262, 44, r.stars > 1 ? LEVELS[r.stars - 1].c : "#8AA3A8");
    if (lv === 4) text(_t("ヌシ！ とても大きい！"), 540, 322, 40, "#C77A00");
    if (im) { const k = Math.min(800 / im.w, 430 / im.h); x.drawImage(im.img, 540 - (im.w * k) / 2, 570 - (im.h * k) / 2, im.w * k, im.h * k); }
    text(f.name, 540, 880, 78, "#3E4A50");
    text(f.latin, 540, 935, 32, "#8AA3A8");
    x.fillStyle = "#D4F5F5";
    box(150, 975, 380, 125, 24); x.fill();
    box(550, 975, 380, 125, 24); x.fill();
    text(_t("サイズ"), 340, 1018, 28, "#8AA3A8", 350); text(`${info.size} cm`, 340, 1078, 50, "#3E4A50", 350);
    text(_t("価値"), 740, 1018, 28, "#8AA3A8", 350); text(yen(info.value), 740, 1078, 50, "#3E4A50", 350);
    text("tsurigame.simondepussay.com", 540, 1250, 34, "#1F6F80");
    return c;
  }

  function share(f, info) {
    if (levelOf(f, info.sizeClass) < 3) return;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "result__share";
    btn.title = _t("シェア");
    btn.setAttribute("aria-label", _t("シェア"));
    btn.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg>`;
    btn.addEventListener("click", () => openShare(f, info, btn));
    document.getElementById("result").appendChild(btn);
  }

  async function openShare(f, info, back) {
    if (document.querySelector(".share")) return;
    const c = await card(f, info);
    const blob = await new Promise((ok) => c.toBlob(ok, "image/png")); // 先に作る：Safari は押してすぐでないと共有できない
    const el = document.createElement("div");
    el.className = "share";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");
    el.setAttribute("aria-label", _t("シェア"));
    el.innerHTML = `<div><p><button type="button" class="btn" data-share>${_t("画像をシェア")}</button><button type="button" class="btn btn--sell" data-shut>${_t("閉じる")}</button></p></div>`;
    c.setAttribute("role", "img");
    c.setAttribute("aria-label", `${f.name} ${info.size} cm`);
    el.firstChild.prepend(c);
    const shut = () => { el.remove(); removeEventListener("keydown", key, true); if (back.isConnected) back.focus(); };
    const key = (e) => { if (e.key === "Escape") { e.stopPropagation(); shut(); } };
    addEventListener("keydown", key, true);
    el.addEventListener("click", (e) => {
      if (e.target === el || e.target.closest("[data-shut]")) return shut();
      if (e.target.closest("[data-share]") && blob) send(blob);
    });
    document.body.appendChild(el);
    el.querySelector("[data-share]").focus();
  }

  async function send(blob) {
    const file = new File([blob], "fish-sea.png", { type: "image/png" });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file] }); } catch (_) {} // やめたときも ここに来る
      return;
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "fish-sea.png";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  }

  return { play, share, card, get busy() { return busy; } };
})();
