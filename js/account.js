// アカウント：Microsoft Entra External ID（メール＋パスワード、Google）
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
      showNotice("ログインできませんでした。もう一度お試しください。");
    }
    me = app.getActiveAccount() || app.getAllAccounts()[0] || null;
    if (me) app.setActiveAccount(me);
    render();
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

  function render() {
    // 開いているメニューは、作りなおしても開いたままにする
    const wasOpen = !!box.querySelector("details[open]");
    const nick = me && sync === "ok" ? stats.nickname : "";
    const who = me ? me.name || me.username || "プレイヤー" : "";
    const label = nick || (me ? short(who) : "ログイン");
    let menu;
    if (!authOk) {
      menu = `<p class="login__hint">ニックネームと釣り免許証は、ログインすると作れます（このサーバーではログインできません）。</p>`;
    } else if (!me) {
      menu = authPart(who);
    } else {
      const top = sync === "ok" ? nickPart(nick)
        : sync === "error" ? `<p class="login__hint">アカウントの記録を読み込めませんでした。ページを読みこみ直してください。</p>`
        : `<p class="login__hint">アカウントを読み込み中…</p>`;
      menu = `${top}<hr>${authPart(who)}`;
    }
    box.innerHTML = `
      <details class="login"${editing || wasOpen ? " open" : ""}>
        <summary class="iconbtn${nick ? " is-nick" : ""}" title="${esc(nick || who || label)}">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4.5 4.5-6.5 8-6.5s7 2 8 6.5"/></svg>
          <span>${esc(short(label))}</span>
        </summary>
        <div class="login__menu">${menu}</div>
      </details>`;
    if (editing) box.querySelector("[data-nick-input]")?.focus();
  }

  // ニックネーム：決める → 釣り免許証が作られる
  function nickPart(nick) {
    if (nick && !editing) {
      return `
        <p class="login__nick">釣り人 <b>${esc(nick)}</b></p>
        <button type="button" class="btn" data-license>釣り免許証を見る</button>
        <button type="button" class="linkbtn" data-rename>ニックネームを変える</button>`;
    }
    return `
      <label class="login__field">ニックネーム（12文字まで）
        <input type="text" maxlength="12" data-nick-input value="${esc(nick || "")}" placeholder="例：うみのすけ" autocomplete="nickname">
      </label>
      <button type="button" class="btn" data-nick>${nick ? "変更する" : "ニックネームを決める"}</button>
      ${nick ? `<button type="button" class="linkbtn" data-rename-cancel>やめる</button>` : `<p class="login__hint">決めると「釣り免許証」が作られます。</p>`}`;
  }

  function authPart(who) {
    const here = encodeURIComponent(location.pathname);
    if (swa && !me) {
      return `
        <p>ログインすると、ニックネームと釣り免許証が作れます。記録もどのパソコンでも続きから遊べます。</p>
        <a class="btn btn--ghost" href="/.auth/login/github?post_login_redirect_uri=${here}">GitHub でログイン</a>
        <a class="btn btn--ghost" href="/.auth/login/aad?post_login_redirect_uri=${here}">Microsoft でログイン</a>`;
    }
    if (swa && me) {
      return `
        <p>${esc(who)}（${me.provider === "aad" ? "Microsoft" : "GitHub"}）<br>記録はアカウントに保存されます。</p>
        <a class="btn btn--ghost" href="/.auth/logout?post_logout_redirect_uri=${here}" data-swa-logout>ログアウト</a>
        ${resetPart()}`;
    }
    if (!me) {
      return `
        <p>メールアドレスか Google で登録・ログインすると、ニックネームと釣り免許証が作れます。記録もどのパソコンでも続きから遊べます。</p>
        <button type="button" class="btn btn--ghost" data-login>ログイン / 新規登録</button>`;
    }
    return `
      <p>${esc(who)}${me.username && me.username !== who ? `<br><small>${esc(me.username)}</small>` : ""}<br>記録はアカウントに保存されます。</p>
      <button type="button" class="btn btn--ghost" data-logout>ログアウト</button>
      ${resetPart()}`;
  }

  // リセットはログイン中だけ、ログアウトの下に置く
  function resetPart() {
    return `<button type="button" class="linkbtn login__reset" data-reset>リセット</button>`;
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
      showNotice(`よろしく、${v}さん！ 釣り免許証ができました。`);
      License.open();
    } else {
      showNotice(`ニックネームを「${v}」にしました。`);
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
        kicker: "リセット",
        title: "最初からやり直しますか？",
        text: "釣った魚・図鑑・記録・水族館がすべて消えます。ニックネームと釣り免許証は残ります。",
        ok: "リセットする",
        cancel: "やめる",
        danger: true,
      }).then((yes) => { if (yes) reset(); });
    }
    if (e.target.closest("[data-login]")) app.loginRedirect({ scopes: [cfg.scope] });
    if (e.target.closest("[data-logout]")) app.logoutRedirect({ account: me });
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

  // サーバーの記録を読む（ニックネームと免許証もここから）
  async function pull() {
    let r;
    try { r = await api("GET"); } catch (e) { r = null; }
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
      // このブラウザの記録が同じユーザーのもので、より新しいならそちらを残す
      if (mine && local && (local.savedAt || 0) > (cloud.savedAt || 0)) {
        send = true;
      } else {
        load(cloud);
        storeLocal(cloud);
        showNotice("アカウントの記録を読み込みました。");
      }
    } else if (local) {
      // はじめてのログイン：このブラウザの記録をアカウントへ
      send = true;
      showNotice("このブラウザの記録をアカウントに保存しました。");
    }
    // アカウントにまだニックネームがなければ、このブラウザの古いニックネームを引きつぐ
    if (!id.nickname && legacy.nickname && (!linked || mine)) {
      id = legacy;
      send = true;
    }
    IDENTITY.forEach((k) => { stats[k] = id[k] || ""; });
    sync = "ok";
    localStorage.setItem(LINK_KEY, me.homeAccountId);
    if (send) save(); // ブラウザにはニックネームぬきで、アカウントには全部
    render();
  }

  // 記録を送る（続けて釣ったときは1.5秒まとめる）
  function push(data) {
    if (!me) return;
    clearTimeout(timer);
    timer = setTimeout(async () => {
      try {
        const r = await api("PUT", { catches: data.catches, stats: data.stats });
        if (!r.ok) throw new Error(r.status);
      } catch (e) {
        showNotice("アカウントに保存できませんでした。ブラウザには保存されています。");
      }
    }, 1500);
  }

  function short(s) {
    return s.length > 14 ? s.slice(0, 13) + "…" : s;
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  init();
  return { push, refresh: () => render(), get user() { return me; } };
})();
