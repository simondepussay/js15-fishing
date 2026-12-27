// ことば（多言語）
// - 日本語が元。ほかのことばは js/lang/<code>.js にある（LANG_DATA[code] = { ui, data }）
// - ui：日本語の文 → 訳。見つからなければ日本語のまま
// - data：魚・海・おはなし・メダルなどのデータを、読みこんだあとで上書きする
// - えらんだことばは localStorage に。なければブラウザのことば。リストにないときは日本語
// - iPhone アプリは、同じファイルを tools/export-data.mjs で書き出して使う
const I18N = (() => {
  const LANGS = {
    ja: "日本語", en: "English", fr: "Français", de: "Deutsch", es: "Español",
    "zh-Hans": "简体中文", "zh-Hant": "繁體中文", ko: "한국어",
  };
  const KEY = "fishsea.lang";

  function fromBrowser() {
    for (const raw of navigator.languages || [navigator.language || "ja"]) {
      const l = raw.toLowerCase();
      if (l.startsWith("zh")) return /hant|tw|hk|mo/.test(l) ? "zh-Hant" : "zh-Hans";
      const base = l.split("-")[0];
      if (LANGS[base]) return base;
    }
    return "ja";
  }

  let saved = null;
  try { saved = localStorage.getItem(KEY); } catch (_) {}
  const lang = LANGS[saved] ? saved : fromBrowser();

  window.LANG_DATA = window.LANG_DATA || {};
  // ページを読みこむ途中なので、そのことばのファイルを すぐ続けて読みこむ
  if (lang !== "ja") document.write(`<script src="js/lang/${lang}.js"><\/script>`);
  document.documentElement.lang = lang;

  const pack = () => window.LANG_DATA[lang] || {};

  /** 日本語の文を訳す。{n} などは vars で入れる */
  function t(ja, vars) {
    let s = (pack().ui || {})[ja] ?? ja;
    if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => (vars[k] ?? m));
    return s;
  }

  /** データ（配列）を id ごとに上書きする。fields にないものは そのまま */
  function patch(list, group) {
    const d = (pack().data || {})[group];
    if (!d || !list) return;
    for (const item of list) {
      const tr = d[item.id];
      if (tr) Object.assign(item, tr);
    }
  }

  /** HTML に書いてある日本語（文字・aria-label・title・placeholder）を訳す */
  function translateDOM(root = document.body) {
    const ui = pack().ui;
    if (!ui || !root) return;
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      const txt = n.nodeValue.trim();
      if (txt && ui[txt] != null) n.nodeValue = n.nodeValue.replace(txt, ui[txt]);
    }
    root.querySelectorAll("[aria-label],[title],[placeholder]").forEach((el) => {
      for (const a of ["aria-label", "title", "placeholder"]) {
        const v = el.getAttribute(a);
        if (v && ui[v] != null) el.setAttribute(a, ui[v]);
      }
    });
  }

  function set(code) {
    if (!LANGS[code]) return;
    try { localStorage.setItem(KEY, code); } catch (_) {}
    location.reload();
  }

  return { lang, LANGS, t, patch, translateDOM, set };
})();
const _t = I18N.t;   // 訳す：_t("日本語", { n: 3 })
