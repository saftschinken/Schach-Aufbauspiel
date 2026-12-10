// Schach-Kampf: Regelwerk „Gefecht“ (Angriff/Leben), KI-Gegner und Brettansicht.
G.T = {
  P: { u: 'fuss', name: 'Fußvolk', short: 'Fußvolk', chess: 'Bauer', g: '♟', hp: 10, atk: 4, ranged: false },
  N: { u: 'kav', name: 'Kavallerie', short: 'Kavallerie', chess: 'Springer', g: '♞', hp: 12, atk: 6, ranged: false },
  B: { u: 'bogen', name: 'Bogenschützen', short: 'Bogen', chess: 'Läufer', g: '♝', hp: 8, atk: 4, ranged: true },
  R: { u: 'bogen', name: 'Bogenschützen', short: 'Bogen', chess: 'Turm', g: '♜', hp: 8, atk: 4, ranged: true },
  Q: { u: 'garde', name: 'Garde', short: 'Garde', chess: 'Dame', g: '♛', hp: 16, atk: 7, ranged: false },
  K: { u: null, name: 'Feldherr', short: 'Feldherr', chess: 'König', g: '♚', hp: 12, atk: 3, ranged: false }
};
const T = G.T;
const FILES = 'abcdefgh';
const SIDE = ['Du', 'Gegner'];
const sqName = (r, c) => FILES[c] + (8 - r);
const on = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;

// ---------- Aufstellung
G.formation = (army, side) => {
  const b = Array.from({ length: 8 }, () => Array(8).fill(null));
  const back = side === 0 ? 7 : 0, pawn = side === 0 ? 6 : 1;
  const put = (r, c, t, orig) => (b[r][c] = { t, side, hp: T[t].hp, orig });
  put(back, 4, 'K', 'feld');
  if (army.garde > 0) put(back, 3, 'Q', 'garde');
  [1, 6].slice(0, army.kav | 0).forEach(c => put(back, c, 'N', 'kav'));
  [[2, 'B'], [5, 'B'], [0, 'R'], [7, 'R']].slice(0, army.bogen | 0).forEach(([c, t]) => put(back, c, t, 'bogen'));
  [4, 3, 5, 2, 6, 1, 7, 0].slice(0, army.fuss | 0).forEach(c => put(pawn, c, 'P', 'fuss'));
  return b;
};
G.clampArmy = a => {
  const o = {};
  for (const u of G.UKEYS) o[u] = Math.max(0, Math.min(a[u] || 0, G.U[u].slots));
  return o;
};

// ---------- Regeln
function moves(b, r, c) {
  const p = b[r][c], out = []; if (!p) return out;
  const add = (rr, cc) => {
    if (!on(rr, cc)) return false;
    const q = b[rr][cc];
    if (!q) { out.push({ r: rr, c: cc, atk: false }); return true; }
    if (q.side !== p.side) out.push({ r: rr, c: cc, atk: true });
    return false;
  };
  const slide = dirs => dirs.forEach(([dr, dc]) => { let rr = r + dr, cc = c + dc; while (add(rr, cc)) { rr += dr; cc += dc; } });
  const step = offs => offs.forEach(([dr, dc]) => add(r + dr, c + dc));
  const D = [[1, 1], [1, -1], [-1, 1], [-1, -1]], O = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  switch (p.t) {
    case 'P': {
      const d = p.side === 0 ? -1 : 1, start = p.side === 0 ? 6 : 1;
      if (on(r + d, c) && !b[r + d][c]) {
        out.push({ r: r + d, c, atk: false });
        if (r === start && !b[r + 2 * d][c]) out.push({ r: r + 2 * d, c, atk: false });
      }
      for (const dc of [-1, 1]) { const rr = r + d, cc = c + dc; if (on(rr, cc) && b[rr][cc] && b[rr][cc].side !== p.side) out.push({ r: rr, c: cc, atk: true }); }
      break;
    }
    case 'N': step([[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]]); break;
    case 'B': slide(D); break;
    case 'R': slide(O); break;
    case 'Q': slide(D.concat(O)); break;
    case 'K': step(D.concat(O)); break;
  }
  return out;
}
function threatened(b, side) {
  let kr = -1, kc = -1;
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { const p = b[r][c]; if (p && p.t === 'K' && p.side === side) { kr = r; kc = c; } }
  if (kr < 0) return false;
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
    const p = b[r][c];
    if (p && p.side !== side && moves(b, r, c).some(m => m.atk && m.r === kr && m.c === kc)) return true;
  }
  return false;
}
function hasMoves(b, side) {
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { const p = b[r][c]; if (p && p.side === side && moves(b, r, c).length) return true; }
  return false;
}
const cloneSt = s => ({ b: s.b.map(r => r.map(p => p && { ...p })), turn: s.turn, n: s.n, winner: s.winner, log: [], last: null });

// Führt einen Zug aus. Gibt Effekte für die Anzeige zurück.
function act(S, fr, fc, m, sim) {
  const b = S.b, a = b[fr][fc], who = SIDE[a.side], A = T[a.t], from = sqName(fr, fc), to = sqName(m.r, m.c);
  const fx = []; let line = '', moved = true, killedKing = false;
  if (!m.atk) {
    b[m.r][m.c] = a; b[fr][fc] = null;
    if (!sim) line = `${who}: ${A.name} ${from} → ${to}`;
  } else {
    const d = b[m.r][m.c], Dn = T[d.t].name;
    d.hp -= A.atk; fx.push({ r: m.r, c: m.c, txt: '−' + A.atk, kind: 'dmg' });
    if (d.hp <= 0) {
      killedKing = d.t === 'K'; b[m.r][m.c] = null;
      if (A.ranged) { moved = false; line = `${who}: ${A.name} ${from} beschießt ${to}, ${Dn} vernichtet`; }
      else { b[m.r][m.c] = a; b[fr][fc] = null; line = `${who}: ${A.name} ${from} überrennt ${Dn} auf ${to}`; }
    } else {
      moved = false;
      line = `${who}: ${A.name} ${from} ${A.ranged ? 'beschießt' : 'greift an'} ${Dn} auf ${to} (−${A.atk}, Rest ${d.hp})`;
      if (!A.ranged) {
        const back = Math.floor(T[d.t].atk / 2);
        if (back > 0) {
          a.hp -= back; line += `, Gegenschlag −${back}`; fx.push({ r: fr, c: fc, txt: '−' + back, kind: 'dmg' });
          if (a.hp <= 0) { b[fr][fc] = null; line += `, ${A.name} fällt`; if (a.t === 'K') S.winner = 1 - a.side; }
        }
      }
    }
  }
  const nr = moved ? m.r : fr, nc = moved ? m.c : fc, np = b[nr][nc];
  if (np && np.t === 'P' && (nr === 0 || nr === 7)) { np.t = 'Q'; np.hp = T.Q.hp; line += ' und wird zur Garde befördert'; fx.push({ r: nr, c: nc, txt: '♛', kind: 'up' }); }
  if (!sim) S.log.unshift(`${S.n}. ${line}`);
  S.last = [[fr, fc], [m.r, m.c]];
  if (killedKing) S.winner = a.side;
  if (S.winner == null) {
    S.turn = 1 - S.turn; if (S.turn === 0) S.n++;
    if (!hasMoves(b, S.turn)) S.winner = 1 - S.turn;
  }
  return fx;
}
function allMoves(S, side) {
  const out = [];
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
    const p = S.b[r][c];
    if (p && p.side === side) for (const m of moves(S.b, r, c)) out.push({ fr: r, fc: c, m });
  }
  return out;
}

// ---------- KI (2 Halbzüge Vorausschau)
function evalSt(S) {
  let s = 0, kings = [null, null];
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
    const p = S.b[r][c]; if (!p) continue;
    const v = p.hp * (1 + T[p.t].atk / 8) + (p.t === 'K' ? 60 : 0);
    s += p.side === 1 ? v : -v;
    if (p.t === 'K') kings[p.side] = [r, c];
  }
  if (!kings[0]) s += 1e4;
  if (!kings[1]) s -= 1e4;
  if (kings[0]) for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
    const p = S.b[r][c];
    if (p && p.side === 1 && p.t !== 'K') s -= 0.04 * (Math.abs(r - kings[0][0]) + Math.abs(c - kings[0][1]));
  }
  return s;
}
G.aiMove = S => {
  const list = allMoves(S, 1); if (!list.length) return null;
  let best = null, bs = -Infinity;
  for (const mv of list) {
    const s1 = cloneSt(S); act(s1, mv.fr, mv.fc, mv.m, true);
    let score;
    if (s1.winner === 1) score = 1e5;
    else if (s1.winner === 0) score = -1e5;
    else {
      score = Infinity;
      const rep = allMoves(s1, 0);
      if (!rep.length) score = evalSt(s1);
      for (const r of rep) {
        const s2 = cloneSt(s1); act(s2, r.fr, r.fc, r.m, true);
        const e = s2.winner === 0 ? -1e5 : s2.winner === 1 ? 1e5 : evalSt(s2);
        if (e < score) score = e; if (score < bs) break;
      }
    }
    score += Math.random() * 0.3;
    if (score > bs) { bs = score; best = mv; }
  }
  return best;
};

// ---------- Anzeige
const $ = id => document.getElementById(id);
let sel = null, targets = [], busy = false;
const SWORD = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M13.5 1.5 15 1l-.5 1.5-7 7-1-1z" fill="#e9eef5"/><path d="M4 9.5l2.5 2.5M3 13l2-2" stroke="#f2c230" stroke-width="2" stroke-linecap="round"/></svg>';
const HEART = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 14S1.5 10 1.5 5.6A3.3 3.3 0 0 1 8 4a3.3 3.3 0 0 1 6.5 1.6C14.5 10 8 14 8 14z" fill="#ff7a7a" stroke="#fff" stroke-width="1"/></svg>';
G.SWORD = SWORD; G.HEART = HEART;

G.startBattle = m => {
  const S = G.S, v = G.VILLAGES.find(x => x.id === m.vid), vs = S.vill[m.vid];
  const army = G.clampArmy(m.units);
  const b = G.formation(army, 0);
  const enemy = G.formation(vs.garr, 1);
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if (enemy[r][c]) b[r][c] = enemy[r][c];
  S.battle = { vid: m.vid, army: { ...m.units }, st: { b, turn: 0, n: 1, winner: null, log: [], last: null } };
  // Mehr Einheiten als Brettplätze? Der Rest bleibt in Reserve und geht heim.
  S.battle.reserve = {}; for (const u of G.UKEYS) S.battle.reserve[u] = Math.max(0, (m.units[u] || 0) - army[u]);
  G.save(); sel = null; targets = []; busy = false;
  G.emit('battle');
};

G.unitHTML = p => {
  const A = T[p.t], f = p.hp / A.hp, cls = f <= .34 ? ' crit' : f <= .67 ? ' hurt' : '';
  return `<span class="u s${p.side}${cls}" title="${A.name} (${A.chess}), Angriff ${A.atk}, Leben ${p.hp}/${A.hp}"><span class="g">${A.g}</span><span class="n">${A.short}</span>` +
    `<span class="st"><span>${SWORD}${A.atk}</span><span>${HEART}${p.hp}</span></span><span class="hp"><i style="width:${Math.max(0, f * 100)}%"></i></span></span>`;
};

function renderBattle(fx) {
  const B = G.S.battle; if (!B) return;
  const S = B.st, b = S.b, sp = sel && b[sel[0]][sel[1]], ranged = sp && T[sp.t].ranged;
  const v = G.VILLAGES.find(x => x.id === B.vid);
  $('bTitle').textContent = `Kampf um ${v.n}`;
  $('bSub').textContent = `${v.owner} verteidigt sein Dorf. Du ziehst von unten nach oben.`;
  let h = '';
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
    const t = targets.find(m => m.r === r && m.c === c);
    const last = S.last && S.last.some(([a, d]) => a === r && d === c);
    const cls = ['sq', (r + c) % 2 ? 'd' : 'l'];
    if (sel && sel[0] === r && sel[1] === c) cls.push('sel'); else if (last) cls.push('last');
    if (t && t.atk) { cls.push('atk'); if (ranged) cls.push('shoot'); }
    const p = b[r][c];
    h += `<div class="${cls.join(' ')}" data-r="${r}" data-c="${c}" role="gridcell" aria-label="${sqName(r, c)}${p ? ' ' + SIDE[p.side] + ' ' + T[p.t].name : ''}">` +
      (p ? G.unitHTML(p) : '') + (t && !t.atk ? '<span class="dot"></span>' : '') +
      (c === 0 || r === 7 ? `<span class="co">${r === 7 ? FILES[c] : ''}${c === 0 ? 8 - r : ''}</span>` : '') + '</div>';
  }
  $('board').innerHTML = h;
  if (fx) for (const f of fx) {
    const q = $('board').querySelector(`[data-r="${f.r}"][data-c="${f.c}"]`);
    if (!q) continue;
    const e = document.createElement('span'); e.className = 'bfx ' + f.kind; e.textContent = f.txt; q.appendChild(e);
    if (f.kind === 'dmg') q.classList.add('hit');
  }
  if (S.last) { const q = $('board').querySelector(`[data-r="${S.last[1][0]}"][data-c="${S.last[1][1]}"] .u`); if (q) q.classList.add('arrive'); }
  $('bChip').className = 'chip s' + S.turn;
  $('bTurn').textContent = S.winner != null ? (S.winner === 0 ? 'Sieg!' : 'Niederlage') : S.turn === 0 ? `Du bist am Zug (Runde ${S.n})` : 'Gegner überlegt …';
  $('bWarn').textContent = S.winner == null && threatened(b, 0) ? 'Achtung: dein Feldherr wird bedroht!' : '';
  $('bLog').innerHTML = S.log.map(l => `<li>${l}</li>`).join('');
  $('bLegend').innerHTML = ['P', 'N', 'B', 'R', 'Q', 'K'].map(k => {
    const A = T[k];
    return `<tr><td class="gl">${A.g}</td><td>${A.name}${A.ranged ? ' <small>(Fern)</small>' : ''}</td><td>${A.chess}</td><td class="num">${A.hp}</td><td class="num">${A.atk}</td></tr>`;
  }).join('');
  const ov = $('bOver');
  if (S.winner != null) {
    const win = S.winner === 0;
    ov.classList.add('on');
    $('bOverT').textContent = win ? `${v.n} erobert!` : 'Die Schlacht ist verloren';
    const surv = survivors(S.b);
    const n = Object.values(surv).reduce((a, x) => a + x, 0);
    $('bOverP').textContent = win
      ? `Nach ${S.n} Runden fällt der gegnerische Feldherr. ${n} Einheiten kehren mit Beute heim.`
      : 'Dein Feldherr ist gefallen. Die Truppen sind verloren.';
  } else ov.classList.remove('on');
  $('bRetreat').disabled = S.winner != null || S.turn !== 0;
}

function survivors(b) {
  const o = {}; for (const u of G.UKEYS) o[u] = 0;
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { const p = b[r][c]; if (p && p.side === 0 && p.orig && p.orig !== 'feld') o[p.orig]++; }
  return o;
}

function afterMove() {
  const B = G.S.battle, S = B.st;
  G.save();
  if (S.winner != null || S.turn === 0) return;
  busy = true;
  setTimeout(() => {
    if (!G.S.battle) return;
    const mv = G.aiMove(S);
    if (!mv) { S.winner = 0; busy = false; renderBattle(); return; }
    const fx = act(S, mv.fr, mv.fc, mv.m);
    busy = false; G.save(); renderBattle(fx);
  }, 750);
}

function bclick(r, c) {
  const B = G.S.battle; if (!B || busy) return;
  const S = B.st; if (S.winner != null || S.turn !== 0) return;
  const t = targets.find(m => m.r === r && m.c === c);
  if (sel && t) {
    const fx = act(S, sel[0], sel[1], t); sel = null; targets = [];
    renderBattle(fx); afterMove(); return;
  }
  const p = S.b[r][c];
  if (p && p.side === 0) {
    if (sel && sel[0] === r && sel[1] === c) { sel = null; targets = []; }
    else { sel = [r, c]; targets = moves(S.b, r, c); }
  } else { sel = null; targets = []; }
  renderBattle();
}

// Ergebnis verbuchen
G.resolveBattle = retreat => {
  const S = G.S, B = S.battle; if (!B) return;
  const st = B.st, surv = survivors(st.b);
  for (const u of G.UKEYS) surv[u] += (B.reserve && B.reserve[u]) || 0;
  const m = { vid: B.vid };
  let loot = null, result;
  const vs = S.vill[B.vid];
  if (retreat) { result = 'retreat'; }
  else if (st.winner === 0) {
    result = 'win'; S.stats.wins++;
    const n = G.UKEYS.reduce((a, u) => a + surv[u], 0) + 1;
    const carry = 60 * n;
    loot = vs.stock.map(x => Math.floor(Math.min(x, carry / 3)));
    vs.stock = vs.stock.map((x, i) => x - loot[i]);
    vs.garr = {}; vs.back = S.t + G.REGEN;
  } else { result = 'loss'; S.stats.losses++; for (const u of G.UKEYS) surv[u] = (B.reserve && B.reserve[u]) || 0; }
  S.battle = null;
  G.returnArmy(m, surv, loot);
  G.save(); G.emit('battleEnd', { result, loot, surv, vid: B.vid });
};

G.initBattleUI = () => {
  $('board').addEventListener('click', e => { const q = e.target.closest('.sq'); if (q) bclick(+q.dataset.r, +q.dataset.c); });
  let armed = 0;
  $('bRetreat').addEventListener('click', () => {
    if (!armed) { $('bRetreat').textContent = 'Wirklich zurückziehen?'; armed = setTimeout(() => { armed = 0; $('bRetreat').textContent = 'Rückzug'; }, 3000); return; }
    clearTimeout(armed); armed = 0; $('bRetreat').textContent = 'Rückzug'; G.resolveBattle(true);
  });
  $('bDone').addEventListener('click', () => G.resolveBattle(false));
  G.on('battle', () => { renderBattle(); });
  G.renderBattle = () => { renderBattle(); if (G.S.battle && G.S.battle.st.turn === 1 && G.S.battle.st.winner == null && !busy) afterMove(); };
};
