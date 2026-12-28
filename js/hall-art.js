// 廊下の絵：お客さん・スタッフ・お店・季節のかざり・水槽の床。動きは js/hall.js
// （水槽の床 floorSVG は、大きい水槽 js/aquarium.js でも使う）

const HallArt = (() => {
  const INK = "#1D3A5F";

  // ---------- 水槽の床 ----------
  const FLOOR_MIN = 64;   // 飾りはこれより上に置けない（砂だなの上の線）
  const FLOOR = {
    port:     { back: "#9DB4C2", front: "#7893A6", terr: "#DCC796", sand: "#E8D3A2", sand2: "#D4B475" },
    kuroshio: { back: "#56789B", front: "#3B5B80", terr: "#CBC4A8", sand: "#E0DAC2", sand2: "#BFB698" },
    sango:    { back: "#E9B3A8", front: "#D9928A", terr: "#F1E3CC", sand: "#FAF1E2", sand2: "#E9D6B8" },
    shinkai:  { back: "#22324D", front: "#16233A", terr: "#2B3C5A", sand: "#374A6A", sand2: "#25344F" },
    ryugu:    { back: "#4E9A86", front: "#357A68", terr: "#D9CFA2", sand: "#E8DEB2", sand2: "#CDBE87" },
  };
  // x は 0〜1000 で書いて、横長（1600）に広げる
  const wide = (d) => d.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g, (m, x, y) => `${Math.round(x * 1.6)},${y}`);
  const FLOOR_PATHS = {
    back: wide("M0,540 Q40,400 120,470 Q180,340 260,450 Q320,400 380,480 Q450,330 540,440 Q620,360 690,460 Q760,390 830,470 Q900,350 1000,450 L1000,780 L0,780 Z"),
    front: wide("M0,610 Q70,540 150,585 Q220,530 300,590 Q370,560 430,615 L560,615 Q620,550 700,592 Q780,540 860,600 Q930,560 1000,592 L1000,800 L0,800 Z"),
    terr: wide("M0,662 C200,628 380,672 560,642 C740,615 880,655 1000,636 L1000,1000 L0,1000 Z"),
    sand: wide("M0,822 C180,790 340,842 520,806 C700,776 850,826 1000,796 L1000,1000 L0,1000 Z"),
    lines: wide("M60,900 q60,-14 120,-4 M300,915 q80,-16 160,-6 M620,885 q70,-14 140,-2 M820,900 q60,-10 120,0 M180,720 q50,-12 100,-4 M640,690 q60,-10 120,0"),
  };
  function floorExtras(deco) {
    if (deco === "sango") {   // 岩の上の小さなサンゴ
      return [[150, 585, "#FF8FA3"], [300, 590, "#FFB36B"], [700, 592, "#FF8FA3"], [860, 600, "#B98CF0"], [540, 470, "#FFB36B"]].map(([x, y, c]) =>
        `<g transform="translate(${x * 1.6} ${y})" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round"><path d="M0 0 V-34 M0 -18 L-16 -32 M0 -24 L14 -40"/></g>`).join("");
    }
    if (deco === "shinkai") {   // 岩に光る小さな点
      return [[120, 560], [260, 600], [410, 520], [640, 600], [780, 560], [930, 610], [520, 700], [880, 860]].map(([x, y]) =>
        `<circle cx="${x * 1.6}" cy="${y}" r="5" fill="#8FF0E0" opacity=".85"/>`).join("");
    }
    if (deco === "ryugu") {   // 奥の赤い塀（竜宮）
      return `<g transform="translate(${620 * 1.6} 0)"><rect x="0" y="560" width="300" height="100" fill="#C8453A" stroke="#1D3A5F" stroke-opacity=".45" stroke-width="3"/>
        <path d="M-18 562 L318 562 L298 528 L2 528 Z" fill="#2F4F6F"/><path d="M50 575 V660 M125 575 V660 M175 575 V660 M250 575 V660" stroke="#9E2F27" stroke-width="7"/></g>`;
    }
    if (deco === "kuroshio") {   // 奥にゆれる海藻のかげ
      return [[90, 520], [470, 470], [930, 500]].map(([x, y]) =>
        `<path d="M${x * 1.6} 640 q-20 -60 0 -110 q20 -50 0 ${y - 640 + 110}" fill="none" stroke="#2C4C6E" stroke-width="10" stroke-linecap="round" opacity=".7"/>`).join("");
    }
    return "";
  }
  function floorSVG(deco) {
    const c = FLOOR[deco] || FLOOR.port, P = FLOOR_PATHS;
    const edge = `stroke="#1D3A5F" stroke-opacity=".28" stroke-width="2" vector-effect="non-scaling-stroke"`;
    const id = "fl" + deco;
    return `<svg viewBox="0 0 1600 1000" preserveAspectRatio="none" aria-hidden="true">
      <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.sand}"/><stop offset="1" stop-color="${c.sand2}"/></linearGradient></defs>
      <path d="${P.back}" fill="${c.back}" ${edge}/>
      <path d="${P.front}" fill="${c.front}" ${edge}/>
      ${floorExtras(deco)}
      <path d="${P.terr}" fill="${c.terr}" ${edge}/>
      <path d="${P.sand}" fill="url(#${id})" ${edge}/>
      <path d="${P.lines}" fill="none" stroke="rgba(255,255,255,.3)" stroke-width="3" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
    </svg>`;
  }

  // ---------- ふつうのお客さん ----------
  const V_COLS = ["#2BA3AA", "#FF7A59", "#F5B82E", "#6C8FA8", "#FF6F9E", "#7ED6A7", "#9A8BE0"];
  const V_SKIN = ["#F2D2B0", "#E0B48C", "#C8956B"];
  const V_HAIR = ["#4A3428", "#2B2420", "#8A5A3A", "#D9D2C5"];
  const VI = 'stroke="#1D3A5F" stroke-width="1.6" stroke-linejoin="round"';
  // おもしろいお客さん：4人に1人くらい。体（s）・顔（fr）・うしろ姿（bk）
  const vEyes = (y = 14, a = 17, b = 23) => `<circle cx="${a}" cy="${y}" r="1.3" fill="#1D3A5F"/><circle cx="${b}" cy="${y}" r="1.3" fill="#1D3A5F"/>`;
  const vLegs = (c = "#36506E") => `<g class="v-legs"><rect class="v-l" x="13" y="44" width="6" height="13" rx="3" fill="${c}" ${VI}/><rect class="v-r" x="21" y="44" width="6" height="13" rx="3" fill="${c}" ${VI}/></g>`;
  const vBody = (c) => `<rect x="9" y="22" width="22" height="25" rx="9" fill="${c}" ${VI}/>`;
  const OCTO = `<g class="v-ten"><path d="M10 9 Q8 14 6 17 M14 10 Q13 15 11 18 M26 10 Q27 15 29 18 M30 9 Q32 14 34 17" fill="none" stroke="#E2504A" stroke-width="2.6" stroke-linecap="round"/></g><path d="M9 10 Q9 -3 20 -3 Q31 -3 31 10 Q20 13 9 10Z" fill="#FF5C57" ${VI}/>`;
  const ALIEN = `<path d="M14 4 Q10 -2 8 -4 M26 4 Q30 -2 32 -4" fill="none" stroke="#1D3A5F" stroke-width="1.6"/><circle cx="8" cy="-4" r="2.2" fill="#F5B82E" ${VI}/><circle cx="32" cy="-4" r="2.2" fill="#F5B82E" ${VI}/>`;
  const ANT = `<path d="M20 4 V-2" stroke="#1D3A5F" stroke-width="1.6"/><circle class="v-ant" cx="20" cy="-3" r="2.4" fill="#FF7A59" ${VI}/>`;
  const FISHHEAD = (c) => `<path d="M6 14 Q12 0 26 4 Q34 7 34 14 Q34 21 26 24 Q12 28 6 14Z" fill="${c}" ${VI}/>`;
  const SHARKHOOD = (c) => `<path d="M20 -6 L25 4 L15 4Z" fill="${c}" ${VI}/><path d="M8 18 Q6 3 20 3 Q34 3 32 18 Q32 25 20 25 Q8 25 8 18Z" fill="${c}" ${VI}/>`;
  const V_FUNNY = [
    { s: vLegs() + vBody("#2BA3AA"), // 魚かぶり
      fr: FISHHEAD("#FF8A4C") + `<path d="M6 14 L0 8 L1 20Z" fill="#FF8A4C" ${VI}/><circle cx="26" cy="11" r="3.6" fill="#fff" ${VI}/><circle cx="27" cy="11" r="1.5" fill="#1D3A5F"/><path d="M31 17 Q28 19 26 17" fill="none" ${VI}/><path d="M15 6 Q18 14 15 22" fill="none" stroke="#1D3A5F" stroke-width="1.2"/>`,
      bk: FISHHEAD("#E8733A") + `<path d="M14 4 Q20 -3 27 4" fill="#FF8A4C" ${VI}/>` },
    { s: vLegs("#5B6B7A") + vBody("#8A97A3"), // 潜水士
      fr: `<circle cx="20" cy="13" r="12" fill="#E0A21A" ${VI}/><circle cx="20" cy="13" r="7" fill="#BFE6EE" ${VI}/><circle cx="20" cy="13" r="5" fill="#F2D2B0"/>${vEyes(12.5, 18, 22)}<path d="M18 15.5 Q20 17 22 15.5" fill="none" stroke="#1D3A5F" stroke-width="1"/><circle cx="9.5" cy="13" r="1.3" fill="#1D3A5F"/><circle cx="30.5" cy="13" r="1.3" fill="#1D3A5F"/><circle cx="20" cy="2.5" r="1.3" fill="#1D3A5F"/>`,
      bk: `<circle cx="20" cy="13" r="12" fill="#C98A12" ${VI}/><circle cx="20" cy="13" r="4" fill="#E0A21A" ${VI}/><path d="M20 25 Q30 30 28 40" fill="none" stroke="#1D3A5F" stroke-width="2"/>` },
    { s: vLegs() + vBody("#F5B82E"), // タコぼうし
      fr: `<circle cx="20" cy="15" r="8.5" fill="#E0B48C" ${VI}/>${vEyes(16)}<path d="M18 19 Q20 20.5 22 19" fill="none" stroke="#1D3A5F" stroke-width="1"/>${OCTO}<circle cx="16" cy="4" r="2" fill="#fff" ${VI}/><circle cx="24" cy="4" r="2" fill="#fff" ${VI}/><circle cx="16.5" cy="4.3" r=".9" fill="#1D3A5F"/><circle cx="24.5" cy="4.3" r=".9" fill="#1D3A5F"/>`,
      bk: `<circle cx="20" cy="15" r="8.5" fill="#4A3428" ${VI}/>${OCTO}` },
    { s: vLegs() + vBody("#9A8BE0"), // アフロ
      fr: `<circle cx="20" cy="9" r="15" fill="#FF6F9E" ${VI}/><circle cx="8" cy="6" r="2" fill="#E0507F"/><circle cx="30" cy="3" r="2.4" fill="#E0507F"/><circle cx="22" cy="-2" r="1.8" fill="#E0507F"/><circle cx="20" cy="15" r="7.5" fill="#C8956B" ${VI}/>${vEyes(15)}<path d="M17 18 Q20 20.5 23 18" fill="none" stroke="#1D3A5F" stroke-width="1"/>`,
      bk: `<circle cx="20" cy="9" r="15" fill="#FF6F9E" ${VI}/><circle cx="12" cy="12" r="2.4" fill="#E0507F"/><circle cx="27" cy="6" r="2" fill="#E0507F"/><circle cx="18" cy="2" r="1.8" fill="#E0507F"/>` },
    { s: vLegs("#7C8C9C") + vBody("#B9C6D2"), // ロボット
      fr: `${ANT}<rect x="9" y="4" width="22" height="17" rx="4" fill="#D7E1EA" ${VI}/><rect x="12" y="8" width="16" height="7" rx="2" fill="#1D3A5F"/><circle cx="16" cy="11.5" r="1.8" fill="#7EF0E0"/><circle cx="24" cy="11.5" r="1.8" fill="#7EF0E0"/><path d="M15 18 H25" stroke="#1D3A5F" stroke-width="1.4" stroke-dasharray="2 1.5"/>`,
      bk: `${ANT}<rect x="9" y="4" width="22" height="17" rx="4" fill="#B9C6D2" ${VI}/><circle cx="14" cy="9" r="1.2" fill="#1D3A5F"/><circle cx="26" cy="9" r="1.2" fill="#1D3A5F"/><rect x="15" y="12" width="10" height="5" rx="1.5" fill="#D7E1EA" ${VI}/>` },
    { s: vLegs("#4E8A5C") + vBody("#7ED6A7"), // うちゅうじん
      fr: `${ALIEN}<ellipse cx="20" cy="12" rx="12" ry="11" fill="#8BE08F" ${VI}/><ellipse cx="15" cy="13" rx="3.6" ry="4.6" fill="#1D3A5F" transform="rotate(-18 15 13)"/><ellipse cx="25" cy="13" rx="3.6" ry="4.6" fill="#1D3A5F" transform="rotate(18 25 13)"/><circle cx="14" cy="11.5" r="1" fill="#fff"/><circle cx="24" cy="11.5" r="1" fill="#fff"/><path d="M18.5 19.5 Q20 20.5 21.5 19.5" fill="none" stroke="#1D3A5F" stroke-width="1"/>`,
      bk: `${ALIEN}<ellipse cx="20" cy="12" rx="12" ry="11" fill="#74C97A" ${VI}/>` },
    { s: vLegs() + vBody("#6C8FA8"), // サメのフード
      fr: SHARKHOOD("#6C8FA8") + `<circle cx="20" cy="15" r="7" fill="#F2D2B0" ${VI}/><path d="M13 10 L15 12 L17 10 L19 12 L21 10 L23 12 L25 10 L27 12" fill="#fff" ${VI}/>${vEyes(15.5)}<circle cx="20" cy="19" r="1.3" fill="#1D3A5F"/>`,
      bk: SHARKHOOD("#5A7C94") + `<path d="M20 4 V24" stroke="#1D3A5F" stroke-width="1"/>` },
    { s: vLegs("#F5B82E") + `<rect x="8" y="20" width="24" height="28" rx="11" fill="#2B3A4F" ${VI}/><ellipse cx="20" cy="35" rx="7.5" ry="11" fill="#F3EDE2"/><path d="M8 26 Q2 33 6 39" fill="#2B3A4F" ${VI}/><path d="M32 26 Q38 33 34 39" fill="#2B3A4F" ${VI}/>`, // ペンギン
      fr: `<circle cx="20" cy="12" r="10.5" fill="#2B3A4F" ${VI}/><ellipse cx="20" cy="15" rx="6.5" ry="6" fill="#F2D2B0" ${VI}/>${vEyes(14)}<path d="M18 18 L22 18 L20 21Z" fill="#F5B82E" ${VI}/>`,
      bk: `<circle cx="20" cy="12" r="10.5" fill="#2B3A4F" ${VI}/><path d="M14 4 Q20 1 26 4" fill="none" stroke="#45597A" stroke-width="1.4"/>` },
  ];
  const isFunny = (k) => (k * 7 + 3) % 4 === 0;
  function personSVG(k, kid) {
    if (isFunny(k)) {
      const f = V_FUNNY[(k * 5 + Math.floor(k / 4)) % V_FUNNY.length];
      return `<svg viewBox="0 0 40 64" aria-hidden="true"><g transform="translate(0 ${kid ? 22 : 8}) scale(${kid ? .72 : 1}) translate(${kid ? 7.8 : 0} 0)">${f.s}<g>${f.fr}</g><g class="v-back">${f.bk}</g></g></svg>`;
    }
    const c = V_COLS[k % V_COLS.length], sk = V_SKIN[k % 3], hr = V_HAIR[k % 4];
    const leg = kid ? 9 : 13, top = kid ? 22 : 8;
    return `<svg viewBox="0 0 40 64" aria-hidden="true"><g transform="translate(0 ${top}) scale(${kid ? .72 : 1}) translate(${kid ? 7.8 : 0} 0)">
      ${k % 5 === 1 && kid ? `<path d="M27 20 L33 2" stroke="#1D3A5F" stroke-width="1.4"/><ellipse cx="34" cy="-4" rx="6" ry="7" fill="#FF6F9E" ${VI}/>` : ""}
      <g class="v-legs"><rect class="v-l" x="13" y="${44 - leg + 13}" width="6" height="${leg}" rx="3" fill="#36506E" ${VI}/><rect class="v-r" x="21" y="${44 - leg + 13}" width="6" height="${leg}" rx="3" fill="#36506E" ${VI}/></g>
      <rect x="9" y="22" width="22" height="${kid ? 26 : 25}" rx="9" fill="${c}" ${VI}/>
      <circle cx="20" cy="14" r="9" fill="${sk}" ${VI}/>
      <path d="M11 13 Q12 4 20 4 Q28 4 29 13 Q24 9 20 9.5 Q15 9 11 13Z" fill="${hr}" ${VI}/>
      <circle class="v-back" cx="20" cy="14" r="9" fill="${hr}" ${VI}/>
      ${k % 6 === 3 && !kid ? `<path d="M9 9 H31 M13 9 Q13 0 20 0 Q27 0 27 9" fill="#F3EDE2" ${VI}/>` : ""}
    </g></svg>`;
  }

  // ---------- 注文をもってくる人たち（名前とせりふは js/hall.js） ----------
  const legs=(c="#36506E")=>`<rect class="v-l" x="13" y="44" width="6" height="13" rx="3" fill="${c}" ${VI}/><rect class="v-r" x="21" y="44" width="6" height="13" rx="3" fill="${c}" ${VI}/>`;
  const body=c=>`<rect x="9" y="22" width="22" height="25" rx="9" fill="${c}" ${VI}/>`;
  const face=(c="#F2D2B0")=>`<circle cx="20" cy="14" r="9" fill="${c}" ${VI}/>`;
  const yeux=(y=14)=>`<circle cx="17" cy="${y}" r="1.3" fill="${INK}"/><circle cx="23" cy="${y}" r="1.3" fill="${INK}"/>`;
  const GUESTS={
   chef:{s:legs("#fff")+body("#fff")+`<path d="M20 24 V45" stroke="${INK}" stroke-width="1"/><rect x="9" y="38" width="22" height="4" fill="#C2185B" ${VI}/>`,
    f:face()+yeux()+`<path d="M15 18 Q20 22 25 18" fill="none" ${VI}/><path d="M11 9 H29 V4 Q31 -4 24 -4 Q20 -8 16 -4 Q9 -4 11 4Z" fill="#fff" ${VI}/><path d="M24 19 q2 3 0 5" stroke="#5FC3CB" stroke-width="1.8" fill="none"/>`},
   sumo:{s:legs("#E0B48C")+`<ellipse cx="20" cy="35" rx="18" ry="14" fill="#F2D2B0" ${VI}/><path d="M4 39 Q20 48 36 39 L35 44 Q20 53 5 44Z" fill="#C2185B" ${VI}/><path d="M13 31 q3 3 6 0 M22 31 q3 3 6 0" fill="none" stroke="${INK}" stroke-width="1.1"/>`,
    f:face()+yeux()+`<path d="M17 18 H23" ${VI}/><path d="M11 11 Q12 4 20 4 Q28 4 29 11 Q20 7 11 11Z" fill="#2B2420" ${VI}/><ellipse cx="20" cy="2" rx="5" ry="3" fill="#2B2420" ${VI}/>`},
   chat:{s:`<path d="M30 45 Q42 44 38 30" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M30 45 Q42 44 38 30" fill="none" stroke="#F0A04B" stroke-width="3.4" stroke-linecap="round"/>`+legs("#F0A04B")+`<rect x="10" y="26" width="20" height="22" rx="9" fill="#F0A04B" ${VI}/><ellipse cx="20" cy="38" rx="6" ry="8" fill="#FFF4E6"/>`,
    f:`<path d="M10 12 L9 1 L17 6Z M30 12 L31 1 L23 6Z" fill="#F0A04B" ${VI}/><ellipse cx="20" cy="15" rx="12" ry="10" fill="#F0A04B" ${VI}/><ellipse cx="15" cy="14" rx="2.2" ry="3" fill="${INK}"/><ellipse cx="25" cy="14" rx="2.2" ry="3" fill="${INK}"/><path d="M17 19 Q18.5 21 20 19 Q21.5 21 23 19 M5 15 L11 16 M5 19 L11 18.5 M35 15 L29 16 M35 19 L29 18.5" fill="none" stroke="${INK}" stroke-width="1.2"/>`},
   fantome:{s:`<path d="M7 52 V18 Q7 3 20 3 Q33 3 33 18 V52 L28.500 47 L24 52 L20 47 L16 52 L11.500 47Z" fill="#EAF3FA" ${VI} opacity=".88"/>`,
    f:`<ellipse cx="15" cy="17" rx="2.4" ry="3.6" fill="${INK}"/><ellipse cx="25" cy="17" rx="2.4" ry="3.6" fill="${INK}"/><ellipse cx="20" cy="25" rx="2.4" ry="3" fill="${INK}"/><path d="M13 3 L20 -3 L27 3" fill="#fff" ${VI}/>`},
   kappa:{s:legs("#6CC79A")+`<path d="M8 24 Q20 18 32 24 L34 48 H6Z" fill="#B9A58A" ${VI}/><path d="M20 24 V48" stroke="${INK}" stroke-width="1.2"/>`,
    f:`<circle cx="20" cy="15" r="9.500" fill="#7ED6A7" ${VI}/><path d="M14 18 L26 18 L20 22Z" fill="#F5B82E" ${VI}/><rect x="11" y="11" width="8" height="5.500" rx="2" fill="${INK}"/><rect x="21" y="11" width="8" height="5.500" rx="2" fill="${INK}"/><path d="M6 7 Q20 2 34 7 L28 6 Q28 -3 20 -3 Q12 -3 12 6Z" fill="#8A6A3A" ${VI}/>`},
   pirate:{s:`<rect class="v-l" x="13" y="44" width="6" height="13" rx="3" fill="#3B4A5C" ${VI}/><path d="M22 44 H27 L25.500 57 H23.500Z" fill="#B9835A" ${VI}/>`+body("#C2504A")+`<path d="M10 30 H30 M10 36 H30" stroke="#fff" stroke-width="2.600"/><rect x="9" y="22" width="22" height="25" rx="9" fill="none" ${VI}/>`,
    f:face("#E0B48C")+`<circle cx="23" cy="14" r="1.300" fill="${INK}"/><circle cx="16.500" cy="14" r="3" fill="${INK}"/><path d="M11 11 L27 17" stroke="${INK}" stroke-width="1.200"/><path d="M13 18 Q20 28 27 18 Q20 21 13 18Z" fill="#2B2420" ${VI}/><path d="M6 8 Q20 -8 34 8 Q20 4 6 8Z" fill="#2B3A4F" ${VI}/><circle cx="20" cy="2" r="2" fill="#fff"/>`},
   photo:{s:legs()+body("#4E8A5C")+`<path d="M12 23 L20 32 L28 23" fill="none" stroke="${INK}" stroke-width="1.300"/>`,
    f:face("#C8956B")+`<path d="M10 16 Q9 3 20 3 Q31 3 30 16 Q28 9 20 8 Q12 9 10 16Z" fill="#2B2420" ${VI}/><rect x="10" y="11" width="20" height="11" rx="2.500" fill="#3B4A5C" ${VI}/><circle cx="20" cy="16.500" r="4" fill="#BFEFF2" ${VI}/><rect x="23" y="8.500" width="5" height="3" fill="#F5B82E" ${VI}/>`},
   star:{s:legs("#C2185B")+`<path d="M11 24 Q20 18 29 24 L34 48 H6Z" fill="#FF6F9E" ${VI}/><path d="M5 26 Q20 32 35 26 Q34 20 20 22 Q6 20 5 26Z" fill="#fff" ${VI}/>`,
    f:`<path d="M8 28 Q6 3 20 3 Q34 3 32 28Z" fill="#F5D76E" ${VI}/>`+face()+`<path d="M10 12 Q20 6 30 12 Q28 3 20 3 Q12 3 10 12Z" fill="#F5D76E" ${VI}/><path d="M11 12 H19 L17.500 17 H12.500Z M21 12 H29 L27.500 17 H22.500Z" fill="${INK}"/><path d="M18 20 Q20 22 22 20Z" fill="#C2185B"/>`},
  };
  const guestSVG = (id) => `<g transform="translate(0 8)">${GUESTS[id].s}${GUESTS[id].f}</g>`;
  // スタッフ：みんな同じ制服（黄色い帽子・青緑の服・エプロン）
  const staff=(sk="#F2D2B0",hr="#4A3428",plus="")=>`<g transform="translate(0 8)">${legs()}${body("#2BA3AA")}<path d="M13 29 H27 V44 Q20 47 13 44Z M15 29 L14 22 M25 29 L26 22" fill="#F3EDE2" ${VI}/><circle cx="20" cy="14" r="9" fill="${sk}" ${VI}/><path d="M11 15 Q9 24 13 24 L13 12Z M29 15 Q31 24 27 24 L27 12Z" fill="${hr}" ${VI}/>${yeux(15)}<path d="M17 19 Q20 21.500 23 19" fill="none" stroke="${INK}" stroke-width="1.200"/><path d="M11 11 Q11 2 20 2 Q29 2 29 11Z" fill="#F5B82E" ${VI}/><path d="M9 11 H31" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>${plus}</g>`;

  // ---------- お店 ----------
  const s = (w = 2.6) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const store=(w,h,c)=>`<path d="M${-w/2-12} ${-h} H${w/2+12} L${w/2+2} ${-h+30} H${-w/2-2}Z" fill="#fff" ${s()}/>${[...Array(5)].map((_,i)=>{const a=-w/2-12+(w+24)/10*(i*2),b=a+(w+24)/10,k=(w+4)/(w+24);return `<path d="M${a} ${-h} H${b} L${b*k} ${-h+30} H${a*k}Z" fill="${c}"/>`}).join("")}<path d="M${-w/2-12} ${-h} H${w/2+12} L${w/2+2} ${-h+30} H${-w/2-2}Z" fill="none" ${s()}/>`;
  const plush=(x,y,c,k=1)=>`<g transform="translate(${x} ${y}) scale(${k})"><path d="M10 0 l10 -8 v16z" fill="${c}" ${s(2)}/><ellipse rx="13" ry="9" fill="${c}" ${s(2)}/><circle cx="-6" cy="-1" r="1.900" fill="${INK}"/><path d="M-9 4 q3 2 5 0" fill="none" ${s(1.300)}/></g>`;
  const cafeSVG=`<rect x="-92" y="-150" width="184" height="150" rx="8" fill="#7A4A34" ${s()}/><rect x="-80" y="-118" width="66" height="44" rx="4" fill="#24476B" ${s()}/><path d="M-72 -106 h30 M-72 -96 h42 M-72 -86 h24" stroke="#F3EDE2" stroke-width="3" stroke-linecap="round"/><path d="M34 -100 H86 M34 -76 H86" ${s(5)}/>${[42,58,74].map((x,i)=>`<path d="M${x-5} -114 h11 v11 h-11z M${x-5} -90 h11 v11 h-11z" fill="${["#FF7A59","#fff","#5BC7CD"][i]}" ${s(1.800)}/>`).join("")}<g class="emp" data-staff="cafe">${staff("#C8956B","#2B2420")}<g class="hold"></g></g><rect x="-100" y="-46" width="200" height="46" rx="6" fill="#B9835A" ${s()}/><rect x="-106" y="-54" width="212" height="13" rx="5" fill="#F3EDE2" ${s()}/><path d="M-92 -54 v-20 q0 -14 20 -14 q20 0 20 14 v20z" fill="#DDF3F5" opacity=".75"/><path d="M-84 -55 q12 -18 24 0z" fill="#FF9EBB" ${s(1.800)}/><path d="M-92 -54 v-20 q0 -14 20 -14 q20 0 20 14 v20z" fill="none" ${s(2)}/><rect x="52" y="-90" width="40" height="36" rx="5" fill="#9FB3C4" ${s()}/><path d="M62 -78 h20 M72 -72 v8" ${s(3)}/><rect x="67" y="-64" width="11" height="10" fill="#fff" ${s(1.600)}/>${store(196,176,"#FF7A59")}<g transform="translate(0 -196)"><circle r="21" fill="#F5B82E" ${s()}/><path d="M-10 -7 h15 v9 q0 6 -7 6 q-8 0 -8 -6z M5 -5 q7 0 0 7" fill="#fff" ${s(2)}/></g>`;
  const boutSVG=`<rect x="-100" y="-160" width="200" height="160" rx="8" fill="#6B5BB5" ${s()}/><rect x="-90" y="-126" width="180" height="74" rx="4" fill="#51439A" ${s(2)}/><path d="M-90 -92 H-28 M34 -92 H90 M-90 -56 H90" ${s(5)}/>${plush(-72,-103,"#FF7A59")}${plush(-44,-103,"#5BC7CD")}${plush(50,-103,"#FF6F9E")}${plush(76,-103,"#F5B82E")}${plush(-70,-67,"#7ED6A7")}<g transform="translate(-42 -61) scale(1.150)"><path d="M-9 0 Q-9 -14 0 -14 Q9 -14 9 0 Q5 5 3 0 Q0 6 -3 0 Q-5 5 -9 0Z" fill="#FF5C57" ${s(1.800)}/><circle cx="-3" cy="-6" r="1.500" fill="${INK}"/><circle cx="3" cy="-6" r="1.500" fill="${INK}"/></g><circle cx="52" cy="-70" r="11" fill="#CDEFF5" ${s(2)}/><path d="M43 -61 h18" ${s(5)}/><path d="M46 -70 q6 -7 11 0 q-5 6 -11 0" fill="#FF7A59"/><g class="emp" data-staff="boutique">${staff("#F2D2B0","#8A5A3A")}<g class="hold"></g></g><rect x="-106" y="-46" width="212" height="46" rx="6" fill="#F3EDE2" ${s()}/><path d="M-106 -24 q13 -10 26.500 0 t26.500 0 t26.500 0 t26.500 0 t26.500 0 t26.500 0 t26.500 0 t26.500 0" fill="none" stroke="#5BC7CD" stroke-width="5"/><rect x="-110" y="-55" width="220" height="13" rx="5" fill="#B9835A" ${s()}/><path d="M52 -55 v-18 h34 v18z M58 -73 l4 -11 h18 l4 11z" fill="#D7E1EA" ${s(2)}/><rect x="62" y="-68" width="14" height="7" fill="#7EF0C0" ${s(1.400)}/>${store(212,186,"#FF6F9E")}<g transform="translate(0 -206)"><path d="M-17 -10 H17 L21 18 H-21Z" fill="#F5B82E" ${s()}/><path d="M-8 -10 q0 -12 8 -12 q8 0 8 12" fill="none" ${s()}/><path d="M-11 4 q9 -9 17 0 q-8 9 -17 0 M5 4 l7 -5 v10z" fill="#fff" ${s(1.600)}/></g><g transform="translate(140 0)"><path d="M0 0 V-96 M-14 0 H14" ${s(5)}/>${[-84,-60,-36].map((y,i)=>`<rect x="-19" y="${y-9}" width="17" height="19" rx="2" fill="${["#BFEFF2","#FFE0B0","#FFD3E2"][i]}" ${s(1.800)}/><rect x="2" y="${y-9}" width="17" height="19" rx="2" fill="${["#FFB7A0","#D9CFFF","#BFF0D0"][i]}" ${s(1.800)}/>`).join("")}</g>`;
  const tactSVG=`<path d="M-128 -46 V-10 A128 34 0 0 0 128 -10 V-46Z" fill="#D8CDB8" ${s()}/><path d="M-128 -28 A128 34 0 0 0 128 -28" fill="none" stroke="#5BC7CD" stroke-width="7"/><ellipse cy="-46" rx="128" ry="34" fill="#F3EDE2" ${s()}/><ellipse cy="-46" rx="112" ry="26" fill="#3EA3B0" ${s()}/><ellipse cy="-41" rx="105" ry="19" fill="#7FD6DB"/><path d="M-60 -48 l6 -11 l6 11 l12 1 l-9 7 l4 10 l-13 -6 l-12 6 l4 -10 l-10 -7z" fill="#FF7A59" ${s(2)}/><g transform="translate(56 -42)"><path d="M0 -14 V10 M-14 -2 H14 M-10 -11 L10 8 M10 -11 L-10 8" ${s(2)}/><circle cy="-2" r="8" fill="#6A4BD6" ${s(2)}/></g><path d="M-6 -36 q10 -11 24 -4 q8 5 0 10 q-14 5 -24 -6" fill="#F0A04B" ${s(2)}/><path d="M-6 -36 l-8 -3 M-5 -33 l-8 3" ${s(2)}/><path d="M-90 -50 q10 -6 20 0 M20 -56 q10 -6 20 0" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  const photSVG=`<rect x="-118" y="-176" width="236" height="176" rx="8" fill="#2C6E9C" ${s()}/><path d="M-118 -70 q15 -14 29.500 0 t29.500 0 t29.500 0 t29.500 0 t29.500 0 t29.500 0 t29.500 0 t29.500 0 V-8 Q118 0 110 0 H-110 Q-118 0 -118 -8Z" fill="#17466E" ${s()}/><circle cx="82" cy="-142" r="17" fill="#FFF1C9" ${s(2)}/><path d="M-72 0 V-84 Q-72 -164 0 -164 Q72 -164 72 -84 V0Z" fill="#1B2A47" ${s()}/><g class="umi-eyes"><circle cx="-25" cy="-118" r="17" fill="#fff" ${s()}/><circle cx="25" cy="-118" r="17" fill="#fff" ${s()}/><circle cx="-22" cy="-114" r="7" fill="${INK}"/><circle cx="22" cy="-114" r="7" fill="${INK}"/></g><circle cy="-60" r="27" fill="#0B1428" ${s(3.500)}/><clipPath id="hole"><circle cy="-60" r="25.500"/></clipPath><g clip-path="url(#hole)"><g class="umi-head"></g></g><path d="M-26 -36 l6 9 l6 -9 M26 -36 l-6 9 l-6 -9" fill="#fff" ${s(1.600)}/><path d="M-72 -34 Q-104 -46 -98 -82 M72 -34 Q104 -46 98 -82" fill="none" stroke="${INK}" stroke-width="19" stroke-linecap="round"/><path d="M-72 -34 Q-104 -46 -98 -82 M72 -34 Q104 -46 98 -82" fill="none" stroke="#1B2A47" stroke-width="14" stroke-linecap="round"/>`;
  const APPAREIL=`<g class="app"><rect x="21" y="11" width="17" height="12" rx="2.500" fill="#3B4A5C" ${VI}/><circle cx="33" cy="17" r="4" fill="#BFEFF2" ${VI}/><rect x="24" y="7" width="7" height="4" fill="#fff" ${VI}/><path d="M29 28 L31 22" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M29 28 L31 22" stroke="#E0B48C" stroke-width="3" stroke-linecap="round"/></g>`;
  const TASSE=`<path d="M10 -31 h10 v7 q0 5 -5 5 q-5 0 -5 -5z M20 -29 q6 0 0 6" fill="#fff" ${s(1.700)}/>`;

  // ---------- 季節：壁の色（wall・op）、ふるもの（pa）、かぶりもの（hats）、かざり（deco）、広間のもの（piece） ----------
  const st=(w=2.4)=>`stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const citr=(r,c="#F0883A")=>`<path d="M0 ${-r} q3 -7 8 -7" fill="none" stroke="#4E8A5C" stroke-width="4" stroke-linecap="round"/><ellipse rx="${r*1.2}" ry="${r}" fill="${c}" ${st()}/><path d="M${-r*.5} ${-r*.85} Q${-r*.95} 0 ${-r*.5} ${r*.85} M${r*.5} ${-r*.85} Q${r*.95} 0 ${r*.5} ${r*.85}" fill="none" stroke="#C2622A" stroke-width="2"/><path d="M${-r*.6} ${-r*.1} l${r*.2} ${-r*.35} l${r*.2} ${r*.35}z M${r*.2} ${-r*.1} l${r*.2} ${-r*.35} l${r*.2} ${r*.35}z M${-r*.6} ${r*.25} q${r*.6} ${r*.5} ${r*1.2} 0 q${-r*.6} ${r*.2} ${-r*1.2} 0z" fill="#FFE07A"/>`;
  const guir=(f,n=58,h=34)=>[...Array(n)].map((_,i)=>{const x=i*100-900;return `<path d="M${x} 40 Q${x+50} ${40+h*1.6} ${x+100} 40" fill="none" stroke="${INK}" stroke-width="2"/>${[.25,.5,.75].map((q,j)=>`<g transform="translate(${x+q*100} ${40+h*(q===.5?.8:.6)})">${f(i*3+j)}</g>`).join("")}`}).join("");
  const FEUILLE="M0 -13 L3 -7 L8 -9 L7 -3 L13 -2 L8 3 L9 7 L3 6 L1 9 L1 14 L-1 14 L-1 9 L-3 6 L-9 7 L-8 3 L-13 -2 L-7 -3 L-8 -9 L-3 -7Z";
  const SEASONS={
   halloween:{wall:"#3A1E52",op:.42,pa:"bat",
    hats:[`<path d="M5 8 Q20 13 35 8 L27 5 Q24 -8 28 -14 Q17 -10 13 5Z" fill="#5B3A86" ${VI}/><path d="M13 4 Q20 7 27 4" stroke="#F0883A" stroke-width="3" fill="none"/>`,
          `<g transform="translate(20 -1) scale(.62)">${citr(16)}</g>`,
          `<path d="M8 8 L10 -5 L16 4 M32 8 L30 -5 L24 4" fill="#D8342B" ${VI}/><path d="M9 7 Q20 0 31 7" fill="none" ${VI}/>`,
          `<path d="M10 24 Q0 34 4 50 L12 46 L20 51 L28 46 L36 50 Q40 34 30 24Z" fill="#7A1F2E" ${VI} opacity=".96"/><path d="M12 24 L10 17 L18 24 M28 24 L30 17 L22 24" fill="#C2185B" ${VI}/>`],
    deco:()=>guir(i=>i%2?`<g transform="scale(.6)">${citr(16)}</g>`:`<path d="M0 0 Q-7 -9 -16 -5 Q-12 -1 -12 5 Q-6 2 0 7 Q6 2 12 5 Q12 -1 16 -5 Q7 -9 0 0Z" fill="#2B2042" stroke="#8E6BB5" stroke-width="1.400"/>`)+[[405,474,20],[650,480,15],[1900,480,22],[2705,482,18]].map(([x,y,r])=>`<g transform="translate(${x} ${y})">${citr(r)}</g>`).join(""),
    piece:`<ellipse cx="0" cy="4" rx="66" ry="10" fill="#0B1A33" opacity=".35"/><path d="M-52 -60 Q-72 0 0 2 Q72 0 52 -60Z" fill="#2B2042" ${st()}/><ellipse cx="0" cy="-60" rx="56" ry="15" fill="#45356A" ${st()}/><ellipse cx="0" cy="-60" rx="46" ry="10" fill="#8BE08F"/><circle cx="-18" cy="-64" r="6" fill="#C9F7B8"/><circle cx="14" cy="-60" r="8" fill="#C9F7B8"/>`},
   noel:{wall:"#1D4A78",op:.3,pa:"neige",
    hats:[`<path d="M9 7 Q10 -9 24 -9 Q34 -8 36 4 Q29 -3 28 7Z" fill="#D8342B" ${VI}/><rect x="7" y="4" width="26" height="6" rx="3" fill="#fff" ${VI}/><circle cx="36" cy="5" r="3.600" fill="#fff" ${VI}/>`,
          `<path d="M13 4 V-6 M13 0 L7 -5 M27 4 V-6 M27 0 L33 -5" fill="none" stroke="#8A5A3A" stroke-width="3" stroke-linecap="round"/><circle cx="20" cy="17.500" r="2.800" fill="#D8342B" ${VI}/>`,
          `<path d="M10 7 Q10 -5 20 -5 Q30 -5 30 7Z" fill="#2BA3AA" ${VI}/><rect x="8" y="4" width="24" height="5" rx="2.500" fill="#F3EDE2" ${VI}/><circle cx="20" cy="-7" r="4" fill="#F3EDE2" ${VI}/><path d="M10 24 Q20 29 30 24 L29 29 Q20 33 11 29Z M24 28 L26 41 L31 40 L29 27Z" fill="#D8342B" ${VI}/>`],
    deco:()=>guir(i=>`<circle class="lum" style="animation-delay:${-(i%4)*.35}s" r="6" fill="${["#FF7A59","#FFD54A","#7ED6A7","#5BC7CD"][i%4]}" stroke="${INK}" stroke-width="1.600"/>`)+[620,2235,2705].map(x=>`<g transform="translate(${x} 130)"><circle r="19" fill="none" stroke="#2E7A4C" stroke-width="11"/><circle r="19" fill="none" stroke="#4E9E68" stroke-width="4" stroke-dasharray="5 6"/><path d="M0 19 l-13 -7 v14z M0 19 l13 -7 v14z" fill="#D8342B" ${st(2)}/></g>`).join("")+`<path d="M-600 462 Q100 446 400 462 T1200 460 T2400 462 T4000 460 T5200 462 V474 H-600Z" fill="#fff" opacity=".9"/>`,
    piece:`<ellipse cx="0" cy="3" rx="70" ry="11" fill="#0B1A33" opacity=".3"/><rect x="-9" y="-18" width="18" height="20" fill="#8A5A3A" ${st()}/><path d="M-62 -14 H62 L36 -54 H50 L26 -92 H38 L0 -146 L-38 -92 H-26 L-50 -54 H-36Z" fill="#2E8B57" ${st()}/><path d="M-50 -20 Q0 0 50 -22 M-38 -58 Q0 -42 38 -60 M-26 -96 Q0 -84 26 -98" fill="none" stroke="#FFE7A8" stroke-width="3" stroke-dasharray="1 9" stroke-linecap="round"/><path d="M0 -164 l5 11 l12 1 l-9 8 l3 12 l-11 -6 l-11 6 l3 -12 l-9 -8 l12 -1z" fill="#FFD54A" ${st(2)}/><g class="xmas-balls"></g>`},
   nouvelan:{wall:"#141B4D",op:.5,pa:"conf",
    hats:[`<path d="M11 8 L20 -14 L29 8 Q20 12 11 8Z" fill="#FF6F9E" ${VI}/><path d="M14 1 L26 1 M17 -6 L23 -6" stroke="#FFD54A" stroke-width="2.600"/><circle cx="20" cy="-15" r="3.200" fill="#FFD54A" ${VI}/>`,
          `<path d="M11 8 L20 -14 L29 8 Q20 12 11 8Z" fill="#5BC7CD" ${VI}/><circle cx="18" cy="2" r="1.800" fill="#fff"/><circle cx="23" cy="5" r="1.800" fill="#fff"/><circle cx="20" cy="-5" r="1.600" fill="#fff"/><circle cx="20" cy="-15" r="3.200" fill="#FF7A59" ${VI}/>`,
          `<path d="M9 7 H31 M12 7 V-9 H28 V7Z" fill="#2B3A4F" ${VI}/><path d="M12 3 H28" stroke="#FFD54A" stroke-width="3"/><path d="M15 25 L20 28 L25 25 L25 31 L20 28 L15 31Z" fill="#D8342B" ${VI}/>`],
    deco:()=>guir(i=>`<path d="M0 -11 l3 7 l8 1 l-6 5 l2 8 l-7 -4 l-7 4 l2 -8 l-6 -5 l8 -1z" fill="${["#FFD54A","#FF6F9E","#5BC7CD"][i%3]}" stroke="${INK}" stroke-width="1.600"/>`)+[405,650,1900,2705].map((x,i)=>`<g transform="translate(${x} 474)">${[[-14,-92,"#FF7A59"],[12,-108,"#FFD54A"],[2,-74,"#9A8BE0"]].map(([a,b,c])=>`<path d="M${a} ${b+16} Q${a/2} -30 0 0" fill="none" stroke="${INK}" stroke-width="1.500"/><ellipse cx="${a}" cy="${b}" rx="14" ry="17" fill="${c}" ${st(2)}/>`).join("")}</g>`).join(""),
    piece:`<ellipse cx="0" cy="3" rx="66" ry="10" fill="#0B1A33" opacity=".32"/><path d="M-30 0 L-22 -44 H22 L30 0Z" fill="#9A8BE0" ${st()}/><circle cx="0" cy="-116" r="56" fill="#F5B82E" ${st()}/><circle cx="0" cy="-116" r="45" fill="#fff" ${st()}/>${[...Array(12)].map((_,i)=>`<path transform="translate(0 -116) rotate(${i*30})" d="M0 -41 v${i%3?5:10}" ${st(i%3?2.4:4)}/>`).join("")}<g class="clock-hands"></g><rect x="-52" y="-54" width="104" height="28" rx="8" fill="${INK}" ${st()}/><text class="clock-left" y="-33" text-anchor="middle" font-size="19" font-weight="800" fill="#FFD54A" style="font-variant-numeric:tabular-nums">--</text>`},
   lunaire:{wall:"#8E1F2C",op:.42,pa:"or",
    hats:[`<path d="M10 8 Q10 -4 20 -4 Q30 -4 30 8Z" fill="#D8342B" ${VI}/><path d="M9 8 H31" stroke="#F5B82E" stroke-width="3.400"/><circle cx="20" cy="-5" r="2.800" fill="#F5B82E" ${VI}/>`,
          `<path d="M9 23 Q20 19 31 23 L32 48 H8Z" fill="#D8342B" ${VI}/><path d="M20 23 V48" stroke="#F5B82E" stroke-width="2.400"/><path d="M15 30 H25 M15 37 H25" stroke="#F5B82E" stroke-width="2.400" stroke-linecap="round"/>`],
    deco:()=>guir(i=>`<g transform="translate(0 12)"><path d="M0 -18 V-11" ${st(1.6)}/><ellipse rx="14" ry="11" fill="#E2453A" ${st(2)}/><path d="M-5 -10 Q-9 0 -5 10 M5 -10 Q9 0 5 10" fill="none" stroke="#F5B82E" stroke-width="1.600"/><rect x="-6" y="-13" width="12" height="4" fill="#F5B82E" ${st(1.4)}/><path d="M-3 11 V20 M0 11 V22 M3 11 V20" stroke="#F5B82E" stroke-width="1.800"/></g>`),
    piece:`<ellipse cx="0" cy="3" rx="84" ry="11" fill="#0B1A33" opacity=".32"/><path d="M20 -78 Q92 -92 92 -30 L86 -4 H66 L62 -22 H30Z" fill="#D8342B" ${st()}/><path d="M40 -78 q6 14 0 26 M62 -80 q6 14 0 30 M80 -66 q0 12 -6 22" fill="none" stroke="#F5B82E" stroke-width="5" stroke-linecap="round"/><path d="M-52 -4 V-40 H28 V-4 H8 V-20 H-32 V-4Z" fill="#F5B82E" ${st()}/><path d="M-62 -52 Q-70 -122 -14 -124 Q42 -122 38 -52 Q30 -24 -12 -24 Q-54 -24 -62 -52Z" fill="#E2453A" ${st()}/><path d="M-60 -98 q-16 -18 2 -28 q6 14 16 14z M36 -98 q16 -18 -2 -28 q-6 14 -16 14z" fill="#F5B82E" ${st()}/><circle cx="-32" cy="-84" r="14" fill="#fff" ${st()}/><circle cx="8" cy="-84" r="14" fill="#fff" ${st()}/><circle cx="-29" cy="-82" r="6" fill="${INK}"/><circle cx="5" cy="-82" r="6" fill="${INK}"/><path d="M-50 -52 Q-12 -66 26 -52 Q18 -34 -12 -34 Q-42 -34 -50 -52Z" fill="#fff" ${st()}/><path d="M-30 -56 V-36 M-12 -59 V-34 M6 -56 V-36" stroke="${INK}" stroke-width="2"/><ellipse cx="-12" cy="-68" rx="9" ry="6" fill="#F5B82E" ${st(2)}/><circle cx="-12" cy="-116" r="8" fill="#7ED6A7" ${st(2)}/>`},
   ete:{wall:"#1F9AA8",op:.36,pa:"bulles",
    hats:[`<path d="M10 11 H19 L17.500 17 H12.500Z M21 11 H30 L27.500 17 H22.500Z M10 12 H30" fill="${INK}" ${VI}/>`,
          `<ellipse cx="20" cy="38" rx="18" ry="8" fill="#FF7A59" ${VI}/><path d="M6 33 L10 43 M34 33 L30 43 M20 30 V46" stroke="#fff" stroke-width="4.500"/><ellipse cx="20" cy="38" rx="18" ry="8" fill="none" ${VI}/>`,
          `<ellipse cx="20" cy="7" rx="17" ry="4.500" fill="#F0D79A" ${VI}/><path d="M12 6 Q12 -5 20 -5 Q28 -5 28 6Z" fill="#F0D79A" ${VI}/><path d="M12 4 H28" stroke="#FF7A59" stroke-width="3"/>`],
    deco:()=>guir(i=>`<path d="M-11 -5 H11 L0 15Z" fill="${["#FF7A59","#FFD54A","#5BC7CD","#7ED6A7"][i%4]}" stroke="${INK}" stroke-width="1.600"/>`)+[405,650,1900,2705].map(x=>`<g transform="translate(${x} 474)"><path d="M0 0 V-100" ${st(5)}/><path d="M-46 -92 Q0 -152 46 -92Z" fill="#FF7A59" ${st()}/><path d="M-17 -92 Q-12 -122 0 -122 Q12 -122 17 -92Z" fill="#fff" ${st(2)}/><circle cx="26" cy="-13" r="13" fill="#fff" ${st(2)}/><path d="M26 -26 q10 13 0 26 M26 -26 q-10 13 0 26" fill="#5BC7CD" ${st(1.6)}/></g>`).join(""),
    piece:`<ellipse cx="0" cy="3" rx="70" ry="11" fill="#0B1A33" opacity=".28"/><rect x="-58" y="-62" width="116" height="62" rx="8" fill="#FF6F9E" ${st()}/><path d="M-58 -44 H58" stroke="#fff" stroke-width="7"/><path d="M-50 -62 V-118 M50 -62 V-118" ${st(5)}/><path d="M-68 -116 H68 L58 -144 H-58Z" fill="#fff" ${st()}/><path d="M-40 -144 h22 l-2 28 h-24z M4 -144 h22 l4 28 h-24z" fill="#5BC7CD"/><path d="M-68 -116 H68 L58 -144 H-58Z" fill="none" ${st()}/>${[[-28,"#FFF4D6"],[0,"#FF9EBB"],[28,"#A8E6CF"]].map(([x,c])=>`<path d="M${x-9} -82 h18 l-9 24z" fill="#E0A860" ${st(2)}/><circle cx="${x}" cy="-88" r="11" fill="${c}" ${st(2)}/>`).join("")}<circle cx="-38" cy="-2" r="10" fill="#3B4A5C" ${st()}/><circle cx="38" cy="-2" r="10" fill="#3B4A5C" ${st()}/>`},
   sakura:{wall:"#B0567F",op:.3,pa:"petale",
    hats:[`<g transform="translate(29 5)">${[0,72,144,216,288].map(a=>`<ellipse transform="rotate(${a})" cy="-4" rx="2.800" ry="3.800" fill="#FFB7D0" stroke="${INK}" stroke-width="1"/>`).join("")}<circle r="1.700" fill="#F5B82E"/></g>`,
          `<path d="M9 9 Q20 3 31 9 L31 13 Q20 7 9 13Z" fill="#FF8FB4" ${VI}/><path d="M31 10 l8 -4 l-2 8z" fill="#FF8FB4" ${VI}/>`],
    deco:()=>[...Array(42)].map((_,i)=>`<g transform="translate(${i*140-900} 40)"><path d="M-40 -6 Q0 24 60 ${14+i%3*9}" stroke="#7A5240" stroke-width="7" fill="none" stroke-linecap="round"/>${[[-22,8],[4,18],[28,20],[52,24],[14,34]].map(([x,y],j)=>`<circle cx="${x}" cy="${y}" r="${13-j}" fill="${j%2?"#FFD3E2":"#FFB7D0"}" stroke="${INK}" stroke-width="1.600"/>`).join("")}</g>`).join(""),
    piece:`<ellipse cx="0" cy="3" rx="92" ry="12" fill="#0B1A33" opacity=".28"/><path d="M-90 6 L-64 -14 H70 L96 6Z" fill="#5BA3D6" ${st()}/><path d="M-9 -8 Q-3 -50 -24 -86 M-6 -46 Q10 -66 28 -84" stroke="${INK}" stroke-width="18" stroke-linecap="round" fill="none"/><path d="M-9 -8 Q-3 -50 -24 -86 M-6 -46 Q10 -66 28 -84" stroke="#7A5240" stroke-width="13" stroke-linecap="round" fill="none"/>${[[-46,-96,27],[-14,-122,33],[28,-112,30],[52,-86,24],[6,-88,26]].map(([x,y,r],i)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${i%2?"#FFD3E2":"#FFB7D0"}" ${st()}/>`).join("")}<g transform="translate(44 -14)"><rect x="-15" y="-13" width="30" height="13" rx="3" fill="#D8342B" ${st(2)}/><circle cx="-6" cy="-15" r="5" fill="#fff" ${st(1.6)}/><circle cx="6" cy="-15" r="5" fill="#FFB7D0" ${st(1.6)}/></g>`},
   automne:{wall:"#8A3F1E",op:.36,pa:"feuille",
    hats:[`<g transform="translate(28 4) rotate(20)"><path d="${FEUILLE}" transform="scale(.62)" fill="#E2572B" stroke="${INK}" stroke-width="2"/></g>`,
          `<path d="M9 24 Q20 30 31 24 L30 30 Q20 35 10 30Z M23 29 L26 43 L32 41 L29 27Z" fill="#C2502A" ${VI}/><path d="M12 28 l2 3 M17 30 l1 3 M23 30 l0 3 M27 33 l4 -1 M28 38 l4 -1" stroke="#F5B82E" stroke-width="1.800"/>`,
          `<ellipse cx="19" cy="4" rx="13" ry="6" fill="#8E3B2E" ${VI}/><path d="M19 -2 v-4" ${VI}/>`],
    deco:()=>guir(i=>`<path d="${FEUILLE}" transform="rotate(${i*47}) scale(.95)" fill="${["#E2572B","#F5B82E","#B5402A","#E08A2E"][i%4]}" stroke="${INK}" stroke-width="1.700"/>`)+[405,650,1900,2705].map((x,i)=>`<g transform="translate(${x} 474)">${i%2?`<ellipse cx="0" cy="-13" rx="24" ry="17" fill="#E08A2E" ${st()}/><path d="M-9 -28 Q-16 -13 -9 3 M9 -28 Q16 -13 9 3" fill="none" stroke="#B5602A" stroke-width="2"/><path d="M0 -29 q2 -8 9 -9" fill="none" stroke="#4E8A5C" stroke-width="5" stroke-linecap="round"/>`:`<path d="M-26 -22 H26 L20 3 H-20Z" fill="#B9835A" ${st()}/><path d="M-24 -12 H24" stroke="${INK}" stroke-width="1.500"/>${[-14,0,14].map(q=>`<circle cx="${q}" cy="-26" r="9" fill="#D8342B" ${st(2)}/><path d="M${q} -35 q2 -5 6 -5" ${st(1.800)} fill="none"/>`).join("")}`}</g>`).join(""),
    piece:`<ellipse cx="0" cy="3" rx="88" ry="11" fill="#0B1A33" opacity=".3"/><path d="M-84 0 Q-66 -40 -36 -44 Q-10 -78 18 -60 Q50 -56 60 -30 Q80 -22 84 0 Q0 14 -84 0Z" fill="#C2502A" ${st()}/>${[[-58,-14,"#F5B82E",20],[-34,-32,"#E2572B",80],[-10,-18,"#E08A2E",140],[-4,-48,"#F5B82E",10],[22,-36,"#B5402A",60],[44,-18,"#F5B82E",200],[16,-10,"#E2572B",300],[64,-8,"#E08A2E",30],[-76,-3,"#E2572B",100]].map(([x,y,c,a])=>`<path d="${FEUILLE}" transform="translate(${x} ${y}) rotate(${a}) scale(1.200)" fill="${c}" stroke="${INK}" stroke-width="1.700"/>`).join("")}<path d="M96 0 L62 -118" ${st(6)}/><path d="M96 0 L62 -118" stroke="#B9835A" stroke-width="3"/>`},
  };

  return { INK, FLOOR_MIN, floorSVG, s, plush, personSVG, V_FUNNY, GUESTS, guestSVG, staff, APPAREIL, TASSE, LEAF: FEUILLE, SEASONS,
    SHOPS: { cafe: cafeSVG, boutique: boutSVG, tactile: tactSVG, photo: photSVG } };
})();
