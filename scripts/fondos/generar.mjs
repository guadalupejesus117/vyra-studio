// Genera los fondos ilustrados de Enlazo (public/fondos/*.webp) y las
// calcomanías (public/stickers/*.svg). Todo el arte es original y se dibuja
// aquí mismo con formas simples: no usa personajes, marcas ni imágenes de terceros.
//
// Uso (una vez):  npm i --no-save sharp && node scripts/fondos/generar.mjs
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const OUT = path.resolve("public/fondos");
const ST = path.resolve("public/stickers");
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(ST, { recursive: true });
const W = 1600, H = 1000;

// Azar con semilla: el mismo resultado cada vez que se genera.
function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}
const f = (n) => Math.round(n * 10) / 10;

// ---------- Formas ----------
const HEART = "M0 30 C-30 8 -50 -12 -36 -32 C-24 -48 -6 -42 0 -26 C6 -42 24 -48 36 -32 C50 -12 30 8 0 30 Z";
function heart(x, y, s, rot, fill, opts = {}) {
  const { gloss = true, stroke = "" } = opts;
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${f(s / 60)})">
    <path d="${HEART}" fill="${fill}" ${stroke ? `stroke="${stroke}" stroke-width="3"` : ""}/>
    ${gloss ? `<ellipse cx="-20" cy="-26" rx="9" ry="5" fill="#fff" opacity=".75" transform="rotate(-35 -20 -26)"/><circle cx="-8" cy="-34" r="2.6" fill="#fff" opacity=".8"/>` : ""}
  </g>`;
}
function sparkle(x, y, s, color = "#fff", op = 1) {
  const a = s, b = s * 0.22;
  return `<path transform="translate(${f(x)} ${f(y)})" d="M0 ${-a} C${b} ${-b} ${b} ${-b} ${a} 0 C${b} ${b} ${b} ${b} 0 ${a} C${-b} ${b} ${-b} ${b} ${-a} 0 C${-b} ${-b} ${-b} ${-b} 0 ${-a}Z" fill="${color}" opacity="${op}"/>`;
}
function star5(x, y, r, rot, fill, stroke = "") {
  let d = "";
  for (let i = 0; i < 10; i++) {
    const rr = i % 2 ? r * 0.48 : r;
    const a = (Math.PI / 5) * i - Math.PI / 2;
    d += `${i ? "L" : "M"}${f(Math.cos(a) * rr)} ${f(Math.sin(a) * rr)}`;
  }
  return `<path transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)})" d="${d}Z" fill="${fill}" stroke-linejoin="round" ${stroke ? `stroke="${stroke}" stroke-width="${f(r * 0.18)}"` : ""}/>`;
}
const PETAL = "M0 0 C-14 -10 -16 -34 -7 -44 L0 -38 L7 -44 C16 -34 14 -10 0 0Z";
function blossom(x, y, s, rot, grad = "url(#petal)") {
  let g = "";
  for (let i = 0; i < 5; i++) g += `<path d="${PETAL}" fill="${grad}" transform="rotate(${i * 72})"/>`;
  let dots = "";
  for (let i = 0; i < 5; i++) {
    const a = (i * 72 + 36) * Math.PI / 180;
    dots += `<line x1="0" y1="0" x2="${f(Math.sin(a) * 13)}" y2="${f(-Math.cos(a) * 13)}" stroke="#d1477f" stroke-width="1.6"/><circle cx="${f(Math.sin(a) * 14)}" cy="${f(-Math.cos(a) * 14)}" r="2.4" fill="#f3c04f"/>`;
  }
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${f(s / 44)})">${g}<circle r="7" fill="#f7a1c4"/>${dots}</g>`;
}
function petal(x, y, s, rot, op = 0.9) {
  return `<path transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${f(s / 44)})" d="${PETAL}" fill="url(#petal)" opacity="${op}"/>`;
}
function cloud(x, y, s, fill = "url(#cloud)", face = false) {
  const k = s / 100;
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})">
    <path d="M-95 30 C-120 30 -122 -8 -92 -12 C-92 -48 -48 -60 -30 -34 C-20 -78 40 -80 52 -36 C80 -52 112 -28 98 0 C126 4 122 30 96 30 Z" fill="${fill}"/>
    ${face ? kawaiiFace(0, 0, 1) : ""}
  </g>`;
}
function kawaiiFace(x, y, s, eye = "#3b2a45") {
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${s})">
    <ellipse cx="-16" cy="-4" rx="4.6" ry="6.2" fill="${eye}"/><ellipse cx="16" cy="-4" rx="4.6" ry="6.2" fill="${eye}"/>
    <circle cx="-14.6" cy="-6.6" r="1.7" fill="#fff"/><circle cx="17.4" cy="-6.6" r="1.7" fill="#fff"/>
    <ellipse cx="-28" cy="7" rx="7" ry="4" fill="#ff8fb8" opacity=".75"/><ellipse cx="28" cy="7" rx="7" ry="4" fill="#ff8fb8" opacity=".75"/>
    <path d="M-6 6 Q0 12 6 6" stroke="${eye}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
  </g>`;
}
function bow(x, y, s, rot, fill = "#ff9cc4", dark = "#e2709f") {
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${f(s / 100)})">
    <path d="M-6 6 C-20 40 -34 64 -30 86 L-12 74 L2 92 C4 60 6 30 6 6Z" fill="${dark}"/>
    <path d="M6 6 C20 40 30 62 40 80 L20 74 L12 90 C6 56 2 30 -2 6Z" fill="${dark}" opacity=".9"/>
    <path d="M0 0 C-30 -40 -78 -38 -74 -6 C-72 22 -30 24 0 4Z" fill="${fill}"/>
    <path d="M0 0 C30 -40 78 -38 74 -6 C72 22 30 24 0 4Z" fill="${fill}"/>
    <path d="M-10 -2 C-30 -24 -56 -22 -58 -8" stroke="#fff" stroke-opacity=".55" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M-40 4 C-30 8 -18 6 -8 2" stroke="${dark}" stroke-width="3" fill="none" opacity=".6"/>
    <path d="M40 4 C30 8 18 6 8 2" stroke="${dark}" stroke-width="3" fill="none" opacity=".6"/>
    <ellipse cx="0" cy="2" rx="13" ry="15" fill="${dark}"/><ellipse cx="-3" cy="-3" rx="5" ry="4" fill="#fff" opacity=".45"/>
  </g>`;
}
function bubble(x, y, r) {
  return `<g transform="translate(${f(x)} ${f(y)})"><circle r="${f(r)}" fill="url(#bub)" stroke="#fff" stroke-opacity=".7" stroke-width="${f(Math.max(1, r * 0.03))}"/>
    <path d="M${f(-r * 0.62)} ${f(-r * 0.2)} A${f(r * 0.66)} ${f(r * 0.66)} 0 0 1 ${f(-r * 0.1)} ${f(-r * 0.64)}" stroke="#fff" stroke-width="${f(r * 0.09)}" fill="none" stroke-linecap="round" opacity=".85"/>
    <circle cx="${f(r * 0.42)}" cy="${f(r * 0.4)}" r="${f(r * 0.06)}" fill="#fff" opacity=".7"/></g>`;
}
function bokeh(rand, n, colors, rmin, rmax, op = [0.15, 0.45]) {
  let s = "";
  for (let i = 0; i < n; i++) {
    const c = colors[i % colors.length];
    s += `<circle cx="${f(rand() * W)}" cy="${f(rand() * H)}" r="${f(rmin + rand() * (rmax - rmin))}" fill="${c}" opacity="${f(op[0] + rand() * (op[1] - op[0]))}"/>`;
  }
  return s;
}
function sparkles(rand, n, color, smin, smax, area = [0, 0, W, H]) {
  let s = "";
  for (let i = 0; i < n; i++) s += sparkle(area[0] + rand() * area[2], area[1] + rand() * area[3], smin + rand() * (smax - smin), color, f(0.5 + rand() * 0.5));
  return s;
}
function dots(rand, n, color, r = 2.2, op = 0.7) {
  let s = "";
  for (let i = 0; i < n; i++) s += `<circle cx="${f(rand() * W)}" cy="${f(rand() * H)}" r="${f(0.6 + rand() * r)}" fill="${color}" opacity="${f(op * (0.4 + rand() * 0.6))}"/>`;
  return s;
}
const lin = (id, stops, x2 = 0, y2 = 1) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join("")}</linearGradient>`;
const rad = (id, stops, cx = 0.5, cy = 0.5, r = 0.5) =>
  `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join("")}</radialGradient>`;
const BLUR = (id, d) => `<filter id="${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${d}"/></filter>`;
const COMMON = [
  lin("petal", [[0, "#ffd7e6"], [1, "#ff9fc3"]]),
  lin("cloud", [[0, "#ffffff"], [0.7, "#fdf7ff"], [1, "#e9e0ff"]]),
  rad("bub", [[0, "#ffffff", 0.05], [0.7, "#c8f3ff", 0.18], [0.88, "#ffc6ee", 0.45], [1, "#ffffff", 0.7]]),
  BLUR("b8", 8), BLUR("b20", 20), BLUR("b40", 40), BLUR("b3", 3),
].join("");
const svg = (defs, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${COMMON}${defs}</defs>${body}</svg>`;

// ---------- Escenas ----------
const scenes = {};

scenes.corazones = () => {
  const r = rng(11);
  const fills = ["url(#h1)", "url(#h2)", "url(#h3)", "#fff"];
  let hearts = "";
  const spots = [[180, 220, 150, -14], [1420, 260, 190, 12], [1280, 760, 120, -8], [300, 780, 110, 10], [820, 140, 70, 6], [1000, 560, 60, -12], [560, 520, 54, 16], [1500, 560, 70, -6], [80, 520, 64, 8], [700, 880, 80, -10], [1100, 900, 56, 14]];
  spots.forEach(([x, y, s, a], i) => (hearts += heart(x, y, s, a, fills[i % 3])));
  let small = "";
  for (let i = 0; i < 40; i++) small += heart(r() * W, r() * H, 10 + r() * 22, -20 + r() * 40, r() > 0.5 ? "#fff" : "#ff7fb0", { gloss: false });
  return svg(
    lin("bg", [[0, "#ffe6f1"], [0.55, "#ffc2dc"], [1, "#ffb0cf"]], 0.6, 1) +
      lin("h1", [[0, "#ff8fbd"], [1, "#ff4f93"]]) + lin("h2", [[0, "#ffc0da"], [1, "#ff86b6"]]) + lin("h3", [[0, "#ffd6e8"], [1, "#ffa6c9"]]),
    `<rect width="${W}" height="${H}" fill="url(#bg)"/>
     <g filter="url(#b40)">${bokeh(r, 14, ["#fff", "#ff9cc6", "#ffd9ea"], 60, 160, [0.25, 0.6])}</g>
     <g filter="url(#b3)" opacity=".7">${small}</g>
     ${hearts}
     ${sparkles(r, 34, "#fff", 6, 18)}${dots(r, 120, "#fff", 2.4)}`
  );
};

scenes.sakura = () => {
  const r = rng(22);
  const branch = (d, w) => `<path d="${d}" stroke="#7a4a5a" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
  let flowers = "";
  const pts = [[60, 120], [150, 80], [240, 150], [330, 110], [420, 190], [200, 230], [520, 140], [610, 210], [120, 300], [300, 260], [700, 150],
    [1560, 220], [1470, 160], [1380, 260], [1300, 200], [1220, 300], [1500, 330], [1420, 390], [1130, 250],
    [40, 820], [130, 760], [230, 700], [320, 760], [180, 880], [1500, 860], [1420, 800], [1330, 880], [1560, 760]];
  pts.forEach(([x, y]) => {
    flowers += blossom(x + r() * 20, y + r() * 20, 44 + r() * 30, r() * 72);
    if (r() > 0.4) flowers += blossom(x + 30 + r() * 30, y + 20 + r() * 30, 20 + r() * 14, r() * 72, "url(#petal2)");
  });
  let falling = "";
  for (let i = 0; i < 60; i++) falling += petal(r() * W, 250 + r() * (H - 250), 12 + r() * 16, r() * 360, f(0.55 + r() * 0.45));
  return svg(
    lin("bg", [[0, "#fff5f9"], [0.5, "#ffe1ee"], [1, "#efd9ff"]]) + rad("sun", [[0, "#fff", 0.95], [1, "#ffd6ea", 0]]) + lin("petal2", [[0, "#fff"], [1, "#ffc9de"]]) +
      lin("hill", [[0, "#f6c6dc"], [1, "#e7b4dd"]]),
    `<rect width="${W}" height="${H}" fill="url(#bg)"/>
     <circle cx="800" cy="420" r="360" fill="url(#sun)"/>
     <path d="M0 860 C300 780 520 820 800 800 C1080 780 1300 820 1600 770 L1600 1000 L0 1000Z" fill="url(#hill)" opacity=".55"/>
     <path d="M0 920 C360 860 700 900 1000 880 C1260 864 1440 900 1600 880 L1600 1000 L0 1000Z" fill="#f2b5cf" opacity=".6"/>
     <g filter="url(#b20)">${bokeh(r, 10, ["#fff", "#ffc4dc"], 40, 110, [0.3, 0.6])}</g>
     ${branch("M-20 60 C120 120 260 120 380 170 C480 210 600 190 720 160", 16)}
     ${branch("M200 120 C220 190 180 250 120 310", 9)}${branch("M420 185 C440 230 400 260 330 270", 7)}
     ${branch("M1620 160 C1500 220 1400 210 1300 250 C1220 280 1160 270 1100 250", 15)}
     ${branch("M1460 200 C1470 270 1490 320 1520 350", 8)}
     ${branch("M-20 900 C80 840 180 760 300 720", 13)}${branch("M130 790 C180 830 200 870 190 900", 7)}
     ${branch("M1620 900 C1520 860 1440 820 1330 860", 13)}
     ${flowers}${falling}${sparkles(r, 18, "#fff", 6, 14)}`
  );
};

scenes.pastel = () => {
  const r = rng(33);
  const bands = ["#ffb3c7", "#ffd6a5", "#fff3b0", "#caffbf", "#a0e7ff", "#cdb4ff"];
  let rainbow = "";
  bands.forEach((c, i) => {
    const rr = 540 - i * 30;
    rainbow += `<path d="M${800 - rr} 760 A${rr} ${rr} 0 0 1 ${800 + rr} 760" stroke="${c}" stroke-width="31" fill="none" opacity=".85"/>`;
  });
  return svg(
    lin("bg", [[0, "#cfeaff"], [0.55, "#e8deff"], [1, "#ffe2f0"]]),
    `<rect width="${W}" height="${H}" fill="url(#bg)"/>
     <g filter="url(#b3)">${rainbow}</g>
     <g filter="url(#b20)">${bokeh(r, 10, ["#fff"], 50, 120, [0.4, 0.7])}</g>
     ${cloud(260, 760, 210)}${cloud(1330, 790, 240, "url(#cloud)", true)}${cloud(800, 920, 260)}
     ${cloud(1200, 220, 120)}${cloud(330, 210, 140, "url(#cloud)", true)}${cloud(760, 330, 80)}
     ${Array.from({ length: 14 }, () => star5(r() * W, r() * 560, 8 + r() * 12, r() * 60, ["#fff3b0", "#ffc6dd", "#fff"][Math.floor(r() * 3)])).join("")}
     ${sparkles(r, 30, "#fff", 6, 16)}`
  );
};

scenes.estrellas = () => {
  const r = rng(44);
  let starsS = "";
  for (let i = 0; i < 260; i++) starsS += `<circle cx="${f(r() * W)}" cy="${f(r() * 720)}" r="${f(0.5 + r() * 1.8)}" fill="#fff" opacity="${f(0.3 + r() * 0.7)}"/>`;
  const shoot = (x, y, l) => `<path d="M${x} ${y} l${-l} ${l * 0.45}" stroke="url(#shoot)" stroke-width="3" stroke-linecap="round"/>`;
  return svg(
    lin("bg", [[0, "#0f1240"], [0.45, "#2b1d63"], [0.75, "#6a3a8f"], [1, "#e88bb5"]]) + rad("moonglow", [[0, "#fff6d8", 0.55], [1, "#fff6d8", 0]]) +
      lin("shoot", [[0, "#fff"], [1, "#fff", 0]], 1, 0) + lin("city", [[0, "#2a1b4d"], [1, "#160f2e"]]),
    `<rect width="${W}" height="${H}" fill="url(#bg)"/>
     ${starsS}
     <circle cx="1240" cy="230" r="240" fill="url(#moonglow)"/>
     <mask id="cres"><circle cx="1240" cy="230" r="96" fill="#fff"/><circle cx="1290" cy="200" r="88" fill="#000"/></mask>
     <circle cx="1240" cy="230" r="96" fill="#fff4cf" mask="url(#cres)"/>
     ${shoot(520, 120, 180)}${shoot(900, 260, 120)}${shoot(260, 330, 90)}
     ${sparkles(r, 22, "#fff", 6, 16, [0, 0, W, 650])}
     ${Array.from({ length: 8 }, () => star5(r() * W, r() * 600, 6 + r() * 8, r() * 60, "#ffe7a3")).join("")}
     <g opacity=".9">${cloud(180, 820, 260, "#b26aa6")}${cloud(1450, 840, 300, "#a35f9c")}${cloud(820, 900, 320, "#c67bb0")}</g>
     <path d="M0 1000 L0 900 L60 900 L60 860 L120 860 L120 880 L180 880 L180 820 L230 820 L230 870 L300 870 L300 840 L360 840 L360 900 L420 900 L420 850 L470 850 L470 800 L520 800 L520 880 L600 880 L600 910 L680 910 L680 860 L740 860 L740 890 L820 890 L820 840 L880 840 L880 900 L960 900 L960 830 L1010 830 L1010 870 L1080 870 L1080 900 L1150 900 L1150 850 L1210 850 L1210 810 L1260 810 L1260 880 L1340 880 L1340 860 L1400 860 L1400 900 L1470 900 L1470 840 L1530 840 L1530 890 L1600 890 L1600 1000Z" fill="url(#city)"/>
     ${Array.from({ length: 70 }, () => `<rect x="${f(r() * W)}" y="${f(890 + r() * 100)}" width="5" height="7" fill="#ffd98a" opacity="${f(0.4 + r() * 0.6)}"/>`).join("")}`
  );
};

scenes.atardecer = () => {
  const r = rng(55);
  const big = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}">
    <circle cx="0" cy="0" r="90"/><circle cx="110" cy="-40" r="120"/><circle cx="240" cy="10" r="100"/><circle cx="-110" cy="30" r="70"/><circle cx="330" cy="60" r="70"/><rect x="-180" y="40" width="580" height="90" rx="45"/></g>`;
  const birds = Array.from({ length: 7 }, (_, i) => `<path d="M${1000 + i * 48 + r() * 20} ${260 + r() * 70} q10 -10 20 0 q10 -10 20 0" stroke="#5b3a6b" stroke-width="3" fill="none" stroke-linecap="round"/>`).join("");
  return svg(
    lin("bg", [[0, "#5c7cfa"], [0.35, "#b197fc"], [0.65, "#ff9fb7"], [1, "#ffd8a8"]]) + rad("sun", [[0, "#fff7e0"], [0.4, "#ffe3a3", 0.9], [1, "#ffb38a", 0]]) +
      lin("c1", [[0, "#fff"], [1, "#ffd1dc"]]) + lin("c2", [[0, "#ffe3ec"], [1, "#f7a8c4"]]),
    `<rect width="${W}" height="${H}" fill="url(#bg)"/>
     <circle cx="800" cy="700" r="420" fill="url(#sun)"/>
     <circle cx="800" cy="700" r="120" fill="#fff6dc"/>
     ${big(120, 520, 1.3, "url(#c2)")}${big(1100, 560, 1.4, "url(#c2)")}
     <g opacity=".96">${big(-60, 700, 1.6, "url(#c1)")}${big(1000, 760, 1.7, "url(#c1)")}${big(480, 860, 1.5, "#fff")}</g>
     <g filter="url(#b8)" opacity=".7">${big(300, 160, 0.7, "#fff")}${big(1250, 120, 0.6, "#ffe3ec")}</g>
     ${birds}${sparkles(r, 16, "#fff", 6, 14, [0, 0, W, 500])}`
  );
};

scenes.dulce = () => {
  const r = rng(66);
  let stripes = "";
  for (let x = 0; x < W; x += 80) stripes += `<rect x="${x}" y="0" width="40" height="${H}" fill="#ffb6cf" opacity=".35"/>`;
  for (let y = 0; y < H; y += 80) stripes += `<rect x="0" y="${y}" width="${W}" height="40" fill="#ffb6cf" opacity=".35"/>`;
  const straw = (x, y, s, a) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s / 100})">
    <path d="M0 -40 C40 -44 56 -10 44 20 C34 46 12 62 0 66 C-12 62 -34 46 -44 20 C-56 -10 -40 -44 0 -40Z" fill="#ff5d7e"/>
    ${[[-20, -10], [0, -18], [20, -10], [-26, 12], [-6, 8], [14, 10], [30, 18], [-14, 32], [6, 30], [0, 50]].map(([a2, b]) => `<ellipse cx="${a2}" cy="${b}" rx="2.4" ry="3.6" fill="#ffe7a3"/>`).join("")}
    <path d="M0 -40 L-26 -56 L-10 -44 L-16 -66 L0 -48 L16 -66 L10 -44 L26 -56Z" fill="#59c27a"/>
    <ellipse cx="-22" cy="-18" rx="8" ry="5" fill="#fff" opacity=".5" transform="rotate(-30 -22 -18)"/></g>`;
  const items = [[200, 220, 150, -12, "b"], [1400, 220, 170, 14, "b"], [1250, 780, 130, -10, "s"], [330, 790, 120, 12, "s"], [820, 160, 80, 0, "h"], [140, 520, 90, 10, "s"], [1500, 540, 90, -14, "h"], [640, 880, 90, 8, "b"], [1000, 900, 80, -6, "s"]];
  const body = items.map(([x, y, s, a, k]) => (k === "b" ? bow(x, y, s, a) : k === "s" ? straw(x, y, s, a) : heart(x, y, s, a, "#ff7aa8"))).join("");
  return svg(
    lin("bg", [[0, "#fff4ea"], [1, "#ffe0ec"]]),
    `<rect width="${W}" height="${H}" fill="url(#bg)"/>${stripes}
     <g filter="url(#b40)">${bokeh(r, 8, ["#fff"], 80, 160, [0.5, 0.8])}</g>
     ${body}${sparkles(r, 26, "#fff", 8, 18)}${Array.from({ length: 20 }, () => heart(r() * W, r() * H, 12 + r() * 14, r() * 40 - 20, "#ff9cc0", { gloss: false })).join("")}`
  );
};

scenes.lazos = () => {
  const r = rng(77);
  let pearls = "";
  const strand = (x0, y0, x1, y1, sag) => {
    let s = "";
    for (let t = 0; t <= 1.0001; t += 0.025) {
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t + Math.sin(Math.PI * t) * sag;
      s += `<circle cx="${f(x)}" cy="${f(y)}" r="9" fill="url(#pearl)"/>`;
    }
    return s;
  };
  pearls += strand(-20, 60, 700, 90, 120) + strand(900, 80, 1620, 40, 140);
  let bows = "";
  [[160, 200, 140, -10], [1450, 210, 160, 12], [800, 520, 110, 0], [300, 760, 120, 10], [1300, 760, 130, -8], [560, 300, 70, -16], [1060, 320, 70, 16], [80, 520, 70, 8], [1540, 520, 70, -8]].forEach(([x, y, s, a], i) => (bows += bow(x, y, s, a, i % 2 ? "#f7b6cf" : "#ff93bb", i % 2 ? "#e48fb0" : "#e06a98")));
  return svg(
    lin("bg", [[0, "#fff8f4"], [0.6, "#ffeef3"], [1, "#fbe2ec"]]) + rad("pearl", [[0, "#ffffff"], [0.7, "#f6ecef"], [1, "#d9c6cf"]], 0.35, 0.3, 0.7),
    `<rect width="${W}" height="${H}" fill="url(#bg)"/>
     <g opacity=".5">${Array.from({ length: 22 }, (_, i) => `<path d="M${i * 80 - 40} 0 C${i * 80} 300 ${i * 80 - 60} 700 ${i * 80} 1000" stroke="#ffd3e2" stroke-width="2" fill="none"/>`).join("")}</g>
     <g filter="url(#b40)">${bokeh(r, 8, ["#fff", "#ffd3e2"], 60, 140, [0.4, 0.7])}</g>
     ${pearls}${bows}${sparkles(r, 28, "#fff", 6, 16)}${Array.from({ length: 16 }, () => heart(r() * W, r() * H, 14 + r() * 12, r() * 40 - 20, "#ffc2d6", { gloss: false })).join("")}`
  );
};

scenes.kawaii = () => {
  const r = rng(88);
  const starFace = (x, y, s, a, c) => `<g transform="translate(${x} ${y}) rotate(${a})">${star5(0, 0, s, 0, c, "#fff")}${kawaiiFace(0, s * 0.08, s / 70)}</g>`;
  const heartFace = (x, y, s, a) => `<g transform="translate(${x} ${y}) rotate(${a})">${heart(0, 0, s, 0, "url(#hk)")}${kawaiiFace(0, -s * 0.12, s / 110)}</g>`;
  const moonFace = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s / 100})"><mask id="mk"><circle r="70" fill="#fff"/><circle cx="40" cy="-30" r="60" fill="#000"/></mask><circle r="70" fill="#ffe7a3" mask="url(#mk)"/>${kawaiiFace(-28, 18, 0.55)}</g>`;
  const items = [
    starFace(230, 230, 110, -10, "#ffe08a"), heartFace(1380, 240, 170, 10), `<g>${cloud(1300, 770, 170, "url(#cloud)", true)}</g>`,
    moonFace(330, 760, 150), starFace(800, 150, 60, 12, "#bfe3ff"), heartFace(820, 860, 110, -8), starFace(1520, 560, 64, 18, "#ffc2dc"),
    starFace(90, 520, 58, -14, "#c9f2d8"), heartFace(560, 520, 70, 14), heartFace(1080, 520, 66, -12),
  ].join("");
  return svg(
    lin("bg", [[0, "#efe6ff"], [0.5, "#ffe6f3"], [1, "#e2f3ff"]], 1, 1) + lin("hk", [[0, "#ff9cc6"], [1, "#ff6fa6"]]),
    `<rect width="${W}" height="${H}" fill="url(#bg)"/>
     <g opacity=".45">${Array.from({ length: 9 }, (_, i) => Array.from({ length: 15 }, (_, j) => `<circle cx="${j * 110 + (i % 2) * 55}" cy="${i * 120 + 40}" r="5" fill="#fff"/>`).join("")).join("")}</g>
     <g filter="url(#b40)">${bokeh(r, 8, ["#fff"], 80, 150, [0.4, 0.7])}</g>
     ${items}${sparkles(r, 30, "#fff", 6, 16)}`
  );
};

scenes.neon = () => {
  const r = rng(99);
  let grid = "";
  for (let i = -20; i <= 20; i++) grid += `<line x1="${800 + i * 30}" y1="600" x2="${800 + i * 220}" y2="1000" stroke="#ff4fd8" stroke-width="2" opacity=".7"/>`;
  [610, 625, 645, 672, 708, 755, 815, 890, 980].forEach((y) => (grid += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="#ff4fd8" stroke-width="2" opacity=".7"/>`));
  let sunStripes = "";
  [470, 500, 526, 548, 566, 582].forEach((y, i) => (sunStripes += `<rect x="560" y="${y}" width="480" height="${4 + i * 2.4}" fill="#14082b"/>`));
  return svg(
    lin("bg", [[0, "#07021a"], [0.55, "#2a0b4f"], [0.6, "#14082b"], [1, "#0b0420"]]) + lin("sun", [[0, "#ffe66d"], [0.5, "#ff7ab6"], [1, "#b04dff"]]) + lin("mtn", [[0, "#3c1a7a"], [1, "#14082b"]]),
    `<rect width="${W}" height="${H}" fill="url(#bg)"/>
     ${dots(r, 160, "#fff", 1.6, 0.9)}
     <g filter="url(#b40)"><circle cx="800" cy="420" r="240" fill="#ff4fd8" opacity=".5"/></g>
     <circle cx="800" cy="420" r="200" fill="url(#sun)"/>${sunStripes}
     <path d="M0 600 L180 470 L300 540 L460 420 L600 600Z M1000 600 L1160 450 L1260 520 L1420 400 L1600 560 L1600 600Z" fill="url(#mtn)" stroke="#00e5ff" stroke-width="2" stroke-opacity=".7"/>
     <rect y="600" width="${W}" height="400" fill="#0b0420"/>
     <g filter="url(#b3)">${grid}</g>${grid}
     ${sparkles(r, 16, "#7cf7ff", 5, 12, [0, 0, W, 450])}`
  );
};

scenes.burbujas = () => {
  const r = rng(111);
  let b = "";
  for (let i = 0; i < 34; i++) b += bubble(r() * W, r() * H, 14 + Math.pow(r(), 2) * 150);
  return svg(
    lin("bg", [[0, "#dcfff4"], [0.5, "#dceeff"], [1, "#efe1ff"]], 1, 1),
    `<rect width="${W}" height="${H}" fill="url(#bg)"/>
     <g filter="url(#b40)">${bokeh(r, 12, ["#fff", "#b9f5e2", "#e5d2ff"], 60, 160, [0.4, 0.7])}</g>
     ${b}${sparkles(r, 26, "#fff", 6, 16)}`
  );
};

scenes.noche = () => {
  const r = rng(122);
  return svg(
    rad("bg", [[0, "#5a2d8f"], [0.55, "#24123f"], [1, "#0f0a1c"]], 0.25, 0.05, 1) + rad("g2", [[0, "#ff70bc", 0.55], [1, "#ff70bc", 0]]),
    `<rect width="${W}" height="${H}" fill="url(#bg)"/>
     <circle cx="1350" cy="820" r="520" fill="url(#g2)"/>
     <g filter="url(#b20)">${bokeh(r, 22, ["#ff70bc", "#b78cff", "#ffffff"], 18, 90, [0.15, 0.45])}</g>
     ${dots(r, 160, "#fff", 1.6, 0.8)}${sparkles(r, 26, "#ffd6f0", 5, 14)}
     ${Array.from({ length: 10 }, () => heart(r() * W, r() * H, 14 + r() * 20, r() * 40 - 20, "#ff8cc8", { gloss: false })).join("")}`
  );
};

const silk = (colors, op) =>
  colors.map((c, i) => `<path d="M-100 ${300 + i * 90} C300 ${100 + i * 120} 700 ${700 - i * 60} 1100 ${400 + i * 40} S1600 ${200 + i * 70} 1800 ${360 + i * 80} L1800 1100 L-100 1100Z" fill="${c}" opacity="${op}"/>`).join("");

scenes.grafito = () => {
  const r = rng(133);
  return svg(lin("bg", [[0, "#24242c"], [1, "#0b0b0e"]]),
    `<rect width="${W}" height="${H}" fill="url(#bg)"/><g filter="url(#b8)">${silk(["#2e2e38", "#36363f", "#2a2a33", "#1c1c22"], 0.8)}</g>${dots(r, 90, "#fff", 1.4, 0.5)}${sparkles(r, 10, "#fff", 4, 10)}`);
};
scenes.marfil = () => {
  const r = rng(144);
  return svg(lin("bg", [[0, "#fffaf3"], [1, "#efe4d6"]]),
    `<rect width="${W}" height="${H}" fill="url(#bg)"/><g filter="url(#b8)">${silk(["#f6ece0", "#efe0cf", "#f3e6d7", "#e8d6c2"], 0.85)}</g>${sparkles(r, 18, "#d8b56a", 5, 12)}${dots(r, 60, "#d8b56a", 1.6, 0.5)}`);
};

// ---------- Calcomanías (para decorar la página) ----------
const sticker = (body, vb = "-80 -80 160 160") =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}"><defs>${COMMON}${lin("hk", [[0, "#ff9cc6"], [1, "#ff6fa6"]])}</defs>${body}</svg>`;
const stickers = {
  "corazon": sticker(`<g stroke="#fff" stroke-width="10" stroke-linejoin="round">${heart(0, 4, 110, 0, "url(#hk)", { gloss: false })}</g>${heart(0, 4, 110, 0, "url(#hk)")}${kawaiiFace(0, -6, 0.9)}`),
  "estrella": sticker(`${star5(0, 6, 64, -6, "#ffe08a", "#fff")}${kawaiiFace(0, 12, 0.85)}`),
  "nube": sticker(`<g stroke="#fff" stroke-width="8">${cloud(0, 10, 62, "#fff")}</g>${cloud(0, 10, 62, "url(#cloud)")}${kawaiiFace(0, 6, 0.8)}`, "-90 -70 180 140"),
  "lazo": sticker(bow(0, -14, 100, 0), "-85 -65 170 170"),
  "flor": sticker(blossom(0, 0, 70, 10), "-80 -80 160 160"),
  "brillo": sticker(`${sparkle(0, 0, 60, "#fff")}${sparkle(42, -40, 18, "#fff")}${sparkle(-44, 38, 14, "#fff")}`),
};

for (const [k, fn] of Object.entries(scenes)) {
  await sharp(Buffer.from(fn())).webp({ quality: 82 }).toFile(path.join(OUT, `${k}.webp`));
  console.log("fondo", k);
}
for (const [k, s] of Object.entries(stickers)) fs.writeFileSync(path.join(ST, `${k}.svg`), s);
console.log("calcomanías", Object.keys(stickers).join(", "));
