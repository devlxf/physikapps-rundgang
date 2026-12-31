// Äquipotenziallinien auf nassem Papier: Schülerversuch nach dem eigenen Arbeitsblatt. Zwei Lagen nasses Haushaltspapier, darauf
// Millimeterpapier, Blechstreifen mit umgebogenen Enden, Labornetzgerät und Multimeter. Das Feld im Papier wird mit der
// Laplacegleichung berechnet (schrankauftraege2.js). Das Material liegt in Schrank A314-5 im Setzkasten (Fach 3).
import * as THREE from 'three';
import { werte } from './laborplatz.js';
import { knopf, tasten } from './messgeraete.js';
import { leinwand, neueMaterialien, texturMat } from './material.js';
import { MODELLE } from './modelle.js';
import { flaeche, schrift, bild, seiten, reihe, quer, tief } from './nachbau.js';
import { stelle } from './laborgeraete.js';
import { zahl as n, klemm } from './versuchsaufbau.js';
import { vc272, vcAnzeige, vcBuchse } from './vc272.js';
import { Sammlungsplatz, regler, wahl, um } from './sammlungsplatz.js';
import { ausruesten } from './schrankplatz.js';
import { POTENTIAL, PAPIER, STREIFEN, potentialfeld, hoehenlinie, feldlinie } from './schrankauftraege2.js';

const { PI, sin, cos, abs, round } = Math, PX = 4000;      // Bildpunkte je Meter Papier
// Millimeterpapier, rosa: Linien im Abstand von 1, 5 und 10 mm, weißer Rand
export const mmpapier = (g, b, h, px = PX) => {
  g.fillStyle = '#fdf6f3'; g.fillRect(0, 0, b, h); const mm = px / 1000, rand = 8 * mm; g.save(); g.beginPath(); g.rect(rand, rand, b - 2 * rand, h - 2 * rand); g.clip(); g.fillStyle = '#fbe7e2'; g.fillRect(0, 0, b, h);
  const linien = (von, bis, fn) => { for (let i = 0; i <= bis / mm; i++) { g.fillStyle = i % 10 ? i % 5 ? 'rgba(222,120,110,.28)' : 'rgba(214,96,88,.5)' : 'rgba(202,74,68,.8)'; fn(i * mm, i % 10 ? 1 : 1.6); } }; linien(0, b, (x, d) => g.fillRect(x + (b / 2) % (10 * mm), 0, d, h)); linien(0, h, (y, d) => g.fillRect(0, y + (h / 2) % (10 * mm), b, d)); g.restore();
};
neueMaterialien({
  plBlech: { color: '#c9cdd1', roughness: .32, metalness: .7 }, plTuch: { color: '#f1f3f1', roughness: .97 }, plNass: { color: '#dfe5e6', roughness: .55 }, plGriffrot: { color: '#c9281f', roughness: .45 },
  plBlock: flaeche(1188, 840, '#fdf6f3', (g, b, h) => mmpapier(g, b, h), { roughness: .8 }), plSpitze: { color: '#c0202c', roughness: .4 },
});
// Blechstreifen, hochkant, Enden im rechten Winkel umgebogen: l lang in z-Richtung, h hoch
export const blech = (s, x, z, l, h = .02, v = 1, y = 0) => { s.kasten('plBlech', .0009, h, l, x, y + h / 2, z); for (const a of seiten) s.kasten('plBlech', .011, h, .0009, x + v * .0055, y + h / 2, z + a * l / 2); };
export const blechring = (s, x, z, r, h = .02, y = 0) => { const f = new THREE.Shape(), l = new THREE.Path(); f.absarc(0, 0, r, 0, 2 * PI); l.absarc(0, 0, r - .0011, 0, 2 * PI, true); f.holes.push(l); s.dazu('plBlech', new THREE.ExtrudeGeometry(f, { depth: h, bevelEnabled: false, curveSegments: 40 }).rotateX(-PI / 2), x, y, z); s.kasten('plBlech', .001, h, .008, x + r, y + h / 2, z + .003); };
const krokodil = (s, m, x, y, z, w = 0) => stelle(s, x, z, w, s => { for (const v of seiten) s.kasten('chrom', .03, .0028, .0075, .012, y + v * .003, 0, 0, 0, -v * .13); s.zyl(m, .0055, .03, .042, y + .001, 0, { ...quer, n: 14 }); });
// ---------------------------------------------------------------- Lehrmittel im Setzkasten
MODELLE.blechstreifen = { baue: s => { for (const i of reihe(4)) stelle(s, .012 * (i - 1.5), .004 * (i % 2), .05 * i - .1, s => blech(s, 0, 0, .1, .02, i % 2 ? 1 : -1)); for (const [x, z] of [[.048, -.03], [.052, .012]]) blechring(s, x, z, .0135); blechring(s, -.055, -.02, .02); }, blick: 1.1, schatten: [.35] };
MODELLE.blechschere = { baue: s => {
  for (const v of seiten) stelle(s, 0, .012, v * .115, s => { const y = .008 + v * .0035; s.rohr('plGriffrot', [[v * .004, y, .008], [v * .02, y, .04], [v * .026, y, .085], [v * .017, y, .128]], .0068, 10); s.kasten('metall', .014, .0055, .03, v * .003, y, -.004); });
  for (const v of seiten) { const f = new THREE.Shape(); f.moveTo(-.011, 0); f.lineTo(.011, 0); f.quadraticCurveTo(.012, .04, v * .003, .078); f.lineTo(v * -.001, .078); f.quadraticCurveTo(-.012, .03, -.011, 0); s.dazu('metall', new THREE.ExtrudeGeometry(f, { depth: .0034, bevelEnabled: false }).rotateX(-PI / 2), 0, .008 + v * .0036 - .0017, 0, 0, -v * .055); }
  s.zyl('chrom', .0075, .015, 0, .0085, 0, { n: 6 });
}, blick: 1.1, schatten: [.35] };
MODELLE.mmpapier = { baue: s => { s.kasten('papier', .21, .009, .297, 0, .0045, 0); const g = new THREE.PlaneGeometry(.297, .21).rotateX(-PI / 2).rotateY(PI / 2); s.dazu('plBlock', g, 0, .0093, 0); s.kasten('blau', .212, .0098, .014, 0, .005, -.1425); }, blick: 1.3, schatten: [.4] };
MODELLE.papiertuch = { baue: s => { for (const i of reihe(9)) s.kasten('plTuch', .108 - (i % 3) * .002, .0034, .114 - (i % 2) * .003, .0008 * sin(i * 3), .002 + i * .0037, .0008 * cos(i * 5), 0, .008 * sin(i * 2)); for (const v of seiten) s.zyl('plTuch', .0017, .11, v * .053, .032, 0, { ...tief, n: 8 }); }, blick: 1.1, schatten: [.4] };
// ---------------------------------------------------------------- Aufbau
const MX = .03, MZ = .055, Y = .0046, marken = () => [];
const FARBE = ['#1746a8', '#0b7f86', '#2e7d32', '#8a6d00', '#c05a00', '#b3261e', '#7b1fa2'], farbe = v => FARBE[abs(round(v)) % FARBE.length];
let felder = []; const feld = art => felder[art] ||= potentialfeld(art);
const wert = z => z.an ? feld(z.art).bei(z.x, z.z) * z.U : 0, cm = v => n(v * 100, 1);
const aequi = {
  strom: true, blick: [.02, .1, 0, 1.14, .66, -.08, .62], details: [[MX, .02, MZ, .37, .25, 0, 1.36], [.41, .05, -.1, .24, .26, 0, 1.0]], blicke: ['Aufbau', 'Papier von oben', 'Multimeter'],
  wissen: 'Das Leitungswasser macht das Papier leitend. Der schwache Strom darin verteilt sich genauso wie die Feldlinien zwischen geladenen Körpern in der Ebene. Am Papierrand kann kein Strom hinaus, deshalb treffen die Linien dort senkrecht auf den Rand. Das Modell rechnet mit überall gleich nassem Papier.',
  start: { art: 0, U: 15, an: true, x: .01, z: .03, marken: marken(), linien: [], feld: false, neu: 1 },
  felder: (p, z) => {
    const leer = () => { z.marken = []; z.linien = []; z.neu++; };
    return [
      wahl(p, 'Blechstreifen', 'art', STREIFEN.map(q => q.n), leer), regler(p, 'Spannung am Netzgerät', 'U', 5, 15, 1, 'V', 0, leer),
      tasten(knopf('Punkt markieren', () => { if (!z.an) return p.melde('Schalte zuerst das Netzgerät ein.'); z.marken.push([z.x, z.z, wert(z)]); z.neu++; }, true), knopf('Linie durch diesen Punkt zeichnen', () => {
        const v = wert(z); if (!z.an) return p.melde('Schalte zuerst das Netzgerät ein.'); if (v < .15 || v > z.U - .15) return p.melde('Hier liegt die Spitze am Blech oder in einem Bereich ohne Spannungsunterschied. Suche eine andere Stelle.'); if (!z.linien.some(q => abs(q - v) < .04)) z.linien.push(v); z.neu++; }, true)),
      ...[['Messspitze nach links oder rechts', 'x', .12], ['Messspitze nach hinten oder vorn', 'z', .085]].map(([t, k, m]) => ({ ...regler(p, t, k, -m, m, .001, ''), text: v => cm(k === 'z' ? -v : v) + ' cm' })),
      tasten(um(p, 'an', 'Netzgerät ein', 'Netzgerät aus'), um(p, 'feld', 'Feldlinien einzeichnen', 'Feldlinien entfernen', () => { z.neu++; }), knopf('Neues Papier', () => { leer(); z.feld = false; })),
      werte(['Messspitze', () => cm(z.x) + ' cm | ' + cm(-z.z) + ' cm'], ['Potenzial', () => z.an ? n(wert(z), 2) + ' V' : 'aus'], ['Markierte Punkte', () => z.marken.length])
    ];
  },
  zeile: z => [STREIFEN[z.art].n, cm(z.x), cm(-z.z), n(wert(z), 2)],
  bau(A, p) {
    ausruesten(A); const nx = -.4, nz = -.12, mx = .41, mz = -.1, netz = A.labor(nx, nz); A.leiste([nx, nz - .13, .05]);
    A.gruppe(s => { s.kasten('plNass', .335, .0022, .238, MX, .0011, MZ, 0, .012).kasten('plNass', .33, .0022, .236, MX + .002, .0028, MZ, 0, -.01); for (const i of reihe(9)) s.kasten('plTuch', .0012, .0006, .232, MX - .15 + i * .0375, .0041, MZ, 0, -.01); vc272(s, mx, mz, 'V'); });
    const tex = leinwand(PAPIER.b * PX, PAPIER.t * PX, () => {}), G = tex.image.getContext('2d'), B = tex.image.width, H = tex.image.height; tex.anisotropy = 8;
    A.eben(new THREE.PlaneGeometry(PAPIER.b, PAPIER.t).rotateX(-PI / 2), texturMat(tex, A.W.raum, { roughness: .6 }), MX, Y, MZ).renderOrder = 0;
    // Vorrat an Blechen je Anordnung
    const rahmen = s => { for (const v of seiten) s.kasten('plBlech', .274, .02, .0009, 0, .01, v * .0935).kasten('plBlech', .0009, .02, .187, v * .137, .01, 0); };
    const BL = [s => { blech(s, -.05, 0, .1, .02, -1); blech(s, .05, 0, .1, .02, 1); }, s => { blechring(s, -.055, 0, .0135); blechring(s, .055, 0, .0135); }, s => { rahmen(s); for (const v of seiten) blechring(s, v * .045, 0, .0135); s.rohr('chrom', [[-.045, .02, -.0135], [-.02, .032, -.02], [.02, .032, -.02], [.045, .02, -.0135]], .0011, 7); }, s => { blech(s, -.045, 0, .11, .02, -1); blechring(s, .035, 0, .0135); }, s => { rahmen(s); blechring(s, 0, 0, .037); }].map(f => A.gruppe(f, MX, Y, MZ));
    // Klemmstellen: [Minus, Plus] als Punkt am Blech
    const KL = [[[-.05, -.05], [.05, -.05]], [[-.0685, 0], [.0685, 0]], [[-.137, -.05], [.0585, 0]], [[-.045, -.055], [.0485, 0]], [[-.137, -.05], [.037, 0]]], krok = ['blau', 'rot'].map(m => A.gruppe(s => krokodil(s, m, 0, 0, 0)));
    const plus = A.schnur('rot', .002), minus = A.schnur('blau', .002), com = A.schnur('blau', .002), mess = A.schnur('rot', .002);
    const sp = A.gruppe(s => { const M = s.basis; s.basis = M.clone().multiply(new THREE.Matrix4().makeRotationZ(-.5).multiply(new THREE.Matrix4().makeRotationX(.42))); s.zyl('chrom', .0011, .022, 0, .011, 0, { n: 10 }).zyl('plSpitze', .0042, .018, 0, .029, 0, { n: 16, r2: .0025 }).zyl('plSpitze', .0062, .004, 0, .04, 0, { n: 18 }).zyl('plSpitze', .005, .075, 0, .078, 0, { n: 16 }); s.basis = M; });
    const ring = A.gruppe(s => s.dazu('orange', new THREE.TorusGeometry(.0042, .0005, 6, 30).rotateX(PI / 2), 0, .0006, 0)), zeig = vcAnzeige({ ...A.W, eben: (...a) => A.eben(...a) }, mx, mz, { art: 'V' });
    A.schiebe([.07, .13, .07], [.022, .055, .012], 'Messspitze verschieben', () => [p.z.x, p.z.z], (dx, dz, [x, z]) => { p.z.x = klemm(x + dx, -.132, .132); p.z.z = klemm(z + dz, -.09, .09); }, null, sp);
    A.klick([.09, .05, .15], [mx, .03, mz], 'Punkt mit dieser Spannung markieren', () => { p.z.marken.push([p.z.x, p.z.z, wert(p.z)]); p.z.neu++; }, () => p.z.an);
    const X = x => (x + PAPIER.b / 2) * PX, Z = z => (z + PAPIER.t / 2) * PX, strecke = (L, f, d, muster = []) => { G.strokeStyle = f; G.lineWidth = d; G.setLineDash(muster); G.beginPath(); for (const [a, b, c, e] of L) { G.moveTo(X(a), Z(b)); G.lineTo(X(c), Z(e)); } G.stroke(); G.setLineDash([]); };
    const male = z => {
      mmpapier(G, B, H); const F = feld(z.art); G.lineCap = 'round';
      if (z.feld) { const kreise = { 1: [[.055, 0]], 2: [[-.045, 0], [.045, 0]], 3: [[.035, 0]], 4: [[0, 0]] }[z.art], start = kreise ? kreise.flatMap(([x, y]) => reihe(z.art === 4 ? 16 : 14).map(i => { const w = (i + .5) * 2 * PI / (z.art === 4 ? 16 : 14), r = z.art === 4 ? .041 : .0155; return [x + r * cos(w), y + r * sin(w)]; })) : [...reihe(9).map(i => [.0458, -.046 + i * .0115]), [.05, .053], [.05, -.053], [.0545, .03], [.0545, -.03]];
        for (const [x, y] of start) { const P = feldlinie(F, x, y); G.strokeStyle = '#8c3b1a'; G.lineWidth = 3.4; G.beginPath(); P.forEach(([a, b], i) => i ? G.lineTo(X(a), Z(b)) : G.moveTo(X(a), Z(b))); G.stroke(); const m = P.length >> 1; if (m > 6) { const [a, b] = P[m], [c, d] = P[m - 4], w = Math.atan2(b - d, a - c); G.save(); G.translate(X(a), Z(b)); G.rotate(w); G.fillStyle = '#8c3b1a'; G.beginPath(); G.moveTo(11, 0); G.lineTo(-9, 7); G.lineTo(-9, -7); G.fill(); G.restore(); } } }
      for (const v of z.linien) { const L = hoehenlinie(F, v / z.U); strecke(L, farbe(v), 5); const o = L.filter(q => abs(q[1]) > .055 && abs(q[1]) < .088 && abs(q[0]) < .125).sort((a, b) => abs(abs(a[1]) - .078) - abs(abs(b[1]) - .078))[0] || L[L.length >> 1]; if (o) { const t = n(v, abs(v - round(v)) < .06 ? 0 : 1) + ' V'; G.fillStyle = 'rgba(253,240,236,.92)'; G.fillRect(X(o[0]) - 34, Z(o[1]) - 18, 68, 36); schrift(G, t, X(o[0]), Z(o[1]), 28, farbe(v), 700); } }
      for (const [x, y, v] of z.marken) { G.strokeStyle = farbe(v); G.lineWidth = 5; for (const a of seiten) { G.beginPath(); G.moveTo(X(x) - 9, Z(y) - 9 * a); G.lineTo(X(x) + 9, Z(y) + 9 * a); G.stroke(); } schrift(G, n(v, 1), X(x) + 32, Z(y) - 16, 21, farbe(v), 700); }
      tex.needsUpdate = true;
    };
    let alt = -1, bildneu = '';
    A.zeige = z => {
      const key = z.neu + '|' + z.art + z.U; if (key !== bildneu) { bildneu = key; male(z); }
      if (alt !== z.art) { alt = z.art; BL.forEach((q, i) => { q.visible = i === alt; }); const [a, b] = KL[alt], M = [MX + a[0], Y + .016, MZ + a[1]], P = [MX + b[0], Y + .016, MZ + b[1]]; krok[0].position.set(...M); krok[0].rotation.y = PI * .82; krok[1].position.set(...P); krok[1].rotation.y = .5;
        const me = [M[0] - .058 * cos(.565), M[1], M[2] - .058 * sin(.565)], pe = [P[0] + .058 * cos(.5), P[1], P[2] - .058 * sin(.5)];
        minus(netz.ort('minus'), [nx + .02, .02, .1], [-.24, .008, .07], [me[0] - .04, .03, me[2] - .02], me); plus(netz.ort('plus'), [nx + .12, .05, .08], [-.12, .09, -.14], [.1, .1, -.17], [pe[0] + .03, .06, pe[2] - .03], pe); com(vcBuchse('COM', mx, mz), [mx - .0, .075, mz + .11], [.2, .06, -.13], [0, .05, -.15], [me[0] - .02, .05, me[2] - .05], me); }
      sp.position.set(MX + z.x, Y + .0004, MZ + z.z); ring.position.copy(sp.position); const e = [MX + z.x + .051, Y + .098, MZ + z.z + .042]; mess(vcBuchse('V', mx, mz), [mx + .07, .075, mz + .13], [mx - .02, .03, .16], [e[0] + .06, e[1] - .02, e[2] + .03], e);
      netz.zeige(z.an, z.U, .012); zeig(z.an ? wert(z) : 0);
    };
  }
};
export const POTENTIALVERSUCHE = { aequipotential: aequi };
export class Potentialplatz extends Sammlungsplatz {
  constructor(app) { super(app, 'potentialplatz', 'Äquipotenziallinien auf nassem Papier', POTENTIAL, [5.25, 3.15], .4, 'A314'); }
  get versuche() { return POTENTIALVERSUCHE; }
}
