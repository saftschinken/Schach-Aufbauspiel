// Spieldaten: Gebäude, Einheiten, Dörfer und Wirtschaftsformeln.
const G = {};

G.RES = [['h', 'Holz'], ['s', 'Stein'], ['e', 'Erz']];
G.SAVE = 'schachaufbau-spiel-v1';
G.MAXLV = 10;

// Gebäude. c = Grundkosten (Holz, Stein, Erz), f = Kostenfaktor je Stufe, t = Bauzeit Stufe 1 (Spielsekunden),
// x/y = Platz im Dorf, req = Voraussetzungen. u = Einheiten, die das Gebäude ausbildet.
G.B = {
  rathaus: { n: 'Rathaus', c: [100, 90, 80], f: 1.28, t: 45, x: 500, y: 300, req: {},
    d: 'Das Herz des Dorfes. Jede Stufe verkürzt alle Bauzeiten um 6 %.' },
  saege: { n: 'Sägewerk', c: [50, 60, 40], f: 1.25, t: 40, x: 105, y: 462, req: {},
    d: 'Fällt Holz im Wald am Dorfrand. Höhere Stufen sägen deutlich schneller.' },
  bruch: { n: 'Steinbruch', c: [65, 50, 40], f: 1.27, t: 40, x: 705, y: 462, req: {},
    d: 'Bricht Stein aus dem Hang.' },
  mine: { n: 'Erzmine', c: [75, 65, 70], f: 1.252, t: 50, x: 890, y: 462, req: {},
    d: 'Fördert Erz für Waffen und Rüstungen. Tiefere Stollen, mehr Erz.' },
  lager: { n: 'Lagerhaus', c: [60, 50, 40], f: 1.265, t: 40, x: 505, y: 462, req: {},
    d: 'Bestimmt, wie viel von jedem Rohstoff gelagert werden kann. Überschuss verfällt.' },
  hof: { n: 'Gehöft', c: [45, 40, 30], f: 1.3, t: 45, x: 295, y: 462, req: {},
    d: 'Ernährt deine Truppen. Bestimmt, wie viele Einheiten du unterhalten kannst.' },
  kaserne: { n: 'Kaserne', c: [90, 70, 30], f: 1.26, t: 60, x: 310, y: 300, req: { rathaus: 1 }, u: ['fuss'],
    d: 'Bildet Fußvolk aus. Höhere Stufen bilden schneller aus und schalten weitere Gebäude frei.' },
  schiess: { n: 'Schießstand', c: [120, 90, 70], f: 1.26, t: 90, x: 105, y: 300, req: { kaserne: 2 }, u: ['bogen'],
    d: 'Hier lernen Bogenschützen ihr Handwerk. Sie greifen aus der Distanz an.' },
  stall: { n: 'Reitstall', c: [150, 110, 130], f: 1.26, t: 120, x: 700, y: 300, req: { kaserne: 3, rathaus: 3 }, u: ['kav'],
    d: 'Züchtet Pferde und bildet Kavallerie aus: schnell und stark im Angriff.' },
  halle: { n: 'Gardehalle', c: [300, 260, 320], f: 1.3, t: 240, x: 880, y: 300, req: { rathaus: 5, stall: 2, schiess: 2 }, u: ['garde'],
    d: 'Die Elite des Reiches. Die Garde zieht wie eine Dame, ein einziger Gardist wiegt ein halbes Heer auf.' }
};
G.BORDER = ['rathaus', 'kaserne', 'schiess', 'stall', 'halle', 'saege', 'hof', 'lager', 'bruch', 'mine'];

// Einheiten. g = Schachfigur, slots = wie viele davon in einen Kampf ziehen können.
G.U = {
  fuss: { n: 'Fußvolk', g: '♟', chess: 'Bauer', b: 'kaserne', c: [40, 20, 10], pop: 1, t: 60, hp: 10, atk: 4, slots: 8, color: '#7fa3d9',
    d: 'Zieht ein Feld vorwärts, schlägt schräg. Wird am Brettende zur Garde.' },
  bogen: { n: 'Bogenschützen', g: '♝', chess: 'Läufer / Turm', b: 'schiess', c: [60, 10, 40], pop: 1, t: 90, hp: 8, atk: 4, slots: 4, ranged: true, color: '#7cc59a',
    d: 'Die ersten zwei ziehen wie Läufer, die nächsten zwei wie Türme. Schießen aus der Ferne und bleiben stehen.' },
  kav: { n: 'Kavallerie', g: '♞', chess: 'Springer', b: 'stall', c: [80, 30, 100], pop: 2, t: 150, hp: 12, atk: 6, slots: 2, color: '#e0b25a',
    d: 'Springt über alles hinweg. Hoher Angriff.' },
  garde: { n: 'Garde', g: '♛', chess: 'Dame', b: 'halle', c: [200, 150, 300], pop: 4, t: 400, hp: 16, atk: 7, slots: 1, color: '#c58be0',
    d: 'Zieht beliebig weit in alle Richtungen. Nur eine kann mitziehen.' }
};
G.UKEYS = ['fuss', 'bogen', 'kav', 'garde'];
G.FELD = { n: 'Feldherr', g: '♚', chess: 'König', hp: 12, atk: 3 };

// Formeln
G.prod = L => (L ? 90 * 1.22 ** (L - 1) : 0);              // Rohstoffe je Stunde (Spielzeit)
G.cap = L => Math.round(700 * 1.26 ** (L - 1));
G.popCap = L => 20 + 15 * L;
G.costAt = (b, L) => G.B[b].c.map(x => Math.round(x * G.B[b].f ** (L - 1) / 5) * 5);
G.timeAt = (b, L, hq) => G.B[b].t * 1.22 ** (L - 1) * 0.94 ** (hq - 1);
G.utime = (u, L) => G.U[u].t * 0.92 ** (Math.max(1, L) - 1);
G.tier = L => (L < 3 ? 0 : L < 6 ? 1 : L < 9 ? 2 : 3);
G.points = lv => Object.keys(lv).reduce((s, b) => s + lv[b] * (lv[b] + 1) / 2 * 2, 0);

// Weltkarte: Dörfer der Gegner (KI). garr = Garnison, stock = Beute, regen = Erholungszeit (Spielsekunden)
G.VILLAGES = [
  { id: 'weiden', n: 'Weidenbach', owner: 'Bauer Hannes', x: 330, y: 150, lv: 1, garr: { fuss: 3 }, stock: [120, 90, 60] },
  { id: 'eichen', n: 'Eichenhain', owner: 'Försterin Mara', x: 195, y: 330, lv: 2, garr: { fuss: 4, bogen: 1 }, stock: [220, 140, 100] },
  { id: 'raben', n: 'Rabenfels', owner: 'Graf Berthold', x: 760, y: 140, lv: 3, garr: { fuss: 6, bogen: 2, kav: 1 }, stock: [320, 300, 220] },
  { id: 'nebel', n: 'Nebelwacht', owner: 'Hauptmann Kord', x: 835, y: 360, lv: 4, garr: { fuss: 8, bogen: 2, kav: 2 }, stock: [480, 420, 360] },
  { id: 'eisen', n: 'Eisenfurt', owner: 'Schmied Olaf', x: 520, y: 120, lv: 3, garr: { fuss: 6, bogen: 3, kav: 1 }, stock: [300, 380, 420] },
  { id: 'falken', n: 'Falkenhorst', owner: 'Herzogin Ysolde', x: 600, y: 520, lv: 5, garr: { fuss: 8, bogen: 4, kav: 2, garde: 1 }, stock: [700, 650, 600] }
];
G.HOME = { x: 470, y: 330 };
G.REGEN = 600;
G.MARCH = 60; // Spielsekunden je Kartenfeld (80 px)
