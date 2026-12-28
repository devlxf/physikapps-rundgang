// Schultaschenrechner TI-30X Plus MathPrint aus Hängeschrank 2 in A315 (Foto 120746): als Körper zum Nehmen und als Fenster zum
// Rechnen (V mit dem Rechner in der Hand). Gerechnet wird in rechenwerk.js. Aufbau, Farben, Verhalten und die Punktmatrix-Schrift
// stammen aus der Taschenrechner-App von Alexander Ferling; was hier fehlt, kann die App, auf die das Fenster verweist.
// Dazu die Kartons und Stapel aus demselben Fach.
import * as THREE from 'three';
import { neueMaterialien, leinwand } from './material.js';
import { MODELLE } from './modelle.js';
import { bild, schrift, reihe, seiten } from './nachbau.js';
import { lage } from './mechanikteile.js';
import { rundkasten } from './moebel.js';
import { Rechner, TASTEN } from './rechenwerk.js';

const { PI, max, min } = Math, W = 516, H = 1040, LCD = { x: 58, y: 142, b: 400, h: 160, p: 2.5 }; // Vorderseite in Zeichenpunkten, ein LCD-Punkt = 2,5
export const TI = { b: .087, t: .087 * H / W, h: .0145 };
const VOLL = 'https://www.alexander-ferling.de/taschenrechner/';
// ---------------------------------------------------------------- Tasten: [Kennung, x, y, Breite, Höhe, Art]
const X = [74, 166, 258, 350, 442], PLAN = [['2nd', 'mode', 'delete'], ['lnlog', 'math', 'data'], ['exp', 'EE', 'fak', 'table', 'clear'], ['pi', 'sin', 'cos', 'tan', '÷'], ['pot', 'bruch', '(', ')', '×'], ['²', 7, 8, 9, '−'], ['var', 4, 5, 6, '+'], ['sto', 1, 2, 3, 'wandel'], ['on', 0, '.', '(−)', 'enter']];
const ART = t => t === '2nd' ? 'blau' : /^[0-9.]$|^\(−\)$/.test(t) ? 'hell' : ['÷', '×', '−', '+', 'enter', 'wandel'].includes(t) ? 'grau' : 'dunkel';
const FARBE = { blau: ['#6ebcec', '#101820'], hell: ['#e7e7e2', '#14181d'], grau: ['#555a60', '#f4f6f7'], dunkel: ['#1a2331', '#f1f4f6'] };
export const FELDER = PLAN.flatMap((z, i) => z.map((t, k) => { const a = ART('' + t); return ['' + t, X[k], 372 + i * 77, 74, a === 'hell' ? 46 : 38, a]; }));
const KREUZ = { x: 396, y: 410, b: 142, h: 104 }; // Pfeiltaste: ein Ring mit vier Richtungen
export function tasteBei(x, y) {
  const u = (x - KREUZ.x) / (KREUZ.b / 2), v = (y - KREUZ.y) / (KREUZ.h / 2); if (u * u + v * v < 1.15) return Math.abs(u) > Math.abs(v) ? u < 0 ? 'links' : 'rechts' : v < 0 ? 'hoch' : 'runter';
  return FELDER.find(([, a, b, w, h]) => Math.abs(x - a) < w / 2 + 6 && Math.abs(y - b) < h / 2 + 11)?.[0] || null;
}
function beschrifte(g, t, x, y, f, px) { // □ wird als kleines Kästchen gezeichnet, Brüche übereinander
  const kasten = (x, y, s = 10) => { g.lineWidth = 2; g.strokeStyle = f; g.strokeRect(x - s / 2, y - s / 2, s, s); }, s = (q, x, y, p = px, d = 600) => schrift(g, q, x, y, p, f, d);
  if (t === '□/□') { kasten(x, y - 9, 8); g.fillStyle = f; g.fillRect(x - 11, y - 1, 22, 2.4); kasten(x, y + 10, 8); } else if (t === 'x□') { s('x', x - 6, y + 2); kasten(x + 9, y - 7, 9); } else if (t === 'e□ 10□') { s('e', x - 24, y + 2); kasten(x - 12, y - 7, 8); s('10', x + 10, y + 2); kasten(x + 27, y - 7, 8); } else if (t === '□□/□') { kasten(x - 9, y, 9); kasten(x + 7, y - 6, 6); g.fillStyle = f; g.fillRect(x, y - .8, 14, 1.8); kasten(x + 7, y + 7, 6); } else if (t === '1/□') { s('1', x - 7, y); s('/', x, y); kasten(x + 8, y + 1, 8); } else if (t === '□√') { kasten(x - 11, y - 4, 6); s('√', x + 1, y); kasten(x + 13, y + 1, 8); } else s(t, x, y);
}
const rund = (g, x, y, b, h, r) => { g.beginPath(); g.roundRect(x - b / 2, y - h / 2, b, h, r); };
// Ganze Vorderseite; anzeige(g) malt in das LCD-Feld, ohne sie bleibt es leer. ohne: Tasten weglassen (sie sitzen am Modell als eigene Körper darauf)
export function maleRechner(g, anzeige = null, gedrueckt = null) {
  g.fillStyle = '#101824'; g.fillRect(0, 0, W, H); const l = g.createLinearGradient(0, 0, 0, 340); l.addColorStop(0, '#2b3444'); l.addColorStop(1, '#101824'); g.fillStyle = l; g.fillRect(0, 0, W, 340);
  schrift(g, 'TI-30X Plus', 46, 50, 30, '#f3f5f6', 700, 'left'); schrift(g, 'MathPrint', 46, 82, 21, '#c5ccd3', 500, 'left');
  g.fillStyle = '#0a0705'; g.fillRect(268, 26, 206, 62); for (let i = 0; i < 4; i++) { const s = g.createLinearGradient(270 + i * 51, 0, 320 + i * 51, 60); s.addColorStop(0, '#2a1a0e'); s.addColorStop(.5, '#45291a'); s.addColorStop(1, '#20130a'); g.fillStyle = s; g.fillRect(271 + i * 51, 29, 48, 56); }
  g.fillStyle = '#05080c'; rund(g, W / 2, LCD.y + LCD.h / 2, LCD.b + 44, LCD.h + 40, 14); g.fill(); g.fillStyle = '#b6c7a4'; g.fillRect(LCD.x - 8, LCD.y - 8, LCD.b + 16, LCD.h + 16); if (anzeige) { g.save(); g.beginPath(); g.rect(LCD.x - 4, LCD.y - 4, LCD.b + 8, LCD.h + 8); g.clip(); g.translate(LCD.x, LCD.y); g.scale(LCD.p, LCD.p); anzeige(g); g.restore(); }
  for (const [t, x, y, b, h, a] of FELDER) { const [name, , ober] = TASTEN[t], [f, s] = FARBE[a], zu = gedrueckt === t; if (ober) beschrifte(g, ober, x, y - h / 2 - 12, '#6ebcec', ober.length > 10 ? 13 : 16); g.fillStyle = '#04070b'; rund(g, x, y + 2.5, b + 3, h + 4, 13); g.fill(); g.fillStyle = f; rund(g, x, y + (zu ? 2 : 0), b, h, 12); g.fill(); g.fillStyle = zu ? 'rgba(0,0,0,.18)' : 'rgba(255,255,255,.1)'; rund(g, x, y + (zu ? 0 : -h / 4), b - 6, zu ? h : h / 2 - 4, 9); g.fill(); beschrifte(g, name, x, y + 1 + (zu ? 2 : 0), s, a === 'hell' || ['÷', '×', '−', '+'].includes(t) ? 29 : name.length > 7 ? 13.5 : name.length > 5 ? 16 : 19); }
  const K = KREUZ; g.fillStyle = '#04070b'; g.beginPath(); g.ellipse(K.x, K.y + 3, K.b / 2 + 3, K.h / 2 + 3, 0, 0, 7); g.fill(); g.fillStyle = '#e7e7e2'; g.beginPath(); g.ellipse(K.x, K.y, K.b / 2, K.h / 2, 0, 0, 7); g.fill(); g.fillStyle = '#101824'; g.beginPath(); g.ellipse(K.x, K.y, K.b / 5.4, K.h / 5.4, 0, 0, 7); g.fill();
  for (const [t, u, v, w] of [['hoch', 0, -1, 0], ['rechts', 1, 0, PI / 2], ['runter', 0, 1, PI], ['links', -1, 0, -PI / 2]]) { g.save(); g.translate(K.x + u * K.b * .36, K.y + v * K.h * .36); g.rotate(w); g.fillStyle = gedrueckt === t ? '#e07a1c' : '#1a2331'; g.beginPath(); g.moveTo(-9, 6); g.lineTo(9, 6); g.lineTo(0, -8); g.fill(); g.restore(); }
}

// ---------------------------------------------------------------- Anzeige: 160 × 64 Punkte, Zeichen 5 × 7 in Zellen von 6 × 8
const B = LCD.b / LCD.p, HOCH = LCD.h / LCD.p, TINTE = '#1b2620', GRUND = '#b6c7a4', lcd = (g, s, x, y, k = 1, f = TINTE) => { g.font = `${10 * k}px LcdDot, monospace`; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = f; g.fillText(s, x, y); return [...s].length * 6 * k; };
// Reihe setzen. y ist die Grundlinie. Ohne g wird nur gemessen. Rückgabe { b, o, u }; m.cx merkt sich, wo der Cursor steht
function setze(g, r, x, y, k, wo, m, f = TINTE) {
  let b = 0, o = 7 * k, u = k; const cursor = i => { if (wo?.r === r && wo.i === i) { m.cx = x + b; m.cy = y; m.ck = k; } }, innen = (q, dx, dy, kk) => setze(g, q, x + b + dx, y + dy, kk, wo, m, f), mass = (q, kk) => setze(null, q, 0, 0, kk, null, {}), klein = max(.6, k * .75), balken = (x, y, b, h) => { if (g) { g.fillStyle = f; g.fillRect(x, y, b, h); } };
  if (!r.length) { cursor(0); if (g) { g.strokeStyle = f; g.lineWidth = .6; g.setLineDash([1, 1]); g.strokeRect(x + .6, y - 7 * k + .4, 4.6 * k, 6.6 * k); g.setLineDash([]); } return { b: 6 * k, o, u }; }
  r.forEach((t, i) => {
    cursor(i); if (typeof t === 'string') { b += g ? lcd(g, t.replace('§', ''), x + b, y, k, f) : [...t.replace('§', '')].length * 6 * k; return; }
    const F = t.faecher; if (t.art === 'bruch') { const p = mass(F[0], k === 1 ? .9 : klein), q = mass(F[1], k === 1 ? .9 : klein), w = max(p.b, q.b) + 2, kk = k === 1 ? .9 : klein; innen(F[0], 1.5 + (w - p.b) / 2, -3.5 * k - 1.6 - p.u, kk); innen(F[1], 1.5 + (w - q.b) / 2, -3.5 * k + 2.2 + q.o, kk); balken(x + b + 1, y - 3.5 * k - .4, w + 1, .9); b += w + 3.5; o = max(o, 3.5 * k + 1.6 + p.u + p.o); u = max(u, -3.5 * k + 2.2 + q.o + q.u); }
    else if (t.art === 'pot' || t.art === 'zpot') { if (t.b) b += g ? lcd(g, t.b, x + b, y, k, f) : t.b.length * 6 * k; const p = innen(F[0], 0, -4 * k, klein); b += p.b; o = max(o, 4 * k + p.o); }
    else { let n = 0; const J = F[F.length - 1]; if (t.art === 'nwurzel') { n = mass(F[0], .6).b; innen(F[0], 0, -4.4 * k, .6); o = max(o, 9 * k); } const p = mass(J, k); innen(J, n + 5, 0, k); if (g) { const X0 = x + b + n; g.strokeStyle = f; g.lineWidth = .9; g.beginPath(); g.moveTo(X0 - .5, y - 2.4 * k); g.lineTo(X0 + 1, y - 3 * k); g.lineTo(X0 + 2.4, y + p.u - .4); g.lineTo(X0 + 4.2, y - p.o - 1.3); g.lineTo(X0 + 5.4 + p.b, y - p.o - 1.3); g.stroke(); } b += n + 6.5 + p.b; o = max(o, p.o + 2); u = max(u, p.u); }
  });
  cursor(r.length); return { b, o, u };
}
export function maleAnzeige(g, R, blinkt = true) {
  if (!R.an) return; if (R.zweit) lcd(g, '2nd', 0, 6, .8); lcd(g, R.winkel, 160 - R.winkel.length * 4.8, 6, .8); const OBEN = 9, platz = HOCH - OBEN;
  if (R.fehler) { lcd(g, 'Error', 0, OBEN + 9); lcd(g, R.fehler, 0, OBEN + 21); return; }
  if (R.menue) { const m = R.menue, k = max(0, min(m.wahl - 2, m.punkte.length - 5)); lcd(g, m.titel, 30, 6, .8); const e = m.punkte[m.wahl][2]; m.punkte.slice(k, k + 5).forEach(([s], i) => { const n = i + k, y = OBEN + 9 + i * 11, w = n === m.wahl; if (w) { g.fillStyle = TINTE; g.fillRect(0, y - 8.5, B, 10.5); } lcd(g, (n < 9 ? n + 1 + ':' : '  ') + s, 1, y, 1, w ? GRUND : TINTE); }); if (e) { g.fillStyle = GRUND; g.fillRect(28, 0, B, 8); lcd(g, e, 160 - e.length * 4.8, 6, .8); } return; }
  // Zeilen von unten nach oben sammeln: Eingabe, davor Ergebnis und Eingabe früherer Rechnungen
  const Z = [], m = {}, e = setze(null, R.ein, 0, 0, 1, R.wo, m), schiebe = max(0, (m.cx || 0) - B + 7), dazu = z => { Z.push(z); return Z.reduce((s, q) => s + q.h, 0) < platz; }; let voll = false; const V = R.verlauf, marke = R.blick;
  if (marke < 0 || marke >= (V.length - 1) * 2) voll = !dazu({ h: max(9, e.o + e.u) + 2, male: y => { const c = {}; if (R.ein.length) setze(g, R.ein, -schiebe, y + e.o + .5, 1, R.wo, c); else c.cx = 0, c.cy = y + 7.5, c.ck = 1; if (blinkt && marke < 0) { g.fillStyle = TINTE; g.fillRect(c.cx + .3, c.cy + .6, 5 * c.ck, 1.5 * c.ck); } } });
  for (let i = marke < 0 ? V.length - 1 : min(V.length - 1, (marke >> 1) + 1); i >= 0 && !voll; i--) {
    const v = V[i], a = setze(null, v.ein, 0, 0, 1, null, {}), r = setze(null, v.aus.reihe, 0, 0, 1, null, {}), eins = a.b + r.b + 6 < B, balken = (n, x, y, b, h) => { if (marke !== n) return TINTE; g.fillStyle = TINTE; g.fillRect(x - 1, y - .5, b + 1, h + 1); return GRUND; };
    const links = y => setze(g, v.ein, 0, y + a.o + .5, 1, null, {}, balken(i * 2, 0, y, min(a.b, B), a.o + a.u)), rechts = y => setze(g, v.aus.reihe, B - r.b, y + r.o + .5, 1, null, {}, balken(i * 2 + 1, B - r.b, y, r.b, r.o + r.u));
    if (eins) { const o = max(a.o, r.o), h = o + max(a.u, r.u) + 2.5; voll = !dazu({ h, male: y => { links(y + o - a.o); rechts(y + o - r.o); } }); } else { voll = !dazu({ h: r.o + r.u + 2.5, male: rechts }); if (!voll) voll = !dazu({ h: a.o + a.u + 2.5, male: links }); }
  }
  const S = Z.reduce((s, q) => s + q.h, 0); let y = S <= platz ? OBEN + S : HOCH; g.beginPath(); g.rect(-2, OBEN - .6, B + 4, HOCH); g.clip(); for (const z of Z) { y -= z.h; z.male(y); }
}

// ---------------------------------------------------------------- Modell: offen mit Schiebedeckel unten, im Schrank steckt der Deckel obenauf
const vorn = (g, b, h) => { g.save(); g.scale(b / W, h / H); maleRechner(g); g.restore(); };
neueMaterialien({
  tifront: { map: () => leinwand(774, 1560, vorn), roughness: .42 }, tigehaeuse: { color: '#141c28', roughness: .4 }, tirand: { color: '#e6e8e6', roughness: .45 }, tideckel: { color: '#17191c', roughness: .55 }, tideckelgriff: { color: '#25282c', roughness: .5 }, tilcd: { color: '#0a0d10', roughness: .08 },
  braunkarton: { color: '#b78f62', roughness: .92, side: THREE.DoubleSide }, braunkartoninnen: { color: '#a07a50', roughness: .95, side: THREE.DoubleSide },
  tikartonschild: { map: () => leinwand(416, 700, (g, b, h) => { g.fillStyle = '#b78f62'; g.fillRect(0, 0, b, h); schrift(g, 'Taschenrechner', b / 2, 130, 44, '#3a2a18', 700); schrift(g, 'TI-30X Plus', b / 2, 190, 38, '#3a2a18', 600); schrift(g, '10 Stück', b / 2, 246, 32, '#3a2a18', 500); g.strokeStyle = '#3a2a18'; g.lineWidth = 6; for (const x of [118, 298]) { g.beginPath(); g.moveTo(x, 440); g.lineTo(x, 350); g.moveTo(x - 26, 380); g.lineTo(x, 350); g.lineTo(x + 26, 380); g.moveTo(x - 44, 452); g.lineTo(x + 44, 452); g.stroke(); } g.fillStyle = '#efe9dc'; g.fillRect(70, 520, b - 140, 110); g.fillStyle = '#4a4a48'; for (let i = 0; i < 5; i++) g.fillRect(88, 540 + i * 17, (b - 176) * (i === 4 ? .5 : 1), 5); }), roughness: .9 },
  merkkarton: { map: () => leinwand(800, 190, (g, b, h) => { g.fillStyle = '#b78f62'; g.fillRect(0, 0, b, h); g.fillStyle = '#f4f2ea'; g.fillRect(170, 34, 460, 122); schrift(g, 'Merkhilfe Physik', b / 2, 80, 48, '#26313a', 700); schrift(g, 'Klassensatz', b / 2, 128, 30, '#4a545c', 500); }), roughness: .9 },
});
function gehaeuse(s, deckel) { // liegt auf dem Rücken, y = 0 ist die Unterseite
  const { b, t, h } = TI; s.dazu('tigehaeuse', rundkasten(b, h - .003, t, .005), 0, .003 + (h - .003) / 2, 0); s.dazu('tirand', rundkasten(b + .0012, .005, t + .0012, .0024), 0, .0062, 0);
  if (deckel) { s.dazu('tideckel', rundkasten(b + .003, .0065, t + .002, .003), 0, h + .0012, 0); for (const i of reihe(6)) s.kasten('tideckelgriff', .03, .0008, .0016, 0, h + .0048, t / 2 - .018 - i * .0042); s.dazu('tideckelgriff', rundkasten(.05, .001, .022, .0004), 0, h + .0048, -t / 2 + .03); return; }
  bild(s, 'tifront', b - .003, t - .003, 0, h + .0004, 0, -PI / 2); const px = (b - .003) / W, pz = (t - .003) / H; for (const [t, x, y, w, k, a] of FELDER) { const g = new THREE.PlaneGeometry((w - 6) * px, (k - 6) * pz), uv = g.attributes.uv; for (let i = 0; i < 4; i++) uv.setXY(i, (x + (uv.getX(i) - .5) * (w - 6)) / W, 1 - (y - (uv.getY(i) - .5) * (k - 6)) / H); s.dazu('tifront', g, (x - W / 2) * px, h + .0017, (y - H / 2) * pz, -PI / 2); s.kasten({ hell: 'tirand', grau: 'tideckelgriff', blau: 'tigehaeuse', dunkel: 'tigehaeuse' }[a], (w - 5) * px, .0013, (k - 5) * pz, (x - W / 2) * px, h + .001, (y - H / 2) * pz); void t; }
  s.kasten('tideckel', b + .003, .003, t + .002, 0, .0015, 0);
}
MODELLE.ti30 = { baue: (s, stufe) => gehaeuse(s, !!stufe), stufen: ['Deckel abnehmen', 'Deckel aufschieben'], blick: 1.25, gerade: true, schatten: [.4] };
MODELLE.ti30zu = { baue: s => gehaeuse(s, true), schatten: [.4] }; export const TI_HOCH = TI.h + .0052;
// Karton, hochkant, oben offen: zehn Rechner stehen hintereinander darin
MODELLE.tikarton = { baue: (s, _, { inhalt = [] } = {}) => {
  const b = .104, t = .215, h = .186; for (const v of seiten) s.kasten('braunkarton', .003, h, t, v * (b - .003) / 2, h / 2, 0).kasten('braunkarton', b - .006, h, .003, 0, h / 2, v * (t - .003) / 2); s.kasten('braunkarton', b, .003, t, 0, .0015, 0); bild(s, 'tikartonschild', b - .002, h - .002, 0, h / 2, t / 2 + .0005);
  for (const v of seiten) lage(s, [v * b / 2, h, 0], [0, 0, -v * .19], q => q.kasten('braunkartoninnen', .002, .05, t - .01, 0, .025, 0)); lage(s, [0, h, -t / 2], [-.25, 0, 0], q => q.kasten('braunkartoninnen', b - .006, .05, .002, 0, .025, 0)); lage(s, [0, h, t / 2], [2.7, 0, 0], q => q.kasten('braunkartoninnen', b - .006, .05, .002, 0, .025, 0));
  inhalt.forEach((q, i) => { if (!q.fort && !q.draussen) lage(s, [0, .003 + TI.t / 2 + .001, -t / 2 + .0045 + i * .0203], [PI / 2 - .02, 0, 0], q => gehaeuse(q, true)); });
}, blick: .7, schatten: [.42] };
// Stapel gehefteter A4-Blätter ohne das oberste; h: Höhe, dick: ein Heft
const lagen = (s, h, dick, y = 0) => { const n = Math.round(h / dick); for (const i of reihe(n)) s.kasten('papier', .21, dick * .82, .297, .0022 * Math.sin(i * 2.3), y + dick * (i + .45), .002 * Math.sin(i * 3.7 + 1), 0, .012 * Math.sin(i * 1.9)); };
MODELLE.heftstapel = { baue: (s, _, { h = .05, dick = .0042 } = {}) => lagen(s, h, dick), schatten: [.4] };
MODELLE.merkkasten = { baue: s => { const b = .245, t = .318, h = .062; for (const v of seiten) s.kasten('braunkarton', .003, h, t, v * (b - .003) / 2, h / 2, 0).kasten('braunkarton', b - .006, h, .003, 0, h / 2, v * (t - .003) / 2); s.kasten('braunkarton', b, .003, t, 0, .0015, 0); bild(s, 'merkkarton', b - .002, h - .002, 0, h / 2, t / 2 + .0005); lagen(s, .066, .002, .003); }, schatten: [.4] };

// ---------------------------------------------------------------- Fenster zum Rechnen
let app, R, g, dialog, tafel, uhr = 0, blinkt = true, druck = null;
const male = () => { if (!g) return; const f = tafel.width / W; g.setTransform(f, 0, 0, f, 0, 0); maleRechner(g, q => maleAnzeige(q, R, blinkt), druck); };
function druecke(t) { if (!t) return; const fehlt = R.druecke(t); druck = t; blinkt = true; male(); clearTimeout(druecke.uhr); druecke.uhr = setTimeout(() => { druck = null; male(); }, 130); dialog.querySelector('.meldung').textContent = fehlt ? `„${fehlt}“ kann nur die vollständige App.` : ''; }
const TASTATUR = { Enter: 'enter', '=': 'enter', Backspace: 'zurueck', Delete: 'delete', ArrowLeft: 'links', ArrowRight: 'rechts', ArrowUp: 'hoch', ArrowDown: 'runter', '+': '+', '*': '×', '/': '÷', ':': '÷', '(': '(', ')': ')', '.': '.', ',': '.', '^': 'pot', '²': '²', '!': 'fak', s: 'sin', c: 'cos', t: 'tan', l: 'lnlog', p: 'pi', e: 'EE', E: 'EE', x: 'var', b: 'bruch', d: 'wandel' };
function tastatur(e) {
  if (e.ctrlKey || e.metaKey || e.altKey || e.key === 'Escape' || e.key === 'Tab' || e.target.closest?.('a, button')) return; const k = e.key; let t = /^[0-9]$/.test(k) ? k : TASTATUR[k]; if (k === '-') { const v = R.wo.r[R.wo.i - 1]; t = v === undefined && R.wo.r.length + R.verlauf.length === 0 || typeof v === 'string' && /[+−×÷(E,-]$/.test(v) || v === undefined && R.wo.r.oben ? '(−)' : '−'; } if (!t) return; e.preventDefault(); e.stopPropagation();
  if (t === 'zurueck') { if (R.menue || R.fehler) t = 'clear'; else { if (R.wo.i > 0) R.wo.i--; else if (!R.wo.r.oben) return; t = 'delete'; } } druecke(t);
}
export function oeffneRechner() {
  if (!dialog) {
    dialog = document.querySelector('#rechner'); tafel = dialog.querySelector('canvas'); tafel.width = 1032; tafel.height = 2080; g = tafel.getContext('2d'); R = new Rechner(); new FontFace('LcdDot', 'url(assets/schrift/LcdDot.ttf)').load().then(f => { document.fonts.add(f); male(); }).catch(() => {});
    tafel.addEventListener('pointerdown', e => { const r = tafel.getBoundingClientRect(); e.preventDefault(); druecke(tasteBei((e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H)); }); dialog.addEventListener('keydown', tastatur); dialog.addEventListener('close', () => { clearInterval(uhr); uhr = 0; });
    dialog.querySelector('a').href = VOLL;
  }
  app.zeige(dialog); dialog.querySelector('.meldung').textContent = ''; tafel.focus(); male(); clearInterval(uhr); uhr = setInterval(() => { blinkt = !blinkt; male(); }, 550);
}
export const rechner = () => R;
// Macht aus einem Teil einen Rechner, mit dem man rechnen kann (V in der Hand, auf dem Tisch oder im Schrank)
const GERAET = { ausHand: true, knopf: 'Rechnen', hole: oeffneRechner }; export const alsRechner = t => { t.geraet = GERAET; t.u = ['ti30']; return t; };
export function richteRechnerEin(a) { app = a; }

