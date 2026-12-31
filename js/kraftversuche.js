// Kraft auf Ströme und Magnetfeld von Strömen: Leiterschaukel, Ørsted, beide Stromwaagen und die Stromzange (Schrank 4 in A313, Fotos im Ordner 027).
import * as THREE from 'three';
import { werte } from './laborplatz.js';
import { knopf, tasten } from './messgeraete.js';
import { bild, seiten, reihe, tief, quer } from './nachbau.js';
import { zahl as n, klemm, front } from './versuchsaufbau.js';
import { neueMaterialien } from './material.js';
import { geraet } from './fronten.js';
import { stromzange } from './magnetteile.js';
import { Sammlungsplatz, regler, wahl, um } from './sammlungsplatz.js';
import { ausruesten, dreifuss, muffe, querstange, laengsstange, isolatorstuetze, taster, emagnet, magnetbuchse, spulenbruecke, querlineal, POL } from './schrankplatz.js';
import { KRAFT, SCHAUKEL, schaukelwinkel, nadelwinkel, WAAGEB, SENSORB, BREITEN, BUEGELN, stromkraft, WIDERSTAENDE, zangenstrom, G } from './schrankauftraege.js';

const { PI, sin, cos, min, max, abs, round } = Math, flach = PI / 2;
neueMaterialien({
  krBlau: { color: '#2f5872', roughness: .5 }, krHolz: { color: '#a9753f', roughness: .7 }, krBeige: { color: '#d9c9a4', roughness: .5 }, krPlatine: { color: '#cfd8a2', roughness: .5 }, krKupferbahn: { color: '#c07a3c', roughness: .35, metalness: .5 },
  krRose: front(400, 400, '#fdfcf5', [['N', 346, 212, 40, '#c1272d', 800], ['S', 54, 212, 34]], g => { g.strokeStyle = '#23272b'; for (let i = 0; i < 72; i++) { const a = i * PI / 36; g.lineWidth = i % 6 ? 2 : 5; g.beginPath(); g.moveTo(200 + cos(a) * 196, 200 + sin(a) * 196); g.lineTo(200 + cos(a) * (i % 6 ? 184 : 172), 200 + sin(a) * (i % 6 ? 184 : 172)); g.stroke(); if (i % 6 === 0 && i % 36) { const w = i > 36 ? 360 - i * 5 : i * 5; g.save(); g.translate(200 + cos(a) * 150, 200 + sin(a) * 150); g.rotate(a + flach); g.font = 'bold 22px Arial'; g.textAlign = 'center'; g.fillStyle = '#23272b'; g.fillText(w, 0, 8); g.restore(); } } }),
  krTrommel: front(400, 400, '#1b1c1e', [['g', 200, 214, 40, '#fff']], g => { g.strokeStyle = '#f4f4ee'; for (let i = 0; i < 100; i++) { const a = i * PI / 50; g.lineWidth = i % 5 ? 2 : 4; g.beginPath(); g.moveTo(200 + cos(a) * 192, 200 + sin(a) * 192); g.lineTo(200 + cos(a) * (i % 5 ? 176 : 166), 200 + sin(a) * (i % 5 ? 176 : 166)); g.stroke(); if (i % 10 === 0) { g.save(); g.translate(200 + sin(a) * 138, 200 - cos(a) * 138); g.rotate(a); g.font = 'bold 34px Arial'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText(i / 10, 0, 12); g.restore(); } } }),
  krKasten: front(600, 340, '#e8dcb4', [], g => { g.lineWidth = 7; g.strokeStyle = '#17181a'; ['100 Ω', '200 Ω', '400 Ω', '800 Ω'].forEach((t, i) => { const y = 60 + i * 74; g.beginPath(); g.moveTo(60, y); g.lineTo(540, y); g.stroke(); g.fillStyle = '#17181a'; g.fillRect(190, y - 24, 220, 48); g.fillStyle = '#e8dcb4'; g.fillRect(200, y - 16, 200, 32); g.fillStyle = '#17181a'; g.font = 'bold 30px Arial'; g.textAlign = 'center'; g.fillText(t, 300, y + 11); }); }),
});
geraet('krNewton', { b: 170, h: 215, t: 220, gehaeuse: 'vsCreme', platte: '#c9ccd2', griff: 'schwarz', fuss: 6, rand: 6 }, (g, z) => { z.feld(12, 14, 146, 38, '#1c0608', 2, '#444'); z.text('QUANTITY', 28, 62, 4.4); z.text('→0←', 60, 62, 5); z.feld(20, 82, 108, 88, '#9aa6b8', 2); z.text('SENSOR', 74, 92, 6, '#f4f6fa'); z.text('LEYBOLD', 40, 192, 7, '#1e2126', 800); z.text('Universelles Messinstrument', 98, 200, 4); }, [['buchse', 28, 72, 'schwarz'], ['buchse', 60, 72, 'schwarz'], ['kasten', 74, 134, 44, 34, 24, 'vsCreme']]);
// ---------------------------------------------------------------- Leiterschaukel
const SX = -.02, SH = .1, SO = SH + SCHAUKEL.L, schaukel = {
  strom: true, blick: [.02, .24, 0, 1.12, .66, -.32, .2], details: [[0, .14, .02, .42, .32, -.35, .2]], blicke: ['Aufbau', 'Magnet und Leiter'],
  wissen: 'Der Leiter wiegt 12 g und liegt auf 5 cm Länge im Feld von 60 mT. Drei-Finger-Regel der rechten Hand: Daumen in Richtung des technischen Stroms von Plus nach Minus, Zeigefinger in Richtung des Magnetfelds von Nord nach Süd, Mittelfinger in Kraftrichtung.',
  start: { I: 5, pol: 1, N: 1, an: false, w: 0, v: 0, max: 0 },
  felder: (p, z) => [tasten(um(p, 'an', 'Taster drücken', 'Taster loslassen', null, true)), regler(p, 'Stromstärke', 'I', 1, 10, 1, 'A'), tasten(knopf('Strom umpolen', () => { z.pol *= -1; }), knopf('Magnet umdrehen', () => { z.N *= -1; }))],
  takt(z, dt) { const a = z.an ? schaukelwinkel(z.I) * z.pol * z.N : 0; for (let t = 0; t < dt; t += .004) { const h = min(.004, dt - t); z.v += (-G / SCHAUKEL.L * (z.w - a) - 1.5 * z.v) * h; z.w += z.v * h; } },
  zeile: z => [z.an ? (z.pol > 0 ? '' : '−') + z.I : '0', z.N > 0 ? 'oben' : 'unten', n(SCHAUKEL.L * sin(z.w) * 100, 1)],
  bau(A, p) {
    ausruesten(A); const ng = A.labor(.38, -.12), T = taster(A, .26, .13, -flach); A.leiste([.5, -.38, .05]);
    const mag = A.gruppe(s => { const B = s.basis; for (const v of seiten) s.kasten('krBlau', .15, .022, .055, -.02, v * .042, 0).kasten(v > 0 ? 'mfRotmagnet' : 'mfGruen', .03, .0225, .0555, .057, v * .042, 0); s.kasten('krBlau', .03, .106, .055, -.105, 0, 0); s.basis = B; }, SX - .01, SH, .02); A.gruppe(s => { s.kasten('krHolz', .14, .045, .07, SX - .05, .0235, .02); dreifuss(s, .16, -.13, .56, 2.2); muffe(s, .16, SO, -.13); querstange(s, SX - .02, .19, SO, -.13); laengsstange(s, SX, SO, -.15, .09, 'acryl', .006); querlineal(s, SX, .022, .13, .3); });
    const S = A.gruppe(s => { s.zyl('mfKupfer', .0022, .078, 0, -SCHAUKEL.L, 0, { ...tief, n: 14 }); for (const a of seiten) s.kasten('alublank', .009, SCHAUKEL.L, .0008, 0, -SCHAUKEL.L / 2, a * .037).zyl('chrom', .004, .018, 0, .002, a * .037, { n: 14 }); }, SX, SO, .02);
    A.klick([.18, .16, .09], [0, 0, 0], 'Magnet umdrehen', () => { p.z.N *= -1; }, null, mag); let k = 1; const an = [A.schnur('rot'), A.schnur('blau')];
    A.kabel('rot', ng.ort('plus'), [[.4, .02, .06]], T.ort(1));
    A.zeige = (z, dt) => { S.rotation.z = z.w; k += klemm(z.N - k, -dt * 5, dt * 5); if (!dt) k = z.N; mag.rotation.x = (1 - k) * flach; T.druck(z.an); const a = [SX, SO + .008, .02 + .037], b = [SX, SO + .008, .02 - .037], vor = z.pol < 0; /* rechte Hand: Strom nach vorn, Feld nach unten, Kraft nach rechts */ an[0](T.ort(-1), [.16, .06, .14], [.09, SO - .1, .1], vor ? a : b); an[1](ng.ort('minus'), [.27, .06, .0], [.14, SO - .06, -.05], vor ? b : a); ng.zeige(true, z.an ? z.I * .35 : 0, z.an ? z.I : 0); };
  }
};
// ---------------------------------------------------------------- Ørsted
const DY = .165, oersted = {
  strom: true, blick: [0, .15, .02, 1.12, .5, -.05, .42], details: [[-.06, .15, .06, .3, .2, 0, 1.0]], blicke: ['Aufbau', 'Nadel von oben'],
  wissen: 'Der Draht liegt genau in Nord-Süd-Richtung. Dann stehen Erdfeld und Feld des Drahts senkrecht aufeinander, und der Winkel folgt aus ihrem Verhältnis. Am stärksten ist der Ausschlag, wenn die Nadel dicht am Draht steht.',
  start: { I: 3, pol: 1, lage: 0, r: 3, an: false, w: 0, v: 0 },
  felder: (p, z) => [tasten(um(p, 'an', 'Strom ein', 'Strom aus', null, true), knopf('Umpolen', () => { z.pol *= -1; })), regler(p, 'Stromstärke', 'I', 0, 10, .5, 'A', 1), wahl(p, 'Der Draht verläuft', 'lage', ['über der Nadel', 'unter der Nadel']), regler(p, 'Abstand Draht und Nadel', 'r', 2, 8, 1, 'cm')],
  takt(z, dt) { const a = (z.an ? nadelwinkel(z.I, z.r / 100) : 0) * -z.pol * (z.lage ? -1 : 1); for (let t = 0; t < dt; t += .004) { const h = min(.004, dt - t); z.v += (-60 * (z.w - a) - 3.2 * z.v) * h; z.w += z.v * h; } },
  zeile: z => [z.an ? n(z.I * z.pol, 1) : '0', z.lage ? 'unten' : 'oben', z.r, n(abs(z.w) * 180 / PI, 0)],
  bau(A, p) {
    ausruesten(A); const ng = A.labor(.38, -.14), T = taster(A, .36, .12, -flach), cx = -.12, cz = .07; A.leiste([.5, -.4, .05]); A.gruppe(s => { isolatorstuetze(s, cx - .28, cz); isolatorstuetze(s, cx + .28, cz); s.zyl('mfKupfer', .0011, .56, cx, DY + .006, cz, { ...quer, n: 10 }); });
    const F = A.gruppe(s => { s.zyl('spWeiss', .052, .003, 0, -.012, 0, { n: 48 }); s.dazu('krRose', new THREE.CircleGeometry(.051, 60), 0, -.0102, 0, -flach); s.zyl('messing', .0012, .012, 0, -.005, 0, { n: 10 }); }, cx, DY, cz), sockel = A.saeule('krHolz', .02, cx, .0, cz), N = A.gruppe(s => { for (const [a, m] of [[1, 'mfRotmagnet'], [-1, 'schwarz']]) s.dazu(m, new THREE.ConeGeometry(.0042, .036, 4).scale(1, 1, .3).rotateZ(-a * flach).translate(a * .018, 0, 0), 0, 0, 0); s.zyl('messing', .0024, .003, 0, .001, 0, { n: 14 }); }, 0, 0, 0, F);
    A.zieh([.12, .05, .12], [0, -.01, 0], 'Nadel höher oder tiefer stellen', { entlang: [0, 1, 0], beginn: () => p.z.lage ? p.z.r : -p.z.r, zieh: (d, v) => { const w = v + d * 100; p.z.lage = w > 0 ? 1 : 0; p.z.r = round(klemm(abs(w), 2, 8)); } }, F);
    A.kabel('rot', ng.ort('plus'), [[.44, .02, .04]], T.ort(1)); const L = [A.schnur('rot'), A.schnur('blau')]; let k = 0;
    A.zeige = (z, dt) => { const y = DY + .006 + (z.lage ? 1 : -1) * z.r / 100; k = dt ? k + (y - k) * min(1, dt * 6) : y; F.position.y = k; sockel(k - .0135); N.rotation.y = z.w; T.druck(z.an); const l = [cx - .29, DY + .005, cz], r = [cx + .29, DY + .005, cz], vor = z.pol > 0; L[0](T.ort(-1), ...(vor ? [[.24, .05, .13], r] : [[.1, .006, .2], [-.3, .006, .2], [-.46, .08, .12], l])); L[1](ng.ort('minus'), ...(vor ? [[.1, .006, -.02], [-.3, .006, -.06], [-.47, .08, .02], l] : [[.26, .06, .02], r])); ng.zeige(true, z.an ? z.I * .3 : 0, z.an ? z.I : 0); };
  }
};
// ---------------------------------------------------------------- Stromwaage mit der Balkenwaage
const AX = -.24, WX = .1, WY = .43, alt = {
  strom: true, blick: [.02, .28, 0, 1.24, .74, -.25, .14], details: [[AX, .19, .02, .36, .3, -.5, .2], [.12, .45, .05, .34, .26, .1, .06]], blicke: ['Aufbau', 'Leiterschleife', 'Waage'],
  wissen: 'Das Feld zwischen den Polschuhen beträgt 110 mT. Auf die beiden senkrechten Leiterstücke wirken gleich große Kräfte nach links und rechts, sie heben sich auf. Eine volle Umdrehung der Trommel entspricht 10 g.',
  start: { I: 5, b: 2, m: 0, an: false, w: 0, v: 0 },
  F: z => z.an ? stromkraft(WAAGEB, z.I, BREITEN[z.b]) / G * 1000 : 0,
  felder: (p, z) => [tasten(um(p, 'an', 'Strom ein', 'Strom aus', null, true)), regler(p, 'Stromstärke in der Schleife', 'I', 0, 10, .5, 'A', 1), wahl(p, 'Breite der Schleife', 'b', BREITEN.map(b => n(b * 100, 2).replace(/0$/, '') + ' cm')), regler(p, 'Trommel', 'm', 0, 7, .05, 'g', 2), werte(['Zeiger', () => { const d = alt.F(z) - z.m; return abs(d) < .04 ? 'auf null' : d > 0 ? 'Schleife zu schwer' : 'Trommel zu schwer'; }])],
  takt(z, dt) { const a = klemm((alt.F(z) - z.m) * .12, -.09, .09); for (let t = 0; t < dt; t += .004) { const h = min(.004, dt - t); z.v += (-26 * (z.w - a) - 3.4 * z.v) * h; z.w += z.v * h; } },
  zeile: z => [z.an ? n(z.I, 1) : '0', n(BREITEN[z.b] * 100, 2), n(z.m, 2), abs(alt.F(z) - z.m) < .04 ? n(z.m * G, 1) : 'nicht auf null'],
  bau(A, p) {
    ausruesten(A); const ng = A.labor(.36, -.14); A.leiste([.48, -.4, .05]); A.gruppe(s => { emagnet(s, .008, .06, -1); }, AX, 0, 0); A.gruppe(s => { dreifuss(s, WX, .0, .37, 2.6); s.kasten('krBeige', .03, .05, .03, WX, WY - .025, 0).kasten('krBeige', .26, .012, .02, WX + .13, WY - .05, 0).kasten('krBeige', .012, .09, .02, WX + .255, WY - .01, 0).kasten('spWeiss', .003, .05, .03, WX + .248, WY, .0); for (const i of reihe(9)) s.kasten('schwarz', .0032, .0008, i === 4 ? .026 : .014, WX + .2478, WY + (i - 4) * .005, 0); });
    const B = A.gruppe(s => { const l = WX - AX; s.kasten('schwarz', l + .02, .012, .008, -l / 2, .008, 0).kasten('schwarz', .24, .01, .008, .12, .008, 0).kasten('krBeige', .02, .026, .018, .15, .008, 0).kasten('rot', .012, .002, .006, .24, .008, 0).zyl('chrom', .004, .03, 0, 0, 0, { ...tief, n: 16 }).zyl('chrom', .009, .02, -l - .02, .008, 0, { ...quer, n: 20 }); }, WX, WY, .0), tr = A.gruppe(s => { s.zyl('krBeige', .043, .02, 0, 0, 0, { ...tief, n: 48 }); s.dazu('krTrommel', new THREE.CircleGeometry(.041, 60), 0, 0, .0104); s.zyl('spWeiss', .018, .016, 0, 0, .018, { ...tief, n: 32 }); }, .0, .008, .018, B); A.gruppe(s => s.kasten('rot', .003, .016, .003, 0, .052, .03), WX, WY, 0);
    A.zieh([.09, .09, .05], [0, 0, .01], 'Trommel drehen', { entlang: [1, 0, 0], beginn: () => p.z.m, zieh: (d, v) => { p.z.m = round(klemm(v + d * 20, 0, 7) * 20) / 20; } }, tr);
    const schleife = (s, b) => { const h = .19; s.kasten('spGrauguss', .07, .03, .008, 0, h + .0, 0).kasten('krPlatine', b + .012, h, .002, 0, h / 2 - .012, 0); for (const a of seiten) s.kasten('krKupferbahn', .004, h - .004, .0026, a * b / 2, h / 2 - .008, 0); s.kasten('krKupferbahn', b + .004, .004, .0026, 0, -.008, 0); }, H = WY - POL.y - .19, SL = BREITEN.map(b => A.gruppe(s => { schleife(s, b); s.zyl('chrom', .0014, H, 0, .19 + H / 2 + .01, 0, { n: 8 }); }, AX, POL.y, 0));
    const rest = BREITEN.map((b, i) => { const g = A.gruppe(s => schleife(s, b), -.02 + i * .085, .006, .26); g.rotation.x = -flach; A.klick([.07, .22, .03], [0, .1, 0], 'Schleife mit ' + n(b * 100, 2) + ' cm einhängen', () => { p.z.b = i; }, null, g); return g; }), L = [A.schnur('rot', .0011), A.schnur('blau', .0011)];
    spulenbruecke(A, AX, 0, -1); const mg = A.geraet('vsKroencke', -.47, -.16, .12); A.kabel('blau', mg.ort(79, 121), [[-.44, .008, .06], [AX - .2, .006, .13]], magnetbuchse(AX, 0, 1, 1, -1)); A.kabel('rot', mg.ort(65, 121), [[-.4, .012, -.02], [AX - .16, .006, -.06]], magnetbuchse(AX, 0, -1, -1, -1));
    A.zeige = z => { B.rotation.z = z.w; SL.forEach((s, i) => { s.visible = i === z.b; s.position.y = POL.y - (WX - AX) * sin(z.w); }); rest.forEach((s, i) => { s.visible = i !== z.b; }); tr.rotation.z = z.m / 10 * 2 * PI; const y = POL.y + .2 - (WX - AX) * sin(z.w); L[0](ng.ort('plus'), [.3, .1, -.02], [.0, .3, -.1], [AX + .1, y + .05, -.04], [AX + .03, y, -.006]); L[1](ng.ort('minus'), [.26, .06, -.04], [-.06, .26, -.14], [AX - .1, y + .05, -.06], [AX - .03, y, -.006]); ng.zeige(true, z.an ? z.I * .4 : 0, z.an ? z.I : 0); };
  }
};
// ---------------------------------------------------------------- Stromwaage mit dem Kraftsensor
const KX = -.38, neu = {
  strom: true, blick: [0, .22, 0, 1.24, .68, .12, .2], details: [[KX, .12, .06, .34, .28, .55, .25], [-.13, .14, -.1, .3, .24, .05, .05]], blicke: ['Aufbau', 'Magnet und Bügel', 'Anzeige'],
  wissen: 'Der Dauermagnet hat zwischen seinen Schenkeln 85 mT. Der Sensor zeigt nach dem Nullabgleich nur noch die magnetische Kraft an. Die Zuleitungen sind sehr weich, damit sie nicht mitziehen.',
  start: { I: 0, b: 3, an: false, tara: 0, zeig: 0, gewicht: 31 },
  roh: z => 18 + BUEGELN[z.b] * 160 + (z.an ? stromkraft(SENSORB, z.I, BUEGELN[z.b]) * 1000 : 0),
  felder: (p, z) => [tasten(um(p, 'an', 'Strom ein', 'Strom aus', null, true), knopf('Anzeige auf null', () => { z.tara = neu.roh(z); })), regler(p, 'Stromstärke', 'I', 0, 20, 1, 'A'), wahl(p, 'Leiterbügel, Breite unten', 'b', BUEGELN.map(b => b * 100 + ' cm')), werte(['Kraftsensor', () => n(z.zeig, 1) + ' mN'])],
  takt(z, dt) { z.zeig += (neu.roh(z) - z.tara - z.zeig) * min(1, dt * 5); if (abs(z.zeig) < .04) z.zeig = 0; },
  zeile: z => [z.an ? z.I : 0, BUEGELN[z.b] * 100, n(z.zeig, 1)],
  bau(A, p) {
    ausruesten(A); const m = A.geraet('krNewton', -.13, -.15, .06), z7 = m.ziffern(74, 33, 104, 30), ng = A.geraet('vsKonstanter', .28, -.14, -.05), V = ng.skala([53, 41, 70, 36], ['0', '10', '20', '30'], 'V', { px: 4.6 }), I = ng.skala([213, 41, 70, 36], ['0', '5', '10', '15', '20'], 'A', { px: 4.6 }), T = taster(A, -.1, .13, -flach - .2), zp = .1, by = .085; A.leiste([-.13, -.27, .05], [.28, -.28, .05]);
    A.gruppe(s => { for (const [a, f] of [[-1, 'mfGruen'], [1, 'mfRotmagnet']]) s.kasten(f, .026, .03, .16, a * .037, 0, 0).kasten(f, .037, .03, .03, a * .0185, 0, -.095); }, KX, by, zp).rotation.y = 0; A.gruppe(s => { s.kasten('krHolz', .1, .068, .13, KX, .035, zp - .02); dreifuss(s, KX - .06, -.16, .62, 1.2); muffe(s, KX - .06, .4, -.16); laengsstange(s, KX - .06, .4, -.18, -.06, 'chrom', .005); s.kasten('spGrauguss', .05, .06, .24, KX, .38, zp - .06).kasten('vsCreme', .052, .062, .2, KX, .38, zp - .07).kasten('schwarz', .03, .03, .02, KX, .338, zp).rohr('schwarz', [[KX + .02, .4, zp - .16], [KX + .08, .3, -.1], [KX + .12, .02, .02], [-.2, .01, .04], [-.13, .05, .02], ...[m.ort(74, 134, .03)]], .0022, 10); });
    const B = BUEGELN.map(b => A.gruppe(s => { const h = .32 - by - .02, u = max(b, .012) / 2; s.kasten('schwarz', .014, .022, .034, 0, h + .012, 0).rohr('chrom', [[0, h, -.007], [0, h * .35, -.007], [0, h * .3, -u], [0, 0, -u], [0, 0, u], [0, h * .3, u], [0, h * .35, .007], [0, h, .007]], .0011, 8, false); }, KX, by + .008, zp));
    const rest = BUEGELN.map((b, i) => { const g = A.gruppe(s => { const u = max(b, .012) / 2; s.kasten('schwarz', .034, .012, .022, 0, .007, -.1).rohr('chrom', [[-.007, .004, -.09], [-.007, .004, .03], [-u, .004, .04], [-u, .004, .1], [u, .004, .1], [u, .004, .04], [.007, .004, .03], [.007, .004, -.09]], .0012, 8, false); }, .14 + i * .1 + (i > 2 ? .02 : 0), 0, .17); A.klick([.07, .04, .22], [0, .01, 0], 'Bügel mit ' + b * 100 + ' cm einhängen', () => { p.z.b = i; }, null, g); return g; });
    A.kabel('rot', ng.ort(165, 142, .02), [[.2, .02, .08], [.06, .01, .14]], T.ort(1)); A.kabel('orange', T.ort(-1), [[-.2, .05, .16], [-.32, .2, .12]], [KX + .012, .33, zp - .008], .0011); A.kabel('blau', ng.ort(165, 159, .02), [[.16, .01, .07], [-.02, .006, .06], [-.26, .14, .07]], [KX + .012, .33, zp + .008], .0011);
    A.zeige = z => { B.forEach((g, i) => { g.visible = i === z.b; g.position.y = by + .008 - z.zeig * 1e-5; }); rest.forEach((g, i) => { g.visible = i !== z.b; }); z7(n(z.zeig, 1) + ' mN'); I(z.an ? z.I / 20 : 0); V(z.an ? z.I * .3 / 30 : 0); T.druck(z.an); };
  }
};
// ---------------------------------------------------------------- Stromzange
const zange = {
  strom: true, blick: [.04, .15, 0, 1.15, .56, -.05, .32], details: [[.2, .04, .14, .3, .22, 0, 1.0]], blicke: ['Aufbau', 'Stromzange'],
  wissen: 'Es fließt Wechselstrom. Seine wechselnde Magnetfeldstärke erzeugt in der Spule der Zange eine Spannung. Bei sehr kleinen Strömen wird die Anzeige ungenau, weil die letzte Stelle nur Milliampere zeigt.',
  start: { U: 20, r: 0, kabel: 0, w: 1, an: false },
  I: z => z.an ? z.U / WIDERSTAENDE[z.r] : 0,
  felder: (p, z) => [tasten(um(p, 'an', 'Einschalten', 'Ausschalten', null, true)), regler(p, 'Wechselspannung', 'U', 0, 25, 1, 'V'), wahl(p, 'Widerstand', 'r', WIDERSTAENDE.map(r => r + ' Ω')), wahl(p, 'Die Zange umschließt', 'kabel', ['ein Kabel', 'Hin- und Rückleitung']), { ...regler(p, 'Kabel durch die Zange gelegt', 'w', 1, 10, 1, '×'), stelle: v => { z.w = v; z.kabel = 0; } }],
  zeile: z => [z.kabel ? 'beide' : z.w + ' ×', WIDERSTAENDE[z.r], n(zange.I(z) * 1000, 0), n(z.an ? zangenstrom(z.U, WIDERSTAENDE[z.r], z.kabel, z.w) : 0, 3)],
  bau(A, p) {
    ausruesten(A); const netz = A.geraet('vsStelltrafo', -.36, -.12), dreh = netz.zeiger(93, 78, 22, 'schwarz'), demo = A.demo('vsDemoMA', ['0', '1', '2', '3'], -.1, -.14), KZ = .14, zx = .2, zz = .15; A.leiste([-.36, -.24, .05]);
    A.gruppe(s => { s.kasten('krBeige', .15, .05, .085, 0, .026, 0); bild(s, 'krKasten', .148, .083, 0, .0515, 0, -flach); for (const i of reihe(4)) for (const a of seiten) s.zyl('chrom', .0032, .002, a * .062, .052, -.027 + i * .0182, { n: 14 }); }, -.3, 0, KZ); A.gruppe(s => stromzange(s, zx, 0, zz)); const lcd = A.screen(zx, .0345, zz + .0314, .04, .021, false, -flach); A.teil('mfEtui', .42, 0, .1, -.15);
    const y = i => KZ - .027 + i * .0182, L = [A.schnur('rot'), A.schnur('blau')]; A.kabel('blau', netz.ort(124, 144), [[-.3, .06, .06]], demo.ort(15, 319)); const rz = zz - .07;
    const einzel = reihe(10).map(k => A.gruppe(s => { const r = .0085 + .0032, a0 = .35 * (k - 4.5) / 4.5, u = new THREE.TorusGeometry(r, .0016, 6, 26); u.rotateY(flach); u.translate(0, 0, .028); u.rotateY(a0 * 2.2 + PI); s.dazu('blau', u, zx, .018, rz); }));
    A.zeige = z => { dreh((z.U / 25 - .5) * -196 * PI / 180); const I = zange.I(z); demo.zeige(I / .3); lcd(z.an ? n(zangenstrom(z.U, WIDERSTAENDE[z.r], z.kabel, z.w), 3) : '0,000'); const zk = y(z.r), a = [-.238, .057, zk], b = [-.362, .057, zk];
      L[0](netz.ort(124, 159), [-.32, .05, .08], ...(z.kabel ? [[-.1, .008, .02], [zx - .04, .04, rz - .02], [zx - .005, .018, rz], [zx - .03, .003, rz + .03], [-.1, .004, .22], [-.38, .02, .21], b] : [[-.42, .03, .1], b])); L[1](demo.ort(112, 319), [.02, .04, .04], [zx - .04, .05, rz - .05], [zx, .03, rz - .008], [zx + .004, .008, rz + .008], [zx + .06, .003, rz + .06], [.12, .003, .25], [-.14, .02, .2], a); einzel.forEach((g, i) => { g.visible = !z.kabel && i < z.w - 1; }); };
  }
};
export const KRAFTVERSUCHE = { leiterschaukel: schaukel, oersted, stromwaagealt: alt, stromwaageneu: neu, stromzange: zange };
export class Kraftplatz extends Sammlungsplatz {
  constructor(app) { super(app, 'kraftplatz', 'Magnetfeld und Kraft auf Ströme', KRAFT, [11.73, 5.6], .4, 'A313'); }
  get versuche() { return KRAFTVERSUCHE; }
}
