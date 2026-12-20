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

  return { yume };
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
