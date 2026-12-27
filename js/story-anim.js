// おはなし：動く絵（重ねた層＋ゆっくりズーム＋視差）
// STORY の id ごとに用意。ここにない id は story.js の仮の絵を使う。
// iPhone 版も tools/export-data.mjs がこのファイルから同じ絵を書き出す。

const STORY_ANIM_CSS = `
.sa { position: relative; width: 100%; height: 100%; overflow: hidden; background: #FFB98A; }
.sa svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.sa-cam, .sa-L { position: absolute; inset: 0; }
.sa-cam { animation: sa-kb 18s ease-in-out infinite alternate; transform-origin: 54% 62%; }
@keyframes sa-kb { from { transform: scale(1); } to { transform: scale(1.12); } }
.sa-L1 { animation: sa-p1 18s ease-in-out infinite alternate; }
.sa-L2 { animation: sa-p2 18s ease-in-out infinite alternate; }
.sa-L3 { animation: sa-p3 18s ease-in-out infinite alternate; }
.sa-L35 { animation: sa-p35 18s ease-in-out infinite alternate; }
.sa-L4 { animation: sa-p4 18s ease-in-out infinite alternate; }
@keyframes sa-p1 { to { transform: translateX(-1%); } }
@keyframes sa-p2 { to { transform: translateX(-2.5%); } }
@keyframes sa-p3 { to { transform: translateX(-4.5%); } }
@keyframes sa-p35 { to { transform: translateX(-5.8%); } }
@keyframes sa-p4 { to { transform: translateX(-7.5%) translateY(-1%); } }
.sa-cloud { animation: sa-cl 40s linear infinite; }
@keyframes sa-cl { from { transform: translateX(-60px); } to { transform: translateX(460px); } }
.sa-gull { animation: sa-gu 14s linear infinite; }
@keyframes sa-gu { from { transform: translate(-40px, 0); } to { transform: translate(440px, -30px); } }
.sa-wing { animation: sa-wi .5s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: 50% 100%; }
@keyframes sa-wi { to { transform: scaleY(-.6); } }
.sa-wave { animation: sa-wv 4s ease-in-out infinite alternate; }
@keyframes sa-wv { to { transform: translateX(-24px); } }
.sa-glint { animation: sa-gl 3s ease-in-out infinite; }
@keyframes sa-gl { 0%, 100% { opacity: .15; } 50% { opacity: .8; } }
.sa-port { animation: sa-po 2.6s ease-in-out infinite alternate; }
@keyframes sa-po { to { opacity: .55; } }
.sa-fish { animation: sa-fw 6s ease-in-out infinite alternate; }
@keyframes sa-fw { to { transform: translateX(10px); } }
.sa-flag { animation: sa-fl 1.2s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: 0 50%; }
@keyframes sa-fl { to { transform: skewY(8deg) scaleX(.85); } }
.sa-bob { animation: sa-bo 1.1s ease-in-out infinite alternate; }
@keyframes sa-bo { to { transform: translateY(-3px); } }
.sa-gp { animation: sa-gb 3s ease-in-out infinite alternate; }
@keyframes sa-gb { to { transform: translateY(-1.5px); } }
.sa-arm { transform-box: fill-box; transform-origin: 10% 90%; animation: sa-hi 1.6s ease-in-out infinite; }
@keyframes sa-hi { 0%, 60%, 100% { transform: rotate(0); } 15%, 45% { transform: rotate(-22deg); } 30% { transform: rotate(6deg); } }
.sa-ray { animation: sa-ry 5s ease-in-out infinite alternate; }
@keyframes sa-ry { from { opacity: .08; } to { opacity: .3; } }
.sa-sway { transform-box: fill-box; transform-origin: 50% 100%; animation: sa-sw 3.2s ease-in-out infinite alternate; }
@keyframes sa-sw { from { transform: rotate(-6deg); } to { transform: rotate(6deg); } }
.sa-swimR { animation: sa-sr 16s linear infinite; }
@keyframes sa-sr { from { transform: translateX(-80px); } to { transform: translateX(480px); } }
.sa-swimL { animation: sa-sl 20s linear infinite; }
@keyframes sa-sl { from { transform: translateX(480px); } to { transform: translateX(-120px); } }
.sa-rise { animation: sa-ri 5s linear infinite; }
@keyframes sa-ri { from { transform: translateY(0); opacity: 0; } 15% { opacity: .8; } to { transform: translateY(-170px); opacity: 0; } }
.sa-laugh { transform-box: fill-box; transform-origin: 50% 100%; animation: sa-la 2.4s ease-out infinite; }
@keyframes sa-la { 0% { transform: translateY(6px) scale(.6); opacity: 0; } 20% { opacity: 1; } 70% { opacity: 1; } 100% { transform: translateY(-10px) scale(1); opacity: 0; } }
.sa-point { transform-box: fill-box; transform-origin: 0% 100%; animation: sa-pt 2.8s ease-in-out infinite alternate; }
@keyframes sa-pt { from { transform: rotate(4deg); } to { transform: rotate(-6deg); } }
.sa-rock { transform-box: fill-box; transform-origin: 50% 80%; animation: sa-rk 3.4s ease-in-out infinite alternate; }
@keyframes sa-rk { from { transform: rotate(-3deg) translateY(0); } to { transform: rotate(3deg) translateY(-3px); } }
.sa-wake { animation: sa-wk 1.8s linear infinite; }
@keyframes sa-wk { from { transform: translateX(0); opacity: .9; } to { transform: translateX(-40px); opacity: 0; } }
.sa-shadow { animation: sa-sh 22s ease-in-out infinite alternate; }
@keyframes sa-sh { from { transform: translateX(-30px); } to { transform: translateX(40px); } }
.sa-look { transform-box: fill-box; transform-origin: 0% 50%; animation: sa-lk 4s ease-in-out infinite alternate; }
@keyframes sa-lk { from { transform: rotate(-4deg); } to { transform: rotate(3deg); } }
.sa-tw { animation: sa-tw 3s ease-in-out infinite; }
@keyframes sa-tw { 0%, 100% { opacity: .25; } 50% { opacity: 1; } }
.sa-beam { transform-box: view-box; animation: sa-bm 6s linear infinite; }
@keyframes sa-bm { 0%, 100% { opacity: 0; } 8%, 18% { opacity: .55; } 26% { opacity: 0; } }
.sa-rip { transform-box: fill-box; transform-origin: 50% 50%; animation: sa-rp 6s ease-out infinite; }
@keyframes sa-rp { from { transform: scale(.2); opacity: .8; } to { transform: scale(1.6); opacity: 0; } }
.sa-flick { animation: sa-fk 2.2s ease-in-out infinite; }
@keyframes sa-fk { 0%, 100% { opacity: .75; } 30% { opacity: 1; } 55% { opacity: .6; } 70% { opacity: .95; } }
.sa-shim { transform-box: fill-box; transform-origin: 50% 50%; animation: sa-sm 2.6s ease-in-out infinite alternate; }
@keyframes sa-sm { from { transform: scaleX(.7); opacity: .5; } to { transform: scaleX(1.15); opacity: .9; } }
.sa-rope { transform-box: fill-box; transform-origin: 50% 0%; animation: sa-ro 5s ease-in-out infinite alternate; }
@keyframes sa-ro { from { transform: rotate(-2deg); } to { transform: rotate(2deg); } }
.sa-spout { transform-box: fill-box; transform-origin: 50% 100%; animation: sa-sp 6s ease-out infinite; }
@keyframes sa-sp { 0%, 40% { transform: scaleY(.1) scaleX(.4); opacity: 0; } 48% { opacity: .9; } 70% { transform: scaleY(1) scaleX(1); opacity: .6; } 100% { transform: scaleY(1.1) scaleX(1.3); opacity: 0; } }
.sa-breathe { animation: sa-br 6s ease-in-out infinite alternate; }
@keyframes sa-br { to { transform: translateY(2.5px); } }
.sa-rain { animation: sa-rn .9s linear infinite; }
@keyframes sa-rn { from { transform: translate(0, -40px); } to { transform: translate(-14px, 40px); } }
.sa-swing { transform-box: fill-box; transform-origin: 0% 0%; animation: sa-sg 3.6s ease-in-out infinite alternate; }
@keyframes sa-sg { from { transform: rotate(5deg); } to { transform: rotate(9deg); } }
.sa-ghost { animation: sa-gh 9s ease-in-out infinite; }
@keyframes sa-gh { 0% { opacity: 0; } 12%, 30% { opacity: .55; } 50%, 100% { opacity: 0; } }
.sa-paper { animation: sa-pa 14s linear infinite; }
@keyframes sa-pa { from { transform: translate(-40px, 0) rotate(0); } 50% { transform: translate(200px, -6px) rotate(180deg); } to { transform: translate(440px, 2px) rotate(360deg); } }
.sa-mote { animation: sa-mo 7s linear infinite; }
@keyframes sa-mo { from { transform: translate(0, 0); opacity: 0; } 20% { opacity: .9; } to { transform: translate(-30px, -60px); opacity: 0; } }
.sa-scarf { transform-box: fill-box; transform-origin: 100% 20%; animation: sa-sc 1.4s ease-in-out infinite alternate; }
@keyframes sa-sc { from { transform: rotate(-6deg) scaleX(.92); } to { transform: rotate(6deg) scaleX(1.05); } }
.sa-fist { transform-box: fill-box; transform-origin: 50% 100%; animation: sa-fi 1.6s ease-in-out infinite; }
@keyframes sa-fi { 0%, 100% { transform: rotate(0); } 50% { transform: rotate(-6deg); } }
.sa-dawn { animation: sa-dw 6s ease-in-out infinite alternate; }
@keyframes sa-dw { from { opacity: .55; } to { opacity: .95; } }
.sa-giant { animation: sa-gi 26s ease-in-out infinite alternate; }
@keyframes sa-gi { from { transform: translateX(-60px); } to { transform: translateX(36px); } }
.sa-row { transform-box: fill-box; transform-origin: 0% 100%; animation: sa-rw 3s ease-in-out infinite alternate; }
@keyframes sa-rw { from { transform: rotate(-16deg); } to { transform: rotate(10deg); } }
.sa-rowB { transform-box: fill-box; transform-origin: 0% 0%; animation: sa-rb 3s ease-in-out infinite alternate; }
@keyframes sa-rb { from { transform: rotate(14deg); } to { transform: rotate(-10deg); } }
.sa-cur { animation: sa-cu 3.4s linear infinite; }
@keyframes sa-cu { from { transform: translateX(-30px); opacity: 0; } 30% { opacity: .85; } to { transform: translateX(70px); opacity: 0; } }
.sa-drip { animation: sa-dp 1.6s ease-in infinite; }
@keyframes sa-dp { 0% { transform: translateY(0); opacity: 0; } 10% { opacity: .9; } 100% { transform: translateY(46px); opacity: 0; } }
.sa-hang { transform-box: view-box; animation: sa-hg 3.6s ease-in-out infinite alternate; }
@keyframes sa-hg { from { transform: rotate(-4deg); } to { transform: rotate(4deg); } }
.sa-palace { animation: sa-pl 4s ease-in-out infinite alternate; }
@keyframes sa-pl { from { opacity: .5; } to { opacity: 1; } }
.sa-show { transform-box: fill-box; transform-origin: 0% 50%; animation: sa-pn 2.4s ease-in-out infinite alternate; }
@keyframes sa-pn { from { transform: rotate(-4deg); } to { transform: rotate(5deg); } }
.sa-snow { animation: sa-sn 9s linear infinite; }
@keyframes sa-sn { from { transform: translate(0, -40px); opacity: 0; } 15% { opacity: .7; } to { transform: translate(-10px, 120px); opacity: 0; } }
.sa-maw { transform-box: fill-box; transform-origin: 50% 30%; animation: sa-mw 3.2s ease-in-out infinite; }
@keyframes sa-mw { 0%, 100% { transform: scaleY(.55); } 45%, 60% { transform: scaleY(1); } }
.sa-loom { transform-box: view-box; transform-origin: 252px 158px; animation: sa-lm 6.4s ease-in-out infinite alternate; }
@keyframes sa-lm { from { transform: scale(.94); } to { transform: scale(1.03); } }
.sa-prop { transform-box: fill-box; transform-origin: 50% 50%; animation: sa-pp .25s linear infinite alternate; }
@keyframes sa-pp { from { transform: scaleY(1); } to { transform: scaleY(.2); } }
.sa-dance { transform-box: fill-box; transform-origin: 50% 50%; animation: sa-dn 1.6s ease-in-out infinite alternate; }
@keyframes sa-dn { from { transform: translateY(5px) rotate(-10deg); } to { transform: translateY(-7px) rotate(10deg); } }
.sa-flap { transform-box: fill-box; transform-origin: 50% 50%; animation: sa-fp 1.2s ease-in-out infinite alternate; }
@keyframes sa-fp { from { transform: translateY(4px) skewX(-8deg) scaleY(.85); } to { transform: translateY(-6px) skewX(8deg) scaleY(1.05); } }
.sa-moth { animation: sa-mt 5s ease-in-out infinite; }
@keyframes sa-mt { 0% { transform: translate(0, 0); } 25% { transform: translate(14px, -10px); } 50% { transform: translate(4px, -18px); } 75% { transform: translate(-12px, -6px); } 100% { transform: translate(0, 0); } }
.sa-ey { transform-box: fill-box; transform-origin: 50% 50%; animation: sa-ey 7s ease-in-out infinite; }
@keyframes sa-ey { 0%, 14% { transform: scaleY(.06); } 58%, 80% { transform: scaleY(1); } 86%, 100% { transform: scaleY(.06); } }
.sa-eg { animation: sa-eg 7s ease-in-out infinite; }
@keyframes sa-eg { 0%, 14% { opacity: 0; } 58%, 80% { opacity: 1; } 86%, 100% { opacity: 0; } }
.sa-tf { transform-box: view-box; animation: sa-tf 2.2s ease-in-out infinite alternate; }
@keyframes sa-tf { from { transform: rotate(-10deg); } to { transform: rotate(14deg); } }
.sa-beck { transform-box: view-box; animation: sa-bk 3.6s ease-in-out infinite; }
@keyframes sa-bk { 0%, 50%, 100% { transform: rotate(0deg); } 65%, 78% { transform: rotate(-38deg); } }
.sa-trail { animation: sa-trl 1.75s ease-in-out infinite; }
@keyframes sa-trl { 0%, 100% { opacity: .15; } 40% { opacity: 1; } }
.sa-gw { animation: sa-gwk 4s ease-in-out infinite alternate; }
@keyframes sa-gwk { from { opacity: .6; } to { opacity: 1; } }
.sa-winf { animation: sa-swr 9s linear infinite; }
@keyframes sa-swr { from { transform: translateX(0); } to { transform: translateX(130px); } }
@media (prefers-reduced-motion: reduce) { .sa * { animation: none !important; } }
`;

const STORY_ANIM = (() => {
  const INK = "#1D3A5F";
  const ink = `stroke="${INK}" stroke-width="2"`;
  const svg = (body) => `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${body}</svg>`;
  const layer = (n, body) => `<div class="sa-L sa-L${n}">${svg(body)}</div>`;

  // 港の人だかり（体・頭・風船に黒い線）
  const crowd = (skip) => {
    const cols = ["#2BA3AA", "#FF7A59", "#F5B82E", "#6C8FA8", "#FF6F9E", "#7ED6A7", "#9A8BE0"];
    const skins = ["#F2D2B0", "#E0B48C", "#C8956B"];
    let h = "";
    for (let i = 0; i < 16; i++) {
      const x = -8 + i * 30 + (i % 3) * 4, y = 268 + (i % 2) * 10;
      if (skip && skip(x)) continue;
      h += `<g class="sa-bob" style="animation-delay:-${((i * .37) % 1.1).toFixed(2)}s;animation-duration:${(.9 + (i % 4) * .15).toFixed(2)}s">`
        + (i % 4 === 1 ? `<path d="M${x + 5} ${y - 12} l7 -14" stroke="${INK}" stroke-width="1.5"/><circle cx="${x + 12}" cy="${y - 30}" r="6" fill="#FF6F9E" ${ink}/>` : "")
        + `<rect x="${x - 8}" y="${y - 10}" width="16" height="24" rx="7" fill="${cols[i % cols.length]}" ${ink}/>`
        + `<circle cx="${x}" cy="${y - 17}" r="7.5" fill="${skins[i % 3]}" ${ink}/></g>`;
    }
    return h;
  };

  // 1：祖父の夢　港にひらく　海の窓
  const yume = `<div class="sa"><div class="sa-cam">`
    + layer(1, `<defs><linearGradient id="sa-yume-sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFB98A"/><stop offset=".55" stop-color="#FFE2B8"/><stop offset="1" stop-color="#FFF3DC"/></linearGradient>
      <radialGradient id="sa-yume-sun"><stop offset="0" stop-color="#FFF6D8"/><stop offset=".4" stop-color="#FFD98A" stop-opacity=".7"/><stop offset="1" stop-color="#FFB98A" stop-opacity="0"/></radialGradient></defs>
      <rect x="-80" y="-40" width="560" height="380" fill="url(#sa-yume-sk)"/>
      <circle cx="34" cy="118" r="62" fill="url(#sa-yume-sun)"/><circle cx="34" cy="118" r="18" fill="#FFF4D6"/>
      <g class="sa-cloud"><ellipse cx="40" cy="50" rx="34" ry="9" fill="#fff" opacity=".7"/><ellipse cx="62" cy="44" rx="20" ry="8" fill="#fff" opacity=".7"/></g>
      <g class="sa-cloud" style="animation-duration:55s;animation-delay:-25s"><ellipse cx="40" cy="80" rx="26" ry="6" fill="#fff" opacity=".55"/></g>`)
    + layer(2, `<rect x="-80" y="170" width="560" height="170" fill="#3FA9B5"/>
      <g class="sa-wave"><path d="M-80 172 Q-40 166 0 172 T80 172 T160 172 T240 172 T320 172 T400 172 T480 172 V184 H-80Z" fill="#5FC3CB"/></g>
      <g class="sa-glint"><rect x="12" y="178" width="40" height="2" rx="1" fill="#FFF4D6"/></g>
      <g class="sa-glint" style="animation-delay:-1s"><rect x="20" y="185" width="28" height="2" rx="1" fill="#FFF4D6"/></g>
      <g class="sa-glint" style="animation-delay:-2s"><rect x="8" y="192" width="34" height="2" rx="1" fill="#FFF4D6"/></g>
      <g class="sa-bob"><path d="M362 168 h26 l-4 6 h-18z" fill="${INK}"/><path d="M374 168 v-14 l9 10z" fill="#fff" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/></g>`)
    + layer(3, `<defs><linearGradient id="sa-yume-dome" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BFEFF2"/><stop offset="1" stop-color="#5FC3CB"/></linearGradient>
      <clipPath id="sa-yume-dc"><path d="M120 178 A90 84 0 0 1 300 178Z"/></clipPath></defs>
      <rect x="96" y="176" width="228" height="58" rx="10" fill="#F3EDE2" stroke="${INK}" stroke-width="3"/>
      <path d="M120 178 A90 84 0 0 1 300 178Z" fill="url(#sa-yume-dome)" stroke="${INK}" stroke-width="3"/>
      <g clip-path="url(#sa-yume-dc)">
        <path d="M150 178 A60 70 0 0 1 270 178 M180 178 A30 78 0 0 1 240 178 M210 94 V178 M124 150 H296 M140 122 H280" stroke="${INK}" stroke-width="1.5" fill="none" opacity=".35"/>
        <g class="sa-fish"><path d="M160 150 q10 -7 20 0 q-10 7 -20 0z M180 150 l7 -5 v10z" fill="#FF7A59"/></g>
        <g class="sa-fish" style="animation-delay:-3s"><path d="M236 128 q9 -6 18 0 q-9 6 -18 0z M254 128 l6 -4 v8z" fill="#F5B82E"/></g>
        <g class="sa-fish" style="animation-delay:-1.5s;animation-duration:8s"><path d="M200 162 q13 -9 26 0 q-13 9 -26 0z M226 162 l8 -6 v12z" fill="#FF6F9E"/></g>
        <path d="M150 120 q40 -30 90 -24" stroke="#fff" stroke-width="5" fill="none" opacity=".45" stroke-linecap="round"/>
      </g>
      <rect x="207" y="74" width="6" height="22" fill="${INK}"/><circle cx="210" cy="70" r="7" fill="#FF7A59" stroke="${INK}" stroke-width="2.5"/>
      <path class="sa-flag" d="M213 76 h20 l-6 5 6 5 h-20z" fill="#F5B82E" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M60 234 V194 A26 26 0 0 1 112 194 V234Z" fill="#F3EDE2" stroke="${INK}" stroke-width="3"/>
      <path d="M308 234 V194 A26 26 0 0 1 360 194 V234Z" fill="#F3EDE2" stroke="${INK}" stroke-width="3"/>
      ${[[86, 11, 0], [334, 11, -1], [140, 9, -.6], [280, 9, -1.8]].map(([x, r, d]) => `<circle cx="${x}" cy="204" r="${r}" fill="#5FC3CB" stroke="${INK}" stroke-width="2.5"/><circle class="sa-port" cx="${x}" cy="204" r="${r / 2}" fill="#BFEFF2" style="animation-delay:${d}s"/>`).join("")}
      <path d="M190 234 V208 A20 20 0 0 1 230 208 V234Z" fill="${INK}"/>
      <rect x="160" y="182" width="100" height="16" rx="8" fill="#FF7A59" stroke="${INK}" stroke-width="2"/>
      <text x="210" y="194" text-anchor="middle" font-size="10.5" font-weight="800" fill="#fff" letter-spacing="2" font-family="sans-serif">海の水族館</text>
      <rect x="-80" y="232" width="560" height="10" fill="#C9B89A"/>`)
    + layer(35, `<defs><filter id="sa-yume-blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.6"/></filter>
      <radialGradient id="sa-yume-halo"><stop offset="0" stop-color="#FFF4D6" stop-opacity=".55"/><stop offset="1" stop-color="#FFF4D6" stop-opacity="0"/></radialGradient></defs>
      <ellipse cx="236" cy="226" rx="34" ry="40" fill="url(#sa-yume-halo)"/>
      <g class="sa-gp" stroke-linejoin="round">
        <ellipse cx="236" cy="257" rx="15" ry="3.5" fill="${INK}" opacity=".18"/>
        <rect x="228" y="236" width="6" height="19" rx="3" fill="#3B4A5C" ${ink}/><rect x="238" y="236" width="6" height="19" rx="3" fill="#3B4A5C" ${ink}/>
        <path d="M224 220 Q218 232 222 242" stroke="${INK}" stroke-width="9" stroke-linecap="round" fill="none"/>
        <path d="M224 220 Q218 232 222 242" stroke="#6C8FA8" stroke-width="5.5" stroke-linecap="round" fill="none"/>
        <path d="M222 240 Q221 214 236 212 Q251 214 250 240Z" fill="#6C8FA8" ${ink}/>
        <path d="M231 213 L236 224 L241 213Z" fill="#fff" stroke="${INK}" stroke-width="1.5"/>
        <g class="sa-arm">
          <path d="M248 218 Q258 210 260 198" stroke="${INK}" stroke-width="9" stroke-linecap="round" fill="none"/>
          <path d="M248 218 Q258 210 260 198" stroke="#6C8FA8" stroke-width="5.5" stroke-linecap="round" fill="none"/>
          <circle cx="260" cy="196" r="3.8" fill="#E9C3A0" stroke="${INK}" stroke-width="1.8"/>
        </g>
        <g filter="url(#sa-yume-blur)">
          <circle cx="236" cy="201" r="11" fill="#EBC8A6"/>
          <ellipse cx="226" cy="200" rx="3.5" ry="4.5" fill="#E9EEF2"/><ellipse cx="246" cy="200" rx="3.5" ry="4.5" fill="#E9EEF2"/>
          <path d="M229 206 Q236 214 243 206 Q240 211 236 211.5 Q232 211 229 206Z" fill="#E9EEF2"/>
        </g>
        <ellipse cx="232" cy="194" rx="3" ry="1.6" fill="#fff" opacity=".45" filter="url(#sa-yume-blur)"/>
      </g>`)
    + layer(4, `<rect x="-80" y="240" width="560" height="100" fill="#E9D6B3"/>${crowd()}
      <g class="sa-gull"><path class="sa-wing" d="M0 0 q6 -6 12 0 q6 -6 12 0" stroke="${INK}" stroke-width="2" fill="none"/></g>
      <g class="sa-gull" style="animation-delay:-6s;animation-duration:18s"><path class="sa-wing" d="M0 20 q5 -5 10 0 q5 -5 10 0" stroke="${INK}" stroke-width="2" fill="none"/></g>`)
    + `</div></div>`;

  // 2：人の波　水そうの前　笑い声
  // 絵は頭が左向き。flip = 左へ泳ぐ（そのまま）、flip なし = 右へ泳ぐ（裏返す）
  const fish = (x, y, s, c, flip, cls, dur, delay) => `<g class="${cls}" style="animation-duration:${dur}s;animation-delay:${delay}s"><g transform="translate(${x} ${y}) scale(${flip ? s : -s} ${s})">
      <path d="M-16 0 Q-2 -12 14 0 Q-2 12 -16 0Z" fill="${c}" ${ink}/><path d="M12 0 L24 -9 L22 0 L24 9Z" fill="${c}" ${ink} stroke-linejoin="round"/>
      <circle cx="-8" cy="-2" r="2.2" fill="${INK}"/></g></g>`;
  const head = (x, y, c, s, i, kid) => {
    const r = kid ? 8 : 10.5, w = kid ? 22 : 30;
    return `<g class="sa-bob" style="animation-delay:-${((i * .41) % 1.2).toFixed(2)}s;animation-duration:${(1 + (i % 3) * .2).toFixed(2)}s">
      <path d="M${x - w / 2} ${y + 40} Q${x - w / 2} ${y + r} ${x} ${y + r - 2} Q${x + w / 2} ${y + r} ${x + w / 2} ${y + 40}Z" fill="${c}" ${ink}/>
      <circle cx="${x}" cy="${y}" r="${r}" fill="${s}" ${ink}/>
      <path d="M${x - r} ${y - 1} Q${x} ${y - r * 1.5} ${x + r} ${y - 1} Q${x} ${y - r * .55} ${x - r} ${y - 1}Z" fill="${["#3B2A20", "#1D1D2A", "#7A4B2A", "#2A2A2A"][i % 4]}"/></g>`;
  };
  const hitonami = `<div class="sa" style="background:#16203A"><div class="sa-cam">`
    + layer(1, `<defs><linearGradient id="sa-hn-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1B2746"/><stop offset="1" stop-color="#121A30"/></linearGradient></defs>
      <rect x="-80" y="-40" width="560" height="380" fill="url(#sa-hn-wall)"/>
      ${[40, 140, 260, 360].map((x) => `<circle cx="${x}" cy="12" r="5" fill="#FFE7A8"/><circle cx="${x}" cy="12" r="16" fill="#FFE7A8" opacity=".12"/>`).join("")}
      <rect x="-80" y="226" width="560" height="120" fill="#22304F"/>`)
    + layer(2, `<defs><linearGradient id="sa-hn-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#57C3E0"/><stop offset=".6" stop-color="#2683B8"/><stop offset="1" stop-color="#155C8E"/></linearGradient>
      <clipPath id="sa-hn-tank"><rect x="18" y="28" width="364" height="196" rx="18"/></clipPath></defs>
      <rect x="18" y="28" width="364" height="196" rx="18" fill="url(#sa-hn-water)"/>
      <g clip-path="url(#sa-hn-tank)">
        ${[[60, 40], [150, 60], [250, 30], [330, 50]].map(([x, w], i) => `<path class="sa-ray" style="animation-delay:-${i * 1.3}s" d="M${x} 28 L${x + w} 28 L${x + w * 2.4} 224 L${x + w * .6} 224Z" fill="#fff"/>`).join("")}
        <path d="M18 206 Q80 196 150 204 T290 200 T382 204 V224 H18Z" fill="#E9D6B3" ${ink}/>
        ${[[50, 206, "#3FBF86"], [70, 208, "#2F9E6E"], [300, 204, "#3FBF86"], [330, 206, "#2F9E6E"], [350, 205, "#7ED6A7"]].map(([x, y, c], i) => `<path class="sa-sway" style="animation-delay:-${i * .7}s" d="M${x} ${y} q-8 -22 2 -40 q8 -16 -2 -34" stroke="${c}" stroke-width="6" stroke-linecap="round" fill="none"/>`).join("")}
        <ellipse cx="200" cy="208" rx="26" ry="10" fill="#8B95A8" ${ink}/><ellipse cx="236" cy="210" rx="14" ry="7" fill="#A3ADBE" ${ink}/>
        ${fish(0, 80, 1.6, "#FF7A59", false, "sa-swimR", 16, 0)}
        ${fish(0, 130, 1.2, "#F5B82E", true, "sa-swimL", 20, -6)}
        ${fish(0, 168, 1.1, "#FF6F9E", false, "sa-swimR", 13, -8)}
        ${fish(0, 108, .9, "#fff", true, "sa-swimL", 17, -12)}
        <g class="sa-swimL" style="animation-duration:30s;animation-delay:-4s"><g transform="translate(0 64)">
          <path d="M-34 0 Q-10 -26 26 -4 Q34 0 26 4 Q-10 26 -34 0Z" fill="#4A5B7A" ${ink}/><path d="M26 0 L60 -2" stroke="${INK}" stroke-width="2"/>
          <circle cx="-18" cy="-4" r="2" fill="#fff"/></g></g>
        ${[[110, 0], [210, -1.6], [300, -3.2], [70, -2.4]].map(([x, d]) => `<g class="sa-rise" style="animation-delay:${d}s"><circle cx="${x}" cy="206" r="3.5" fill="none" stroke="#fff" stroke-width="1.5"/><circle cx="${x + 6}" cy="194" r="2" fill="none" stroke="#fff" stroke-width="1.2"/></g>`).join("")}
        <path d="M40 46 q60 -12 120 -6" stroke="#fff" stroke-width="5" fill="none" opacity=".35" stroke-linecap="round"/>
      </g>
      <rect x="18" y="28" width="364" height="196" rx="18" fill="none" stroke="${INK}" stroke-width="6"/>
      <rect x="18" y="28" width="364" height="196" rx="18" fill="none" stroke="#8FA4C2" stroke-width="2" opacity=".5"/>`)
    + layer(35, `<defs><filter id="sa-hn-blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.6"/></filter></defs>
      <g class="sa-gp" stroke-linejoin="round">
        <path d="M330 300 Q330 238 352 236 Q374 238 374 300Z" fill="#6C8FA8" ${ink}/>
        <path d="M345 237 L352 252 L359 237Z" fill="#fff" stroke="${INK}" stroke-width="1.5"/>
        <g class="sa-point">
          <path d="M336 250 Q316 238 300 220" stroke="${INK}" stroke-width="9" stroke-linecap="round" fill="none"/>
          <path d="M336 250 Q316 238 300 220" stroke="#6C8FA8" stroke-width="5.5" stroke-linecap="round" fill="none"/>
          <circle cx="298" cy="217" r="3.8" fill="#E9C3A0" stroke="${INK}" stroke-width="1.8"/>
        </g>
        <g filter="url(#sa-hn-blur)">
          <circle cx="352" cy="222" r="13" fill="#EBC8A6"/>
          <ellipse cx="340" cy="221" rx="4" ry="5" fill="#E9EEF2"/><ellipse cx="364" cy="221" rx="4" ry="5" fill="#E9EEF2"/>
          <path d="M344 228 Q352 238 360 228 Q357 234 352 234.5 Q347 234 344 228Z" fill="#E9EEF2"/>
        </g>
      </g>`)
    + layer(4, (() => {
      const cols = ["#2BA3AA", "#FF7A59", "#F5B82E", "#6C8FA8", "#FF6F9E", "#7ED6A7", "#9A8BE0"];
      const skins = ["#F2D2B0", "#E0B48C", "#C8956B"];
      let h = "";
      [[-20, 262], [12, 250, 1], [40, 266], [78, 254], [112, 268], [146, 248, 1], [176, 262], [212, 252], [248, 266], [282, 256, 1], [306, 272], [400, 258], [430, 268]]
        .forEach(([x, y, kid], i) => { h += head(x, y, cols[i % cols.length], skins[i % 3], i, kid); });
      // ガラスに手をあてる子ども
      h += `<g class="sa-bob" style="animation-duration:1.4s"><circle cx="146" cy="228" r="3.5" fill="#F2D2B0" ${ink}/><circle cx="160" cy="226" r="3.5" fill="#F2D2B0" ${ink}/></g>`;
      // 笑い声
      h += [[52, 242, 0], [118, 244, -.8], [196, 238, -1.6], [258, 242, -.4]].map(([x, y, d]) => `<g class="sa-laugh" style="animation-delay:${d}s">
          <path d="M${x} ${y} l-5 -7 M${x + 6} ${y - 2} l0 -9 M${x + 12} ${y} l5 -7" stroke="#FFE7A8" stroke-width="2.4" stroke-linecap="round"/></g>`).join("");
      return h;
    })())
    + `</div></div>`;

  // 3：まだ知らぬ　魚に会いたく　船を出す
  const shadowFish = (x, y, s, d) => `<g class="sa-shadow" style="animation-delay:${d}s;animation-duration:${18 + Math.abs(d) * 2}s"><g transform="translate(${x} ${y}) scale(${s})">
      <path d="M-30 0 Q-6 -16 24 -2 L40 -14 L36 0 L40 14 L24 2 Q-6 16 -30 0Z" fill="#0B2B47" opacity=".55"/>
      <circle cx="-18" cy="-2" r="2.4" fill="#9FE3F0" opacity=".7"/></g>
      </g>`;
  const funade = `<div class="sa" style="background:#FFD6C2"><div class="sa-cam">`
    + layer(1, `<defs><linearGradient id="sa-fd-sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9DB8E8"/><stop offset=".55" stop-color="#FFC9B4"/><stop offset="1" stop-color="#FFE6C8"/></linearGradient>
      <radialGradient id="sa-fd-sun"><stop offset="0" stop-color="#FFF6D8"/><stop offset=".45" stop-color="#FFD98A" stop-opacity=".6"/><stop offset="1" stop-color="#FFC9B4" stop-opacity="0"/></radialGradient></defs>
      <rect x="-80" y="-40" width="560" height="380" fill="url(#sa-fd-sk)"/>
      <circle cx="330" cy="112" r="70" fill="url(#sa-fd-sun)"/><circle cx="330" cy="112" r="17" fill="#FFF4D6"/><circle cx="330" cy="112" r="12" fill="#FFE9A8"/>
      <g class="sa-cloud" style="animation-duration:50s"><ellipse cx="40" cy="40" rx="30" ry="8" fill="#fff" opacity=".7"/><ellipse cx="60" cy="35" rx="18" ry="7" fill="#fff" opacity=".7"/></g>
      <g class="sa-cloud" style="animation-duration:65s;animation-delay:-30s"><ellipse cx="40" cy="74" rx="24" ry="6" fill="#fff" opacity=".55"/></g>`)
    + layer(2, `<rect x="-80" y="140" width="560" height="200" fill="#4FA9C9"/>
      <path d="M-80 140 Q-20 134 40 140 T160 140 T280 140 T400 140 T520 140 V150 H-80Z" fill="#7CC6DC"/>
      <g transform="translate(62 141)"><path d="M-64 0 Q-50 -21 -4 -25 Q44 -21 62 0Z" fill="#9BB79A" stroke="${INK}" stroke-width="1.5"/>
        <path d="M-56 -2 Q-40 -10 -20 -10" stroke="#7FA07E" stroke-width="1.2" fill="none"/><path d="M28 -6 Q44 -8 52 -3" stroke="#7FA07E" stroke-width="1.2" fill="none"/>
        <g transform="translate(0 4)"><rect x="-40" y="-18.5" width="10" height="3" rx=".5" fill="#B9A58A" stroke="${INK}" stroke-width="1"/>
        <path d="M-38.5 -18 L-37.5 -38 L-32.5 -38 L-31.5 -18Z" fill="#fff" stroke="${INK}" stroke-width="1"/>
        <path d="M-38.1 -26 L-31.9 -26 L-32.1 -30 L-37.9 -30Z" fill="#FF7A59"/>
        <rect x="-38.5" y="-42" width="7" height="4" fill="#FFE9A8" stroke="${INK}" stroke-width="1"/><path d="M-39.5 -42 L-35 -46 L-30.5 -42Z" fill="#FF7A59" stroke="${INK}" stroke-width="1"/>
        </g><g transform="translate(-8 5)"><rect x="1" y="-25.5" width="36" height="3" rx=".5" fill="#B9A58A" stroke="${INK}" stroke-width="1"/>
        <rect x="2" y="-33" width="5" height="8" fill="#E9F4F6" stroke="${INK}" stroke-width="1"/><rect x="31" y="-33" width="5" height="8" fill="#E9F4F6" stroke="${INK}" stroke-width="1"/>
        <path d="M7 -25.5 A12 11 0 0 1 31 -25.5Z" fill="#BFEFF2" stroke="${INK}" stroke-width="1"/><path d="M13 -31 Q19 -35 25 -31" stroke="#fff" stroke-width="1" fill="none" opacity=".8"/>
        <circle cx="4.5" cy="-29" r="1" fill="#4FA9C9"/><circle cx="33.5" cy="-29" r="1" fill="#4FA9C9"/></g></g>
      <g class="sa-glint"><rect x="300" y="146" width="44" height="2" rx="1" fill="#FFF4D6"/></g>
      <g class="sa-glint" style="animation-delay:-1.2s"><rect x="310" y="152" width="30" height="2" rx="1" fill="#FFF4D6"/></g>`)
    + layer(3, `<defs><linearGradient id="sa-fd-deep" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A97BF"/><stop offset="1" stop-color="#123D63"/></linearGradient></defs>
      <rect x="-80" y="188" width="560" height="160" fill="url(#sa-fd-deep)"/>
      ${[[40, 30], [170, 44], [300, 26]].map(([x, w], i) => `<path class="sa-ray" style="animation-delay:-${i * 1.6}s" d="M${x} 188 L${x + w} 188 L${x + w * 2} 300 L${x + w * .4} 300Z" fill="#fff"/>`).join("")}
      ${shadowFish(90, 232, 1.1, 0)}${shadowFish(250, 262, 1.6, -7)}${shadowFish(340, 222, .8, -3)}
      <path d="M-80 188 Q-40 182 0 188 T80 188 T160 188 T240 188 T320 188 T400 188 T480 188" stroke="#BFEFF2" stroke-width="3" fill="none" opacity=".8"/>`)
    + layer(35, `<defs><filter id="sa-fd-blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.4"/></filter></defs>
      ${[0, -.6, -1.2].map((d) => `<path class="sa-wake" style="animation-delay:${d}s" d="M150 192 q-14 -4 -28 0" stroke="#fff" stroke-width="2.5" stroke-linecap="round" fill="none"/>`).join("")}
      <g class="sa-rock" stroke-linejoin="round">
        <rect x="200" y="112" width="4" height="64" fill="${INK}"/>
        <path d="M204 116 Q236 136 204 168Z" fill="#FFF4E6" ${ink}/>
        <path class="sa-flag" d="M204 112 h16 l-5 4 5 4 h-16z" fill="#FF7A59" stroke="${INK}" stroke-width="1.5"/>
        <rect x="222" y="150" width="6" height="26" rx="3" fill="#3B4A5C" ${ink}/><rect x="230" y="150" width="6" height="26" rx="3" fill="#3B4A5C" ${ink}/>
        <path d="M218 156 Q217 132 229 130 Q241 132 240 156Z" fill="#6C8FA8" ${ink}/>
        <path d="M225 131 L229 140 L233 131Z" fill="#fff" stroke="${INK}" stroke-width="1.3"/>
        <g class="sa-look">
          <path d="M237 137 Q246 132 244 121" stroke="${INK}" stroke-width="8" stroke-linecap="round" fill="none"/>
          <path d="M237 137 Q246 132 244 121" stroke="#6C8FA8" stroke-width="4.8" stroke-linecap="round" fill="none"/>
          <g transform="rotate(-18 236 118)">
            <rect x="235" y="113.5" width="13" height="9" rx="1.5" fill="#8A6A3A" ${ink}/>
            <rect x="247" y="114.5" width="12" height="7" rx="1.5" fill="#C9A15A" ${ink}/>
            <rect x="258" y="115.5" width="11" height="5" rx="1.5" fill="#E0BE76" ${ink}/>
            <ellipse cx="270" cy="118" rx="1.6" ry="3.4" fill="#BFEFF2" stroke="${INK}" stroke-width="1.5"/>
          </g>
          <circle cx="244" cy="121" r="3.2" fill="#EBC8A6" stroke="${INK}" stroke-width="1.5"/>
        </g>
        <circle cx="229" cy="120" r="10" fill="#EBC8A6" stroke="${INK}" stroke-width="1"/><g filter="url(#sa-fd-blur)">
          <ellipse cx="220" cy="119" rx="3" ry="4" fill="#E9EEF2"/><ellipse cx="238" cy="119" rx="3" ry="4" fill="#E9EEF2"/>
          <path d="M223 125 Q229 132 235 125 Q232 129 229 129.5 Q226 129 223 125Z" fill="#E9EEF2"/></g>
        <clipPath id="sa-fd-hull"><path d="M150 172 H290 L272 198 H166Z"/></clipPath>
        <path d="M150 172 H290 L272 198 H166Z" fill="#FF7A59"/><rect x="140" y="178.5" width="160" height="3.5" fill="#fff" clip-path="url(#sa-fd-hull)"/>
        <path d="M150 172 H290 L272 198 H166Z" fill="none" ${ink}/>
        <circle cx="190" cy="186" r="4" fill="#BFEFF2" ${ink}/><circle cx="250" cy="186" r="4" fill="#BFEFF2" ${ink}/>
      </g>`)
    + layer(4, `<g class="sa-wave"><path d="M-80 292 Q-50 278 -20 292 T40 292 T100 292 T160 292 T220 292 T280 292 T340 292 T400 292 T460 292 V340 H-80Z" fill="#2A7FA8" ${ink}/></g>
      ${[[60, 270, 0], [320, 278, -2.5], [190, 284, -1.2]].map(([x, y, d]) => `<g class="sa-rise" style="animation-delay:${d}s;animation-duration:6s"><circle cx="${x}" cy="${y}" r="3" fill="none" stroke="#fff" stroke-width="1.4"/></g>`).join("")}
      <g class="sa-gull" style="animation-duration:16s"><path class="sa-wing" d="M0 40 q6 -6 12 0 q6 -6 12 0" stroke="${INK}" stroke-width="2" fill="none"/></g>
      <g class="sa-gull" style="animation-delay:-7s;animation-duration:20s"><path class="sa-wing" d="M0 70 q5 -5 10 0 q5 -5 10 0" stroke="${INK}" stroke-width="2" fill="none"/></g>`)
    + `</div></div>`;

  // 4：その日だけ　船は帰らず　凪の海
  const nagi = `<div class="sa" style="background:#3E3F6E"><div class="sa-cam">`
    + layer(1, `<defs><linearGradient id="sa-ng-sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2B2E5C"/><stop offset=".6" stop-color="#7A5F8E"/><stop offset="1" stop-color="#E9A98B"/></linearGradient>
      <radialGradient id="sa-ng-moon"><stop offset="0" stop-color="#FFF6D8" stop-opacity=".7"/><stop offset="1" stop-color="#FFF6D8" stop-opacity="0"/></radialGradient></defs>
      <rect x="-80" y="-40" width="560" height="380" fill="url(#sa-ng-sk)"/>
      ${[[30, 30, 0], [90, 18, -1], [150, 44, -2], [210, 22, -.5], [270, 40, -1.6], [360, 26, -2.4], [60, 70, -.8], [320, 62, -1.2], [-20, 50, -2]].map(([x, y, d]) => `<circle class="sa-tw" style="animation-delay:${d}s" cx="${x}" cy="${y}" r="1.3" fill="#FFF6D8"/>`).join("")}
      <circle cx="300" cy="78" r="34" fill="url(#sa-ng-moon)"/><circle cx="300" cy="78" r="13" fill="#FFF4D6"/><circle cx="295" cy="74" r="3" fill="#EAD9B8" opacity=".7"/><circle cx="304" cy="83" r="2.2" fill="#EAD9B8" opacity=".7"/><circle cx="303" cy="72" r="1.4" fill="#EAD9B8" opacity=".7"/>`)
    + layer(2, `<defs><linearGradient id="sa-ng-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C98A86"/><stop offset=".35" stop-color="#6E5C8A"/><stop offset="1" stop-color="#2E3566"/></linearGradient></defs>
      <rect x="-80" y="150" width="560" height="200" fill="url(#sa-ng-sea)"/>
      <path d="M-80 150 H480" stroke="#F3C3A6" stroke-width="1.2" opacity=".8"/>
      <g class="sa-breathe"><path d="M38 190 Q52 166 92 164 Q120 163 134 176 Q142 184 146 190Z" fill="#2B3A66" ${ink}/>
        <path d="M100 166 l6 -8 l3 9z" fill="#2B3A66" ${ink}/>
        <path d="M58 182 Q80 176 104 177" stroke="#46598A" stroke-width="1.5" fill="none"/>
        <circle cx="70" cy="180" r="1.6" fill="#E9EEF2"/></g>
      <g class="sa-breathe" style="animation-delay:-3s"><path d="M166 190 Q168 178 172 170 Q160 166 154 158 Q166 160 174 166 Q182 158 194 156 Q188 166 178 170 Q180 180 182 190Z" fill="#2B3A66" ${ink}/></g>
      <g transform="translate(82 166)"><g class="sa-spout"><path d="M0 0 Q-10 -14 -16 -22 M0 0 Q-2 -16 -3 -26 M0 0 Q8 -14 13 -22" stroke="#E9EEF2" stroke-width="2.2" stroke-linecap="round" fill="none"/>
        <circle cx="-17" cy="-24" r="2" fill="#E9EEF2"/><circle cx="-3" cy="-28" r="2.2" fill="#E9EEF2"/><circle cx="14" cy="-24" r="2" fill="#E9EEF2"/></g></g>
      <path d="M30 191 Q100 186 190 191" stroke="#C9B6E0" stroke-width="1.2" fill="none" opacity=".8"/>
      <rect class="sa-shim" x="292" y="156" width="16" height="2" rx="1" fill="#FFF4D6"/>
      <rect class="sa-shim" style="animation-delay:-.8s" x="288" y="164" width="24" height="2" rx="1" fill="#FFF4D6"/>
      <rect class="sa-shim" style="animation-delay:-1.6s" x="293" y="174" width="14" height="2" rx="1" fill="#FFF4D6"/>
      <rect class="sa-shim" style="animation-delay:-.4s" x="290" y="186" width="20" height="2" rx="1" fill="#FFF4D6" opacity=".6"/>`)
    + layer(35, `<defs><radialGradient id="sa-ng-glow"><stop offset="0" stop-color="#FFE3A0" stop-opacity=".8"/><stop offset="1" stop-color="#FFE3A0" stop-opacity="0"/></radialGradient></defs>
      ${[262, 342, 422].map((x) => `<rect x="${x}" y="214" width="7" height="66" fill="#3E2E26" stroke="${INK}" stroke-width="1.5"/>`).join("")}
      <rect x="226" y="203" width="260" height="8" fill="#9A7658" ${ink}/>
      <rect x="226" y="211" width="260" height="9" fill="#6E513E" ${ink}/>
      ${[0, 1, 2, 3, 4, 5, 6].map((i) => `<path d="M${250 + i * 30} 204 V210" stroke="${INK}" stroke-width="1" opacity=".5"/>`).join("")}
      ${[244, 324, 404].map((x) => `<rect x="${x}" y="220" width="8" height="64" fill="#5E4434" ${ink}/>`).join("")}
      <rect x="262" y="192" width="12" height="15" rx="3" fill="#4B3A30" ${ink}/><rect x="259" y="189" width="18" height="5" rx="2" fill="#5E4434" ${ink}/>
      
      <circle cx="380" cy="140" r="26" fill="url(#sa-ng-glow)" class="sa-flick"/>
      <rect x="378" y="148" width="4" height="54" fill="#3B3A4A" ${ink}/><rect x="373" y="201" width="14" height="5" rx="1.5" fill="#3B3A4A" ${ink}/>
      <path d="M372 134 h16 l-2 14 h-12z" fill="#FFE3A0" ${ink} class="sa-flick"/><path d="M370 134 L380 126 L390 134Z" fill="#3B3A4A" ${ink}/>
      <g transform="translate(300 195)"><path d="M0 0 Q8 -10 18 -6 Q22 -4 26 -8 Q24 0 18 2 Q8 4 0 0Z" fill="#E9EEF2" ${ink}/><circle cx="20" cy="-8" r="4" fill="#E9EEF2" ${ink}/><path d="M24 -8 l5 1 -5 1z" fill="#FFB347" stroke="${INK}" stroke-width="1"/><circle cx="21" cy="-9" r=".9" fill="${INK}"/><path d="M8 3 v8 M12 3 v8" stroke="#FFB347" stroke-width="1.6"/></g>`)
    + `</div></div>`;

  // 5：さびる窓　客は日ごとに　誰もなし
  const ghost = (x, d) => `<g class="sa-ghost" style="animation-delay:${d}s"><path d="M${x - 13} 262 Q${x - 13} 232 ${x} 230 Q${x + 13} 232 ${x + 13} 262Z" fill="#C9D3E0"/><circle cx="${x}" cy="222" r="9" fill="#C9D3E0"/></g>`;
  const sabi = `<div class="sa" style="background:#8E97A8"><div class="sa-cam">`
    + layer(1, `<defs><linearGradient id="sa-sb-sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6F7890"/><stop offset="1" stop-color="#B7BCC8"/></linearGradient></defs>
      <rect x="-80" y="-40" width="560" height="380" fill="url(#sa-sb-sk)"/>
      <g class="sa-cloud" style="animation-duration:70s"><ellipse cx="40" cy="40" rx="60" ry="16" fill="#5F677C" opacity=".7"/><ellipse cx="90" cy="30" rx="40" ry="14" fill="#5F677C" opacity=".7"/></g>
      <g class="sa-cloud" style="animation-duration:90s;animation-delay:-40s"><ellipse cx="40" cy="74" rx="50" ry="12" fill="#5F677C" opacity=".55"/></g>
      <g class="sa-cloud" style="animation-duration:80s;animation-delay:-15s"><ellipse cx="40" cy="20" rx="44" ry="12" fill="#585F73" opacity=".6"/></g>`)
    + layer(2, `<rect x="-80" y="170" width="560" height="170" fill="#6F8394"/>
      <path d="M-80 172 Q-40 168 0 172 T80 172 T160 172 T240 172 T320 172 T400 172 T480 172 V180 H-80Z" fill="#83969F"/>`)
    + layer(3, `<defs><linearGradient id="sa-sb-dome" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A9B6B8"/><stop offset="1" stop-color="#6E8186"/></linearGradient>
      <clipPath id="sa-sb-dc"><path d="M120 178 A90 84 0 0 1 300 178Z"/></clipPath></defs>
      <rect x="96" y="176" width="228" height="58" rx="10" fill="#C9C1B2" stroke="${INK}" stroke-width="3"/>
      <path d="M120 178 A90 84 0 0 1 300 178Z" fill="url(#sa-sb-dome)" stroke="${INK}" stroke-width="3"/>
      <g clip-path="url(#sa-sb-dc)">
        <path d="M150 178 A60 70 0 0 1 270 178 M180 178 A30 78 0 0 1 240 178 M210 94 V178 M124 150 H296 M140 122 H280" stroke="${INK}" stroke-width="1.5" fill="none" opacity=".35"/>
        <path d="M168 110 l10 14 l-6 8 l12 10 M246 132 l-8 10 l6 6" stroke="${INK}" stroke-width="1.2" fill="none" opacity=".7"/>
        <path d="M150 120 q40 -30 90 -24" stroke="#fff" stroke-width="5" fill="none" opacity=".15" stroke-linecap="round"/>
      </g>
      <rect x="207" y="80" width="6" height="16" fill="${INK}"/><path d="M213 82 q8 6 4 16 q-6 -4 -4 -16z" fill="#9C8A5E" stroke="${INK}" stroke-width="1.2"/>
      <path d="M60 234 V194 A26 26 0 0 1 112 194 V234Z" fill="#C9C1B2" stroke="${INK}" stroke-width="3"/>
      <path d="M308 234 V194 A26 26 0 0 1 360 194 V234Z" fill="#C9C1B2" stroke="${INK}" stroke-width="3"/>
      ${[[86, 11], [334, 11], [140, 9], [280, 9]].map(([x, r]) => `<path d="M${x - 3} ${204 + r} q1 10 -1 18 M${x + 4} ${204 + r} q2 7 0 13" stroke="#A0643C" stroke-width="2.2" opacity=".8" fill="none" stroke-linecap="round"/><circle cx="${x}" cy="204" r="${r}" fill="#4A5763" stroke="#7A5038" stroke-width="2.5"/><circle cx="${x}" cy="204" r="${r}" fill="none" stroke="${INK}" stroke-width="1" opacity=".6"/>`).join("")}
      <circle class="sa-flick" cx="140" cy="204" r="3" fill="#E9D9A0" opacity=".5"/>
      <path d="M190 234 V208 A20 20 0 0 1 230 208 V234Z" fill="${INK}"/>
      <path d="M188 214 L232 228 M188 228 L232 214" stroke="#8A6A3A" stroke-width="4" stroke-linecap="round"/>
      <g transform="translate(160 182)"><g class="sa-swing"><rect x="0" y="0" width="100" height="16" rx="8" fill="#B56B57" stroke="${INK}" stroke-width="2"/>
        <text x="50" y="12" text-anchor="middle" font-size="10.5" font-weight="800" fill="#EDE3D8" letter-spacing="2" font-family="sans-serif">海の水族館</text></g></g>
      ${[[100, 234], [128, 234], [296, 234], [326, 234]].map(([x, y]) => `<g class="sa-sway"><path d="M${x} ${y} q-3 -9 -1 -14 M${x + 3} ${y} q1 -8 5 -11 M${x + 6} ${y} q2 -5 0 -8" stroke="#6F8A5A" stroke-width="2" fill="none" stroke-linecap="round"/></g>`).join("")}
      <rect x="-80" y="232" width="560" height="10" fill="#A79F90"/>`)
    + layer(35, `${ghost(150, 0)}${ghost(250, -3)}${ghost(310, -6)}`)
    + layer(4, `<rect x="-80" y="240" width="560" height="100" fill="#B9AE9A"/>
      <ellipse cx="120" cy="270" rx="40" ry="6" fill="#8D99A6"/><ellipse cx="300" cy="284" rx="50" ry="7" fill="#8D99A6"/>
      ${[[120, 270, 0], [104, 272, -1.3], [300, 284, -.6], [322, 282, -2]].map(([x, y, d]) => `<ellipse class="sa-rip" style="animation-delay:${d}s;animation-duration:2s" cx="${x}" cy="${y}" rx="8" ry="1.6" fill="none" stroke="#DDE3EA" stroke-width="1"/>`).join("")}
      <g class="sa-paper"><g transform="translate(0 262)"><rect x="-6" y="-4" width="12" height="8" fill="#E9E2D2" stroke="${INK}" stroke-width="1"/><path d="M-3 -1 h6 M-3 1.5 h4" stroke="${INK}" stroke-width=".6"/></g></g>
      <g opacity=".45">${Array.from({ length: 26 }, (_, i) => `<path class="sa-rain" style="animation-delay:-${((i * .37) % .9).toFixed(2)}s" d="M${-20 + i * 17} ${(i * 53) % 260} l-4 12" stroke="#E3E8F0" stroke-width="1.2" stroke-linecap="round"/>`).join("")}</g>`)
    + `</div></div>`;

  // 6：十八の　今日こそたどる　祖父の跡
  const chikai = `<div class="sa" style="background:#F6C9A0"><div class="sa-cam">`
    + layer(1, `<defs><linearGradient id="sa-ck-sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7FA6D9"/><stop offset=".55" stop-color="#F7C6A8"/><stop offset="1" stop-color="#FFE7B8"/></linearGradient>
      <radialGradient id="sa-ck-sun"><stop offset="0" stop-color="#FFF6D8"/><stop offset=".4" stop-color="#FFD98A" stop-opacity=".7"/><stop offset="1" stop-color="#FFD98A" stop-opacity="0"/></radialGradient></defs>
      <rect x="-80" y="-40" width="560" height="380" fill="url(#sa-ck-sk)"/>
      <circle class="sa-dawn" cx="352" cy="160" r="80" fill="url(#sa-ck-sun)"/><circle cx="352" cy="160" r="16" fill="#FFF4D6"/>
      <g class="sa-cloud" style="animation-duration:60s"><ellipse cx="40" cy="46" rx="34" ry="8" fill="#fff" opacity=".7"/><ellipse cx="62" cy="40" rx="20" ry="7" fill="#fff" opacity=".7"/></g>
      <g class="sa-cloud" style="animation-duration:75s;animation-delay:-35s"><ellipse cx="40" cy="84" rx="26" ry="6" fill="#fff" opacity=".55"/></g>`)
    + layer(2, `<rect x="-80" y="170" width="560" height="170" fill="#5FA9BE"/>
      <g class="sa-wave"><path d="M-80 172 Q-40 167 0 172 T80 172 T160 172 T240 172 T320 172 T400 172 T480 172 V182 H-80Z" fill="#86C6D2"/></g>
      ${[0, -1, -2].map((d, i) => `<g class="sa-glint" style="animation-delay:${d}s"><rect x="${330 + i * 6}" y="${178 + i * 7}" width="${40 - i * 8}" height="2" rx="1" fill="#FFF4D6"/></g>`).join("")}
      <g class="sa-gull" style="animation-duration:18s"><path class="sa-wing" d="M0 60 q6 -6 12 0 q6 -6 12 0" stroke="${INK}" stroke-width="2" fill="none"/></g>`)
    + layer(3, `<defs><linearGradient id="sa-ck-dome" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C4D6D4"/><stop offset="1" stop-color="#7E9A9C"/></linearGradient>
      <clipPath id="sa-ck-dc"><path d="M120 178 A90 84 0 0 1 300 178Z"/></clipPath>
      <radialGradient id="sa-ck-door"><stop offset="0" stop-color="#FFF4C8"/><stop offset="1" stop-color="#F2B45E"/></radialGradient></defs>
      <rect x="96" y="176" width="228" height="58" rx="10" fill="#D8CDB8" stroke="${INK}" stroke-width="3"/>
      <path d="M120 178 A90 84 0 0 1 300 178Z" fill="url(#sa-ck-dome)" stroke="${INK}" stroke-width="3"/>
      <g clip-path="url(#sa-ck-dc)">
        <path d="M150 178 A60 70 0 0 1 270 178 M180 178 A30 78 0 0 1 240 178 M210 94 V178 M124 150 H296 M140 122 H280" stroke="${INK}" stroke-width="1.5" fill="none" opacity=".35"/>
        <path d="M168 110 l10 14 l-6 8 l12 10" stroke="${INK}" stroke-width="1.2" fill="none" opacity=".6"/>
        <path d="M150 120 q40 -30 90 -24" stroke="#fff" stroke-width="5" fill="none" opacity=".4" stroke-linecap="round"/>
      </g>
      <rect x="207" y="80" width="6" height="16" fill="${INK}"/><path d="M213 82 q8 6 4 16 q-6 -4 -4 -16z" fill="#9C8A5E" stroke="${INK}" stroke-width="1.2"/>
      <path d="M60 234 V194 A26 26 0 0 1 112 194 V234Z" fill="#D8CDB8" stroke="${INK}" stroke-width="3"/>
      <path d="M308 234 V194 A26 26 0 0 1 360 194 V234Z" fill="#D8CDB8" stroke="${INK}" stroke-width="3"/>
      ${[[86, 11], [334, 11], [140, 9], [280, 9]].map(([x, r]) => `<path d="M${x - 3} ${204 + r} q1 10 -1 18" stroke="#A0643C" stroke-width="2" opacity=".6" fill="none" stroke-linecap="round"/><circle cx="${x}" cy="204" r="${r}" fill="#5C6B76" stroke="#7A5038" stroke-width="2.5"/>`).join("")}
      <path class="sa-dawn" d="M190 234 V208 A20 20 0 0 1 230 208 V234Z" fill="url(#sa-ck-door)" stroke="${INK}" stroke-width="2"/>
      <path d="M190 234 V208 A20 20 0 0 1 200 191 V234Z" fill="#6E513E" stroke="${INK}" stroke-width="1.5"/>
      <g transform="translate(160 182)"><g class="sa-swing"><rect x="0" y="0" width="100" height="16" rx="8" fill="#C9735C" stroke="${INK}" stroke-width="2"/>
        <text x="50" y="12" text-anchor="middle" font-size="10.5" font-weight="800" fill="#FFF3E6" letter-spacing="2" font-family="sans-serif">海の水族館</text></g></g>
      ${Array.from({ length: 8 }, (_, i) => `<circle class="sa-mote" style="animation-delay:-${(i * .9).toFixed(1)}s" cx="${196 + (i * 7) % 28}" cy="${226 - (i * 5) % 18}" r="${1 + (i % 3) * .4}" fill="#FFF4C8"/>`).join("")}
      <rect x="-80" y="232" width="560" height="10" fill="#B9AA8E"/>`)
    + layer(35, `<g stroke-linejoin="round">
        <path d="M160 246 l28 -5 l1.5 4 l-28 5z" fill="#8A6A3A" stroke="${INK}" stroke-width="1.5"/><path d="M234 242 l30 4 l-.8 4 l-30 -4z" fill="#8A6A3A" stroke="${INK}" stroke-width="1.5"/>
</g>`)
    + layer(4, `<rect x="-80" y="240" width="560" height="100" fill="#D9C7A2"/>
      ${[[120, 258], [300, 262]].map(([x, y]) => `<g class="sa-sway"><path d="M${x} ${y} q-3 -9 -1 -14 M${x + 3} ${y} q1 -8 5 -11" stroke="#6F8A5A" stroke-width="2" fill="none" stroke-linecap="round"/></g>`).join("")}
      <g stroke-linejoin="round" transform="translate(276 270) scale(1.45)">
        <ellipse cx="0" cy="0" rx="14" ry="2.6" fill="${INK}" opacity=".18"/>
        <path d="M-4 -30 L-9 -1 M4 -30 L9 -1" stroke="${INK}" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M-4 -30 L-9 -1 M4 -30 L9 -1" stroke="#3B4A5C" stroke-width="4" stroke-linecap="round" fill="none"/>
        <path d="M-7 -50 Q-11 -40 -10 -31" stroke="${INK}" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M-7 -50 Q-11 -40 -10 -31" stroke="#F5B82E" stroke-width="4" stroke-linecap="round" fill="none"/><circle cx="-10" cy="-29.5" r="2.6" fill="#EBC8A6" stroke="${INK}" stroke-width="1.2"/>
        <path d="M-9 -27 Q-10 -50 0 -53 Q10 -50 9 -27Z" fill="#F5B82E" ${ink}/>
        <g class="sa-fist"><path d="M7 -50 Q15 -58 14 -72" stroke="${INK}" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M7 -50 Q15 -58 14 -72" stroke="#F5B82E" stroke-width="4" stroke-linecap="round" fill="none"/><circle cx="14" cy="-75" r="3.4" fill="#EBC8A6" stroke="${INK}" stroke-width="1.3"/></g>
        <clipPath id="sa-ck-head"><circle cx="0" cy="-62" r="8"/></clipPath>
        <circle cx="0" cy="-62" r="8" fill="#EBC8A6"/>
        <path d="M-10 -75 H10 V-55.5 Q5 -56.5 0 -55.2 Q-5 -56.5 -10 -55.5Z" fill="#4A3428" clip-path="url(#sa-ck-head)"/>
        <circle cx="0" cy="-62" r="8" fill="none" stroke="${INK}" stroke-width="1.2"/>
        <path class="sa-scarf" d="M-4 -53 Q-14 -53 -22 -57 Q-19 -51 -24 -48 Q-14 -49 -5 -50Z" fill="#FF7A59" stroke="${INK}" stroke-width="1.3"/>
        <path d="M-6 -53 Q0 -50 6 -53" stroke="${INK}" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M-6 -53 Q0 -50 6 -53" stroke="#FF7A59" stroke-width="3.6" stroke-linecap="round" fill="none"/>
      </g>`)
    + `</div></div>`;

  // 6.5：祖父の竿　日誌を胸に　港から（夜明けの桟橋、孫が祖父の竿と日誌を持って小舟へ）
  const nisshi = `<div class="sa" style="background:#F6C9A0"><div class="sa-cam">`
    + layer(1, `<defs><linearGradient id="sa-ns-sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#86A9DA"/><stop offset=".55" stop-color="#F8C4A6"/><stop offset="1" stop-color="#FFE3B0"/></linearGradient>
      <radialGradient id="sa-ns-sun"><stop offset="0" stop-color="#FFF6D8"/><stop offset=".4" stop-color="#FFD98A" stop-opacity=".7"/><stop offset="1" stop-color="#FFD98A" stop-opacity="0"/></radialGradient></defs>
      <rect x="-80" y="-40" width="560" height="380" fill="url(#sa-ns-sk)"/>
      <circle class="sa-dawn" cx="334" cy="160" r="78" fill="url(#sa-ns-sun)"/><circle cx="334" cy="160" r="15" fill="#FFF4D6"/>
      <g class="sa-cloud" style="animation-duration:58s"><ellipse cx="60" cy="42" rx="34" ry="8" fill="#fff" opacity=".7"/><ellipse cx="82" cy="36" rx="20" ry="7" fill="#fff" opacity=".7"/></g>
      <g class="sa-cloud" style="animation-duration:72s;animation-delay:-30s"><ellipse cx="40" cy="88" rx="26" ry="6" fill="#fff" opacity=".55"/></g>`)
    + layer(2, `<defs><linearGradient id="sa-ns-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8CC8D4"/><stop offset=".4" stop-color="#4F9DB8"/><stop offset="1" stop-color="#245C86"/></linearGradient>
      <linearGradient id="sa-ns-dome" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C4D6D4"/><stop offset="1" stop-color="#7E9A9C"/></linearGradient></defs>
      <rect x="-80" y="164" width="560" height="180" fill="url(#sa-ns-sea)"/>
      <g class="sa-wave"><path d="M-80 166 Q-40 161 0 166 T80 166 T160 166 T240 166 T320 166 T400 166 T480 166 V174 H-80Z" fill="#A6D6DE"/></g>
      <path d="M-80 166 H58 Q66 158 76 166Z" fill="#B9AA8E" stroke="${INK}" stroke-width="1.5"/>
      <g transform="translate(26 162) scale(.42)">
        <rect x="-60" y="-6" width="120" height="16" rx="5" fill="#D8CDB8" stroke="${INK}" stroke-width="3"/>
        <path d="M-44 -4 A44 40 0 0 1 44 -4Z" fill="url(#sa-ns-dome)" stroke="${INK}" stroke-width="3"/>
        <path d="M-20 -4 A20 34 0 0 1 20 -4 M0 -44 V-4" stroke="${INK}" stroke-width="2" fill="none" opacity=".35"/>
        <rect x="-3" y="-58" width="5" height="14" fill="${INK}"/>
      </g>
      ${[0, -1, -2].map((d, i) => `<g class="sa-glint" style="animation-delay:${d}s"><rect x="${312 + i * 6}" y="${172 + i * 8}" width="${42 - i * 8}" height="2" rx="1" fill="#FFF4D6"/></g>`).join("")}
      <g class="sa-gull" style="animation-duration:18s"><path class="sa-wing" d="M0 62 q6 -6 12 0 q6 -6 12 0" stroke="${INK}" stroke-width="2" fill="none"/></g>
      <g class="sa-gull" style="animation-delay:-8s;animation-duration:22s"><path class="sa-wing" d="M0 96 q5 -5 10 0 q5 -5 10 0" stroke="${INK}" stroke-width="2" fill="none"/></g>`)
    + layer(3, `${[38, 118, 198].map((x) => `<rect x="${x}" y="220" width="8" height="80" fill="#5E4434" ${ink}/>`).join("")}
      <rect x="-80" y="204" width="314" height="8" fill="#9A7658" ${ink}/>
      <rect x="-80" y="212" width="314" height="9" fill="#6E513E" ${ink}/>
      ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => `<path d="M${-56 + i * 30} 205 V211" stroke="${INK}" stroke-width="1" opacity=".5"/>`).join("")}
      <rect x="216" y="192" width="11" height="13" rx="3" fill="#4B3A30" ${ink}/><rect x="213" y="189" width="17" height="5" rx="2" fill="#5E4434" ${ink}/>
      ${[0, -1.4].map((d) => `<ellipse class="sa-rip" style="animation-delay:${d}s" cx="308" cy="248" rx="40" ry="5" fill="none" stroke="#CFEAF7" stroke-width="1.2"/>`).join("")}
      <g class="sa-bob" style="animation-duration:2.6s" stroke-linejoin="round"><g transform="translate(-10 0)">
        <rect x="246" y="224" width="16" height="13" rx="3" fill="#3B4A5C" ${ink}/><path d="M252 237 V252" stroke="${INK}" stroke-width="3"/>
        <clipPath id="sa-ns-hull"><path d="M260 226 H380 Q390 224 396 214 Q392 236 376 246 H274 Q264 244 260 226Z"/></clipPath>
        <path d="M260 226 H380 Q390 224 396 214 Q392 236 376 246 H274 Q264 244 260 226Z" fill="#F4F1E8"/>
        <rect x="250" y="226" width="160" height="5" fill="#2BA3AA" clip-path="url(#sa-ns-hull)"/>
        <path d="M260 226 H380 Q390 224 396 214 Q392 236 376 246 H274 Q264 244 260 226Z" fill="none" ${ink}/>
        <rect x="292" y="220" width="22" height="5" rx="1.5" fill="#B9A58A" stroke="${INK}" stroke-width="1.3"/><rect x="340" y="220" width="20" height="5" rx="1.5" fill="#B9A58A" stroke="${INK}" stroke-width="1.3"/>
      </g></g>`)
    + layer(35, `<g stroke-linejoin="round" transform="translate(190 205) scale(1.25)">
        <ellipse cx="0" cy="0" rx="14" ry="2.6" fill="${INK}" opacity=".18"/>
        <path d="M14 -40 L-58 -84" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/><circle cx="-58" cy="-84" r="1.3" fill="#FF7A59"/>
        <path d="M-4 -30 L-7 -1 M4 -30 L7 -1" stroke="${INK}" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M-4 -30 L-7 -1 M4 -30 L7 -1" stroke="#3B4A5C" stroke-width="4" stroke-linecap="round" fill="none"/>
        <path d="M-9 -27 Q-10 -50 0 -53 Q10 -50 9 -27Z" fill="#F5B82E" ${ink}/>
        <g transform="rotate(-10 -15 -40)"><rect x="-22" y="-49" width="12" height="16" rx="1.5" fill="#8A6A3A" stroke="${INK}" stroke-width="1.3"/><rect x="-20.5" y="-47.5" width="9" height="13" rx="1" fill="none" stroke="#E0BE76" stroke-width="1"/><path d="M-22 -41 h12" stroke="#FF7A59" stroke-width="1.6"/></g>
        <path d="M-7 -50 Q-13 -46 -12 -40" stroke="${INK}" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M-7 -50 Q-13 -46 -12 -40" stroke="#F5B82E" stroke-width="4" stroke-linecap="round" fill="none"/><circle cx="-12" cy="-39" r="2.6" fill="#EBC8A6" stroke="${INK}" stroke-width="1.2"/>
        <path d="M7 -50 Q13 -46 12 -39" stroke="${INK}" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M7 -50 Q13 -46 12 -39" stroke="#F5B82E" stroke-width="4" stroke-linecap="round" fill="none"/>
        <path d="M11 -35 L17 -45" stroke="${INK}" stroke-width="4.4" stroke-linecap="round"/><path d="M11 -35 L17 -45" stroke="#C9A15A" stroke-width="2.6" stroke-linecap="round"/>
        <circle cx="16" cy="-37" r="2.4" fill="#9AA6B2" stroke="${INK}" stroke-width="1"/>
        <circle cx="12" cy="-38" r="2.6" fill="#EBC8A6" stroke="${INK}" stroke-width="1.2"/>
        <clipPath id="sa-ns-head"><circle cx="0" cy="-62" r="8"/></clipPath>
        <circle cx="0" cy="-62" r="8" fill="#EBC8A6"/>
        <path d="M-10 -75 H10 V-55.5 Q5 -56.5 0 -55.2 Q-5 -56.5 -10 -55.5Z" fill="#4A3428" clip-path="url(#sa-ns-head)"/>
        <circle cx="0" cy="-62" r="8" fill="none" stroke="${INK}" stroke-width="1.2"/>
        <path class="sa-scarf" d="M-4 -53 Q-14 -53 -22 -57 Q-19 -51 -24 -48 Q-14 -49 -5 -50Z" fill="#FF7A59" stroke="${INK}" stroke-width="1.3"/>
        <path d="M-6 -53 Q0 -50 6 -53" stroke="${INK}" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M-6 -53 Q0 -50 6 -53" stroke="#FF7A59" stroke-width="3.6" stroke-linecap="round" fill="none"/>
      </g>`)
    + layer(4, `<g class="sa-wave"><path d="M-80 294 Q-50 282 -20 294 T40 294 T100 294 T160 294 T220 294 T280 294 T340 294 T400 294 T460 294 V340 H-80Z" fill="#1F5480" ${ink}/></g>
      ${[[90, 272, 0], [300, 280, -2.4]].map(([x, y, d]) => `<g class="sa-rise" style="animation-delay:${d}s;animation-duration:6s"><circle cx="${x}" cy="${y}" r="3" fill="none" stroke="#fff" stroke-width="1.4"/></g>`).join("")}`)
    + `</div></div>`;

  // 7：黒潮の　沖に大きな　影ひとつ（真上から：舟の下を大きな影がくぐる）
  const kage = `<div class="sa" style="background:#1F5A96"><div class="sa-cam">`
    + layer(1, `<defs><radialGradient id="sa-kg-sea" cx="40%" cy="35%" r="80%"><stop offset="0" stop-color="#2F78B8"/><stop offset=".6" stop-color="#1D528E"/><stop offset="1" stop-color="#0F2F5E"/></radialGradient></defs>
      <rect x="-80" y="-40" width="560" height="380" fill="url(#sa-kg-sea)"/>
      ${[[40, 40], [120, 250], [330, 60], [360, 230], [250, 20], [60, 160]].map(([x, y], i) => `<path class="sa-glint" style="animation-delay:-${i * .7}s" d="M${x} ${y} q8 -4 16 0 q8 4 16 0" stroke="#9FD0EE" stroke-width="1.4" fill="none"/>`).join("")}`)
    + layer(2, `<defs><filter id="sa-kg-blur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.5"/></filter></defs>
      <g class="sa-giant"><g transform="translate(214 212) scale(1.85)">
        <g filter="url(#sa-kg-blur)" fill="#04142E" opacity=".55">
          <g class="sa-row"><path d="M22 -16 Q40 -40 66 -46 Q52 -26 32 -10Z"/></g>
          <g class="sa-rowB"><path d="M22 16 Q40 40 66 46 Q52 26 32 10Z"/></g>
          <g class="sa-row" style="animation-delay:-1.5s"><path d="M-30 -18 Q-44 -30 -58 -30 Q-48 -18 -34 -10Z"/></g>
          <g class="sa-rowB" style="animation-delay:-1.5s"><path d="M-30 18 Q-44 30 -58 30 Q-48 18 -34 10Z"/></g>
          <ellipse rx="46" ry="28"/><ellipse cx="58" cy="0" rx="15" ry="10"/><path d="M-44 0 L-58 -4 L-58 4Z"/>
        </g>
        <g fill="none" stroke="#3A6BA6" stroke-width="1.2" opacity=".45" filter="url(#sa-kg-blur)"><path d="M-14 -12 L0 -18 L14 -12 L14 6 L0 12 L-14 6Z"/><path d="M-14 -12 L-30 -16 M14 -12 L30 -16 M-14 6 L-30 12 M14 6 L30 12 M0 -18 V-26 M0 12 V24"/></g>
        <circle cx="64" cy="-4" r="1.3" fill="#9FE3F0" class="sa-tw"/><circle cx="64" cy="4" r="1.3" fill="#9FE3F0" class="sa-tw" style="animation-delay:-.4s"/></g></g>
      ${[[330, 250], [342, 258], [352, 246], [338, 238], [360, 262]].map(([x, y], i) => `<g class="sa-swimR" style="animation-duration:${14 + i}s;animation-delay:-${i * 2}s"><path d="M${x - 260} ${y} l6 -2 l0 4z" fill="#9FD0EE" opacity=".7"/></g>`).join("")}`)
    + layer(3, `${[[-40, 40, 0], [60, 90, -1.1], [180, 30, -2.2], [300, 100, -.6], [-20, 250, -1.7], [120, 280, -2.6], [280, 270, -.3], [340, 200, -1.4]].map(([x, y, d]) => `<path class="sa-cur" style="animation-delay:${d}s;animation-duration:4s" d="M${x} ${y} q22 -4 48 0" stroke="#CFEAF7" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".7"/>`).join("")}`)
    + layer(35, `${[0, -.9, -1.8].map((d) => `<g class="sa-wake" style="animation-delay:${d}s;animation-duration:2.7s"><path d="M112 150 q-20 -6 -40 -16 M112 150 q-20 6 -40 16" stroke="#E6F6FB" stroke-width="2.2" stroke-linecap="round" fill="none"/></g>`).join("")}
      <g class="sa-bob" style="animation-duration:2.4s" stroke-linejoin="round">
        <path d="M130 150 Q130 128 160 126 H250 Q292 128 322 150 Q292 172 250 174 H160 Q130 172 130 150Z" fill="#F4F1E8" ${ink}/>
        <path d="M140 150 Q140 136 162 134 H248 Q282 136 304 150 Q282 164 248 166 H162 Q140 164 140 150Z" fill="#D9D3C3" stroke="#2BA3AA" stroke-width="2.4"/>
        <rect x="176" y="135" width="8" height="30" rx="2" fill="#B9A58A" stroke="${INK}" stroke-width="1.3"/><rect x="262" y="138" width="8" height="24" rx="2" fill="#B9A58A" stroke="${INK}" stroke-width="1.3"/>
        <rect x="114" y="142" width="18" height="16" rx="4" fill="#3B4A5C" ${ink}/>
        <path d="M150 140 L96 96" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/><path d="M96 96 Q88 112 92 130" stroke="#fff" stroke-width=".8" fill="none" opacity=".8"/>
        <g transform="translate(220 150)">
          <path class="sa-scarf" d="M-6 0 Q-18 -2 -28 -8 Q-24 0 -30 4 Q-18 2 -6 4Z" fill="#FF7A59" stroke="${INK}" stroke-width="1.3" style="transform-origin:100% 50%"/>
          <path d="M-8 6 Q-10 18 -8 20 M8 6 Q10 18 8 20" stroke="${INK}" stroke-width="7" stroke-linecap="round" fill="none"/>
          <path d="M-8 6 Q-10 18 -8 20 M8 6 Q10 18 8 20" stroke="#F5B82E" stroke-width="4" stroke-linecap="round" fill="none"/>
          <ellipse cx="0" cy="0" rx="14" ry="10" fill="#F5B82E" ${ink}/>
          <circle cx="-8" cy="21" r="2.8" fill="#EBC8A6" stroke="${INK}" stroke-width="1.2"/><circle cx="8" cy="21" r="2.8" fill="#EBC8A6" stroke="${INK}" stroke-width="1.2"/>
          <path d="M-7 -2 Q0 1 7 -2" stroke="${INK}" stroke-width="5.5" stroke-linecap="round" fill="none"/><path d="M-7 -2 Q0 1 7 -2" stroke="#FF7A59" stroke-width="3.2" stroke-linecap="round" fill="none"/>
          <g class="sa-look" style="transform-origin:50% 0%"><circle cx="0" cy="8" r="7.5" fill="#4A3428" stroke="${INK}" stroke-width="1.2"/><path d="M-4 4 Q0 2 4 4" stroke="#6B4E3E" stroke-width="1.2" fill="none"/></g>
        </g>
      </g>
      <ellipse class="sa-rip" cx="226" cy="196" rx="18" ry="6" fill="none" stroke="#CFEAF7" stroke-width="1.2"/>`)
    + layer(4, `<g class="sa-gull" style="animation-duration:17s"><g transform="translate(0 70)"><path d="M-18 6 Q-8 2 0 8 Q8 2 18 6 Q8 7 0 11 Q-8 7 -18 6Z" fill="#04142E" opacity=".25" transform="translate(10 40)"/><path class="sa-wing" d="M-18 -2 Q-8 -6 0 0 Q8 -6 18 -2 Q8 -1 0 3 Q-8 -1 -18 -2Z" fill="#fff" ${ink}/></g></g>`)
    + `</div></div>`;

  // 8：流れつく　祖父の船の名　古いブイ
  const buoy = `<div class="sa" style="background:#F2D9B6"><div class="sa-cam">`
    + layer(1, `<defs><linearGradient id="sa-by-sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#86BFE6"/><stop offset=".7" stop-color="#F3DDBE"/><stop offset="1" stop-color="#FBE9CC"/></linearGradient>
      <radialGradient id="sa-by-sun"><stop offset="0" stop-color="#FFF8E0"/><stop offset=".4" stop-color="#FFE2A0" stop-opacity=".6"/><stop offset="1" stop-color="#FFE2A0" stop-opacity="0"/></radialGradient></defs>
      <rect x="-80" y="-40" width="560" height="380" fill="url(#sa-by-sk)"/>
      <circle cx="80" cy="120" r="64" fill="url(#sa-by-sun)"/><circle cx="80" cy="120" r="15" fill="#FFF8E0"/>
      <g class="sa-cloud" style="animation-duration:60s"><ellipse cx="60" cy="50" rx="30" ry="8" fill="#fff" opacity=".75"/><ellipse cx="82" cy="44" rx="18" ry="7" fill="#fff" opacity=".75"/></g>`)
    + layer(2, `<rect x="-80" y="150" width="560" height="200" fill="#3A78B0"/>
      <path d="M-80 150 H480" stroke="#D6ECF4" stroke-width="1.4"/>
      ${[0, -1, -2].map((d, i) => `<g class="sa-glint" style="animation-delay:${d}s"><rect x="${56 + i * 6}" y="${156 + i * 7}" width="${46 - i * 10}" height="2" rx="1" fill="#FFF4D6"/></g>`).join("")}
      ${[[20, 170, 0], [160, 182, -1.2], [300, 166, -2.3], [360, 190, -.5]].map(([x, y, d]) => `<path class="sa-cur" style="animation-delay:${d}s" d="M${x} ${y} h30" stroke="#D9F1FA" stroke-width="1.5" stroke-linecap="round"/>`).join("")}
      <g class="sa-gull" style="animation-duration:20s"><path class="sa-wing" d="M0 86 q6 -6 12 0 q6 -6 12 0" stroke="${INK}" stroke-width="2" fill="none"/></g>`)
    + layer(3, `<defs><linearGradient id="sa-by-near" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2C6AA3"/><stop offset="1" stop-color="#143C70"/></linearGradient></defs>
      <path d="M-80 224 Q-40 218 0 224 T80 224 T160 224 T240 224 T320 224 T400 224 T480 224 V340 H-80Z" fill="url(#sa-by-near)"/>
      <ellipse class="sa-rip" cx="196" cy="232" rx="44" ry="7" fill="none" stroke="#D6ECF4" stroke-width="1.6"/>
      <ellipse class="sa-rip" style="animation-delay:-2s" cx="196" cy="232" rx="44" ry="7" fill="none" stroke="#D6ECF4" stroke-width="1.6"/>
      <ellipse class="sa-rip" style="animation-delay:-4s" cx="196" cy="232" rx="44" ry="7" fill="none" stroke="#D6ECF4" stroke-width="1.6"/>`)
    + layer(35, `<path d="M150 210 Q110 222 60 220 Q20 218 -20 226" stroke="#C9B27E" stroke-width="3" fill="none" stroke-linecap="round"/>
      <g class="sa-bob" style="animation-duration:2.6s"><g transform="translate(196 228) scale(1.45) translate(-196 -228)"><g class="sa-hang" style="transform-origin:196px 230px" stroke-linejoin="round">
        <g class="sa-sway" style="animation-duration:2.6s">${[[176, 246], [190, 252], [212, 250], [224, 244]].map(([x, y]) => `<path d="M${x} ${y} q-3 10 1 18 q3 6 -1 12" stroke="#4E8A5A" stroke-width="3" fill="none" stroke-linecap="round"/>`).join("")}</g>
        <circle cx="196" cy="168" r="5" fill="none" stroke="#8A8F96" stroke-width="2.6"/>
        <path d="M184 174 h24 v6 h-24z" fill="#8A8F96" ${ink}/>
        <path d="M162 196 L184 178" stroke="#C9B27E" stroke-width="3" stroke-linecap="round"/>
        <ellipse cx="196" cy="214" rx="34" ry="38" fill="#C9654F"/>
        <clipPath id="sa-by-b"><ellipse cx="196" cy="214" rx="34" ry="38"/></clipPath>
        <g clip-path="url(#sa-by-b)"><rect x="156" y="202" width="80" height="20" fill="#F1E6D2"/>
          <path d="M166 182 q10 -6 18 -2" stroke="#E7A08E" stroke-width="3" fill="none" opacity=".7" stroke-linecap="round"/>
          <path d="M162 192 Q196 178 232 196" stroke="#fff" stroke-width="5" fill="none" opacity=".25" stroke-linecap="round"/></g>
        <text x="196" y="216.5" text-anchor="middle" font-size="10" font-weight="800" fill="#2E4A68" letter-spacing="1.5" font-family="sans-serif" opacity=".85">うみまど丸</text>
        <ellipse cx="196" cy="214" rx="34" ry="38" fill="none" ${ink}/>
        ${[[170, 194, 2], [222, 230, 2.4], [168, 228, 2.6]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#EFE7D6" stroke="${INK}" stroke-width="1"/>`).join("")}
        </g></g></g>
      <path d="M-80 228 Q-40 222 0 228 T80 228 T160 228 T240 228 T320 228 T400 228 T480 228 V340 H-80Z" fill="#245F99" opacity=".6"/>
      <path d="M-80 228 Q-40 222 0 228 T80 228 T160 228 T240 228 T320 228 T400 228 T480 228" stroke="#D6ECF4" stroke-width="2" fill="none" opacity=".8"/>`)
    + layer(4, `<g class="sa-wave"><path d="M-80 292 Q-50 282 -20 292 T40 292 T100 292 T160 292 T220 292 T280 292 T340 292 T400 292 T460 292 V340 H-80Z" fill="#14396E" ${ink}/></g>
      <g class="sa-bob" style="animation-duration:3s" stroke-linejoin="round"><path d="M300 340 Q330 266 420 250 L500 246 V340Z" fill="#F4F1E8" ${ink}/><path d="M318 340 Q344 280 424 264 L500 262" stroke="#2BA3AA" stroke-width="5" fill="none"/></g>`)
    + `</div></div>`;

  // 9：珊瑚礁　祖父の帽子が　ゆれている
  const coral = (x, y, s, c, d) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="sa-sway" style="animation-delay:${d}s;animation-duration:4s"><path d="M0 0 V-30 M0 -18 Q-12 -24 -14 -40 M0 -24 Q10 -30 14 -46 M-14 -40 Q-20 -44 -22 -54 M14 -46 Q20 -50 20 -60 M0 -30 Q-2 -42 2 -52" stroke="${c}" stroke-width="7" stroke-linecap="round" fill="none"/></g></g>`;
  const boushi = `<div class="sa" style="background:#2C8FA8"><div class="sa-cam">`
    + layer(1, `<defs><linearGradient id="sa-bs-w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7FDCD6"/><stop offset=".5" stop-color="#2FA4B4"/><stop offset="1" stop-color="#176985"/></linearGradient></defs>
      <rect x="-80" y="-40" width="560" height="380" fill="url(#sa-bs-w)"/>
      <path d="M-80 8 Q-40 2 0 8 T80 8 T160 8 T240 8 T320 8 T400 8 T480 8" stroke="#E6FBF8" stroke-width="2.4" fill="none" opacity=".7"/>
      ${[[40, 40], [160, 50], [290, 36]].map(([x, w], i) => `<path class="sa-ray" style="animation-delay:-${i * 1.7}s" d="M${x} -10 L${x + w} -10 L${x + w * 2.2} 300 L${x + w * .6} 300Z" fill="#fff"/>`).join("")}
      <g class="sa-swimL" style="animation-duration:46s;animation-delay:-18s"><g transform="translate(0 56) scale(.9)" opacity=".22" fill="#06324A">
        <ellipse rx="46" ry="16"/><ellipse cx="-56" cy="-2" rx="13" ry="9"/><path d="M-20 -10 Q-40 -34 -62 -36 Q-46 -20 -30 -4Z"/><path d="M30 -8 Q42 -22 56 -22 Q46 -10 36 -2Z"/></g></g>`)
    + layer(2, `<path d="M-80 220 Q-20 196 40 214 Q100 192 160 210 Q230 188 300 212 Q360 196 480 214 V340 H-80Z" fill="#1F7C8C" opacity=".8"/>
      ${[[30, 120], [44, 126], [56, 118], [40, 112], [64, 128], [52, 134]].map(([x, y], i) => `<g class="sa-swimR" style="animation-duration:${22 + i}s;animation-delay:-${i * 1.4 + 6}s"><path d="M${x - 140} ${y} l-7 -3 v6z M${x - 140} ${y} q4 -3 8 0 q-4 3 -8 0" fill="#FFE08A"/></g>`).join("")}`)
    + layer(3, `<path d="M-80 252 Q0 234 80 248 Q160 232 240 250 Q320 236 480 250 V340 H-80Z" fill="#E9D7B0"/>
      ${coral(40, 252, 1.1, "#B98CE0", 0)}${coral(320, 252, 1.2, "#FF8FA8", -1.3)}${coral(370, 254, .8, "#FFB36B", -.6)}
      <g transform="translate(96 252)">${[-14, -7, 0, 7, 14].map((dx, i) => `<g class="sa-sway" style="animation-delay:-${i * .3}s;animation-duration:2.4s"><path d="M${dx * .4} 0 Q${dx} -14 ${dx * 1.3} -24" stroke="#FF9EC4" stroke-width="4" stroke-linecap="round" fill="none"/></g>`).join("")}
        <g class="sa-fish" style="animation-duration:3s"><g transform="translate(-4 -30)" stroke-linejoin="round">
          <path d="M7 0 Q11 -5 15 -5 Q13 0 15 5 Q11 5 7 0Z" fill="#FF8A3D" stroke="${INK}" stroke-width=".8"/>
          <path d="M-2 -5 Q2 -10 7 -6Z M-1 5 Q3 9 6 5Z" fill="#FF8A3D" stroke="${INK}" stroke-width=".8"/>
          <clipPath id="sa-bs-clown"><ellipse rx="9.5" ry="6"/></clipPath>
          <ellipse rx="9.5" ry="6" fill="#FF8A3D"/>
          <g clip-path="url(#sa-bs-clown)" stroke="${INK}" stroke-width=".6"><path d="M-5.5 -7 Q-3.5 0 -5.5 7 L-3 7 Q-1 0 -3 -7Z" fill="#fff"/><path d="M0.5 -7 Q2.5 0 0.5 7 L3.3 7 Q5.3 0 3.3 -7Z" fill="#fff"/><path d="M7.4 -7 Q8.6 0 7.4 7 L9.6 7 Q10.8 0 9.6 -7Z" fill="#fff"/></g>
          <ellipse rx="9.5" ry="6" fill="none" stroke="${INK}" stroke-width=".9"/>
          <circle cx="-6.4" cy="-1.2" r="1.7" fill="#fff" stroke="${INK}" stroke-width=".5"/><circle cx="-6.8" cy="-1.2" r=".9" fill="${INK}"/></g></g></g>`)
    + layer(35, `<g transform="translate(212 256)" stroke-linejoin="round">
        <path d="M0 0 V-44 M0 -26 Q-22 -34 -28 -64 M0 -36 Q18 -44 26 -80 M-28 -64 Q-36 -70 -38 -86 M26 -80 Q34 -86 34 -100 M0 -44 Q-4 -62 4 -76" stroke="${INK}" stroke-width="13" stroke-linecap="round" fill="none"/>
        <path d="M0 0 V-44 M0 -26 Q-22 -34 -28 -64 M0 -36 Q18 -44 26 -80 M-28 -64 Q-36 -70 -38 -86 M26 -80 Q34 -86 34 -100 M0 -44 Q-4 -62 4 -76" stroke="#FF9E7A" stroke-width="9" stroke-linecap="round" fill="none"/>
        <g class="sa-hang" style="transform-origin:238px 158px">
          <path class="sa-flag" d="M54 -90 q11 0 18 7 q-8 -1 -15 -3z" fill="#F1E6D2" stroke="${INK}" stroke-width=".8"/>
          <clipPath id="sa-bs-crown"><path d="M16 -84 Q16 -104 36 -107 Q56 -108 58 -86 Q37 -82 16 -84Z"/></clipPath>
          <path d="M16 -84 Q16 -104 36 -107 Q56 -108 58 -86 Q37 -82 16 -84Z" fill="#4F6E8E"/>
          <g clip-path="url(#sa-bs-crown)"><path d="M10 -92 Q37 -88 64 -93 L64 -86 Q37 -81 10 -86Z" fill="#F1E6D2"/><path d="M10 -92 Q37 -88 64 -93" stroke="${INK}" stroke-width=".8" fill="none"/>
            <path d="M22 -99 Q36 -104 50 -101" stroke="#6F8EAE" stroke-width="2" fill="none" stroke-linecap="round"/></g>
          <path d="M16 -84 Q16 -104 36 -107 Q56 -108 58 -86 Q37 -82 16 -84Z" fill="none" stroke="${INK}" stroke-width="1.2"/>
          <path d="M12 -85 Q37 -80.5 60 -86.5 Q68 -86 71 -82 Q60 -77 40 -77 Q20 -77 12 -81Z" fill="#2E4A68" stroke="${INK}" stroke-width="1.2"/>
          <path d="M18 -80.5 Q40 -78.5 64 -82" stroke="#47678A" stroke-width="1" fill="none"/>
          <circle cx="36" cy="-107.6" r="1.6" fill="#2E4A68" stroke="${INK}" stroke-width=".8"/>
          <g transform="translate(37 -98)"><ellipse rx="4.2" ry="2.6" fill="#FF7A59" stroke="${INK}" stroke-width=".7"/><path d="M3.6 0 l3 -2.2 v4.4z" fill="#FF7A59" stroke="${INK}" stroke-width=".6" stroke-linejoin="round"/><circle cx="-2" cy="-.5" r=".6" fill="${INK}"/></g>
        </g>
      </g>
      ${[[230, 150, 0], [240, 130, -2]].map(([x, y, d]) => `<g class="sa-rise" style="animation-delay:${d}s;animation-duration:5s"><circle cx="${x}" cy="${y}" r="2.4" fill="none" stroke="#E6FBF8" stroke-width="1.2"/></g>`).join("")}`)
    + layer(4, `${[[10, 300], [370, 302], [140, 304]].map(([x, y], i) => `<g class="sa-sway" style="animation-delay:-${i}s;animation-duration:3.4s"><path d="M${x} ${y} q-8 -20 2 -40 q8 -16 -2 -34 M${x + 10} ${y} q8 -16 0 -30" stroke="#2E8A5E" stroke-width="6" stroke-linecap="round" fill="none"/></g>`).join("")}
      ${[[60, 290, 0], [300, 286, -2], [180, 296, -3.4]].map(([x, y, d]) => `<g class="sa-rise" style="animation-delay:${d}s;animation-duration:7s"><circle cx="${x}" cy="${y}" r="3" fill="none" stroke="#E6FBF8" stroke-width="1.4"/></g>`).join("")}`)
    + `</div></div>`;

  // 10：島の人　海の底には　光る宮
  const miya = `<div class="sa" style="background:#E9A38A"><div class="sa-cam">`
    + layer(1, `<defs><linearGradient id="sa-my-sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6E5E9C"/><stop offset=".55" stop-color="#E7909A"/><stop offset="1" stop-color="#FFC98E"/></linearGradient></defs>
      <rect x="-80" y="-40" width="560" height="200" fill="url(#sa-my-sk)"/>
      ${[[40, 24], [120, 14], [210, 30], [330, 18], [370, 40]].map(([x, y], i) => `<circle class="sa-tw" style="animation-delay:-${i * .7}s" cx="${x}" cy="${y}" r="1.2" fill="#FFF4D6"/>`).join("")}
      <circle cx="318" cy="140" r="20" fill="#FFE2B0" opacity=".9"/><circle cx="318" cy="140" r="34" fill="#FFE2B0" opacity=".25"/>
      <g class="sa-cloud" style="animation-duration:70s"><ellipse cx="80" cy="70" rx="34" ry="6" fill="#F7C2B6" opacity=".7"/><ellipse cx="104" cy="64" rx="18" ry="5" fill="#F7C2B6" opacity=".7"/></g>`)
    + layer(2, `<defs><linearGradient id="sa-my-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3C6FA6"/><stop offset=".5" stop-color="#1E3F78"/><stop offset="1" stop-color="#0E1F48"/></linearGradient>
        <radialGradient id="sa-my-glow"><stop offset="0" stop-color="#FFE9A0" stop-opacity=".95"/><stop offset=".45" stop-color="#FFC45E" stop-opacity=".45"/><stop offset="1" stop-color="#FFC45E" stop-opacity="0"/></radialGradient></defs>
      <rect x="-80" y="150" width="560" height="200" fill="url(#sa-my-sea)"/>
      <path d="M-80 150 H480" stroke="#FFD9B0" stroke-width="1.4"/>
      ${[0, 1, 2].map((i) => `<g class="sa-glint" style="animation-delay:-${i}s"><rect x="${300 + i * 4}" y="${156 + i * 7}" width="${36 - i * 10}" height="2" rx="1" fill="#FFE2B0"/></g>`).join("")}
      <g class="sa-palace">
        <path d="M262 300 L250 168 L262 168 L290 300Z M300 300 L304 172 L312 172 L320 300Z" fill="#FFE9A0" opacity=".14"/>
        <ellipse cx="292" cy="262" rx="76" ry="46" fill="url(#sa-my-glow)"/>
      </g>
      <g transform="translate(292 270)" stroke="#5B1E2A" stroke-width="1.2" stroke-linejoin="round">
        <path d="M-40 6 H40 V10 H-40Z" fill="#C9A15A"/>
        <path d="M-30 6 V-8 H30 V6" fill="#E85B4A"/>
        <path d="M-38 -8 Q0 -14 38 -8 Q30 -16 24 -18 H-24 Q-30 -16 -38 -8Z" fill="#8E2E3A"/>
        <path d="M-18 -18 V-28 H18 V-18" fill="#E85B4A"/>
        <path d="M-26 -28 Q0 -33 26 -28 Q20 -35 14 -37 H-14 Q-20 -35 -26 -28Z" fill="#8E2E3A"/>
        <path d="M0 -37 V-46" stroke="#C9A15A" stroke-width="2"/><circle cx="0" cy="-47" r="2" fill="#FFE9A0" stroke="none"/>
        <g fill="#FFE9A0" stroke="none" class="sa-flick"><rect x="-22" y="-4" width="5" height="7" rx="1"/><rect x="-9" y="-4" width="5" height="7" rx="1"/><rect x="4" y="-4" width="5" height="7" rx="1"/><rect x="17" y="-4" width="5" height="7" rx="1"/><rect x="-6" y="-25" width="4" height="5" rx="1"/><rect x="2" y="-25" width="4" height="5" rx="1"/></g>
        <path d="M-62 10 V-14 M-52 10 V-14 M-66 -14 Q-57 -18 -48 -14" stroke="#E85B4A" stroke-width="2.4" fill="none"/>
      </g>
      ${[[190, 236, 0], [380, 214, -3], [230, 196, -6]].map(([x, y, d]) => `<g class="sa-swimR" style="animation-duration:28s;animation-delay:${d}s"><path d="M${x - 200} ${y} l-6 -3 v6z M${x - 200} ${y} q4 -3 8 0 q-4 3 -8 0" fill="#0A1838" opacity=".55"/></g>`).join("")}
      ${[0, 1, 2].map((i) => `<g class="sa-rise" style="animation-delay:-${i * 1.6}s;animation-duration:6s"><circle cx="${282 + i * 9}" cy="246" r="1.8" fill="none" stroke="#FFE9A0" stroke-width="1"/></g>`).join("")}`)
    + layer(3, `<path d="M-80 158 Q-60 120 -10 110 Q40 104 70 128 Q92 146 104 158Z" fill="#7FA36A" ${ink}/>
      <path d="M-80 158 Q20 150 104 158 L104 162 H-80Z" fill="#E9D7B0" ${ink}/>
      <g transform="translate(30 116)"><path d="M0 0 Q2 -24 -2 -44" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M0 0 Q2 -24 -2 -44" stroke="#9A7650" stroke-width="2.6" fill="none" stroke-linecap="round"/>
        <g class="sa-sway" style="animation-duration:3.6s"><path d="M-2 -44 Q-18 -50 -26 -40 M-2 -44 Q12 -54 24 -44 M-2 -44 Q-10 -58 -20 -60 M-2 -44 Q8 -60 18 -62" stroke="#3E7D4E" stroke-width="5" fill="none" stroke-linecap="round"/></g></g>
      <g transform="translate(60 128)" stroke-linejoin="round"><path d="M-14 0 V-18 H14 V0" fill="#D9B98A" ${ink}/><path d="M-20 -16 L0 -32 L20 -16Z" fill="#8C6A4A" ${ink}/>
        <rect class="sa-flick" x="-5" y="-12" width="9" height="8" rx="1" fill="#FFD98A" stroke="${INK}" stroke-width="1.2"/></g>
      <path d="M100 146 H250" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M100 146 H250" stroke="#B88A5A" stroke-width="4.4" stroke-linecap="round"/>
      ${[120, 160, 200, 240].map((x) => `<path d="M${x} 148 V176" stroke="${INK}" stroke-width="5"/><path d="M${x} 148 V176" stroke="#8C6A4A" stroke-width="2.6"/>`).join("")}
      <g transform="translate(244 138)"><path d="M0 8 V-30" stroke="${INK}" stroke-width="2"/><path d="M0 -30 Q6 -30 6 -24" stroke="${INK}" stroke-width="1.5" fill="none"/>
        <g class="sa-hang" style="transform-origin:250px 110px"><path d="M6 -24 V-20" stroke="${INK}" stroke-width="1"/><ellipse class="sa-flick" cx="6" cy="-14" rx="5" ry="6.5" fill="#FF9A5A" stroke="${INK}" stroke-width="1.3"/><circle cx="6" cy="-14" r="14" fill="#FFC98E" opacity=".25"/></g></g>`)
    + layer(35, `<g stroke-linejoin="round" transform="translate(146 145)">
        <ellipse cx="0" cy="0" rx="11" ry="2" fill="${INK}" opacity=".18"/>
        <path d="M-3 -21 L-6 -1 M3 -21 L6 -1" stroke="${INK}" stroke-width="5.6" stroke-linecap="round" fill="none"/><path d="M-3 -21 L-6 -1 M3 -21 L6 -1" stroke="#3B4A5C" stroke-width="3.2" stroke-linecap="round" fill="none"/>
        <path d="M-5 -35 Q-8 -28 -7 -22" stroke="${INK}" stroke-width="5.6" stroke-linecap="round" fill="none"/><path d="M-5 -35 Q-8 -28 -7 -22" stroke="#F5B82E" stroke-width="3.2" stroke-linecap="round" fill="none"/>
        <path d="M5 -35 Q8 -28 7 -22" stroke="${INK}" stroke-width="5.6" stroke-linecap="round" fill="none"/><path d="M5 -35 Q8 -28 7 -22" stroke="#F5B82E" stroke-width="3.2" stroke-linecap="round" fill="none"/>
        <path d="M-6.5 -19 Q-7 -35 0 -37 Q7 -35 6.5 -19Z" fill="#F5B82E" stroke="${INK}" stroke-width="1.5"/>
        <clipPath id="sa-my-head"><circle cx="0" cy="-43.5" r="5.6"/></clipPath>
        <circle cx="0" cy="-43.5" r="5.6" fill="#EBC8A6"/>
        <path d="M-7 -52 H7 V-39 Q3.5 -39.8 0 -38.9 Q-3.5 -39.8 -7 -39Z" fill="#4A3428" clip-path="url(#sa-my-head)"/>
        <circle cx="0" cy="-43.5" r="5.6" fill="none" stroke="${INK}" stroke-width="1"/>
        <path class="sa-scarf" d="M-3 -37 Q-10 -37 -16 -40 Q-14 -36 -17 -33.5 Q-10 -34.5 -3.5 -35Z" fill="#FF7A59" stroke="${INK}" stroke-width="1"/>
        <path d="M-4.2 -37 Q0 -35 4.2 -37" stroke="${INK}" stroke-width="4.4" stroke-linecap="round" fill="none"/><path d="M-4.2 -37 Q0 -35 4.2 -37" stroke="#FF7A59" stroke-width="2.6" stroke-linecap="round" fill="none"/>
      </g>
      <g stroke-linejoin="round" transform="translate(190 145)">
        <ellipse cx="0" cy="0" rx="11" ry="2" fill="${INK}" opacity=".18"/>
        <path d="M-12 -2 L-15 -36" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/><path d="M-12 -2 L-15 -36" stroke="#9A7650" stroke-width="1.2" stroke-linecap="round"/>
        <path d="M-8 0 Q-9 -16 -6 -26 Q-2 -34 6 -32 Q10 -18 9 0Z" fill="#3E5A8A" stroke="${INK}" stroke-width="1.5"/>
        <path d="M-5 -6 H8" stroke="#E9E2D0" stroke-width="2"/>
        <path d="M-6 -24 Q-12 -26 -14 -34" stroke="${INK}" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M-6 -24 Q-12 -26 -14 -34" stroke="#3E5A8A" stroke-width="2.8" stroke-linecap="round" fill="none"/><circle cx="-14.5" cy="-35" r="2" fill="#D9A97E" stroke="${INK}" stroke-width=".9"/>
        <g class="sa-show"><path d="M4 -28 Q14 -30 24 -26" stroke="${INK}" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M4 -28 Q14 -30 24 -26" stroke="#3E5A8A" stroke-width="2.8" stroke-linecap="round" fill="none"/><circle cx="26" cy="-25.5" r="2.1" fill="#D9A97E" stroke="${INK}" stroke-width=".9"/></g>
        <circle cx="1" cy="-38" r="5.4" fill="#D9A97E" stroke="${INK}" stroke-width="1"/>
        <circle cx="-3.5" cy="-40.5" r="2.6" fill="#D8D4CC" stroke="${INK}" stroke-width=".8"/>
        <path d="M-12 -40 Q1 -54 14 -40 Q1 -43 -12 -40Z" fill="#E2C77E" stroke="${INK}" stroke-width="1.2"/>
      </g>
      <path d="M-80 156 Q-40 151 0 156 T80 156 T160 156 T240 156 T320 156 T400 156 T480 156" stroke="#FFD9B0" stroke-width="1.4" fill="none" opacity=".7"/>`)
    + layer(4, `<g class="sa-wave"><path d="M-80 296 Q-50 288 -20 296 T40 296 T100 296 T160 296 T220 296 T280 296 T340 296 T400 296 T460 296 V340 H-80Z" fill="#0A1838" opacity=".8"/></g>
      ${[[20, 300], [380, 302]].map(([x, y], i) => `<g class="sa-sway" style="animation-delay:-${i}s;animation-duration:3.4s"><path d="M${x} ${y} q-6 -16 2 -32 q6 -12 -2 -26" stroke="#1F4A4E" stroke-width="5" stroke-linecap="round" fill="none"/></g>`).join("")}`)
    + `</div></div>`;

  // 11：瓶の中　「亀を追う」とだけ　走り書き
  const bin = `<div class="sa" style="background:#1A1E2E"><div class="sa-cam">`
    + layer(1, `<defs><radialGradient id="sa-bn-lamp" cx="22%" cy="20%" r="85%"><stop offset="0" stop-color="#E8B878"/><stop offset=".35" stop-color="#A87444"/><stop offset=".75" stop-color="#4A3424"/><stop offset="1" stop-color="#1C1612"/></radialGradient></defs>
      <rect x="-80" y="-40" width="560" height="380" fill="url(#sa-bn-lamp)"/>
      ${[-20, 30, 80, 130, 180, 230, 280, 330].map((y) => `<path d="M-80 ${y} H480" stroke="#2A1C12" stroke-width="2" opacity=".55"/>`).join("")}
      ${[[60, 10], [220, 60], [140, 110], [300, 160], [40, 210], [260, 260]].map(([x, y]) => `<path d="M${x} ${y} v40" stroke="#2A1C12" stroke-width="1.4" opacity=".45"/><circle cx="${x + 8}" cy="${y + 8}" r="1.2" fill="#2A1C12" opacity=".5"/><circle cx="${x + 8}" cy="${y + 34}" r="1.2" fill="#2A1C12" opacity=".5"/>`).join("")}`)
    + layer(2, `<g transform="translate(70 62)">
        <circle class="sa-flick" r="56" fill="#FFD98A" opacity=".22"/>
        <circle r="22" fill="#3A2A1C" stroke="${INK}" stroke-width="2"/>
        <circle r="15" fill="#FFE6A8" class="sa-flick" stroke="${INK}" stroke-width="1.5"/>
        <path d="M-4 4 Q0 -8 4 4 Q0 2 -4 4Z" fill="#FF9A4A"/>
        <path d="M-22 0 H22 M0 -22 V22" stroke="${INK}" stroke-width="1.5" opacity=".6"/>
      </g>
      <g class="sa-moth"><g transform="translate(104 46)"><path class="sa-wing" d="M0 0 q-5 -5 -8 0 q3 3 8 0 q5 -5 8 0 q-3 3 -8 0" fill="#E9E2D0" stroke="${INK}" stroke-width=".7"/></g></g>
      <ellipse cx="300" cy="96" rx="22" ry="8" fill="none" stroke="#5E4630" stroke-width="2" opacity=".5"/>
      <ellipse cx="320" cy="244" rx="14" ry="5" fill="none" stroke="#5E4630" stroke-width="1.6" opacity=".45"/>`)
    + layer(3, `<g transform="translate(92 214) rotate(-28)" stroke-linejoin="round">
        <ellipse cx="0" cy="24" rx="40" ry="7" fill="#000" opacity=".25"/>
        <path d="M-56 -14 Q-60 0 -56 14 L20 14 Q34 14 40 6 L58 4 V-4 L40 -6 Q34 -14 20 -14Z" fill="#5FA58A" opacity=".85" stroke="${INK}" stroke-width="2"/>
        <path d="M-50 -8 Q-10 -12 26 -9" stroke="#D6F1E4" stroke-width="3" fill="none" opacity=".55" stroke-linecap="round"/>
        <path d="M-40 6 Q-10 10 20 8" stroke="#2E6A52" stroke-width="2" fill="none" opacity=".5"/>
        <path d="M58 -4 V4" stroke="${INK}" stroke-width="2"/>
      </g>
      <g transform="translate(160 190) rotate(14)"><path d="M-6 -5 H6 L5 5 H-5Z" fill="#B88A5A" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/><path d="M-4 -2 H4 M-3.5 1.5 H3.5" stroke="#8C6A4A" stroke-width=".8"/></g>
      ${[[150, 236], [176, 226], [132, 252]].map(([x, y], i) => `<circle class="sa-glint" style="animation-delay:-${i * .8}s" cx="${x}" cy="${y}" r="${2 - i * .4}" fill="#BFE3F0"/>`).join("")}`)
    + layer(35, `<g transform="translate(236 150) rotate(-6) scale(.86)" stroke-linejoin="round">
        <ellipse cx="4" cy="64" rx="70" ry="8" fill="#000" opacity=".22"/>
        <path d="M-70 -58 H66 Q72 -58 72 -52 V54 Q72 60 66 60 H-70Z" fill="#F1E3C4" stroke="${INK}" stroke-width="2"/>
        <path d="M-70 -58 Q-84 -58 -84 -44 V46 Q-84 60 -70 60 Q-58 60 -58 46 V-44 Q-58 -58 -70 -58Z" fill="#E2CFA6" stroke="${INK}" stroke-width="2"/>
        <path d="M-70 -50 Q-78 -48 -77 -40 V40 Q-78 50 -70 52" stroke="#C9B286" stroke-width="2" fill="none"/>
        <path d="M66 -58 Q78 -54 78 -44 Q78 -36 70 -36" fill="#E2CFA6" stroke="${INK}" stroke-width="1.6"/>
        <path d="M-40 -40 Q-10 -46 30 -38 M-44 30 Q0 36 40 30" stroke="#D9C6A0" stroke-width="1.2" fill="none"/>
        <path d="M30 -28 Q40 -20 34 -8" stroke="#C7A878" stroke-width="5" fill="none" opacity=".35" stroke-linecap="round"/>
        <text x="28" y="-46" font-size="21" fill="#2A2420" font-family="'Hiragino Mincho ProN','Yu Mincho','Noto Serif JP',serif" font-weight="700" style="writing-mode:vertical-rl" letter-spacing="4">亀を追う</text>
        <g transform="translate(-22 18)" stroke="#2A2420" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".85">
          <ellipse rx="13" ry="8"/><path d="M-9 -3 Q0 -8 9 -3 M-9 3 Q0 7 9 3 M0 -8 V8"/><circle cx="17" cy="-1" r="4"/><path d="M-8 -8 l-5 -5 M8 -8 l5 -5 M-8 8 l-5 5 M8 8 l5 5 M-13 0 l-4 1"/>
        </g>
        <path d="M-30 -40 l6 3" stroke="#2A2420" stroke-width="1.4" opacity=".6"/>
      </g>`)
    + layer(4, `<rect x="-80" y="-40" width="560" height="380" fill="none" stroke="#0E0A08" stroke-width="80" opacity=".35"/>
      ${[[120, 300], [200, 296], [330, 300]].map(([x, y], i) => `<g class="sa-mote" style="animation-delay:-${i * 2.3}s"><circle cx="${x}" cy="${y - 40}" r="1.2" fill="#FFE6A8"/></g>`).join("")}`)
    + `</div></div>`;

  // 潜水球（12・13で共通）：右向き、中に語り手の後ろ頭
  const sub = (x, y, sc, id, cable = true) => `<g transform="translate(${x} ${y}) scale(${sc})" stroke-linejoin="round">
      ${cable ? `<path d="M0 -34 V-200" stroke="${INK}" stroke-width="1.6" opacity=".7"/>` : ""}
      <path d="M-30 -4 L-44 -10 V10 L-30 4" fill="#B7C0CA" ${ink}/>
      <g transform="translate(-47 0)"><ellipse class="sa-prop" rx="3" ry="12" fill="#8D97A3" stroke="${INK}" stroke-width="1.5"/></g>
      <circle r="32" fill="#D9DEE4" ${ink}/>
      <path d="M-26 -18 Q-10 -30 10 -28" stroke="#fff" stroke-width="4" fill="none" opacity=".6" stroke-linecap="round"/>
      ${[[-24, 14], [-14, 26], [24, 16], [0, -31], [-30, 0]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="1.6" fill="#8D97A3"/>`).join("")}
      <path d="M-20 28 H20 L16 36 H-16Z" fill="#F5B82E" stroke="${INK}" stroke-width="1.6"/>
      <clipPath id="sa-${id}-port"><circle cx="8" cy="-2" r="17"/></clipPath>
      <circle cx="8" cy="-2" r="17" fill="#9FD6E6"/>
      <g clip-path="url(#sa-${id}-port)"><circle cx="6" cy="5" r="8" fill="#4A3428" stroke="${INK}" stroke-width="1"/><path d="M-1.6 7 Q-3 10 -1 12" stroke="#EBC8A6" stroke-width="2.4" fill="none" stroke-linecap="round"/>
        <path d="M-6 16 Q6 10 18 16 V24 H-6Z" fill="#F5B82E" stroke="${INK}" stroke-width="1"/><path d="M0 13 Q6 15 12 13" stroke="#FF7A59" stroke-width="3" fill="none" stroke-linecap="round"/>
        <path d="M-6 -12 L20 -16" stroke="#fff" stroke-width="3" opacity=".5"/></g>
      <circle cx="8" cy="-2" r="17" fill="none" stroke="#5C6672" stroke-width="4"/><circle cx="8" cy="-2" r="17" fill="none" stroke="${INK}" stroke-width="1.4"/>
      <circle cx="28" cy="-18" r="4" fill="#FFF4B0" stroke="${INK}" stroke-width="1.4"/>
    </g>`;

  // 口のふちにぐるりと並ぶ歯（正面から見た口）
  const rim = (cx, cy, rx, ry, n) => [...Array(n)].map((_, i) => {
    const t = Math.PI * 2 * i / n, l = 6 + ((i * 7) % 5) * 1.6, w = .09, r = (v) => v.toFixed(1);
    const P = (a, k) => `${r(cx + Math.cos(a) * (rx - k))} ${r(cy + Math.sin(a) * (ry - k * .8))}`;
    return `<path d="M${P(t - w, 0)} L${P(t, l)} L${P(t + w, 0)}Z" fill="#F4F1E8" stroke="${INK}" stroke-width=".5" stroke-linejoin="round"/>`;
  }).join("");

  // 12：灯を追えば　鮟鱇の口　また違う
  const ankou = `<div class="sa" style="background:#071029"><div class="sa-cam">`
    + layer(1, `<defs><linearGradient id="sa-ak-w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14264E"/><stop offset="1" stop-color="#040A1C"/></linearGradient></defs>
      <rect x="-80" y="-40" width="560" height="380" fill="url(#sa-ak-w)"/>
      ${[[30, 40], [90, 120], [170, 30], [250, 90], [330, 50], [380, 140], [60, 220], [200, 250], [350, 240]].map(([x, y], i) => `<circle class="sa-tw" style="animation-delay:-${i * .6}s" cx="${x}" cy="${y}" r="1.1" fill="#7FE3E6"/>`).join("")}`)
    + layer(2, `${[[40, 20], [120, 60], [200, 10], [280, 70], [360, 30], [80, 150], [240, 160], [330, 170]].map(([x, y], i) => `<g class="sa-snow" style="animation-delay:-${i * 1.1}s"><circle cx="${x}" cy="${y}" r="1.3" fill="#C9D6EA" opacity=".8"/></g>`).join("")}
      <path d="M-80 284 Q20 270 120 280 Q220 268 320 282 Q400 272 480 280 V340 H-80Z" fill="#0E1A36"/>`)
    + layer(3, `<g class="sa-loom"><g transform="translate(252 158) scale(1.9) translate(-100 -86)" stroke-linejoin="round">
        <path d="M42 92 L20 76 L26 100Z M158 92 L180 76 L174 100Z" fill="#2E3458" stroke="${INK}" stroke-width="1"/>
        <path d="M84 32 L90 20 L98 30 L104 18 L110 30 L116 22 L118 34" fill="#2E3458" stroke="${INK}" stroke-width="1"/>
        <ellipse cx="100" cy="86" rx="62" ry="56" fill="#3D4470" stroke="${INK}" stroke-width="1.1"/>
        <path d="M60 52 Q100 34 140 52" stroke="#5A6290" stroke-width="4" fill="none" opacity=".6" stroke-linecap="round"/>
        <path d="M50 110 Q60 128 80 136 M150 110 Q140 128 120 136" stroke="#5A6290" stroke-width="3" fill="none" opacity=".5" stroke-linecap="round"/>
        <g class="sa-maw"><ellipse cx="100" cy="96" rx="38" ry="28" fill="#140E22" stroke="${INK}" stroke-width="1.2"/><ellipse cx="100" cy="104" rx="16" ry="9" fill="#5A1E3E" opacity=".8"/>${rim(100, 96, 38, 28, 16)}</g>
        <circle cx="74" cy="56" r="6.5" fill="#F4F1E8" stroke="${INK}" stroke-width="1"/><circle cx="73" cy="57" r="3" fill="${INK}"/><circle cx="72" cy="55.6" r=".9" fill="#fff"/>
        <circle cx="126" cy="56" r="6.5" fill="#F4F1E8" stroke="${INK}" stroke-width="1"/><circle cx="125" cy="57" r="3" fill="${INK}"/><circle cx="124" cy="55.6" r=".9" fill="#fff"/>
        <path d="M66 46 L82 50 M134 46 L118 50" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>
        <path d="M100 30 Q92 2 62 30" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M100 30 Q92 2 62 30" stroke="#5A6290" stroke-width=".8" fill="none" stroke-linecap="round"/>
        <g class="sa-bob" style="animation-duration:1.6s"><circle class="sa-flick" cx="62" cy="34" r="12" fill="#FFF4B0" opacity=".25"/><circle cx="62" cy="34" r="3.6" fill="#FFF4B0" stroke="${INK}" stroke-width=".8"/><circle cx="61" cy="33" r="1.1" fill="#fff"/></g>
      </g></g>`)
    + layer(35, `<g class="sa-bob" style="animation-duration:2.4s">${sub(110, 214, 1.2, "ak", false)}
        <path d="M144 192 L196 150 L204 192 Z" fill="#FFF4B0" opacity=".12"/>
        <g class="sa-tw" style="animation-duration:1s"><path d="M110 152 V140 M110 158 v1.5" stroke="#FFD95A" stroke-width="4" stroke-linecap="round"/></g>
        ${[0, 1, 2].map((i) => `<g class="sa-rise" style="animation-delay:-${i * 1.5}s;animation-duration:4.5s"><circle cx="${62 + i * 6}" cy="206" r="2" fill="none" stroke="#BFE3F0" stroke-width="1"/></g>`).join("")}</g>`)
    + layer(4, `${[[20, 300], [390, 302]].map(([x, y], i) => `<g class="sa-sway" style="animation-delay:-${i}s;animation-duration:4s"><path d="M${x} ${y} q-6 -16 2 -32 q6 -12 -2 -26" stroke="#1C3A4A" stroke-width="5" stroke-linecap="round" fill="none"/></g>`).join("")}`)
    + `</div></div>`;

  // 13：赤い門　くぐれば鯛と　平目舞う
  const tai = (x, y, s, d) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="sa-dance" style="animation-delay:${d}s" stroke-linejoin="round">
      <path d="M12 0 L22 -8 L20 0 L22 8Z" fill="#F06A6A" stroke="${INK}" stroke-width="1.2"/>
      <path d="M-16 0 Q-10 -14 6 -12 Q16 -8 14 0 Q16 8 6 12 Q-10 14 -16 0Z" fill="#FF8A8A" stroke="${INK}" stroke-width="1.4"/>
      <path d="M-6 -11 Q0 -18 8 -11" fill="#F06A6A" stroke="${INK}" stroke-width="1"/>
      <path d="M-4 -6 Q4 -6 10 -2" stroke="#FFD3D3" stroke-width="2" fill="none" stroke-linecap="round"/>
      <circle cx="-9" cy="-3" r="2.4" fill="#fff" stroke="${INK}" stroke-width=".8"/><circle cx="-9.5" cy="-3" r="1.1" fill="${INK}"/></g></g>`;
  const hirame = (x, y, s, d) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="sa-flap" style="animation-delay:${d}s" stroke-linejoin="round">
      <path d="M16 0 L26 -6 V6Z" fill="#B48A5E" stroke="${INK}" stroke-width="1.2"/>
      <path d="M-20 0 Q-12 -12 8 -10 Q18 -6 18 0 Q18 6 8 10 Q-12 12 -20 0Z" fill="#C9A274" stroke="${INK}" stroke-width="1.4"/>
      <path d="M-14 -6 Q2 -16 16 -4 M-14 6 Q2 16 16 4" stroke="#E0C49A" stroke-width="1.6" fill="none"/>
      ${[[-2, -2], [6, 3], [2, 5]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="1.3" fill="#8C6A4A"/>`).join("")}
      <circle cx="-12" cy="-4" r="2" fill="#fff" stroke="${INK}" stroke-width=".7"/><circle cx="-12.4" cy="-4" r=".9" fill="${INK}"/>
      <circle cx="-8" cy="-6.5" r="2" fill="#fff" stroke="${INK}" stroke-width=".7"/><circle cx="-8.4" cy="-6.5" r=".9" fill="${INK}"/></g></g>`;
  const mon = `<div class="sa" style="background:#2A6FA8"><div class="sa-cam">`
    + layer(1, `<defs><linearGradient id="sa-mn-w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7FD3E0"/><stop offset=".55" stop-color="#3B86C2"/><stop offset="1" stop-color="#5A4C9E"/></linearGradient></defs>
      <rect x="-80" y="-40" width="560" height="380" fill="url(#sa-mn-w)"/>
      ${[[30, 44], [150, 54], [290, 40]].map(([x, w], i) => `<path class="sa-ray" style="animation-delay:-${i * 1.7}s" d="M${x} -10 L${x + w} -10 L${x + w * 2.2} 300 L${x + w * .6} 300Z" fill="#fff"/>`).join("")}`)
    + layer(2, `<path d="M-80 250 Q0 236 80 246 Q160 232 240 248 Q320 236 480 248 V340 H-80Z" fill="#E9D7B0"/>
      ${[[40, 252, "#FF8FA8"], [92, 250, "#B98CE0"], [330, 250, "#FFB36B"], [372, 254, "#FF8FA8"]].map(([x, y, c], i) => `<g transform="translate(${x} ${y})"><g class="sa-sway" style="animation-delay:-${i * .7}s;animation-duration:4s"><path d="M0 0 V-22 M0 -12 Q-9 -18 -11 -30 M0 -18 Q8 -22 11 -34" stroke="${c}" stroke-width="6" stroke-linecap="round" fill="none"/></g></g>`).join("")}`)
    + layer(3, `<g stroke-linejoin="round">
        <path d="M130 252 H270 V258 H130Z" fill="#C9A15A" ${ink}/>
        <path d="M150 250 V92 H164 V250Z M236 250 V92 H250 V250Z" fill="#E2413A" ${ink}/>
        <path d="M140 114 H260 V124 H140Z" fill="#2E2A2E" ${ink}/>
        <path d="M118 84 Q200 98 282 84 Q286 74 290 70 Q200 86 110 70 Q114 74 118 84Z" fill="#E2413A" ${ink}/>
        <path d="M112 72 Q200 88 288 72 L292 64 Q200 80 108 64Z" fill="#2E2A2E" ${ink}/>
        <path d="M194 86 V114 H206 V86Z" fill="#E2413A" ${ink}/><rect x="190" y="94" width="20" height="12" rx="1" fill="#F4E6B8" stroke="${INK}" stroke-width="1.2"/>
        ${[[157, 140], [243, 140]].map(([x, y]) => `<g transform="translate(${x} ${y})"><g class="sa-hang" style="transform-origin:${x}px ${y - 10}px"><path d="M0 -10 V-4" stroke="${INK}" stroke-width="1"/><ellipse class="sa-flick" cy="4" rx="6" ry="8" fill="#FFB35A" stroke="${INK}" stroke-width="1.3"/><circle cy="4" r="16" fill="#FFD98A" opacity=".2"/></g></g>`).join("")}
      </g>
      <g class="sa-bob" style="animation-duration:2.6s">${sub(200, 196, .62, "mn", false)}</g>`)
    + layer(35, `${tai(70, 110, 1.1, 0)}${tai(100, 170, .9, -.4)}${tai(56, 214, 1, -.8)}${tai(318, 128, 1, -.2)}${tai(350, 196, .9, -.6)}
      ${hirame(36, 160, 1, -.3)}${hirame(110, 226, .9, -.9)}${hirame(300, 70, .9, -.5)}${hirame(360, 150, 1, -1.1)}${hirame(300, 226, .85, -.7)}
      ${[[90, 70], [320, 96], [60, 260], [340, 270], [200, 40]].map(([x, y], i) => `<g class="sa-tw" style="animation-delay:-${i * .5}s"><path d="M${x} ${y - 4} V${y + 4} M${x - 4} ${y} H${x + 4}" stroke="#FFF4B0" stroke-width="1.6" stroke-linecap="round"/></g>`).join("")}`)
    + layer(4, `${[0, 1, 2, 3].map((i) => `<g class="sa-rise" style="animation-delay:-${i * 1.7}s;animation-duration:7s"><circle cx="${40 + i * 100}" cy="296" r="3" fill="none" stroke="#E6FBF8" stroke-width="1.4"/></g>`).join("")}
      ${[[10, 302], [390, 304]].map(([x, y], i) => `<g class="sa-sway" style="animation-delay:-${i}s;animation-duration:3.4s"><path d="M${x} ${y} q-8 -20 2 -40 q8 -16 -2 -34" stroke="#2E8A5E" stroke-width="6" stroke-linecap="round" fill="none"/></g>`).join("")}`)
    + `</div></div>`;

  // 14：大きな目　波のあいだに　見ひらいて
  const ookime = `<div class="sa" style="background:#0B1A33"><div class="sa-cam">`
    + layer(1, `<defs><linearGradient id="sa-ok-s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#07122A"/><stop offset="1" stop-color="#1E4460"/></linearGradient></defs>
      <rect x="-80" y="-40" width="560" height="260" fill="url(#sa-ok-s)"/>
      ${[[30, 30], [80, 70], [140, 20], [330, 24], [370, 80], [260, 14], [60, 120], [350, 130]].map(([x, y], i) => `<circle class="sa-tw" style="animation-delay:-${i * .7}s" cx="${x}" cy="${y}" r="1.1" fill="#FFF4D6"/>`).join("")}
      <circle cx="322" cy="56" r="15" fill="#F2E6C8"/><circle cx="317" cy="52" r="2.6" fill="#E2D2AE"/><circle cx="327" cy="61" r="1.8" fill="#E2D2AE"/>
      <g class="sa-cloud" style="animation-duration:70s"><path d="M250 64 q10 -12 26 -6 q10 -10 26 0 q16 -2 16 10 H250Z" fill="#183454" opacity=".85"/></g>`)
    + layer(2, `<path d="M-80 176 H480 V340 H-80Z" fill="#12304A"/>
      <g class="sa-wave" style="animation-duration:5s"><path d="M-80 182 q20 -5 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0" stroke="#2A5674" stroke-width="2" fill="none" opacity=".7"/></g>`)
    + layer(3, `<g class="sa-bob" style="animation-duration:3.2s">
        <path d="M86 200 Q80 74 200 62 Q320 74 314 200Z" fill="#0A1322" stroke="#050A14" stroke-width="2"/>
        <path d="M120 96 Q200 60 280 96" stroke="#1C2C44" stroke-width="6" fill="none" opacity=".8" stroke-linecap="round"/>
        ${[150, 250].map((x, i) => `<g class="sa-eg"><ellipse cx="${x}" cy="126" rx="34" ry="22" fill="#9FD3C7" opacity=".3"/></g>
        <g class="sa-ey"><ellipse cx="${x}" cy="126" rx="24" ry="16" fill="#CFEFE6"/><circle cx="${x + (i ? -4 : 4)}" cy="128" r="6.5" fill="#0A1322"/><circle cx="${x + (i ? -6 : 2)}" cy="125" r="1.8" fill="#fff"/></g>`).join("")}
      </g>
      <g class="sa-eg">${[150, 250].map((x) => `<path d="M${x - 10} 196 h20 M${x - 6} 204 h12 M${x - 8} 212 h16 M${x - 4} 220 h8" stroke="#9FD3C7" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>`).join("")}</g>
      <g class="sa-wave" style="animation-duration:3.6s"><path d="M60 198 q14 -7 28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 V214 H60Z" fill="#12304A"/><path d="M60 198 q14 -7 28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0" stroke="#3E7394" stroke-width="2" fill="none"/></g>`)
    + layer(35, `<g class="sa-rock"><g transform="translate(300 248) scale(1.25)" stroke-linejoin="round">
        <path d="M-14 -20 L-74 -94" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/><path d="M-14 -20 L-74 -94" stroke="#C9A06A" stroke-width="1.2" stroke-linecap="round"/>
        <path d="M-74 -94 Q-84 -40 -88 4" stroke="#E8EEF2" stroke-width=".7" fill="none" opacity=".7"/>
        <path d="M-10 -10 Q-11 -30 0 -33 Q11 -30 10 -10Z" fill="#F5B82E" stroke="${INK}" stroke-width="1.5"/>
        <path d="M-8 -29 Q-15 -26 -15 -20" stroke="${INK}" stroke-width="5.6" stroke-linecap="round" fill="none"/><path d="M-8 -29 Q-15 -26 -15 -20" stroke="#F5B82E" stroke-width="3.2" stroke-linecap="round" fill="none"/>
        <circle cx="-15" cy="-20" r="2.4" fill="#EBC8A6" stroke="${INK}" stroke-width="1"/>
        <clipPath id="sa-ok-head"><circle cx="0" cy="-40" r="7"/></clipPath>
        <circle cx="0" cy="-40" r="7" fill="#EBC8A6"/>
        <path d="M-9 -50 H9 V-35 Q4.5 -36 0 -35 Q-4.5 -36 -9 -35Z" fill="#4A3428" clip-path="url(#sa-ok-head)"/>
        <circle cx="0" cy="-40" r="7" fill="none" stroke="${INK}" stroke-width="1"/>
        <path class="sa-scarf" style="transform-origin:0% 20%" d="M3 -33 Q12 -33 20 -37 Q17 -32 21 -29 Q12 -30 4 -31Z" fill="#FF7A59" stroke="${INK}" stroke-width="1"/>
        <path d="M-5.4 -33 Q0 -31 5.4 -33" stroke="${INK}" stroke-width="4.6" stroke-linecap="round" fill="none"/><path d="M-5.4 -33 Q0 -31 5.4 -33" stroke="#FF7A59" stroke-width="2.8" stroke-linecap="round" fill="none"/>
        <path d="M-44 -14 H44 L34 6 Q0 12 -34 6Z" fill="#8C6A4A" stroke="${INK}" stroke-width="2"/>
        <path d="M-40 -8 H40" stroke="#6E5038" stroke-width="2"/><path d="M-46 -14 H46" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
      </g></g>`)
    + layer(4, `<g class="sa-wave" style="animation-duration:3s"><path d="M-80 262 q18 -9 36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 V340 H-80Z" fill="#0E2A42"/><path d="M-80 262 q18 -9 36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0" stroke="#3E7394" stroke-width="2.4" fill="none"/></g>`)
    + `</div></div>`;
  // 15：亀が言う　「あの人ならば　ついてきて」
  const kame = `<div class="sa" style="background:#0B2440"><div class="sa-cam">`
    + layer(1, `<defs><linearGradient id="sa-km-s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1A1E4A"/><stop offset="1" stop-color="#6A5A8E"/></linearGradient>
        <linearGradient id="sa-km-w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2C6E8C"/><stop offset="1" stop-color="#0A1E38"/></linearGradient>
        <radialGradient id="sa-km-g"><stop offset="0" stop-color="#FFD98A" stop-opacity=".75"/><stop offset="1" stop-color="#FFD98A" stop-opacity="0"/></radialGradient></defs>
      <rect x="-80" y="-40" width="560" height="172" fill="url(#sa-km-s)"/>
      ${[[40, 24], [110, 50], [190, 16], [270, 40], [350, 20], [380, 70]].map(([x, y], i) => `<circle class="sa-tw" style="animation-delay:-${i * .8}s" cx="${x}" cy="${y}" r="1.1" fill="#FFF4D6"/>`).join("")}
      <path d="M50 60 a16 16 0 1 0 14 -22 a12 12 0 1 1 -14 22Z" fill="#F2E6C8"/>
      <rect x="-80" y="131" width="560" height="220" fill="url(#sa-km-w)"/>`)
    + layer(2, `<g class="sa-gw"><circle cx="318" cy="262" r="70" fill="url(#sa-km-g)"/></g>
      <g transform="translate(318 262)" stroke-linejoin="round" opacity=".9">
        <path d="M-26 0 V-12 H26 V0Z" fill="#B8323A" stroke="${INK}" stroke-width="1.4"/>
        <path d="M-34 -12 Q0 -24 34 -12 L28 -16 Q0 -28 -28 -16Z" fill="#E8B04A" stroke="${INK}" stroke-width="1.4"/>
        <path d="M-12 -16 V-26 H12 V-16Z" fill="#B8323A" stroke="${INK}" stroke-width="1.2"/><path d="M-20 -26 Q0 -36 20 -26 Z" fill="#E8B04A" stroke="${INK}" stroke-width="1.2"/>
        ${[-18, -6, 6, 18].map((x) => `<rect x="${x - 2}" y="-10" width="4" height="10" fill="#FFE7A8"/>`).join("")}
      </g>
      ${[[262, 152], [272, 168], [284, 182], [292, 198], [300, 212], [306, 226], [312, 240]].map(([x, y], i) => `<circle class="sa-trail" style="animation-delay:-${(6 - i) * .25}s" cx="${x}" cy="${y}" r="${2.6 - i * .2}" fill="#FFE7A8"/>`).join("")}`)
    + layer(3, `<g class="sa-rock" style="animation-duration:4s"><g transform="translate(118 132)" stroke-linejoin="round">
        <path d="M-5 -36 Q8 -34 14 -26" stroke="${INK}" stroke-width="5.6" stroke-linecap="round" fill="none"/><path d="M-5 -36 Q8 -34 14 -26" stroke="#F5B82E" stroke-width="3.2" stroke-linecap="round" fill="none"/>
        <path d="M-10 -10 Q-11 -30 0 -33 Q11 -30 10 -10Z" fill="#F5B82E" stroke="${INK}" stroke-width="1.5"/>
        <path d="M6 -30 Q16 -26 20 -18" stroke="${INK}" stroke-width="5.6" stroke-linecap="round" fill="none"/><path d="M6 -30 Q16 -26 20 -18" stroke="#F5B82E" stroke-width="3.2" stroke-linecap="round" fill="none"/>
        <circle cx="20" cy="-17" r="2.4" fill="#EBC8A6" stroke="${INK}" stroke-width="1"/>
        <clipPath id="sa-km-head"><circle cx="2" cy="-40" r="7"/></clipPath>
        <circle cx="2" cy="-40" r="7" fill="#EBC8A6"/>
        <path d="M-8 -50 H12 V-35 Q6 -36 2 -34 Q-1 -37 -3 -43 Q-6 -36 -8 -35Z" fill="#4A3428" clip-path="url(#sa-km-head)"/>
        <circle cx="2" cy="-40" r="7" fill="none" stroke="${INK}" stroke-width="1"/>
        <path class="sa-scarf" d="M-3 -33 Q-12 -33 -20 -37 Q-17 -32 -21 -29 Q-12 -30 -4 -31Z" fill="#FF7A59" stroke="${INK}" stroke-width="1"/>
        <path d="M-4 -33 Q2 -31 7 -33" stroke="${INK}" stroke-width="4.6" stroke-linecap="round" fill="none"/><path d="M-4 -33 Q2 -31 7 -33" stroke="#FF7A59" stroke-width="2.8" stroke-linecap="round" fill="none"/>
        <path d="M-44 -14 H44 L34 6 Q0 12 -34 6Z" fill="#8C6A4A" stroke="${INK}" stroke-width="2"/>
        <path d="M-40 -8 H40" stroke="#6E5038" stroke-width="2"/><path d="M-46 -14 H46" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
      </g></g>`)
    + layer(35, `<g class="sa-bob" style="animation-duration:2.2s"><g transform="translate(246 136)" stroke-linejoin="round">
        <g class="sa-tf" style="transform-origin:14px 4px;animation-delay:-.6s"><path d="M10 8 Q30 26 44 22 Q46 16 40 14 Q26 12 16 2Z" fill="#6CC79A" stroke="${INK}" stroke-width="1.6"/></g>
        <path d="M30 2 L44 -2 L40 6Z" fill="#6CC79A" stroke="${INK}" stroke-width="1.4"/>
        <ellipse cx="4" cy="0" rx="34" ry="19" fill="#3FB07E" stroke="${INK}" stroke-width="2"/>
        <path d="M-28 4 Q4 14 36 4" stroke="#E9D7A0" stroke-width="4" fill="none" stroke-linecap="round"/>
        ${[[-12, -6], [4, -10], [20, -6], [-4, 4], [12, 4]].map(([x, y]) => `<path d="M${x - 6} ${y} l6 -4.5 l6 4.5 l-2 6.5 h-8z" fill="#2E9A6A" stroke="#7ED6A7" stroke-width="1.2"/>`).join("")}
        <g class="sa-tf" style="transform-origin:-22px 4px;animation-duration:1.8s"><path d="M-18 2 Q-34 4 -50 14 Q-50 20 -44 20 Q-30 16 -20 10Z" fill="#6CC79A" stroke="${INK}" stroke-width="1.6"/></g>
        <g class="sa-beck" style="transform-origin:-26px -4px"><path d="M-28 -6 Q-36 -14 -40 -20" stroke="${INK}" stroke-width="10" stroke-linecap="round" fill="none"/><path d="M-28 -6 Q-36 -14 -40 -20" stroke="#9BE3BE" stroke-width="7" stroke-linecap="round" fill="none"/>
        <ellipse cx="-46" cy="-26" rx="13" ry="11" fill="#9BE3BE" stroke="${INK}" stroke-width="1.8"/>
        <circle cx="-51" cy="-29" r="4.2" fill="#fff" stroke="${INK}" stroke-width="1"/><circle cx="-52.5" cy="-29" r="2.4" fill="${INK}"/><circle cx="-53.2" cy="-30" r=".8" fill="#fff"/>
        <path d="M-57 -21 Q-52 -18 -47 -21" stroke="${INK}" stroke-width="1.4" fill="none" stroke-linecap="round"/><circle cx="-43" cy="-22" r="2.6" fill="#FF8FA8" opacity=".55"/></g>
      </g></g>`)
    + layer(4, `<rect x="-80" y="134" width="560" height="220" fill="#2C6E8C" opacity=".38"/>
      <g class="sa-wave" style="animation-duration:3.2s"><path d="M-80 133 q14 -5 28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0" stroke="#BFE3F0" stroke-width="2" fill="none" opacity=".8"/></g>
      ${[0, 1].map((i) => `<g class="sa-rise" style="animation-delay:-${i * 2}s;animation-duration:4s"><circle cx="${230 + i * 30}" cy="220" r="2" fill="none" stroke="#BFE3F0" stroke-width="1"/></g>`).join("")}`)
    + `</div></div>`;
  // 祖父の顔（めがね・白いひげ・笑顔）：頭の中心 (229, 120)
  const gpFace = `<path d="M221 121 Q222 131 229 132 Q236 131 237 121 Q233 125 229 124 Q225 125 221 121Z" fill="#F4F4F0" stroke="${INK}" stroke-width="1"/>
          <circle cx="229" cy="120" r="10" fill="#EBC8A6" stroke="${INK}" stroke-width="1"/>
          <path d="M219.4 117 Q218 112 222 110 Q220 115 222 119Z M238.6 117 Q240 112 236 110 Q238 115 236 119Z" fill="#F4F4F0" stroke="${INK}" stroke-width=".8"/>
          <path d="M222 124 Q229 131 236 124 Q233 129 229 129 Q225 129 222 124Z" fill="#F4F4F0" stroke="${INK}" stroke-width=".8"/>
          <circle cx="225" cy="119" r="3" fill="none" stroke="${INK}" stroke-width="1"/><circle cx="233" cy="119" r="3" fill="none" stroke="${INK}" stroke-width="1"/><path d="M228 119 h2" stroke="${INK}" stroke-width="1"/>
          <path d="M223.6 119.4 Q225 118 226.4 119.4 M231.6 119.4 Q233 118 234.4 119.4" stroke="${INK}" stroke-width="1" fill="none" stroke-linecap="round"/>
          <path d="M222.5 115 Q225 114 227 115 M231 115 Q233 114 235.5 115" stroke="#C8C8C0" stroke-width="1.4" fill="none" stroke-linecap="round"/>
          <path d="M226.5 127 Q229 128.6 231.5 127" stroke="${INK}" stroke-width="1" fill="none" stroke-linecap="round"/>
          <circle cx="222" cy="123" r="1.6" fill="#FF8FA8" opacity=".5"/><circle cx="236" cy="123" r="1.6" fill="#FF8FA8" opacity=".5"/>`;

  // 16：海坊主　そのうしろには　祖父の顔
  const saikai = `<div class="sa" style="background:#3A2E5E"><div class="sa-cam">`
    + layer(1, `<defs><linearGradient id="sa-sk-s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2A2A5E"/><stop offset=".6" stop-color="#9A6A9A"/><stop offset="1" stop-color="#FFB98A"/></linearGradient>
        <linearGradient id="sa-sk-w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6A6E9E"/><stop offset="1" stop-color="#1E2E52"/></linearGradient>
        <radialGradient id="sa-sk-g"><stop offset="0" stop-color="#FFE2A8" stop-opacity=".9"/><stop offset="1" stop-color="#FFE2A8" stop-opacity="0"/></radialGradient>
        <linearGradient id="sa-sk-band" gradientUnits="userSpaceOnUse" x1="196" y1="0" x2="250" y2="0"><stop offset="0" stop-color="#62689A"/><stop offset="1" stop-color="#62689A" stop-opacity="0"/></linearGradient>
        <linearGradient id="sa-sk-band2" gradientUnits="userSpaceOnUse" x1="196" y1="0" x2="250" y2="0"><stop offset="0" stop-color="#B8A0C8"/><stop offset="1" stop-color="#B8A0C8" stop-opacity="0"/></linearGradient>
        <filter id="sa-sk-blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.4"/></filter></defs>
      <rect x="-80" y="-40" width="560" height="212" fill="url(#sa-sk-s)"/>
      ${[[40, 20], [120, 40], [200, 14], [340, 30], [380, 60]].map(([x, y], i) => `<circle class="sa-tw" style="animation-delay:-${i * .8}s" cx="${x}" cy="${y}" r="1.1" fill="#FFF4D6"/>`).join("")}
      <rect x="-80" y="171" width="560" height="180" fill="url(#sa-sk-w)"/>`)
    + layer(2, `<g class="sa-gw"><circle cx="150" cy="120" r="120" fill="url(#sa-sk-g)"/></g>
      <g class="sa-wave" style="animation-duration:5s"><path d="M-80 176 q20 -5 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0" stroke="#B8A0C8" stroke-width="2" fill="none" opacity=".7"/></g>
      ${[[262, 190], [300, 198], [330, 188]].map(([x, y]) => `<path d="M${x - 12} ${y} h24" stroke="#FFE2A8" stroke-width="2.4" stroke-linecap="round" opacity=".6"/>`).join("")}`)
    + layer(3, `<g class="sa-bob" style="animation-duration:3.4s">
        <path d="M12 194 Q8 112 104 104 Q200 112 196 194Z" fill="#0A1322" stroke="#050A14" stroke-width="2"/>
        <path d="M40 128 Q104 100 168 128" stroke="#1C2C44" stroke-width="6" fill="none" opacity=".8" stroke-linecap="round"/>
        <path d="M52 150 Q70 138 88 150 M120 150 Q138 138 156 150" stroke="#CFEFE6" stroke-width="4" fill="none" stroke-linecap="round"/>
        <path d="M84 170 Q104 178 124 170" stroke="#1C2C44" stroke-width="3" fill="none" stroke-linecap="round"/>
        <g transform="translate(-125 -72)" stroke-linejoin="round">
          <rect x="222" y="150" width="6" height="26" rx="3" fill="#3B4A5C" ${ink}/><rect x="230" y="150" width="6" height="26" rx="3" fill="#3B4A5C" ${ink}/>
          <path d="M220 138 Q212 146 214 154" stroke="${INK}" stroke-width="8" stroke-linecap="round" fill="none"/><path d="M220 138 Q212 146 214 154" stroke="#6C8FA8" stroke-width="4.8" stroke-linecap="round" fill="none"/>
          <path d="M218 156 Q217 132 229 130 Q241 132 240 156Z" fill="#6C8FA8" ${ink}/>
          <path d="M225 131 L229 140 L233 131Z" fill="#fff" stroke="${INK}" stroke-width="1.3"/>
          <g class="sa-arm"><path d="M238 138 Q248 130 250 116" stroke="${INK}" stroke-width="8" stroke-linecap="round" fill="none"/><path d="M238 138 Q248 130 250 116" stroke="#6C8FA8" stroke-width="4.8" stroke-linecap="round" fill="none"/><circle cx="250" cy="113" r="3.4" fill="#EBC8A6" stroke="${INK}" stroke-width="1.4"/></g>
          ${gpFace}
        </g>
      </g>
      <g class="sa-wave" style="animation-duration:3.6s"><path d="M-20 184 q14 -6 28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 V198 H-20Z" fill="url(#sa-sk-band)"/><path d="M-20 184 q14 -6 28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0" stroke="url(#sa-sk-band2)" stroke-width="2" fill="none"/></g>
      <g class="sa-bob" style="animation-duration:2.4s"><g transform="translate(314 194) scale(1.3)" stroke-linejoin="round">
        <path d="M-8 6 Q-6 -6 -2 -10" stroke="${INK}" stroke-width="10" stroke-linecap="round" fill="none"/><path d="M-8 6 Q-6 -6 -2 -10" stroke="#9BE3BE" stroke-width="7" stroke-linecap="round" fill="none"/>
        <ellipse cx="-6" cy="-16" rx="13" ry="11" fill="#9BE3BE" stroke="${INK}" stroke-width="1.8"/>
        <circle cx="-11" cy="-19" r="4.2" fill="#fff" stroke="${INK}" stroke-width="1"/><circle cx="-12.5" cy="-19" r="2.4" fill="${INK}"/><circle cx="-13.2" cy="-20" r=".8" fill="#fff"/>
        <path d="M-17 -11 Q-12 -8 -7 -11" stroke="${INK}" stroke-width="1.4" fill="none" stroke-linecap="round"/><circle cx="-3" cy="-12" r="2.6" fill="#FF8FA8" opacity=".55"/>
        <ellipse cx="-6" cy="7" rx="13" ry="3.4" fill="#5F6598"/><path d="M-26 6 q8 -5 16 0 t16 0" stroke="#D8C8E8" stroke-width="2" fill="none" stroke-linecap="round"/>
        
      </g></g>`)
    + layer(35, `<g class="sa-rock" style="animation-duration:4s"><g transform="translate(96 262) scale(1.3)" stroke-linejoin="round">
        <path d="M-10 -10 Q-11 -30 0 -33 Q11 -30 10 -10Z" fill="#F5B82E" stroke="${INK}" stroke-width="1.5"/>
        <path d="M-8 -29 Q-12 -22 -12 -16" stroke="${INK}" stroke-width="5.6" stroke-linecap="round" fill="none"/><path d="M-8 -29 Q-12 -22 -12 -16" stroke="#F5B82E" stroke-width="3.2" stroke-linecap="round" fill="none"/>
        <g class="sa-arm"><path d="M7 -29 Q14 -38 14 -50" stroke="${INK}" stroke-width="5.6" stroke-linecap="round" fill="none"/><path d="M7 -29 Q14 -38 14 -50" stroke="#F5B82E" stroke-width="3.2" stroke-linecap="round" fill="none"/><circle cx="14" cy="-52" r="2.6" fill="#EBC8A6" stroke="${INK}" stroke-width="1"/></g>
        <clipPath id="sa-sk-head"><circle cx="0" cy="-40" r="7"/></clipPath>
        <circle cx="0" cy="-40" r="7" fill="#EBC8A6"/>
        <path d="M-9 -50 H9 V-35 Q4.5 -36 0 -35 Q-4.5 -36 -9 -35Z" fill="#4A3428" clip-path="url(#sa-sk-head)"/>
        <circle cx="0" cy="-40" r="7" fill="none" stroke="${INK}" stroke-width="1"/>
        <path class="sa-scarf" d="M-3 -33 Q-12 -33 -20 -37 Q-17 -32 -21 -29 Q-12 -30 -4 -31Z" fill="#FF7A59" stroke="${INK}" stroke-width="1"/>
        <path d="M-5.4 -33 Q0 -31 5.4 -33" stroke="${INK}" stroke-width="4.6" stroke-linecap="round" fill="none"/><path d="M-5.4 -33 Q0 -31 5.4 -33" stroke="#FF7A59" stroke-width="2.8" stroke-linecap="round" fill="none"/>
        <path d="M-44 -14 H44 L34 6 Q0 12 -34 6Z" fill="#8C6A4A" stroke="${INK}" stroke-width="2"/>
        <path d="M-40 -8 H40" stroke="#6E5038" stroke-width="2"/><path d="M-46 -14 H46" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
      </g></g>`)
    + layer(4, `<g class="sa-wave" style="animation-duration:3s"><path d="M-80 272 q18 -9 36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 V340 H-80Z" fill="#26365E"/><path d="M-80 272 q18 -9 36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0" stroke="#8C9CC8" stroke-width="2.4" fill="none"/></g>`)
    + `</div></div>`;
  // 17：一年が　祖父には三日　竜の宮
  const mikka = `<div class="sa" style="background:#1E6E8E"><div class="sa-cam">`
    + layer(1, `<defs><linearGradient id="sa-mk-w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6FCFD8"/><stop offset="1" stop-color="#2A6E9E"/></linearGradient></defs>
      <rect x="-80" y="-40" width="560" height="380" fill="url(#sa-mk-w)"/>
      ${[[40, 40], [250, 50]].map(([x, w], i) => `<path class="sa-ray" style="animation-delay:-${i * 1.7}s" d="M${x} -10 L${x + w} -10 L${x + w * 2.2} 300 L${x + w * .6} 300Z" fill="#fff"/>`).join("")}`)
    + layer(2, `<g stroke-linejoin="round">
        <path d="M-80 -40 H480 V232 H-80Z" fill="#9A3A30"/>
        ${[-60, -30, 410, 440].map((x) => `<path d="M${x} 52 V230" stroke="#7A2A22" stroke-width="3"/>`).join("")}
        <path d="M20 60 H380 V230 H20Z" fill="#F4E2B0" ${ink}/>
        ${[0, 1, 2, 3].map((i) => `<path d="M${20 + i * 90} 60 H${110 + i * 90} V230 H${20 + i * 90}Z" fill="${i % 2 ? "#F0D898" : "#F6E6BA"}" stroke="${INK}" stroke-width="1.2"/>`).join("")}
        ${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${30 + i * 60} 190 q10 -10 20 0 t20 0 t20 0" stroke="#5AA6C8" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/>`).join("")}
        <clipPath id="sa-mk-win"><circle cx="300" cy="118" r="40"/></clipPath>
        <circle cx="300" cy="118" r="40" fill="#3B86C2"/>
        <g clip-path="url(#sa-mk-win)">${[[0, 104, "#FFB36B"], [-3, 130, "#FF8FA8"], [-6, 116, "#9BE3BE"]].map(([d, y, c]) => `<g class="sa-winf" style="animation-delay:${d}s;animation-duration:9s"><path d="M262 ${y} q-8 -6 -16 0 l-6 -4 v8 l6 -4 q8 6 16 0z" fill="${c}" stroke="${INK}" stroke-width="1"/></g>`).join("")}
          <path d="M260 160 q10 -20 4 -40 M330 160 q-8 -16 0 -30" stroke="#2E8A5E" stroke-width="4" fill="none" stroke-linecap="round"/></g>
        <circle cx="300" cy="118" r="40" fill="none" stroke="#8C6A4A" stroke-width="7"/><circle cx="300" cy="118" r="40" fill="none" ${ink}/><circle cx="300" cy="118" r="43.5" fill="none" stroke="${INK}" stroke-width="1.2"/>
        <path d="M8 40 V236 H22 V40Z M378 40 V236 H392 V40Z" fill="#E2413A" ${ink}/>
        <path d="M-10 30 H410 V44 H-10Z" fill="#2E2A2E" ${ink}/><path d="M-10 44 H410 V52 H-10Z" fill="#E2413A" ${ink}/>
        <path d="M-80 230 H480 V340 H-80Z" fill="#C9B878"/>
        ${[0, 1, 2, 3, 4, 5, 6].map((i) => `<path d="M${-40 + i * 80} 230 L${-90 + i * 90} 300" stroke="#A8985A" stroke-width="1.5"/>`).join("")}
        <path d="M-80 230 H480" stroke="${INK}" stroke-width="2"/>
      </g>`)
    + layer(3, `      <g transform="translate(206 226) scale(1.5) translate(-229 -160)" stroke-linejoin="round">
        <ellipse cx="229" cy="160" rx="26" ry="7" fill="#B8323A" ${ink}/>
        <path d="M208 160 Q206 150 214 148 H244 Q252 150 250 160 Q229 166 208 160Z" fill="#3B4A5C" ${ink}/>
        <path d="M220 138 Q210 146 216 154" stroke="${INK}" stroke-width="8" stroke-linecap="round" fill="none"/><path d="M220 138 Q210 146 216 154" stroke="#6C8FA8" stroke-width="4.8" stroke-linecap="round" fill="none"/>
        <path d="M218 154 Q217 132 229 130 Q241 132 240 154Z" fill="#6C8FA8" ${ink}/>
        <path d="M225 131 L229 140 L233 131Z" fill="#fff" stroke="${INK}" stroke-width="1.3"/>
        <g class="sa-arm" style="animation-duration:2.6s"><path d="M238 138 Q250 136 252 126" stroke="${INK}" stroke-width="8" stroke-linecap="round" fill="none"/><path d="M238 138 Q250 136 252 126" stroke="#6C8FA8" stroke-width="4.8" stroke-linecap="round" fill="none"/>
          <path d="M248 116 h9 l-1.5 7 h-6z" fill="#fff" stroke="${INK}" stroke-width="1.2"/><circle cx="252" cy="124" r="3.4" fill="#EBC8A6" stroke="${INK}" stroke-width="1.4"/></g>
        ${gpFace}
      </g>
      <g stroke-linejoin="round">
        <path d="M132 222 H284 L276 234 H140Z" fill="#B8323A" ${ink}/><path d="M146 234 V256 M270 234 V256" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
        <ellipse cx="170" cy="218" rx="22" ry="6" fill="#fff" ${ink}/><path d="M154 216 q8 -10 18 -3 l8 -5 v10 l-8 -4 q-10 6 -18 2z" fill="#FF7A6A" stroke="${INK}" stroke-width="1.2"/>
        <path d="M236 206 q7 0 7 7 v9 h-14 v-9 q0 -7 7 -7z" fill="#F4E6B8" stroke="${INK}" stroke-width="1.2"/>
        <ellipse cx="262" cy="219" rx="12" ry="4" fill="#E9D7B0" ${ink}/><circle cx="257" cy="215" r="3" fill="#FFB36B" stroke="${INK}" stroke-width="1"/><circle cx="265" cy="215" r="3" fill="#FF8FA8" stroke="${INK}" stroke-width="1"/>
      </g>
      <g class="sa-bob" style="animation-duration:2.8s"><g transform="translate(92 236) scale(-.9 .9)" stroke-linejoin="round">
        <path d="M30 2 L44 -2 L40 6Z" fill="#6CC79A" stroke="${INK}" stroke-width="1.4"/>
        <path d="M10 8 Q24 22 38 20 Q40 14 34 12 Q22 10 16 2Z M-18 8 Q-30 22 -44 20 Q-46 14 -40 12 Q-28 10 -22 2Z" fill="#6CC79A" stroke="${INK}" stroke-width="1.6"/>
        <ellipse cx="4" cy="0" rx="34" ry="19" fill="#3FB07E" stroke="${INK}" stroke-width="2"/>
        <path d="M-28 4 Q4 14 36 4" stroke="#E9D7A0" stroke-width="4" fill="none" stroke-linecap="round"/>
        ${[[-18, -6], [-2, -10], [14, -6]].map(([x, y]) => `<path d="M${x} ${y} l6 -4.5 l6 4.5 l-2 6.5 h-8z" fill="#2E9A6A" stroke="#7ED6A7" stroke-width="1.2"/>`).join("")}
        <path d="M-28 -6 Q-36 -14 -40 -20" stroke="${INK}" stroke-width="10" stroke-linecap="round" fill="none"/><path d="M-28 -6 Q-36 -14 -40 -20" stroke="#9BE3BE" stroke-width="7" stroke-linecap="round" fill="none"/>
        <ellipse cx="-46" cy="-26" rx="13" ry="11" fill="#9BE3BE" stroke="${INK}" stroke-width="1.8"/>
        <path d="M-55 -29 Q-51 -32 -47 -29" stroke="${INK}" stroke-width="1.6" fill="none" stroke-linecap="round"/>
        <path d="M-57 -21 Q-52 -18 -47 -21" stroke="${INK}" stroke-width="1.4" fill="none" stroke-linecap="round"/><circle cx="-43" cy="-22" r="2.6" fill="#FF8FA8" opacity=".55"/>
      </g></g>`)
    + layer(35, `${tai(40, 200, .8, 0)}${tai(370, 120, .8, -.5)}${hirame(330, 70, .75, -.3)}${hirame(150, 60, .7, -.8)}
      ${[[110, 90], [290, 150], [200, 30]].map(([x, y], i) => `<g class="sa-tw" style="animation-delay:-${i * .5}s"><path d="M${x} ${y - 4} V${y + 4} M${x - 4} ${y} H${x + 4}" stroke="#FFF4B0" stroke-width="1.6" stroke-linecap="round"/></g>`).join("")}`)
    + layer(4, `${[[44, 0], [356, 0]].map(([x], i) => `<g transform="translate(${x} 60)"><g class="sa-hang" style="transform-origin:0px -8px"><path d="M0 -8 V2" stroke="${INK}" stroke-width="1"/><ellipse class="sa-flick" cy="12" rx="9" ry="12" fill="#FFB35A" stroke="${INK}" stroke-width="1.4"/><circle cy="12" r="22" fill="#FFD98A" opacity=".2"/></g></g>`).join("")}
      ${[0, 1, 2].map((i) => `<g class="sa-rise" style="animation-delay:-${i * 2}s;animation-duration:7s"><circle cx="${80 + i * 120}" cy="296" r="3" fill="none" stroke="#E6FBF8" stroke-width="1.4"/></g>`).join("")}`)
    + `</div></div>`;
  // 18：ふたたびの　人の波寄す　海の窓（1ページ目の水族館に、祖父と孫）
  const futatabi = `<div class="sa"><div class="sa-cam">`
    + layer(1, `<defs><linearGradient id="sa-ft-sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFB98A"/><stop offset=".55" stop-color="#FFE2B8"/><stop offset="1" stop-color="#FFF3DC"/></linearGradient>
      <radialGradient id="sa-ft-sun"><stop offset="0" stop-color="#FFF6D8"/><stop offset=".4" stop-color="#FFD98A" stop-opacity=".7"/><stop offset="1" stop-color="#FFB98A" stop-opacity="0"/></radialGradient></defs>
      <rect x="-80" y="-40" width="560" height="380" fill="url(#sa-ft-sk)"/>
      <circle cx="34" cy="118" r="62" fill="url(#sa-ft-sun)"/><circle cx="34" cy="118" r="18" fill="#FFF4D6"/>
      <g class="sa-cloud"><ellipse cx="40" cy="50" rx="34" ry="9" fill="#fff" opacity=".7"/><ellipse cx="62" cy="44" rx="20" ry="8" fill="#fff" opacity=".7"/></g>
      <g class="sa-cloud" style="animation-duration:55s;animation-delay:-25s"><ellipse cx="40" cy="80" rx="26" ry="6" fill="#fff" opacity=".55"/></g>`)
    + layer(2, `<rect x="-80" y="170" width="560" height="170" fill="#3FA9B5"/>
      <g class="sa-wave"><path d="M-80 172 Q-40 166 0 172 T80 172 T160 172 T240 172 T320 172 T400 172 T480 172 V184 H-80Z" fill="#5FC3CB"/></g>
      <g class="sa-glint"><rect x="12" y="178" width="40" height="2" rx="1" fill="#FFF4D6"/></g>
      <g class="sa-glint" style="animation-delay:-1s"><rect x="20" y="185" width="28" height="2" rx="1" fill="#FFF4D6"/></g>
      <g class="sa-glint" style="animation-delay:-2s"><rect x="8" y="192" width="34" height="2" rx="1" fill="#FFF4D6"/></g>
      <g class="sa-bob"><path d="M362 168 h26 l-4 6 h-18z" fill="${INK}"/><path d="M374 168 v-14 l9 10z" fill="#fff" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/></g>`)
    + layer(3, `<defs><linearGradient id="sa-ft-dome" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BFEFF2"/><stop offset="1" stop-color="#5FC3CB"/></linearGradient>
      <clipPath id="sa-ft-dc"><path d="M120 178 A90 84 0 0 1 300 178Z"/></clipPath></defs>
      <rect x="96" y="176" width="228" height="58" rx="10" fill="#F3EDE2" stroke="${INK}" stroke-width="3"/>
      <path d="M120 178 A90 84 0 0 1 300 178Z" fill="url(#sa-ft-dome)" stroke="${INK}" stroke-width="3"/>
      <g clip-path="url(#sa-ft-dc)">
        <path d="M150 178 A60 70 0 0 1 270 178 M180 178 A30 78 0 0 1 240 178 M210 94 V178 M124 150 H296 M140 122 H280" stroke="${INK}" stroke-width="1.5" fill="none" opacity=".35"/>
        <g class="sa-fish"><path d="M160 150 q10 -7 20 0 q-10 7 -20 0z M180 150 l7 -5 v10z" fill="#FF7A59"/></g>
        <g class="sa-fish" style="animation-delay:-3s"><path d="M236 128 q9 -6 18 0 q-9 6 -18 0z M254 128 l6 -4 v8z" fill="#F5B82E"/></g>
        <g class="sa-fish" style="animation-delay:-1.5s;animation-duration:8s"><path d="M200 162 q13 -9 26 0 q-13 9 -26 0z M226 162 l8 -6 v12z" fill="#FF6F9E"/></g>
        <path d="M150 120 q40 -30 90 -24" stroke="#fff" stroke-width="5" fill="none" opacity=".45" stroke-linecap="round"/>
      </g>
      <rect x="207" y="74" width="6" height="22" fill="${INK}"/><circle cx="210" cy="70" r="7" fill="#FF7A59" stroke="${INK}" stroke-width="2.5"/>
      <path class="sa-flag" d="M213 76 h20 l-6 5 6 5 h-20z" fill="#F5B82E" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M60 234 V194 A26 26 0 0 1 112 194 V234Z" fill="#F3EDE2" stroke="${INK}" stroke-width="3"/>
      <path d="M308 234 V194 A26 26 0 0 1 360 194 V234Z" fill="#F3EDE2" stroke="${INK}" stroke-width="3"/>
      ${[[86, 11, 0], [334, 11, -1], [140, 9, -.6], [280, 9, -1.8]].map(([x, r, d]) => `<circle cx="${x}" cy="204" r="${r}" fill="#5FC3CB" stroke="${INK}" stroke-width="2.5"/><circle class="sa-port" cx="${x}" cy="204" r="${r / 2}" fill="#BFEFF2" style="animation-delay:${d}s"/>`).join("")}
      <path d="M190 234 V208 A20 20 0 0 1 230 208 V234Z" fill="${INK}"/>
      <rect x="160" y="182" width="100" height="16" rx="8" fill="#FF7A59" stroke="${INK}" stroke-width="2"/>
      <text x="210" y="194" text-anchor="middle" font-size="10.5" font-weight="800" fill="#fff" letter-spacing="2" font-family="sans-serif">海の水族館</text>
      <rect x="-80" y="232" width="560" height="10" fill="#C9B89A"/>`)
    + layer(35, `<defs><radialGradient id="sa-ft-halo"><stop offset="0" stop-color="#FFF4D6" stop-opacity=".55"/><stop offset="1" stop-color="#FFF4D6" stop-opacity="0"/></radialGradient></defs>
      <rect x="-80" y="240" width="560" height="100" fill="#E9D6B3"/>
      <ellipse cx="236" cy="228" rx="24" ry="28" fill="url(#sa-ft-halo)"/>
      <g transform="translate(236 248) scale(.62) translate(-236 -257)"><g class="sa-gp" stroke-linejoin="round">
        <ellipse cx="236" cy="257" rx="15" ry="3.5" fill="${INK}" opacity=".18"/>
        <rect x="228" y="236" width="6" height="19" rx="3" fill="#3B4A5C" ${ink}/><rect x="238" y="236" width="6" height="19" rx="3" fill="#3B4A5C" ${ink}/>
        <path d="M224 220 Q218 232 222 242" stroke="${INK}" stroke-width="9" stroke-linecap="round" fill="none"/>
        <path d="M224 220 Q218 232 222 242" stroke="#6C8FA8" stroke-width="5.5" stroke-linecap="round" fill="none"/>
        <path d="M222 240 Q221 214 236 212 Q251 214 250 240Z" fill="#6C8FA8" ${ink}/>
        <path d="M231 213 L236 224 L241 213Z" fill="#fff" stroke="${INK}" stroke-width="1.5"/>
        <g class="sa-arm">
          <path d="M248 218 Q258 210 260 198" stroke="${INK}" stroke-width="9" stroke-linecap="round" fill="none"/>
          <path d="M248 218 Q258 210 260 198" stroke="#6C8FA8" stroke-width="5.5" stroke-linecap="round" fill="none"/>
          <circle cx="260" cy="196" r="3.8" fill="#EBC8A6" stroke="${INK}" stroke-width="1.8"/>
        </g>
        <g transform="translate(236 201) scale(1.15) translate(-229 -120)">${gpFace}</g>
      </g></g>
      <g class="sa-bob" style="animation-duration:2.8s"><g transform="translate(272 243) scale(.4)" stroke-linejoin="round">
        <ellipse cx="0" cy="22" rx="40" ry="5" fill="${INK}" opacity=".18"/>
        <path d="M30 2 L44 -2 L40 6Z" fill="#6CC79A" stroke="${INK}" stroke-width="1.4"/>
        <path d="M10 8 Q24 22 38 20 Q40 14 34 12 Q22 10 16 2Z M-18 8 Q-30 22 -44 20 Q-46 14 -40 12 Q-28 10 -22 2Z" fill="#6CC79A" stroke="${INK}" stroke-width="1.6"/>
        <ellipse cx="4" cy="0" rx="34" ry="19" fill="#3FB07E" stroke="${INK}" stroke-width="2"/>
        <path d="M-28 4 Q4 14 36 4" stroke="#E9D7A0" stroke-width="4" fill="none" stroke-linecap="round"/>
        ${[[-18, -6], [-2, -10], [14, -6]].map(([x, y]) => `<path d="M${x} ${y} l6 -4.5 l6 4.5 l-2 6.5 h-8z" fill="#2E9A6A" stroke="#7ED6A7" stroke-width="1.2"/>`).join("")}
        <g class="sa-beck" style="transform-origin:-28px -6px">
          <path d="M-28 -6 Q-36 -14 -40 -20" stroke="${INK}" stroke-width="10" stroke-linecap="round" fill="none"/><path d="M-28 -6 Q-36 -14 -40 -20" stroke="#9BE3BE" stroke-width="7" stroke-linecap="round" fill="none"/>
          <ellipse cx="-46" cy="-26" rx="13" ry="11" fill="#9BE3BE" stroke="${INK}" stroke-width="1.8"/>
          <path d="M-55 -29 Q-51 -32 -47 -29" stroke="${INK}" stroke-width="1.6" fill="none" stroke-linecap="round"/>
          <path d="M-57 -21 Q-52 -18 -47 -21" stroke="${INK}" stroke-width="1.4" fill="none" stroke-linecap="round"/><circle cx="-43" cy="-22" r="2.6" fill="#FF8FA8" opacity=".55"/>
        </g>
      </g></g>
      <g stroke-linejoin="round" transform="translate(214 260) scale(.55)">
        <ellipse cx="0" cy="0" rx="14" ry="2.6" fill="${INK}" opacity=".18"/>
        <path d="M-4 -30 L-7 -1 M4 -30 L7 -1" stroke="${INK}" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M-4 -30 L-7 -1 M4 -30 L7 -1" stroke="#3B4A5C" stroke-width="4" stroke-linecap="round" fill="none"/>
        <path d="M-7 -50 Q-11 -40 -10 -31" stroke="${INK}" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M-7 -50 Q-11 -40 -10 -31" stroke="#F5B82E" stroke-width="4" stroke-linecap="round" fill="none"/><circle cx="-10" cy="-29.5" r="2.6" fill="#EBC8A6" stroke="${INK}" stroke-width="1.2"/>
        <path d="M-9 -27 Q-10 -50 0 -53 Q10 -50 9 -27Z" fill="#F5B82E" ${ink}/>
        <g class="sa-fist"><path d="M7 -50 Q15 -58 14 -72" stroke="${INK}" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M7 -50 Q15 -58 14 -72" stroke="#F5B82E" stroke-width="4" stroke-linecap="round" fill="none"/><circle cx="14" cy="-75" r="3.4" fill="#EBC8A6" stroke="${INK}" stroke-width="1.3"/></g>
        <clipPath id="sa-ft-head"><circle cx="0" cy="-62" r="8"/></clipPath>
        <circle cx="0" cy="-62" r="8" fill="#EBC8A6"/>
        <path d="M-10 -75 H10 V-55.5 Q5 -56.5 0 -55.2 Q-5 -56.5 -10 -55.5Z" fill="#4A3428" clip-path="url(#sa-ft-head)"/>
        <circle cx="0" cy="-62" r="8" fill="none" stroke="${INK}" stroke-width="1.2"/>
        <path class="sa-scarf" d="M-4 -53 Q-14 -53 -22 -57 Q-19 -51 -24 -48 Q-14 -49 -5 -50Z" fill="#FF7A59" stroke="${INK}" stroke-width="1.3"/>
        <path d="M-6 -53 Q0 -50 6 -53" stroke="${INK}" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M-6 -53 Q0 -50 6 -53" stroke="#FF7A59" stroke-width="3.6" stroke-linecap="round" fill="none"/>
      </g>`)
    + layer(4, `${crowd((x) => x > 190 && x < 280)}
      <g class="sa-gull"><path class="sa-wing" d="M0 0 q6 -6 12 0 q6 -6 12 0" stroke="${INK}" stroke-width="2" fill="none"/></g>
      <g class="sa-gull" style="animation-delay:-6s;animation-duration:18s"><path class="sa-wing" d="M0 20 q5 -5 10 0 q5 -5 10 0" stroke="${INK}" stroke-width="2" fill="none"/></g>`)
    + `</div></div>`;
  return { yume, hitonami, funade, nagi, sabi, chikai, nisshi, kage, buoy, boushi, miya, bin, ankou, mon, ookime, kame, saikai, mikka, futatabi };
})();

// 動く絵があれば HTML を返す（CSS は最初の1回だけページに足す）
function storyAnim(id) {
  const html = STORY_ANIM[id];
  if (!html) return "";
  if (typeof document !== "undefined" && !document.getElementById("story-anim-css")) {
    const st = document.createElement("style");
    st.id = "story-anim-css";
    st.textContent = STORY_ANIM_CSS;
    document.head.appendChild(st);
  }
  return html;
}
