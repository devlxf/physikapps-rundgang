// Schaustücke zum Fahrrad auf der Rolle (fahrrad.js), sie werden erst mit dem Aufbau geladen: die Landschaft, die beim Fahren vorbeizieht, und der
// Seitenläufer-Dynamo im Schnitt, etwa sechsfach vergrößert: achtpoliger Magnet, Klauen aus Eisen, Ringspule, Reibrad.
import * as THREE from 'three';
import { leinwand, neueMaterialien, texturMat } from './material.js';
import { seiten, reihe, schrift, tief } from './nachbau.js';
import { PLATTE, FARBEN, pfeilbau, tafelbild } from './virtuell.js';

const { PI, sin, cos, abs, max, min } = Math, TAU = 2 * PI, GRAD = PI / 180;
// ---------------------------------------------------------------- Landschaft: zwei Bilder, die sich nahtlos wiederholen
const LB = 2048, LH = 672, BREIT = 4.48;
const huegel = (g, y, hoch, f, a, b, farbe) => { g.fillStyle = farbe; g.beginPath(); g.moveTo(0, LH); for (let x = 0; x <= LB; x += 8) g.lineTo(x, y - hoch * (.5 + .5 * sin(x / LB * TAU * a + f)) - hoch * .35 * sin(x / LB * TAU * b + f * 2)); g.lineTo(LB, LH); g.fill(); };
const rundum = (x, fn) => { for (const d of [-LB, 0, LB]) fn(x + d); };
const baum = (g, x, y, h, grün) => { g.fillStyle = '#6a4a30'; g.fillRect(x - h * .035, y - h * .45, h * .07, h * .45); for (const [dx, dy, r, q] of [[0, -.72, .25, 0], [-.19, -.55, .2, 1], [.2, -.56, .21, 1], [.02, -.5, .22, 2], [-.08, -.84, .15, 3], [.11, -.8, .15, 3]]) { g.fillStyle = grün[q]; g.beginPath(); g.arc(x + dx * h, y + dy * h, r * h, 0, TAU); g.fill(); } };
const haus = (g, x, y, b, h, wand, dach) => { g.fillStyle = wand; g.fillRect(x, y - h, b, h); g.fillStyle = dach; g.beginPath(); g.moveTo(x - b * .08, y - h); g.lineTo(x + b / 2, y - h * 1.75); g.lineTo(x + b * 1.08, y - h); g.fill(); g.fillStyle = '#4f5f6e'; for (const i of [.2, .6]) g.fillRect(x + b * i, y - h * .7, b * .2, h * .32); };
const fernbild = () => leinwand(LB, LH, g => {
  const V = g.createLinearGradient(0, 0, 0, LH * .75); V.addColorStop(0, '#5fa6d8'); V.addColorStop(.6, '#b9def0'); V.addColorStop(1, '#f4f1e2'); g.fillStyle = V; g.fillRect(0, 0, LB, LH);
  for (const [x, y, r] of [[240, 110, 60], [760, 190, 44], [1180, 90, 70], [1700, 160, 52]]) rundum(x, X => { for (const [dx, dy, q] of [[-1.3, .25, .6], [-.5, -.1, .85], [.35, -.25, 1], [1.15, .1, .75], [1.9, .3, .5]]) { g.fillStyle = '#fbfdfe'; g.beginPath(); g.ellipse(X + dx * r, y + dy * r, r * q, r * q * .62, 0, 0, TAU); g.fill(); } });
  huegel(g, 470, 70, 1.1, 2, 5, '#a9c4c8'); huegel(g, 505, 50, 3.3, 3, 7, '#8fb59a');
  for (const i of reihe(46)) rundum(i * 44.5 + 9 * sin(i * 3.1), X => { g.fillStyle = i % 3 ? '#6f9f7c' : '#5f9070'; g.beginPath(); g.ellipse(X, 506 - 8 * sin(i), 26 + 6 * sin(i * 2), 20 + 7 * cos(i * 1.7), 0, 0, TAU); g.fill(); });
  huegel(g, 548, 36, .4, 2, 3, '#a8c46b'); for (const [x, b, h, w, d] of [[420, 70, 34, '#efe4d2', '#b0563f'], [505, 58, 30, '#e3c9a8', '#9c4a38'], [590, 74, 36, '#f2ece0', '#7d4a41']]) haus(g, x, 536, b, h, w, d);
  g.fillStyle = '#d9cfbd'; g.fillRect(672, 440, 34, 96); g.fillStyle = '#54606e'; g.beginPath(); g.moveTo(666, 442); g.lineTo(689, 366); g.lineTo(712, 442); g.fill(); g.fillStyle = '#4f5f6e'; g.fillRect(684, 462, 10, 22); // Kirche
  g.fillStyle = '#c9b193'; g.beginPath(); g.moveTo(1452, 540); g.lineTo(1464, 452); g.lineTo(1500, 452); g.lineTo(1512, 540); g.fill(); g.fillStyle = '#7d4a41'; g.beginPath(); g.ellipse(1482, 452, 20, 15, 0, PI, TAU); g.fill(); g.strokeStyle = '#6a5138'; g.lineWidth = 5; for (const i of reihe(4)) { const w = .45 + i * PI / 2; g.beginPath(); g.moveTo(1482, 448); g.lineTo(1482 + 74 * cos(w), 448 + 74 * sin(w)); g.stroke(); } // Windmühle
  for (const i of reihe(9)) { g.fillStyle = i % 2 ? '#c5cf74' : '#94b95f'; g.beginPath(); g.moveTo(i * 228 - 20, LH); g.lineTo(i * 228 + 70, 556); g.lineTo(i * 228 + 180, 556); g.lineTo(i * 228 + 208, LH); g.fill(); }
});
const nahbild = () => leinwand(LB, LH, g => {
  g.clearRect(0, 0, LB, LH); const G = ['#4d8a45', '#3f7a3c', '#35693a', '#5f9c50']; for (const [x, h] of [[170, 300], [520, 230], [1010, 330], [1390, 210], [1760, 270]]) rundum(x, X => baum(g, X, 596, h, G));
  for (const i of reihe(38)) rundum(i * 54, X => { g.fillStyle = i % 2 ? '#4f8f47' : '#5a9b4d'; g.beginPath(); g.ellipse(X, 594, 40, 20 + 8 * sin(i * 2.3), 0, 0, TAU); g.fill(); });
  g.fillStyle = '#f2efe4'; for (const i of reihe(16)) g.fillRect(i * 128 + 20, 540, 12, 62); g.fillRect(0, 551, LB, 8); g.fillRect(0, 574, LB, 8);
  g.fillStyle = '#6fa651'; g.fillRect(0, 596, LB, 20); g.fillStyle = '#5c6068'; g.fillRect(0, 612, LB, 60); g.fillStyle = '#e9e6da'; g.fillRect(0, 617, LB, 4); for (const i of reihe(16)) g.fillRect(i * 128, 648, 66, 6);
});
export function kulisse(ziel, raum) {
  const schicht = (bild, z, o) => { const t = bild(); t.wrapS = THREE.RepeatWrapping; t.repeat.set(2.24 / BREIT, 1); const n = new THREE.Mesh(new THREE.PlaneGeometry(2.24, 1.47), texturMat(t, raum, { roughness: .95, ...o })); n.position.set(0, PLATTE + .752, z); n.raycast = () => {}; n.renderOrder = o.transparent ? 1 : 0; ziel.add(n); return { n, t }; };
  const fern = schicht(fernbild, -.3688, {}), nah = schicht(nahbild, -.3672, { transparent: true, depthWrite: false });
  return (an, weg, nacht) => { for (const q of [fern, nah]) { q.n.visible = an; q.n.material.color.set(nacht ? '#4b5b8c' : '#ffffff'); } fern.t.offset.x = (weg * .012) % 1; nah.t.offset.x = (weg * .055) % 1; };
}
// ---------------------------------------------------------------- Dynamo im Schnitt
neueMaterialien({
  dyKupfer: { color: '#c0713a', metalness: .55, roughness: .38 }, dyGehaeuse: { color: '#d3d8db', metalness: .7, roughness: .28, side: THREE.DoubleSide }, dyNord: { color: '#d8404f', roughness: .4, metalness: .2 }, dySued: { color: '#3f9f76', roughness: .4, metalness: .2 },
});
export const POLE = 8;
export const flussform = w => cos(POLE / 2 * w), spannungsform = w => sin(POLE / 2 * w); // w: Drehwinkel des Magneten, beides auf den Höchstwert bezogen
const sektor = (r1, r2, h, a, b) => { const S = new THREE.Shape(), voll = b - a > 359; S.absarc(0, 0, r2, a * GRAD, b * GRAD, false); if (voll) { if (r1) { const L = new THREE.Path(); L.absarc(0, 0, r1, 0, TAU, true); S.holes.push(L); } } else if (r1) S.absarc(0, 0, r1, b * GRAD, a * GRAD, true); else S.lineTo(0, 0); return new THREE.ExtrudeGeometry(S, { depth: h, bevelEnabled: false, curveSegments: max(5, (b - a) / 6 | 0) }).rotateX(-PI / 2).translate(0, -h / 2, 0); };
const VON = -12, BIS = 192;                                                    // Gehäuse und Spule sind vorn aufgeschnitten
export function dynamomodell(W, raum, ziel) {
  const g = new THREE.Group(); ziel.add(g); const eisen = () => texturMat(null, raum, { color: '#98a1a8', metalness: .55, roughness: .38 }), netz = (geo, m, x = 0, y = 0, z = 0, in_ = g) => { const n = new THREE.Mesh(geo, m); n.position.set(x, y, z); n.raycast = () => {}; in_.add(n); return n; };
  W.gruppe(s => {
    s.dazu('dyGehaeuse', sektor(.114, .121, .146, VON, BIS), 0, 0, 0).dazu('dyGehaeuse', sektor(.02, .121, .007, VON, BIS), 0, -.0765, 0).dazu('dyGehaeuse', sektor(.02, .121, .007, VON, BIS), 0, .0765, 0).dazu('dyGehaeuse', new THREE.LatheGeometry([[.121, .08], [.112, .1], [.085, .113], [.045, .119], [.02, .12]].map(q => new THREE.Vector2(...q)), 40, VON * GRAD + PI / 2, (BIS - VON) * GRAD));
    s.dazu('dyKupfer', sektor(.077, .111, .104, VON, BIS), 0, 0, 0); s.zyl('radalu', .032, .07, 0, -.116, 0, { n: 40 }).zyl('radalu', .04, .012, 0, -.085, 0, { n: 40 }).zyl('radalu', .02, .05, 0, .096, 0, { n: 32 }); s.zyl('radreifen', .024, .016, 0, .128, 0, { n: 30 }).zyl('messing', .011, .022, 0, .145, 0, { n: 24 }).zyl('chrom', .017, .005, 0, .147, 0, { n: 6 });
    s.kasten('radstahl', .05, .11, .03, .0, 0, -.135).kasten('vgrau', .03, 1.16, .03, 0, -.63, -.16);
    // Lampe mit beiden Leitungen: eine vom isolierten Anschluss, die andere vom Gehäuse
    s.zyl('radreifen', .02, .03, .16, .165, .0, { n: 26 }).zyl('messing', .0135, .022, .16, .19, 0, { n: 24 }).dazu('radlicht', new THREE.SphereGeometry(.0215, 26, 18), .16, .216, 0); s.rohr('vrot', [[0, .156, 0], [.03, .185, .006], [.085, .172, .006], [.142, .172, 0]], .0042, 10).rohr('vblau', [[.116, .066, .01], [.15, .08, .012], [.168, .11, .006], [.16, .152, 0]], .0042, 10);
  }, 0, 0, 0, g);
  const klauen = [1, -1].map(v => { const m = eisen(); netz(sektor(.0625, .078, .004, 0, 360), m, 0, v * .0555, 0); netz(sektor(.078, .113, .004, VON, BIS), m, 0, v * .0555, 0); for (const i of reihe(POLE / 2)) { const w = i * 90 + (v > 0 ? 0 : 45); netz(sektor(.0625, .0675, .099, w - 10.5, w + 10.5), m, 0, v * .006, 0); } return m; });
  const rotor = W.gruppe(s => { for (const i of reihe(POLE)) s.dazu(i % 2 ? 'dySued' : 'dyNord', sektor(.012, .0575, .1, i * 45 - 22.5, i * 45 + 22.5), 0, 0, 0); s.zyl('chrom', .0115, .29, 0, -.075, 0, { n: 28 }).zyl('radchrom', .07, .078, 0, -.2, 0, { n: 60 }).zyl('radstahl', .074, .006, 0, -.157, 0, { n: 60 }); for (const i of reihe(36)) s.kasten('radreifen', .005, .074, .006, .07 * cos(i * TAU / 36), -.2, .07 * sin(i * TAU / 36), 0, -i * TAU / 36, 0); s.kasten('vgelb', .03, .0015, .01, .05, -.1535, 0); }, 0, 0, 0, g);
  // Schnittflächen der Spule: Punkt heißt Strom auf uns zu, Kreuz heißt von uns weg
  const draht = kreuz => leinwand(128, 400, (c, b, h) => { c.fillStyle = '#7a4420'; c.fillRect(0, 0, b, h); for (const i of reihe(4)) for (const j of reihe(12)) { const x = (i + .5) * b / 4, y = (j + .5) * h / 12; c.fillStyle = '#e2955a'; c.beginPath(); c.arc(x, y, 14, 0, TAU); c.fill(); if (kreuz === null) continue; c.strokeStyle = c.fillStyle = '#1b1208'; c.lineWidth = 3.5; if (kreuz) { c.beginPath(); c.moveTo(x - 7, y - 7); c.lineTo(x + 7, y + 7); c.moveTo(x + 7, y - 7); c.lineTo(x - 7, y + 7); c.stroke(); } else { c.beginPath(); c.arc(x, y, 5, 0, TAU); c.fill(); } } });
  const bilder = [draht(null), draht(true), draht(false)], flaechen = [[VON, VON], [BIS, 180 - BIS + 24 - 0]].map(([w], i) => { const n = netz(new THREE.PlaneGeometry(.034, .104), texturMat(bilder[0], raum, { roughness: .5, metalness: .2 }), .094 * cos(w * GRAD), 0, -.094 * sin(w * GRAD)); n.rotation.y = (i ? 12 : -12) * GRAD; n.position.x += .0009 * sin(n.rotation.y); n.position.z += .0009 * cos(n.rotation.y); return n; });
  const pf = seiten.map(() => pfeilbau(W, 'vcyan', g)), schein = W.punkt(.2, '#fff1c9', .16, .216, .02, g), schild = tafelbild(g, raum, [.25, .42], [.262, -.04, .05], 500);
  schild.male((c, b, h) => { const y = v => (-.04 + .21 - v) / .42 * h, z = (t, v, von, f = '#ffffff') => { schrift(c, t, 128, y(v), 36, f, 700, 'left'); c.strokeStyle = f; c.lineWidth = 3; c.beginPath(); c.moveTo(118, y(v)); c.lineTo(von, y(v)); c.stroke(); }; z('Spule', .035, 30, '#ffc08a'); z('Klauen aus Eisen', -.005, 0, '#dfe6ea'); z('Magnet, 8 Pole', -.045, 0, '#ff9fb0'); z('Magnetfluss', .075, 30, '#9fdcf7'); z('Reibrad', -.2, 0, '#dfe6ea'); });
  const grau = new THREE.Color('#98a1a8'), nord = new THREE.Color('#d8404f'), sued = new THREE.Color('#3f9f76'); let alt = -1;
  // w: Winkel des Magneten, staerke: Anteil der vollen Spannung, last: Licht an
  return { g, setze(w, staerke, last, an) {
    g.visible = an; if (!an) return; rotor.rotation.y = w; const f = flussform(w), u = spannungsform(w) * staerke, i = last ? u : 0; klauen.forEach((m, k) => { const q = k ? -f : f; m.color.copy(grau).lerp(q > 0 ? nord : sued, .85 * abs(f)); });
    const art = abs(i) < .06 ? 0 : i > 0 ? 1 : 2; if (art !== alt) { alt = art; flaechen.forEach((n, k) => { n.material.map = bilder[art ? k ? 3 - art : art : 0]; }); } pf.forEach((p, k) => p(abs(f) > .08, seiten[k] * .131, .075 * f, 0, -.15 * f, .03)); const hell = min(1, abs(i) * 1.1); schein.visible = hell > .05; schein.scale.setScalar(.06 + .17 * hell); schein.material.opacity = min(.9, hell);
  } };
}
void FARBEN; void tief;
