// 表示処理：イラスト、結果、図鑑（HUD）、メッセージ

// ---------- イラスト（SVG） ----------

let svgCount = 0;

// 黒目に class="pupil" をつける（水族館で目を動かすため）
function fishSVG(fish) {
  return fishSVGraw(fish).replace(/<circle ([^>]*?)r="([\d.]+)" fill="#1d2a30"\/>/g,
    (m, attrs, r) => `<circle class="pupil" style="--m:${(r * 0.7).toFixed(2)}" ${attrs}r="${r}" fill="#1d2a30"/>`);
}

function fishSVGraw(fish) {
  const a = fish.art;
  const uid = "f" + (svgCount++);
  if (a.shape === "mola") return molaSVG(a, uid);
  if (a.shape === "ribbon") return ribbonSVG(a, uid);
  if (a.shape === "flat") return flatSVG(a, uid);
  if (a.shape === "puffer") return pufferSVG(a, uid);
  if (a.shape === "box") return boxSVG(a, uid);
  if (a.shape === "moorish") return moorishSVG(a, uid);
  if (a.shape === "manta") return mantaSVG(a, uid);
  if (a.shape === "shark") return sharkSVG(a, uid);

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
  ${fins}
  <path d="${tail}" fill="${a.tailColor || a.fin}" ${a.edge ? `stroke="${a.edge}" stroke-width="2.5"` : ""}/>
  <path d="${body}" fill="url(#${uid}g)" ${a.edge ? `stroke="${a.edge}" stroke-width="2.5"` : ""}/>
  <g clip-path="url(#${uid}c)">${marks(a, x0, x1, hh, y)}</g>
  <path d="M${x0 + 40},${y - hh * 0.6} Q${x0 + 50},${y} ${x0 + 40},${y + hh * 0.6}" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="2"/>
  <ellipse cx="${x0 + 60}" cy="${y + hh * 0.3}" rx="14" ry="6" fill="${a.fin}" opacity=".85" transform="rotate(18 ${x0 + 60} ${y + hh * 0.3})"/>
  <circle cx="${ex}" cy="${ey}" r="${eyeR}" fill="#fff"/>
  <circle cx="${ex + 1}" cy="${ey}" r="${eyeR * 0.55}" fill="#1d2a30"/>
  <path d="M${x0 + 1},${y + 3} q6,3 11,1" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="1.6" stroke-linecap="round"/>
  ${deepExtras(a, x0, hh, y)}
</svg>`;
}

// 深海の魚：きば・ちょうちん・すきとおった頭
function deepExtras(a, x0, hh, y) {
  let s = "";
  if (a.fangs) {
    s += `<path d="M${x0 + 3},${y + 1} l3,8 l3,-8 Z M${x0 + 10},${y + 2} l3,7 l3,-7 Z M${x0 + 6},${y + 4} l3,-8 l3,8 Z" fill="#F4F7F9"/>`;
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
  <ellipse cx="116" cy="70" rx="92" ry="52" fill="${a.fin}" opacity=".75"/>
  <path d="M196,70 l30,-26 q-8,26 0,52 Z" fill="${a.fin}"/>
  <ellipse cx="114" cy="70" rx="82" ry="42" fill="url(#${uid}g)"/>
  ${[[80, 58, 8], [120, 80, 10], [150, 60, 7], [100, 88, 6], [168, 78, 6], [135, 50, 5]]
    .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="rgba(40,30,20,.22)"/><circle cx="${x}" cy="${y}" r="${r * 0.4}" fill="rgba(255,255,255,.25)"/>`).join("")}
  <path d="M60,48 Q66,70 60,92" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="2"/>
  <circle cx="46" cy="56" r="6" fill="#fff"/><circle cx="47" cy="56" r="3.4" fill="#1d2a30"/>
  <circle cx="56" cy="46" r="5.5" fill="#fff"/><circle cx="57" cy="46" r="3.1" fill="#1d2a30"/>
  <path d="M34,74 q8,6 16,2" fill="none" stroke="rgba(0,0,0,.4)" stroke-width="2" stroke-linecap="round"/>
</svg>`;
}

function molaSVG(a, uid) {
  return `
<svg viewBox="0 0 240 140" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs><linearGradient id="${uid}g" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${a.top}"/><stop offset="1" stop-color="${a.belly}"/></linearGradient></defs>
  <path d="M150,30 Q160,-6 176,4 Q168,22 160,40 Z" fill="${a.fin}"/>
  <path d="M150,110 Q160,146 176,136 Q168,118 160,100 Z" fill="${a.fin}"/>
  <path d="M60,70 C60,22 110,14 150,24 L168,40 Q182,70 168,100 L150,116 C110,126 60,118 60,70 Z" fill="url(#${uid}g)"/>
  <path d="M166,36 q16,6 16,12 q-8,6 2,12 q-10,6 0,12 q-10,6 2,12 q-6,8 -20,14" fill="${a.fin}"/>
  <path d="M92,44 Q98,70 92,96" fill="none" stroke="rgba(0,0,0,.15)" stroke-width="2"/>
  <ellipse cx="104" cy="72" rx="9" ry="5" fill="${a.fin}" transform="rotate(-20 104 72)"/>
  <circle cx="80" cy="60" r="6.5" fill="#fff"/><circle cx="81" cy="60" r="3.6" fill="#1d2a30"/>
  <path d="M62,74 q4,4 8,1" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="2" stroke-linecap="round"/>
</svg>`;
}

function ribbonSVG(a, uid) {
  return `
<svg viewBox="0 0 240 140" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs><linearGradient id="${uid}g" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${a.top}"/><stop offset="1" stop-color="${a.belly}"/></linearGradient></defs>
  <path d="M20,56 Q40,34 60,40 Q100,52 140,40 Q180,28 230,52" fill="none" stroke="${a.fin}" stroke-width="7" stroke-dasharray="2 3"/>
  <path d="M26,40 L22,10 M32,40 L36,12 M38,42 L48,16" stroke="${a.fin}" stroke-width="3.5" stroke-linecap="round"/>
  <path d="M14,66 Q40,44 70,52 Q105,62 140,50 Q180,38 234,60 Q182,52 140,64 Q104,78 70,70 Q40,64 22,80 Q8,76 14,66 Z" fill="url(#${uid}g)"/>
  ${[50, 80, 110, 140, 170, 200].map((x, i) => `<path d="M${x},${58 + (i % 2) * 2} l6,8" stroke="rgba(40,60,80,.35)" stroke-width="2"/>`).join("")}
  <path d="M60,74 Q50,100 44,118" fill="none" stroke="${a.fin}" stroke-width="3"/>
  <circle cx="28" cy="66" r="4.5" fill="#fff"/><circle cx="28.5" cy="66" r="2.6" fill="#1d2a30"/>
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
  ${spines}
  <path d="M154,70 l26,-16 q-6,16 0,32 Z" fill="${a.fin}"/>
  <circle cx="112" cy="70" r="46" fill="url(#${uid}g)"/>${dots}
  ${eye(84, 58, 8)}
  <path d="M68,74 q6,4 10,0" fill="none" stroke="rgba(0,0,0,.4)" stroke-width="2.5" stroke-linecap="round"/>
</svg>`;
}

function boxSVG(a, uid) {
  let dots = "";
  for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) {
    if ((r + c) % 2) continue;
    dots += `<circle cx="${80 + c * 16 + (r % 2) * 4}" cy="${46 + r * 16}" r="3.6" fill="#1B1B1B"/>`;
  }
  return `${svgHead(a, uid)}
  <path d="M168,70 q24,-26 26,0 q-2,26 -26,0 Z" fill="${a.fin}"/>
  <path d="M138,40 q10,-14 18,-4 l-8,10 Z" fill="${a.fin}"/>
  <rect x="56" y="34" width="116" height="74" rx="22" fill="url(#${uid}g)"/>${dots}
  <ellipse cx="98" cy="84" rx="10" ry="5" fill="${a.fin}" transform="rotate(20 98 84)"/>
  <circle cx="74" cy="52" r="8" fill="#fff"/><circle cx="75" cy="52" r="4.5" fill="#1d2a30"/>
  <ellipse cx="54" cy="82" rx="5" ry="4" fill="#E58F00"/>
</svg>`;
}

function moorishSVG(a, uid) {
  const body = "M52,72 L72,62 Q92,24 128,22 Q172,30 178,70 Q172,112 128,118 Q92,116 72,82 Z";
  return `${svgHead(a, uid)}
  <defs><clipPath id="${uid}c"><path d="${body}"/></clipPath></defs>
  <path d="M118,26 C150,-4 196,6 226,34 C192,18 156,18 126,36 Z" fill="#F6F6F6" stroke="#9AA4AA" stroke-width="1.2"/>
  <path d="M176,70 l20,-14 v28 Z" fill="#1B1B1B"/><path d="M196,56 v28" stroke="#fff" stroke-width="3"/>
  <path d="${body}" fill="#FAFAFA"/>
  <g clip-path="url(#${uid}c)">
    <rect x="86" y="0" width="26" height="140" fill="#1B1B1B"/>
    <rect x="126" y="0" width="22" height="140" fill="${a.top}"/>
    <rect x="148" y="0" width="12" height="140" fill="#1B1B1B"/>
    <rect x="160" y="0" width="30" height="140" fill="${a.top}" opacity=".6"/>
  </g>
  <path d="M60,66 q-6,-6 -2,-12 q10,2 14,8 Z" fill="${a.top}"/>
  ${eye(80, 60, 5)}
</svg>`;
}

function mantaSVG(a, uid) {
  return `${svgHead(a, uid)}
  <path d="M120,30 C150,30 190,46 232,84 C196,80 170,92 150,104 C138,110 128,112 120,112 C112,112 102,110 90,104 C70,92 44,80 8,84 C50,46 90,30 120,30 Z" fill="url(#${uid}g)"/>
  <path d="M120,112 Q122,128 132,138" fill="none" stroke="${a.top}" stroke-width="3"/>
  <path d="M100,32 q-14,-2 -16,10 q8,-2 14,2 Z M140,32 q14,-2 16,10 q-8,-2 -14,2 Z" fill="${a.fin}"/>
  <path d="M86,56 q14,-6 20,6 q-12,4 -20,-6 Z M154,56 q-14,-6 -20,6 q12,4 20,-6 Z" fill="#E8EDF2" opacity=".9"/>
  <circle cx="96" cy="44" r="3.5" fill="#E8EDF2"/><circle cx="144" cy="44" r="3.5" fill="#E8EDF2"/>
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
  <path d="M196,62 L232,26 L222,66 L232,96 L196,74 Z" fill="${a.fin}"/>
  <path d="M110,42 L132,12 L146,46 Z M160,52 l8,-12 l6,14 Z" fill="${a.fin}"/>
  <path d="M70,86 L56,116 L96,90 Z" fill="${a.fin}"/>
  <path d="M14,66 C16,48 40,40 90,40 C140,40 180,52 198,62 L198,74 C180,84 140,92 90,94 C40,94 16,86 14,66 Z" fill="url(#${uid}g)"/>
  <g clip-path="url(#${uid}c)">${spots}<rect x="0" y="78" width="240" height="30" fill="${a.belly}" opacity=".85"/></g>
  <path d="M15,70 q26,6 52,2" fill="none" stroke="#1d2a30" stroke-width="2.5" stroke-linecap="round"/>
  <path d="M46,52 v18 M52,52 v18 M58,52 v18" stroke="rgba(0,0,0,.18)" stroke-width="1.5"/>
  ${snout}
  ${eye(30, 60, 3)}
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
  const t = had.map((n, i) => (n ? SIZES[i].name + n : "")).filter(Boolean).join("・");
  return t || `<span class="result__new">はじめて！</span>`;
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
  const sc = info.sizeClass;
  box.className = "result" + (junk ? " result--junk" : " result--" + fish.rarity.toLowerCase()) + (sc === 4 ? " result--nushi" : "");
  box.innerHTML = `
    <p class="result__kicker">${junk ? "…………がらくた" : rar.label + "　" + stars(fish.rarity)}</p>
    ${sc != null ? `<p class="size-tag size-tag--${sc}">${sc === 4 ? "ヌシ！ とても大きい！" : SIZES[sc].name + "サイズ"}</p>` : ""}
    <div class="result__art">${junk ? junkSVG(fish.id) : fishSVG(fish)}</div>
    <h2 class="result__name">${fish.name}</h2>
    ${junk ? `<p class="result__note">${fish.note}</p>` : `<p class="result__latin">${fish.latin}</p>`}
    <dl class="result__data">
      ${info.size ? `<div><dt>サイズ</dt><dd>${info.size} cm${sc != null ? `<small>（${SIZES[sc].name}）</small>` : ""}</dd></div>` : ""}
      ${info.value != null ? `<div><dt>価値</dt><dd>${yen(info.value)}</dd></div>` : ""}
      ${info.had ? `<div><dt>持っている</dt><dd>${hadText(info.had)}</dd></div>` : `<div><dt>獲得数</dt><dd>${count} ${junk ? "個" : "匹"}</dd></div>`}
      ${info.perfects != null ? `<div><dt>PERFECT</dt><dd>${info.perfects}</dd></div>` : ""}
    </dl>
    <div class="result__btns">
      <button type="button" class="btn" data-action="again">もう一度釣る</button>
      ${sc != null && !junk ? `<button type="button" class="btn btn--sell" data-sell-now="${fish.id}:${sc}">売る ${yen(sellPrice(fish.id, sc))}</button>` : ""}
    </div>`;
  box.hidden = false;
}

// ---------- 図鑑・合計・発見数 ----------

function renderCollection(catches, onSelect) {
  let total = 0;
  let found = 0;
  fishData.forEach((f) => {
    const n = catches[f.id] || 0;
    total += n;
    if (n > 0) found++;
  });
  document.getElementById("total").textContent = total;
  document.getElementById("found").textContent = `${found} / ${fishData.length}`;
  if (typeof stats !== "undefined") {
    document.getElementById("value").textContent = yen(stats.totalValue);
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
    el.title = `${sea.name}（${sea.sub}）${open ? "" : missing.length ? `：前の海の魚をあと ${missing.length} 種類` : "：" + yen(sea.price) + "で開放"}`;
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
            <button type="button" class="ask__no" data-ans="0">${o.cancel || (o.ok ? "やめる" : "閉じる")}</button>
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
  kuroshio: "あたたかい黒潮が流れる外洋へ。速く泳ぐ回遊魚や、見上げるほどの大物が待っている。",
  sango: "色とりどりのサンゴ礁へ。南の海の、あざやかな魚たちに出会える。",
  shinkai: "光のとどかない海の底へ。だれも見たことのない、ふしぎな魚たちが眠っている…",
};

// 海ごとのしかけ（ミニゲーム）。図鑑・遊び方でも使う
const SEA_RULE = {
  port: { name: "引き波", text: "ときどき船が通り、波の輪が円を横に押す。" },
  kuroshio: { name: "潮流", text: "ときどき潮流が起き、その回は最後まで円がとても速くなる。そのかわりレア以上 +20%。" },
  sango: { name: "影の泡", text: "アタリのあと、影の泡が円のまわりを回る。全部クリックするまでゲージは 50% まで。" },
  shinkai: { name: "まっくら", text: "見えるのはカーソルのまわりだけ。アンコウの光にまどわされないで。" },
};

function seaAsk(sea, money) {
  const fish = fishData.filter((f) => f.sea === sea.id);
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
    kicker: "新しい海",
    title: `${sea.name}<small>${sea.sub}</small>`,
    text: (SEA_INTRO[sea.id] || "") + (SEA_RULE[sea.id] ? `<span class="ask__rule"><b>この海のしかけ：${SEA_RULE[sea.id].name}</b>${SEA_RULE[sea.id].text}</span>` : ""),
    domes: [
      { big: `${fish.length}<small>種</small>`, label: "まだ見ぬ魚" },
      { big: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 15l7-7 7 7"/><path d="M5 21l7-7 7 7" opacity=".55"/></svg>`, label: "魚の値打ち" },
    ],
    ok: short > 0 || missing.length ? null : `${yen(sea.price)} で開放する`,
    cancel: missing.length ? `${SEAS[SEAS.indexOf(sea) - 1].name}の魚を、あと ${missing.length} 種類釣ろう！`
      : short > 0 ? `あと ${yen(short)}。もっと釣ろう！` : "あとで",
  });
}
