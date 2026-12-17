// 本：目次・遊び方・記録・図鑑（1ページに2匹、見開き2ページ）

const Book = (() => {
  const $ = (id) => document.getElementById(id);
  const book = $("book");
  const spreadEl = book.querySelector(".book__spread");
  const left = $("pageL");
  const right = $("pageR");
  const modal = $("detail");

  const PER_PAGE = 2;
  const FISH_FIRST = 6;
  // 図鑑は海ごとに、1ページ2匹
  const FISH_LIST = [];
  SEAS.forEach((sea) => {
    const list = fishData.filter((f) => f.sea === sea.id);
    const n = Math.ceil(list.length / PER_PAGE);
    for (let i = 0; i < n; i++) FISH_LIST.push({ sea, list: list.slice(i * PER_PAGE, i * PER_PAGE + PER_PAGE), i, n });
  });
  const FISH_PAGES = FISH_LIST.length;
  const seaFirstPage = (id) => FISH_FIRST + FISH_LIST.findIndex((p) => p.sea.id === id);
  const JUNK_FIRST = FISH_FIRST + FISH_PAGES;
  const JUNK_PAGES = Math.ceil(junkData.length / PER_PAGE);
  const LAST = JUNK_FIRST + JUNK_PAGES; // 最後のページ（おわり）
  const SPREADS = Math.ceil((LAST + 1) / 2);

  // 2冊の本：チュートリアル（遊び方・記録）と 図鑑（海ごと・がらくた）
  const BOOKS = {
    tuto: {
      spreads: [0, Math.floor((FISH_FIRST - 1) / 2)],
      tabs: [
        { label: "遊び方", page: 1, color: "var(--turquoise)" },
        { label: "記録", page: 4, color: "#2F9E6E" },
      ],
      cover: { kicker: "FISHING NOTE", title: "釣り手帳", sub: "遊び方・記録", cls: "" },
    },
    zukan: {
      spreads: [Math.floor(FISH_FIRST / 2), SPREADS - 1],
      tabs: [
        ...SEAS.map((sea) => ({ label: sea.name, page: seaFirstPage(sea.id), color: sea.color })),
        { label: "がらくた", page: JUNK_FIRST, color: "#8A7A5C" },
      ],
      cover: { kicker: "FISH ENCYCLOPEDIA", title: "魚図鑑", sub: "海ごとの魚・がらくた", cls: " cover--zukan" },
    },
  };
  let mode = "tuto";

  let spread = 0;
  let busy = false;
  let open = false;

  // ---------- ページの中身 ----------

  function page(n) {
    if (n === 0) return menuPage();
    if (n === 1) return tuto1();
    if (n === 2) return tuto2();
    if (n === 3) return tuto3();
    if (n === 4) return stats1();
    if (n === 5) return stats2();
    if (n >= FISH_FIRST && n < JUNK_FIRST) return fishPage(n - FISH_FIRST);
    if (n >= JUNK_FIRST && n < LAST) return junkPage(n - JUNK_FIRST);
    if (n === LAST) return endPage();
    return "";
  }

  // ページ番号：図鑑は図鑑の最初のページを 1 として数える
  function folio(n) {
    return `<p class="folio">${n >= FISH_FIRST ? n - FISH_FIRST + 1 : n}</p>`;
  }

  function menuPage() {
    return `
      <h2 class="ptitle">目次</h2>
      <ol class="toc">
        ${BOOKS.tuto.tabs.map((s) => `<li><button type="button" data-goto="${s.page}"><span>${s.label}</span><i></i><b>${s.page}</b></button></li>`).join("")}
      </ol>
      <p class="pnote">魚の図鑑は、下の「図鑑」ボタンから。</p>
      <p class="pnote">ページの端をクリック、左右にドラッグ（スマホはスワイプ）、または ← → キーでめくれます。<br>Esc で本を閉じます。</p>
      <div class="stamp">釣り<br>手帳</div>`;
  }

  function tuto1() {
    return `
      <h2 class="ptitle">遊び方 <small>1 / 3</small></h2>
      <section class="step">
        <h3><span>1</span>キャスト</h3>
        <p>「釣りをする」を押すと、仕掛けが海に落ちます。</p>
      </section>
      <section class="step">
        <h3><span>2</span>追いかける</h3>
        <div class="demo demo--follow"><i class="demo__circle"></i><i class="demo__cursor"></i></div>
        <p>円は右へ泳ぎ、大きさも変わります。カーソルを<strong>円の中</strong>に入れておくと、まわりの線がたまります。外に出ると減ります。</p>
        <p>線が一周すると<strong>アタリ</strong>！</p>
      </section>
      <section class="step">
        <h3><span>+</span>海を開放する</h3>
        <p>上のバーで海をえらべます。釣ったお金（所持金）で新しい海を開放すると、もっとあざやかな魚に出会えます。先の海ほど、値段も魚の価値もずっと高くなります。</p>
      </section>
      <section class="step">
        <h3><span>+</span>水族館とショップ</h3>
        <p>釣った魚を20匹まで水槽に入れられます。水族館の「ショップ」で買った飾りは、ドラッグで自由に置けます。水槽をクリックすると、ガラスをたたけます（魚がびっくりして、飾りのかげに隠れる魚も）。</p>
        <p>魚を展示すると、お客さんの入館料がたまります（12時間分まで）。魚のおなかがすくと入館料が減り、26時間えさがないと死んでしまう魚も。1つの海の魚を全種類そろえると、入館料が +25%。水槽に置いた飾りにも、それぞれ効果があります（高い飾りほど強い）。モアイ像を置くと魚を30匹、クトゥルフの神殿なら40匹まで入れられます。</p>
        <p>魚の大きさは「小・中・大・特大」の4つ。ごくまれに、とても大きな「ヌシ」が釣れます。いらない魚は水族館で売れます（釣ったときの値段の10%）。</p>
        <p>上のバーでニックネームを決めると、「釣り免許証」が作られます。</p>
      </section>
      ${folio(1)}`;
  }

  function tuto2() {
    return `
      <h2 class="ptitle">遊び方 <small>2 / 3</small></h2>
      <section class="step">
        <h3><span>3</span>テンション</h3>
        <p>円が<strong class="red">赤</strong>くなり、画面がゆれます。ここからが勝負。</p>
      </section>
      <section class="step">
        <h3><span>4</span>リズムでクリック</h3>
        <div class="demo demo--rhythm"><i class="demo__circle"></i><i class="demo__fill"></i></div>
        <p>中の円がふくらんで<strong>いっぱいになった瞬間</strong>に、赤い円をクリック。</p>
        <table class="grades">
          <tr><th class="perfect">PERFECT</th><td>±60ms</td><td>大きく上がる</td></tr>
          <tr><th class="great">GREAT</th><td>±120ms</td><td>上がる</td></tr>
          <tr><th class="good">GOOD</th><td>±200ms</td><td>少し上がる</td></tr>
          <tr><th class="miss">MISS</th><td>それ以外</td><td>−7%</td></tr>
        </table>
      </section>
      ${folio(2)}`;
  }

  function tuto3() {
    const total = fishingPool.length;
    const rows = Object.keys(RARITY).map((k) => {
      const n = fishingPool.filter((f) => f.rarity === k).length;
      return `<tr><th style="color:${RARITY[k].color}">${stars(k)}</th><td>${RARITY[k].label}</td><td>${(n / total * 100).toFixed(1)}%</td></tr>`;
    }).join("");
    return `
      <h2 class="ptitle">遊び方 <small>3 / 3</small></h2>
      <section class="step">
        <h3><span>5</span>ゲージ</h3>
        <p>ゲージは <strong>20%</strong> から。何もしないと下がり、上にいるほど速く下がります。GOOD 以上なら、下がった分より少し多く戻ります。<strong>100%</strong> で釣れます。</p>
      </section>
      <section class="step">
        <h3><span>6</span>PERFECT とレア度</h3>
        <p>PERFECT 1回ごとにレアな魚が少しだけ出やすくなります（10回まで）。10回でもコモンが半分くらい釣れます。価値も少し上がります。</p>
        <table class="grades grades--rar">${rows}</table>
      </section>
      <section class="step">
        <h3><span>7</span>がらくた</h3>
        <p>ゲージが <strong>0%</strong> になると、魚に逃げられて長ぐつや自転車が釣れます。</p>
      </section>
      ${folio(3)}`;
  }

  function stats1() {
    const total = fishData.reduce((n, f) => n + (catches[f.id] || 0), 0);
    const found = fishData.filter((f) => catches[f.id]).length;
    const junk = Object.values(stats.junk).reduce((a, b) => a + b, 0);
    const rate = stats.fights ? Math.round((stats.landed / stats.fights) * 100) + "%" : "—";
    return `
      <h2 class="ptitle">記録</h2>
      <p class="bignum"><small>総額</small>${yen(stats.totalValue)}</p>
      <dl class="statlist">
        <div><dt>釣れた魚</dt><dd>${total} 匹</dd></div>
        <div><dt>発見</dt><dd>${found} / ${fishData.length}</dd></div>
        <div><dt>挑戦</dt><dd>${stats.fights} 回</dd></div>
        <div><dt>成功率</dt><dd>${rate}</dd></div>
        <div><dt>がらくた</dt><dd>${junk} 個</dd></div>
        <div><dt>PERFECT 合計</dt><dd>${stats.perfects}</dd></div>
        <div><dt>1回の最多 PERFECT</dt><dd>${stats.bestPerfects}</dd></div>
      </dl>
      ${folio(4)}`;
  }

  function stats2() {
    const by = Object.keys(RARITY).map((k) => ({
      k, n: fishData.filter((f) => f.rarity === k).reduce((a, f) => a + (catches[f.id] || 0), 0),
    }));
    const max = Math.max(1, ...by.map((b) => b.n));
    const log = stats.log.length
      ? stats.log.map((l) => `<li><span>${l.name}</span><span>${l.size ? l.size + " cm" : "—"}</span><span>${yen(l.value)}</span></li>`).join("")
      : `<li class="empty">まだ何も釣っていません。</li>`;
    return `
      <h2 class="ptitle">レア度べつ</h2>
      <ul class="bars">
        ${by.map((b) => `<li><span style="color:${RARITY[b.k].color}">${stars(b.k)}</span>
          <i><b style="width:${(b.n / max) * 100}%;background:${RARITY[b.k].color}"></b></i><em>${b.n}</em></li>`).join("")}
      </ul>
      <h2 class="ptitle ptitle--sub">最近の釣果</h2>
      <ul class="log">${log}</ul>
      ${folio(5)}`;
  }

  function fishPage(i) {
    const { sea, list, i: k, n } = FISH_LIST[i];
    return `
      <h2 class="ptitle ptitle--small" style="border-color:${sea.color}">図鑑・<span style="color:${sea.color}">${sea.name}</span> <small>${k + 1} / ${n}</small></h2>
      ${list.map(fishCard).join("")}
      ${folio(FISH_FIRST + i)}`;
  }

  function fishCard(f) {
    const n = catches[f.id] || 0;
    const no = String(f.no).padStart(2, "0");
    if (!n) {
      return `
        <article class="card">
          <div class="card__art silhouette">${fishSVG(f)}</div>
          <div class="card__text">
            <p class="card__no">No.${no}　<span style="color:${RARITY[f.rarity].color}">${stars(f.rarity)}</span></p>
            <h3>？？？</h3>
            <p class="card__hint">${stats.seas.includes(f.sea) ? "まだ見つけていない" : "未開放の海にいる"}</p>
          </div>
        </article>`;
    }
    return `
      <article class="card is-found" data-fish="${f.id}" tabindex="0" role="button" aria-label="${f.name}の詳細">
        <div class="card__art">${fishSVG(f)}</div>
        <div class="card__text">
          <p class="card__no">No.${no}　<span style="color:${RARITY[f.rarity].color}">${stars(f.rarity)}</span></p>
          <h3>${f.name}</h3>
          <dl>
            <div><dt>獲得</dt><dd>${n} 匹</dd></div>
            <div><dt>最大</dt><dd>${stats.best[f.id] || "—"} cm</dd></div>
          </dl>
          <p class="card__hint">クリックで詳細</p>
        </div>
      </article>`;
  }

  function junkPage(i) {
    const list = junkData.slice(i * PER_PAGE, i * PER_PAGE + PER_PAGE);
    return `
      <h2 class="ptitle ptitle--small">がらくた <small>${i + 1} / ${JUNK_PAGES}</small></h2>
      ${list.map((j) => {
        const n = stats.junk[j.id] || 0;
        return `
          <article class="card card--junk">
            <div class="card__art ${n ? "" : "silhouette"}">${junkSVG(j.id)}</div>
            <div class="card__text">
              <h3>${n ? j.name : "？？？"}</h3>
              ${n ? `<p class="card__note">${j.note}</p><dl><div><dt>回収</dt><dd>${n} 個</dd></div><div><dt>価値</dt><dd>${yen(j.value)}</dd></div></dl>` : `<p class="card__hint">ゲージが0になると……</p>`}
            </div>
          </article>`;
      }).join("")}
      ${folio(JUNK_FIRST + i)}`;
  }

  function endPage() {
    const found = fishData.filter((f) => catches[f.id]).length;
    return `
      <div class="endpage">
        <p class="endpage__big">${found === fishData.length ? "図鑑 完成！" : "つづく……"}</p>
        <p>${found} / ${fishData.length} 種類を発見</p>
        <p class="pnote">写真はアプリ内では読み込みません。<br>各魚の詳細から iNaturalist・Wikimedia Commons へ。</p>
      </div>
      ${folio(LAST)}`;
  }

  // ---------- 表示 ----------

  function render() {
    left.innerHTML = page(spread * 2);
    right.innerHTML = page(spread * 2 + 1);
    updateNav();
  }

  function updateNav() {
    const [a, z] = BOOKS[mode].spreads;
    book.querySelector("[data-flip='-1']").disabled = spread <= a;
    book.querySelector("[data-flip='1']").disabled = spread >= z;
    // 見開きの右ページまでに始まる、いちばん後ろのしおりが「今」
    const tabs = [...book.querySelectorAll(".book__tabs button")];
    const cur = tabs.filter((b) => +b.dataset.goto <= spread * 2 + 1).pop() || tabs[0];
    tabs.forEach((b) => b.classList.toggle("is-current", b === cur));
  }

  // めくる
  function goSpread(n) {
    const [a, z] = BOOKS[mode].spreads;
    n = Math.max(a, Math.min(z, n));
    if (n === spread || busy) return;
    const fwd = n > spread;
    const leaf = document.createElement("div");
    leaf.className = "leaf " + (fwd ? "leaf--fwd" : "leaf--back");
    leaf.innerHTML = fwd
      ? `<div class="leaf__face page page--right">${page(spread * 2 + 1)}</div><div class="leaf__face leaf__back page page--left">${page(n * 2)}</div>`
      : `<div class="leaf__face page page--left">${page(spread * 2)}</div><div class="leaf__face leaf__back page page--right">${page(n * 2 + 1)}</div>`;
    // 下のページは先に次のものへ
    if (fwd) right.innerHTML = page(n * 2 + 1);
    else left.innerHTML = page(n * 2);
    spreadEl.appendChild(leaf);
    busy = true;
    requestAnimationFrame(() => requestAnimationFrame(() => leaf.classList.add("is-turned")));
    leaf.addEventListener("transitionend", () => {
      spread = n;
      render();
      leaf.remove();
      busy = false;
    }, { once: true });
  }

  function goPage(p) {
    goSpread(Math.floor(p / 2));
  }

  // ---------- 開く・閉じる ----------

  // m：開く本（"tuto" = チュートリアル、"zukan" = 図鑑）
  function show(m = "tuto") {
    if (open) return;
    open = true;
    mode = BOOKS[m] ? m : "tuto";
    spread = BOOKS[mode].spreads[0];
    book.dataset.book = mode;
    book.querySelector(".book__tabs").innerHTML = BOOKS[mode].tabs
      .map((s) => `<button type="button" data-goto="${s.page}" style="background:${s.color}">${s.label}</button>`).join("");
    render();
    book.hidden = false;
    book.classList.add("is-closed", "is-opening");
    const cover = document.createElement("div");
    cover.className = "leaf leaf--fwd leaf--cover";
    cover.innerHTML = `
      <div class="leaf__face cover${BOOKS[mode].cover.cls}">
        <p class="cover__kicker">${BOOKS[mode].cover.kicker}</p>
        <h2 class="cover__title">${BOOKS[mode].cover.title}</h2>
        <div class="cover__fish">${fishSVG(mode === "zukan" ? fishData[fishData.length - 1] : fishData[0])}</div>
        <p class="cover__sub">${BOOKS[mode].cover.sub}</p>
      </div>
      <div class="leaf__face leaf__back page page--left">${page(spread * 2)}</div>`;
    spreadEl.appendChild(cover);
    busy = true;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      book.classList.add("is-open");
      setTimeout(() => {
        book.classList.remove("is-closed");
        cover.classList.add("is-turned");
      }, 250);
    }));
    cover.addEventListener("transitionend", (e) => {
      if (e.target !== cover) return;
      book.classList.remove("is-opening");
      cover.remove();
      busy = false;
    });
  }

  function hide() {
    if (!open) return;
    closeDetail();
    book.classList.remove("is-open", "is-opening");
    open = false;
    setTimeout(() => {
      if (!open) {
        book.hidden = true;
        spreadEl.querySelectorAll(".leaf").forEach((l) => l.remove());
        busy = false;
      }
    }, 350);
  }

  function refresh() {
    if (open && !busy) render();
  }

  // ---------- 詳細 ----------

  function openDetailFor(f) {
    const n = catches[f.id] || 0;
    if (!n) return;
    const r = RARITY[f.rarity];
    modal.querySelector(".modal__body").innerHTML = `
      <div class="detail__head">
        <div class="detail__art">${fishSVG(f)}</div>
        <div>
          <p class="card__no">No.${String(f.no).padStart(2, "0")}　<span style="color:${r.color}">${stars(f.rarity)} ${r.label}</span></p>
          <h2 id="detailTitle">${f.name}</h2>
          <p class="detail__latin">${f.latin}</p>
        </div>
      </div>
      <dl class="detail__list">
        <div><dt>体長</dt><dd>${f.size[0]}〜${f.size[1]} cm（ゲーム内の目安）</dd></div>
        <div><dt>分類</dt><dd>${f.taxonomy}</dd></div>
        <div><dt>生息環境</dt><dd>${f.habitat}</dd></div>
        <div><dt>分布</dt><dd>${f.distribution}</dd></div>
        <div><dt>食性</dt><dd>${f.diet}</dd></div>
        <div><dt>生態</dt><dd>${f.ecology}</dd></div>
        <div><dt>収集情報</dt><dd>獲得 ${n} 匹 ／ 最大 ${stats.best[f.id] || "—"} cm ／ 基本価値 ${yen(f.value)}${stats.first[f.id] ? ` ／ 初めて釣った日 ${stats.first[f.id]}` : ""}</dd></div>
      </dl>
      <p class="detail__refs"><span>参照資料・実写</span>
        ${f.links.map((l) => `<a href="${l.url}" target="_blank" rel="noopener noreferrer">${l.label}</a>`).join("")}
      </p>`;
    modal.hidden = false;
    modal.querySelector(".modal__close").focus();
  }

  function closeDetail() {
    modal.hidden = true;
  }

  // ---------- 操作 ----------

  // 指でスライド（スマホ）／クリックしたまま左右へ（PC）でめくる
  let swipe = null;
  let swiped = false;
  spreadEl.addEventListener("pointerdown", (e) => {
    swipe = { x: e.clientX, y: e.clientY };
  });
  addEventListener("pointerup", (e) => {
    if (!swipe || !open) return;
    const dx = e.clientX - swipe.x, dy = e.clientY - swipe.y;
    swipe = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      swiped = true; // このあとの click は無視
      setTimeout(() => { swiped = false; }, 50);
      goSpread(spread + (dx < 0 ? 1 : -1)); // 左へスライド = 次へ
    }
  });
  addEventListener("pointercancel", () => { swipe = null; });

  book.addEventListener("click", (e) => {
    if (swiped) return;
    const go = e.target.closest("[data-goto]");
    if (go) return goPage(+go.dataset.goto);
    const flip = e.target.closest("[data-flip]");
    if (flip) return goSpread(spread + +flip.dataset.flip);
    if (e.target.closest("[data-close]")) return hide();
    const card = e.target.closest("[data-fish]");
    if (card) return openDetailFor(fishData.find((f) => f.id === card.dataset.fish));
    // ページの外側の端でめくる
    const pg = e.target.closest(".page");
    if (pg && !e.target.closest("button, a")) {
      const b = pg.getBoundingClientRect();
      if (pg === right && e.clientX > b.right - 70) goSpread(spread + 1);
      if (pg === left && e.clientX < b.left + 70) goSpread(spread - 1);
    }
  });

  book.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && e.target.dataset.fish) {
      openDetailFor(fishData.find((f) => f.id === e.target.dataset.fish));
    }
  });

  modal.addEventListener("click", (e) => {
    if (e.target === modal || e.target.closest(".modal__close")) closeDetail();
  });

  addEventListener("keydown", (e) => {
    if (!open) return;
    if (e.key === "Escape") return modal.hidden ? hide() : closeDetail();
    if (!modal.hidden) return;
    if (e.key === "ArrowRight") goSpread(spread + 1);
    if (e.key === "ArrowLeft") goSpread(spread - 1);
  });

  // 下のドック：「図鑑」は図鑑のページ、「チュートリアル」は遊び方のページで開く
  $("bookBtn").addEventListener("click", () => {
    if (!Game.playing) show("zukan");
  });
  $("tutoBtn").addEventListener("click", () => {
    if (!Game.playing) show("tuto");
  });


  return { show, hide, refresh, openDetail: openDetailFor };
})();

// app.js から使う（図鑑の魚を選んだとき）
function openDetail(fish) {
  Book.openDetail(fish);
}
