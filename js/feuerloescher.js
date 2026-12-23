// Feuerlöscher: in den beiden Wandnischen des Flurs (Fotos 123003, 123039) und
// frei stehend in A313 und A315. Die Nischen sind echte Vertiefungen: Das Loch in
// der Wandfläche kommt aus NISCHEN in plan.js, hier entsteht, was darin ist.
// Ursprung der Bauteile: Wandfläche, +z zeigt in den Flur.
import * as THREE from 'three';
import { Sammler } from './bau.js';
import { NISCHEN } from './plan.js';
import { neueMaterialien, zufall } from './material.js';
import { drehteil, ring, bild, schrift, flaeche, tief, seiten } from './nachbau.js';

const PI = Math.PI, ROT = '#b8161b';
const R = .078, HOCH = .385; // Halbmesser und Höhe des geraden Teils

// Aufdruck rundum: Die Mitte des Bildes zeigt nach vorn
function aufdruck(g, B, H) {
  const w = '#f4efe9', x = B / 2, m = H / HOCH, zeile = (t, y, px, dick = 600, X = x - 118) => schrift(g, t, X, y, px, w, dick, 'left');
  const v = g.createLinearGradient(0, 0, 0, H); v.addColorStop(0, 'rgba(255,255,255,.05)'); v.addColorStop(1, 'rgba(0,0,0,.12)'); g.fillStyle = v; g.fillRect(0, 0, B, H);
  schrift(g, 'FEUERLÖSCHER', x, 70, 54, w, 900); schrift(g, 'Schaum · 6 Liter', x, 118, 29, w, 600); g.fillStyle = w; g.fillRect(x - 205, 144, 410, 3);
  // Bedienung in drei Schritten, links je ein Bildfeld
  const feld = (y, h, male) => { g.fillStyle = w; g.fillRect(x - 205, y, 70, h); g.save(); g.translate(x - 170, y + h / 2); g.strokeStyle = g.fillStyle = ROT; g.lineWidth = 6; g.lineCap = 'round'; male(); g.restore(); }, linie = (...p) => { g.beginPath(); g.moveTo(...p[0]); for (const q of p.slice(1)) g.lineTo(...q); g.stroke(); };
  feld(164, 70, () => { g.fillRect(-13, -8, 26, 36); linie([-12, -14], [22, -22]); g.beginPath(); g.arc(24, 6, 8, 0, 7); g.stroke(); }); feld(248, 70, () => { g.fillRect(-13, -8, 26, 36); linie([-12, -14], [22, -14]); linie([12, -32], [12, -20]); }); feld(332, 70, () => { linie([-28, 12], [-6, 6]); linie([-2, 4], [26, -12]); linie([-2, 6], [28, 6]); linie([-2, 8], [26, 24]); });
  zeile('1. Sicherung ziehen.', 186, 25, 700); g.fillStyle = w; for (const y of [240, 324, 408]) g.fillRect(x - 205, y, 410, 2);
  zeile('2. Schlauch fassen, Hebel', 268, 22, 700); zeile('niederdrücken und loslassen.', 298, 22, 700); zeile('3. Strahl auf den Brand', 352, 22, 700); zeile('richten, Hebel drücken.', 382, 22, 700);
  // Brandklassen
  for (const [i, t] of [[0, 'A'], [1, 'B']]) { const X = x - 86 + i * 100; g.fillStyle = w; g.fillRect(X, 424, 82, 66); schrift(g, t, X + 58, 459, 46, ROT, 900); g.fillStyle = ROT; g.beginPath(); g.moveTo(X + 10, 482); g.quadraticCurveTo(X + 6, 456, X + 22, 436); g.quadraticCurveTo(X + 40, 458, X + 34, 482); g.fill(); }
  schrift(g, 'Vorsicht bei elektrischen Anlagen!', x, 512, 20, w, 700); schrift(g, 'Nur bis 1000 V, Mindestabstand 1 m', x, 535, 18, w, 500);
  // Kleingedrucktes, Prüfcode und gelber Prüfaufkleber
  const r = zufall(6); g.fillStyle = 'rgba(244,239,233,.75)'; for (let i = 0; i < 9; i++) g.fillRect(x - 205, 560 + i * 9, 190 - r() * 60, 4); g.fillStyle = w; g.fillRect(x + 110, 556, 90, 84); g.fillStyle = '#1a1a1a'; for (let i = 0; i < 12; i++) for (let j = 0; j < 11; j++) if (r() < .5) g.fillRect(x + 115 + i * 6.7, 561 + j * 6.7, 6.7, 6.7);
  const y = .845 * H; g.fillStyle = '#e9c81f'; g.fillRect(x - 215, y, 430, .13 * H); g.fillStyle = '#f7f5ee'; g.fillRect(x - 120, y + 34, 325, .13 * H - 42); schrift(g, 'Prüfung nach DIN 14406', x + 40, y + 18, 20, '#17181a', 700); g.strokeStyle = '#17181a'; g.lineWidth = 2; for (const X of [-12, 96]) { g.beginPath(); g.moveTo(x + X, y + 36); g.lineTo(x + X, y + .13 * H - 10); g.stroke(); } g.beginPath(); g.arc(x + 150, y + 62, 24, 0, 7); g.stroke(); g.fillStyle = '#17181a'; g.beginPath(); g.arc(x - 168, y + 58, 26, 0, 7); g.fill(); schrift(g, '✓', x - 168, y + 60, 34, '#e9c81f', 900);
  // Flammenzeichen auf der rechten Seite
  g.fillStyle = w; g.beginPath(); g.arc(x + 330, 230, 52, 0, 7); g.fill(); g.fillStyle = ROT; g.beginPath(); g.moveTo(x + 330, 268); g.bezierCurveTo(x + 292, 250, x + 304, 214, x + 334, 190); g.bezierCurveTo(x + 330, 216, x + 368, 224, x + 356, 250); g.quadraticCurveTo(x + 350, 266, x + 330, 268); g.fill(); void m;
}
const beton = dunkel => (g, B, H) => { const r = zufall(41); for (let i = 0; i < 70; i++) { const x = r() * B, y = r() * H, k = 14 + r() * 60, c = g.createRadialGradient(x, y, 0, x, y, k); c.addColorStop(0, `rgba(${r() < .5 ? '60,60,54' : '230,230,220'},.09)`); c.addColorStop(1, 'rgba(128,128,120,0)'); g.fillStyle = c; g.fillRect(x - k, y - k, 2 * k, 2 * k); } for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(50,50,46,${r() * .35})`; g.beginPath(); g.arc(r() * B, r() * H, .5 + r() * 1.6, 0, 7); g.fill(); } const v = g.createLinearGradient(0, 0, B, 0); v.addColorStop(0, `rgba(12,12,12,${dunkel})`); v.addColorStop(.75, 'rgba(12,12,12,.04)'); v.addColorStop(1, 'rgba(255,255,250,.1)'); g.fillStyle = v; g.fillRect(0, 0, B, H); };
// Rückwand: anthrazit gestrichen, in den Ecken und unter der Decke dunkler
const rueckwand = (oben, unten) => (g, B, H) => { for (const [x0, y0, x1, y1, a] of [[0, 0, B * .3, 0, .42], [B, 0, B * .7, 0, .42], [0, 0, 0, H * oben, .62], [0, H, 0, H * (1 - unten), .3]]) { const v = g.createLinearGradient(x0, y0, x1, y1); v.addColorStop(0, `rgba(8,8,10,${a})`); v.addColorStop(1, 'rgba(8,8,10,0)'); g.fillStyle = v; g.fillRect(0, 0, B, H); } };
const melder = (grund, titel) => (g, B, H) => {
  const v = g.createLinearGradient(0, 0, 0, H); v.addColorStop(0, 'rgba(255,255,255,.14)'); v.addColorStop(1, 'rgba(0,0,0,.16)'); g.fillStyle = v; g.fillRect(0, 0, B, H); schrift(g, titel, B * .5, H * .15, titel.length > 9 ? 27 : 35, '#fff', 800);
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(B * .17, H * .27, B * .66, H * .6); g.fillStyle = '#f3f1e8'; g.fillRect(B * .2, H * .3, B * .6, H * .54); schrift(g, 'Scheibe einschlagen', B / 2, H * .37, 13.5, '#1b1b1b', 700); schrift(g, 'Knopf tief drücken', B / 2, H * .43, 13.5, '#1b1b1b', 700);
  g.fillStyle = '#15161a'; g.beginPath(); g.arc(B / 2, H * .6, 24, 0, 7); g.fill(); for (const s of [-1, 1]) { g.save(); g.translate(B / 2 + s * 34, H * .6); g.scale(s, 1); g.beginPath(); g.moveTo(0, 0); g.lineTo(18, -13); g.lineTo(18, -5); g.lineTo(38, -5); g.lineTo(38, 5); g.lineTo(18, 5); g.lineTo(18, 13); g.fill(); g.restore(); } void grund; g.fillStyle = 'rgba(0,0,0,.55)'; g.beginPath(); g.arc(B * .1, H * .56, 5, 0, 7); g.fill();
};
neueMaterialien({
  loeschrot: { color: ROT, roughness: .24, spiegelstaerke: 1.3 }, loeschdruck: flaeche(1536, 1220, ROT, aufdruck, { roughness: .24, spiegelstaerke: 1.3 }), loeschgelb: { color: '#e8c21a', roughness: .45 },
  nischenseite: flaeche(128, 512, '#a3a49d', beton(.5), { roughness: .9 }), nischenboden: flaeche(256, 128, '#b3b2a8', (g, B, H) => { g.save(); g.translate(B, 0); g.rotate(PI / 2); beton(.45)(g, H, B); g.restore(); }, { roughness: .9 }), nischenoben: flaeche(256, 256, '#66656a', rueckwand(.7, .12), { roughness: .8 }), nischenunten: flaeche(256, 512, '#5e5d61', rueckwand(.28, .2), { roughness: .8 }),
  schattenfleck: flaeche(128, 128, null, (g, B, H) => { const v = g.createRadialGradient(B / 2, H / 2, 0, B / 2, H / 2, B / 2); v.addColorStop(0, 'rgba(0,0,0,.62)'); v.addColorStop(.45, 'rgba(0,0,0,.42)'); v.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = v; g.fillRect(0, 0, B, H); }, { transparent: true, depthWrite: false, roughness: 1 }),
  melderrot: { color: '#c8171e', roughness: .3 }, melderbild: flaeche(256, 256, '#c8171e', melder('rot', 'Feuerwehr'), { roughness: .25 }), melderorange: { color: '#e0641c', roughness: .35 }, hausalarm: flaeche(256, 256, '#e0641c', melder('orange', 'Hausalarm'), { roughness: .25 }),
});
// y = Unterkante der Füße. Der Schlauch liegt links, der Griff zeigt nach rechts
export function feuerloescher(s, x = 0, y = 0, z = 0) {
  const u = y + .035, o = u + HOCH; for (let i = 0; i < 3; i++) { const a = i * 2.094 + .5; s.zyl('schwarz', .011, .03, x + Math.sin(a) * .05, y + .015, z + Math.cos(a) * .05, { r2: .016, n: 14 }); }
  s.dazu('loeschdruck', new THREE.CylinderGeometry(R, R, HOCH, 56, 1, true).rotateY(PI - .14), x, u + HOCH / 2, z); // Bildmitte (u = ½) nach vorn, leicht zum Schlauch gedreht
  drehteil(s, 'loeschrot', [[.0001, -.026], [.05, -.024], [.068, -.016], [.0765, -.004], [R, .001]], x, u, z, 0, 0, 0, 56); drehteil(s, 'loeschrot', [[R, -.001], [.0772, .008], [.071, .026], [.058, .041], [.04, .05], [.034, .053], [.034, .062]], x, o, z, 0, 0, 0, 56); ring(s, 'loeschrot', R - .0004, .0016, x, o, z, PI / 2); ring(s, 'loeschrot', R - .0004, .0016, x, u, z, PI / 2);
  // Überwurfmutter, Ventil, Tragegriff und Druckhebel mit gelber Sicherung
  const V = o + .062; s.zyl('schwarz', .041, .022, x, V + .011, z, { n: 30 }); for (let i = 0; i < 12; i++) { const a = i * PI / 6; s.kasten('schwarz', .008, .018, .005, x + Math.sin(a) * .041, V + .011, z + Math.cos(a) * .041, 0, a); }
  s.zyl('schwarz', .02, .04, x, V + .04, z, { n: 24 }).kasten('schwarz', .062, .03, .032, x + .004, V + .062, z); const hebel = (l, h, b, dx, dy, w) => { const f = new THREE.Shape(); f.moveTo(-.012, -h / 2); f.lineTo(l, -h * .28); f.quadraticCurveTo(l + .012, 0, l, h * .32); f.lineTo(-.012, h / 2); f.closePath(); s.dazu('schwarz', new THREE.ExtrudeGeometry(f, { depth: b, bevelEnabled: true, bevelSize: .0016, bevelThickness: .0016, bevelSegments: 2 }), x + dx, V + dy, z - b / 2, 0, 0, w); };
  hebel(.105, .017, .024, .022, .056, -.12); hebel(.115, .021, .028, -.012, .088, -.2); s.zyl('metall', .003, .042, x + .002, V + .078, z, { ...tief, n: 12 }).kasten('loeschgelb', .012, .046, .006, x + .094, V + .052, z + .016, 0, 0, .28); ring(s, 'loeschgelb', .011, .0028, x + .083, V + .026, z + .018, 0, .2);
  // Schlauch mit Metallhülsen und Spritzdüse
  const S = [[-.03, V + .062, .002], [-.06, V + .062, .006], [-.098, V + .044, .012], [-.13, V - .01, .02], [-.144, V - .11, .026], [-.143, V - .22, .03], [-.128, V - .31, .036]].map(([a, b, c]) => [x + a, b, z + c]); s.rohr('schwarz', S, .0098, 14).zyl('metall', .0115, .022, x - .046, V + .0625, z + .004, { rz: PI / 2, n: 20 }).zyl('metall', .0115, .024, x - .1262, V - .316, z + .0365, { rz: .28, n: 20 });
  s.zyl('schwarz', .0145, .036, x - .118, V - .345, z + .038, { rz: .28, r2: .011, n: 20 }).zyl('schwarz', .0085, .062, x - .104, V - .392, z + .04, { rz: .28, r2: .013, n: 20 }).kasten('schwarz', .02, .012, .03, x - .092, V - .35, z + .03); // Halterung am Behälter
  s.kasten('schwarz', .05, .03, .03, x, o - .03, z - R - .006); // Wandhalter
}
export function baueNischen(welt) {
  for (const n of NISCHEN) {
    const s = new Sammler(n.raum), b = n.b - n.a, h = n.y1 - n.y0, m = (n.y0 + n.y1) / 2, T = n.tief, quer = n.seite === 'W', oben = .29, trenn = n.y1 - oben; s.ort(quer ? n.lage : (n.a + n.b) / 2, 0, quer ? (n.a + n.b) / 2 : n.lage, quer ? 90 : 0);
    // Seiten (hinten dunkel), Boden mit Gefälle, Decke, zweiteilige Rückwand
    for (const v of seiten) { const g = new THREE.PlaneGeometry(T, h); if (v > 0) { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, 1 - u.getX(i)); } s.dazu('nischenseite', g, v * b / 2, m, -T / 2, 0, -v * PI / 2); }
    s.dazu('nischenboden', new THREE.PlaneGeometry(b, T * 1.01), 0, n.y0 + .008, -T / 2, -PI / 2 + .08).dazu('nischenboden', new THREE.PlaneGeometry(b, T), 0, n.y1, -T / 2, PI / 2);
    bild(s, 'nischenunten', b, trenn - n.y0, 0, (trenn + n.y0) / 2, -T + .001); bild(s, 'nischenoben', b, oben, 0, n.y1 - oben / 2, -T + .022); s.kasten('nischenoben', b, .003, .022, 0, trenn, -T + .011);
    // Kante der Schalung: schmaler heller Grat rings um die Öffnung
    for (const v of seiten) s.kasten('betonM', .006, h + .006, .004, v * (b / 2 + .002), m, .001); s.kasten('betonM', b + .01, .006, .004, 0, n.y0 - .002, .001).kasten('betonM', b + .01, .006, .004, 0, n.y1 + .002, .001);
    // Druckknopfmelder
    const kasten = (rand, vorn, X, Y, Z, k) => { s.kasten(rand, k, k, .03, X, Y, Z + .015).kasten(rand, k * .96, k * .96, .008, X, Y, Z + .033); bild(s, vorn, k * .955, k * .955, X, Y, Z + .0375); };
    kasten('melderrot', 'melderbild', n.raum === 'FLUR' ? .012 : -.01, n.y1 - .145, -T + .022, .13); if (n.hausalarm) kasten('melderorange', 'hausalarm', .02, n.y1 + .098, 0, .115);
    bild(s, 'schattenfleck', .3, .72, .046, n.y0 + .33, -T + .003); bild(s, 'schattenfleck', .3, .22, .03, n.y0 + .0105, -.105, -PI / 2 + .08); feuerloescher(s, .024, n.y0 + .03, -.098); s.fertig(welt);
  }
}
