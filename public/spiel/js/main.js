// Start, Ansichtenwechsel, Hauptschleife, Dialoge.
{
const $ = id => document.getElementById(id);

G.setView = v => {
  G.ui.view = v;
  for (const id of ['village', 'world', 'battle']) $('view-' + id).hidden = id !== v;
  document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.v === v));
  if (v === 'village') { G.renderScene(); G.renderPanel(); }
  if (v === 'world') { G.renderVils(); G.renderMPanel(); $('wbadge').hidden = true; }
  if (v === 'battle' && G.renderBattle) G.renderBattle();
};
const modal = html => { $('modalCard').innerHTML = html; $('modal').hidden = false; };
const closeModal = () => { $('modal').hidden = true; };
G.modal = modal;

function showArrival() {
  const S = G.S, m = S.moves.find(x => x.id === S.pending); if (!m || S.battle) return;
  const v = G.VILLAGES.find(x => x.id === m.vid);
  $('wbadge').hidden = false;
  modal(`<h2>Das Heer ist angekommen</h2><p>Deine Truppen stehen vor <b>${v.n}</b>. ${v.owner} hat sein Dorf in Schlachtordnung gestellt.</p><div class="row" style="justify-content:center"><button class="pri" id="mGo">Schlacht beginnen</button></div>`);
  $('mGo').onclick = () => { closeModal(); G.beginBattle(); };
}

function boot() {
  const had = G.load();
  G.sync();
  $('speed').value = String(G.S.speed);
  G.initBattleUI(); G.initVillage(); G.initWorld();
  G.renderPanel(); G.renderMPanel();

  $('tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.hidden) G.setView(b.dataset.v); });
  $('speed').addEventListener('change', e => { G.sync(); G.S.speed = +e.target.value; G.save(); G.renderPanel(); });
  $('snd').addEventListener('click', () => { G.muted = !G.muted; $('snd').textContent = G.muted ? '🔇' : '🔊'; });

  G.on('battle', () => { $('tabBattle').hidden = false; G.setView('battle'); G.sfx('march'); });
  G.on('arrived', () => { G.sfx('march'); showArrival(); });
  G.on('returned', m => {
    const v = G.VILLAGES.find(x => x.id === m.vid), n = G.UKEYS.reduce((q, u) => q + (m.units[u] || 0), 0);
    G.toast(`Das Heer ist aus ${v.n} zurück (${n} Einheiten${m.loot ? ', Beute eingelagert' : ''}).`, '#78c15a');
    G.renderScene(); if (G.ui.view === 'village') G.renderPanel();
  });
  G.on('battleEnd', ({ result, loot, surv, vid }) => {
    const v = G.VILLAGES.find(x => x.id === vid), n = G.UKEYS.reduce((q, u) => q + surv[u], 0);
    $('tabBattle').hidden = true; G.setView('world'); G.sfx(result === 'win' ? 'win' : 'lose');
    const lootTxt = loot ? `<div class="cost" style="justify-content:center;margin:8px 0">${loot.map((x, i) => `<span>${G.resIcon(G.RES[i][0])}+${G.fmt(x)}</span>`).join('')}</div>` : '';
    modal(result === 'win' ? `<h2>Sieg bei ${v.n}!</h2><p>${n} Einheiten und der Feldherr kehren heim.</p>${lootTxt}<p class="small">${v.n} erholt sich eine Weile, danach hat es wieder eine Garnison.</p><button class="pri" id="mOk">Weiter</button>`
      : result === 'retreat' ? `<h2>Rückzug</h2><p>${n} Einheiten ziehen sich ohne Beute zurück.</p><button class="pri" id="mOk">Weiter</button>`
        : `<h2>Niederlage</h2><p>Das Heer ist verloren. Bilde neue Truppen aus und versuche es erneut.</p><button class="pri" id="mOk">Weiter</button>`);
    $('mOk').onclick = closeModal;
  });

  if (G.S.battle) { $('tabBattle').hidden = false; G.setView('battle'); }
  else { G.setView('village'); showArrival(); }
  if (!had) G.toast('Willkommen! Tippe auf ein Gebäude, um es auszubauen.');

  let last = 0;
  const loop = now => {
    G.sync();
    if (now - last > 90) { last = now; G.tickVillage(now); if (G.S.pending && $('modal').hidden && !G.S.battle) showArrival(); }
    if (G.ui.view === 'world') G.tickWorld();
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  setInterval(() => G.save(), 5000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) G.sync(); });
}
boot();
}
