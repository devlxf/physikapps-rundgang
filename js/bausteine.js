// Die Steckbausteine des Elektronikkoffers als frei zusammensetzbare 3D-Teile: Aus einem Steckplan (schaltung.js) entstehen
// blaue Deckplatten mit Schaltzeichen, durchsichtige Gehäuse, Lampen, Schalter und Drehknöpfe, dazu Spulen auf dem
// U-Kern, Batterien und Leitungen. elektrikplatz.js setzt daraus die Versuche zusammen.
import * as THREE from 'three';
import { leinwand, neueMaterialien, texturMat } from './material.js';
import { schrift, strich, seiten, reihe, quer, tief } from './nachbau.js';
import { klemm } from './versuchsaufbau.js';
import './kondensator.js'; // Farben der Bausteine

const { PI, sin, cos, abs, sqrt, atan2, max, min } = Math;
export const P = .0525, OBEN = .028, KAPPE = .0046; const ZELL = 224; // Raster, Oberkante, Dicke der Deckplatte, Bildpunkte je Baustein
neueMaterialien({
  birne: { color: '#eef4f4', roughness: .03, transparent: true, opacity: .2, depthWrite: false, spiegelstaerke: 3, glasrand: .8 }, messinghell: { color: '#c9a24a', roughness: .3, metalness: .8 }, spulgelb: { color: '#e2c43a', roughness: .5 }, spulrot: { color: '#c23a34', roughness: .5 }, kernblech: { color: '#6a6f74', roughness: .5, metalness: .4 }, wickelkupfer: { color: '#a85a34', roughness: .4, metalness: .4 },
  zellgruen: { color: '#2f7a4a', roughness: .4 }, zellgelb: { color: '#d6b23a', roughness: .4 }, siliziumblau: { color: '#1d2c55', roughness: .25, metalness: .3 }, wasserklar: { color: '#cfe6ee', roughness: .05, transparent: true, opacity: .3, depthWrite: false }, kochsalz: { color: '#dfe9ea', roughness: .05, transparent: true, opacity: .42, depthWrite: false }, konstantan: { color: '#b9a98c', roughness: .35, metalness: .7 }, eisendraht: { color: '#8f959a', roughness: .35, metalness: .8 }, messingleiter: { color: '#b5743f', roughness: .3, metalness: .8 }, pvcgrau: { color: '#8a9094', roughness: .5 }, bleistiftgrau: { color: '#33363a', roughness: .5 }, kordelgelb: { color: '#cdb98a', roughness: .9 },
});

// ---------------------------------------------------------------- Schaltzeichen
const LINIE = '#c3cedb';
function zeichen(g, t, w) { // Schaltzeichen eines Bauteils um die Mitte, 256er Maß; w: Vierteldrehungen. Schrift bleibt lesbar
  const L = (...p) => { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); }, K = (x, y, r, voll) => { g.beginPath(); g.arc(x, y, r, 0, 7); voll ? g.fill() : g.stroke(); }, kasten = () => { L(-130, 0, -72, 0); L(72, 0, 130, 0); g.strokeRect(-70, -25, 140, 50); };
  const dreieck = z => { L(-130, 0, 130, 0); g.beginPath(); g.moveTo(-32, -38); g.lineTo(-32, 38); g.lineTo(34, 0); g.closePath(); g.stroke(); L(37, -42, 37, 42); if (z) L(37, 42, 14, 42); }, pfeile = innen => { g.save(); g.lineWidth = 9; for (const d of [0, 36]) { g.save(); g.translate(d - 8, -62); g.rotate(-.7); innen ? L(34, 0, -26, 0) : L(-26, 0, 34, 0); g.translate(innen ? -26 : 34, 0); if (innen) g.rotate(PI); L(-16, -12, 0, 0, -16, 12); g.restore(); } g.restore(); };
  g.save(); g.rotate(w * PI / 2); g.strokeStyle = g.fillStyle = LINIE; g.lineWidth = 14; g.lineJoin = 'miter'; switch (t.bild || t.art) {
    case 'R': kasten(); break; case 'lampe': L(-130, 0, -52, 0); L(52, 0, 130, 0); K(0, 0, 50); L(-35, -35, 35, 35); L(-35, 35, 35, -35); break;
    case 'schalter': L(-130, 0, -46, 0, 46, -54); L(46, 0, 130, 0); break; case 'um': L(-130, 0, -46, 0); L(46, 0, 130, 0); L(0, -130, 0, -64, 40, 0); break; // Hebel: siehe 3D
    case 'taster': L(-130, 0, -46, 0); L(46, 0, 130, 0); L(-60, -28, 60, -28); L(0, -28, 0, -66); break;
    case 'diode': dreieck(t.z); break; case 'led': dreieck(); pfeile(false); break; case 'foto': dreieck(); pfeile(true); break; case 'solar': L(-130, 0, -16, 0); L(16, 0, 130, 0); L(-16, -24, -16, 24); L(16, -48, 16, 48); pfeile(true); break;
    case 'C': L(-130, 0, -15, 0); L(15, 0, 130, 0); L(-15, -48, -15, 48); L(15, -48, 15, 48); break; case 'batterie': L(-130, 0, -13, 0); L(13, 0, 130, 0); L(-13, -56, -13, 56); g.lineWidth = 26; L(13, -30, 13, 30); break;
    case 'ldr': kasten(); pfeile(true); break; case 'heiss': kasten(); g.lineWidth = 9; L(-92, 62, -58, 62, 62, -62); break; case 'poti': kasten(); L(0, 130, 0, 38); L(-20, 62, 0, 34, 20, 62); break;
    case 'npn': L(-130, 0, -30, 0); L(-30, -46, -30, 46); L(-30, -20, 30, -62, 30, -130); L(-30, 20, 30, 62, 30, 130); L(4, 62, 30, 62, 20, 34); break;
    case 'relais': L(-130, 0, -56, 0); L(56, 0, 130, 0); g.strokeRect(-54, -36, 108, 72); L(-54, 36, 54, -36); break; case 'kontakt': L(-130, 0, -46, 0); L(-46, 0, 30, -44); L(0, -130, 0, -70, 34, -70); L(130, 0, 46, 0); break;
    case 'bruecke': g.save(); g.rotate(PI / 4); g.strokeRect(-50, -50, 100, 100); g.restore(); L(-130, 0, -72, 0); L(72, 0, 130, 0); L(0, -130, 0, -72); L(0, 72, 0, 130); for (const [u, v] of [[-36, -36], [36, -36], [-36, 36], [36, 36]]) { g.save(); g.translate(u, v); g.rotate(u * v > 0 ? -PI / 4 : PI / 4); g.beginPath(); g.moveTo(-15, -19); g.lineTo(-15, 19); g.lineTo(15, 0); g.fill(); g.fillRect(12, -19, 7, 38); g.restore(); } break;
    case 'klemme': L(20, 0, 130, 0); g.strokeRect(-60, -34, 80, 68); break; case 'glimm': L(-130, 0, -40, 0); L(40, 0, 130, 0); K(0, 0, 50); L(-22, -26, -22, 26); L(22, -26, 22, 26); break; case 'motor': L(-130, 0, -56, 0); L(56, 0, 130, 0); K(0, 0, 54); break; case 'bimetall': L(-130, 0, -56, 0, 62, -30); g.lineWidth = 7; L(-56, -14, 62, -44); g.lineWidth = 14; L(56, 0, 130, 0); break; case 'draht': L(-130, 0, 130, 0); break;
  } g.restore();
  g.fillStyle = '#d9e2ec'; if (t.text) { const senk = w % 2; if (senk && t.text.length > 4) { g.save(); g.rotate(-PI / 2); schrift(g, t.text, 0, -70, 36, '#d9e2ec', 700); g.restore(); } else senk ? schrift(g, t.text, 76, -58, 36, '#d9e2ec', 700) : schrift(g, t.text, 0, t.bild === 'poti' && w === 0 ? -56 : t.art === 'lampe' ? 84 : -74, 36, '#d9e2ec', 700); } if ((t.bild || t.art) === 'motor') schrift(g, 'M', 0, 4, 60, '#d9e2ec', 700); if (t.name) schrift(g, t.name, -84, -84, 38, '#fff', 800); if ((t.bild || t.art) === 'npn') schrift(g, 'BC337', 74, 84, 26, '#d9e2ec', 700);
}
export function symbol(g, q) { // Zeichen auf der Deckplatte um die Mitte, 256er Maß: Bauteil oder Leitung
  if (q.teil) { if (q.teil.bild !== 'leer') zeichen(g, q.teil, q.w); return; }
  g.strokeStyle = g.fillStyle = LINIE; g.lineWidth = 14; const auf = q.buchse === '#'; for (const [k, x, y] of [['l', -1, 0], ['r', 1, 0], ['o', 0, -1], ['u', 0, 1]]) if (q.leitung.includes(k)) { g.beginPath(); g.moveTo(auf ? x * 62 : -x * 7, auf ? y * 62 : -y * 7); g.lineTo(x * 132, y * 132); g.stroke(); } if (q.leitung.length > 2 && !q.buchse) { g.beginPath(); g.arc(0, 0, 25, 0, 7); g.fill(); }
}
function planbild(zellen, b, h) {
  return leinwand(b * ZELL, h * ZELL, (g, B, H) => {
    g.fillStyle = '#4455a8'; g.fillRect(0, 0, B, H); let z = 11; for (let i = 0; i < 6000; i++) { z = z * 16807 % 2147483647; const x = z % B; z = z * 16807 % 2147483647; g.fillStyle = i % 2 ? 'rgba(10,20,80,.05)' : 'rgba(170,190,255,.05)'; g.fillRect(x, z % H, 3, 3); }
    for (const q of zellen) {
      g.save(); g.translate((q.s + .5) * ZELL, (q.z + .5) * ZELL); g.scale(ZELL / 256, ZELL / 256); g.beginPath(); g.rect(-134, -134, 268, 268); g.clip(); symbol(g, q); g.restore();
    }
  });
}

// ---------------------------------------------------------------- Formen
let form = null, platte = null; const scheibe = () => form ||= (() => { // runde Deckplatte mit Nasen und Kerben
  const R = P / 2 - .0002, a = .0058, p = []; for (let k = 0; k < 4; k++) {
    const c = cos(k * PI / 2), s = sin(k * PI / 2), q = (x, y) => p.push(new THREE.Vector2(c * x - s * y, s * x + c * y)), rand = y => sqrt(R * R - y * y), bogen = (von, bis, n) => { for (let i = 0; i <= n; i++) { const w = von + (bis - von) * i / n; q(R * cos(w), R * sin(w)); } };
    q(rand(-a - .0034), -a - .0034); q(R - .0052, -a - .0042); q(R - .0052, -a + .0042); q(rand(-a + .0034), -a + .0034); q(rand(a - .0022), a - .0022); q(P / 2 + .0042, a - .0033); q(P / 2 + .0042, a + .0033); q(rand(a + .0022), a + .0022); bogen(Math.asin((a + .0024) / R), PI / 2 - Math.asin((a + .0036) / R), 7);
  } return new THREE.Shape(p);
})();
const liegend = (f, uv) => { const g = new THREE.ShapeGeometry(f, 10).rotateX(-PI / 2), p = g.attributes.position, t = g.attributes.uv; for (let i = 0; i < p.count; i++) t.setXY(i, ...uv(p.getX(i), p.getZ(i))); return g; };
export const oben = (s, m, x, y, z) => s.zyl(m, .0044, .003, x, y + .0015, z, { n: 26 }).zyl('metall', .003, .0034, x, y + .0017, z, { n: 20 }).zyl('schwarz', .0021, .0037, x, y + .0019, z, { n: 16 }); // Buchse von oben
export function winkelstecker(s, m, [x, y, z], w) { // abgewinkelter Stecker, von oben gesteckt; w: wohin die Leitung geht, 0 = nach vorn. Zurück kommen die ersten Punkte der Leitung
  const a = sin(w), c = cos(w); s.zyl(m, .0034, .009, x, y + .0035, z, { n: 14 }).kasten(m, .0088, .0082, .019, x + a * .0045, y + .0118, z + c * .0045, 0, w).zyl('schwarz', .0021, .0006, x, y + .0159, z, { n: 14 }).zyl(m, .0027, .009, x + a * .0175, y + .0118, z + c * .0175, { rx: PI / 2, rz: -w, n: 12, r2: .0033 }); return [[x + a * .019, y + .0118, z + c * .019], [x + a * .033, y + .0128, z + c * .033]];
}
export const uv = (o, w, d = .0145) => [sin(w) * d + o[0], o[1], cos(w) * d + o[2]];

export const ORT = (b, h) => (s, z) => [(s - (b - 1) / 2) * P, (z - (h - 1) / 2) * P]; // Mitte einer Zelle, Nullpunkt = Mitte des Felds
export const SCHLITZ = .0104; // Abstand der beiden Buchsen eines unterbrochenen Bausteins von der Mitte
export function buchsenort(q, b, h, nr = 1) { const [x, z] = ORT(b, h)(q.s, q.z); if (q.buchse !== '#') return [x, OBEN + .003, z]; const r = [...q.leitung].sort((a, c) => 'loru'.indexOf(a) - 'loru'.indexOf(c))[nr - 1], [u, v] = { l: [-1, 0], r: [1, 0], o: [0, -1], u: [0, 1] }[r]; return [x + u * SCHLITZ, OBEN + .003, z + v * SCHLITZ]; }

// Baut alle Zellen eines Plans: W = werkbank, gibt [{ q, zeige(e) }] für bewegliche Teile zurück; e = Element aus schaltung.js
export function baueFeld(W, zellen, b, h, raum) {
  const ort = ORT(b, h), los = [], bild = planbild(zellen, b, h), sichtbar = zellen.filter(q => q.teil?.bild !== 'leer'), S = scheibe(); platte ||= new THREE.ExtrudeGeometry(S, { depth: KAPPE, bevelEnabled: false, curveSegments: 4 }).rotateX(-PI / 2);
  W.gruppe(s => {
    for (const q of sichtbar) {
      const [x, z] = ort(q.s, q.z), t = q.teil, art = t && (t.bild || t.art), senk = q.w % 2, d = senk ? { rx: PI / 2 } : { rz: PI / 2 }; s.dazu('modulblau', platte, x, OBEN - KAPPE - .0001, z); s.zyl('steckglas', .0236, OBEN - KAPPE - .001, x, (OBEN - KAPPE) / 2, z, { n: 8, r2: .0247, ry: PI / 8 }); for (const w of reihe(4)) s.kasten('metall', .0016, .012, .006, x + cos(w * PI / 2) * .0205, .013, z + sin(w * PI / 2) * .0205, 0, w * PI / 2);
      if (q.buchse) for (const n of q.buchse === '#' ? [1, 2] : [1]) { const [u, , v] = buchsenort(q, b, h, n); oben(s, 'weiss', u, OBEN, v); } if (!t) continue;
      if (art === 'R') s.zyl('karton', .003, .011, x, .014, z, { ...d, n: 14 }); if (art === 'C') s.zyl(t.C > 1e-6 ? 'anthrazit' : 'gelb', t.C > 1e-6 ? .0065 : .003, .017, x, .0125, z, { ...d, n: 20 });
      if (['schalter', 'um', 'taster'].includes(art)) s.kasten('schwarz', .012, .012, .008, x, .0165, z).zyl('chrom', .0046, .002, x, OBEN + .001, z, { n: 6 }).zyl('chrom', .003, .0045, x, OBEN + .0024, z, { n: 18 });
      if (art === 'lampe' || art === 'glimm') s.zyl('schwarz', .0098, .009, x, OBEN + .0045, z, { n: 30, r2: .0088 }).zyl('messinghell', .0052, .006, x, OBEN + .0118, z, { n: 24 }).zyl('schwarz', .0049, .0012, x, OBEN + .0092, z, { n: 24 });
      if (['diode', 'npn', 'bruecke'].includes(art)) { if (art === 'diode') s.zyl('schwarz', .0024, .008, x, .015, z, { ...d, n: 14 }).zyl('papier', .00245, .0014, x + (senk ? 0 : [.0025, 0, -.0025][q.w] || 0), .015, z + (senk ? (q.w === 1 ? .0025 : -.0025) : 0), { ...d, n: 14 }); else s.kasten('schwarz', .008, .008, art === 'npn' ? .006 : .008, x, .015, z); }
      if (art === 'led') s.zyl('ledrot', .0026, .003, x, OBEN + .0014, z, { n: 18 }).dazu('ledrot', new THREE.SphereGeometry(.0026, 16, 8, 0, 7, 0, PI / 2), x, OBEN + .0029, z); if (art === 'foto') s.zyl('chrom', .0029, .003, x, OBEN + .0014, z, { n: 20 }).zyl('schwarz', .0022, .0032, x, OBEN + .0014, z, { n: 18 }); if (art === 'ldr') s.zyl('chrom', .0056, .003, x, OBEN + .0015, z, { n: 28 }).zyl('rotbraun', .0046, .0032, x, OBEN + .0015, z, { n: 24 }); if (art === 'heiss') s.zyl('schwarz', .0008, .008, x - .002, OBEN + .003, z, { n: 6 }).zyl('schwarz', .0008, .008, x + .002, OBEN + .003, z, { n: 6 }).zyl(t.kalt ? 'gelb' : 'rotbraun', .0045, .0024, x, OBEN + .0095, z, { rx: PI / 2, n: 24 });
      if (art === 'solar') s.kasten('schwarz', .046, .004, .046, x, OBEN + .002, z).kasten('siliziumblau', .04, .0006, .04, x, OBEN + .0042, z); if (art === 'solar') for (const u of reihe(7)) s.kasten('metall', .0005, .0002, .039, x + (u - 3) * .0062, OBEN + .0046, z);
      if (art === 'batterie') { const v = [1, 0, -1, 0][q.w], v2 = [0, 1, 0, -1][q.w], l = .046; s.kasten('schwarz', senk ? .02 : l + .004, .006, senk ? l + .004 : .02, x, OBEN + .003, z).zyl('zellgelb', .0072, l * .7, x - v * .004, OBEN + .0105, z - v2 * .004, { ...d, n: 24 }).zyl('schwarz', .00725, l * .22, x + v * .0165, OBEN + .0105, z + v2 * .0165, { ...d, n: 24 }).zyl('metall', .0026, .0018, x - v * .0211, OBEN + .0105, z - v2 * .0211, { ...d, n: 16 }); } // Pluspol am Anschluss a
      if (art === 'relais') s.kasten('steckglas', .034, .02, .026, x, OBEN + .01, z).zyl('wickelkupfer', .007, .018, x, OBEN + .009, z, { ...quer, n: 22 }).kasten('kernblech', .026, .003, .012, x, OBEN + .018, z); if (art === 'kontakt') s.kasten('steckglas', .03, .016, .022, x, OBEN + .008, z).kasten('messinghell', .02, .0008, .004, x, OBEN + .006, z, 0, .3);
      if (art === 'klemme') { const v = [1, 0, -1, 0][q.w], v2 = [0, 1, 0, -1][q.w]; s.kasten('messinghell', .011, .012, .011, x + v * .006, OBEN + .006, z + v2 * .006).zyl('chrom', .004, .008, x + v * .006, OBEN + .016, z + v2 * .006, { n: 18 }); }
      if (art === 'motor') s.zyl('alu', .012, .026, x, OBEN + .013, z, { ...quer, n: 30 }).zyl('schwarz', .0121, .004, x - .011, OBEN + .013, z, { ...quer, n: 30 }).kasten('schwarz', .026, .004, .02, x, OBEN + .002, z); if (art === 'bimetall') s.kasten('messinghell', .008, .01, .006, x - .018, OBEN + .005, z).kasten('messinghell', .006, .009, .006, x + .018, OBEN + .0045, z);
    }
  });
  const m = texturMat(bild, raum, { roughness: .5 }), haut = []; for (const q of sichtbar) { const [x, z] = ort(q.s, q.z), g = liegend(S, (u, v) => [(q.s + .5 + u / P) / b, 1 - (q.z + .5 + v / P) / h]); g.translate(x, OBEN, z); haut.push(g); } const alle = new THREE.BufferGeometry(), n = haut.reduce((a, g) => a + g.attributes.position.count, 0), pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uvs = new Float32Array(n * 2), ix = []; let o = 0; for (const g of haut) { pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); uvs.set(g.attributes.uv.array, o * 2); for (const i of g.index.array) ix.push(i + o); o += g.attributes.position.count; g.dispose(); }
  alle.setAttribute('position', new THREE.BufferAttribute(pos, 3)); alle.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); alle.setAttribute('uv', new THREE.BufferAttribute(uvs, 2)); alle.setIndex(ix); const deck = new THREE.Mesh(alle, m); deck.raycast = () => {}; deck.userData.bild = bild; W.g.add(deck);
  for (const q of sichtbar) {
    const t = q.teil, art = t && (t.bild || t.art); if (!t) continue; const [x, z] = ort(q.s, q.z);
    if (art === 'schalter' || art === 'um') { const g = W.gruppe(s => s.zyl('chrom', .0011, .0115, 0, .0055, 0, { r2: .0018, n: 14 }).dazu('chrom', new THREE.SphereGeometry(.0019, 14, 10), 0, .0112, 0), x, OBEN + .0045, z), k = art === 'um' ? q.w : q.w; let jetzt = null; los.push({ q, zeige(e, dt) { const soll = art === 'um' ? (e.seite === 'a' ? 1 : -1) : e.zu ? -1 : 1; if (jetzt === soll) return false; jetzt = jetzt === null || !dt ? soll : klemm(soll, jetzt - dt * 16, jetzt + dt * 16); const a = jetzt * .42; g.rotation.set(0, -k * PI / 2, 0); g.rotateZ(a); return true; } }); } // Hebel kippt zum gewählten Anschluss; beim Ausschalter nach links = offen
    if (art === 'lampe' || art === 'glimm') { W.gruppe(s => s.dazu('birne', new THREE.SphereGeometry(.0062, 24, 16).scale(1, 1.12, 1), 0, 0, 0).zyl('metall', .0003, .006, -.0016, -.002, 0, { n: 6 }).zyl('metall', .0003, .006, .0016, -.002, 0, { n: 6 }), x, OBEN + .0205, z); const f = W.eben(new THREE.CylinderGeometry(.00045, .00045, .0034, 8).rotateZ(PI / 2), new THREE.MeshBasicMaterial({ color: '#5a4a40', toneMapped: false }), x, OBEN + .0214, z), hof = W.punkt(.1, art === 'glimm' ? '#ff7a30' : '#ffd08a', x, OBEN + .0214, z), kern = W.punkt(.02, art === 'glimm' ? '#ff9a50' : '#fff0cc', x, OBEN + .0214, z), fleck = W.eben(new THREE.PlaneGeometry(.13, .13).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: hof.material.map, color: '#ffd9a0', blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false, opacity: 0, polygonOffset: true, polygonOffsetFactor: -4 }), x, OBEN + .0006, z), farbe = new THREE.Color(); let alt = -1;
      los.push({ q, zeige(e) { const H = klemm(e.hell || 0, 0, 1.6), p = Math.round(H * 200); if (p === alt) return false; alt = p; const k = min(1, H); hof.visible = kern.visible = fleck.visible = H > .002; hof.material.opacity = min(.8, .12 * sqrt(k) + k * .6); hof.scale.setScalar(.03 + .085 * sqrt(k)); kern.material.opacity = min(1, sqrt(k) * 1.2); kern.scale.setScalar(.008 + .022 * sqrt(k)); fleck.material.opacity = k * .32; f.material.color.copy(farbe.setRGB(min(1, .35 + 2 * sqrt(k)), min(1, .28 + 1.3 * k), min(1, .24 + .8 * k * k))); return true; } }); }
    if (art === 'led') { const hof = W.punkt(.05, '#ff2a18', x, OBEN + .0045, z), kern = W.punkt(.012, '#ff8a70', x, OBEN + .0045, z); let alt = -1; los.push({ q, zeige(e) { const k = klemm((e.schein ?? e.i) / .015, 0, 1.2), p = Math.round(k * 200); if (p === alt) return false; alt = p; hof.visible = kern.visible = k > .002; hof.material.opacity = min(1, sqrt(k) * .9); hof.scale.setScalar(.02 + .05 * sqrt(k)); kern.material.opacity = min(1, 1.3 * sqrt(k)); return true; } }); }
    if (art === 'poti') { const g = W.gruppe(s => s.zyl('schwarz', .0095, .009, 0, .0045, 0, { n: 36, r2: .0086 }).kasten('papier', .0014, .0006, .0072, 0, .0093, -.0046), x, OBEN, z); let alt = null; los.push({ q, zeige(e) { if (alt === e.stand) return false; alt = e.stand; g.rotation.y = -(alt - .5) * 4.7 - q.w * PI / 2 * 0; return true; } }); }
    if (art === 'motor') { const g = W.gruppe(s => s.zyl('weiss', .011, .003, 0, 0, 0, { ...quer, n: 30 }).kasten('gummirot', .0034, .009, .004, 0, .005, 0).zyl('chrom', .0012, .012, -.004, 0, 0, { ...quer, n: 10 }), x + .02, OBEN + .013, z); los.push({ q, zeige(e, dt) { if (!e.w) return false; g.rotation.x += e.w * dt; return true; } }); }
    if (art === 'heiss') { const hof = W.punkt(.045, '#ff7a2a', x, OBEN + .016, z); hof.visible = false; let alt = null; los.push({ q, zeige(e) { const k = !!e.flamme; if (k === alt) return false; alt = k; hof.visible = k; return true; } }); }
    if (art === 'kontakt' || art === 'relais') los.push({ q, zeige: () => false });
  }
  return { los, bild, ort };
}

// ---------------------------------------------------------------- Spulen auf dem U-Kern (400 Windungen gelb, 1600 rot)
export const SPULE = { b: .05, t: .046, h: .062, abstand: .064 };
const spulenbild = n => leinwand(256, 256, g => { g.fillStyle = n === 1600 ? '#c23a34' : '#e2c43a'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#f3f0e4'; g.fillRect(20, 150, 216, 84); schrift(g, n, 128, 194, 60, '#23262a', 800); });
neueMaterialien({ spule400: { map: () => spulenbild(400), roughness: .5 }, spule1600: { map: () => spulenbild(1600), roughness: .5 } });
export function trafo(s, x, z, n1, n2, kern = true) { // zwei Spulen nebeneinander; Buchsen oben. n2 = 0: nur eine
  const { b, t, h, abstand: A } = SPULE, i = .02, Y = .012; if (kern) { s.kasten('kernblech', A + i, i, i, x, Y + i / 2 - .01, z).kasten('kernblech', A + i, i, i, x, Y + h + i / 2 - .002, z); for (const v of seiten) s.kasten('kernblech', i, h, i, x + v * A / 2, Y + h / 2, z); s.kasten('alu', .008, h + .05, .026, x, Y + h / 2 + .006, z).zyl('schwarz', .008, .01, x, Y + h + .037, z, { n: 24 }); }
  [n1, n2].forEach((n, k) => { if (!n) return; const X = x + (k ? 1 : -1) * A / 2, u = kern ? Y + .01 : 0; s.zyl('wickelkupfer', .0225, h - .014, X, u + h / 2 - .002, z, { n: 40 }); for (const y of [.003, h - .009]) s.kasten('schwarz', b, .006, t, X, u + y, z); s.kasten(n === 1600 ? 'spulrot' : 'spulgelb', b - .004, .034, .012, X, u + h / 2 - .003, z + t / 2 + .003).dazu('spule' + n, new THREE.PlaneGeometry(b - .006, .032), X, u + h / 2 - .003, z + t / 2 + .0092); for (const v of seiten) s.zyl('metall', .0044, .003, X + v * .012, u + h / 2 + .006, z + t / 2 + .0098, { ...tief, n: 20 }).zyl('schwarz', .0028, .0034, X + v * .012, u + h / 2 + .006, z + t / 2 + .0099, { ...tief, n: 16 }); });
}
export const trafoBuchse = (x, z, k, v, kern = true) => [x + (k ? 1 : -1) * SPULE.abstand / 2 + v * .012, (kern ? .022 : 0) + SPULE.h / 2 + .006, z + SPULE.t / 2 + .011]; // k: 0 linke, 1 rechte Spule; v: −1 linke, 1 rechte Buchse

// ---------------------------------------------------------------- Leitungen
export const farbe = f => f === 'rot' ? 'leitrot' : f === 'schwarz' ? 'schwarz' : 'leitblau';
export function ziehe(s, m, A, B, i = 0) { // A, B: { von oben: [x, y, z] } oder { vorn: [x, y, z] }; Bogen über die Bausteine, i versetzt gleichlaufende Leitungen
  const a = A.oben || A.vorn, b = B.oben || B.vorn, d = Math.hypot(b[0] - a[0], b[2] - a[2]), ende = (E, e, z) => { if (E.vorn) { const [x, y, v] = e; s.zyl(m, .0044, .024, x, y, v + .012, { ...tief, n: 16 }).zyl(m, .003, .012, x, y, v + .03, { ...tief, n: 12 }); return [[x, y, v + .034], [x, y - .002, v + .05]]; } const w = E.w ?? atan2(z[0] - e[0], z[2] - e[2]); return winkelstecker(s, m, e, w); }, p = ende(A, a, b), q = ende(B, b, a), hoch = klemm(d * .28, .012, .075) + i * .006, M = t => { const h = 4 * t * (1 - t) * hoch; const [x1, y1, z1] = p[1], [x2, y2, z2] = q[1], seit = (i % 2 ? 1 : -1) * .012 * sin(t * PI) * (i ? 1 : 0), l = max(d, .001); return [x1 + (x2 - x1) * t + (b[2] - a[2]) / l * seit, y1 + (y2 - y1) * t + h, z1 + (z2 - z1) * t - (b[0] - a[0]) / l * seit]; };
  s.rohr(m, [...p, ...(d > .06 ? [.25, .5, .75] : [.5]).map(M), ...[...q].reverse()], .0019, 9, 7);
}
