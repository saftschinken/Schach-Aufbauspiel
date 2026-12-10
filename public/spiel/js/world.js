// Weltkarte: Gegnerdörfer, Märsche, Angriffsplanung.
G.ui.vsel = null; G.ui.army = null; G.ui.mkey = '';
{
const $ = id => document.getElementById(id);
const NS = 'http://www.w3.org/2000/svg';
const fmt = n => Math.floor(n).toLocaleString('de-DE');
const ST = 'stroke="#2a2018" stroke-width="1.5" stroke-linejoin="round"';

function mapBG() {
  let s = `<defs><linearGradient id="mg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#86c46a"/><stop offset="1" stop-color="#5f9f48"/></linearGradient>
  <radialGradient id="mv"><stop offset=".6" stop-color="#0000"/><stop offset="1" stop-color="#0005"/></radialGradient></defs>`;
  s += `<rect width="1000" height="640" fill="url(#mg)"/>`;
  // Seen und Fluss
  s += `<ellipse cx="270" cy="560" rx="150" ry="52" fill="#4d9ccf" stroke="#2f6f9c" stroke-width="4"/><ellipse cx="250" cy="552" rx="90" ry="20" fill="#9bd4f0" opacity=".5"/>`;
  s += `<ellipse cx="110" cy="130" rx="70" ry="38" fill="#4d9ccf" stroke="#2f6f9c" stroke-width="4"/>`;
  s += `<path d="M430 -10C400 80 470 160 430 250S350 420 420 500 520 600 540 650" fill="none" stroke="#2f6f9c" stroke-width="22" stroke-linecap="round"/><path d="M430 -10C400 80 470 160 430 250S350 420 420 500 520 600 540 650" fill="none" stroke="#4d9ccf" stroke-width="16" stroke-linecap="round"/>`;
  // Berge
  for (const [x, y, k] of [[930, 40, 1.4], [860, 60, 1.1], [975, 220, 1.2], [700, 40, .9], [960, 470, 1.3], [930, 580, 1.1]]) s += `<g transform="translate(${x} ${y}) scale(${k})"><polygon points="-60,50 -10,-40 18,10 36,-18 80,50" fill="#9a9ea8" ${ST}/><polygon points="-10,-40 -26,-4 -4,-12 8,-4" fill="#fff"/><polygon points="36,-18 24,4 38,-2 46,6" fill="#fff"/><polygon points="18,10 80,50 30,50" fill="#0003"/></g>`;
  // Wälder
  const rnd = (() => { let a = 7; return () => (a = (a * 16807) % 2147483647) / 2147483647; })();
  for (const [cx, cy, n, r] of [[70, 240, 9, 70], [120, 470, 8, 60], [350, 400, 8, 70], [690, 280, 9, 80], [300, 60, 7, 60], [640, 600, 8, 60], [900, 300, 6, 50]]) {
    const pts = []; for (let i = 0; i < n; i++) pts.push([cx + (rnd() - .5) * r * 2, cy + (rnd() - .5) * r * 1.4, .75 + rnd() * .5]);
    pts.sort((a, b) => a[1] - b[1]).forEach(([x, y, k]) => (s += G.treeSVG(x, y, k)));
  }
  return s;
}
function villageIcon(v, own) {
  if (own) {
    return `<g class="v" transform="scale(1.5)">${'<ellipse cx="0" cy="4" rx="40" ry="10" fill="#0003"/>'}
      <rect x="-30" y="-24" width="60" height="26" fill="#cfd2d8" ${ST}/>
      ${[-30, 18].map(x => `<rect x="${x}" y="-44" width="12" height="46" fill="#bfc3ca" ${ST}/><polygon points="${x - 3},-44 ${x + 6},-58 ${x + 15},-44" fill="#2f5fa8" ${ST}/>`).join('')}
      <rect x="-10" y="-52" width="20" height="54" fill="#d6d9de" ${ST}/><polygon points="-14,-52 0,-70 14,-52" fill="#2f5fa8" ${ST}/>
      <path d="M-7 2V-12A7 7 0 0 1 7 -12V2Z" fill="#4a3220" ${ST}/><line x1="0" y1="-70" x2="0" y2="-86" stroke="#3a2c20" stroke-width="2"/><path class="wave" d="M0 -86l16 5-16 6z" fill="#f2c230" ${ST}/></g>`;
  }
  const n = 2 + v.lv, off = [[-18, 0], [16, -2], [0, -12], [-30, -10], [30, -12], [-12, 8], [20, 8]];
  let s = '<g class="v"><ellipse cx="0" cy="6" rx="48" ry="12" fill="#0003"/>';
  for (let i = 0; i < Math.min(n, 7); i++) { const [x, y] = off[i]; s += G.mapHouse(x, y + 2, .9 + (i === 2 ? .25 : 0), i % 2 ? '#b8452f' : '#8a5a2b'); }
  if (v.lv >= 4) s += `<rect x="-46" y="4" width="92" height="4" fill="#7a5a3a" ${ST}/>`;
  s += `<line x1="38" y1="-6" x2="38" y2="-40" stroke="#3a2c20" stroke-width="2"/><path class="wave" d="M38 -40l16 5-16 6z" fill="#b23a2e" ${ST}/></g>`;
  return s;
}
G.buildMap = () => {
  const S = G.S;
  let s = mapBG();
  for (const v of G.VILLAGES) s += `<path class="road" d="M${G.HOME.x} ${G.HOME.y}Q${(G.HOME.x + v.x) / 2 + (v.y - G.HOME.y) * .12} ${(G.HOME.y + v.y) / 2 - (v.x - G.HOME.x) * .12} ${v.x} ${v.y}"/>`;
  s += '<g id="vils"></g><g id="mk"></g>';
  s += `<rect width="1000" height="640" fill="url(#mv)" pointer-events="none"/>`;
  $('map').innerHTML = s;
  G.renderVils();
};
G.renderVils = () => {
  const S = G.S; let s = '';
  s += `<g class="vil" data-v="home" transform="translate(${G.HOME.x} ${G.HOME.y})"><ellipse class="hl" cx="0" cy="4" rx="80" ry="24"/>${villageIcon(null, true)}
    <text class="mlab" y="30">Dein Dorf</text></g>`;
  for (const v of G.VILLAGES) {
    const vs = S.vill[v.id], rest = vs.back > S.t;
    s += `<g class="vil ${G.ui.vsel === v.id ? 'sel' : ''} ${rest ? 'off' : ''}" data-v="${v.id}" tabindex="0" role="button" aria-label="${v.n}" transform="translate(${v.x} ${v.y})"><ellipse class="hl" cx="0" cy="6" rx="64" ry="20"/>${villageIcon(v)}
      <text class="mlab" y="30">${v.n}</text><text class="mlab sub" y="44">${rest ? 'erholt sich …' : v.owner + ' · Stufe ' + v.lv}</text></g>`;
  }
  $('vils').innerHTML = s;
};

// Märsche (Marker)
G.renderMarkers = () => {
  const S = G.S; let s = '';
  for (const m of S.moves) {
    const v = G.VILLAGES.find(x => x.id === m.vid);
    const p = m.arrived ? 1 : Math.min(1, Math.max(0, (S.t - m.t0) / (m.t1 - m.t0)));
    const a = m.dir === 'out' ? G.HOME : v, b = m.dir === 'out' ? v : G.HOME;
    const mx = (G.HOME.x + v.x) / 2 + (v.y - G.HOME.y) * .12, my = (G.HOME.y + v.y) / 2 - (v.x - G.HOME.x) * .12;
    // Punkt auf der quadratischen Kurve (Richtung beachten)
    const t = m.dir === 'out' ? p : 1 - p;
    const x = (1 - t) ** 2 * G.HOME.x + 2 * (1 - t) * t * mx + t * t * v.x, y = (1 - t) ** 2 * G.HOME.y + 2 * (1 - t) * t * my + t * t * v.y;
    const n = G.UKEYS.reduce((q, u) => q + (m.units[u] || 0), 0);
    s += `<g transform="translate(${x} ${y - 12})"><ellipse cy="12" rx="14" ry="4" fill="#0004"/><circle r="15" fill="${m.dir === 'out' ? '#2f5fa8' : '#3a7a40'}" stroke="#f4eddc" stroke-width="2.5"/><text text-anchor="middle" dominant-baseline="central" font-size="17" fill="#fff" style="font-family:serif">${m.dir === 'out' ? '⚔' : '⌂'}</text>
      <rect x="-22" y="-34" width="44" height="16" rx="8" fill="#1a130c"/><text y="-26" text-anchor="middle" dominant-baseline="central" font-size="11" fill="#f4eddc" font-weight="700">${n + 1} · ${G.dur(Math.max(0, m.t1 - S.t))}</text></g>`;
  }
  $('mk').innerHTML = s;
};

// ---- Panel
function costR(a) { return a.map((x, i) => `<span>${G.resIcon(G.RES[i][0])}${fmt(x)}</span>`).join(''); }
function defaultArmy() {
  const a = {}; for (const u of G.UKEYS) a[u] = Math.min(G.S.units[u], G.U[u].slots); return a;
}
function mPanelHTML() {
  const S = G.S; let h = '';
  const v = G.VILLAGES.find(x => x.id === G.ui.vsel);
  if (v) {
    const vs = S.vill[v.id], rest = vs.back > S.t;
    if (!G.ui.army) G.ui.army = defaultArmy();
    for (const u of G.UKEYS) G.ui.army[u] = Math.min(G.ui.army[u] || 0, S.units[u], G.U[u].slots);
    const a = G.ui.army, gp = G.garrisonPower(vs.garr), ap = G.armyPower(a), ratio = ap / gp;
    const verdict = rest ? '' : ratio > 1.8 ? ['Deutlich überlegen', 'grn'] : ratio > 1.15 ? ['Leicht überlegen', 'grn'] : ratio > .85 ? ['Ausgeglichen', ''] : ratio > .5 ? ['Unterlegen', 'red'] : ['Aussichtslos', 'red'];
    h += `<div class="card"><h3>${v.n}</h3><p class="small" style="margin:0">${v.owner} · Stufe ${v.lv} · ${G.dist(v).toFixed(1)} Felder · Marsch ${G.dur(G.marchTime(v))}</p>`;
    if (rest) h += `<p class="small">Das Dorf wurde gerade geplündert und erholt sich noch (${G.dur(vs.back - S.t)}).</p></div>`;
    else {
      h += `<h4 style="margin-top:12px">Spähbericht</h4><div>${Object.entries(vs.garr).filter(([, n]) => n).map(([u, n]) => `<span class="ut"><span class="gl">${G.U[u].g}</span><b>${n}</b></span>`).join('')}<span class="ut"><span class="gl">♚</span><b>1</b></span></div>
        <h4 style="margin-top:10px">Mögliche Beute</h4><div class="cost">${costR(vs.stock.map(x => Math.floor(x)))}</div></div>`;
      h += `<div class="card"><h4>Dein Angriffsheer</h4>`;
      for (const u of G.UKEYS) {
        const U = G.U[u], max = Math.min(S.units[u], U.slots);
        h += `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin:4px 0"><span><span class="gl">${U.g}</span> ${U.n} <span class="small">(${S.units[u]} im Dorf${S.units[u] > U.slots ? ', max. ' + U.slots + ' im Kampf' : ''})</span></span>
          <span class="step"><button data-ad="-1" data-u="${u}" ${a[u] <= 0 ? 'disabled' : ''}>−</button><b style="min-width:22px;text-align:center">${a[u]}</b><button data-ad="1" data-u="${u}" ${a[u] >= max ? 'disabled' : ''}>+</button></span></div>`;
      }
      h += `<p class="small">Der Feldherr ♚ zieht immer mit. Stirbt er, ist die Schlacht verloren.</p>
        <div class="meter" title="Kräfteverhältnis"><i style="width:${Math.min(100, ap / (ap + gp) * 100)}%;background:#4a8ad8"></i><i style="flex:1;background:#c0483a"></i></div>
        <div class="row" style="justify-content:space-between;margin-top:0"><span class="small">Dein Heer / Verteidiger</span><span class="tag ${verdict[1]}">${verdict[0]}</span></div>
        <div class="row"><button class="go" id="bAtk" ${G.UKEYS.some(u => a[u] > 0) ? '' : 'disabled'}>Angreifen</button></div>
        ${G.UKEYS.some(u => a[u] > 0) ? '' : '<p class="small">Bilde zuerst Truppen im Dorf aus.</p>'}</div>`;
    }
  } else h += `<div class="card"><h3>Weltkarte</h3><p class="small">Wähle ein fremdes Dorf, um es auszuspähen und anzugreifen. Dein Heer marschiert über die Karte; bei Ankunft beginnt die Schlacht auf dem Schachbrett. Mit Beute und Überlebenden kehrt es heim.</p></div>`;
  h += '<div class="card"><h4>Märsche</h4>';
  if (!S.moves.length) h += '<p class="small" style="margin:0">Kein Heer unterwegs.</p>';
  S.moves.forEach((m, i) => {
    const vv = G.VILLAGES.find(x => x.id === m.vid), n = G.UKEYS.reduce((q, u) => q + (m.units[u] || 0), 0);
    h += `<div class="mv"><span>${m.dir === 'out' ? 'Marsch nach' : 'Heimkehr von'} ${vv.n} <span class="small">(${n}+♚)</span></span><span class="small" id="mt${i}"></span><div class="prog"><i id="mp${i}"></i></div></div>`;
  });
  h += `</div><div class="card"><h4>Bilanz</h4><span class="tag grn">Siege: ${S.stats.wins}</span> <span class="tag red">Niederlagen: ${S.stats.losses}</span></div>`;
  return h;
}
function mKey() {
  const S = G.S; return [G.ui.vsel, JSON.stringify(G.ui.army), JSON.stringify(S.units), S.moves.map(m => m.id + m.dir).join(), S.vill[G.ui.vsel] && (S.vill[G.ui.vsel].back > S.t), S.stats.wins, S.stats.losses].join('|');
}
G.renderMPanel = () => { $('mpanel').innerHTML = mPanelHTML(); G.ui.mkey = mKey(); };
G.tickWorld = () => {
  const S = G.S;
  if (mKey() !== G.ui.mkey) { G.renderMPanel(); G.renderVils(); }
  G.renderMarkers();
  S.moves.forEach((m, i) => { const p = $('mp' + i), t = $('mt' + i); const q = m.arrived ? 1 : (S.t - m.t0) / (m.t1 - m.t0); if (p) p.style.width = Math.min(100, q * 100) + '%'; if (t) t.textContent = m.arrived ? 'angekommen' : G.dur(m.t1 - S.t); });
};
G.initWorld = () => {
  G.buildMap();
  $('map').addEventListener('click', e => {
    const g = e.target.closest('.vil'); if (!g) return;
    G.sfx('click');
    G.ui.vsel = g.dataset.v === 'home' ? null : g.dataset.v; G.ui.army = null; G.renderVils(); G.renderMPanel();
    if (g.dataset.v === 'home') G.setView('village');
  });
  $('map').addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('.vil')) { e.preventDefault(); e.target.closest('.vil').dispatchEvent(new MouseEvent('click', { bubbles: true })); } });
  $('mpanel').addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.ad) { const u = t.dataset.u; G.ui.army[u] = Math.max(0, Math.min(G.U[u].slots, G.S.units[u], G.ui.army[u] + +t.dataset.ad)); G.renderMPanel(); }
    if (t.id === 'bAtk') { if (G.sendArmy(G.ui.vsel, G.ui.army)) { G.sfx('march'); G.toast('Das Heer ist aufgebrochen.'); G.ui.army = null; G.renderMPanel(); } }
  });
  G.on('reset', () => { G.ui.vsel = null; G.ui.army = null; G.buildMap(); G.renderMPanel(); });
};
}
