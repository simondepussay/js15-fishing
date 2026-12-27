// 音：BGM（場面ごと）と効果音。音はぜんぶ tools/audio のプログラムで合成したもの
// ブラウザは、さいしょに画面をさわるまで音を出せないので、そこで始める
const Sound = (() => {
  const KEY = "tsuri-sound";
  const pref = Object.assign({ music: true, sfx: true }, JSON.parse(localStorage.getItem(KEY) || "{}"));
  const AC = window.AudioContext || window.webkitAudioContext;
  const MUSIC_VOL = 0.5, SFX_VOL = 0.8;
  // 効果音ごとの音量（ほかとくらべて大きすぎ・小さすぎを直す）
  const VOL = { bouton: 0.3, page: 0.7, moulinet: 0.5, good: 0.8, great: 0.85, piece: 0.7, sursaut: 0.6, umibozu: 1, nourriture: 0.8 };
  const SFX = ["lancer", "mord", "good", "great", "perfect", "miss", "moulinet", "attrape", "rare", "fuite", "vague", "bulle", "umibozu", "pishat", "nourriture", "sursaut", "piece", "achat", "medaille", "bouton", "page", "entrer"];
  let ctx = null, musicBus = null, sfxBus = null, unlocked = false;
  const bufs = {}, loading = {};
  let scene = null, want = null, cur = null;
  // ふんいきが大事な場面では、BGM を少し下げる（秒）
  const DUCK = { attrape: 1.4, rare: 2.4, medaille: 2.2, umibozu: 2.6, entrer: 1.8 };
  const ALT = 0.4;        // チュートリアルのあとは、4割くらいで「もう1曲」のほうを流す
  const FIRST_CATCHES = 3; // はじめの3匹までは、いつもの曲だけ

  function ensure() {
    if (ctx || !AC) return;
    ctx = new AC();
    musicBus = ctx.createGain(); musicBus.gain.value = pref.music ? MUSIC_VOL : 0; musicBus.connect(ctx.destination);
    sfxBus = ctx.createGain(); sfxBus.gain.value = pref.sfx ? SFX_VOL : 0; sfxBus.connect(ctx.destination);
  }
  function load(path) {
    if (bufs[path]) return Promise.resolve(bufs[path]);
    if (loading[path]) return loading[path];
    return (loading[path] = fetch(path)
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(r.status)))
      .then((a) => new Promise((res, rej) => ctx.decodeAudioData(a, res, rej)))
      .then((b) => (bufs[path] = b))
      .catch(() => { delete loading[path]; return null; }));
  }
  function unlock() {
    ensure();
    if (!ctx) return;
    if (ctx.state === "suspended" && !document.hidden) ctx.resume();
    if (unlocked) return;
    unlocked = true;
    for (const n of SFX) load(`audio/sfx/${n}.m4a`);
    tick();
  }
  addEventListener("pointerdown", unlock, true);
  addEventListener("keydown", unlock, true);

  // 効果音
  function sfx(name, vol = 1) {
    if (!pref.sfx || !ctx || ctx.state !== "running") return;
    const b = bufs[`audio/sfx/${name}.m4a`];
    if (!b) return;
    const src = ctx.createBufferSource();
    src.buffer = b;
    const g = ctx.createGain();
    g.gain.value = vol * (VOL[name] ?? 1);
    src.connect(g).connect(sfxBus);
    src.start();
    if (DUCK[name]) duck(DUCK[name]);
  }
  function duck(sec) {
    if (!pref.music) return;
    const t = ctx.currentTime, g = musicBus.gain;
    g.cancelScheduledValues(t);
    g.setValueAtTime(g.value, t);
    g.linearRampToValueAtTime(MUSIC_VOL * 0.35, t + 0.15);
    g.setValueAtTime(MUSIC_VOL * 0.35, t + sec);
    g.linearRampToValueAtTime(MUSIC_VOL, t + sec + 1.2);
  }

  // BGM：場面が変わったら、ゆっくり入れかえる
  async function play(name) {
    if (!ctx || (cur && cur.name === name)) return;
    const b = await load(`audio/music/${name}.m4a`);
    if (!b || want !== name || (cur && cur.name === name)) return;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = b; src.loop = true;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + 1.6);
    src.connect(g).connect(musicBus);
    src.start(t);
    const old = cur;
    cur = { name, src, g };
    if (old) {
      old.g.gain.cancelScheduledValues(t);
      old.g.gain.setValueAtTime(old.g.gain.value, t);
      old.g.gain.linearRampToValueAtTime(0, t + 1.2);
      old.src.stop(t + 1.3);
    }
  }
  // いまの場面：水族館 → 水族館の曲、本 → 本の曲、それ以外 → いまの海の曲
  function current() {
    if (document.body.classList.contains("aqua-open")) return "aquarium";
    const book = document.getElementById("book");
    if (book && !book.hidden) return "livre";
    return (typeof stats !== "undefined" && stats.sea) || "port";
  }
  // その場面で流す曲を決める（場面に入るたびに、くじをひく）
  function pick(s) {
    if (s === "livre") return s;
    const early = typeof stats === "undefined" || (stats.landed || 0) < FIRST_CATCHES;
    if (early || Math.random() >= ALT) return s;
    // もう1曲：その場面の2曲目か、すでに開いたほかの海の曲（まだの海の曲は流さない）
    const pool = [s + "_b"];
    if (s !== "aquarium" && typeof stats !== "undefined") for (const o of stats.seas || []) if (o !== s) pool.push(o);
    return pool[Math.floor(Math.random() * pool.length)];
  }
  function tick() {
    const s = current();
    if (s !== scene) { scene = s; want = pick(s); if (pref.music) play(want); }
  }
  setInterval(() => { if (unlocked) tick(); }, 400);

  // 画面を閉じたら止める
  document.addEventListener("visibilitychange", () => {
    if (!ctx || !unlocked) return;
    if (document.hidden) ctx.suspend(); else ctx.resume();
  });

  // ボタンの音（自分の音があるものはのぞく）
  document.addEventListener("click", (e) => {
    const b = e.target.closest("button, summary");
    if (!b || b.disabled || b.closest("[data-flip], [data-snd], .awa__b, #feedBtn")) return;
    sfx("bouton");
  }, true);

  // 設定（プロフィールのメニュー）
  function set(key, on) {
    pref[key] = on;
    localStorage.setItem(KEY, JSON.stringify(pref));
    if (!ctx) return;
    const bus = key === "music" ? musicBus : sfxBus, t = ctx.currentTime;
    bus.gain.cancelScheduledValues(t);
    bus.gain.setValueAtTime(bus.gain.value, t);
    bus.gain.linearRampToValueAtTime(on ? (key === "music" ? MUSIC_VOL : SFX_VOL) : 0, t + 0.4);
    if (key === "music" && on && want) play(want);
  }
  function menuPart() {
    const btn = (k, icon, label) => `<button type="button" class="snd__b${pref[k] ? " is-on" : ""}" data-snd="${k}" aria-pressed="${pref[k]}">${icon}<span>${label}</span></button>`;
    return `<div class="snd">${btn("music", '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/></svg>', _t("音楽"))}${btn("sfx", '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>', _t("効果音"))}</div>`;
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-snd]");
    if (!b) return;
    const k = b.dataset.snd, on = !pref[k];
    set(k, on);
    b.classList.toggle("is-on", on);
    b.setAttribute("aria-pressed", on);
    if (k === "sfx" && on) sfx("bouton");
  });

  return { sfx, menuPart, get music() { return pref.music; }, get effects() { return pref.sfx; } };
})();
