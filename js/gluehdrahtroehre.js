// Glühdrahtröhre nach Kröncke, Leybold 413 51, mit Galton-Pfeife 412 70 aus Schrank A316-3. Aufbau nach der Gerätekarte:
// Experimentiertransformator 1000/250 Windungen, Schiebewiderstand 110 Ω, die Pfeife steht dicht vor der Öffnung.
// Eine stehende Schallwelle kühlt den glühenden Draht in den Schwingungsbäuchen. Rechnung: schrankauftraege3.js.
import * as THREE from 'three';
import { werte, anzeige } from './laborplatz.js';
import { knopf, tasten } from './messgeraete.js';
import { neueMaterialien } from './material.js';
import { MODELLE } from './modelle.js';
import { flaeche, schrift, strich, ring, seiten, reihe, tief, quer } from './nachbau.js';
import { zahl as n, klemm, leuchten } from './versuchsaufbau.js';
import { regler, um, Sammlungsplatz } from './sammlungsplatz.js';
import { ausruesten } from './schrankplatz.js';
import { lage } from './mechanikteile.js';
import { stativ } from './tongeraete.js';
import { spuleSteck, ukern, joch } from './magnetteile.js';
import { multimeter, widerstand } from './echtgeraete.js';
import { verdunkle } from './licht.js';
import { GERAEUSCH as Ton, dauerton } from './ton.js';
import { HOERGRENZE, GLUEH, gluehstrom, drahttemperatur, rohrschall, galton, rohrresonanz, gluehstelle } from './schrankauftraege3.js';

const { PI, sin, cos, abs, min, max, round } = Math, BR = .3076, BW = .975 / 2, RA = .005;               // Bogen: Halbmesser und halber Winkel
neueMaterialien({
  gdGlas: { color: '#e6f0f0', roughness: .05, transparent: true, opacity: .3, depthWrite: false, side: THREE.DoubleSide }, gdKappe: { color: '#c9b27a', roughness: .28, metalness: .8 }, gdChrom: { color: '#d3d6d8', roughness: .2, metalness: .85 }, gdDraht: { color: '#6d6a66', roughness: .5, metalness: .6 }, gdKarton: { color: '#17181a', roughness: .95 }, gdSchlauch: { color: '#a8452f', roughness: .75 },
  gdRing: flaeche(512, 40, '#d3d6d8', g => { for (let i = 0; i < 50; i++) strich(g, 6 + i * 10.24, 40, 6 + i * 10.24, i % 5 ? 24 : 10, '#23262a', 2); }), gdPumpe: { color: '#3b5670', roughness: .5 }
});
// Punkt auf dem Bogen: u von 0 (geschlossenes Ende, links) bis 1 (Öffnung, rechts), d: Abstand nach außen (unten). Tiefster Punkt im Ursprung
const ort = (u, d = 0) => { const a = (2 * u - 1) * BW; return [(BR + d) * sin(a), BR - (BR + d) * cos(a)]; }, steigung = u => (2 * u - 1) * BW;
class Bogen extends THREE.Curve { constructor(d = 0, a = 0, b = 1) { super(); this.d = d; this.a = a; this.b = b; } getPoint(t, v = new THREE.Vector3()) { const [x, y] = ort(this.a + (this.b - this.a) * t, this.d); return v.set(x, y, 0); } }
export function gluehroehre(s, draht = true) {
  for (const r of [RA, GLUEH.r]) s.dazu('gdGlas', new THREE.TubeGeometry(new Bogen(), 60, r, 26, false), 0, 0, 0); if (draht) s.dazu('gdDraht', new THREE.TubeGeometry(new Bogen(), 60, .0002, 6, false), 0, 0, 0);
  for (const v of seiten) { const u = v > 0 ? 1 : 0, [x, y] = ort(u); lage(s, [x, y, 0], [0, 0, steigung(u)], s => {
    s.zyl('gdKappe', .0068, .02, -v * .004, 0, 0, { ...quer, n: 34 }).zyl('gdKappe', .0076, .004, -v * .013, 0, 0, { ...quer, n: 34 }); if (v > 0) s.zyl('schwarz', .0042, .0006, .0062, 0, 0, { ...quer, n: 26 }); else s.zyl('gdChrom', .0026, .012, .004, 0, 0, { ...quer, n: 16 }).zyl('gdChrom', .0052, .004, .014, 0, 0, { ...quer, n: 24 });
    s.zyl('gdChrom', .0016, .02, -v * .004, .014, 0, { n: 14 }).zyl('gdChrom', .0045, .0055, -v * .004, .0185, 0, { n: 20 }).zyl('gdChrom', .0036, .003, -v * .004, .0092, 0, { n: 20 });
  }); }
}
// Liegend im Schrank: der Bogen liegt flach auf dem Boden
MODELLE.gluehroehre = { baue: s => { lage(s, [0, .0076, -.018], [PI / 2, 0, 0], s => gluehroehre(s)); }, laengs: true, schatten: [.3], blick: .7 };
// Galton-Pfeife: oben die Düse mit Ringspalt, unten der Pfeifenraum mit Messtrommel. Der Spalt liegt bei y = 0
function pfeife(s, trommel = true) {
  s.zyl('gdChrom', .0075, .03, 0, -.018, 0, { n: 36 }).zyl('gdChrom', .0075, .003, 0, -.0025, 0, { r2: .0048, n: 36 }).zyl('schwarz', .0042, .0006, 0, -.0008, 0, { n: 26 }).zyl('gdChrom', .006, .016, 0, .011, 0, { r2: .0085, n: 36 }).zyl('gdChrom', .0085, .012, 0, .025, 0, { n: 36 }).zyl('gdChrom', .0055, .018, 0, .04, 0, { n: 26 }).zyl('gdKappe', .0035, .012, .0, .025, -.012, { ...tief, n: 20 });
  for (const v of seiten) s.kasten('gdChrom', .0022, .02, .004, 0, .002, v * .0072); s.zyl('gdChrom', .005, .034, 0, -.045, 0, { n: 26 }); if (trommel) messtrommel(s, 0, -.05, 0);
}
const messtrommel = (s, x, y, z) => s.zyl('gdRing', .0088, .012, x, y, z, { n: 44, offen: true }).zyl('gdChrom', .0086, .0116, x, y, z, { n: 40 }).zyl('gdChrom', .0072, .014, x, y - .012, z, { n: 30 });
MODELLE.galtonpfeife = { baue: s => lage(s, [0, .0092, 0], [PI / 2, 0, PI / 2 - .2], s => pfeife(s)), schatten: [.3], blick: .5 };
// ================================================================ Versuch
const CX = -.09, CY = .135, CZ = .1, TX = -.42, TZ = -.12, N = 300, licht = p => knopf(() => p.hell ? 'Raum erhellen' : 'Raum verdunkeln', () => p.hell ? p.erhelle() : p.verdunkle());
const strom = z => z.durch || !z.an ? 0 : gluehstrom(z.R), fp = z => galton(z.l), farbe = new THREE.Color(), STUFEN = [[500, 0, 0, 0], [600, .09, .004, 0], [700, .42, .03, .002], [790, .95, .14, .015], [880, 1, .34, .06], [1000, 1, .58, .22], [1250, 1, .85, .6]];
const glut = (T, f = farbe) => { let i = 0; while (i < STUFEN.length - 2 && T > STUFEN[i + 1][0]) i++; const a = STUFEN[i], b = STUFEN[i + 1], t = klemm((T - a[0]) / (b[0] - a[0]), 0, 1); return f.setRGB(a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, a[3] + (b[3] - a[3]) * t); };
const versuch = {
  strom: true, blick: [-.03, .13, .02, 1.3, .6, -.05, .42], details: [[CX, CY + .02, CZ, .36, .24, 0, .12], [CX + .16, CY + .03, CZ, .2, .16, .4, .2]], blicke: ['Aufbau', 'Draht', 'Pfeife'],
  wissen: 'Die Röhre ist eine besondere Form des Kundtschen Rohrs und stammt von Kröncke. Statt Korkmehl zeigt ein glühender Draht die Welle. Sie reicht bis etwa 25 kHz. Erwachsene hören meist nur bis 15 kHz, Kinder bis etwa 20 kHz. Hunde hören die Galton-Pfeife noch gut. Der Transformator liegt am Stromnetz, deshalb baut nur die Lehrkraft ihn auf. Wird der Widerstand zu klein, brennt der Draht durch.',
  start: { an: false, R: 110, pf: false, l: 6, m1: 5, m2: 15, ton: true, durch: false, T0: 20, s: 0, T: null },
  felder: (p, z) => [
    tasten(licht(p), { ...um(p, 'an', 'Heizung einschalten', 'Heizung ausschalten', null, true) }), regler(p, 'Schiebewiderstand', 'R', 0, 110, 1, 'Ω'),
    tasten(um(p, 'pf', 'Pfeife einschalten', 'Pfeife ausschalten', null, true), um(p, 'ton', 'Ton ein', 'Ton aus'), { ...knopf('Neuen Draht einziehen', () => { z.durch = false; z.R = 110; z.an = false; p.app.unruhe(1500); }), gesperrt: () => !z.durch }), regler(p, 'Länge der Pfeife l', 'l', 1, 15, .05, 'mm', 2), regler(p, 'Marke 1', 'm1', 0, 30, .1, 'cm', 1), regler(p, 'Marke 2', 'm2', 0, 30, .1, 'cm', 1),
    werte(['Strom', () => n(strom(z), 2) + ' A'], ['Spannung am Draht', () => n(strom(z) * GLUEH.R, 1) + ' V'], ['Abstand der Marken', () => n(abs(z.m2 - z.m1), 1) + ' cm']),
    anzeige('Der Draht, gerade gezeichnet', 96, g => {
      g.fillStyle = '#0c0d10'; g.fillRect(0, 0, 340, 96); const X = c => 20 + c * 10; if (z.T) for (let i = 0; i < N; i++) { const c = glut(z.T[i]), t = x => round(255 * min(1, x) ** .6); g.fillStyle = `rgb(${t(c.r)},${t(c.g)},${t(c.b)})`; g.fillRect(20 + i, 30, 1.2, 9); }
      g.fillStyle = '#ccdae7'; g.font = '11px sans-serif'; g.textAlign = 'center'; for (let c = 0; c <= 30; c++) { g.fillRect(X(c), 50, 1, c % 5 ? 5 : 10); if (c % 5 === 0) g.fillText(c + (c === 30 ? ' cm' : ''), X(c), 74); } for (const [m, f] of [[z.m1, '#5fc3ff'], [z.m2, '#ffd069']]) { g.fillStyle = f; g.fillRect(X(m) - .7, 18, 1.4, 34); g.beginPath(); g.moveTo(X(m) - 5, 10); g.lineTo(X(m) + 5, 10); g.lineTo(X(m), 19); g.fill(); }
    })
  ],
  zeile: z => [n(z.l, 2), '', n(abs(z.m2 - z.m1), 1), z.pf ? n(fp(z) / 1000, 1) : ''],
  takt(z, dt, p) {
    z.T ||= new Float32Array(N).fill(20); const I = strom(z), T0 = drahttemperatur(I), k = min(1, dt * 3.2); if (I > GLUEH.durch && z.T0 > 1190) { z.durch = true; Ton.knall?.(.12); p.melde?.('Der Draht ist durchgebrannt. Beim nächsten Mal den Widerstand langsamer verkleinern.'); }
    z.T0 += ((I ? T0 : 20) - z.T0) * k; const c = rohrschall(I), f = fp(z), ziel = z.pf ? rohrresonanz(f, c) : 0; z.s += (ziel - z.s) * min(1, dt * 7); let lebt = abs(z.T0 - (I ? T0 : 20)) > .5 || abs(z.s - ziel) > .003;
    for (let i = 0; i < N; i++) { const d = gluehstelle(z.T0, (i + .5) / N * GLUEH.L, f, c, z.s) - z.T[i]; z.T[i] += d * min(1, dt * 5); if (abs(d) > 1) lebt = true; } if (lebt) p.app.unruhe(200); dauerton(z.pf && z.ton && f < 21000 ? .012 : 0, f, 'platz');
  },
  bau(A, p) {
    ausruesten(A); const M = multimeter(A, 'A', .4, .17, -.3, true), B = (i, b) => [TX + i * .05 + b * .02, .072, TZ + .073], T = [ort(0), ort(1)].map(([x, y], i) => { const w = steigung(i), v = i ? -1 : 1; return [CX + x + v * .004 * cos(w) - .021 * sin(w), CY + y + v * .004 * sin(w) + .021 * cos(w), CZ]; });
    A.leiste([TX, TZ - .04, .06], [.44, -.12, .03]);
    A.gruppe(s => { ukern(s); joch(s, 0, .13, 0); s.kasten('spGrauguss', .16, .008, .08, 0, .004, 0); spuleSteck(s, 'mfWdg1000', -.05, .038, 0); spuleSteck(s, 'mfWdg250', .05, .038, 0); }, TX, 0, TZ);
    // Schiebewiderstand, quer zum Tisch
    const RW = widerstand(A, 3, -.47, .16, 0, () => p.z.R / 110, q => { p.z.R = round(q * 110); });
    // Röhre am Stativ, dahinter schwarzer Karton, darunter der gebogene Maßstab
    const [x0, y0] = ort(0), [x1, y1] = ort(1), hx = CX + x0 - .035, wo = [CX + x1 + .024 * cos(BW), CY + y1 + .024 * sin(BW), CZ];
    A.gruppe(s => { lage(s, [hx, 0, CZ - .045], [0, 0, 0], s => stativ(s, .29)); lage(s, [CX + x0, CY + y0, CZ], [0, 0, steigung(0)], s => s.zyl('chrom', .0042, .03, -.024, 0, 0, { ...quer, n: 16 })); s.kasten('spGrauguss', .022, .024, .062, hx, CY + y0 + .012, CZ - .022).zyl('schwarz', .006, .014, hx - .016, CY + y0 + .012, CZ - .045, { ...quer, n: 18 }); s.kasten('gdKarton', .36, .2, .002, CX, .148, CZ - .055); for (const v of seiten) s.kasten('holz', .05, .016, .03, CX + v * .12, .04, CZ - .055).kasten('holz', .02, .034, .05, CX + v * .12, .017, CZ - .055); });
    A.gruppe(s => gluehroehre(s, false), CX, CY, CZ);
    const skala = (() => { const g = new THREE.BufferGeometry(), P = [], U = [], ix = []; for (const i of reihe(61)) for (const d of [.011, .021]) { const [x, y] = ort(i / 60, d); P.push(x, y, 0); U.push(i / 60, d > .015 ? 0 : 1); } for (const i of reihe(60)) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(ix); g.computeVertexNormals(); return g; })();
    const cv = document.createElement('canvas'); cv.width = 2048; cv.height = 72; { const g = cv.getContext('2d'); g.fillStyle = '#f4f2e8'; g.fillRect(0, 0, 2048, 72); for (let i = 0; i <= 300; i++) { const x = 1 + i * 2046 / 300; g.fillStyle = '#17181a'; g.fillRect(x - .8, 0, 1.6, i % 10 ? i % 5 ? 14 : 22 : 32); if (i % 50 === 0) schrift(g, String(i / 10), klemm(x, 16, 2024), 52, 34, '#17181a', 600); } } const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
    A.eben(skala, new THREE.MeshStandardMaterial({ map: tx, roughness: .7, side: THREE.DoubleSide, emissive: '#ffffff', emissiveMap: tx, emissiveIntensity: .16 }), CX, CY, CZ);
    A.gruppe(s => s.dazu('chrom', new THREE.TubeGeometry(new Bogen(.016, .02, .98), 50, .0014, 6, false), 0, 0, -.003), CX, CY, CZ);
    // Glühender Draht: Farbe je Stelle, dazu ein schwacher Schein
    const netz = (r, d, o) => { const g = new THREE.TubeGeometry(new Bogen(), N, r, 6, false), c = new Float32Array(g.attributes.position.count * 3); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); const m = A.eben(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: o < 1, opacity: o, blending: o < 1 ? THREE.AdditiveBlending : THREE.NormalBlending, depthWrite: o === 1, toneMapped: false }), CX, CY, CZ); m.frustumCulled = false; m.raycast = () => {}; m.renderOrder = o < 1 ? 3 : 1; return { g, c, d }; }, D = [netz(.00045, .06, 1), netz(.0016, 0, .55), netz(.0036, 0, .2)];
    // Pfeife am zweiten Stativ, Schlauch zum Gebläse
    A.gruppe(s => { lage(s, wo, [0, 0, 0], s => pfeife(s, false)); lage(s, [wo[0] + .05, 0, CZ - .03], [0, 0, 0], s => stativ(s, .25)); s.zyl('chrom', .0035, .046, wo[0] + .03, wo[1] + .025, CZ - .0, { ...quer, n: 14 }).kasten('spGrauguss', .02, .022, .05, wo[0] + .05, wo[1] + .025, CZ - .02); A.legen(s, 'gdSchlauch', [wo[0], wo[1] + .025, CZ - .018], [[wo[0] + .01, wo[1] + .0, CZ - .08], [.24, .05, .02], [.32, .03, .0]], [.385, .045, -.04], .0042); });
    const trommel = A.gruppe(s => messtrommel(s, 0, 0, 0), wo[0], wo[1] - .05, wo[2]); A.gruppe(s => { s.kasten('gdPumpe', .11, .085, .12, .44, .05, -.05).kasten('schwarz', .1, .03, .002, .44, .062, .0105).zyl('schwarz', .008, .03, .385, .045, -.04, { ...quer, n: 22 }); for (const a of seiten) for (const c of seiten) s.zyl('schwarz', .009, .008, .44 + a * .04, .004, -.05 + c * .045, { n: 14 }); for (const i of reihe(6)) s.kasten('gdChrom', .012, .003, .001, .41 + i * .012, .03, .0105); });
    const kipp = A.gruppe(s => s.kasten('rot', .016, .01, .006, 0, 0, 0), .465, .062, .0125), lampe = A.punkt(.012, '#7dff9a', .415, .062, .013); A.klick([.11, .09, .12], [.44, .05, -.05], () => p.z.pf ? 'Gebläse ausschalten' : 'Gebläse einschalten', () => { p.z.pf = !p.z.pf; });
    A.zieh([.05, .06, .05], [0, 0, 0], 'Pfeife verstellen', { entlang: [1, 0, 0], beginn: () => p.z.l, zieh: (d, v) => { p.z.l = round(klemm(v + d * 40, 1, 15) * 20) / 20; } }, trommel);
    // Marken: kleine Reiter über dem Rohr
    const marke = (m, f, name) => { const g = A.gruppe(s => { s.dazu(f, new THREE.ConeGeometry(.0042, .011, 3).rotateX(PI), 0, .0125, 0); s.kasten(f, .0008, .03, .0008, 0, -.012, .0062); }, 0, 0, 0); A.zieh([.018, .05, .02], [0, 0, 0], name, { entlang: [1, 0, 0], beginn: () => p.z[m], zieh: (d, v) => { p.z[m] = round(klemm(v + d * 104, 0, 30) * 10) / 10; } }, g); return () => { const u = p.z[m] / 30, [x, y] = ort(u); g.position.set(CX + x, CY + y, CZ); g.rotation.z = steigung(u); }; }, m1 = marke('m1', 'blau', 'Marke 1 verschieben'), m2 = marke('m2', 'gelb', 'Marke 2 verschieben');
    A.kabel('rot', B(1, 1), [[-.33, .03, .02], [-.4, .012, .0]], RW.ende(-1), .0019); A.kabel('schwarz', RW.stange(1), [[-.4, .14, .39], [-.33, .1, .25], [T[0][0] - .02, T[0][1] + .015, .13]], T[0], .0019); A.kabel('schwarz', T[1], [[T[1][0] + .02, T[1][1] - .04, .16], [.2, .006, .25], [.32, .01, .28]], M.buchse(-1), .0019); A.kabel('rot', M.buchse(1), [[.44, .01, .29], [.2, .006, .28], [-.1, .006, .27], [-.33, .008, .2], [-.36, .03, .03]], B(1, -1), .0019);
    A.zeige = z => {
      const I = strom(z); M(z.an ? n(I, 2) : ''); RW.setze(z.R / 110); trommel.rotation.y = z.l * 2 * PI; trommel.position.y = wo[1] - .046 - z.l * .0007; kipp.rotation.x = z.pf ? .3 : -.3; lampe.visible = z.pf; m1(); m2();
      if (z.T) for (const { g, c, d } of D) { const je = 7; for (let i = 0; i <= N; i++) { const f = glut(z.durch && i > 170 && i < 180 ? 20 : z.T[min(N - 1, i)]); for (let j = 0; j < je; j++) { const k = (i * je + j) * 3; c[k] = f.r + d; c[k + 1] = f.g + d; c[k + 2] = f.b + d; } } g.attributes.color.needsUpdate = true; }
    };
  }
};
export class Hoerplatz extends Sammlungsplatz {
  constructor(app) { super(app, 'hoerplatz', 'Schall an der Hörgrenze', HOERGRENZE, [5.25, 18.95], .4, 'A316'); }
  get versuche() { return { gluehdrahtroehre: versuch }; }
  verdunkle() { if (this.hell) return; this.hell = verdunkle('A316', 0); Ton.lampe(); Ton.rollo(2); this.app.unruhe(3000); }
  erhelle() { if (!this.hell) return; this.hell(0); this.hell = null; Ton.lampe(); Ton.rollo(2); this.app.unruhe(3000); }
}
