// Selbst gezeichnete SVG-Grafiken: Gebäude je Ausbaustufe, Dorfkulisse, Rohstoff-Icons.
G.art = {};
{
const ST = 'stroke="#2a2018" stroke-width="1.5" stroke-linejoin="round"';
const Rc = (x, y, w, h, f, e = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${e}/>`;
const Pg = (p, f, e = '') => `<polygon points="${p}" fill="${f}" ${e}/>`;
const Ci = (x, y, r, f, e = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e}/>`;
const Pa = (d, f, e = '') => `<path d="${d}" fill="${f}" ${e}/>`;
const Ln = (x1, y1, x2, y2, c, w = 2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
const shadow = w => `<ellipse cx="0" cy="3" rx="${w}" ry="8" fill="#0003"/>`;
const wall = (w, h, f) => Rc(-w / 2, -h, w, h, f, ST) + Rc(-w / 2 + 1, -6, w - 2, 5, '#0002');
const roof = (y, w, h, over, fill) => {
  const a = w / 2 + over;
  return Pg(`${-a},${y} 0,${y - h} ${a},${y}`, fill, ST) + Pg(`0,${y - h} ${a},${y} 0,${y}`, '#0003') +
    `<path d="M${-a * .66} ${y - h * .34}H${a * .66}M${-a * .33} ${y - h * .67}H${a * .33}" stroke="#0003" fill="none"/>`;
};
const win = (x, y, lit, w = 10, h = 14) => Rc(x - w / 2, y - h, w, h, lit ? '#f6d36b' : '#4d7094', ST) +
  Ln(x, y - h, x, y, '#2a2018', 1.2) + Ln(x - w / 2, y - h / 2, x + w / 2, y - h / 2, '#2a2018', 1.2);
const door = (x, h = 24, w = 16) => Pa(`M${x - w / 2} 0V${-h + w / 2}A${w / 2} ${w / 2} 0 0 1 ${x + w / 2} ${-h + w / 2}V0Z`, '#5b3a22', ST) + Ci(x + w / 4, -h / 2, 1.4, '#f2c230');
const flag = (x, y, h, col) => Ln(x, y, x, y - h, '#3a2c20', 2) + `<path class="wave" d="M${x} ${y - h}l16 5-16 6z" fill="${col}" ${ST}/>`;
const logs = (x, y, n, r = 5) => { let s = ''; for (let i = 0; i < n; i++) { const row = Math.floor((Math.sqrt(8 * i + 1) - 1) / 2), k = i - row * (row + 1) / 2; s += Ci(x + (k - row / 2) * r * 2, y - row * r * 1.7, r, '#a8743b', 'stroke="#5b3a22" stroke-width="1"') + Ci(x + (k - row / 2) * r * 2, y - row * r * 1.7, r * .45, '#d9a766'); } return s; };
const smoke = (x, y) => `<g class="smoke">${Ci(x, y, 4, '#fff', 'opacity=".75"')}${Ci(x + 3, y - 9, 5, '#fff', 'opacity=".55"')}${Ci(x - 1, y - 19, 6, '#fff', 'opacity=".35"')}</g>`;
const chimney = (x, y) => Rc(x - 5, y - 18, 10, 20, '#8b8f96', ST) + smoke(x, y - 22);
const stoneBand = (w, h) => { let s = ''; for (let y = 8; y < h; y += 12) for (let x = -w / 2 + ((y / 12 | 0) % 2 ? 8 : 0); x < w / 2 - 6; x += 16) s += Rc(x, -y, 14, 2, '#0000001f'); return s; };
const crate = (x, y, s = 12) => Rc(x - s / 2, y - s, s, s, '#b98a56', 'stroke="#5b3a22" stroke-width="1.2"') + Ln(x - s / 2, y - s, x + s / 2, y, '#5b3a22', 1) + Ln(x + s / 2, y - s, x - s / 2, y, '#5b3a22', 1);
const barrel = (x, y) => Rc(x - 6, y - 14, 12, 14, '#8a5a2b', 'stroke="#3a2412" stroke-width="1.2" rx="3"') + Rc(x - 6, y - 10, 12, 2, '#3a2412') + Rc(x - 6, y - 4, 12, 2, '#3a2412');
const A = G.art;

// ---- Rathaus
A.rathaus = L => {
  const t = G.tier(L), fl = t < 1 ? 1 : t < 3 ? 2 : 3, w = 86 + t * 12, H = fl * 32, rh = 30 + t * 8, top = -H - rh;
  let s = shadow(w * .62);
  if (t >= 2) s += Rc(-w / 2 - 6, -7, w + 12, 7, '#9a9ea5', ST);
  s += wall(w, H, t >= 2 ? '#ece3cf' : '#e0d2b4');
  for (let i = 1; i < fl; i++) s += Rc(-w / 2, -i * 32 - 2, w, 4, '#7a5a3a');
  const xs = t >= 2 ? [-.3, .3, -.42, .42] : [-.3, .3];
  for (const k of xs) s += win(k * w, -10, L % 2 === 0 && k > 0);
  for (let f = 1; f < fl; f++) for (const k of [0, ...xs]) s += win(k * w, -f * 32 - 8, (f + (k > 0 ? 1 : 0)) % 2 === 0);
  s += door(0, 26, 18);
  if (t >= 1) s += Rc(-12, -2, 24, 3, '#9a9ea5', ST);
  if (t >= 3) for (const x of [-20, 20]) s += Rc(x - 3, -30, 6, 30, '#f4eddc', ST) + Rc(x - 5, -33, 10, 4, '#f4eddc', ST);
  s += roof(-H, w, rh, 9, '#b8452f');
  if (t >= 1) {
    s += Rc(-12, top - 14, 24, 40, '#e6d9bd', ST) + Ci(0, top - 1, 8, '#fff6dc', ST) + Ln(0, top - 1, 0, top - 7, '#2a2018', 1.4) + Ln(0, top - 1, 4, top + 1, '#2a2018', 1.4);
    s += t >= 3 ? Pa(`M-15 ${top - 14}Q-15 ${top - 44} 0 ${top - 44}Q15 ${top - 44} 15 ${top - 14}Z`, '#f2c230', ST) + Ln(0, top - 44, 0, top - 56, '#3a2c20', 2) + Ci(0, top - 58, 3, '#f2c230')
      : Pg(`-15,${top - 14} 0,${top - 40} 15,${top - 14}`, '#b8452f', ST);
  } else s += flag(0, top + 4, 30, '#2f5fa8');
  if (t >= 2) s += flag(-w / 2 - 6, -H + 2, 30, '#2f5fa8') + flag(w / 2 + 6, -H + 2, 30, '#2f5fa8');
  if (L >= 5) s += chimney(w / 2 - 14, -H - 12);
  return s;
};

// ---- Sägewerk
A.saege = L => {
  const t = G.tier(L), w = 70 + t * 14, h = 40 + t * 6;
  let s = shadow(w * .7);
  s += logs(-w / 2 - 4, 0, Math.min(1 + L, 10), 5);
  s += wall(w, h, t >= 2 ? '#c9a06a' : '#b98a56');
  for (let x = -w / 2 + 8; x < w / 2; x += 9) s += Ln(x, -h + 2, x, -2, '#0002', 1);
  s += Rc(-w / 2 + 8, -h + 14, w - 16, h - 14, '#5b3a22', ST); // offene Halle
  s += Rc(-w / 2 + 14, -22, w - 28, 5, '#d9a766', ST) + Ln(-w / 2 + 14, -17, w / 2 - 14, -17, '#8a5a2b', 1);
  s += `<g class="spin" style="transform-origin:${w * .14}px ${-h * .42}px">` + Ci(w * .14, -h * .42, 14, '#d8dde3', ST) + Pa(`M${w * .14 - 14} ${-h * .42}h28M${w * .14} ${-h * .42 - 14}v28M${w * .14 - 10} ${-h * .42 - 10}l20 20M${w * .14 + 10} ${-h * .42 - 10}l-20 20`, 'none', 'stroke="#8b8f96" stroke-width="2"') + `</g>` + Ci(w * .14, -h * .42, 3, '#3a2c20');
  s += roof(-h, w, 22 + t * 4, 8, t >= 1 ? '#8a5a2b' : '#a8743b');
  if (t >= 1) s += logs(w / 2 + 8, 0, Math.min(L, 8), 5) + Rc(-w / 2 - 4, -h - 26, 4, 26, '#5b3a22') + Ln(-w / 2 - 2, -h - 24, -w / 2 + 28, -h - 10, '#5b3a22', 2);
  if (t >= 2) s += `<g class="spin" style="transform-origin:${-w / 2 - 14}px -22px">` + Ci(-w / 2 - 14, -22, 18, 'none', 'stroke="#5b3a22" stroke-width="3"') + Pa(`M${-w / 2 - 14} -40v36M${-w / 2 - 32} -22h36M${-w / 2 - 27} -35l26 26M${-w / 2 - 1} -35l-26 26`, 'none', 'stroke="#7a5a3a" stroke-width="3"') + '</g>';
  if (t >= 3) s += chimney(w / 2 - 12, -h - 6);
  return s;
};

// ---- Steinbruch
A.bruch = L => {
  const t = G.tier(L), w = 90 + t * 12;
  let s = shadow(w * .6);
  s += Pa(`M${-w / 2} 0L${-w / 2 + 6} -34L${-w * .2} -52L${w * .05} -40L${w * .3} -58L${w / 2 - 4} -30L${w / 2} 0Z`, '#a7aab0', ST);
  s += Pg(`${w * .05},-40 ${w * .3},-58 ${w / 2 - 4},-30 ${w / 2},0 ${w * .1},0`, '#8b8f96', 'opacity=".75"');
  s += Rc(-w / 2 + 12, -6, 12, 6, '#6b5a48', ST) + Rc(-w * .1, -22, w * .5, 6, '#7b7f86', ST);
  const n = Math.min(2 + L, 11);
  for (let i = 0; i < n; i++) { const row = i < 6 ? 0 : 1, k = row ? i - 6 : i; s += Rc(-w / 2 + 16 + k * 17, -12 - row * 12, 15, 11, ['#c9ccd2', '#bfc3ca', '#d3d6db'][i % 3], ST); }
  if (t >= 1) s += Rc(w / 2 - 22, -86, 5, 86, '#5b3a22') + Ln(w / 2 - 20, -84, w / 2 - 66, -64, '#5b3a22', 4) + Ln(w / 2 - 62, -64, w / 2 - 62, -40, '#3a2c20', 1.5) + Rc(w / 2 - 70, -40, 16, 10, '#c9ccd2', ST);
  if (t >= 2) s += Rc(-w / 2 - 6, -28, 46, 4, '#5b3a22') + Rc(-w / 2 - 2, -22, 36, 14, '#8a5a2b', ST) + Ci(-w / 2 + 6, -6, 5, '#3a2c20') + Ci(-w / 2 + 26, -6, 5, '#3a2c20');
  if (t >= 3) s += wall(34, 30, '#bfc3ca').replace(/<g/, '<g') + roof(-30, 34, 16, 4, '#6b5a48');
  return s;
};

// ---- Erzmine
A.mine = L => {
  const t = G.tier(L), w = 88 + t * 8;
  let s = shadow(w * .62);
  s += Pa(`M${-w / 2 - 10} 0L${-w / 2 + 6} -50L${-w * .18} -86L${w * .1} -70L${w * .34} -96L${w / 2 + 6} -40L${w / 2 + 10} 0Z`, '#7b6a5e', ST);
  s += Pg(`${w * .1},-70 ${w * .34},-96 ${w / 2 + 6},-40 ${w / 2 + 10},0 ${w * .1},0`, '#000', 'opacity=".22"');
  s += Pa(`M-26 0V-34A26 26 0 0 1 26 -34V0Z`, '#1e1a1a', ST);
  s += Rc(-30, -40, 6, 40, '#8a5a2b', ST) + Rc(24, -40, 6, 40, '#8a5a2b', ST) + Rc(-32, -46, 64, 8, '#a8743b', ST);
  for (const [x, y] of [[-38, -64], [30, -78], [-12, -70], [44, -56]]) s += Pg(`${x},${y} ${x + 4},${y - 5} ${x + 8},${y} ${x + 4},${y + 5}`, '#ffb347', 'class="glint"');
  s += Ln(-20, -2, 62, -2, '#3a2c20', 2.5);
  const n = Math.min(1 + L, 8);
  s += Pa(`M20 -4l4 -18h30l4 18Z`, '#7a5a3a', ST) + Ci(28, -2, 4, '#2a2018') + Ci(52, -2, 4, '#2a2018');
  for (let i = 0; i < Math.min(n, 6); i++) s += Ci(29 + i * 5, -26 - (i % 2) * 3, 4, '#c97a2c', 'stroke="#5b3a22" stroke-width="1"');
  if (t >= 1) s += Rc(-w / 2 - 12, -26, 22, 26, '#a8743b', ST) + roof(-26, 22, 12, 3, '#6b5a48');
  if (t >= 2) s += Rc(-w / 2 - 36, -60, 8, 60, '#5b3a22') + Rc(-w / 2 - 48, -66, 32, 6, '#7a5a3a', ST) + `<g class="spin" style="transform-origin:${-w / 2 - 32}px -76px">` + Ci(-w / 2 - 32, -76, 12, 'none', 'stroke="#8b8f96" stroke-width="3"') + Ln(-w / 2 - 44, -76, -w / 2 - 20, -76, '#8b8f96', 2) + Ln(-w / 2 - 32, -88, -w / 2 - 32, -64, '#8b8f96', 2) + '</g>';
  if (t >= 3) s += Rc(w / 2 - 6, -50, 30, 50, '#9a9ea5', ST) + roof(-50, 30, 14, 3, '#4d4a52') + chimney(w / 2 + 18, -52);
  return s;
};

// ---- Lagerhaus
A.lager = L => {
  const t = G.tier(L), w = 80 + t * 14, h = 44 + t * 6;
  let s = shadow(w * .64);
  s += wall(w, h, t >= 2 ? '#a7aab0' : '#b98a56');
  if (t >= 2) s += stoneBand(w, h); else for (let x = -w / 2 + 8; x < w / 2; x += 9) s += Ln(x, -h + 2, x, -2, '#0002', 1);
  s += Pa(`M-16 0V-28A16 16 0 0 1 16 -28V0Z`, '#4a3220', ST) + Ln(0, -44, 0, 0, '#2a2018', 1.5);
  s += roof(-h, w, 26 + t * 5, 9, t >= 1 ? '#3f6fb0' : '#8a5a2b');
  s += Rc(-8, -h - 14, 16, 12, '#4a3220', ST); // Ladeluke
  const nc = Math.min(L, 8);
  for (let i = 0; i < nc; i++) { const pos = [[-w / 2 - 12, 0], [-w / 2 - 12, -12], [w / 2 + 12, 0], [w / 2 + 28, 0], [w / 2 + 12, -12], [-w / 2 - 28, 0], [w / 2 + 20, -24], [-w / 2 - 20, -24]][i]; s += i % 3 === 2 ? barrel(pos[0], pos[1]) : crate(pos[0], pos[1]); }
  if (t >= 3) s += flag(w / 2 + 4, -h + 2, 32, '#f2c230');
  return s;
};

// ---- Gehöft
A.hof = L => {
  const t = G.tier(L), w = 64 + t * 8, h = 34 + t * 4;
  let s = shadow(w * .8);
  const rows = Math.min(2 + Math.floor(L / 2), 7);
  for (let i = 0; i < rows; i++) s += `<path d="M${-w - 15 + i * 6} ${14 + i * 5}h${2 * w + 30 - i * 12}" stroke="${i % 2 ? '#d8b24a' : '#c79a36'}" stroke-width="4" stroke-linecap="round" opacity=".9"/>`;
  s += wall(w, h, '#e8d9b4') + Rc(-w / 2, -h, 5, h, '#7a5a3a') + Rc(w / 2 - 5, -h, 5, h, '#7a5a3a') + Ln(-w / 2, -h * .5, w / 2, -h * .5, '#7a5a3a', 3);
  s += win(-w * .28, -12, L % 2 === 0) + door(w * .18, 24, 14);
  s += roof(-h, w, 26 + t * 4, 8, t >= 2 ? '#b8452f' : '#d2b25a');
  if (t >= 1) s += Rc(w / 2 + 14, -64, 22, 64, '#c9ccd2', ST) + Pa(`M${w / 2 + 12} -64A13 13 0 0 1 ${w / 2 + 38} -64Z`, '#8b8f96', ST);
  if (t >= 2) { const mx = -w / 2 - 44, my = -52; s += Pg(`${mx - 10},0 ${mx},${my + 16} ${mx + 10},0`, '#e6d9bd', ST) + `<g class="spin slow" style="transform-origin:${mx}px ${my + 16}px">` + Pg(`${mx - 3},${my + 16} ${mx - 5},${my - 8} ${mx + 5},${my - 8}`, '#f4eddc', ST) + Pg(`${mx - 3},${my + 16} ${mx + 21},${my + 14} ${mx + 21},${my + 22}`, '#f4eddc', ST) + Pg(`${mx + 3},${my + 16} ${mx + 5},${my + 40} ${mx - 5},${my + 40}`, '#f4eddc', ST) + Pg(`${mx - 3},${my + 16} ${mx - 27},${my + 14} ${mx - 27},${my + 8}`, '#f4eddc', ST) + '</g>'; }
  if (t >= 3) s += chimney(-w / 4, -h - 14);
  return s;
};

// ---- Kaserne
A.kaserne = L => {
  const t = G.tier(L), w = 80 + t * 14, h = 38 + t * 8;
  let s = shadow(w * .7);
  const stone = t >= 1;
  s += wall(w, h, stone ? '#b3b6bc' : '#b98a56');
  if (stone) s += stoneBand(w, h); else for (let x = -w / 2 + 8; x < w / 2; x += 9) s += Ln(x, -h + 2, x, -2, '#0002', 1);
  s += door(0, 26, 20);
  s += win(-w * .3, -h * .55, 1, 8, 12) + win(w * .3, -h * .55, 1, 8, 12);
  s += roof(-h, w, 20 + t * 5, 8, '#3b5f9c');
  if (t >= 1) for (const sx of [-1, 1]) s += Rc(sx * (w / 2 + 6) - 11, -h - 22, 22, h + 22, '#a2a5ab', ST) + Rc(sx * (w / 2 + 6) - 13, -h - 28, 26, 7, '#8b8f96', ST) + win(sx * (w / 2 + 6), -h * .5, 0, 7, 11);
  s += flag(0, -h - (20 + t * 5) + 4, 28, '#2f5fa8');
  // Übungspuppen
  const nd = Math.min(1 + Math.floor(L / 2), 4);
  for (let i = 0; i < nd; i++) { const x = -w / 2 - 22 - i * 18; s += Ln(x, 0, x, -26, '#5b3a22', 3) + Ln(x - 7, -20, x + 7, -20, '#5b3a22', 3) + Ci(x, -30, 5, '#d9b878', 'stroke="#5b3a22" stroke-width="1"'); }
  if (t >= 2) for (let i = 0; i < 3; i++) s += Ln(w / 2 + 22 + i * 4, 0, w / 2 + 22 + i * 4 - 3, -34, '#8b8f96', 2.5);
  if (t >= 3) s += flag(w / 2 + 6, -h - 22, 24, '#f2c230');
  return s;
};

// ---- Schießstand
A.schiess = L => {
  const t = G.tier(L), w = 74 + t * 10, h = 30 + t * 6;
  let s = shadow(w * .7);
  s += Rc(-w / 2, -h, 6, h, '#7a5a3a', ST) + Rc(w / 2 - 6, -h, 6, h, '#7a5a3a', ST) + Rc(-w / 2, -h * .5, w, 6, '#a8743b', ST);
  s += Rc(-w / 2 + 6, -h, w - 12, h * .5 - 2, '#00000014');
  s += roof(-h, w, 18 + t * 4, 8, '#2f7f55');
  const n = Math.min(1 + Math.floor((L + 1) / 3), 3);
  for (let i = 0; i < n; i++) {
    const x = w / 2 + 20 + i * 20, y = -4 - i * 0;
    s += Ln(x - 7, 0, x, -24, '#5b3a22', 3) + Ln(x + 7, 0, x, -24, '#5b3a22', 3) + Ci(x, -34, 14, '#f4eddc', ST) + Ci(x, -34, 9, '#d62d20') + Ci(x, -34, 4, '#f4eddc') + Ci(x, -34, 1.5, '#d62d20');
    if (i % 2 === 0) s += Ln(x - 10, -40, x, -34, '#5b3a22', 2);
  }
  if (t >= 1) s += Rc(-w / 2 - 28, -70, 24, 70, '#a8743b', ST) + Rc(-w / 2 - 32, -76, 32, 8, '#7a5a3a', ST) + roof(-76, 28, 14, 3, '#2f7f55') + Ci(-w / 2 - 16, -58, 6, '#d9b878', ST);
  if (t >= 2) s += Ln(-w / 2 + 10, -h * .5, -w / 2 + 26, -h * .5 - 16, '#5b3a22', 2) + Pa(`M${-w / 2 + 26} ${-h * .5 - 22}q8 8 0 16`, 'none', 'stroke="#5b3a22" stroke-width="2"');
  s += flag(0, -h - (18 + t * 4) + 4, 26, '#2f7f55');
  if (t >= 3) s += flag(-w / 2 - 16, -76 - 14 + 4, 24, '#f2c230');
  return s;
};

// ---- Reitstall
A.stall = L => {
  const t = G.tier(L), w = 90 + t * 12, h = 38 + t * 6;
  let s = shadow(w * .7);
  s += wall(w, h, t >= 2 ? '#d8cdb4' : '#a8743b');
  for (let x = -w / 2 + 8; x < w / 2; x += 9) s += Ln(x, -h + 2, x, -2, '#0002', 1);
  s += Pa(`M-24 0V-28L-12 -38H12L24 -28V0Z`, '#3a2616', ST) + Ln(0, -38, 0, 0, '#5b3a22', 1.5);
  // Pferdekopf im Fenster
  s += `<g transform="translate(${w * .3} ${-h * .45})">` + Rc(-11, -12, 22, 24, '#3a2616', ST) + Pa('M-6 10V-2Q-6 -10 2 -9L8 -4L8 0L4 2L2 10Z', '#8a5a2b', ST) + Ci(2, -6, 1.3, '#111') + '</g>';
  s += roof(-h, w, 24 + t * 5, 9, t >= 1 ? '#6b4423' : '#8a5a2b');
  s += Rc(-9, -h - 10, 18, 14, '#3a2616', ST) + Ln(-8, -h - 10, 8, -h + 4, '#d9a766', 1.2);
  // Koppel
  const fx = -w / 2 - 12;
  s += Ln(fx, 0, fx - 48, 0, '#7a5a3a', 3) + Ln(fx, -14, fx - 48, -14, '#7a5a3a', 3);
  for (let i = 0; i <= 2; i++) s += Ln(fx - i * 23, 2, fx - i * 23, -22, '#5b3a22', 3.5);
  const nh = Math.min(1 + Math.floor(L / 5), 2);
  for (let i = 0; i < nh; i++) { const x = fx - 18 - i * 22; s += `<g transform="translate(${x} 0)">` + horse(i) + '</g>'; }
  if (t >= 2) s += Pg(`${w / 2 - 20},-${h + 22} ${w / 2 - 12},-${h + 40} ${w / 2 - 4},-${h + 22}`, '#f2c230', ST).replace(/-(\d+)/g, '-$1');
  if (t >= 3) s += flag(0, -h - (24 + t * 5) + 4, 30, '#d62d20');
  return s;
};
function horse(i) {
  const c = ['#8a5a2b', '#3a2616', '#d8cdb4'][i % 3];
  return `<path d="M-14 -6Q-14 -20 0 -20Q8 -20 12 -26L16 -36L21 -34L20 -24Q22 -18 18 -12L17 0H13L13 -9Q2 -6 -8 -8L-9 0H-13Z" fill="${c}" ${ST}/><path d="M-14 -16Q-20 -14 -20 -6" stroke="${c}" stroke-width="3" fill="none"/><circle cx="19" cy="-30" r="1.2" fill="#111"/>`;
}

// ---- Gardehalle
A.halle = L => {
  const t = G.tier(L), w = 86 + t * 12, h = 54 + t * 10;
  let s = shadow(w * .7);
  s += Rc(-w / 2 - 8, -8, w + 16, 8, '#9a9ea5', ST);
  s += wall(w, h, t >= 2 ? '#f0e8d6' : '#d9d2c0') + stoneBand(w, h);
  for (const x of [-w * .34, w * .34]) s += win(x, -h * .45, 1, 12, 22);
  s += Pa(`M-18 0V-34A18 18 0 0 1 18 -34V0Z`, '#5b1f2a', ST) + Ln(0, -52, 0, 0, '#f2c230', 1.5);
  for (const sx of [-1, 1]) {
    const x = sx * (w / 2 + 2), th = h + 22 + t * 6;
    s += Rc(x - 13, -th, 26, th, '#e6dfcc', ST) + Pg(`${x - 17},${-th} ${x},${-th - 30 - t * 4} ${x + 17},${-th}`, t >= 2 ? '#f2c230' : '#7a2a3a', ST) + win(x, -th * .55, 1, 8, 14);
  }
  s += roof(-h, w, 20 + t * 6, 6, '#7a2a3a');
  // Wappen: Dame
  s += `<g transform="translate(0 ${-h - 14})">` + Pa('M-12 -12H12V4Q12 14 0 18Q-12 14 -12 4Z', '#2f5fa8', ST) + `<text y="6" text-anchor="middle" font-size="18" fill="#f2c230" font-family="serif">♛</text></g>`;
  if (t >= 1) s += flag(-w / 2 - 2, -h - 22 - t * 6 - 30, 30, '#7a2a3a') + flag(w / 2 + 2, -h - 22 - t * 6 - 30, 30, '#7a2a3a');
  if (t >= 3) s += Pa(`M-14 ${-h - 34}l-4 -14 8 8 6 -12 6 12 8 -8 -4 14Z`, '#f2c230', ST);
  return s;
};

// Baustelle: Gerüst um ein Gebäude
A.scaffold = (w, h) => {
  let s = '';
  for (const x of [-w / 2 - 8, w / 2 + 8]) s += Ln(x, 4, x, -h - 10, '#a8743b', 4);
  for (let y = 18; y < h + 10; y += 28) s += Ln(-w / 2 - 12, -y, w / 2 + 12, -y, '#c99557', 4);
  s += Ln(-w / 2 - 8, 0, w / 2 + 8, -h * .6, '#a8743b', 2) + Ln(w / 2 + 8, 0, -w / 2 - 8, -h * .6, '#a8743b', 2);
  return s;
};
// Bauplatz (Stufe 0)
A.plot = () => `<ellipse cx="0" cy="2" rx="52" ry="14" fill="#6b4f2a" opacity=".45"/><ellipse cx="0" cy="2" rx="52" ry="14" fill="none" stroke="#f4eddc" stroke-width="2" stroke-dasharray="6 5"/>` +
  Rc(-30, -8, 18, 8, '#a8743b', ST) + Rc(10, -6, 22, 6, '#a8743b', ST) + Rc(-4, -14, 14, 14, '#c9ccd2', ST);

// ---- Icons
G.resIcon = k => ({
  h: '<svg class="ri" viewBox="0 0 20 20"><rect x="2" y="6" width="16" height="9" rx="4" fill="#a8743b" stroke="#5b3a22"/><circle cx="16" cy="10.5" r="3.4" fill="#d9a766" stroke="#5b3a22"/><circle cx="16" cy="10.5" r="1" fill="#a8743b"/></svg>',
  s: '<svg class="ri" viewBox="0 0 20 20"><path d="M2 15l3-8 6-3 7 5-2 6z" fill="#c9ccd2" stroke="#5a5f66"/><path d="M5 7l6 1 7 2" fill="none" stroke="#5a5f66"/></svg>',
  e: '<svg class="ri" viewBox="0 0 20 20"><path d="M3 14l2-7 5-3 6 3 2 6-4 3z" fill="#c97a2c" stroke="#5b3a22"/><path d="M8 8l3 1-1 3z" fill="#ffd28a"/></svg>',
  pop: '<svg class="ri" viewBox="0 0 20 20"><circle cx="10" cy="6" r="3.5" fill="#f4d3a8" stroke="#5b3a22"/><path d="M3 18c0-5 3-7 7-7s7 2 7 7z" fill="#3f6fb0" stroke="#2a2018"/></svg>'
})[k];

// ---- Dorfkulisse
G.sceneBG = () => {
  let s = `<defs>
 <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fb4e8"/><stop offset="1" stop-color="#d9efe8"/></linearGradient>
 <linearGradient id="grass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8ccf6a"/><stop offset="1" stop-color="#5c9f47"/></linearGradient>
 <radialGradient id="sun"><stop offset="0" stop-color="#fff6c8"/><stop offset="1" stop-color="#fff6c800"/></radialGradient></defs>`;
  s += Rc(-600, -400, 2200, 730, 'url(#sky)') + Ci(880, 70, 90, 'url(#sun)') + Ci(880, 70, 28, '#fff3b8');
  s += `<g class="cloud c1">${Ci(0, 0, 18, '#fff', 'opacity=".9"')}${Ci(22, -8, 24, '#fff', 'opacity=".9"')}${Ci(50, 0, 18, '#fff', 'opacity=".9"')}${Rc(-10, 0, 70, 16, '#fff', 'opacity=".9" rx="8"')}</g>`;
  s += `<g class="cloud c2" style="transform:translateY(40px)">${Ci(0, 0, 14, '#fff', 'opacity=".8"')}${Ci(18, -6, 20, '#fff', 'opacity=".8"')}${Ci(40, 0, 14, '#fff', 'opacity=".8"')}${Rc(-8, 0, 56, 14, '#fff', 'opacity=".8" rx="7"')}</g>`;
  s += Pa('M-600 250L-400 150L-250 230L-100 160L0 220L90 170L170 235L260 150L350 240L430 190L520 250L-600 250Z', '#8fa8c9') + Pa('M480 250L580 160L670 235L760 130L860 230L940 180L1000 220L1100 170L1250 230L1400 160L1600 250Z', '#8196bd');
  s += Pa('M-600 240L0 240Q150 200 300 238T600 232T1000 226L1600 230V340H-600Z', '#7fb867');
  s += Rc(-600, 262, 2200, 1000, 'url(#grass)');
  // Straßen
  s += `<path d="M-600 380L-20 380Q250 360 500 384T1020 372L1600 380" stroke="#b99a62" stroke-width="40" fill="none"/><path d="M-600 380L-20 380Q250 360 500 384T1020 372L1600 380" stroke="#d9c08d" stroke-width="32" fill="none"/>`;
  for (const x of [105, 310, 500, 700, 880]) s += `<path d="M${x} 372V312" stroke="#b99a62" stroke-width="30" fill="none"/><path d="M${x} 372V312" stroke="#d9c08d" stroke-width="22" fill="none"/>`;
  for (const x of [105, 295, 505, 705, 890]) s += `<path d="M${x} 378V462" stroke="#b99a62" stroke-width="30" fill="none"/><path d="M${x} 378V462" stroke="#d9c08d" stroke-width="22" fill="none"/>`;
  // Wald links, Felsen rechts
  for (const [x, y, k] of [[20, 330, 1], [60, 350, 1.1], [30, 400, 1.2], [88, 392, .9], [14, 450, 1.1], [40, 520, 1.2], [90, 560, 1], [175, 590, 1.1], [230, 570, .9]]) s += tree(x, y, k);
  for (const [x, y, k] of [[960, 520, 1.2], [905, 570, 1], [835, 590, 1.1], [980, 590, 1], [770, 566, .9]]) s += tree(x, y, k);
  for (let i = 0; i < 16; i++) { s += tree(-30 - i * 38 - (i % 3) * 10, 330 + (i * 53) % 280, .9 + (i % 4) * .12); s += tree(1030 + i * 38 + (i % 3) * 10, 330 + (i * 71) % 280, .9 + (i % 4) * .12); }
  for (const [x, y, k] of [[250, 330, .8], [420, 322, .8], [590, 332, .8], [770, 325, .8], [940, 330, .7]]) s += bush(x, y, k);
  // Teich, Brunnen, Zaun
  s += `<ellipse cx="520" cy="580" rx="90" ry="22" fill="#3f8fc4" stroke="#2a6a98" stroke-width="3"/><ellipse cx="505" cy="577" rx="50" ry="8" fill="#8ccfee" opacity=".6"/>` + `<g class="ripple"><ellipse cx="540" cy="582" rx="14" ry="4" fill="none" stroke="#fff" opacity=".7"/></g>`;
  s += `<g transform="translate(330 560)">${Ci(0, 0, 16, '#9a9ea5', ST)}${Ci(0, -2, 11, '#3f8fc4')}${Rc(-14, -26, 3, 24, '#7a5a3a')}${Rc(11, -26, 3, 24, '#7a5a3a')}${Pg('-18,-26 0,-38 18,-26', '#b8452f', ST)}</g>`;
  for (let x = 620; x < 760; x += 16) s += Rc(x, 556, 4, 22, '#a8743b') ; s += Rc(620, 562, 140, 3, '#a8743b') + Rc(620, 570, 140, 3, '#a8743b');
  for (let i = 0; i < 60; i++) { const x = (i * 137) % 1000, y = 340 + (i * 71) % 290; s += `<path d="M${x} ${y}l2 -7 2 7M${x + 4} ${y}l2 -5 2 5" stroke="#4a8a36" stroke-width="1.5" fill="none"/>`; }
  return s;
};
function tree(x, y, k) {
  return `<g transform="translate(${x} ${y}) scale(${k})"><g class="tree"><ellipse cx="0" cy="2" rx="16" ry="5" fill="#0003"/>${Rc(-3, -14, 6, 16, '#7a5a3a')}${Pg('-18,-10 0,-46 18,-10', '#3e8a3c', ST)}${Pg('-15,-26 0,-58 15,-26', '#4aa046', ST)}</g></g>`;
}
function bush(x, y, k) { return `<g transform="translate(${x} ${y}) scale(${k})">${Ci(-8, 0, 9, '#4a9a42', ST)}${Ci(6, -2, 11, '#56ae4c', ST)}${Ci(-1, -8, 8, '#62bb56')}</g>`; }
G.treeSVG = tree;
G.mapHouse = (x, y, k, roofC) => `<g transform="translate(${x} ${y}) scale(${k})">${Rc(-12, -14, 24, 14, '#e6d9bd', ST)}${Pg('-16,-14 0,-30 16,-14', roofC, ST)}${Rc(-3, -8, 6, 8, '#5b3a22')}</g>`;
}
