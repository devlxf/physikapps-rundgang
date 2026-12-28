// Tischtelefon am Fensterplatz in A315: OpenStage 15 HFA in „lava“, baugleich mit dem T-Octophon F615 IP.
// Links liegt der Hörer, rechts die gekippte Anzeige mit zwei Zeilen, darunter fünf feste Tasten, der
// Ziffernblock und acht Zieltasten mit Beschriftungsstreifen und Leuchte. Vorn ist +z, Maße in Metern.
import * as THREE from 'three';
import { leinwand, neueMaterialien } from './material.js';
import { bild, schrift } from './nachbau.js';
import { lage } from './mechanikteile.js';

const PI = Math.PI, B = .245, NEIG = .29, M = [0, .0618, .0082];     // Breite; Neigung und Mitte der Bedienfläche
const SPALTEN = [-.036, -.0145, .007], ZEILEN = [.001, .0165, .032, .0475];
// Seitenansicht (z, y) als Körper der Dicke d quer zum Gerät
const seite = (punkte, d, fase) => { const f = new THREE.Shape(punkte.map(([z, y]) => new THREE.Vector2(-z, y))), g = new THREE.ExtrudeGeometry(f, { depth: d - 2 * fase, bevelEnabled: true, bevelSize: fase, bevelThickness: fase, bevelSegments: 3 }); return g.translate(0, 0, -d / 2 + fase).rotateY(PI / 2); };
const horn = () => { // Hörer: oben ein flacher Bogen, unten Ohr- und Sprechmuschel, dazwischen hohl für die Hand
  const p = [], n = 26; for (let i = 0; i <= n; i++) { const u = -1 + 2 * i / n; p.push([u * .098, .036 - .013 * u * u - (Math.abs(u) > .9 ? (Math.abs(u) - .9) * .09 : 0)]); }
  for (let i = 0; i <= n; i++) { const u = 1 - 2 * i / n, a = Math.abs(u), k = a > .56 ? 0 : (Math.cos(a / .56 * PI) + 1) / 2; p.push([u * .098, a > .93 ? .008 : .002 + .013 * k]); }
  return seite(p, .047, .005);
};
export function telefon(s) {
  s.dazu('telkorpus', seite([[.1, .003], [.104, .018], [.097, .0305], [-.08, .0835], [-.096, .079], [-.1, .068], [-.074, .003]], B, .004));
  s.kasten('telrand', B - .012, .0016, .004, 0, .0325, .0985, NEIG);                    // helle Kante vorn
  lage(s, M, [NEIG, 0, 0], s => {
    s.kasten('telmulde', .062, .0016, .186, -.0865, .0004, 0);                            // Auflage des Hörers
    // Anzeige: gekippter Rahmen, die Scheibe liegt etwas tiefer
    lage(s, [.034, .0085, -.066], [.3, 0, 0], s => { s.kasten('telhoerer', .15, .015, .044, 0, -.003, 0).kasten('schwarz', .128, .001, .031, 0, .0048, 0); bild(s, 'telanzeige', .116, .0225, 0, .0056, 0, -PI / 2); });
    s.kasten('telmulde', .15, .0012, .011, .034, .0004, -.026);                           // Zeile der festen Tasten
    for (const x of [-.0355, -.0145, .0065, .052, .074]) s.kasten('telsilber', .0165, .0026, .0056, x, .0016, -.026);
    for (const z of ZEILEN) for (const x of SPALTEN) s.kasten('telsilber', .0165, .0032, .0098, x, .0018, z + .008);
    bild(s, 'telziffern', .0645, .0625, SPALTEN[1], .0036, ZEILEN[0] + .0313, -PI / 2); bild(s, 'telfest', .13, .0065, .0192, .0031, -.026, -PI / 2);
    // Beschriftungsstreifen und acht Zieltasten
    s.kasten('telmulde', .058, .0012, .07, .0715, .0004, .0315); bild(s, 'telstreifen', .036, .0655, .0625, .0012, .0315, -PI / 2);
    for (let i = 0; i < 8; i++) { const z = .0315 + (i - 3.5) * .0082; s.kasten('telsilber', .0118, .0026, .0046, .0895, .0014, z).zyl(i === 1 ? 'ledrot' : 'ledaus', .0009, .0008, .0985, .0012, z, { n: 10 }); }
    s.zyl('schwarz', .0009, .0006, .108, .0004, .088, { n: 10 });                         // Mikrofon
    // Hörer, dazu die Rasten im Bett
    s.kasten('telhoerer', .03, .008, .02, -.0865, .003, -.066).kasten('telhoerer', .03, .006, .02, -.0865, .002, .066); s.dazu('telhoerer', horn(), -.0865, .0052, 0);
  });
  // Wendelschnur: vorn aus dem Hörer, in einer Schlaufe über den Tisch und hinten links ins Gerät
  const weg = new THREE.CatmullRomCurve3([[-.0865, .046, .104], [-.0868, .035, .12], [-.092, .012, .135], [-.115, .0068, .148], [-.158, .0068, .13], [-.17, .0068, .07], [-.155, .0068, .01], [-.135, .008, -.03]].map(p => new THREE.Vector3(...p))), p = [], T = 40, N = 9, oben = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i <= T * N; i++) { const u = i / (T * N), t = weg.getTangentAt(u), q = new THREE.Vector3().crossVectors(t, Math.abs(t.y) > .85 ? new THREE.Vector3(1, 0, 0) : oben).normalize(), h = new THREE.Vector3().crossVectors(q, t), w = u * T * 2 * PI, r = .0046 * Math.min(1, 12 * u, 12 * (1 - u)); p.push(weg.getPointAt(u).addScaledVector(q, r * Math.cos(w)).addScaledVector(h, r * Math.sin(w)).toArray()); }
  s.rohr('telhoerer', p, .0011, 5, 1);
  s.rohr('schwarz', [[.02, .03, -.09], [.03, .008, -.13], [.09, .004, -.19], [.13, .004, -.25]], .0026, 7);   // Netzwerkkabel zur Wand
}

const klar = (b, h, z) => ({ map: () => leinwand(b, h, (g, B, H) => { g.clearRect(0, 0, B, H); z(g, B, H); }), transparent: true, depthWrite: false, roughness: .4 });
neueMaterialien({
  telkorpus: { color: '#34353a', roughness: .52 }, telhoerer: { color: '#2a2b30', roughness: .42 }, telmulde: { color: '#1f2024', roughness: .7 }, telrand: { color: '#8c9095', roughness: .35, metalness: .4 }, telsilber: { color: '#ccd0d4', roughness: .38, metalness: .25 },
  telanzeige: { map: () => leinwand(720, 140, (g, b, h) => { // zwei Zeilen zu 24 Zeichen, wie im Ruhezustand: Zeit und Datum
    g.fillStyle = '#a9b3a0'; g.fillRect(0, 0, b, h); const d = new Date(), z = n => String(n).padStart(2, '0'), zeile = [`${z(d.getHours())}:${z(d.getMinutes())}  ${['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'][d.getDay()]} ${z(d.getDate())}.${z(d.getMonth() + 1)}.${z(d.getFullYear() % 100)}`, 'Bitte wählen'];
    g.fillStyle = 'rgba(40,50,40,.07)'; for (let i = 0; i < 24; i++) for (const y of [14, 76]) g.fillRect(14 + i * 29, y, 25, 50); g.font = '600 44px "DejaVu Sans Mono", "Courier New", monospace'; g.fillStyle = '#1c231d'; g.textAlign = 'center'; g.textBaseline = 'middle'; zeile.forEach((t, k) => [...t].forEach((c, i) => g.fillText(c, 26 + i * 29, 41 + k * 62)));
  }), roughness: .28 },
  telziffern: klar(645, 625, g => { ['1', '2', '3', '4', '5', '6', '7', '8', '9', '✱', '0', '#'].forEach((t, i) => { const x = 107 + (i % 3 - .0) * 215, y = 80 + Math.floor(i / 3) * 155; schrift(g, t, x - 28, y, 58, '#1d2024', 700); schrift(g, ['', 'abc', 'def', 'ghi', 'jkl', 'mno', 'pqrs', 'tuv', 'wxyz', '', '', ''][i], x + 34, y + 6, 27, '#1d2024', 500); }); }),
  telfest: klar(1300, 65, g => { for (const [x, t] of [[103, '◄'], [313, 'OK'], [523, '►'], [978, '−'], [1198, '+']]) schrift(g, t, x, 34, 40, '#1d2024', 700); }),
  telstreifen: { map: () => leinwand(360, 655, (g, b, h) => { g.fillStyle = '#f4f3ee'; g.fillRect(0, 0, b, h); g.strokeStyle = '#b9bcbf'; g.lineWidth = 3; for (let i = 1; i < 8; i++) { g.beginPath(); g.moveTo(0, i * h / 8); g.lineTo(b, i * h / 8); g.stroke(); } }), roughness: .75 },
});
