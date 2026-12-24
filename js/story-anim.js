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
@media (prefers-reduced-motion: reduce) { .sa * { animation: none !important; } }
`;

const STORY_ANIM = (() => {
  const INK = "#1D3A5F";
  const ink = `stroke="${INK}" stroke-width="2"`;
  const svg = (body) => `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${body}</svg>`;
  const layer = (n, body) => `<div class="sa-L sa-L${n}">${svg(body)}</div>`;

  // 港の人だかり（体・頭・風船に黒い線）
  const crowd = () => {
    const cols = ["#2BA3AA", "#FF7A59", "#F5B82E", "#6C8FA8", "#FF6F9E", "#7ED6A7", "#9A8BE0"];
    const skins = ["#F2D2B0", "#E0B48C", "#C8956B"];
    let h = "";
    for (let i = 0; i < 16; i++) {
      const x = -8 + i * 30 + (i % 3) * 4, y = 268 + (i % 2) * 10;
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

  return { yume, hitonami, funade, nagi, sabi, chikai, kage };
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
