// アカウント：Microsoft Entra External ID（メール＋パスワード、Apple、Google）
// ログインしていないとき：ブラウザだけに保存（今まで通り）
// ログインしているとき：記録を /api/save に保存し、どのパソコンでも続きから遊べる
//
// annuaire pas encore configuré (AUTH_CONFIG.configured = false) : on garde la
// connexion intégrée de Static Web Apps (GitHub / Microsoft) en attendant.
//
// 接続は MSAL（js/vendor/msal-browser.min.js）。ゲームの API には
// アクセストークンを x-tsuri-token ヘッダーで送る（Authorization は SWA が使うため）。

const Account = (() => {
  const box = document.getElementById("account");
  const join = document.getElementById("join");
  const cfg = window.AUTH_CONFIG || {};
  const LINK_KEY = "js15-fishing-user"; // このブラウザの記録が、どのユーザーのものか
  const PROVIDER_KEY = "js15-fishing-provider"; // 前回ログインしたサービス（自動で入りなおす）
  const RETRY_KEY = "js15-fishing-autologin";   // このタブで自動ログインを試したか（くり返さない）
  const swa = !cfg.configured; // 旧方式：SWA のログイン（GitHub / Microsoft）
  let app = null;
  let me = null; // MSAL のアカウント（旧方式では SWA の clientPrincipal）
  let timer = null;
  let authOk = false;   // ログインが使えるか（ローカルのサーバーでは使えない）
  let editing = false;  // ニックネームを入力中
  let sync = "loading"; // アカウントの記録："loading" 読み込み中 / "ok" / "error"

  // ニックネームと釣り免許証はアカウントのもの。ブラウザの古い記録に残っていたら、
  // はじめてログインしたときにアカウントへ引きつぐ（それまでは表示しない）
  const legacy = identityOf(stats);
  IDENTITY.forEach((k) => { stats[k] = ""; });

  async function init() {
    render();
    if (swa) return initSwa();
    if (typeof msal === "undefined") return;
    app = new msal.PublicClientApplication({
      auth: {
        clientId: cfg.clientId,
        authority: `https://${cfg.subdomain}.ciamlogin.com/`,
        knownAuthorities: [`${cfg.subdomain}.ciamlogin.com`],
        redirectUri: location.origin + "/",
        postLogoutRedirectUri: location.origin + "/",
      },
      cache: { cacheLocation: "localStorage" },
    });
    await app.initialize();
    authOk = true;
    try {
      const r = await app.handleRedirectPromise();
      if (r && r.account) app.setActiveAccount(r.account);
    } catch (e) {
      showNotice(_t("ログインできませんでした。もう一度お試しください。"));
    }
    me = app.getActiveAccount() || app.getAllAccounts()[0] || null;
    if (me) app.setActiveAccount(me);
    render();
    goneNotice();
    if (me) await pull();
  }

  // ---- 旧方式（SWA のログイン） ----
  async function initSwa() {
    try {
      const r = await fetch("/.auth/me");
      if (!r.ok) return; // ローカル（python の server）ではログインなし
      const p = (await r.json()).clientPrincipal;
      authOk = true;
      me = p ? { swa: true, name: p.userDetails, username: p.userDetails, homeAccountId: p.userId, provider: p.identityProvider } : null;
    } catch (e) {
      return;
    }
    if (me) {
      localStorage.setItem(PROVIDER_KEY, me.provider);
      sessionStorage.removeItem(RETRY_KEY);
    } else if (autoLogin()) {
      return; // GitHub / Microsoft にまだログインしていれば、そのまま戻ってくる
    }
    render();
    if (me) await pull();
  }

  // セッションが切れていたら、前回と同じサービスで ひっそり入りなおす（1タブ1回だけ）
  function autoLogin() {
    const p = localStorage.getItem(PROVIDER_KEY);
    if (!p || !["github", "aad"].includes(p) || sessionStorage.getItem(RETRY_KEY)) return false;
    sessionStorage.setItem(RETRY_KEY, "1");
    location.replace(`/.auth/login/${p}?post_login_redirect_uri=${encodeURIComponent(location.pathname)}`);
    return true;
  }

  box.addEventListener("change", (e) => {
    if (e.target.matches("[data-lang]")) I18N.set(e.target.value);
  });

  function render() {
    // 開いているメニューは、作りなおしても開いたままにする
    const wasOpen = !!box.querySelector("details[open]");
    const nick = me && sync === "ok" ? stats.nickname : "";
    const who = me ? me.name || me.username || _t("プレイヤー") : "";
    const label = nick || (me ? short(who) : _t("ログイン"));
    let menu;
    if (!authOk) {
      menu = `<p class="login__hint">${_t("ニックネームと釣り免許証は、ログインすると作れます（このサーバーではログインできません）。")}</p>`;
    } else if (!me) {
      menu = authPart(who);
    } else {
      const top = sync === "ok" ? nickPart(nick)
        : sync === "error" ? `<p class="login__hint">${_t("アカウントの記録を読み込めませんでした。ページを読みこみ直してください。")}</p>`
        : `<p class="login__hint">${_t("アカウントを読み込み中…")}</p>`;
      menu = `${top}<hr>${authPart(who)}`;
    }
    box.innerHTML = `
      <details class="login"${editing || wasOpen ? " open" : ""}>
        <summary class="iconbtn${nick ? " is-nick" : ""}" title="${esc(nick || who || label)}">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4.5 4.5-6.5 8-6.5s7 2 8 6.5"/></svg>
          <span>${esc(short(label))}</span>
        </summary>
        <div class="login__menu">${menu}<hr>${Sound.menuPart()}${langPart()}</div>
      </details>`;
    if (editing) box.querySelector("[data-nick-input]")?.focus();
    // 所持金の左の帯：ログインできるのに、していないときだけ
    join.hidden = !authOk || !!me;
  }

  // ことば：えらぶと、そのことばで読みこみ直す
  function langPart() {
    const opts = Object.entries(I18N.LANGS).map(([k, v]) => `<option value="${k}"${k === I18N.lang ? " selected" : ""}>${v}</option>`).join("");
    return `<label class="login__lang"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 3.9 5.6 3.9 9s-1.3 6.4-3.9 9c-2.6-2.6-3.9-5.6-3.9-9S9.4 5.6 12 3Z"/></svg>
      <select data-lang aria-label="Language">${opts}</select></label>`;
  }

  // ニックネーム：決める → 釣り免許証が作られる
  function nickPart(nick) {
    if (nick && !editing) {
      return `
        <p class="login__nick">${_t("釣り人")} <b>${esc(nick)}</b></p>
        <button type="button" class="btn" data-license>${_t("釣り免許証を見る")}</button>
        <button type="button" class="linkbtn" data-rename>${_t("ニックネームを変える")}</button>`;
    }
    return `
      <label class="login__field">${_t("ニックネーム（12文字まで）")}
        <input type="text" maxlength="12" data-nick-input value="${esc(nick || "")}" placeholder="${_t("例：うみのすけ")}" autocomplete="nickname">
      </label>
      <button type="button" class="btn" data-nick>${nick ? _t("変更する") : _t("ニックネームを決める")}</button>
      ${nick ? `<button type="button" class="linkbtn" data-rename-cancel>${_t("やめる")}</button>` : `<p class="login__hint">${_t("決めると「釣り免許証」が作られます。")}</p>`}`;
  }

  function authPart(who) {
    const here = encodeURIComponent(location.pathname);
    if (swa && !me) {
      return `
        <p>${_t("ログインすると、ニックネームと釣り免許証が作れます。記録もどのパソコンでも続きから遊べます。")}</p>
        <a class="btn btn--ghost" href="/.auth/login/github?post_login_redirect_uri=${here}">${_t("GitHub でログイン")}</a>
        <a class="btn btn--ghost" href="/.auth/login/aad?post_login_redirect_uri=${here}">${_t("Microsoft でログイン")}</a>`;
    }
    if (swa && me) {
      return `
        <p>${esc(who)}（${me.provider === "aad" ? "Microsoft" : "GitHub"}）<br>${_t("記録はアカウントに保存されます。")}</p>
        <a class="btn btn--ghost" href="/.auth/logout?post_logout_redirect_uri=${here}" data-swa-logout>${_t("ログアウト")}</a>
        ${resetPart()}`;
    }
    if (!me) {
      return `
        <p>${_t("メールアドレス・Apple・Google で登録・ログインすると、ニックネームと釣り免許証が作れます。記録もどのパソコンでも続きから遊べます。")}</p>
        <button type="button" class="btn btn--ghost" data-login>${_t("ログイン / 新規登録")}</button>`;
    }
    return `
      <p>${esc(who)}${me.username && me.username !== who ? `<br><small>${esc(me.username)}</small>` : ""}<br>${_t("記録はアカウントに保存されます。")}</p>
      <button type="button" class="btn btn--ghost" data-logout>${_t("ログアウト")}</button>
      ${resetPart()}
      <button type="button" class="linkbtn login__reset" data-delete>${_t("アカウントを削除")}</button>`;
  }

  // リセットはログイン中だけ、ログアウトの下に置く
  function resetPart() {
    return `<button type="button" class="linkbtn login__reset" data-reset>${_t("リセット")}</button>`;
  }

  function setNick() {
    const input = box.querySelector("[data-nick-input]");
    const v = (input ? input.value : "").replace(/[\u0000-\u001f]/g, "").trim().slice(0, 12);
    if (!v) { input && input.focus(); return; }
    if (!me || sync !== "ok") return; // ニックネームはアカウントに保存するので、ログインが必要
    const first = !stats.nickname;
    stats.nickname = v;
    if (!stats.licenseNo) {
      stats.licenseNo = "第" + String(Math.floor(100000 + Math.random() * 900000)) + "号";
      stats.licenseDate = new Date().toISOString().slice(0, 10);
    }
    editing = false;
    save();
    render();
    if (first) {
      showNotice(_t("よろしく、{name}さん！ 釣り免許証ができました。", { name: v }));
      License.open();
    } else {
      showNotice(_t("ニックネームを「{name}」にしました。", { name: v }));
    }
  }

  box.addEventListener("click", (e) => {
    if (e.target.closest("[data-swa-logout]")) localStorage.removeItem(PROVIDER_KEY);
    if (e.target.closest("[data-nick]")) setNick();
    if (e.target.closest("[data-rename]")) { editing = true; render(); }
    if (e.target.closest("[data-rename-cancel]")) { editing = false; render(); }
    if (e.target.closest("[data-license]")) {
      box.querySelector("details").removeAttribute("open");
      License.open();
    }
    if (e.target.closest("[data-reset]")) {
      box.querySelector("details").removeAttribute("open");
      ask({
        kicker: _t("リセット"),
        title: _t("最初からやり直しますか？"),
        text: _t("釣った魚・図鑑・記録・水族館がすべて消えます。ニックネームと釣り免許証は残ります。"),
        ok: _t("リセットする"),
        cancel: _t("やめる"),
        danger: true,
      }).then((yes) => {
        if (!yes) return;
        whole = true; // リセットは「差」ではなく、まるごと置きかえる
        resetting = true; // サーバーで epoch を新しくする（ほかの端末の古い変化を断る）
        reset();
      });
    }
    if (e.target.closest("[data-delete]")) {
      box.querySelector("details").removeAttribute("open");
      ask({
        kicker: _t("アカウントを削除"),
        title: _t("アカウントを削除しますか？"),
        text: _t("アカウントと、サーバーの記録・ニックネームが完全に消えます。もとにもどせません。この端末の記録は残ります。"),
        ok: _t("削除する"),
        cancel: _t("キャンセル"),
        danger: true,
      }).then((yes) => { if (yes) deleteAccount(); });
    }
    if (e.target.closest("[data-login]")) app.loginRedirect({ scopes: [cfg.scope] });
    if (e.target.closest("[data-logout]")) app.logoutRedirect({ account: me });
  });

  join.addEventListener("click", () => {
    if (!swa) return void app.loginRedirect({ scopes: [cfg.scope] });
    box.querySelector("details").setAttribute("open", "");
  });

  // メニューの外をさわったら閉じる（Esc でも）
  document.addEventListener("pointerdown", (e) => {
    const d = box.querySelector("details[open]");
    if (d && !editing && !box.contains(e.target)) d.removeAttribute("open");
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") box.querySelector("details[open]")?.removeAttribute("open");
  });

  box.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && e.target.matches("[data-nick-input]")) setNick();
  });

  async function token() {
    const req = { scopes: [cfg.scope], account: me };
    try {
      return (await app.acquireTokenSilent(req)).accessToken;
    } catch (e) {
      if (e instanceof msal.InteractionRequiredAuthError) await app.acquireTokenRedirect(req);
      throw e;
    }
  }

  async function api(method, body) {
    // 旧方式では SWA が自分でログイン情報を API に渡す
    const auth = swa ? {} : { "x-tsuri-token": await token() };
    return fetch("/api/save", {
      method,
      headers: { ...auth, ...(body ? { "Content-Type": "application/json" } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  // アカウントを消す：サーバーが記録とアカウントを消したら、このブラウザからもログアウトする
  const GONE_KEY = "js15-fishing-gone"; // ログアウトからもどったときに出す知らせ
  async function deleteAccount() {
    clearTimeout(timer);
    let r;
    try { r = await api("DELETE"); } catch (e) { r = null; }
    if (!r || !(r.ok || r.status === 410)) {
      showNotice(_t("アカウントを削除できませんでした。電波を確かめて、もう一度お試しください。"));
      push();
      return;
    }
    leave(r.status === 202 ? "pending" : "done");
  }

  // 消えたアカウント：手もとの記録は残したまま、つながりだけ切る
  function leave(why) {
    const account = me;
    clearTimeout(timer);
    me = null;
    base = null;
    sync = "loading";
    IDENTITY.forEach((k) => { stats[k] = ""; });
    [LINK_KEY, BASE_KEY].forEach((k) => localStorage.removeItem(k));
    sessionStorage.setItem(GONE_KEY, why);
    render();
    app.logoutRedirect({ account });
  }

  function goneNotice() {
    // はじめの画面（splash）が出ているあいだは待つ
    if (document.documentElement.classList.contains("has-splash")) return void setTimeout(goneNotice, 400);
    const why = sessionStorage.getItem(GONE_KEY);
    if (!why) return;
    sessionStorage.removeItem(GONE_KEY);
    showNotice(why === "pending" ? _t("アカウントの削除を受けつけました。30日以内にすべて消えます。この端末の記録は残っています。")
      : why === "done" ? _t("アカウントを削除しました。この端末の記録は残っています。")
      : _t("このアカウントは削除されています。この端末の記録は残っています。"));
  }

  // ---- 同期 ----
  // base = 前回サーバーとそろえた記録。送るのは base といまの記録の「差」（js/sync.js の操作）だけ。
  // サーバーはその差を自分の記録に足すので、2台で同時に遊んでもたがいに消しあわない。
  const BASE_KEY = "js15-fishing-base";
  let base = null;      // { catches, stats }
  let rev = -1;         // サーバーの記録が何回目か
  let flushing = false, again = false, needPull = false;
  let resend = null;    // 届いたかわからない送信 { id, ops }：同じ id で送りなおす（二重に足さない）
  let whole = false;    // 次はまるごと置きかえる（リセットのあと）
  let resetting = false; // 次の PUT は「やり直し」
  let epoch = "";       // サーバーの記録の「やり直しの番号」。ちがう番号の base の差は送らない

  const snapshot = () => Sync.clone({ catches, stats });
  const core = (d) => ({ catches: d.catches || {}, stats: d.stats || {} });
  // 釣りの最中と水族館を開いているあいだは、記録をさしかえない（あとでまとめる）
  const busy = () => document.body.classList.contains("is-playing") || document.body.classList.contains("aqua-open");

  function saveBase() {
    const st = Object.assign({}, base.stats);
    IDENTITY.forEach((k) => delete st[k]); // ブラウザにはニックネームを残さない
    localStorage.setItem(BASE_KEY, JSON.stringify({ user: me.homeAccountId, rev, epoch, data: { catches: base.catches, stats: st } }));
  }

  // cloudEpoch：サーバーの記録の番号。やり直しのあとなら、前の base は使わない
  function storedBase(cloudEpoch) {
    try {
      const b = JSON.parse(localStorage.getItem(BASE_KEY) || "null");
      if (!b || b.user !== me.homeAccountId) return null;
      if ((b.epoch || "") !== cloudEpoch) return null;
      IDENTITY.forEach((k) => { b.data.stats[k] = stats[k]; }); // ニックネームは差に入れない
      return Sync.fixTimes(b.data);
    } catch (e) {
      return null;
    }
  }

  // サーバーの記録に、まだ送っていない手もとの変化をのせて、ゲームに反映する
  function adopt(server, pend) {
    // ほかの端末でやり直していた：手もとの変化は捨てて、サーバーの記録だけにする
    if ((server.epoch || "") !== epoch) {
      if (epoch || pend.length) showNotice(_t("ほかの端末で最初からやり直した記録を読み込みました。"));
      pend = [];
      epoch = server.epoch || "";
    }
    pend = Sync.guard(core(server), pend, { stats }); // 古い記録で死んだことになった魚は、もどす
    const merged = Sync.apply(Sync.clone(core(server)), pend);
    base = Sync.clone(core(server)); // copie : la partie ne doit pas modifier la base
    rev = server.rev;
    saveBase();
    if (!Sync.same(merged, snapshot())) {
      load(merged);
      storeLocal({ ...merged, savedAt: Date.now() });
    }
    if (pend.length) push();
  }

  // はじめてのログインで、このブラウザにもアカウントにも記録があるとき：どちらで遊ぶか（iPhone 版と同じ）
  const played = (d) => !!d && !!d.stats && ((d.stats.landed || 0) > 0 || (d.stats.fights || 0) > 0);
  function summary(name, d) {
    const st = Object.assign(newStats(), d.stats);
    const row = (k, v) => `<i>${k}<strong>${v}</strong></i>`;
    return `<span><b>${name}</b>${row(_t("発見"), fishData.filter((f) => (d.catches || {})[f.id] > 0).length)}${row(_t("所持金"), yen(st.totalValue - st.catchCut + st.sold + st.gateEarned + (st.questEarned || 0) - st.spent))}${row(_t("海"), (st.seas || []).length)}</span>`;
  }
  async function keepLocal(local, cloud) {
    for (;;) {
      const account = await ask({
        must: true,
        title: _t("どちらの記録で遊びますか？"),
        text: `<span class="twosaves">${summary(_t("このブラウザ"), local)}${summary(_t("アカウント"), cloud)}</span>`,
        cancel: _t("このブラウザ"),
        ok: _t("アカウント"),
      });
      const sure = await ask({
        must: true,
        danger: true,
        title: _t("この記録を残しますか？"),
        text: account ? _t("このブラウザの記録は消えて、アカウントの記録になります。") : _t("アカウントの記録は消えて、このブラウザの記録になります。"),
        ok: _t("残す"),
        cancel: _t("キャンセル"),
      });
      if (sure) return !account;
    }
  }

  // ログインした直後：アカウントの記録を読む（ニックネームと免許証もここから）
  async function pull() {
    let r;
    try { r = await api("GET"); } catch (e) { r = null; }
    if (r && r.status === 410) return leave("other"); // ほかの端末で削除した
    if (!r || !(r.status === 200 || r.status === 204)) {
      sync = "error";
      return render();
    }
    const local = JSON.parse(localStorage.getItem(SAVE_KEY) || "null");
    const linked = localStorage.getItem(LINK_KEY);
    const mine = linked === me.homeAccountId;
    let id = {}, send = false;
    if (r.status === 200) {
      const cloud = await r.json();
      id = identityOf(cloud.stats);
      const old = storedBase(cloud.epoch || "");
      if (mine && old) {
        // このブラウザで前に同期していた：そのあとの変化だけをアカウントの記録にのせる
        const pend = Sync.diff(old, snapshot());
        IDENTITY.forEach((k) => { stats[k] = id[k] || ""; });
        sync = "ok";
        localStorage.setItem(LINK_KEY, me.homeAccountId);
        epoch = cloud.epoch || "";
        adopt(cloud, pend);
        return render();
      }
      epoch = cloud.epoch || "";
      const both = (!linked || mine) && played(local) && played(cloud);
      // やり直したことのある記録（epoch あり）は、ブラウザの古い記録でまるごと上書きしない
      if (mine && local && !cloud.epoch && (local.savedAt || 0) > (cloud.savedAt || 0)) {
        // 古い版の記録：このブラウザのほうが新しければ、まるごと送る
        whole = true;
        send = true;
      } else if (both && await keepLocal(local, cloud)) {
        whole = true;
        resetting = true; // ほかの端末にも、この記録にそろえてもらう
        send = true;
      } else {
        load(cloud);
        storeLocal(cloud);
        showNotice(_t("アカウントの記録を読み込みました。"));
      }
      base = Sync.clone(core(cloud));
      rev = cloud.rev || 0;
    } else {
      // はじめてのログイン：このブラウザの記録をアカウントへ
      if (local) showNotice(_t("このブラウザの記録をアカウントに保存しました。"));
      whole = true;
      send = true;
      base = { catches: {}, stats: {} };
      rev = 0;
      epoch = "";
    }
    // アカウントにまだニックネームがなければ、このブラウザの古いニックネームを引きつぐ
    if (!id.nickname && legacy.nickname && (!linked || mine)) {
      id = legacy;
      send = true;
    }
    IDENTITY.forEach((k) => { stats[k] = id[k] || ""; });
    sync = "ok";
    localStorage.setItem(LINK_KEY, me.homeAccountId);
    saveBase();
    if (send) save(); // ブラウザにはニックネームぬきで、アカウントには全部
    render();
  }

  // ほかの端末で遊んだぶんを取りこむ（タブにもどったとき。釣り・水族館のあとは次にもどったとき）
  async function refreshFromServer() {
    if (!me || sync !== "ok" || !base || flushing || whole) return; // まるごと送る前（リセット直後）は、古い記録を読まない
    if (busy()) { needPull = true; return; }
    needPull = false;
    let r;
    try { r = await api("GET"); } catch (e) { return; }
    if (!r || r.status !== 200) return;
    const server = await r.json();
    if (server.rev === rev || busy() || flushing) return;
    adopt(server, Sync.diff(base, snapshot()));
    showNotice(_t("ほかの端末で遊んだ記録を取りこみました。"));
  }

  // 記録を送る（続けて釣ったときは1.5秒まとめる）
  function push() {
    if (!me || sync !== "ok") return;
    clearTimeout(timer);
    timer = setTimeout(flush, 1500);
  }

  async function flush() {
    if (!me || !base) return;
    if (flushing) { again = true; return; }
    const sent = snapshot();
    let r;
    flushing = true;
    try {
      if (whole) {
        const fresh = resetting;
        r = await api("PUT", { catches: sent.catches, stats: sent.stats, ...(fresh ? { reset: true } : {}) });
        if (!r.ok) throw new Error(r.status);
        const res = r.status === 200 ? await r.json().catch(() => ({})) : {};
        if (typeof res.epoch === "string") epoch = res.epoch;
        if (fresh) resetting = false;
        whole = false;
        base = sent;
        rev = -1; // 次に読んだときに番号をそろえる
        saveBase();
      } else {
        const retry = !!resend;
        const ops = retry ? resend.ops : Sync.diff(base, sent);
        if (!ops.length) return;
        resend = resend || { id: Date.now().toString(36) + Math.random().toString(36).slice(2), ops, epoch };
        r = await api("POST", resend);
        if (r.status === 410) return leave("other");
        if (r.status === 409) {
          // ほかの端末で最初からやり直していた：この変化は捨てて、サーバーの記録にそろえる
          resend = null;
          if (busy()) { needPull = true; return; } // 釣りの最中はさしかえない（あとで読む）
          adopt(await r.json(), []);
          return;
        }
        if (!r.ok) throw new Error(r.status);
        const server = await r.json();
        resend = null;
        if (retry) {
          // 前に届かなかったぶんだけ済んだ：base を進めて、残りの差はこのあと送る
          base = Sync.apply(Sync.clone(base), ops);
          rev = -1;
          needPull = true;
          saveBase();
          again = true;
        } else if (busy()) {
          // いまは記録をさしかえない：サーバーには送ったぶんだけ入ったことにして、あとで取りこむ
          base = sent;
          rev = -1;
          needPull = true;
          saveBase();
        } else {
          adopt(server, Sync.diff(sent, snapshot()));
        }
      }
    } catch (e) {
      showNotice(_t("アカウントに保存できませんでした。ブラウザには保存されています。"));
    } finally {
      flushing = false;
      if (again) { again = false; push(); }
    }
  }

  document.addEventListener("visibilitychange", () => { if (!document.hidden) refreshFromServer(); });
  window.addEventListener("focus", () => refreshFromServer());

  function short(s) {
    return s.length > 14 ? s.slice(0, 13) + "…" : s;
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  const settled = init().catch(() => {}); // ログインと記録の読みこみが終わったか（はじめの画面が待つ）
  return { settled, push, get ready() { return !!me && sync === "ok"; }, refresh: () => render(), get user() { return me; } };
})();
