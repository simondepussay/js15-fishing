// 表示処理：イラスト、結果、図鑑（HUD）、メッセージ

// ---------- イラスト（SVG） ----------

let svgCount = 0;

// 魚の動き（CSS の .fa-*）。o：回転の中心（絵の座標 px）、d：秒、x：遅れ
const FA = (n, ox, oy, d, x = 0) => `class="fa-${n}" style="transform-origin:${+(+ox).toFixed(1)}px ${+(+oy).toFixed(1)}px;animation-duration:${d}s${x ? `;animation-delay:${x}s` : ""}"`;
// 魚ごとに少しずつ速さをずらす（みんな同じリズムにならないように）
const faSpeed = (a) => 0.85 + ((String(a.top).charCodeAt(2) || 0) % 7) * 0.05;

// 黒目に class="pupil" をつける（水族館で目を動かすため）
function fishSVG(fish) {
  return fishSVGraw(fish).replace(/<circle ([^>]*?)r="([\d.]+)" fill="#1d2a30"\/>/g,
    (m, attrs, r) => `<circle class="pupil" style="--m:${(r * 0.7).toFixed(2)}" ${attrs}r="${r}" fill="#1d2a30"/>`);
}

function fishSVGraw(fish) {
  const a = fish.art;
  const uid = "f" + (svgCount++);
  if (a.shape === "custom") return CX(a, uid);
  if (a.shape === "mola") return molaSVG(a, uid);
  if (a.shape === "ribbon") return ribbonSVG(a, uid);
  if (a.shape === "flat") return flatSVG(a, uid);
  if (a.shape === "puffer") return pufferSVG(a, uid);
  if (a.shape === "box") return boxSVG(a, uid);
  if (a.shape === "moorish") return moorishSVG(a, uid);
  if (a.shape === "manta") return mantaSVG(a, uid);
  if (a.shape === "shark") return sharkSVG(a, uid);
  if (a.shape === "moray") return moraySVG(a, uid);
  if (a.shape === "gulper") return gulperSVG(a, uid);
  if (a.shape === "frilled") return frilledSVG(a, uid);

  const S = {
    torpedo:  { x0: a.bill ? 44 : 26, x1: 184, hh: a.slim ? 19 : 25 },
    clown:    { x0: 40, x1: 176, hh: 30 },
    tuna:     { x0: 24, x1: 180, hh: 30 },
    deep:     { x0: 30, x1: 180, hh: 40 },
    rock:     { x0: 26, x1: 182, hh: 30 },
    goby:     { x0: 24, x1: 190, hh: 19 },
    filefish: { x0: 34, x1: 178, hh: 38 },
  }[a.shape];
  const { x0, x1, hh } = S;
  const y = 70;
  const xm = x0 + (x1 - x0) * 0.4;
  const blunt = a.head === "tall" || a.shape === "goby" || a.shape === "rock" || a.shape === "clown" ? 0.95 : a.shape === "deep" ? 0.85 : 0.75;

  const body =
    `M${x0},${y} C${x0 + 4},${y - hh * blunt} ${x0 + 36},${y - hh} ${xm},${y - hh} ` +
    `C${xm + 42},${y - hh} ${x1 - 22},${y - hh * 0.45} ${x1},${y - hh * 0.28} ` +
    `L${x1},${y + hh * 0.28} C${x1 - 22},${y + hh * 0.45} ${xm + 42},${y + hh} ${xm},${y + hh} ` +
    `C${x0 + 36},${y + hh} ${x0 + 4},${y + hh * blunt * 0.9} ${x0},${y} Z`;

  let tail = "";
  if (a.tail === "fork") {
    tail = `M${x1 - 3},${y - hh * 0.22} L${x1 + 36},${y - hh * 1.05 - 6} Q${x1 + 20},${y} ${x1 + 36},${y + hh * 1.05 + 6} L${x1 - 3},${y + hh * 0.22} Z`;
  } else if (a.tail === "lunate") {
    tail = `M${x1 - 3},${y - 5} Q${x1 + 18},${y - hh * 0.5} ${x1 + 40},${y - hh * 1.35} Q${x1 + 20},${y} ${x1 + 40},${y + hh * 1.35} Q${x1 + 18},${y + hh * 0.5} ${x1 - 3},${y + 5} Z`;
  } else {
    tail = `M${x1 - 3},${y - hh * 0.3} C${x1 + 34},${y - hh * 1.1} ${x1 + 34},${y + hh * 1.1} ${x1 - 3},${y + hh * 0.3} Z`;
  }

  // 背びれ・しりびれ
  let fins = "";
  const d1 = x0 + (x1 - x0) * 0.3;
  const d2 = x0 + (x1 - x0) * 0.78;
  if (a.shape === "rock") {
    let p = `M${d1 - 10},${y - hh + 3}`;
    for (let i = 0; i < 7; i++) {
      const x = d1 - 6 + i * 13;
      p += ` L${x},${y - hh - 16 + (i % 2) * 3} L${x + 6},${y - hh + 1}`;
    }
    fins += `<path d="${p} L${d2},${y - hh * 0.6} Z" fill="${a.fin}"/>`;
  } else if (a.shape === "goby") {
    fins += `<path d="M${d1},${y - hh + 2} Q${d1 + 12},${y - hh - 18} ${d1 + 28},${y - hh + 1} Z" fill="${a.fin}"/>`;
    fins += `<path d="M${d1 + 40},${y - hh + 1} Q${d1 + 70},${y - hh - 14} ${d2 + 6},${y - hh * 0.4} Z" fill="${a.fin}"/>`;
  } else if (a.shape === "filefish") {
    fins += `<path d="M${x0 + 44},${y - hh + 2} L${x0 + 52},${y - hh - 22} L${x0 + 58},${y - hh + 4} Z" fill="${a.fin}"/>`;
    fins += `<path d="M${d1 + 34},${y - hh * 0.85} Q${d1 + 70},${y - hh - 8} ${d2 + 8},${y - hh * 0.35} Z" fill="${a.fin}"/>`;
  } else if (a.shape === "tuna") {
    fins += `<path d="M${d1},${y - hh + 2} L${d1 + 14},${y - hh - 16} L${d1 + 34},${y - hh + 1} Z" fill="${a.fin}"/>`;
    for (let i = 0; i < 5; i++) {
      const x = d2 - 4 + i * 8;
      fins += `<path d="M${x},${y - hh * 0.55 + i * 2} l4,-6 l3,6 Z M${x},${y + hh * 0.55 - i * 2} l4,6 l3,-6 Z" fill="#E6C84A"/>`;
    }
  } else if (a.sail) {
    fins += `<path d="M${x0 + 18},${y - hh + 4} C${x0 + 30},${y - hh - 62} ${d2 - 30},${y - hh - 60} ${d2},${y - hh * 0.6} Z" fill="${a.fin}"/>`;
    for (let i = 0; i < 9; i++) fins += `<circle cx="${x0 + 40 + i * 10}" cy="${y - hh - 20 - (i % 3) * 9}" r="2.2" fill="#0E2246" opacity=".6"/>`;
  } else if (a.longDorsal) {
    fins += `<path d="M${x0 + 16},${y - hh + 3} Q${(x0 + x1) / 2},${y - hh - 16} ${x1 - 4},${y - hh * 0.3} L${x1 - 6},${y - hh * 0.2} Q${(x0 + x1) / 2},${y - hh + 4} ${x0 + 16},${y - hh + 6} Z" fill="${a.fin}"/>`;
    fins += `<path d="M${(x0 + x1) / 2},${y + hh - 2} Q${x1 - 30},${y + hh + 8} ${x1 - 4},${y + hh * 0.3} Z" fill="${a.fin}"/>`;
  } else {
    const tall = a.tallFins ? 34 : a.shape === "deep" ? 20 : 16;
    fins += `<path d="M${d1},${y - hh + 2} Q${d1 + 24},${y - hh - tall} ${d2},${y - hh * 0.55} Z" fill="${a.fin}" ${a.edge ? `stroke="${a.edge}" stroke-width="2.5"` : ""}/>`;
  }
  if (a.tallFins) {
    fins += `<path d="M${d2 - 34},${y - hh * 0.8} Q${d2 - 10},${y - hh - 40} ${d2 + 4},${y - hh * 0.5} Z" fill="${a.fin}"/>`;
    fins += `<path d="M${d2 - 34},${y + hh * 0.8} Q${d2 - 10},${y + hh + 40} ${d2 + 4},${y + hh * 0.5} Z" fill="${a.fin}"/>`;
  } else if (!a.longDorsal) {
    fins += `<path d="M${d2 - 26},${y + hh * 0.85} Q${d2 - 8},${y + hh + 12} ${d2 + 6},${y + hh * 0.5} Z" fill="${a.fin}" ${a.edge ? `stroke="${a.edge}" stroke-width="2.5"` : ""}/>`;
  }
  if (a.bill) fins += `<path d="M${x0 + 2},${y - 2} L${x0 - 34},${y + 1} L${x0 + 4},${y + 4} Z" fill="${a.top}"/>`;

  const k = faSpeed(a);
  const eyeR = Math.max(4.5, hh * 0.17);
  const ex = x0 + (a.shape === "goby" ? 18 : 22);
  const ey = y - hh * (a.shape === "goby" ? 0.45 : 0.28);

  return `
<svg viewBox="0 0 240 140" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs>
    <linearGradient id="${uid}g" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${a.top}"/>
      <stop offset="0.55" stop-color="${mix(a.top, a.belly, 0.55)}"/>
      <stop offset="1" stop-color="${a.belly}"/>
    </linearGradient>
    <clipPath id="${uid}c"><path d="${body}"/></clipPath>
  </defs>
  <g ${FA("swim", 120, 70, (2.6 * k).toFixed(2))}>
  <g ${FA("fin", (d1 + d2) / 2, y, (1.8 * k).toFixed(2))}>${fins}</g>
  <g ${FA("tail", x1, y, (0.9 * k).toFixed(2))}><path d="${tail}" fill="${a.tailColor || a.fin}" ${a.edge ? `stroke="${a.edge}" stroke-width="2.5"` : ""}/></g>
  <path d="${body}" fill="url(#${uid}g)" ${a.edge ? `stroke="${a.edge}" stroke-width="2.5"` : ""}/>
  <g clip-path="url(#${uid}c)">${marks(a, x0, x1, hh, y)}</g>
  <path d="M${x0 + 40},${y - hh * 0.6} Q${x0 + 50},${y} ${x0 + 40},${y + hh * 0.6}" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="2"/>
  <g ${FA("pec", x0 + 48, y + hh * 0.3, (0.75 * k).toFixed(2), 0.2)}><ellipse cx="${x0 + 60}" cy="${y + hh * 0.3}" rx="14" ry="6" fill="${a.fin}" opacity=".85" transform="rotate(18 ${x0 + 60} ${y + hh * 0.3})"/></g>
  <circle cx="${ex}" cy="${ey}" r="${eyeR}" fill="#fff"/>
  <circle cx="${ex + 1}" cy="${ey}" r="${eyeR * 0.55}" fill="#1d2a30"/>
  <path d="M${x0 + 1},${y + 3} q6,3 11,1" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="1.6" stroke-linecap="round"/>
  ${deepExtras(a, x0, hh, y)}
  </g>
</svg>`;
}

// ---------- 竜宮の海の生きもの（art.shape = "custom"） ----------
// 動きは CSS（.cx-*）。回転の中心は絵の座標（px）で style に書く
const CX = (() => {
  const E = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${+(x + r * 0.15).toFixed(2)}" cy="${y}" r="${+(r * 0.55).toFixed(2)}" fill="#1d2a30"/><circle cx="${+(x + r * 0.35).toFixed(2)}" cy="${+(y - r * 0.3).toFixed(2)}" r="${+(r * 0.18).toFixed(2)}" fill="#fff"/>`;
  const G = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  // a：アニメーション名、o：中心、d：秒、x：遅れなど
  const A = (a, ox, oy, d, x = "") => `class="cx-${a}" style="transform-origin:${ox}px ${oy}px;animation-duration:${d}s${x ? ";animation-delay:" + x + "s" : ""}"`;
  const body = (x0, x1, hh, y = 70) => {
    const xm = x0 + (x1 - x0) * 0.4;
    return `M${x0},${y} C${x0 + 4},${y - hh * 0.8} ${x0 + 36},${y - hh} ${xm},${y - hh} C${xm + 42},${y - hh} ${x1 - 22},${y - hh * 0.45} ${x1},${y - hh * 0.28} L${x1},${y + hh * 0.28} C${x1 - 22},${y + hh * 0.45} ${xm + 42},${y + hh} ${xm},${y + hh} C${x0 + 36},${y + hh} ${x0 + 4},${y + hh * 0.7} ${x0},${y} Z`;
  };
  const arm = (x, y, len, bend, w, col) => `<path d="M${x} ${y - w} q${-len * 0.5} ${bend} ${-len} ${bend * 0.4} q${len * 0.5} ${bend * 0.4 + w * 0.6} ${len} ${w * 2 - bend * 0.2}z" fill="${col}"/>`;

  const ART = {
    tatsu: (u) => [G(u + "a", "#FFC94A", "#F08A2E"), `<g class="cx-bob">
      <g ${A("wag", 120, 94, 1.6)}><path d="M118 92 q-4 20 10 26 q14 4 12 -10 q-2 -8 -10 -6" fill="none" stroke="#F08A2E" stroke-width="10" stroke-linecap="round"/></g>
      <path d="M108 40 q-16 8 -12 30 q4 22 22 24 q14 0 12 -18 q-2 -14 -10 -22z" fill="url(#${u}a)"/>
      ${[52, 62, 72, 82].map((y) => `<path d="M104 ${y} q10 3 20 0" stroke="#E0762A" stroke-width="2" fill="none" opacity=".6"/>`).join("")}
      <g ${A("wag", 132, 60, 0.35)}><path d="M132 56 q8 -4 12 2 q-6 6 -12 6z" fill="#FFE08A"/></g>
      <circle cx="118" cy="34" r="18" fill="url(#${u}a)"/><path d="M102 30 h-22 q-4 4 0 8 h22z" fill="#F08A2E"/>
      <path d="M112 17 l4 -10 l4 10z M122 18 l6 -9 l2 10z" fill="#F08A2E"/>
      ${E(111, 32, 5.2)}${E(126, 32, 5.2)}<circle cx="104" cy="41" r="3" fill="#FF8FA8" opacity=".6"/></g>`],

    sakuradai: (u) => [G(u + "a", "#FF8FA8", "#FFE4EA"), `<g class="cx-bob"><g ${A("wag", 182, 70, 0.8)}><path d="M182 62 l34 -26 q-12 34 0 68 l-34 -26z" fill="#FF6F8E"/></g>
      <path d="M70 46 q40 -30 90 -2z" fill="#FF6F8E"/><path d="${body(30, 184, 34)}" fill="url(#${u}a)"/>
      ${[[90, 56], [110, 50], [130, 58], [150, 52], [100, 70], [124, 72]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#5BC7FF"/>`).join("")}
      <g fill="#fff" opacity=".85">${[[120, 86], [146, 82]].map(([x, y]) => `<path d="M${x} ${y} q-4 -6 0 -10 q4 4 0 10z M${x} ${y} q6 -2 8 -8 q-6 0 -8 8z M${x} ${y} q-6 -2 -8 -8 q6 0 8 8z"/>`).join("")}</g>
      ${E(54, 62, 7)}<path d="M31 73 q6 3 11 1" stroke="rgba(0,0,0,.35)" stroke-width="1.6" fill="none"/></g>`],

    otohimekurage: (u) => [G(u + "a", "#FFB8D9", "#FF7AB0"), `<g class="cx-bob">
      <g ${A("sway", 120, 56, 1.8)}>${[96, 110, 130, 144].map((x, i) => `<path d="M${x} 52 q${i % 2 ? 6 : -6} 26 0 48 q${i % 2 ? -6 : 6} 10 0 20" stroke="#FF9FCB" stroke-width="3.5" fill="none" stroke-linecap="round"/>`).join("")}
      <path d="M112 50 q-6 26 4 40 M128 50 q6 26 -4 40" stroke="#FFD3E6" stroke-width="6" fill="none" stroke-linecap="round" opacity=".9"/></g>
      <g ${A("pulse", 120, 40, 1.8)}><path d="M80 70 q0 -48 40 -48 q40 0 40 48 q-10 6 -20 0 q-10 6 -20 0 q-10 6 -20 0 q-10 6 -20 0z" fill="url(#${u}a)" opacity=".72"/>
      <ellipse cx="120" cy="38" rx="16" ry="9" fill="#fff" opacity=".35"/>${E(108, 50, 5)}${E(132, 50, 5)}<path d="M116 58 q4 3 8 0" stroke="#1d2a30" stroke-width="1.8" fill="none"/></g></g>`],

    nishikigoi: (u) => [G(u + "a", "#FFFFFF", "#EEF2F5"), `<g class="cx-bob"><g ${A("wag", 184, 70, 0.9)}><path d="M184 62 q30 -28 36 -18 q-10 26 0 52 q-6 10 -36 -18z" fill="#F6F6F6" stroke="#DCE4EA"/></g>
      <path d="M96 42 q30 -20 60 2z" fill="#FFFFFF" stroke="#DCE4EA"/><path d="${body(30, 184, 30)}" fill="url(#${u}a)" stroke="#DCE4EA"/>
      <path d="M66 44 q24 -8 40 6 q-6 20 -34 14 q-10 -8 -6 -20z" fill="#E8412E"/><path d="M120 46 q20 -4 34 8 q-6 14 -26 8z" fill="#E8412E"/><circle cx="140" cy="80" r="7" fill="#1D2A30"/><circle cx="104" cy="84" r="4" fill="#1D2A30"/>
      <g ${A("wag", 34, 74, 0.7)}><path d="M34 74 q-10 6 -14 14 M37 76 q-6 8 -6 16" stroke="#C9A27A" stroke-width="2" fill="none"/></g>
      ${E(50, 62, 6.5)}</g>`],

    chochinfugu: (u) => [G(u + "a", "#FF6A4A", "#FFC2A8"), `<g ${A("puff", 112, 70, 4)}><path d="M154 70 l26 -16 q-6 16 0 32z" fill="#E8412E"/><circle cx="112" cy="70" r="44" fill="url(#${u}a)"/>
      ${[52, 64, 76, 88].map((y) => `<path class="cx-glow" d="M72 ${y} q40 ${y < 70 ? -6 : 6} 80 0" stroke="#FFE9B8" stroke-width="3" fill="none"/>`).join("")}
      <rect x="96" y="22" width="32" height="8" rx="3" fill="#2B2B2B"/><rect x="96" y="110" width="32" height="8" rx="3" fill="#2B2B2B"/>
      ${E(84, 58, 8)}<path d="M68 74 q6 4 10 0" stroke="rgba(0,0,0,.4)" stroke-width="2.5" fill="none"/></g>`],

    kappa: (u) => [G(u + "a", "#8EE08A", "#43A64E") + G(u + "b", "#9C7848", "#5E4426") + G(u + "c", "#5FC46A", "#2E8A45"), `<g class="cx-walk">
      <ellipse cx="120" cy="124" rx="26" ry="4" fill="#000" opacity=".1"/>
      <g ${A("waddle", 120, 120, 0.55)}>
      <g ${A("foot", 0, 0, 0.55)}><path d="M110 100 v14" stroke="#3E9446" stroke-width="10" stroke-linecap="round"/><ellipse cx="108" cy="119" rx="10" ry="4.5" fill="#3E9446"/></g>
      <g ${A("foot", 0, 0, 0.55, -0.275)}><path d="M130 100 v14" stroke="#3E9446" stroke-width="10" stroke-linecap="round"/><ellipse cx="132" cy="119" rx="10" ry="4.5" fill="#3E9446"/></g>
      <ellipse cx="120" cy="84" rx="30" ry="26" fill="url(#${u}b)"/>
      <path d="M92 76 q-4 10 0 20 M148 76 q4 10 0 20" stroke="#C9A86A" stroke-width="2.5" fill="none"/>
      <g ${A("armL", 96, 76, 0.55)}><path d="M96 76 q-14 6 -16 20" stroke="#43A64E" stroke-width="8" stroke-linecap="round" fill="none"/><circle cx="80" cy="98" r="5.5" fill="#43A64E"/></g>
      <g ${A("armR", 144, 76, 0.55)}><path d="M144 76 q14 6 16 20" stroke="#43A64E" stroke-width="8" stroke-linecap="round" fill="none"/><circle cx="160" cy="98" r="5.5" fill="#43A64E"/></g>
      <ellipse cx="120" cy="86" rx="24" ry="22" fill="url(#${u}a)"/><ellipse cx="120" cy="90" rx="15" ry="15" fill="#E3F5C0"/>
      <path d="M110 84 h20 M108 92 h24 M110 100 h20" stroke="#C7E39A" stroke-width="2"/>
      <circle cx="120" cy="46" r="25" fill="url(#${u}a)"/>
      <path d="M96 42 q-2 -18 12 -24 l4 8 l6 -10 l4 10 l6 -10 l4 10 l6 -8 q12 6 10 24" fill="#2E4A2E"/>
      <g ${A("pad", 120, 24, 0.55)}>
        <path d="M120 24 L138 16 A22 9 0 1 1 132 14 Z" fill="url(#${u}c)" transform="rotate(-8 120 22)"/>
        <path d="M120 22 l-14 -2 M120 22 l-12 5 M120 22 l4 7 M120 22 l14 4" stroke="#8FD98A" stroke-width="1.4" stroke-linecap="round" transform="rotate(-8 120 22)"/>
        <g ${A("flower", 110, 18, 0.9)}><path d="M110 18 q-7 -2 -9 -10 q7 0 9 10z M110 18 q-2 -9 2 -14 q4 6 -2 14z M110 18 q4 -8 10 -9 q-1 8 -10 9z" fill="#FF8FB8"/><circle cx="110" cy="16" r="2.2" fill="#F5D04A"/></g>
      </g>
      ${E(110, 46, 6.5)}${E(130, 46, 6.5)}
      <path d="M110 56 q10 -4 20 0 q-10 10 -20 0z" fill="#F5B82E"/>
      <circle cx="102" cy="56" r="4" fill="#FF8FA8" opacity=".5"/><circle cx="138" cy="56" r="4" fill="#FF8FA8" opacity=".5"/>
      </g></g>`],

    silkhatgani: (u) => [G(u + "a", "#FF6A4A", "#D8343A"), `<g class="cx-walk" style="animation-duration:2.6s">
      ${[0, 1, 2].map((i) => `<g ${A(i % 2 ? "legA" : "legB", 104 - i * 6, 100, 0.45)}><path d="M${104 - i * 6} 100 l-14 10 l-4 12" stroke="#C93A2A" stroke-width="4" stroke-linecap="round" fill="none"/></g><g ${A(i % 2 ? "legB" : "legA", 136 + i * 6, 100, 0.45)}><path d="M${136 + i * 6} 100 l14 10 l4 12" stroke="#C93A2A" stroke-width="4" stroke-linecap="round" fill="none"/></g>`).join("")}
      <g ${A("tip", 120, 72, 3)}><rect x="98" y="72" width="44" height="5" rx="2" fill="#1D2A30"/><rect x="106" y="46" width="28" height="28" rx="3" fill="#1D2A30"/><rect x="106" y="66" width="28" height="5" fill="#C93A2A"/></g>
      <ellipse cx="120" cy="94" rx="34" ry="20" fill="url(#${u}a)"/>
      <g ${A("snap", 92, 86, 2.2)}><path d="M92 86 q-16 -8 -18 -24" stroke="#C93A2A" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M74 62 q-12 -4 -10 -16 q10 2 14 10z M74 62 q-2 -12 8 -16 q4 10 -4 16z" fill="#FF6A4A"/></g>
      <g ${A("snap", 148, 86, 2.2, -1.1)}><path d="M148 86 q16 -8 18 -24" stroke="#C93A2A" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M166 62 q12 -4 10 -16 q-10 2 -14 10z M166 62 q2 -12 -8 -16 q-4 10 4 16z" fill="#FF6A4A"/></g>
      <path d="M106 80 v-8 M134 80 v-8" stroke="#C93A2A" stroke-width="3"/>${E(106, 70, 6)}${E(134, 70, 6)}
      <path d="M114 98 q6 4 12 0" stroke="#7A1E14" stroke-width="2" fill="none"/></g>`],

    onibieso: (u) => [G(u + "a", "#9FD9FF", "#E6F6FF"), `<g class="cx-bob"><g ${A("wag", 184, 70, 0.9)}><path d="M184 64 q28 -20 34 -6 q-10 12 0 24 q-6 14 -34 -6z" fill="#7CC3F0" opacity=".85"/></g>
      <path d="${body(30, 184, 24)}" fill="url(#${u}a)" opacity=".92"/>
      ${[70, 90, 110, 130, 150].map((x) => `<path d="M${x} 52 q4 18 0 36" stroke="#7CC3F0" stroke-width="2" fill="none" opacity=".6"/>`).join("")}
      <g ${A("wag", 60, 48, 1.4)}><path d="M60 48 q-14 -30 -34 -30" stroke="#7CC3F0" stroke-width="2.5" fill="none"/>
      <g class="cx-glow"><circle cx="26" cy="18" r="12" fill="#5BC7FF" opacity=".35"/><path d="M26 26 q-8 -10 0 -20 q8 10 0 20z" fill="#5BC7FF"/></g></g>
      ${E(50, 64, 6)}</g>`],

    ougondai: (u) => [G(u + "a", "#FFD24A", "#FFF1B8") + `<linearGradient id="${u}b" x1="0" x2="1"><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".8"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><animate attributeName="x1" values="-1;1" dur="2.6s" repeatCount="indefinite"/><animate attributeName="x2" values="0;2" dur="2.6s" repeatCount="indefinite"/></linearGradient>`,
      `<g class="cx-bob"><g ${A("wag", 182, 70, 0.8)}><path d="M182 62 l34 -26 q-12 34 0 68 l-34 -26z" fill="#E8A51E"/></g>
      <path d="M70 46 q40 -30 90 -2z" fill="#E8A51E"/><path d="${body(30, 184, 34)}" fill="url(#${u}a)"/><path d="${body(30, 184, 34)}" fill="url(#${u}b)"/>
      ${[0, 1, 2, 3, 4].map((i) => `<path d="M${76 + i * 20} 50 q6 20 0 40" stroke="#E8A51E" stroke-width="1.5" fill="none" opacity=".5"/>`).join("")}
      ${E(54, 62, 7)}</g>`],

    ryuguankou: (u) => [G(u + "a", "#4A5A8A", "#8C9CC8"), `<g class="cx-bob"><g ${A("wag", 164, 74, 0.9)}><path d="M164 74 l30 -18 q-8 18 0 36z" fill="#3B4A78"/></g>
      <ellipse cx="112" cy="76" rx="54" ry="40" fill="url(#${u}a)"/>
      <g ${A("wag", 92, 40, 1.5)}><path d="M92 40 q-14 -24 -40 -22" stroke="#3B4A78" stroke-width="3" fill="none"/>
      <circle class="cx-glow" cx="50" cy="22" r="13" fill="#FF7A59" opacity=".3"/><rect x="42" y="12" width="16" height="18" rx="7" fill="#E8412E"/><rect x="45" y="18" width="10" height="6" rx="3" fill="#FFE9B8"/></g>
      <path d="M62 84 q26 16 58 6" stroke="#26315A" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M76 90 l3 6 l3 -6z M102 92 l3 6 l3 -6z" fill="#fff"/>
      ${E(84, 64, 8)}<circle cx="96" cy="78" r="4" fill="#FF8FA8" opacity=".35"/></g>`],

    daiouika: (u) => [G(u + "a", "#2E3550", "#0E1220"), `<g class="cx-jet"><g ${A("squeeze", 150, 70, 2.4)}>
      <g ${A("trail", 96, 70, 2.4)}>
       <path d="M96 66 q-40 -16 -84 -6" stroke="#161B2B" stroke-width="3" fill="none"/><ellipse cx="14" cy="60" rx="9" ry="4.5" fill="#161B2B"/>
       <path d="M96 74 q-40 18 -82 10" stroke="#161B2B" stroke-width="3" fill="none"/><ellipse cx="16" cy="84" rx="9" ry="4.5" fill="#161B2B"/>
       ${[-14, -8, -3, 2, 7, 12].map((b, i) => arm(98, 70 + b * 0.4, 58 - Math.abs(b) * 1.2, b * 1.6, 4.5, i % 2 ? "#1B2132" : "#232A3F")).join("")}
      </g>
      <path d="M94 62 q4 -6 16 -8 h10 v32 h-10 q-12 -2 -16 -8z" fill="#20263A"/>
      <path d="M118 52 q50 -10 86 18 q-36 28 -86 18z" fill="url(#${u}a)"/>
      <path d="M196 70 q16 -26 30 -18 q-4 18 -30 18z M196 70 q16 26 30 18 q-4 -18 -30 -18z" fill="#1B2132"/>
      <path d="M130 58 q36 -6 64 10" stroke="#4A546E" stroke-width="2" fill="none" opacity=".7"/>
      <circle cx="108" cy="68" r="10" fill="#E8E4C9"/><circle cx="106" cy="68" r="6.5" fill="#1d2a30"/><circle cx="104" cy="65" r="2" fill="#fff"/></g></g>`],

    otohimegame: (u) => [G(u + "a", "#4CC08B", "#23845A") + G(u + "b", "#9BE3BE", "#6CC79A"), `<g class="cx-bob">
      <g ${A("row", 98, 54, 1.1, -0.55)}><path d="M98 54 q-24 -30 -50 -26 q-6 6 0 10 q26 2 44 24z" fill="url(#${u}b)"/></g>
      <g ${A("row", 152, 56, 1.4)}><path d="M152 56 q12 -18 30 -18 q4 4 0 8 q-16 2 -24 16z" fill="url(#${u}b)"/></g>
      <ellipse cx="128" cy="74" rx="44" ry="28" fill="url(#${u}a)"/><path d="M90 74 q38 -46 76 0" fill="#3FB07E"/>
      ${[[110, 62], [128, 56], [146, 62], [118, 78], [138, 78]].map(([x, y]) => `<path d="M${x} ${y} l7 -5 l7 5 l-2 8 h-10z" fill="#2E9A6A" stroke="#7ED6A7" stroke-width="1.5"/>`).join("")}
      <path d="M84 80 q90 10 88 -6" stroke="#E9D7A0" stroke-width="4" fill="none"/>
      <g ${A("row", 98, 92, 1.1)}><path d="M98 92 q-26 26 -52 22 q-4 -6 2 -10 q26 0 42 -18z" fill="url(#${u}b)"/></g>
      <g ${A("row", 156, 92, 1.4, -0.4)}><path d="M156 92 q12 16 30 16 q4 -4 0 -8 q-16 -2 -24 -14z" fill="url(#${u}b)"/></g>
      <ellipse cx="72" cy="70" rx="20" ry="16" fill="url(#${u}b)"/>${E(64, 64, 6)}
      <path d="M54 74 q6 4 12 0" stroke="#1d2a30" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="74" cy="74" r="3.5" fill="#FF8FA8" opacity=".55"/></g>`],

    // おじいちゃん：めがねとひげ、館長のはっぴ、手をふる
    ojiichan: (u) => [G(u + "a", "#3E6E9A", "#2A4E70") + G(u + "b", "#F7DCC0", "#EBC6A2"), `<g class="cx-bob">
      <path d="M104 104 v16 M134 104 v16" stroke="#3A3A44" stroke-width="10" stroke-linecap="round"/>
      <ellipse cx="102" cy="122" rx="9" ry="4" fill="#5A4A3A"/><ellipse cx="136" cy="122" rx="9" ry="4" fill="#5A4A3A"/>
      <path d="M92 62 q28 -10 54 0 l6 46 h-66z" fill="url(#${u}a)"/>
      <path d="M119 60 v48" stroke="#E9EEF2" stroke-width="3"/><path d="M92 66 l27 20 l27 -20" stroke="#E9EEF2" stroke-width="3" fill="none"/>
      <path d="M92 66 q-12 12 -10 30" stroke="url(#${u}a)" stroke-width="11" stroke-linecap="round" fill="none"/><circle cx="82" cy="98" r="6" fill="url(#${u}b)"/>
      <!--oj-down--><g class="oj-down"><path d="M146 66 q12 12 10 30" stroke="url(#${u}a)" stroke-width="11" stroke-linecap="round" fill="none"/><circle cx="156" cy="98" r="6" fill="url(#${u}b)"/></g><!--/oj-down-->
      <!--oj-up--><g class="oj-up"><g ${A("wave", 146, 66, 0.7)}><path d="M146 66 q16 -6 20 -24" stroke="url(#${u}a)" stroke-width="11" stroke-linecap="round" fill="none"/><circle cx="167" cy="38" r="6.5" fill="url(#${u}b)"/>
        <g class="oj-rod"><path d="M164 42 L214 2" stroke="#8B5A33" stroke-width="3.5" stroke-linecap="round"/><path d="M214 2 q8 40 0 92" stroke="#fff" stroke-width="1.2" fill="none" opacity=".8"/><circle cx="214" cy="96" r="3.5" fill="#E8412E"/></g></g></g><!--/oj-up-->
      <g class="oj-bag"><path d="M70 84 q-6 -16 6 -18 h10 q12 2 6 18z" fill="#E9D7A0" stroke="#B89A5A" stroke-width="2"/><text x="72" y="82" font-size="8" font-weight="800" fill="#8B5A33">${_t("えさ")}</text></g>
      <circle cx="119" cy="38" r="24" fill="url(#${u}b)"/>
      <path d="M95 40 q-5 -10 1 -18 q3 8 6 14z M143 40 q5 -10 -1 -18 q-3 8 -6 14z" fill="#E9EEF2"/>
      <ellipse cx="111" cy="22" rx="8" ry="3.5" fill="#fff" opacity=".45" transform="rotate(-18 111 22)"/>
      <path d="M99 46 q20 28 40 0 q-4 22 -20 24 q-16 -2 -20 -24z" fill="#F4F6F8"/>
      <rect x="102" y="32" width="15" height="11" rx="5" fill="none" stroke="#1d2a30" stroke-width="2"/><rect x="121" y="32" width="15" height="11" rx="5" fill="none" stroke="#1d2a30" stroke-width="2"/><path d="M117 37 h4" stroke="#1d2a30" stroke-width="2"/>
      <circle cx="109" cy="38" r="2.6" fill="#1d2a30"/><circle cx="128" cy="38" r="2.6" fill="#1d2a30"/>
      <path d="M113 50 q6 4 12 0" stroke="#B58A6A" stroke-width="2" fill="none" stroke-linecap="round"/>
      <circle cx="101" cy="46" r="3.5" fill="#FF8FA8" opacity=".5"/><circle cx="137" cy="46" r="3.5" fill="#FF8FA8" opacity=".5"/></g>`],
  };

  return (a, uid) => {
    const [defs, html] = ART[a.key](uid);
    return `<svg class="cx" viewBox="0 0 240 140" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs>${defs}</defs>${html}</svg>`;
  };
})();

// 深海の魚：きば・ちょうちん・すきとおった頭
function deepExtras(a, x0, hh, y) {
  let s = "";
  if (a.fangs) {
    s += `<path d="M${x0 + 3},${y + 1} l3,8 l3,-8 Z M${x0 + 10},${y + 2} l3,7 l3,-7 Z M${x0 + 6},${y + 4} l3,-8 l3,8 Z" fill="#F4F7F9"/>`;
  }
  if (a.gape) {
    // 大きく開いたあご（ヨコエソ）
    s += `<path d="M${x0 + 4},${y + 2} L${x0 - 22},${y + 30} Q${x0 + 8},${y + hh + 12} ${x0 + 40},${y + hh * 0.75} L${x0 + 28},${y + 4} Z" fill="${a.top}"/>`;
    s += `<path d="M${x0 + 2},${y + 3} L${x0 - 16},${y + 26} L${x0 + 26},${y + 8} Z" fill="#120E18"/>`;
    s += `<path d="M${x0 - 14},${y + 24} l2,-7 l3,5 l2,-7 l3,5 l2,-7 l3,5 l2,-7 l3,5" fill="none" stroke="#F4F7F9" stroke-width="1.6" stroke-linejoin="round"/>`;
  }
  if (a.lure) {
    const bx = x0 - 12, by = y - hh - 14;
    s += `<path d="M${x0 + 30},${y - hh + 3} Q${x0 + 12},${y - hh - 30} ${bx},${by}" fill="none" stroke="${a.fin}" stroke-width="2.5" stroke-linecap="round"/>`;
    s += `<circle class="glow" cx="${bx}" cy="${by}" r="12" fill="${a.lure}" opacity=".35"/><circle cx="${bx}" cy="${by}" r="5.5" fill="${a.lure}"/>`;
  }
  if (a.dome) {
    s += `<ellipse cx="${x0 + 30}" cy="${y - hh + 2}" rx="24" ry="15" fill="rgba(210,245,255,.35)" stroke="rgba(255,255,255,.8)" stroke-width="1.5"/>`;
    s += `<circle class="glow" cx="${x0 + 26}" cy="${y - hh + 4}" r="5" fill="#5CFF9D"/><circle cx="${x0 + 38}" cy="${y - hh + 4}" r="4" fill="#5CFF9D"/>`;
  }
  return s;
}

function marks(a, x0, x1, hh, y) {
  const dark = "rgba(30,30,30,.22)";
  let s = "";
  if (a.mark === "scute") {
    s += `<path d="M${x0 + 60},${y - 4} Q${(x0 + x1) / 2},${y - 10} ${x1},${y - 2}" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="4"/>`;
    for (let x = x0 + 100; x < x1; x += 7) s += `<line x1="${x}" y1="${y - 8}" x2="${x}" y2="${y + 1}" stroke="${dark}" stroke-width="1"/>`;
  } else if (a.mark === "dots") {
    for (let i = 0; i < 8; i++) s += `<circle cx="${x0 + 50 + i * 15}" cy="${y - 2 + (i % 2)}" r="2.6" fill="#22313b"/>`;
  } else if (a.mark === "mottle") {
    const pts = [[0.3, -0.4, 11], [0.48, 0.1, 13], [0.62, -0.5, 9], [0.75, 0.2, 10], [0.4, 0.55, 8], [0.85, -0.2, 7], [0.2, 0.3, 7]];
    pts.forEach(([px, py, r]) => {
      s += `<ellipse cx="${x0 + (x1 - x0) * px}" cy="${y + hh * py}" rx="${r}" ry="${r * 0.7}" fill="${dark}"/>`;
    });
  } else if (a.mark === "bluedots") {
    for (let i = 0; i < 16; i++) {
      s += `<circle cx="${x0 + 40 + (i * 37) % 120}" cy="${y - hh * 0.75 + ((i * 13) % 30)}" r="1.8" fill="#4FB3E8"/>`;
    }
  } else if (a.mark === "goldspots") {
    for (let i = 0; i < 14; i++) s += `<circle cx="${x0 + 40 + (i * 29) % 120}" cy="${y - hh * 0.2 + ((i * 11) % 24)}" r="2" fill="#1E6FB0" opacity=".7"/>`;
  } else if (a.mark === "yellowline") {
    s += `<path d="M${x0 + 30},${y - 2} Q${(x0 + x1) / 2},${y - 8} ${x1},${y - 4}" fill="none" stroke="#F2C230" stroke-width="4" opacity=".8"/>`;
  } else if (a.mark === "bars") {
    for (let i = 0; i < 9; i++) s += `<rect x="${x0 + 40 + i * 14}" y="${y - hh}" width="4" height="${hh * 1.3}" fill="#7FB2F0" opacity=".55"/>`;
  } else if (a.mark === "clownbands") {
    [x0 + 24, (x0 + x1) / 2 + 4, x1 - 12].forEach((x, i) => {
      const w = i === 2 ? 9 : 14;
      s += `<rect x="${x - w / 2 - 3}" y="${y - hh - 5}" width="${w + 6}" height="${hh * 2 + 10}" rx="6" fill="#1B1B1B"/>`;
      s += `<rect x="${x - w / 2}" y="${y - hh - 5}" width="${w}" height="${hh * 2 + 10}" rx="5" fill="#fff"/>`;
    });
  } else if (a.mark === "regal") {
    s += `<path d="M${x0 + 34},${y - hh * 0.55} Q${x0 + 90},${y - hh * 1.05} ${x1 + 2},${y - 4} Q${x1 - 20},${y + 8} ${x1 - 40},${y - 2} Q${x0 + 100},${y - hh * 0.4} ${x0 + 70},${y - hh * 0.1} Q${x0 + 60},${y + hh * 0.3} ${x0 + 46},${y - hh * 0.15} Q${x0 + 40},${y - hh * 0.3} ${x0 + 34},${y - hh * 0.55} Z" fill="#14172B"/>`;
    s += `<ellipse cx="${x0 + 92}" cy="${y - hh * 0.34}" rx="13" ry="6" fill="${a.top}"/>`;
  } else if (a.mark === "vstripes") {
    for (let i = 0; i < 8; i++) {
      const x = x0 + 38 + i * 16;
      s += `<path d="M${x},${y - hh - 4} q-6,${hh} 0,${hh * 2 + 8}" fill="none" stroke="#2350A8" stroke-width="7"/>`;
      s += `<path d="M${x},${y - hh - 4} q-6,${hh} 0,${hh * 2 + 8}" fill="none" stroke="#fff" stroke-width="3.5"/>`;
    }
  } else if (a.mark === "photo") {
    for (let i = 0; i < 10; i++) s += `<circle cx="${x0 + 30 + i * 14}" cy="${y + hh * 0.6}" r="2.4" fill="#7FF6FF"/>`;
    for (let i = 0; i < 8; i++) s += `<circle cx="${x0 + 40 + i * 15}" cy="${y + hh * 0.25}" r="1.7" fill="#7FF6FF" opacity=".8"/>`;
  } else if (a.mark === "whitespots") {
    const pts = [[0.25, -0.3, 5], [0.4, 0.2, 4], [0.52, -0.45, 6], [0.62, 0.1, 4], [0.75, -0.2, 5], [0.86, 0.3, 3.5], [0.33, 0.55, 3], [0.68, 0.55, 3.5]];
    pts.forEach(([px, py, r]) => {
      s += `<ellipse cx="${x0 + (x1 - x0) * px}" cy="${y + hh * py}" rx="${r}" ry="${r * 0.7}" fill="#E8EEF8" opacity=".85"/>`;
    });
  } else if (a.mark === "bellystripes") {
    for (let i = 0; i < 4; i++) {
      s += `<path d="M${x0 + 40},${y + 4 + i * 6} Q${(x0 + x1) / 2},${y + 8 + i * 6} ${x1},${y + 2 + i * 3}" fill="none" stroke="rgba(30,45,70,.55)" stroke-width="2.4"/>`;
    }
  }
  return s;
}

function flatSVG(a, uid) {
  return `
<svg viewBox="0 0 240 140" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs><radialGradient id="${uid}g" cx=".45" cy=".45" r=".7">
    <stop offset="0" stop-color="${mix(a.top, a.belly, 0.25)}"/><stop offset="1" stop-color="${a.top}"/></radialGradient></defs>
  <g ${FA("swim", 120, 70, 3)}>
  <ellipse ${FA("ripple2", 116, 70, 1.6)} cx="116" cy="70" rx="92" ry="52" fill="${a.fin}" opacity=".75"/>
  <g ${FA("tail", 198, 70, 1.1)}><path d="M196,70 l30,-26 q-8,26 0,52 Z" fill="${a.fin}"/></g>
  <ellipse cx="114" cy="70" rx="82" ry="42" fill="url(#${uid}g)"/>
  ${[[80, 58, 8], [120, 80, 10], [150, 60, 7], [100, 88, 6], [168, 78, 6], [135, 50, 5]]
    .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="rgba(40,30,20,.22)"/><circle cx="${x}" cy="${y}" r="${r * 0.4}" fill="rgba(255,255,255,.25)"/>`).join("")}
  <path d="M60,48 Q66,70 60,92" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="2"/>
  <circle cx="46" cy="56" r="6" fill="#fff"/><circle cx="47" cy="56" r="3.4" fill="#1d2a30"/>
  <circle cx="56" cy="46" r="5.5" fill="#fff"/><circle cx="57" cy="46" r="3.1" fill="#1d2a30"/>
  <path d="M34,74 q8,6 16,2" fill="none" stroke="rgba(0,0,0,.4)" stroke-width="2" stroke-linecap="round"/>
  </g>
</svg>`;
}

function molaSVG(a, uid) {
  return `
<svg viewBox="0 0 240 140" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs><linearGradient id="${uid}g" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${a.top}"/><stop offset="1" stop-color="${a.belly}"/></linearGradient></defs>
  <g ${FA("swim", 120, 70, 3.2)}>
  <g ${FA("flapUp", 155, 36, 1.4)}><path d="M150,30 Q160,-6 176,4 Q168,22 160,40 Z" fill="${a.fin}"/></g>
  <g ${FA("flapDown", 155, 104, 1.4)}><path d="M150,110 Q160,146 176,136 Q168,118 160,100 Z" fill="${a.fin}"/></g>
  <path d="M60,70 C60,22 110,14 150,24 L168,40 Q182,70 168,100 L150,116 C110,126 60,118 60,70 Z" fill="url(#${uid}g)"/>
  <path d="M166,36 q16,6 16,12 q-8,6 2,12 q-10,6 0,12 q-10,6 2,12 q-6,8 -20,14" fill="${a.fin}"/>
  <path d="M92,44 Q98,70 92,96" fill="none" stroke="rgba(0,0,0,.15)" stroke-width="2"/>
  <g ${FA("pec", 98, 74, 0.8)}><ellipse cx="104" cy="72" rx="9" ry="5" fill="${a.fin}" transform="rotate(-20 104 72)"/></g>
  <circle cx="80" cy="60" r="6.5" fill="#fff"/><circle cx="81" cy="60" r="3.6" fill="#1d2a30"/>
  <path d="M62,74 q4,4 8,1" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="2" stroke-linecap="round"/>
  </g>
</svg>`;
}

function ribbonSVG(a, uid) {
  return `
<svg viewBox="0 0 240 140" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs><linearGradient id="${uid}g" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${a.top}"/><stop offset="1" stop-color="${a.belly}"/></linearGradient></defs>
  <g ${FA("undulate", 20, 66, 2.4)}>
  <path class="fa-ripple" d="M20,56 Q40,34 60,40 Q100,52 140,40 Q180,28 230,52" fill="none" stroke="${a.fin}" stroke-width="7" stroke-dasharray="2 3"/>
  <path d="M26,40 L22,10 M32,40 L36,12 M38,42 L48,16" stroke="${a.fin}" stroke-width="3.5" stroke-linecap="round"/>
  <path d="M14,66 Q40,44 70,52 Q105,62 140,50 Q180,38 234,60 Q182,52 140,64 Q104,78 70,70 Q40,64 22,80 Q8,76 14,66 Z" fill="url(#${uid}g)"/>
  ${[50, 80, 110, 140, 170, 200].map((x, i) => `<path d="M${x},${58 + (i % 2) * 2} l6,8" stroke="rgba(40,60,80,.35)" stroke-width="2"/>`).join("")}
  <path d="M60,74 Q50,100 44,118" fill="none" stroke="${a.fin}" stroke-width="3"/>
  <circle cx="28" cy="66" r="4.5" fill="#fff"/><circle cx="28.5" cy="66" r="2.6" fill="#1d2a30"/>
  </g>
</svg>`;
}

function svgHead(a, uid) {
  return `<svg viewBox="0 0 240 140" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs><linearGradient id="${uid}g" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${a.top}"/><stop offset="1" stop-color="${a.belly}"/></linearGradient></defs>`;
}
function eye(x, y, r) {
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x + r * 0.15}" cy="${y}" r="${r * 0.55}" fill="#1d2a30"/>`;
}

function pufferSVG(a, uid) {
  let spines = "";
  for (let i = 0; i < 22; i++) {
    const t = (i / 22) * Math.PI * 2;
    const x1 = 112 + Math.cos(t) * 44, y1 = 70 + Math.sin(t) * 40;
    const x2 = 112 + Math.cos(t) * 58, y2 = 70 + Math.sin(t) * 53;
    spines += `<path d="M${x1},${y1} L${x2},${y2}" stroke="${a.fin}" stroke-width="3" stroke-linecap="round"/>`;
  }
  let dots = "";
  [[95, 52], [120, 45], [140, 60], [105, 75], [132, 82], [150, 75], [90, 62]].forEach(([x, y]) => { dots += `<circle cx="${x}" cy="${y}" r="4" fill="#5A4A2A" opacity=".55"/>`; });
  return `${svgHead(a, uid)}
  <g ${FA("swim", 112, 70, 2.4)}>
  <g ${FA("tail", 156, 70, 0.7)}><path d="M154,70 l26,-16 q-6,16 0,32 Z" fill="${a.fin}"/></g>
  <g ${FA("puff", 112, 70, 4.2)}>
  ${spines}
  <circle cx="112" cy="70" r="46" fill="url(#${uid}g)"/>${dots}
  ${eye(84, 58, 8)}
  <path d="M68,74 q6,4 10,0" fill="none" stroke="rgba(0,0,0,.4)" stroke-width="2.5" stroke-linecap="round"/>
  </g></g>
</svg>`;
}

function boxSVG(a, uid) {
  let dots = "";
  for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) {
    if ((r + c) % 2) continue;
    dots += `<circle cx="${80 + c * 16 + (r % 2) * 4}" cy="${46 + r * 16}" r="3.6" fill="#1B1B1B"/>`;
  }
  return `${svgHead(a, uid)}
  <g ${FA("swim", 114, 70, 2.2)}>
  <g ${FA("tail", 170, 70, 0.8)}><path d="M168,70 q24,-26 26,0 q-2,26 -26,0 Z" fill="${a.fin}"/></g>
  <g ${FA("fin", 144, 40, 0.9)}><path d="M138,40 q10,-14 18,-4 l-8,10 Z" fill="${a.fin}"/></g>
  <rect x="56" y="34" width="116" height="74" rx="22" fill="url(#${uid}g)"/>${dots}
  <g ${FA("pec", 90, 82, 0.6)}><ellipse cx="98" cy="84" rx="10" ry="5" fill="${a.fin}" transform="rotate(20 98 84)"/></g>
  <circle cx="74" cy="52" r="8" fill="#fff"/><circle cx="75" cy="52" r="4.5" fill="#1d2a30"/>
  <ellipse cx="54" cy="82" rx="5" ry="4" fill="#E58F00"/>
  </g>
</svg>`;
}

function moorishSVG(a, uid) {
  const body = "M52,72 L72,62 Q92,24 128,22 Q172,30 178,70 Q172,112 128,118 Q92,116 72,82 Z";
  return `${svgHead(a, uid)}
  <defs><clipPath id="${uid}c"><path d="${body}"/></clipPath></defs>
  <g ${FA("swim", 120, 70, 2.8)}>
  <g ${FA("banner", 122, 32, 1.8)}><path d="M118,26 C150,-4 196,6 226,34 C192,18 156,18 126,36 Z" fill="#F6F6F6" stroke="#9AA4AA" stroke-width="1.2"/></g>
  <g ${FA("tail", 176, 70, 0.9)}><path d="M176,70 l20,-14 v28 Z" fill="#1B1B1B"/><path d="M196,56 v28" stroke="#fff" stroke-width="3"/></g>
  <path d="${body}" fill="#FAFAFA"/>
  <g clip-path="url(#${uid}c)">
    <rect x="86" y="0" width="26" height="140" fill="#1B1B1B"/>
    <rect x="126" y="0" width="22" height="140" fill="${a.top}"/>
    <rect x="148" y="0" width="12" height="140" fill="#1B1B1B"/>
    <rect x="160" y="0" width="30" height="140" fill="${a.top}" opacity=".6"/>
  </g>
  <path d="M60,66 q-6,-6 -2,-12 q10,2 14,8 Z" fill="${a.top}"/>
  ${eye(80, 60, 5)}
  </g>
</svg>`;
}

function mantaSVG(a, uid) {
  return `${svgHead(a, uid)}
  <g ${FA("swim", 120, 70, 3.4)}><g ${FA("flap", 120, 70, 2.2)}>
  <path d="M120,30 C150,30 190,46 232,84 C196,80 170,92 150,104 C138,110 128,112 120,112 C112,112 102,110 90,104 C70,92 44,80 8,84 C50,46 90,30 120,30 Z" fill="url(#${uid}g)"/>
  <path d="M120,112 Q122,128 132,138" fill="none" stroke="${a.top}" stroke-width="3"/>
  <path d="M100,32 q-14,-2 -16,10 q8,-2 14,2 Z M140,32 q14,-2 16,10 q-8,-2 -14,2 Z" fill="${a.fin}"/>
  <path d="M86,56 q14,-6 20,6 q-12,4 -20,-6 Z M154,56 q-14,-6 -20,6 q12,4 20,-6 Z" fill="#E8EDF2" opacity=".9"/>
  <circle cx="96" cy="44" r="3.5" fill="#E8EDF2"/><circle cx="144" cy="44" r="3.5" fill="#E8EDF2"/>
  </g></g>
</svg>`;
}

function sharkSVG(a, uid) {
  let spots = "";
  if (a.mark === "whalespots") {
    for (let i = 0; i < 40; i++) {
      const x = 40 + (i * 37) % 150, y = 46 + ((i * 23) % 40);
      spots += `<circle cx="${x}" cy="${y}" r="${1.6 + (i % 3) * 0.6}" fill="#F4F7F9" opacity=".85"/>`;
    }
    for (let i = 0; i < 6; i++) spots += `<path d="M${60 + i * 20},44 v40" stroke="#F4F7F9" stroke-width="1.5" opacity=".5"/>`;
  }
  const snout = a.snout
    ? `<path d="M30,52 L2,57 Q0,60 4,61 L28,64 Z" fill="${a.top}"/><path d="M18,72 q14,10 34,4" fill="none" stroke="#F4F7F9" stroke-width="3" stroke-dasharray="2 3"/>`
    : "";
  return `${svgHead(a, uid)}
  <defs><clipPath id="${uid}c"><path d="M14,66 C16,48 40,40 90,40 C140,40 180,52 198,62 L198,74 C180,84 140,92 90,94 C40,94 16,86 14,66 Z"/></clipPath></defs>
  <g ${FA("swim", 120, 70, 3)}>
  <g ${FA("tail", 198, 68, 1.1)}><path d="M196,62 L232,26 L222,66 L232,96 L196,74 Z" fill="${a.fin}"/></g>
  <path d="M110,42 L132,12 L146,46 Z M160,52 l8,-12 l6,14 Z" fill="${a.fin}"/>
  <path d="M70,86 L56,116 L96,90 Z" fill="${a.fin}"/>
  <path d="M14,66 C16,48 40,40 90,40 C140,40 180,52 198,62 L198,74 C180,84 140,92 90,94 C40,94 16,86 14,66 Z" fill="url(#${uid}g)"/>
  <g clip-path="url(#${uid}c)">${spots}<rect x="0" y="78" width="240" height="30" fill="${a.belly}" opacity=".85"/></g>
  <path d="M15,70 q26,6 52,2" fill="none" stroke="#1d2a30" stroke-width="2.5" stroke-linecap="round"/>
  <path d="M46,52 v18 M52,52 v18 M58,52 v18" stroke="rgba(0,0,0,.18)" stroke-width="1.5"/>
  ${snout}
  ${eye(30, 60, 3)}
  </g>
</svg>`;
}

// ウツボ：太いからだがくねり、黄色い背びれとひらひらの鼻
function moraySVG(a, uid) {
  const body = "M24,70 C26,54 44,48 62,50 C92,52 110,66 140,66 C170,66 190,46 228,50 C204,66 178,94 140,94 C106,94 90,80 62,82 C50,83 42,86 32,86 Z";
  return `${svgHead(a, uid)}
  <g ${FA("undulate", 30, 70, 2.2)}>
  <path d="M58,48 C92,50 110,62 140,62 C170,62 192,44 228,48" fill="none" stroke="${a.fin}" stroke-width="6" stroke-linecap="round"/>
  <path d="M90,92 C110,96 130,98 150,96" fill="none" stroke="${a.fin}" stroke-width="4" stroke-linecap="round"/>
  <path d="${body}" fill="url(#${uid}g)"/>
  <path d="M32,84 L12,94 Q22,80 34,76 Z" fill="${a.fin}"/>
  <path d="M26,62 Q12,50 16,38 Q28,46 30,60 Z" fill="${a.fin}"/>
  <path d="M24,70 L10,72 L26,66 Z" fill="${a.fin}"/>
  ${eye(42, 60, 4.5)}
  </g>
</svg>`;
}

// フクロウナギ：袋のような大きな口と、むちのように細い尾（先が光る）
function gulperSVG(a, uid) {
  return `${svgHead(a, uid)}
  <g ${FA("swim", 120, 70, 3)}>
  <g ${FA("whip", 94, 72, 1.6)}><path d="M78,60 C112,56 142,66 172,70 C198,74 214,64 234,56 C216,72 198,84 172,82 C142,80 112,88 94,86 Z" fill="url(#${uid}g)"/>
  <circle class="glow" cx="234" cy="56" r="9" fill="#FF6FA8" opacity=".35"/><circle cx="234" cy="56" r="3.5" fill="#FF6FA8"/></g>
  <g ${FA("gulp", 80, 60, 3.6)}>
  <path d="M16,38 Q4,112 70,108 Q96,102 98,80 L80,60 Z" fill="url(#${uid}g)"/>
  <path d="M24,46 Q18,96 66,98 Q84,94 88,80 L76,64 Z" fill="#0C0A10" opacity=".75"/>
  <path d="M14,36 L84,58 L80,64 L16,42 Z" fill="${a.fin}"/>
  ${eye(26, 40, 3)}
  </g></g>
</svg>`;
}

// ラブカ：うなぎのように長いサメ。えらがひらひら、ひれは後ろのほう
function frilledSVG(a, uid) {
  const body = "M14,68 C16,56 34,52 60,54 C110,56 160,60 200,64 L200,76 C160,80 110,86 60,86 C34,86 16,80 14,68 Z";
  let frills = "";
  for (let i = 0; i < 6; i++) frills += `<path d="M${46 + i * 6},56 q-4,7 0,14 q4,7 0,14" fill="none" stroke="${a.belly}" stroke-width="2.4"/>`;
  return `${svgHead(a, uid)}
  <defs><clipPath id="${uid}c"><path d="${body}"/></clipPath></defs>
  <g ${FA("undulate", 24, 70, 2.6)}>
  <g ${FA("tail", 200, 70, 1.1)}><path d="M198,64 L232,56 L224,70 L232,86 L198,76 Z" fill="${a.fin}"/></g>
  <path d="M164,60 L176,44 L188,62 Z" fill="${a.fin}"/>
  <path d="M150,82 L160,98 L176,80 Z" fill="${a.fin}"/>
  <path d="M70,84 L60,100 L84,86 Z" fill="${a.fin}"/>
  <path d="${body}" fill="url(#${uid}g)"/>
  <g clip-path="url(#${uid}c)">${frills}</g>
  <path d="M46,84 q14,10 30,2" fill="none" stroke="${a.belly}" stroke-width="3" stroke-dasharray="3 2"/>
  <path d="M14,70 q8,3 16,1" fill="none" stroke="#1d2a30" stroke-width="2" stroke-linecap="round"/>
  <path d="M17,71 l2,4 l2,-3 l2,4 l2,-4" fill="none" stroke="#F4F7F9" stroke-width="1.2"/>
  ${eye(28, 63, 3.5)}
  </g>
</svg>`;
}

function junkSVG(id) {
  const L = "#55636b";
  const art = {
    boot: `<path d="M86,18 h44 v66 q0,10 10,12 l36,8 q16,4 16,18 v8 H70 v-20 q16,-6 16,-20 Z" fill="#3F6E55" stroke="${L}" stroke-width="3"/>
           <path d="M70,124 h112" stroke="#2b3b33" stroke-width="7"/><path d="M86,34 h44 M86,46 h44" stroke="#5E8F74" stroke-width="3"/>`,
    bicycle: `<circle cx="64" cy="94" r="32" fill="none" stroke="${L}" stroke-width="6"/><circle cx="178" cy="94" r="32" fill="none" stroke="${L}" stroke-width="6"/>
           <path d="M64,94 L104,46 L150,46 L178,94 M104,46 L126,94 L150,46 M126,94 L64,94" fill="none" stroke="#C0453A" stroke-width="6" stroke-linejoin="round"/>
           <path d="M96,36 h20 M150,46 l-6,-16 h14" stroke="${L}" stroke-width="6" stroke-linecap="round"/><circle cx="126" cy="94" r="7" fill="${L}"/>`,
    can: `<rect x="88" y="22" width="64" height="100" rx="10" fill="#D9DEE1" stroke="${L}" stroke-width="3" transform="rotate(-14 120 72)"/>
           <rect x="88" y="50" width="64" height="40" fill="#C64B3B" transform="rotate(-14 120 72)"/><path d="M100,36 q10,-8 26,-6" stroke="${L}" stroke-width="3" fill="none"/>`,
    tire: `<circle cx="120" cy="72" r="56" fill="#2E3438"/><circle cx="120" cy="72" r="24" fill="#E9F6F6" stroke="#55636b" stroke-width="6"/>
           ${Array.from({ length: 12 }, (_, i) => `<rect x="117" y="12" width="6" height="14" fill="#4A535A" transform="rotate(${i * 30} 120 72)"/>`).join("")}
           <path d="M150,108 l10,8 l-4,6 M156,116 l10,-2" stroke="#E2443E" stroke-width="4" stroke-linecap="round"/>`,
    umbrella: `<path d="M40,74 Q120,-6 200,74 Q180,60 160,74 Q140,58 120,74 Q100,58 80,74 Q60,60 40,74 Z" fill="rgba(220,235,240,.85)" stroke="${L}" stroke-width="3"/>
           <path d="M120,74 V120 q0,10 -10,10 q-8,0 -8,-8" fill="none" stroke="${L}" stroke-width="5" stroke-linecap="round"/>
           <path d="M80,74 L96,30 M160,74 L150,40 L170,48" stroke="${L}" stroke-width="2.5" fill="none"/>`,
    bottle: `<path d="M104,14 h32 v22 q22,12 22,40 v44 q0,10 -10,10 h-56 q-10,0 -10,-10 v-44 q0,-28 22,-40 Z" fill="rgba(120,190,170,.55)" stroke="${L}" stroke-width="3"/>
           <rect x="102" y="6" width="36" height="12" rx="3" fill="#A87B4F"/><rect x="100" y="60" width="40" height="46" rx="4" fill="#F3E7C9" transform="rotate(8 120 83)"/>
           <path d="M108,72 h24 M108,80 h20 M108,88 h24" stroke="#9A8660" stroke-width="2" transform="rotate(8 120 83)"/>`,
  }[id];
  return `<svg viewBox="0 0 240 140" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${art}</svg>`;
}

function mix(c1, c2, t) {
  const a = parseInt(c1.slice(1), 16);
  const b = parseInt(c2.slice(1), 16);
  const ch = (s) => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
  return "#" + ((1 << 24) | (ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).slice(1);
}

function stars(rarity) {
  const n = RARITY[rarity].stars;
  return "★".repeat(n) + "☆".repeat(4 - n);
}

function yen(n) {
  return "¥" + Math.round(n).toLocaleString("ja-JP");
}

// ---------- 結果 ----------

// fish: 魚（または がらくた）/ null で初期化
// info: { size, value, junk, perfects }（ミニゲームの結果。なくてもよい）
// 釣る前に持っていた数：「はじめて！」か「中2・大1」
function hadText(had) {
  const t = had.map((n, i) => (n ? _t("{s}{n}", { s: SIZES[i].name, n }) : "")).filter(Boolean).join(_t("・"));
  return t || `<span class="result__new">${_t("はじめて！")}</span>`;
}

function renderResult(fish, count, info = {}) {
  const box = document.getElementById("result");
  if (!fish) {
    box.hidden = true;
    box.innerHTML = "";
    return;
  }
  const junk = !!info.junk;
  const rar = junk ? null : RARITY[fish.rarity];
  if (box.hidden && rar && rar.stars >= 3) Sound.sfx("rare");
  const sc = info.sizeClass;
  box.className = "result" + (junk ? " result--junk" : " result--" + fish.rarity.toLowerCase()) + (sc === 4 ? " result--nushi" : "");
  box.innerHTML = `
    ${info.firstEver ? `<p class="result__first">${_t("はじめての一匹！")}</p>` : `<p class="result__kicker">${junk ? _t("…………がらくた") : rar.label + "　" + stars(fish.rarity)}</p>`}
    ${sc != null ? `<p class="size-tag size-tag--${sc}">${sc === 4 ? _t("ヌシ！ とても大きい！") : _t("{s}サイズ", { s: SIZES[sc].name })}</p>` : ""}
    <div class="result__art">${junk ? junkSVG(fish.id) : fishSVG(fish)}${info.firstEver ? `<span class="result__stamp">${_t("図鑑")}<br>No.${fish.no}</span>` : ""}</div>
    <h2 class="result__name">${fish.name}</h2>
    ${junk ? `<p class="result__note">${fish.note}</p>` : `<p class="result__latin">${fish.latin}</p>`}
    <dl class="result__data">
      ${info.size ? `<div><dt>${_t("サイズ")}</dt><dd>${info.size} cm${sc != null ? `<small>${_t("（{x}）", { x: SIZES[sc].name })}</small>` : ""}</dd></div>` : ""}
      ${info.value != null ? `<div><dt>${_t("価値")}</dt><dd>${yen(info.value)}</dd></div>` : ""}
      ${info.had ? `<div><dt>${_t("持っている")}</dt><dd>${hadText(info.had)}</dd></div>` : `<div><dt>${_t("獲得数")}</dt><dd>${junk ? _t("{n} 個", { n: count }) : _t("{n} 匹", { n: count })}</dd></div>`}
      ${info.perfects != null ? `<div><dt>PERFECT</dt><dd>${info.perfects}</dd></div>` : ""}
    </dl>
    <div class="result__btns">
      ${info.toAqua && !junk ? `<button type="button" class="btn btn--aqua" data-to-aqua="${fish.id}:${sc}">${_t("水槽に入れる")}</button>` : ""}
      ${info.toAqua && !junk ? "" : `<button type="button" class="btn" data-action="again">${_t("もう一度釣る")}</button>`}
      ${sc != null && !junk && !fish.grandpa ? `<button type="button" class="btn btn--sell" data-sell-now="${fish.id}:${sc}">${_t("売る {p}", { p: yen(sellPrice(fish.id, sc)) })}</button>` : ""}
    </div>`;
  box.hidden = false;
}

// ---------- 図鑑・合計・発見数 ----------

// 上の「合計」と「総額」は、いま持っている魚だけ（水槽の中もふくむ。死んだ魚・売った魚はふくまない）
function ownedNow() {
  let n = 0, v = 0;
  if (typeof stats === "undefined" || !stats.bag) return { n, v };
  for (const id in stats.bag) stats.bag[id].forEach((b) => { n += b[0]; v += b[1]; });
  return { n, v: Math.round(v) };
}
function renderCollection(catches, onSelect) {
  let found = 0;
  fishData.forEach((f) => { if (catches[f.id]) found++; });
  const own = ownedNow();
  document.getElementById("total").textContent = own.n;
  document.getElementById("found").textContent = `${found} / ${fishData.length}`;
  if (typeof stats !== "undefined") {
    document.getElementById("value").textContent = yen(own.v);
    renderSeas(stats);
    if (typeof Luck !== "undefined") Luck.render();
  }

  // 図鑑（本）が開いていれば描き直す
  if (typeof Book !== "undefined") Book.refresh(catches, onSelect);
}

// ---------- 画面下のメッセージ ----------

let noticeTimer = null;
function showNotice(message) {
  const el = document.getElementById("notice");
  el.textContent = message;
  el.classList.remove("is-new");
  void el.offsetWidth; // アニメーションをやり直す
  el.classList.add("is-new");
  clearTimeout(noticeTimer);
}

// ---------- 海の飾り（左下・右下） ----------
// 釣りのじゃまにならないよう、クリックは通す（CSS の pointer-events: none）

function decorSVG(seaId, side) {
  const art = {
    port: {
      left: `
        <path d="M0,180 V150 C40,138 90,140 130,152 C160,160 180,170 196,180 Z" fill="#AEBCC3"/>
        <path d="M0,180 V166 C50,158 100,160 150,172 L160,180 Z" fill="#C6D2D7"/>
        <rect x="52" y="64" width="16" height="96" fill="#9C7A56"/><rect x="52" y="64" width="16" height="6" fill="#B8946C"/>
        <path d="M52,92 h16 M52,120 h16" stroke="#7E6145" stroke-width="2"/>
        <path d="M68,84 q30,16 30,50" fill="none" stroke="#D8C49A" stroke-width="3"/>
        <ellipse cx="34" cy="152" rx="22" ry="12" fill="#97A7AE"/><ellipse cx="100" cy="158" rx="16" ry="9" fill="#8E9DA5"/>
        <g class="sway" style="animation-delay:-0.0s"><path d="M124,170 C112,140 130,120 120,90 C138,118 126,142 138,170 Z" fill="#5FA77F"/></g>
        <g class="sway" style="animation-delay:-0.9s"><path d="M146,172 C150,152 138,136 146,116 C160,138 154,156 160,172 Z" fill="#7CC59B"/></g>`,
      right: `
        <path d="M40,180 C60,150 90,140 140,138 C190,136 230,150 260,170 V180 Z" fill="#8E9DA5"/>
        <path d="M90,180 C110,160 140,152 180,154 C220,156 245,166 260,176 V180 Z" fill="#A7B5BC"/>
        <path d="M116,180 C122,150 144,136 173,136 C202,136 224,150 230,180 Z" fill="#8E9DA5"/>
        <path d="M128,180 C134,158 150,148 173,148 C196,148 212,158 218,180 Z" fill="#A7B5BC"/>
        <g transform="translate(0 6)">
        <path d="M150,140 h46 l-4,-8 h-38 Z" fill="#7A8890"/>
        <path d="M156,132 L162,44 H184 L190,132 Z" fill="#fff" stroke="#B23A30" stroke-width="2.5"/>
        <path d="M159,98 L160,84 H186 L187,98 Z M161,70 L162,58 H184 L185,70 Z" fill="#E2443E"/>
        <rect x="158" y="32" width="30" height="13" rx="2" fill="#E2443E"/>
        <rect class="lamp" x="164" y="22" width="18" height="11" fill="#FFE27A" stroke="#B23A30" stroke-width="2"/>
        <path d="M161,22 l12,-10 l12,10 Z" fill="#B23A30"/>
        <path class="blink beam" d="M182,27 l70,-18 v36 Z" fill="#FFE27A" opacity=".5"/>
        <rect x="168" y="112" width="10" height="20" rx="5" fill="#B23A30"/>
        </g>`,
    },
    kuroshio: {
      left: `
        <path d="M0,180 V140 C40,130 90,132 140,146 C180,158 210,170 230,180 Z" fill="#3E5470"/>
        <path d="M0,180 V160 C50,150 100,154 150,166 C170,171 185,176 190,180 Z" fill="#567092"/>
        <g class="sway" style="animation-delay:-1.8s"><path d="M40,146 C30,110 52,90 40,52 C66,90 50,112 58,146 Z" fill="#2E8C6E"/></g>
        <g class="sway" style="animation-delay:-2.7s"><path d="M86,144 C80,118 96,100 90,74 C108,102 98,120 102,146 Z" fill="#3DA684"/></g>
        <g class="buoy">
          <path d="M150,104 V160" stroke="#2A3A4F" stroke-width="2" stroke-dasharray="4 3"/>
          <circle cx="150" cy="96" r="16" fill="#FF7A1A" stroke="#C2560C" stroke-width="2"/>
          <path d="M136,92 a16,16 0 0 1 28,0" fill="#fff" opacity=".35"/>
        </g>`,
      right: `
        <path d="M60,180 L84,126 L112,104 L140,122 L164,110 L196,138 L236,180 Z" fill="#46556A"/>
        <path d="M112,104 L140,122 L130,150 L100,140 Z M164,110 L196,138 L176,150 Z" fill="#5C6C82"/>
        <path d="M84,126 L112,104 L106,124 Z" fill="#6F7F95"/>
        <g class="flap" style="animation-delay:-.2s"><path d="M110,56 q12,-12 22,0 q10,-12 22,0" fill="none" stroke="#3E4A50" stroke-width="3" stroke-linecap="round"/></g>
        <g class="flap"><path d="M176,34 q9,-9 16,0 q7,-9 16,0" fill="none" stroke="#3E4A50" stroke-width="2.5" stroke-linecap="round"/></g>
        <path d="M0,172 q30,-8 60,0 t60,0 t60,0 t60,0 t60,0 V180 H0 Z" fill="#2354A5" opacity=".2"/>`,
    },
    sango: {
      left: `
        <path d="M0,180 V160 C60,146 140,150 200,164 C230,171 250,176 260,180 Z" fill="#F3DDAE"/>
        <path d="M0,180 V170 C70,160 150,164 230,180 Z" fill="#F8E8C4"/>
        <g class="sway" style="animation-delay:-3.6s"><path d="M62,166 V124 M62,140 L40,108 M40,108 L30,90 M40,108 L48,88 M62,126 L84,96 M84,96 L80,74 M84,96 L100,86" fill="none" stroke="#FF6F91" stroke-width="9" stroke-linecap="round"/></g>
        <g class="sway" style="animation-delay:-0.5s"><path d="M150,168 C146,140 156,124 166,110 M152,146 C138,136 130,124 128,108 M166,110 C178,104 184,94 186,82" fill="none" stroke="#FF9F43" stroke-width="8" stroke-linecap="round"/></g>
        <ellipse cx="206" cy="166" rx="16" ry="9" fill="#9B5DE5"/><ellipse cx="200" cy="162" rx="7" ry="4" fill="#C9A3FF"/>`,
      right: `
        <path d="M0,180 V170 C80,156 170,154 260,166 V180 Z" fill="#F3DDAE"/>
        <path d="M150,168 C126,138 120,90 140,52 C150,92 158,112 168,52 C188,96 184,140 164,168 Z" fill="#E76F51" opacity=".85"/>
        <path d="M150,168 C138,140 136,104 146,80 M164,168 C170,140 172,110 170,84" fill="none" stroke="#C8553D" stroke-width="2" opacity=".6"/>
        <g class="sway" style="animation-delay:-1.4s">${[0, 1, 2, 3, 4, 5, 6].map((i) => `<path d="M${76 + i * 7},166 q${(i - 3) * 5},-28 ${(i - 3) * 9},-46" fill="none" stroke="#F4A6C8" stroke-width="5" stroke-linecap="round"/><circle cx="${76 + i * 7 + (i - 3) * 9}" cy="120" r="3.5" fill="#FF8FC0"/>`).join("")}</g>
        <ellipse cx="96" cy="166" rx="30" ry="9" fill="#C77DFF"/>
        <path d="M222,168 l5,-12 l5,12 l13,1 l-10,8 l4,12 l-12,-7 l-12,7 l4,-12 l-10,-8 Z" fill="#FFB703"/>`,
    },
    shinkai: {
      left: `
        <path d="M0,180 V150 C50,140 110,146 170,160 C210,170 240,176 260,180 Z" fill="#1E2450"/>
        <path d="M0,180 V166 C60,158 130,162 220,180 Z" fill="#2A3166"/>
        <g><circle class="puff" cx="76" cy="92" r="10" fill="#6E6A90"/><circle class="puff" style="animation-delay:-1.2s" cx="82" cy="72" r="13" fill="#6E6A90"/><circle class="puff" style="animation-delay:-2.4s" cx="74" cy="50" r="16" fill="#6E6A90"/></g>
        <path d="M58,166 L66,110 L78,102 L88,112 L96,166 Z" fill="#3A3552"/>
        <path d="M66,110 L78,102 L88,112 L80,118 Z" fill="#FF8A3D" opacity=".7"/>
        ${[0, 1, 2, 3, 4].map((i) => `<g class="sway" style="animation-delay:-${(i * 0.7).toFixed(1)}s"><path d="M${118 + i * 10},168 V${128 + (i % 2) * 12}" stroke="#E9E4F2" stroke-width="5" stroke-linecap="round"/><circle cx="${118 + i * 10}" cy="${126 + (i % 2) * 12}" r="5" fill="#FF4F6D"/></g>`).join("")}
        ${[[30, 40], [150, 70], [200, 30], [110, 50]].map(([x, y]) => `<circle class="spark" style="animation-delay:-${(x % 7) * 0.5}s" cx="${x}" cy="${y}" r="2.5" fill="#9DFFEA"/>`).join("")}`,
      right: `
        <path d="M0,180 V168 C80,154 170,150 260,160 V180 Z" fill="#1E2450"/>
        <path d="M60,170 C56,132 70,112 64,82" stroke="#C9B8F0" stroke-width="4" fill="none" stroke-linecap="round"/>
        <g class="sway" style="animation-delay:-3.2s"><circle cx="64" cy="80" r="7" fill="#C9B8F0"/>${[0, 1, 2, 3, 4].map((i) => `<path d="M64,80 q${(i - 2) * 8},-14 ${(i - 2) * 12},-22" stroke="#E0D4FF" stroke-width="2.5" fill="none" stroke-linecap="round"/>`).join("")}</g>
        <g class="crab">
          <ellipse cx="132" cy="130" rx="8" ry="4.5" fill="#F08F76" transform="rotate(-30 132 130)"/>
          <ellipse cx="168" cy="130" rx="8" ry="4.5" fill="#F08F76" transform="rotate(30 168 130)"/>
          <path d="M126,150 C124,122 176,122 174,150 C166,147 160,156 150,152 C140,156 134,147 126,150 Z" fill="#E8735A"/>
          <circle cx="141" cy="138" r="3" fill="#1d2a30"/><circle cx="159" cy="138" r="3" fill="#1d2a30"/>
        </g>
        <g class="jelly"><g class="glow">
          <path d="M196,66 C196,44 228,44 228,66 Z" fill="#9DFFEA" opacity=".6"/>
          ${[0, 1, 2, 3].map((i) => `<path class="tent" style="animation-delay:-${i % 2 * 0.65}s" d="M${200 + i * 8},66 q4,14 -2,28" stroke="#9DFFEA" stroke-width="2" fill="none" opacity=".7"/>`).join("")}
        </g></g>`,
    },
    ryugu: {
      left: `
        <path d="M0,180 V160 C60,150 140,154 260,170 V180 Z" fill="#E9D7A0"/>
        <g transform="translate(70 104)">
          <rect x="-44" y="10" width="88" height="44" fill="#D8343A"/>
          <path d="M-56 10 Q0 -14 56 10Z" fill="#F2C14E"/>
          <rect x="-30" y="-16" width="60" height="22" fill="#D8343A"/>
          <path d="M-40 -16 Q0 -36 40 -16Z" fill="#F2C14E"/>
          <rect x="-9" y="28" width="18" height="26" rx="9" fill="#1D5C66"/>
          ${[-34, -18, 18, 34].map((x) => `<rect x="${x - 2.5}" y="12" width="5" height="40" fill="#FFE9B8"/>`).join("")}
        </g>
        ${[[20, 70], [122, 64]].map(([x, y], i) => `<g class="spark" style="animation-delay:-${i * 0.8}s"><circle cx="${x}" cy="${y}" r="9" fill="#FFE9B8"/><rect x="${x - 6}" y="${y - 13}" width="12" height="4" fill="#D8343A"/></g>`).join("")}
        <g class="sway" style="animation-delay:-1.1s"><path d="M150,170 V130 M150,146 q-12 -8 -14 -22 M150,138 q12 -8 12 -22" fill="none" stroke="#FF7A59" stroke-width="6" stroke-linecap="round"/></g>`,
      right: `
        <path d="M0,180 V168 C80,154 170,150 260,160 V180 Z" fill="#E9D7A0"/>
        <g transform="translate(150 96)">
          <path d="M-46 -30 h92" stroke="#D8343A" stroke-width="9" stroke-linecap="round"/>
          <path d="M-38 -18 h76" stroke="#D8343A" stroke-width="6"/>
          <path d="M-30 -30 v100 M30 -30 v100" stroke="#D8343A" stroke-width="8"/>
        </g>
        <g class="sway" style="animation-delay:-2.2s">${[0, 1, 2, 3].map((i) => `<path d="M${40 + i * 9},170 q${(i - 1.5) * 6},-30 ${(i - 1.5) * 10},-52" fill="none" stroke="#3FB07E" stroke-width="5" stroke-linecap="round"/>`).join("")}</g>
        <path d="M206,168 l5,-12 l5,12 l13,1 l-10,8 l4,12 l-12,-7 l-12,7 l4,-12 l-10,-8 Z" fill="#F2C14E"/>
        ${[[200, 40], [60, 30], [236, 90]].map(([x, y]) => `<circle class="spark" style="animation-delay:-${(x % 5) * 0.6}s" cx="${x}" cy="${y}" r="2.5" fill="#FFE08A"/>`).join("")}`,
    },
  }[seaId][side];
  return `<svg viewBox="0 0 260 180" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${art}</svg>`;
}

// ---------- 海のえらび方（上のバー） ----------

function renderSeas(stats) {
  const box = document.getElementById("seas");
  const money = typeof window.money === "function" ? window.money() : stats.totalValue + stats.sold + stats.gateEarned - stats.spent; // 所持金はどこでも同じ計算（売上・入館料もふくむ）
  // ボタンは作り直さずに中身だけ変える（ピルが閉じるアニメーションが途切れないように）
  if (box.children.length !== SEAS.length) {
    box.innerHTML = SEAS.map((sea) => `<button type="button" class="sea" data-sea="${sea.id}" style="--sea:${sea.color}"></button>`).join("");
  }
  // 泡の出る順番：今の海から近い順に開き、遠い順に閉じる
  const cur = Math.max(0, SEAS.findIndex((s) => s.id === stats.sea));
  SEAS.forEach((sea, n) => {
    const el = box.children[n];
    const dist = Math.abs(n - cur);
    el.style.setProperty("--do", dist * 70 + "ms");
    el.style.setProperty("--dc", (SEAS.length - 1 - dist) * 45 + "ms");
    el.style.setProperty("--ph", n * -0.7 + "s");
    const open = stats.seas.includes(sea.id);
    const current = stats.sea === sea.id;
    const missing = open ? [] : seaMissing(sea);
    const can = !open && !missing.length && money >= sea.price;
    el.className = `sea${current ? " is-current" : ""}${open ? "" : " is-locked"}${can ? " is-buyable" : ""}`;
    el.setAttribute("aria-pressed", current);
    el.title = sea.name + _t("（{x}）", { x: sea.sub }) + (open ? "" : missing.length ? _t("：前の海の魚をあと {n} 種類", { n: missing.length }) : _t("：{p}で開放", { p: yen(sea.price) }));
    el.innerHTML = `<i></i><span>${sea.name}</span>${current ? `<svg class="sea__chev" viewBox="0 0 16 16" aria-hidden="true"><path d="M6 4l4 4-4 4"/></svg>` : ""}${open ? "" : `<small><svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="7" width="10" height="8" rx="1.5"/><path d="M5 7V5a3 3 0 0 1 6 0v2"/></svg><b class="p-long">${yen(sea.price)}</b><b class="p-short">${yenShort(sea.price)}</b></small>`}`;
  });
  document.getElementById("money").textContent = yen(money);
  document.body.dataset.sea = stats.sea;
  document.getElementById("decorL").innerHTML = decorSVG(stats.sea, "left");
  document.getElementById("decorR").innerHTML = decorSVG(stats.sea, "right");
}

// 開いたメニュー（ログインなど）は、外をクリックすると閉じる
document.addEventListener("pointerdown", (e) => {
  document.querySelectorAll("details[open]").forEach((d) => {
    if (!d.contains(e.target)) d.removeAttribute("open");
  });
});

// 短い値段（スマホの上のバー用）：20000 → ¥2万
function yenShort(n) {
  if (I18N.lang !== "ja" && n >= 10000) return "¥" + new Intl.NumberFormat(I18N.lang, { notation: "compact", maximumFractionDigits: 1 }).format(n);
  if (n >= 100000000) return "¥" + (n / 100000000).toLocaleString("ja-JP") + "億";
  return n >= 10000 ? "¥" + (n / 10000).toLocaleString("ja-JP") + "万" : yen(n);
}

// ---------- 確認のパネル（ブラウザの confirm の代わり） ----------
// ask({ art, kicker, title, text, domes, ok, cancel, danger, color }) → Promise<true / false>
// ok がないときは「閉じる」だけのお知らせになる

function ask(o) {
  return new Promise((resolve) => {
    const box = document.createElement("div");
    box.className = "ask";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.innerHTML = `
      <div class="ask__card${o.danger ? " is-danger" : ""}" style="${o.color ? `--c:${o.color}` : ""}">
        ${o.art ? `<div class="ask__art">${o.art}</div>` : ""}
        <div class="ask__body">
          ${o.kicker ? `<p class="ask__kicker">${o.kicker}</p>` : ""}
          <h2 class="ask__title">${o.title}</h2>
          ${o.text ? `<p class="ask__text">${o.text}</p>` : ""}
          ${o.domes ? `<ul class="ask__domes">${o.domes.map((d, i) => `<li style="--i:${i}"><b>${d.big}</b><span>${d.label}</span></li>`).join("")}</ul>` : ""}
          <div class="ask__btns">
            <button type="button" class="ask__no" data-ans="0">${o.cancel || (o.ok ? _t("やめる") : _t("閉じる"))}</button>
            ${o.ok ? `<button type="button" class="ask__yes" data-ans="1">${o.ok}</button>` : ""}
          </div>
        </div>
      </div>`;
    const done = (v) => {
      removeEventListener("keydown", key, true);
      box.classList.add("is-leaving");
      setTimeout(() => box.remove(), 250);
      resolve(v);
    };
    const key = (e) => {
      if (e.key === "Escape") { e.stopPropagation(); done(false); }
    };
    box.addEventListener("click", (e) => {
      const b = e.target.closest("[data-ans]");
      if (b) done(b.dataset.ans === "1");
      else if (e.target === box) done(false);
    });
    addEventListener("keydown", key, true);
    document.body.appendChild(box);
    (box.querySelector(".ask__yes") || box.querySelector(".ask__no")).focus();
  });
}

// 新しい海の紹介
const SEA_INTRO = {
  kuroshio: _t("あたたかい黒潮が流れる外洋へ。速く泳ぐ回遊魚や、見上げるほどの大物が待っている。"),
  sango: _t("色とりどりのサンゴ礁へ。南の海の、あざやかな魚たちに出会える。"),
  shinkai: _t("光のとどかない海の底へ。だれも見たことのない、ふしぎな魚たちが眠っている…"),
  ryugu: _t("昔話に出てくる、竜宮城の海へ。伝説の生きものたちと、ずっと会いたかっただれかが待っている。"),
};

// 海ごとのしかけ（ミニゲーム）。図鑑・遊び方でも使う
const SEA_RULE = {
  port: { name: _t("引き波"), text: _t("ときどき船が通り、波の輪が円を横に押す。") },
  kuroshio: { name: _t("潮流"), text: _t("ときどき潮流が起き、その回は最後まで円がとても速くなる。") },
  sango: { name: _t("影の泡"), text: _t("アタリのあと、影の泡が円のまわりを回る。全部クリックするまでゲージは 50% まで。") },
  shinkai: { name: _t("まっくら"), text: _t("見えるのはカーソルのまわりだけ。アンコウの光にまどわされないで。") },
  ryugu: { name: _t("海坊主"), text: _t("ほかの海のしかけが出ることも。海坊主が目を開ききる前に、目をタップ！見つかると魚が逃げる。") },
};

function seaAsk(sea, money) {
  const fish = fishData.filter((f) => f.sea === sea.id && !f.grandpa); // おじいちゃんはひみつ
  const short = sea.price - money;
  const missing = seaMissing(sea);
  const art = `
    <div class="seaart" style="--sea:${sea.color}">
      <div class="seaart__l">${decorSVG(sea.id, "left")}</div>
      <div class="seaart__r">${decorSVG(sea.id, "right")}</div>
      <div class="seaart__fish">${fish.slice(0, 3).map((f, i) => `<span style="--i:${i}">${fishSVG(f)}</span>`).join("")}</div>
    </div>`;
  return ask({
    art,
    color: sea.color,
    kicker: _t("新しい海"),
    title: `${sea.name}<small>${sea.sub}</small>`,
    text: (SEA_INTRO[sea.id] || "") + (SEA_RULE[sea.id] ? `<span class="ask__rule"><b>${_t("この海のしかけ：{x}", { x: SEA_RULE[sea.id].name })}</b>${SEA_RULE[sea.id].text}</span>` : ""),
    domes: [
      { big: `${fish.length}<small>${_t("種")}</small>`, label: _t("まだ見ぬ魚") },
      { big: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 15l7-7 7 7"/><path d="M5 21l7-7 7 7" opacity=".55"/></svg>`, label: _t("魚の値打ち") },
    ],
    ok: short > 0 || missing.length ? null : _t("{p} で開放する", { p: yen(sea.price) }),
    cancel: missing.length ? _t("{sea}の魚を、あと {n} 種類釣ろう！", { sea: SEAS[SEAS.indexOf(sea) - 1].name, n: missing.length })
      : short > 0 ? _t("あと {p}。もっと釣ろう！", { p: yen(short) }) : _t("あとで"),
  });
}
