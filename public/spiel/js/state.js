// Spielzustand, Zeitfortschritt und Aktionen (ohne DOM).
G.S = null;
G.listeners = {};
G.on = (ev, fn) => (G.listeners[ev] = G.listeners[ev] || []).push(fn);
G.emit = (ev, d) => (G.listeners[ev] || []).forEach(f => f(d));
G.note = '';

G.fresh = () => {
  const lv = {}; for (const b in G.B) lv[b] = 0;
  Object.assign(lv, { rathaus: 1, saege: 1, bruch: 1, mine: 1, lager: 1, hof: 1, kaserne: 1 });
  const units = {}; for (const u of G.UKEYS) units[u] = 0;
  units.fuss = 8;
  const vill = {};
  for (const v of G.VILLAGES) vill[v.id] = { stock: v.stock.slice(), garr: { ...v.garr }, back: 0 };
  return { ver: 1, real: Date.now(), speed: 30, t: 0, res: { h: 250, s: 200, e: 150 },
    lv, bq: [], rq: {}, units, moves: [], pending: null, battle: null, vill, stats: { wins: 0, losses: 0 }, nid: 1 };
};
G.save = () => { try { localStorage.setItem(G.SAVE, JSON.stringify(G.S)); } catch (e) {} };
G.load = () => {
  try {
    const s = JSON.parse(localStorage.getItem(G.SAVE));
    if (s && s.ver === 1) { G.S = s; return true; }
  } catch (e) {}
  G.S = G.fresh(); return false;
};
G.reset = () => { G.S = G.fresh(); G.save(); G.emit('reset'); };

G.capNow = () => G.cap(G.S.lv.lager);
G.rate = () => ({ h: G.prod(G.S.lv.saege), s: G.prod(G.S.lv.bruch), e: G.prod(G.S.lv.mine) });
G.popUsed = () => {
  const S = G.S; let n = 0;
  for (const u of G.UKEYS) n += S.units[u] * G.U[u].pop;
  for (const b in S.rq) for (const q of S.rq[b]) n += q.n * G.U[q.u].pop;
  for (const m of S.moves) for (const u of G.UKEYS) n += (m.units[u] || 0) * G.U[u].pop;
  if (S.battle) for (const u of G.UKEYS) n += (S.battle.army[u] || 0) * G.U[u].pop;
  return n;
};
G.reqOk = req => Object.entries(req).every(([b, l]) => G.S.lv[b] >= l);
G.reqText = req => Object.entries(req).filter(([b, l]) => G.S.lv[b] < l).map(([b, l]) => `${G.B[b].n} ${l}`).join(', ');
G.afford = c => G.RES.every(([k], i) => G.S.res[k] >= c[i]);
G.nextLv = b => G.S.lv[b] + G.S.bq.filter(q => q.b === b).length + 1;
G.buildTime = (b, L) => G.timeAt(b, L, G.S.lv.rathaus);

G.advance = dt => {
  const S = G.S; let guard = 0;
  while (dt > 1e-9 && guard++ < 20000) {
    let step = dt;
    if (S.bq[0]) step = Math.min(step, S.bq[0].left);
    for (const b in S.rq) { const q = S.rq[b][0]; if (q) step = Math.min(step, q.left); }
    for (const m of S.moves) if (!m.arrived) step = Math.min(step, Math.max(0, m.t1 - S.t));
    step = Math.max(step, 0);
    const r = G.rate(), c = G.capNow();
    for (const [k] of G.RES) S.res[k] = Math.min(Math.max(c, S.res[k]), S.res[k] + r[k] * step / 3600);
    S.t += step; dt -= step;
    for (const id in S.vill) { const v = S.vill[id]; if (v.back && S.t >= v.back) { G.restoreVillage(id); } }
    if (S.bq[0]) {
      S.bq[0].left -= step;
      if (S.bq[0].left <= 1e-6) { const q = S.bq.shift(); S.lv[q.b] = q.to; G.emit('built', { b: q.b, L: q.to }); }
    }
    for (const b in S.rq) {
      const q = S.rq[b][0]; if (!q) continue;
      q.left -= step;
      if (q.left <= 1e-6) {
        S.units[q.u]++; q.n--; G.emit('trained', { b, u: q.u });
        if (q.n <= 0) S.rq[b].shift(); else q.left = G.utime(q.u, S.lv[b]);
        if (S.rq[b][0] && S.rq[b][0] !== q && S.rq[b][0].left == null) S.rq[b][0].left = G.utime(S.rq[b][0].u, S.lv[b]);
      }
    }
    for (const m of S.moves.slice()) {
      if (m.arrived || m.t1 > S.t + 1e-6) continue;
      if (m.dir === 'out') { m.arrived = true; if (!S.pending && !S.battle) S.pending = m.id; G.emit('arrived', m); }
      else { G.land(m); }
    }
  }
};
G.sync = () => {
  const S = G.S, now = Date.now();
  const dt = Math.min((now - S.real) / 1000, 6 * 3600) * S.speed;
  S.real = now;
  G.advance(dt);
};

G.land = m => {
  const S = G.S;
  S.moves = S.moves.filter(x => x !== m);
  for (const u of G.UKEYS) S.units[u] += m.units[u] || 0;
  const c = G.capNow();
  if (m.loot) G.RES.forEach(([k], i) => (S.res[k] = Math.min(Math.max(c, S.res[k]), S.res[k] + m.loot[i])));
  G.emit('returned', m);
};
G.restoreVillage = id => {
  const S = G.S, d = G.VILLAGES.find(v => v.id === id);
  S.vill[id] = { stock: d.stock.slice(), garr: { ...d.garr }, back: 0 };
};

// ---- Bauen
G.buildCheck = b => {
  const S = G.S, D = G.B[b], L = G.nextLv(b);
  if (L > G.MAXLV) return { ok: false, L, why: 'Höchste Stufe erreicht' };
  const need = {};
  for (const [k, l] of Object.entries(D.req)) if (S.lv[k] < l) need[k] = l;
  if (Object.keys(need).length) return { ok: false, L, why: 'Benötigt ' + G.reqText(D.req) };
  const c = G.costAt(b, L);
  if (S.bq.length >= 2) return { ok: false, L, c, why: 'Bauschleife voll (max. 2)' };
  if (c.some(x => x > G.capNow())) return { ok: false, L, c, why: 'Lager zu klein, baue das Lagerhaus aus' };
  if (b === 'hof' || true) { /* Bevölkerung wird nur für Einheiten gebraucht */ }
  if (!G.afford(c)) return { ok: false, L, c, why: 'Zu wenig Rohstoffe', wait: G.waitFor(c) };
  return { ok: true, L, c };
};
G.waitFor = c => {
  const r = G.rate(); let w = 0;
  G.RES.forEach(([k], i) => { const miss = c[i] - G.S.res[k]; if (miss > 0) w = Math.max(w, r[k] ? miss / r[k] * 3600 : Infinity); });
  return w;
};
G.build = b => {
  G.sync();
  const k = G.buildCheck(b); if (!k.ok) return false;
  const S = G.S;
  G.RES.forEach(([r], i) => (S.res[r] -= k.c[i]));
  const d = G.buildTime(b, k.L);
  S.bq.push({ b, to: k.L, left: d, total: d, c: k.c });
  G.save(); G.emit('queued', { b, L: k.L }); return true;
};
G.cancelBuild = i => {
  G.sync();
  const S = G.S, q = S.bq[i]; if (!q) return;
  const drop = S.bq.filter((x, j) => j >= i && x.b === q.b);
  for (const x of drop) G.RES.forEach(([r], k) => (S.res[r] = Math.min(Math.max(G.capNow(), S.res[r]), S.res[r] + x.c[k])));
  S.bq = S.bq.filter(x => !drop.includes(x));
  G.save(); G.emit('cancel', q);
};

// ---- Rekrutieren
G.recruitMax = u => {
  const S = G.S, D = G.U[u]; let n = Infinity;
  G.RES.forEach(([k], i) => (n = Math.min(n, Math.floor(S.res[k] / D.c[i]))));
  n = Math.min(n, Math.floor((G.popCap(S.lv.hof) - G.popUsed()) / D.pop));
  return Math.max(0, n);
};
G.recruit = (u, n) => {
  G.sync();
  const S = G.S, D = G.U[u]; n = Math.floor(n);
  if (n < 1 || n > G.recruitMax(u) || !S.lv[D.b]) return false;
  G.RES.forEach(([k], i) => (S.res[k] -= D.c[i] * n));
  const q = (S.rq[D.b] = S.rq[D.b] || []);
  const last = q[q.length - 1];
  if (last && last.u === u && q.length > 1) last.n += n;
  else q.push({ u, n, left: q.length ? null : G.utime(u, S.lv[D.b]) });
  G.save(); G.emit('recruit', { u, n }); return true;
};
G.cancelRecruit = (b, i) => {
  G.sync();
  const S = G.S, q = S.rq[b] && S.rq[b][i]; if (!q) return;
  const D = G.U[q.u];
  G.RES.forEach(([k], j) => (S.res[k] = Math.min(Math.max(G.capNow(), S.res[k]), S.res[k] + D.c[j] * q.n)));
  S.rq[b].splice(i, 1);
  if (S.rq[b][0] && S.rq[b][0].left == null) S.rq[b][0].left = G.utime(S.rq[b][0].u, S.lv[b]);
  G.save(); G.emit('cancel', q);
};

// ---- Weltkarte / Märsche
G.dist = v => Math.hypot(v.x - G.HOME.x, v.y - G.HOME.y) / 80;
G.marchTime = v => G.dist(v) * G.MARCH;
G.garrisonPower = g => { let p = 0; for (const u in g) p += g[u] * (G.U[u].hp * G.U[u].atk); return p + G.FELD.hp * G.FELD.atk; };
G.armyPower = a => { let p = 0; for (const u in a) p += (a[u] || 0) * (G.U[u].hp * G.U[u].atk); return p + G.FELD.hp * G.FELD.atk; };
G.sendArmy = (vid, army) => {
  G.sync();
  const S = G.S, v = G.VILLAGES.find(x => x.id === vid);
  if (S.vill[vid].back) return false;
  for (const u of G.UKEYS) if ((army[u] || 0) > S.units[u]) return false;
  if (!G.UKEYS.some(u => army[u] > 0)) return false;
  for (const u of G.UKEYS) S.units[u] -= army[u] || 0;
  const d = G.marchTime(v);
  S.moves.push({ id: S.nid++, vid, dir: 'out', units: { ...army }, t0: S.t, t1: S.t + d });
  G.save(); G.emit('march', vid); return true;
};
G.beginBattle = () => {
  const S = G.S, m = S.moves.find(x => x.id === S.pending);
  if (!m) { S.pending = null; return false; }
  S.moves = S.moves.filter(x => x !== m);
  S.pending = null;
  G.startBattle(m);
  return true;
};
G.returnArmy = (m, units, loot) => {
  const S = G.S, v = G.VILLAGES.find(x => x.id === m.vid);
  const d = G.marchTime(v);
  const have = G.UKEYS.some(u => units[u] > 0);
  if (!have) return;
  S.moves.push({ id: S.nid++, vid: m.vid, dir: 'back', units, loot, t0: S.t, t1: S.t + d });
};
