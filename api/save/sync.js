// 記録の同期：ブラウザは「前回サーバーとそろえた記録」と「いまの記録」の差を
// 小さな操作（アクション）にして送り、サーバーはそれを自分の記録に足していく。
// だから2台で同時に遊んでも、釣った魚やお金がたがいに消しあわない。
//
//   Sync.diff(base, cur) → 操作の配列
//   Sync.apply(state, ops) → state をその場で書きかえて返す
//
// 項目ごとのまとめ方：
//   add    … 回数・お金・匹数（差を足す）
//   max    … いちばん大きいサイズ、最多 PERFECT
//   min    … はじめて釣った日（早いほう）
//   union  … 開放した海（ふえるだけ）
//   keyed  … 飾り・お墓（uid ごとに追加・変更・削除）
//   multi  … 水槽の魚（同じ魚が何匹いるか）
//   log    … 最近の釣果（時刻でまとめて新しい8件）
//   best   … いちばんの大物（値段が高いほう）
//   quests … きょうの注文（1日3つ。はじめに届いたリストを使い、済みは消えない）
//   set    … それ以外（いまの海、えさの時刻など：あとから来たほう）
//
// ブラウザ（window.Sync）とサーバー（require）の両方で使う。

(function (root) {
  const COUNTERS = ["totalValue", "catchCut", "fights", "landed", "perfects", "spent", "sold", "gateEarned", "dead", "playSec", "questEarned"];
  const BAD = ["__proto__", "prototype", "constructor"];
  const BAG_SIZES = 5;

  function kind(p) {
    const n = p.length, a = p[0], b = p[1];
    if (n === 0) return "obj";
    if (a === "catches") return n === 1 ? "obj" : "add";
    if (a !== "stats") return "skip"; // savedAt など
    if (n === 1) return "obj";
    if (COUNTERS.includes(b)) return "add";
    if (b === "junk") return n === 2 ? "obj" : "add";
    if (b === "bag") return n === 2 ? "obj" : n <= 4 ? "arr" : "add"; // bag[id][サイズ] = [匹数, 値段の合計]
    if (b === "best") return n === 2 ? "obj" : "max";
    if (b === "bestPerfects") return "max";
    if (b === "first") return n === 2 ? "obj" : "min";
    if (b === "seas" || b === "storySeen" || b === "shops" || b === "rods") return "union";
    if (b === "gear") return n === 2 ? "obj" : "set"; // 海ごとの装備：gear[海] = さお（はずしたら ""）
    if (b === "medals") return n === 2 ? "obj" : "min"; // メダルは消えない（いちばん早く手に入れた時刻）
    if (b === "aquaItems" || b === "graves") return "keyed";
    if (b === "aquaFish") return "multi";
    if (b === "log") return "log";
    if (b === "quests") return "quests";
    if (b === "bestCatch") return "best";
    return "set";
  }

  const same = (x, y) => JSON.stringify(x) === JSON.stringify(y);
  const clone = (x) => (x === undefined ? undefined : JSON.parse(JSON.stringify(x)));

  // ---- きょうの注文 ----
  // 日付（"2026-12-9"）を日数に。読めないものは NaN
  const dayNum = (s) => { const m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s || ""); return m ? Date.UTC(+m[1], m[2] - 1, +m[3]) / 864e5 : NaN; };
  const isQuests = (q) => !!q && Array.isArray(q.list) && q.list.every((x) => x && typeof x.f === "string") && !isNaN(dayNum(q.day));
  // 時差（1日まで）より先の日付は、時計がまちがっている
  const tooFar = (q) => dayNum(q.day) > Date.now() / 864e5 + 1;
  const sameList = (a, b) => a.day === b.day && a.list.length === b.list.length && a.list.every((x, i) => x.f === b.list[i].f);

  // n = この操作で新しく済んだ注文の番号
  function mergeQuests(now, v, n, stats) {
    if (!isQuests(v) || (tooFar(v) && isQuests(now))) return now;
    v = { day: v.day, list: clone(v.list.slice(0, 3)) };
    if (!isQuests(now)) return v;
    const d = dayNum(v.day) - dayNum(now.day);
    if (d > 0 || (d < 0 && tooFar(now))) return v;
    if (d < 0) return now; // きのうまでの古いリスト
    const out = clone(now), eq = sameList(out, v), left = () => out.list.find((x) => !x.ok);
    (n || []).forEach((i) => {
      const q = v.list[i];
      if (!q) return;
      const t = eq ? (out.list[i].ok ? null : out.list[i]) : out.list.find((x) => x.f === q.f && !x.ok) || left();
      if (t) t.ok = 1;
      else stats.questEarned = (+stats.questEarned || 0) - (+q.g || 0); // もう済んでいた：お礼は1回だけ
    });
    if (eq) v.list.forEach((x, i) => { if (x.ok) out.list[i].ok = 1; });
    return out;
  }

  function counts(list) {
    const m = {};
    (list || []).forEach((x) => { const k = JSON.stringify(x); m[k] = (m[k] || 0) + 1; });
    return m;
  }

  function diff(base, cur, p = [], ops = []) {
    const k = kind(p);
    if (k === "skip") return ops;
    if (k === "obj" || k === "arr") {
      const b = base || {}, c = cur || {};
      const keys = new Set([...Object.keys(b), ...Object.keys(c)]);
      keys.forEach((key) => diff(b[key], c[key], p.concat(k === "arr" ? +key : key), ops));
      return ops;
    }
    switch (k) {
      case "add": {
        const d = (+cur || 0) - (+base || 0);
        if (d) ops.push({ o: "add", p, v: d });
        break;
      }
      case "max": case "min": case "best":
        if (cur != null && !same(cur, base)) ops.push({ o: k, p, v: cur });
        break;
      case "set":
        if (!same(cur, base)) ops.push({ o: "set", p, v: cur === undefined ? null : cur });
        break;
      case "quests": {
        if (!isQuests(cur)) break;
        const eq = isQuests(base) && sameList(base, cur);
        const n = cur.list.map((x, i) => (x.ok && !(eq && base.list[i].ok) ? i : -1)).filter((i) => i >= 0);
        if (!eq || n.length) ops.push({ o: "quests", p, v: cur, n });
        break;
      }
      case "union": {
        const v = (cur || []).filter((x) => !(base || []).includes(x));
        if (v.length) ops.push({ o: "union", p, v });
        break;
      }
      case "keyed": {
        const bm = new Map((base || []).map((x) => [x.uid, x]));
        const cm = new Map((cur || []).map((x) => [x.uid, x]));
        const put = [...cm.values()].filter((x) => !same(x, bm.get(x.uid)));
        const del = [...bm.keys()].filter((u) => !cm.has(u));
        if (put.length || del.length) ops.push({ o: "keyed", p, put, del });
        break;
      }
      case "multi": {
        const bc = counts(base), cc = counts(cur), v = [];
        new Set([...Object.keys(bc), ...Object.keys(cc)]).forEach((key) => {
          const d = (cc[key] || 0) - (bc[key] || 0);
          if (d) v.push({ k: key, d });
        });
        if (v.length) ops.push({ o: "multi", p, v });
        break;
      }
      case "log": {
        const seen = new Set((base || []).map((x) => x.at));
        const v = (cur || []).filter((x) => !seen.has(x.at));
        if (v.length) ops.push({ o: "log", p, v });
        break;
      }
    }
    return ops;
  }

  function container(p, i) {
    // bag[id] は サイズの段階ぶんの [匹数, 値段] をはじめから用意する
    if (p[1] === "bag" && i === 2) return Array.from({ length: BAG_SIZES }, () => [0, 0]);
    return typeof p[i + 1] === "number" ? [] : {};
  }

  function apply(state, ops) {
    (ops || []).forEach((op) => {
      const p = op && op.p;
      if (!Array.isArray(p) || !p.length || p.length > 6) return;
      if (p.some((key) => (typeof key !== "string" && typeof key !== "number") || BAD.includes(key))) return;
      if (p[0] !== "catches" && p[0] !== "stats") return;
      let o = state;
      for (let i = 0; i < p.length - 1; i++) {
        if (o[p[i]] == null || typeof o[p[i]] !== "object") o[p[i]] = container(p, i);
        o = o[p[i]];
      }
      const key = p[p.length - 1], now = o[key];
      if (kind(p) === "quests") { // 古い版の "set" も、ここでまとめる
        const q = mergeQuests(now, op.v, op.o === "quests" && Array.isArray(op.n) ? [...new Set(op.n)] : [], o);
        if (q !== undefined) o[key] = q;
        return;
      }
      switch (op.o) {
        case "add": o[key] = (+now || 0) + (+op.v || 0); break;
        case "max": o[key] = now == null ? op.v : Math.max(now, op.v); break;
        case "min": o[key] = now == null || op.v < now ? op.v : now; break;
        case "best": o[key] = !now || (op.v && op.v.value > now.value) ? op.v : now; break;
        case "set": o[key] = op.v; break;
        case "union": {
          const a = Array.isArray(now) ? now : (o[key] = []);
          (op.v || []).forEach((x) => { if (!a.includes(x)) a.push(x); });
          break;
        }
        case "keyed": {
          let a = Array.isArray(now) ? now : [];
          const del = new Set(op.del || []);
          a = a.filter((x) => !del.has(x.uid));
          (op.put || []).forEach((x) => {
            const i = a.findIndex((y) => y.uid === x.uid);
            if (i >= 0) a[i] = x; else a.push(x);
          });
          o[key] = a;
          break;
        }
        case "multi": {
          const a = Array.isArray(now) ? now : (o[key] = []);
          (op.v || []).forEach(({ k, d }) => {
            for (let n = 0; n < d; n++) a.push(JSON.parse(k));
            for (let n = 0; n < -d; n++) {
              const i = a.findIndex((x) => JSON.stringify(x) === k);
              if (i >= 0) a.splice(i, 1);
            }
          });
          break;
        }
        case "log": {
          const a = (Array.isArray(now) ? now : []).concat(op.v || []);
          const seen = new Set();
          o[key] = a
            .filter((x) => x && !seen.has(x.at) && seen.add(x.at))
            .sort((x, y) => y.at - x.at)
            .slice(0, 8);
          break;
        }
      }
    });
    return state;
  }

  const Sync = { diff, apply, clone, same };
  if (typeof module !== "undefined" && module.exports) module.exports = Sync;
  else root.Sync = Sync;
})(typeof window !== "undefined" ? window : globalThis);
