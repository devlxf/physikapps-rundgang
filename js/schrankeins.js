// Schrank A314-1 (Foto 121608) ganz aus Körpern: Holzkiste mit Spielzeugpistole, Gummipfeilen und Springfröschen,
// graue Kiste mit Schnüren, Karton „Rakete“, PET-Flasche und die drei Bälle. Was wo steht, sagt fachinhalt.js.
// Die Modelle für neue Versuche stehen bei ihnen: kugelwurf.js, gummipfeil.js, springfrosch.js, galilei.js.
import * as THREE from 'three';
import { leinwand, neueMaterialien } from './material.js';
import { MODELLE } from './modelle.js';
import { Sammler } from './bau.js';
import { schrift, bild, drehteil, kugel, reihe, seiten, quer } from './nachbau.js';
import { einlage } from './elektrostatik.js';
import { rakete } from './wasserrakete.js';

const { PI, sin, cos } = Math;
const folge = s => () => (s = s * 16807 % 2147483647) / 2147483647;
neueMaterialien({
  kiefer: { map: () => leinwand(1024, 256, (g, b, h) => { const z = folge(7); g.fillStyle = '#cf8d46'; g.fillRect(0, 0, b, h); for (let i = 0; i < 90; i++) { const y = z() * h, a = 3 + z() * 10, p = z() * 7; g.strokeStyle = `rgba(${120 + z() * 40 | 0},${66 + z() * 24 | 0},22,${.12 + z() * .3})`; g.lineWidth = .8 + z() * 2.6; g.beginPath(); for (let x = 0; x <= b; x += 24) g[x ? 'lineTo' : 'moveTo'](x, y + a * sin(x / 210 + p) + a * .5 * sin(x / 77 + p * 2)); g.stroke(); } for (const [x, y] of [[260, 90], [780, 170]]) for (let r = 26; r > 2; r -= 4) { g.strokeStyle = 'rgba(96,50,16,.4)'; g.lineWidth = 1.6; g.beginPath(); g.ellipse(x, y, r * 1.8, r * .8, .1, 0, 7); g.stroke(); } }), roughness: .55 },
  ballkarton: { map: () => leinwand(560, 400, (g, b, h) => { g.fillStyle = '#f2f3f4'; g.fillRect(0, 0, b, h); g.fillStyle = '#b8272b'; g.fillRect(0, 0, b, 40); g.fillStyle = '#d5d8db'; g.fillRect(0, 40, b, 5); for (const [x, y, r] of [[150, 175, 74], [80, 290, 58], [235, 300, 62]]) { const f = g.createRadialGradient(x - r * .3, y - r * .35, r * .1, x, y, r); f.addColorStop(0, '#ffffff'); f.addColorStop(1, '#c9cccf'); g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.fillStyle = '#d9812f'; g.beginPath(); g.ellipse(300, 170, 62, 40, -.5, 0, 7); g.fill(); schrift(g, 'Tischtennis', 424, 220, 40, '#23272b', 800); schrift(g, 'Trainingsbälle', 424, 268, 32, '#23272b', 600); schrift(g, '40 mm', 424, 318, 28, '#6a7075', 600); }), roughness: .6 },
  zielrund: { map: () => leinwand(400, 400, (g, b) => { g.fillStyle = '#f7f5ee'; g.fillRect(0, 0, b, b); ['#2b2f35', '#f7f5ee', '#2f6fb3', '#f7f5ee', '#cf2f2a'].forEach((f, i) => { g.fillStyle = f; g.beginPath(); g.arc(b / 2, b / 2, 198 - i * 40, 0, 7); g.fill(); }); }), roughness: .7 },
  kistengrau: { color: '#8b9096', roughness: .5 }, schnurgelb: { color: '#c9d62b', roughness: .8 }, schnurrot: { color: '#9c2a35', roughness: .8 }, schnurschwarz: { color: '#25272b', roughness: .85 }, schnurblau: { color: '#2f63b0', roughness: .8 },
  wellpappe: { color: '#b98f5f', roughness: .92 }, etikettbraun: { color: '#7b5237', roughness: .7 },
  raketenschrift: { map: () => leinwand(900, 330, (g, b, h) => { g.fillStyle = '#b98f5f'; g.fillRect(0, 0, b, h); const z = folge(3); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(90,60,30,${.03 + z() * .05})`; g.fillRect(z() * b, 0, 1 + z() * 3, h); } g.strokeStyle = '#33291f'; g.lineWidth = 7; g.lineCap = g.lineJoin = 'round'; g.font = '500 150px "Comic Sans MS", "Segoe Print", "Bradley Hand", "Comic Neue", cursive'; g.fillStyle = '#33291f'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.save(); g.translate(b / 2, h / 2); g.rotate(-.02); g.fillText('Rakete', 0, 0); g.restore(); }), roughness: .92 },
});
const an = (s, [x, y, z, w = 0, kx = 0, kz = 0], fn) => { const A = s.basis; s.basis = A.clone().multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(kx, w, kz, 'YXZ')).setPosition(x, y, z)); fn(s); s.basis = A; };
// ---------------------------------------------------------------- Holzkiste und ihr Inhalt
const HB = .5, HT = .4, HH = .1, D = .014;
MODELLE.ballkarton = { baue: s => { s.kasten('papier', .19, .135, .04, 0, .0675, 0); bild(s, 'ballkarton', .189, .134, 0, .0675, .0203); }, blick: 1.2, schatten: [.4] };
MODELLE.zielscheibe = { baue: s => { s.zyl('papier', .1, .003, 0, .1, 0, { rx: PI / 2, n: 48 }); s.dazu('zielrund', new THREE.CircleGeometry(.099, 48), 0, .1, .0017); s.kasten('leiste', .05, .004, .06, 0, .002, -.02); }, blick: 1.2, schatten: [.3] };
MODELLE.holzkiste = {
  baue(s, _, o) {
    s.kasten('kiefer', HB - .01, .006, HT - .01, 0, .004, 0); for (const v of seiten) s.kasten('kiefer', HB, HH, D, 0, HH / 2, v * (HT - D) / 2).kasten('kiefer', D, HH, HT - 2 * D, v * (HB - D) / 2, HH / 2, 0);
    (o.inhalt || []).forEach(t => { if (t.fort || t.draussen) return; const q = new Sammler(s.raum); MODELLE[t.modell].baue(q, 0, t.extra || {}); an(s, t.ort_, s => { for (const [n, l] of Object.entries(q.teile)) for (const g of l) s.dazu(n, g); }); });
  }, blick: 1.4, schatten: [.45],
};
export function fuelleHolzkiste(app, kiste) {
  for (const [n, modell, u, ort] of [
    ['Karton mit Tischtennisbällen', 'ballkarton', [], [-.13, .007, -.155, .05, -.12]], ['Zielscheibe', 'zielscheibe', ['gummipfeil'], [.115, .007, -.15, -.06, -.1]],
    ['Spielzeugpistole', 'dartpistole', ['gummipfeil'], [-.03, .121, -.075, PI + .12, PI / 2 + .22]], ['Gummipfeile', 'gummipfeile', ['gummipfeil'], [-.185, .007, -.02, .15]], ['Springfrösche', 'springfroesche', ['springfrosch'], [.165, .007, -.045, -.15]],
  ]) { const t = einlage(app, kiste, n, modell); t.u = u; t.ort_ = ort; } kiste.extra = { inhalt: kiste.inhalt }; return kiste;
}
// ---------------------------------------------------------------- übrige Teile
const ringe = (s, m, x, z, R, n, r, saat) => { const f = folge(saat); for (let i = 0; i < n; i++) s.dazu(m, new THREE.TorusGeometry(R * (.82 + f() * .3), r, 8, 40).rotateX(PI / 2 + (f() - .5) * .3), x + (f() - .5) * .02, .012 + i * r * 1.25, z + (f() - .5) * .02); };
MODELLE.schnurkiste = { baue(s) {
  const b = .4, t = .3, h = .1, w = .004; s.kasten('kistengrau', b, w, t, 0, w / 2, 0); for (const v of seiten) s.kasten('kistengrau', b, h, w, 0, h / 2, v * (t - w) / 2).kasten('kistengrau', w, h, t, v * (b - w) / 2, h / 2, 0).kasten('kistengrau', b + .02, .006, .012, 0, h, v * (t / 2 + .003)).kasten('kistengrau', .012, .006, t + .02, v * (b / 2 + .003), h, 0);
  ringe(s, 'schnurgelb', -.11, -.05, .062, 11, .0042, 5); ringe(s, 'schnurrot', .03, -.06, .06, 10, .0042, 9); ringe(s, 'schnurschwarz', .13, .0, .05, 12, .0034, 21); ringe(s, 'schnurblau', -.02, .07, .052, 9, .0036, 33); s.zyl('papier', .042, .012, .125, .076, -.075, { n: 36 }).zyl('schwarz', .018, .0125, .125, .076, -.075, { n: 24 });
}, blick: 1.4, schatten: [.45] };
MODELLE.petflasche = { baue: s => an(s, [0, .044, -.15, -PI / 2], s => { // liegt, Hals nach hinten
  drehteil(s, 'petflasche', [[.0002, 0], [.018, .006], [.036, .002], [.0425, .014], [.0425, .19], [.04, .21], [.026, .245], [.0135, .27], [.0125, .296]], 0, 0, 0, 0, 0, -PI / 2, 44); s.zyl('etikettbraun', .0431, .085, .14, 0, 0, { ...quer, n: 44, offen: true }).zyl('blau', .0148, .017, .294, 0, 0, { ...quer, n: 30 });
  for (let i = 0; i < 5; i++) { const a = i / 5 * 2 * PI; s.dazu('petflasche', new THREE.SphereGeometry(.011, 16, 12), .006, .026 * sin(a), .026 * cos(a)); }
}), blick: 1.3, schatten: [.4] };
MODELLE.raketenkarton = { baue(s) { // offener Karton, die Rakete liegt schräg darin und schaut oben heraus
  const b = .37, t = .25, h = .15, w = .005; s.kasten('wellpappe', b, w, t, 0, w / 2, 0).kasten('wellpappe', b, h, w, 0, h / 2, -(t - w) / 2).kasten('wellpappe', b, h, w, 0, h / 2, (t - w) / 2); bild(s, 'raketenschrift', b - .002, h - .004, 0, h / 2, t / 2 + .0006); for (const v of seiten) s.kasten('wellpappe', w, h, t - 2 * w, v * (b - w) / 2, h / 2, 0).kasten('wellpappe', .1, w * .7, t - .01, v * (b / 2 + .045), h - .022, 0, 0, 0, -v * .5); s.kasten('wellpappe', b, w * .7, .1, 0, h + .036, -t / 2 - .028, .95);
  an(s, [-.165, .1, -.02, .12, 0, .09], rakete); ringe(s, 'schnurschwarz', .1, .06, .04, 6, .003, 13);
}, blick: 1.4, schatten: [.45] };
// Das große Wurfgerät liegt im Schrank auf der Seite: aufrecht ist es für das Fach zu hoch
MODELLE.wurfgeraetflach = { baue: (s, ...r) => an(s, [0, .026, .14, 0, -PI / 2], s => MODELLE.wurfgeraet.baue(s, ...r)) };
