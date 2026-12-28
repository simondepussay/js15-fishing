// 本：目次・遊び方・記録・図鑑（1ページに2匹、見開き2ページ）

const Book = (() => {
  const $ = (id) => document.getElementById(id);
  const book = $("book");
  const spreadEl = book.querySelector(".book__spread");
  const left = $("pageL");
  const right = $("pageR");
  const modal = $("detail");

  const PER_PAGE = 2;
  const MEDAL_FIRST = 8; // メダル（2ページ）
  const FISH_FIRST = 10;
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
  // おはなし（絵本）：とびらのページのあと、1ページ目がかならず左ページから始まるように
  const STORY_TITLE = JUNK_FIRST + JUNK_PAGES;
  const STORY_FIRST = STORY_TITLE + 1 + ((STORY_TITLE + 1) % 2);
  const LAST = STORY_FIRST + STORY.length; // 最後のページ（おわり）
  const SPREADS = Math.ceil((LAST + 1) / 2);

  // 2冊の本：チュートリアル（遊び方・記録）と 図鑑（海ごと・がらくた）
  const BOOKS = {
    tuto: {
      spreads: [0, Math.floor((FISH_FIRST - 1) / 2)],
      tabs: [
        { label: _t("遊び方"), page: 1, color: "var(--turquoise)" },
        { label: _t("海のしかけ"), page: 4, color: "#2354A5" },
        { label: _t("記録"), page: 6, color: "#2F9E6E" },
        { label: _t("メダル"), page: MEDAL_FIRST, color: "#E0A21A" },
      ],
      cover: { kicker: "FISHING NOTE", title: _t("釣り手帳"), sub: _t("遊び方・記録"), cls: "" },
    },
    zukan: {
      spreads: [Math.floor(FISH_FIRST / 2), SPREADS - 1],
      tabs: [
        ...SEAS.map((sea) => ({ label: sea.tab || sea.name, page: seaFirstPage(sea.id), color: sea.color })),
        { label: _t("がらくた"), page: JUNK_FIRST, color: "#8A7A5C" },
        { label: _t("おはなし"), page: STORY_TITLE, color: "#FF7A59" },
      ],
      cover: { kicker: "FISH ENCYCLOPEDIA", title: _t("魚図鑑"), sub: _t("海ごとの魚・がらくた・おはなし"), cls: " cover--zukan" },
    },
  };
  let mode = "tuto";

  let spread = 0;
  let busy = false;
  let open = false;
  // はじめて遊ぶとき：おはなしのプロローグだけを見せる本（閉じたら onClose）
  // 序章のうち、動く絵ができているページまで（いまは6ページ）
  let PROLOGUE = STORY.findIndex((p) => p.need || typeof STORY_ANIM === "undefined" || !STORY_ANIM[p.id]);
  if (PROLOGUE < 1) PROLOGUE = STORY.filter((p) => !p.need).length;
  let prologue = false;
  let onClose = null;
  const bounds = () => prologue
    ? [Math.floor(STORY_FIRST / 2), Math.floor((STORY_FIRST + PROLOGUE - 1) / 2)]
    : BOOKS[mode].spreads;

  // ---------- ページの中身 ----------

  function page(n) {
    if (n === 0) return menuPage();
    if (n === 1) return tuto1();
    if (n === 2) return tuto2();
    if (n === 3) return tuto3();
    if (n === 4) return rules(["port", "kuroshio", "sango"], 1);
    if (n === 5) return rules(["shinkai", "ryugu"], 2);
    if (n === 6) return stats1();
    if (n === 7) return stats2();
    if (n >= MEDAL_FIRST && n < FISH_FIRST) return Medals.page(n - MEDAL_FIRST) + folio(n);
    if (n >= FISH_FIRST && n < JUNK_FIRST) return fishPage(n - FISH_FIRST);
    if (n >= JUNK_FIRST && n < STORY_TITLE) return junkPage(n - JUNK_FIRST);
    if (n === STORY_TITLE) return storyTitle();
    if (n > STORY_TITLE && n < STORY_FIRST) return folio(n);
    if (n >= STORY_FIRST && n < LAST) return storyPage(n - STORY_FIRST);
    if (n === LAST) return endPage();
    return "";
  }

  // ページ番号：図鑑は図鑑の最初のページを 1 として数える
  function folio(n) {
    return `<p class="folio">${n >= FISH_FIRST ? n - FISH_FIRST + 1 : n}</p>`;
  }

  function menuPage() {
    return `
      <h2 class="ptitle">${_t("目次")}</h2>
      <ol class="toc">
        ${BOOKS.tuto.tabs.map((s) => `<li><button type="button" data-goto="${s.page}"><span>${s.label}</span><i></i><b>${s.page}</b></button></li>`).join("")}
      </ol>
      <p class="pnote">${_t("魚の図鑑は、下の「図鑑」ボタンから。")}</p>
      <p class="pnote">${_t("ページの端をクリック、左右にドラッグ（スマホはスワイプ）、または ← → キーでめくれます。<br>Esc で本を閉じます。")}</p>
      <div class="stamp">${_t("釣り<br>手帳")}</div>`;
  }

  function tuto1() {
    return `
      <h2 class="ptitle">${_t("遊び方 <small>1 / 3</small>")}</h2>
      <section class="step">
        <h3>${_t("<span>1</span>キャスト")}</h3>
        <p>${_t("「釣りをする」を押すと、仕掛けが海に落ちます。")}</p>
      </section>
      <section class="step">
        <h3>${_t("<span>2</span>追いかける")}</h3>
        <div class="demo demo--follow"><i class="demo__circle"></i><i class="demo__cursor"></i></div>
        <p>${_t("円は右へ泳ぎ、大きさも変わります。カーソルを<strong>円の中</strong>に入れておくと、まわりの線がたまります。外に出ると減ります。")}</p>
        <p>${_t("線が一周すると<strong>アタリ</strong>！")}</p>
      </section>
      <section class="step">
        <h3>${_t("<span>+</span>海を開放する")}</h3>
        <p>${_t("上のバーで海をえらべます。ひとつ前の海の魚を全種類（12種類）釣ったら、釣ったお金（所持金）で新しい海を開放できます。もっとあざやかな魚に出会えます。先の海ほど、値段も魚の価値もずっと高くなります。")}</p>
      </section>
      <section class="step">
        <h3>${_t("<span>+</span>水族館とショップ")}</h3>
        <p>${_t("釣った魚を20匹まで水槽に入れられます。水族館の「ショップ」で買った飾りは、ドラッグで自由に置けます。水槽をクリックすると、ガラスをたたけます（魚がびっくりして、飾りのかげに隠れる魚も）。")}</p>
        <p>${_t("魚を展示すると、お客さんの入館料がたまります（12時間分まで）。魚のおなかがすくと入館料が減り、26時間えさがないと死んでしまう魚も。1つの海の魚を全種類そろえると、入館料が +25%。水槽に置いた飾りにも、それぞれ効果があります（高い飾りほど強い）。モアイ像を置くと魚を30匹、クトゥルフの神殿なら40匹まで入れられます。")}</p>
        <p>${_t("魚の大きさは「小・中・大・特大」の4つ。ごくまれに、とても大きな「ヌシ」が釣れます。釣ったときにもらえるのは魚の値打ちの10%だけ。水族館で売ると、値打ちの90%ほどがもらえます。")}</p>
        <p>${_t("上のバーでニックネームを決めると、「釣り免許証」が作られます。")}</p>
      </section>
      ${folio(1)}`;
  }

  function tuto2() {
    return `
      <h2 class="ptitle">${_t("遊び方 <small>2 / 3</small>")}</h2>
      <section class="step">
        <h3>${_t("<span>3</span>テンション")}</h3>
        <p>${_t("円が<strong class=\"red\">赤</strong>くなり、画面がゆれます。ここからが勝負。")}</p>
      </section>
      <section class="step">
        <h3>${_t("<span>4</span>リズムでクリック")}</h3>
        <div class="demo demo--rhythm"><i class="demo__circle"></i><i class="demo__fill"></i></div>
        <p>${_t("中の円がふくらんで<strong>いっぱいになった瞬間</strong>に、赤い円をクリック。")}</p>
        <table class="grades">
          <tr><th class="perfect">PERFECT</th><td>±60ms</td><td>${_t("大きく上がる")}</td></tr>
          <tr><th class="great">GREAT</th><td>±120ms</td><td>${_t("上がる")}</td></tr>
          <tr><th class="good">GOOD</th><td>±200ms</td><td>${_t("少し上がる")}</td></tr>
          <tr><th class="miss">MISS</th><td>${_t("それ以外")}</td><td>−7%</td></tr>
        </table>
      </section>
      <section class="step">
        <h3>${_t("<span>+</span>幸運の泡")}</h3>
        <p>${_t("ときどき色つきの泡がのぼってきます。お金を払って割ると、次の1匹が<strong>レア以上</strong>になりやすくなります。いくつでも重ねられます。色で効き目と値段がちがい、海を開放するほど高くなります。")}</p>
        <p class="luck-key">${LUCK_BUBBLES.map((b) => `<span style="--c:${b.color}"><i></i>+${b.pts}</span>`).join("")}</p>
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
      <h2 class="ptitle">${_t("遊び方 <small>3 / 3</small>")}</h2>
      <section class="step">
        <h3>${_t("<span>5</span>ゲージ")}</h3>
        <p>${_t("ゲージは <strong>20%</strong> から。何もしないと下がり、上にいるほど速く下がります。GOOD 以上なら、下がった分より少し多く戻ります。<strong>100%</strong> で釣れます。")}</p>
      </section>
      <section class="step">
        <h3>${_t("<span>6</span>PERFECT とレア度")}</h3>
        <p>${_t("PERFECT 1回ごとにレアな魚が少しだけ出やすくなります（10回まで）。10回でもコモンが半分くらい釣れます。価値も少し上がります。")}</p>
        <table class="grades grades--rar">${rows}</table>
      </section>
      <section class="step">
        <h3>${_t("<span>7</span>がらくた")}</h3>
        <p>${_t("ゲージが <strong>0%</strong> になると、魚に逃げられて長ぐつや自転車が釣れます。")}</p>
      </section>
      ${folio(3)}`;
  }

  // 海ごとのしかけ：1ページに2つの海
  function rules(ids, k) {
    const cards = ids.map((id) => {
      const sea = SEAS.find((s) => s.id === id);
      const r = SEA_RULE[id];
      const open = stats.seas.includes(id);
      return `
      <section class="rule" style="--c:${sea.color}">
        <div class="rule__art">${RULE_ART[id]}</div>
        <h3>${sea.name}<small>${r.name}</small></h3>
        <p>${r.text}</p>
        ${open ? "" : `<p class="rule__lock">${_t("まだ開放していない海")}</p>`}
      </section>`;
    }).join("");
    return `
      <h2 class="ptitle">${_t("海のしかけ")} <small>${k} / 2</small></h2>
      ${k === 1 ? `<p class="pnote">${_t("海ごとに、釣りのじゃまが ひとつあります。")}</p>` : ""}
      ${cards}
      ${folio(3 + k)}`;
  }

  // しかけの小さな絵
  const RULE_ART = {
    port: `<svg viewBox="0 0 200 70" aria-hidden="true">
      <g fill="none" stroke="#5BC7CD" stroke-linecap="round"><circle cx="58" cy="22" r="20" stroke-width="3" opacity=".7"/><circle cx="58" cy="22" r="34" stroke-width="2.5" opacity=".45"/><circle cx="58" cy="22" r="48" stroke-width="2" opacity=".25"/></g>
      <path d="M44 4 v12 M44 5 l12 10 h-12 Z" fill="#fff" stroke="#3E4A50" stroke-width="1.6"/><path d="M30 17 h48 l-6 7 h-36 Z" fill="#fff" stroke="#3E4A50" stroke-width="1.6"/>
      <circle cx="150" cy="40" r="17" fill="rgba(91,199,205,.15)" stroke="#5BC7CD" stroke-width="2.5"/><path d="M118 40 h-14 M122 34 l-8 -5 M122 46 l-8 5" stroke="#5BC7CD" stroke-width="2.5" stroke-linecap="round"/></svg>`,
    kuroshio: `<svg viewBox="0 0 200 70" aria-hidden="true">
      <g stroke="#2354A5" stroke-width="2.5" stroke-linecap="round" opacity=".55"><path d="M10 16 h60"/><path d="M30 32 h80"/><path d="M6 50 h50"/><path d="M60 60 h40"/></g>
      <circle cx="150" cy="36" r="17" fill="rgba(35,84,165,.12)" stroke="#2354A5" stroke-width="2.5"/><path d="M114 30 l10 6 -10 6 M104 30 l10 6 -10 6" fill="none" stroke="#2354A5" stroke-width="2.5" stroke-linejoin="round"/></svg>`,
    sango: `<svg viewBox="0 0 200 70" aria-hidden="true">
      <circle cx="100" cy="36" r="17" fill="rgba(226,68,62,.2)" stroke="#E2443E" stroke-width="3"/>
      <g fill="rgba(255,255,255,.6)" stroke="#FF7A59" stroke-width="2"><circle cx="58" cy="30" r="11"/><circle cx="140" cy="22" r="11"/><circle cx="128" cy="58" r="9"/></g>
      <g fill="rgba(10,20,40,.55)"><ellipse cx="58" cy="31" rx="6" ry="3"/><ellipse cx="140" cy="23" rx="6" ry="3"/><ellipse cx="128" cy="58" rx="5" ry="2.5"/></g>
      <path d="M100 6 a30 30 0 0 1 30 30" fill="none" stroke="#FF7A59" stroke-width="1.5" stroke-dasharray="3 4"/></svg>`,
    shinkai: `<svg viewBox="0 0 200 70" aria-hidden="true">
      <rect width="200" height="70" rx="10" fill="#0B0E2A"/>
      <defs><radialGradient id="rg-l"><stop offset="0" stop-color="#C9C6F2"/><stop offset="1" stop-color="#C9C6F2" stop-opacity="0"/></radialGradient></defs>
      <circle cx="72" cy="36" r="30" fill="url(#rg-l)" opacity=".8"/><path d="M68 32 l10 4 -5 2 4 6 -3 2 -4 -6 -4 3 Z" fill="#fff"/>
      <circle cx="150" cy="26" r="4" fill="#E9FFF6"/><circle cx="150" cy="26" r="12" fill="rgba(150,255,220,.35)"/><path d="M150 30 q-6 14 -20 18" fill="none" stroke="#3A3F70" stroke-width="2"/></svg>`,
    ryugu: `<svg viewBox="0 0 200 70" aria-hidden="true">
      <rect width="200" height="70" rx="10" fill="#123246"/>
      <path d="M40 70 Q36 14 100 8 Q164 14 160 70Z" fill="#050C17"/>
      <ellipse cx="78" cy="38" rx="12" ry="4" fill="#CFEFE6"/><ellipse cx="122" cy="38" rx="12" ry="9" fill="#F4FFD6"/><circle cx="122" cy="38" r="3.5" fill="#050C17"/>
      <path d="M150 18 l8 8 M158 18 l-8 8" stroke="#FFE08A" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M0 64 Q50 58 100 64 T200 62 V70 H0Z" fill="#1C3C5C"/></svg>`,
  };

  function stats1() {
    const total = fishData.reduce((n, f) => n + (catches[f.id] || 0), 0);
    const found = fishData.filter((f) => catches[f.id]).length;
    const junk = Object.values(stats.junk).reduce((a, b) => a + b, 0);
    const rate = stats.fights ? Math.round((stats.landed / stats.fights) * 100) + "%" : "—";
    return `
      <h2 class="ptitle">${_t("記録")}</h2>
      <p class="bignum"><small>${_t("総額")}</small>${yen(stats.totalValue)}</p>
      <dl class="statlist">
        <div><dt>${_t("釣れた魚")}</dt><dd>${_t("{n} 匹", { n: total })}</dd></div>
        <div><dt>${_t("発見")}</dt><dd>${found} / ${fishData.length}</dd></div>
        <div><dt>${_t("遊んだ時間")}</dt><dd>${playTimeText(stats.playSec)}</dd></div>
        <div><dt>${_t("挑戦")}</dt><dd>${_t("{n} 回", { n: stats.fights })}</dd></div>
        <div><dt>${_t("成功率")}</dt><dd>${rate}</dd></div>
        <div><dt>${_t("がらくた")}</dt><dd>${_t("{n} 個", { n: junk })}</dd></div>
        <div><dt>${_t("PERFECT 合計")}</dt><dd>${stats.perfects}</dd></div>
        <div><dt>${_t("1回の最多 PERFECT")}</dt><dd>${stats.bestPerfects}</dd></div>
      </dl>
      ${folio(6)}`;
  }

  function stats2() {
    const by = Object.keys(RARITY).map((k) => ({
      k, n: fishData.filter((f) => f.rarity === k).reduce((a, f) => a + (catches[f.id] || 0), 0),
    }));
    const max = Math.max(1, ...by.map((b) => b.n));
    const log = stats.log.length
      ? stats.log.map((l) => `<li><span>${l.name}</span><span>${l.size ? l.size + " cm" : "—"}</span><span>${yen(l.value)}</span></li>`).join("")
      : `<li class="empty">${_t("まだ何も釣っていません。")}</li>`;
    return `
      <h2 class="ptitle">${_t("レア度べつ")}</h2>
      <ul class="bars">
        ${by.map((b) => `<li><span style="color:${RARITY[b.k].color}">${stars(b.k)}</span>
          <i><b style="width:${(b.n / max) * 100}%;background:${RARITY[b.k].color}"></b></i><em>${b.n}</em></li>`).join("")}
      </ul>
      <h2 class="ptitle ptitle--sub">${_t("最近の釣果")}</h2>
      <ul class="log">${log}</ul>
      ${folio(7)}`;
  }

  function fishPage(i) {
    const { sea, list, i: k, n } = FISH_LIST[i];
    return `
      <h2 class="ptitle ptitle--small" style="border-color:${sea.color}">${_t("図鑑・")}<span style="color:${sea.color}">${sea.name}</span> <small>${k + 1} / ${n}</small></h2>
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
            <p class="card__hint">${stats.seas.includes(f.sea) ? _t("まだ見つけていない") : _t("未開放の海にいる")}</p>
          </div>
        </article>`;
    }
    return `
      <article class="card is-found" data-fish="${f.id}" tabindex="0" role="button" aria-label="${_t("{fish}の詳細", { fish: f.name })}">
        <div class="card__art">${fishSVG(f)}</div>
        <div class="card__text">
          <p class="card__no">No.${no}　<span style="color:${RARITY[f.rarity].color}">${stars(f.rarity)}</span></p>
          <h3>${f.name}</h3>
          <dl>
            <div><dt>${_t("獲得")}</dt><dd>${_t("{n} 匹", { n })}</dd></div>
            <div><dt>${_t("最大")}</dt><dd>${stats.best[f.id] || "—"} cm</dd></div>
          </dl>
          <p class="card__hint">${_t("クリックで詳細")}</p>
        </div>
      </article>`;
  }

  function junkPage(i) {
    const list = junkData.slice(i * PER_PAGE, i * PER_PAGE + PER_PAGE);
    return `
      <h2 class="ptitle ptitle--small">${_t("がらくた")} <small>${i + 1} / ${JUNK_PAGES}</small></h2>
      ${list.map((j) => {
        const n = stats.junk[j.id] || 0;
        return `
          <article class="card card--junk">
            <div class="card__art ${n ? "" : "silhouette"}">${junkSVG(j.id)}</div>
            <div class="card__text">
              <h3>${n ? j.name : "？？？"}</h3>
              ${n ? `<p class="card__note">${j.note}</p><dl><div><dt>${_t("回収")}</dt><dd>${_t("{n} 個", { n })}</dd></div><div><dt>${_t("価値")}</dt><dd>${yen(j.value)}</dd></div></dl>` : `<p class="card__hint">${_t("ゲージが0になると……")}</p>`}
            </div>
          </article>`;
      }).join("")}
      ${folio(JUNK_FIRST + i)}`;
  }

  function storyTitle() {
    return `
      <div class="story-title">
        <p class="story__kicker">${_t("おはなし")}</p>
        <div class="story-title__art">${storySVG("end")}</div>
        <h2>${_t("おじいちゃんの水族館")}</h2>
        <p>${_t("祖父をさがす、海の旅")}</p>
      </div>
      ${folio(STORY_TITLE)}`;
  }

  // おはなし：上に絵、下に俳句（3行）。まだ読めないページはかげ絵とヒント
  function storyPage(i) {
    const p = STORY[i];
    const ok = storyOpen(p, stats.seas, catches);
    const art = p.img ? `<img src="${p.img}" alt="">` : (ok && storyAnim(p.id)) || storySVG(p.id);
    return `
      <p class="story__kicker">${_t("おはなし")} <span>${i + 1} / ${STORY.length}</span></p>
      <figure class="story${ok ? "" : " is-locked"}">
        <div class="story__art">${art}${ok ? "" : `<svg class="story__lock" viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="7" width="10" height="8" rx="1.5"/><path d="M5 7V5a3 3 0 0 1 6 0v2"/></svg>`}</div>
        <figcaption>${ok ? `<span class="haiku">${p.text.map((t) => `<span>${t}</span>`).join("")}</span>` : `<span class="story__hint">${storyHint(p)}</span>`}</figcaption>
      </figure>
      ${folio(STORY_FIRST + i)}`;
  }

  function endPage() {
    const found = fishData.filter((f) => catches[f.id]).length;
    return `
      <div class="endpage">
        <p class="endpage__big">${found === fishData.length ? _t("図鑑 完成！") : _t("つづく……")}</p>
        <p>${_t("{n} / {all} 種類を発見", { n: found, all: fishData.length })}</p>
        <p class="pnote">${_t("写真はアプリ内では読み込みません。<br>各魚の詳細から iNaturalist・Wikimedia Commons へ。")}</p>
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
    const [a, z] = bounds();
    book.querySelector("[data-flip='-1']").disabled = spread <= a;
    book.querySelector("[data-flip='1']").disabled = spread >= z;
    const closeBtn = book.querySelector(".book__nav [data-close]");
    closeBtn.textContent = prologue ? (spread >= z ? _t("釣りに出かける →") : _t("スキップ")) : _t("閉じる");
    closeBtn.classList.toggle("is-go", prologue && spread >= z);
    // 見開きの右ページまでに始まる、いちばん後ろのしおりが「今」
    const tabs = [...book.querySelectorAll(".book__tabs button")];
    const cur = tabs.filter((b) => +b.dataset.goto <= spread * 2 + 1).pop() || tabs[0];
    tabs.forEach((b) => b.classList.toggle("is-current", b === cur));
  }

  // めくる
  function goSpread(n) {
    const [a, z] = bounds();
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
    Sound.sfx("page");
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
  function show(m = "tuto", p) {
    if (open) return;
    open = true;
    mode = BOOKS[m] ? m : "tuto";
    spread = BOOKS[mode].spreads[0];
    if (p != null) spread = Math.max(spread, Math.min(BOOKS[mode].spreads[1], Math.floor(p / 2)));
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
        <div class="cover__fish">${fishSVG(mode === "zukan" ? fishData.find((f) => f.id === "coelacanth") : fishData[0])}</div>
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
    if (prologue) {
      prologue = false;
      delete book.dataset.prologue;
    }
    if (onClose) {
      const cb = onClose;
      onClose = null;
      setTimeout(cb, 380);
    }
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
        <div><dt>${_t("体長")}</dt><dd>${_t("{a}〜{b} cm（ゲーム内の目安）", { a: f.size[0], b: f.size[1] })}</dd></div>
        <div><dt>${_t("分類")}</dt><dd>${f.taxonomy}</dd></div>
        <div><dt>${_t("生息環境")}</dt><dd>${f.habitat}</dd></div>
        <div><dt>${_t("分布")}</dt><dd>${f.distribution}</dd></div>
        <div><dt>${_t("食性")}</dt><dd>${f.diet}</dd></div>
        <div><dt>${_t("生態")}</dt><dd>${f.ecology}</dd></div>
        <div><dt>${_t("収集情報")}</dt><dd>${_t("獲得 {n} 匹 ／ 最大 {max} cm ／ 基本価値 {p}", { n, max: stats.best[f.id] || "—", p: yen(f.value) })}${stats.first[f.id] ? _t(" ／ 初めて釣った日 {d}", { d: stats.first[f.id] }) : ""}</dd></div>
      </dl>
      <p class="detail__refs"><span>${_t("参照資料・実写")}</span>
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


  // はじめて遊ぶとき：おはなしの1ページ目から開き、プロローグだけめくれる
  function startPrologue(cb) {
    if (open) return;
    prologue = true;
    onClose = cb;
    book.dataset.prologue = "";
    show("zukan", STORY_FIRST);
  }

  // 新しく読めるようになったおはなしのページ：本をそのページで開いて見せる
  // （海を開放した・亀やおじいちゃんを釣った…）。釣りのあいだは、終わるまで待つ
  const storyIds = () => STORY.filter((p) => storyOpen(p, stats.seas, catches)).map((p) => p.id);
  setInterval(() => {
    const now = storyIds();
    if (!Array.isArray(stats.storySeen)) { stats.storySeen = now; return; } // いままで読めたページは、もう見たことに
    const fresh = now.filter((id) => !stats.storySeen.includes(id));
    if (!fresh.length) return;
    if (open || Game.playing || !book.hidden || document.querySelector(".ask")) return;
    if (stats.onboard && stats.onboard !== "done") return; // はじめての案内のあいだは見せない
    stats.storySeen = now;
    save();
    show("zukan", STORY_FIRST + STORY.findIndex((p) => p.id === fresh[0]));
  }, 900);

  return { show, hide, refresh, openDetail: openDetailFor, startPrologue, get isOpen() { return open; } };
})();

// app.js から使う（図鑑の魚を選んだとき）
function openDetail(fish) {
  Book.openDetail(fish);
}
