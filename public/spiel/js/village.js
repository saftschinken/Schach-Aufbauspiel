// Dorfansicht: Szene, Gebäudepanel, Rekrutierung, Effekte.
G.ui = { sel: null, cnt: {}, view: 'village', key: '' };
{
const $ = id => document.getElementById(id);
const NS = 'http://www.w3.org/2000/svg';
const fmt = n => Math.floor(n).toLocaleString('de-DE');
const real = gs => gs / G.S.speed;
const dur = gs => { const s = Math.max(0, Math.ceil(real(gs))); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
G.fmt = fmt; G.dur = dur;
const RCOL = { h: '#e0a860', s: '#d3d6db', e: '#ffb36b' };
const scaleOf = L => (L ? 0.7 + 0.035 * L : 1);

// ---- Ton (kleine Synthesizer-Klänge, keine Dateien)
let ac = null; G.muted = false;
G.sfx = kind => {
  if (G.muted) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const seq = { built: [523, 659, 784, 1047], queued: [196, 147], trained: [660, 880], click: [440], hit: [150, 100], win: [523, 659, 784, 1047, 1319], lose: [330, 262, 196], march: [262, 330] }[kind] || [440];
    seq.forEach((f, i) => {
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * 0.09;
      o.type = kind === 'hit' || kind === 'queued' ? 'triangle' : 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.12, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
      o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 0.25);
    });
  } catch (e) {}
};

// ---- Effekte in der Szene
const fxl = () => $('fx');
function el(tag, attrs, parent) { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); (parent || fxl()).appendChild(e); return e; }
G.float = (x, y, txt, color, small) => {
  const t = el('text', { x, y, fill: color || '#f2c230', class: 'fl' + (small ? ' small' : '') }); t.textContent = txt;
  setTimeout(() => t.remove(), 1700);
};
G.puff = (x, y, n = 8, col = '#e9dcc0') => {
  for (let i = 0; i < n; i++) {
    const a = Math.PI * (1 + Math.random()), d = 20 + Math.random() * 40;
    const c = el('circle', { cx: x + (Math.random() - .5) * 40, cy: y, r: 5 + Math.random() * 6, fill: col, class: 'pf', opacity: .85 });
    c.style.setProperty('--dx', Math.cos(a) * d + 'px'); c.style.setProperty('--dy', Math.sin(a) * d * .7 + 'px');
    setTimeout(() => c.remove(), 950);
  }
};
G.sparkle = (x, y, n = 10) => {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, d = 30 + Math.random() * 60;
    const c = el('polygon', { points: '0,-6 2,-2 6,0 2,2 0,6 -2,2 -6,0 -2,-2', fill: i % 2 ? '#fff6c8' : '#f2c230', class: 'sp' }, el('g', { transform: `translate(${x} ${y})` }));
    c.style.setProperty('--dx', Math.cos(a) * d + 'px'); c.style.setProperty('--dy', Math.sin(a) * d - 20 + 'px');
    setTimeout(() => c.remove(), 1150);
  }
};
G.toast = (txt, col) => {
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = txt; if (col) t.style.borderColor = col;
  $('toasts').appendChild(t); setTimeout(() => t.remove(), 4100);
};

// ---- Szene
function unitTokens(b) {
  const D = G.B[b]; if (!D.u || !G.S.lv[b]) return '';
  let s = '', x = -34;
  for (const u of D.u) {
    const n = G.S.units[u], U = G.U[u];
    for (let i = 0; i < Math.min(n, 5); i++) { s += `<g class="ptok"><circle cx="${x}" cy="38" r="9" fill="${U.color}"/><text x="${x}" y="38">${U.g}</text></g>`; x += 15; }
    if (n > 5) s += `<text x="${x + 2}" y="42" fill="#fff" font-size="12" font-weight="700" style="paint-order:stroke;stroke:#1a130c;stroke-width:3px">×${n}</text>`;
  }
  return s;
}
function bldHTML(b) {
  const S = G.S, D = G.B[b], L = S.lv[b], qi = S.bq.findIndex(q => q.b === b);
  const lock = !L && !G.reqOk(D.req), sc = scaleOf(L);
  const art = L ? G.art[b](L) : G.art.plot();
  const building = qi >= 0;
  const w = 130, h = 70 + L * 9;
  const cls = ['bld', G.ui.sel === b ? 'sel' : '', lock ? 'lock' : '', building && qi === 0 ? 'work' : ''].join(' ');
  let s = `<g class="${cls}" id="b-${b}" data-b="${b}" tabindex="0" role="button" aria-label="${D.n}, Stufe ${L}" transform="translate(${D.x} ${D.y})">`;
  s += `<rect x="-62" y="${-h * sc}" width="124" height="${h * sc + 50}" fill="transparent"/>`;
  s += `<ellipse class="ring" cx="0" cy="4" rx="${64 * Math.max(1, sc)}" ry="18"/>`;
  s += `<g class="inner" style="opacity:${building && !L ? .7 : 1}"><g transform="scale(${sc})">${art}${building && qi === 0 ? G.art.scaffold(w, h) : ''}</g></g>`;
  s += unitTokens(b);
  const lab = L ? `${D.n}` : lock ? `${D.n} 🔒` : `${D.n}`;
  const lv = L ? `Stufe ${L}` : building ? 'Wird gebaut' : lock ? 'Gesperrt' : 'Bauplatz';
  s += `<g class="lab" transform="translate(0 ${unitTokens(b) ? 62 : 22})"><rect x="-56" y="-12" width="112" height="30" rx="8"/><text y="1">${lab}</text><text class="lv" y="14" font-size="11">${lv}</text></g>`;
  s += `<g transform="translate(${46 * Math.max(1, sc)} ${-h * sc * .8})"><g class="up"><circle r="13" fill="#78c15a" stroke="#1a130c" stroke-width="2"/><path d="M0 7V-6M-6 -1L0 -7 6 -1" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g></g>`;
  if (building && qi === 0) s += `<g transform="translate(0 ${-h * sc - 22})"><rect x="-40" y="-5" width="80" height="10" rx="5" fill="#1a130c" stroke="#f4eddc" stroke-width="1.5"/><rect id="pb-${b}" x="-39" y="-4" width="0" height="8" rx="4" fill="#f2c230"/></g>`;
  else if (building) s += `<g transform="translate(0 ${-h * sc - 22})"><circle r="11" fill="#1a130c" stroke="#f4eddc" stroke-width="1.5"/><text y="1" text-anchor="middle" dominant-baseline="central" font-size="12" fill="#f4eddc">⏳</text></g>`;
  return s + '</g>';
}
G.renderScene = () => {
  const order = G.BORDER.slice().sort((a, b) => G.B[a].y - G.B[b].y || G.B[a].x - G.B[b].x);
  $('blds').innerHTML = order.map(bldHTML).join('');
  G.updateCan();
};
G.updateCan = () => {
  for (const b of G.BORDER) {
    const g = $('b-' + b); if (!g) continue;
    const L = G.S.lv[b], k = G.buildCheck(b);
    g.classList.toggle('can', L >= 1 && k.ok);
  }
};
G.buildScene = () => {
  $('scene').innerHTML = G.sceneBG() + '<g id="blds"></g><g id="fx"></g>';
  G.renderScene();
};

// ---- Panel
function costHTML(c) { return `<span class="cost">${G.RES.map(([k, n], i) => `<span class="${G.S.res[k] >= c[i] ? '' : 'no'}">${G.resIcon(k)}${fmt(c[i])}</span>`).join('')}</span>`; }
function effect(b, L) {
  const D = G.B[b];
  switch (b) {
    case 'rathaus': return `Bauzeit −${Math.round((1 - 0.94 ** (L - 1)) * 100)} %`;
    case 'saege': case 'bruch': case 'mine': return `${fmt(G.prod(L) * G.S.speed / 60)} pro Minute`;
    case 'lager': return `Lagert je ${fmt(G.cap(L))}`;
    case 'hof': return `Platz für ${G.popCap(L)} Bevölkerung`;
    default: return D.u ? `Ausbildung ${(G.utime(D.u[0], L) / G.S.speed).toFixed(1)} s je Einheit` : '';
  }
}
function detailHTML() {
  const b = G.ui.sel, S = G.S;
  if (!b) return `<div class="card"><h3>Dein Dorf</h3><p class="small">Tippe auf ein Gebäude oder einen Bauplatz. Gebäude wachsen sichtbar mit jeder Stufe. In Kaserne, Schießstand, Reitstall und Gardehalle bildest du verschiedene Einheiten aus. Mit ihnen ziehst du auf der Weltkarte gegen andere Dörfer.</p></div>`;
  const D = G.B[b], L = S.lv[b], k = G.buildCheck(b);
  let h = `<div class="card"><h3>${D.n}<span class="lvl">${L ? 'Stufe ' + L : 'Bauplatz'}</span></h3><p class="small" style="margin-top:2px">${D.d}</p>`;
  h += '<dl class="kv">';
  if (L) h += `<dt>Jetzt</dt><dd>${effect(b, L)}</dd>`;
  if (k.L && k.L <= G.MAXLV) h += `<dt>Stufe ${k.L}</dt><dd>${effect(b, k.L)}</dd>`;
  if (k.c) h += `<dt>Kosten</dt><dd>${costHTML(k.c)}</dd><dt>Bauzeit</dt><dd>${dur(G.buildTime(b, k.L))}</dd>`;
  h += '</dl>';
  const label = L ? `Auf Stufe ${k.L || L} ausbauen` : 'Bauen';
  h += `<div class="row"><button class="go" id="bBuild" ${k.ok ? '' : 'disabled'}>${k.L > G.MAXLV ? 'Maximal' : label}</button></div>`;
  if (!k.ok) h += `<p class="small">${k.why}${k.wait != null && isFinite(k.wait) ? `, noch ca. ${dur(k.wait)}` : ''}.</p>`;
  h += '</div>';
  if (D.u && L) for (const u of D.u) {
    const U = G.U[u], max = G.recruitMax(u), n = Math.min(Math.max(1, G.ui.cnt[u] || 1), Math.max(1, max));
    G.ui.cnt[u] = n;
    h += `<div class="card"><h4>Ausbilden</h4><div class="unit"><div class="tok" style="background:${U.color}">${U.g}</div><div><b>${U.n}</b> <span class="small">zieht wie ${U.chess}</span>
      <div class="st"><span>${G.SWORD}${U.atk}</span><span>${G.HEART}${U.hp}</span><span class="small" style="margin:0">Bev. ${U.pop}</span></div></div></div>
      <p class="small">${U.d}</p>
      <dl class="kv"><dt>Kosten</dt><dd>${costHTML(U.c)}</dd><dt>Dauer</dt><dd>${(G.utime(u, L) / S.speed).toFixed(1)} s je Einheit</dd></dl>
      <div class="row"><div class="step"><button data-st="-1" data-u="${u}">−</button><input type="number" min="1" max="${Math.max(1, max)}" value="${n}" data-cnt="${u}" aria-label="Anzahl"><button data-st="1" data-u="${u}">+</button><button data-max="${u}">Max</button></div>
      <button class="go" data-rec="${u}" ${max >= 1 ? '' : 'disabled'}>Ausbilden</button></div>
      ${max < 1 ? `<p class="small">${S.res.h < U.c[0] || S.res.s < U.c[1] || S.res.e < U.c[2] ? 'Zu wenig Rohstoffe.' : 'Bevölkerungslimit erreicht, baue das Gehöft aus.'}</p>` : ''}</div>`;
  }
  return h;
}
function queueHTML() {
  const S = G.S; let h = '<div class="card"><h4>Bauschleife</h4>';
  if (!S.bq.length) h += '<p class="small" style="margin:0">Nichts im Bau. Wähle ein Gebäude.</p>';
  S.bq.forEach((q, i) => { h += `<div class="q"><span>${G.B[q.b].n} → Stufe ${q.to}</span><span><span id="qt${i}" class="small"></span> <button data-cb="${i}" title="Abbrechen, Rohstoffe zurück">✕</button></span><div class="prog"><i id="qp${i}"></i></div></div>`; });
  h += '</div>';
  const any = Object.keys(S.rq).some(b => S.rq[b].length);
  if (any) {
    h += '<div class="card"><h4>Ausbildung</h4>';
    for (const b in S.rq) S.rq[b].forEach((q, i) => { h += `<div class="q"><span>${q.n}× ${G.U[q.u].n} <span class="small">(${G.B[b].n})</span></span><span><span id="rt${b}${i}" class="small"></span> <button data-cr="${b}:${i}" title="Abbrechen">✕</button></span><div class="prog"><i id="rp${b}${i}"></i></div></div>`; });
    h += '</div>';
  }
  const S2 = G.S, moving = S2.moves.length;
  h += '<div class="card"><h4>Truppen im Dorf</h4>' + G.UKEYS.map(u => `<span class="ut" title="${G.U[u].n}"><span class="gl">${G.U[u].g}</span><b>${S2.units[u]}</b></span>`).join('') + `<span class="ut" title="Feldherr, zieht immer mit"><span class="gl">♚</span><b>1</b></span>`;
  if (moving) h += `<p class="small">${moving} Heer${moving > 1 ? 'e' : ''} unterwegs, siehe Weltkarte.</p>`;
  h += '</div>';
  h += `<details class="small"><summary>Testhilfen (Prototyp)</summary><div class="row"><button id="dRes">+1000 Rohstoffe</button><button id="dFast">Bau sofort fertig</button><button id="dReset" class="bad">Neues Spiel</button></div></details>`;
  return h;
}
G.renderPanel = () => { $('panel').innerHTML = detailHTML() + queueHTML(); G.ui.key = panelKey(); };
function panelKey() {
  const S = G.S, b = G.ui.sel; let k = [b, S.bq.map(q => q.b + q.to).join(), JSON.stringify(S.units), JSON.stringify(Object.values(S.rq).map(q => q.map(x => x.u + x.n))), G.popUsed(), S.lv.hof, S.speed].join('|');
  if (b) { const c = G.buildCheck(b); k += c.ok + (c.why || '') + (c.c ? c.c.map((x, i) => S.res[G.RES[i][0]] >= x).join() : ''); const D = G.B[b]; if (D.u) for (const u of D.u) k += G.recruitMax(u) + ':' + G.ui.cnt[u]; if (D.u) k += S.lv[b]; }
  return k;
}

// ---- Tick
let lastFull = 0, prodAcc = {};
G.tickVillage = (now) => {
  const S = G.S, r = G.rate(), cap = G.capNow();
  // Ressourcenleiste
  const chips = $('chips');
  if (!chips.firstChild) chips.innerHTML = G.RES.map(([k, n]) => `<div class="rc" id="rc-${k}" title="${n}">${G.resIcon(k)}<div><b id="rv-${k}"></b> <small id="rr-${k}"></small><div class="bar"><i id="rb-${k}"></i></div></div></div>`).join('') +
    `<div class="rc" id="rc-pop" title="Bevölkerung: Einheiten, die dein Gehöft ernähren kann">${G.resIcon('pop')}<div><b id="rv-pop"></b><div class="bar"><i id="rb-pop"></i></div></div></div>`;
  for (const [k] of G.RES) {
    $('rv-' + k).textContent = fmt(S.res[k]); $('rr-' + k).textContent = `/ ${fmt(cap)}  +${fmt(r[k] * S.speed / 60)}/Min.`;
    $('rb-' + k).style.width = Math.min(100, S.res[k] / cap * 100) + '%';
    $('rc-' + k).classList.toggle('full', S.res[k] >= cap - 0.5);
  }
  const pu = G.popUsed(), pc = G.popCap(S.lv.hof);
  $('rv-pop').textContent = `${pu} / ${pc}`; $('rb-pop').style.width = Math.min(100, pu / pc * 100) + '%';
  // Bauschleife / Ausbildung
  S.bq.forEach((q, i) => {
    const p = $('qp' + i); if (p) p.style.width = (i === 0 ? (1 - q.left / q.total) * 100 : 0) + '%';
    const t = $('qt' + i); if (t) t.textContent = i === 0 ? dur(q.left) : 'wartet';
    if (i === 0) { const pb = $('pb-' + q.b); if (pb) pb.setAttribute('width', 78 * (1 - q.left / q.total)); }
  });
  for (const b in S.rq) S.rq[b].forEach((q, i) => {
    const per = G.utime(q.u, S.lv[b]), p = $('rp' + b + i), t = $('rt' + b + i);
    if (p) p.style.width = (i === 0 ? (1 - q.left / per) * 100 : 0) + '%';
    if (t) t.textContent = i === 0 ? dur(q.left + (q.n - 1) * per) : 'wartet';
  });
  // Hinweis
  const hint = $('hint');
  let txt = '';
  if (S.bq[0]) txt = `Es wird gebaut: <b>${G.B[S.bq[0].b].n}</b> (Stufe ${S.bq[0].to}).`;
  else { const c = G.BORDER.filter(b => S.lv[b] >= 1 && G.buildCheck(b).ok); txt = c.length ? `Du kannst jetzt ausbauen: <b>${c.slice(0, 3).map(b => G.B[b].n).join(', ')}</b> (grüner Pfeil).` : 'Sammle Rohstoffe, dann kannst du weiter ausbauen.'; }
  if (S.units.fuss + S.units.kav + S.units.bogen + S.units.garde >= 4 && !S.stats.wins && !S.moves.length) txt += ' Deine Truppen warten auf der <b>Weltkarte</b> auf ihren ersten Einsatz.';
  if (hint.dataset.t !== txt) { hint.innerHTML = txt; hint.dataset.t = txt; }
  if (G.ui.view === 'village') {
    if (panelKey() !== G.ui.key && !$('panel').contains(document.activeElement && document.activeElement.tagName === 'INPUT' ? document.activeElement : null)) G.renderPanel();
    G.updateCan();
    // Baustellen- und Produktionseffekte
    if (S.bq[0] && now - (G.lastDust || 0) > 450) { G.lastDust = now; const D = G.B[S.bq[0].b]; G.puff(D.x + (Math.random() - .5) * 60, D.y - 4, 2, '#d9c08d'); }
    for (const b of ['saege', 'bruch', 'mine']) {
      const k = { saege: 'h', bruch: 's', mine: 'e' }[b];
      prodAcc[b] = (prodAcc[b] || 0) + (now - (G.lastTick || now)) / 1000;
      if (prodAcc[b] > 3.2) { prodAcc[b] = 0; const n = r[k] * 3.2 * S.speed / 3600; if (n >= 1 && S.lv[b]) { const D = G.B[b]; G.float(D.x + 20, D.y - 70 - S.lv[b] * 5, '+' + fmt(n), RCOL[k], true); } }
    }
  }
  G.lastTick = now;
};

// ---- Ereignisse
G.initVillage = () => {
  G.buildScene();
  $('scene').addEventListener('click', e => {
    const g = e.target.closest('.bld'); if (!g) { G.ui.sel = null; G.renderScene(); G.renderPanel(); return; }
    G.ui.sel = g.dataset.b; G.sfx('click'); G.renderScene(); G.renderPanel();
  });
  $('scene').addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('.bld')) { e.preventDefault(); e.target.closest('.bld').dispatchEvent(new MouseEvent('click', { bubbles: true })); } });
  $('panel').addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t) return;
    const S = G.S;
    if (t.id === 'bBuild') { G.build(G.ui.sel); }
    else if (t.dataset.cb) G.cancelBuild(+t.dataset.cb);
    else if (t.dataset.cr) { const [b, i] = t.dataset.cr.split(':'); G.cancelRecruit(b, +i); }
    else if (t.dataset.rec) { const u = t.dataset.rec; if (G.recruit(u, G.ui.cnt[u] || 1)) { G.sfx('trained'); } }
    else if (t.dataset.st) { const u = t.dataset.u; G.ui.cnt[u] = Math.max(1, Math.min(G.recruitMax(u) || 1, (G.ui.cnt[u] || 1) + +t.dataset.st)); }
    else if (t.dataset.max) G.ui.cnt[t.dataset.max] = Math.max(1, G.recruitMax(t.dataset.max));
    else if (t.id === 'dRes') { G.sync(); for (const [k] of G.RES) S.res[k] = Math.min(G.capNow(), S.res[k] + 1000); G.save(); }
    else if (t.id === 'dFast') { G.sync(); G.advance(Math.max(...S.bq.map(q => q.left), 0) + 1); G.save(); }
    else if (t.id === 'dReset') { if (t.dataset.arm) { G.reset(); return; } t.dataset.arm = 1; t.textContent = 'Wirklich löschen?'; return; }
    G.renderPanel();
  });
  $('panel').addEventListener('change', e => { const u = e.target.dataset.cnt; if (u) { G.ui.cnt[u] = Math.max(1, Math.min(G.recruitMax(u) || 1, +e.target.value || 1)); G.renderPanel(); } });

  G.on('queued', ({ b }) => {
    const D = G.B[b]; G.sfx('queued'); G.renderScene(); G.renderPanel();
    G.puff(D.x, D.y - 8, 10, '#d9c08d');
    const k = G.costAt(b, G.S.bq.find(q => q.b === b).to);
  });
  G.on('built', ({ b, L }) => {
    const D = G.B[b]; G.sfx('built');
    G.renderScene(); G.renderPanel();
    const g = $('b-' + b);
    if (g) { g.classList.add('pop'); setTimeout(() => g.classList.remove('pop'), 900); }
    const hh = 70 + L * 9;
    G.puff(D.x, D.y, 14, '#efe3c6'); G.sparkle(D.x, D.y - hh * .5, 14);
    G.float(D.x, D.y - hh * scaleOf(L) - 18, L === 1 ? 'Gebaut!' : `Stufe ${L}!`, '#f2c230');
    if (G.ui.view !== 'village') G.toast(`${D.n} ist jetzt auf Stufe ${L}.`, '#f2c230');
    else if (L % 3 === 0 || L === 1) G.toast(`${D.n}: Stufe ${L}. Das Gebäude sieht nun ${L >= 9 ? 'prächtig' : L >= 6 ? 'stattlich' : 'größer'} aus.`);
    G.save();
  });
  G.on('trained', ({ b, u }) => {
    G.sfx('trained'); G.renderScene(); const D = G.B[b];
    G.float(D.x, D.y + 20, `+1 ${G.U[u].n}`, G.U[u].color, true); G.puff(D.x, D.y + 30, 4, '#e9dcc0');
    if (G.ui.view !== 'village') G.toast(`${G.U[u].n} ausgebildet.`);
  });
  G.on('cancel', () => { G.renderScene(); });
  G.on('reset', () => { G.ui = { sel: null, cnt: {}, view: 'village', key: '' }; G.buildScene(); G.renderPanel(); G.setView('village'); });
};
}
