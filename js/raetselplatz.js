// Die zehn neuen Rätsel der Escape-Rooms als Aufbau auf einem Rolltisch. Aufgaben und Rechnungen: raetselaufgaben.js, Ablauf: escape.js.
// Anders als die übrigen Versuche leiht sich ein Rätsel nichts aus den Schränken und ist nach dem Spiel einfach wieder weg.
// Jede Szene ist ein Eintrag { zettel, strom, start, blick, details, blicke, felder(p,z), takt(z,dt,p), zeile(z), gesperrt(z), bau(A,p) }.
import * as THREE from 'three';
import { Lichtplatz } from './lichtbank.js';
import { werkbank, zahl, front, buchse, leuchten } from './versuchsaufbau.js';
import { knopf, tasten } from './messgeraete.js';
import { werte } from './laborplatz.js';
import { station, regler, wahl, um } from './sammlungsplatz.js';
import { ausruesten, dreifuss, tonnenfuss, muffe, querstange } from './schrankplatz.js';
import { bild, ring, reihe, tief, quer, seiten } from './nachbau.js';
import { kraftmesser, kmfeder, hakenBei, KM, feder, FEDER, lage } from './mechanikteile.js';
import { sonde, verstaerker } from './schranklabor.js';
import { hufeisen } from './magnetteile.js';
import { MODELLE } from './modelle.js';
import { cassyanzeige, multimeter, stoppuhr, generator } from './echtgeraete.js';
import { gruppe } from './bau.js';
import { leinwand, neueMaterialien, texturMat } from './material.js';
import { dauerton, GERAEUSCH as Ton } from './ton.js';
import { G, LAST, RAHMEN, RC, wurfweite, strahl, seilkraefte, leiterkraft, klemmen, mitklang, maximum } from './raetselaufgaben.js';

const { PI, sin, cos, tan, min, max, abs, round, sqrt, exp } = Math, GRAD = PI / 180, schrift = (g, t, x, y, px, farbe = '#23272b', f = 700) => { g.font = `${f} ${px}px Arial, Helvetica, sans-serif`; g.fillStyle = farbe; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x, y); };
const skala = (b, h, cm, je, quer = false, null0 = 0) => front(b, h, '#f7ecc8', [], g => { // Teilstriche in mm, Zahl alle zwei oder fünf Zentimeter
  const L = quer ? b : h, k = L / cm; for (let i = 0; i <= cm * 10; i++) { const q = i * k / 10, l = i % 10 ? i % 5 ? .22 : .32 : .46; g.fillStyle = '#231b12'; quer ? g.fillRect(q - (i % 10 ? .8 : 1.8), 0, i % 10 ? 1.6 : 3.6, h * l) : g.fillRect(0, q - (i % 10 ? .8 : 1.8), b * l, i % 10 ? 1.6 : 3.6); if ((i - null0 * 10) % (10 * je) === 0 && i > 3 && i < cm * 10 - 3) schrift(g, String(abs(i / 10 - null0)), quer ? q : b * .74, quer ? h * .74 : q, (quer ? h : b) * .34); }
});
const schild = (t, u = '#22405f') => front(420, 60, u, [[t, 210, 40, 30, '#fff']], null, { roughness: .45 });
neueMaterialien({
  rsMass: skala(3000, 90, 100, 5, true), rsFall: skala(210, 2100, 35, 1), rsRohr: skala(150, 3825, 85, 5), rsSchirm: skala(520, 2480, 62, 5, false, 31),
  rsRaster: front(1150, 580, '#f4f6f2', [], (g, b, h) => { for (let i = 0; i <= 115; i++) { g.fillStyle = i % 5 ? '#d5dedb' : i % 10 === 5 ? '#6d8f9c' : '#a9bfc6'; g.fillRect(i * 10, 0, 1, h); } for (let i = 0; i <= 58; i++) { g.fillStyle = i % 5 ? '#d5dedb' : i % 10 === 5 ? '#6d8f9c' : '#a9bfc6'; g.fillRect(0, h - i * 10, b, 1); } }),
  rsWinkel: front(900, 900, '#f7f4e4', [], g => { for (let i = -90; i <= 90; i++) { const a = i * GRAD, l = i % 10 ? i % 5 ? 24 : 40 : 58; g.strokeStyle = '#20262c'; g.lineWidth = i % 10 ? 2 : 4; g.beginPath(); g.moveTo(450 + sin(a) * 440, 450 - cos(a) * 440); g.lineTo(450 + sin(a) * (440 - l), 450 - cos(a) * (440 - l)); g.stroke(); if (i % 10 === 0) schrift(g, String(abs(i)), 450 + sin(a) * 340, 450 - cos(a) * 340, 46); } }),
  rsFrage: front(200, 200, '#e8dcb8', [], g => schrift(g, '?', 100, 108, 170, '#8a1f2b', 900)), rsBatterie: front(300, 330, '#1c4fa0', [], (g, b) => { g.fillStyle = '#f2c531'; g.fillRect(0, 0, b, 96); schrift(g, 'BATTERIE', b / 2, 50, 46, '#17345f'); schrift(g, 'Rᵢ = ?', b / 2, 210, 74, '#fff'); schrift(g, '+        −', b / 2, 290, 54, '#fff'); }),
  rsElko: front(600, 300, '#26313d', [], (g, b, h) => { for (const x of [0, 300, 600]) schrift(g, 'C = ?', x, h / 2, 74, '#eee'); g.fillStyle = '#aab4bd'; g.fillRect(140, 0, 34, h); }), rsVorwid: front(420, 110, '#e9edf0', [['R = 4,7 kΩ', 210, 74, 62]]), rsVerbraucher: front(420, 90, '#22405f', [['Verbraucher', 210, 62, 50, '#fff']]), 
  rsPapier: { color: '#fbfaf3', roughness: .9 }, rsWasser: { color: '#5bb4e8', transparent: true, opacity: .62, roughness: .08 }, rsGlas: { color: '#dff1f7', transparent: true, opacity: .2, roughness: .05, side: THREE.DoubleSide, depthWrite: false }, rsStein: { color: '#77716a', roughness: .95 }, rsKabelrot: { color: '#c2272f', roughness: .5 }, rsKiste: { color: '#7c4d27', roughness: .6 }, rsMessing: { color: '#c9a04b', metalness: .7, roughness: .3 },
});
const cm = (x, n = 1) => zahl(x, n) + ' cm', ein = (p, aus = 'Einschalten', an = 'Ausschalten', tun) => tasten(um(p, 'an', aus, an, tun, true));

const SZENEN = {
  // ---------------------------------------------------------------- A314, Level 2: waagerechter Wurf
  r3142: { zettel: [.5, -.2, -.12], blick: [0, .23, .02, 1.42, .62, 0, .2], blicke: ['Aufbau', 'Landestelle'], details: [z => [-.5 + z.zeiger / 100, .02, .03, .26, .17, 0, .8]], start: { h: 35, zeiger: 30, marken: [], flug: null, ziel: null },
    felder: (p, z) => [regler(p, 'Abschusshöhe h', 'h', 15, 45, 5, 'cm', 0, () => { z.flug = null; }), tasten(knopf('Kugel abschießen', () => { z.flug = 0; z.ziel = null; Ton.klack?.(); }, true, () => z.flug !== null && z.ziel === null), knopf('Neues Papier', () => { z.marken = []; z.flug = null; })), regler(p, 'Zeiger am Lineal', 'zeiger', 15, 90, .2, 'cm', 1)],
    zeile: z => [zahl(z.h, 0), zahl(z.zeiger, 1)], gesperrt: z => !z.marken.length,
    takt(z, dt) { if (z.flug === null || z.ziel !== null) return; z.flug += dt; if (z.flug >= sqrt(2 * z.h / 100 / G)) { z.ziel = 100 * wurfweite(z.v * (1 + (Math.random() - .5) * .008), z.h / 100); z.marken = [...z.marken.slice(-5), z.ziel]; Ton.aufprall?.(.25); } },
    bau(A) {
      const X = -.5, r = .011; A.gruppe(s => { dreifuss(s, X - .12, -.06, .56); s.kasten('rsPapier', .84, .0006, .16, X + .55, .0004, 0).kasten('kbKoffer', 1.02, .003, .034, X + .5, .0016, .105); bild(s, 'rsMass', 1, .03, X + .5, .0034, .105, -PI / 2); });
      const kanone = A.gruppe(s => { s.zyl('rsMessing', .0165, .17, X - .085, 0, 0, { ...quer, n: 30 }).zyl('schwarz', .0118, .172, X - .084, 0, 0, { ...quer, n: 24 }).zyl('schwarz', .019, .012, X - .172, 0, 0, { ...quer, n: 30 }).zyl('chrom', .003, .05, X - .2, 0, 0, { ...quer, n: 12 }).zyl('rot', .009, .012, X - .228, 0, 0, { ...quer, n: 20 }); muffe(s, X - .12, 0, -.06); s.zyl('chrom', .0045, .06, X - .12, 0, -.03, { ...tief, n: 14 }); });
      const lot = A.draht('#d8dde2', .0007), kugel = A.gruppe(s => s.dazu('chrom', new THREE.SphereGeometry(r, 28, 20))), punkte = reihe(6).map(() => A.eben(new THREE.CircleGeometry(.0042, 20).rotateX(-PI / 2), leuchten({ color: '#2b3038' }), 0, .0009, 0)), zeiger = A.gruppe(s => s.kasten('rot', .0012, .0016, .19, 0, .0042, .03).dazu('rot', new THREE.ConeGeometry(.006, .012, 3), 0, .006, .126, PI / 2, 0, 0));
      A.zeige = z => { const h = z.h / 100, y = h + r; kanone.position.y = y; lot([X, y - .012, 0], [X, .001, 0]); const t = z.flug; kugel.visible = t !== null; if (t !== null) z.ziel !== null ? kugel.position.set(X + z.ziel / 100, r, 0) : kugel.position.set(X + z.v * t, y - G * t * t / 2, 0); punkte.forEach((m, i) => { const w = z.marken[i]; m.visible = w !== undefined && !(w === z.ziel && t !== null && i < z.marken.length - 1); if (m.visible) m.position.x = X + w / 100; }); zeiger.position.x = X + z.zeiger / 100; };
    } },
  // ---------------------------------------------------------------- A314, Level 3: schräger Wurf mit dem Wasserstrahl
  r3143: { zettel: [.62, .1, -.25], strom: [[-.58, -.17]], blick: [.04, .33, 0, 1.46, .72, 0, .1], blicke: ['Aufbau', 'Fadenkreuz'], details: [z => [-.5 + z.x / 100, .13 + z.y / 100, .02, .26, .17, 0, .02]], start: { an: false, x: 20, y: 10, t: 0, voll: 0 },
    felder: (p, z) => [ein(p, 'Pumpe einschalten', 'Pumpe ausschalten'), regler(p, 'Fadenkreuz waagerecht x', 'x', 0, 100, .5, 'cm', 1), regler(p, 'Fadenkreuz senkrecht y', 'y', 0, 45, .5, 'cm', 1), werte(['Gemessen wird ab', () => 'Düse (0 | 0)'])],
    zeile: z => [zahl(z.x, 1), zahl(z.y, 1)], takt(z, dt) { z.t += dt; z.voll = z.an ? min(1, z.voll + dt * 2) : max(0, z.voll - dt * 3); },
    bau(A, p) {
      const X = -.5, Y = .13, s0 = strahl(p.z.v, p.z.a * GRAD), T = s0.T * 1.06, n = 36, ort = t => { const [x, y] = s0.ort(t); return [X + x, Y + y, 0]; };
      A.gruppe(s => { bild(s, 'rsRaster', 1.15, .58, X + .525, Y + .24, -.06); s.kasten('hellgrau', 1.16, .59, .008, X + .525, Y + .24, -.0655); for (const x of [X + .02, X + 1.02]) s.kasten('spGrauguss', .03, .02, .16, x, .01, -.06).kasten('hellgrau', .02, .1, .01, x, .05, -.068); s.kasten('laborblau', .11, .09, .1, X - .1, .05, -.1).zyl('schwarz', .02, .02, X - .1, .1, -.1, { n: 24 }); s.rohr('schwarz', [[X - .1, .11, -.1], [X - .1, .17, -.08], [X - .06, .12, -.01], [X - .03, Y - .04, 0]], .005, 8); });
      const wanne = A.gruppe(s => { for (const v of seiten) s.kasten('rsGlas', .62, .1, .003, 0, .055, v * .07).kasten('rsGlas', .003, .1, .14, v * .31, .055, 0); s.kasten('rsGlas', .62, .004, .14, 0, .004, 0).kasten('rsWasser', .612, .03, .132, 0, .021, 0); }, X + .72, 0, 0);
      const duese = A.gruppe(s => s.zyl('rsMessing', .0075, .06, 0, -.03, 0, { r2: .0045, n: 22 }).zyl('schwarz', .009, .02, 0, -.055, 0, { n: 20 }), X, Y, 0); duese.rotation.z = -(PI / 2 - p.z.a * GRAD);
      const stuecke = reihe(n).map(() => A.gruppe(s => s.zyl('rsWasser', .0042, 1, 0, .5, 0, { n: 10 }))), tropfen = reihe(26).map(i => A.gruppe(s => s.dazu('rsWasser', new THREE.SphereGeometry(.005 + (i % 3) * .0011, 10, 8)))), oben = new THREE.Vector3(0, 1, 0), d = new THREE.Vector3();
      stuecke.forEach((m, i) => { const a = ort(T * i / n), b = ort(T * (i + 1) / n); d.set(b[0] - a[0], b[1] - a[1], 0); m.position.set(...a); m.scale.y = d.length() * 1.03; m.quaternion.setFromUnitVectors(oben, d.normalize()); });
      const kreuz = A.gruppe(s => { s.kasten('rot', .2, .0011, .0011, 0, 0, 0).kasten('rot', .0011, .2, .0011, 0, 0, 0); ring(s, 'rot', .012, .0008, 0, 0, 0); });
      A.zeige = z => { stuecke.forEach((m, i) => { m.visible = i / n < z.voll; }); tropfen.forEach((m, i) => { const t = ((i / 26 + z.t / T) % 1) * T; m.visible = z.voll >= 1 || t / T < z.voll; const q = ort(t); m.position.set(q[0], q[1] + sin(i * 7 + z.t * 30) * .0016, sin(i * 5) * .003); }); wanne.visible = true; kreuz.position.set(X + z.x / 100, Y + z.y / 100, .012); };
    } },
  // ---------------------------------------------------------------- A313, Level 1: Federkraftmesser selbst gebaut
  r3131: { zettel: [.34, -.08, -.2], blick: [.05, .4, 0, .92, .76, 0, .1], blicke: ['Aufbau', 'Zeiger'], details: [z => [.05, .58 - z.s, .02, .17, .11, 0, .02]], start: { last: 0, s: 0, vs: 0 },
    felder: (p, z) => [wahl(p, 'An der Feder hängt', 'last', ['nichts', '50 g', '100 g', '150 g', '200 g', 'Kiste']), werte(['Zeiger am Lineal', () => abs(z.vs) > .004 ? 'schwingt' : cm(z.null0 + z.s * 100)])],
    zeile: z => [['nichts', '50 g', '100 g', '150 g', '200 g', 'Kiste'][z.last], zahl(z.null0 + z.s * 100, 1)], gesperrt: z => abs(z.vs) > .004,
    takt(z, dt) { const soll = (z.last === 5 ? z.F : z.last * .05 * 9.81) / z.D; for (let i = 0; i < 4; i++) { z.vs += (-(z.s - soll) * 110 - z.vs * 2.6) * dt / 4; z.s += z.vs * dt / 4; } if (abs(z.s - soll) < 2e-4 && abs(z.vs) < .003) { z.s = soll; z.vs = 0; } },
    bau(A, p) {
      const O = .67, L = FEDER[3].l, null0 = .58 + p.z.null0 / 100; A.gruppe(s => { dreifuss(s, -.2, -.05, .74, 0); muffe(s, -.2, O + .012, -.05); querstange(s, -.23, .02, O + .012, -.028); ring(s, 'metall', .005, .0011, 0, O + .003, 0); dreifuss(s, .16, -.07, .7, .4); s.kasten('kbKoffer', .035, .36, .006, .07, null0 - .175, -.004); bild(s, 'rsFall', .035, .35, .07, null0 - .175, -.0006); s.kasten('spGrauguss', .11, .014, .01, .11, null0 - .1, -.03).kasten('spGrauguss', .11, .014, .01, .11, null0 - .28, -.03); for (let i = 0; i < 4; i++) stueck(s, -.42 + i * .05, .017, .12); });
      function stueck(s, x, y, z) { s.zyl('rsMessing', .0155, .026, x, y - .004, z, { n: 30 }).zyl('chrom', .002, .012, x, y + .015, z, { n: 10 }); }
      const f = A.gruppe(s => feder(s, 3), 0, O, 0), unten = A.gruppe(s => { s.kasten('rot', .088, .0013, .0013, .042, 0, .004).zyl('metall', .0011, .03, 0, -.014, 0, { n: 8 }); ring(s, 'metall', .004, .0008, 0, -.032, 0); });
      const lasten = reihe(5).slice(1).map(n => A.gruppe(s => { for (let i = 0; i < n; i++) stueck(s, 0, -.056 - i * .027, 0); }, 0, 0, 0, unten)), kiste = A.gruppe(s => { s.kasten('rsKiste', .082, .06, .06, 0, -.075, 0); for (const x of seiten) s.kasten('rsMessing', .007, .061, .061, x * .032, -.075, 0); bild(s, 'rsFrage', .036, .036, 0, -.075, .0309); s.zyl('metall', .0016, .014, 0, -.04, 0, { n: 8 }); });
      const boden = A.gruppe(s => { s.kasten('rsMessing', .2, .001, .06, -.345, .0006, .12); });
      A.zeige = z => { const y = O - .02 - L - z.s; f.scale.y = (O - y) / (L + .003); unten.position.set(0, y, 0); lasten.forEach((m, i) => { m.visible = z.last === i + 1; }); z.last === 5 ? kiste.position.set(0, y, 0) : kiste.position.set(-.3, .105, .06); boden.visible = true; };
    } },
  // ---------------------------------------------------------------- A313, Level 2: Kräftegleichgewicht am Knoten
  r3132: { zettel: [.55, -.08, -.25], blick: [.04, .4, 0, 1.36, .76, 0, .08], blicke: ['Aufbau', 'Winkelscheibe'], details: [[0, .3, 0, .36, .27, 0, .005]], start: { l: 30, r: 45 },
    felder: (p, z) => [regler(p, 'Winkel links α', 'l', 20, 65, 1, '°'), regler(p, 'Winkel rechts β', 'r', 20, 65, 1, '°'), werte(['Kraftmesser links', () => zahl(seilkraefte(z.F, z.l, z.r)[0], 2) + ' N'], ['Kraftmesser rechts', () => zahl(seilkraefte(z.F, z.l, z.r)[1], 2) + ' N'])],
    zeile: z => { const [a, b] = seilkraefte(z.F, z.l, z.r); return [zahl(z.l, 0), zahl(a, 2), zahl(z.r, 0), zahl(b, 2)]; },
    bau(A) {
      const K = .3, L = .43, N = 10, seite = v => { const st = A.gruppe(s => { dreifuss(s, 0, -.02, .76, v > 0 ? PI : 0); }), kl = A.gruppe(s => { muffe(s, 0, 0, -.02); s.zyl('chrom', .003, .04, 0, 0, .004, { ...tief, n: 12 }); }), H = A.gruppe(() => {}), kolben = A.gruppe(s => kraftmesser(s, N, 0, 'kolben'), 0, 0, 0, H); A.gruppe(s => kraftmesser(s, N, 0, 'huelse'), 0, 0, 0, H); const f = A.gruppe(s => { s.basis = new THREE.Matrix4().makeTranslation(0, .028, 0); kmfeder(s, N, 0); s.basis = new THREE.Matrix4(); }, 0, -.028, 0, H), faden = A.draht('#f4f2ea', .0009);
        return (w, F) => { const x = v * L * sin(w), y = K + L * cos(w), l = -hakenBei(N, F); st.position.x = x; kl.position.set(x, y, 0); H.position.set(x, y, .022); H.rotation.z = -v * w; kolben.position.y = -KM.weg * F / N; f.scale.y = 1 + KM.weg * F / N / .017; faden([x - v * sin(w) * l, y - cos(w) * l, .022], [0, K, .022]); }; };
      A.gruppe(s => { tonnenfuss(s, 0, -.12, K); s.zyl('chrom', .004, .11, 0, K, -.06, { ...tief, n: 14 }).zyl('hellgrau', .121, .004, 0, K, -.003, { ...tief, n: 60 }).dazu('rsWinkel', new THREE.CircleGeometry(.12, 60), 0, K, 0); ring(s, 'metall', .006, .0012, 0, K, .022); });
      const lot = A.draht('#f4f2ea', .0009), stein = A.gruppe(s => { const g = new THREE.IcosahedronGeometry(.046, 1), q = g.attributes.position; for (let i = 0; i < q.count; i++) { const k = 1 + .16 * sin(q.getX(i) * 97 + q.getY(i) * 61 + q.getZ(i) * 43); q.setXYZ(i, q.getX(i) * k * 1.15, q.getY(i) * k * .85, q.getZ(i) * k); } g.computeVertexNormals(); s.dazu('rsStein', g, 0, 0, 0); ring(s, 'metall', .005, .001, 0, .045, 0); }, 0, K - .19, .022), a = seite(-1), b = seite(1);
      lot([0, K, .022], [0, K - .145, .022]); A.zeige = z => { const [F1, F2] = seilkraefte(z.F, z.l, z.r); a(z.l * GRAD, F1); b(z.r * GRAD, F2); stein.visible = true; };
    } },
  // ---------------------------------------------------------------- A313, Level 3: Kraft auf einen Leiterrahmen
  r3133: { zettel: [.2, .2, -.06], strom: [[-.42, -.16], [.4, -.1]], blick: [0, .22, 0, 1.3, .62, 0, .16], blicke: ['Aufbau', 'Magnet'], details: [[0, .13, .02, .3, .22, .1, .16]], start: { an: false, I: 1, um: 0 },
    felder: p => [ein(p, 'Strom einschalten', 'Strom ausschalten'), regler(p, 'Stromstärke I', 'I', 0, 5, .1, 'A', 1), wahl(p, 'Anschluss', 'um', ['normal', 'umgepolt']), werte(['Kraftsensor', () => zahl(kraftmN(p.z), 0) + ' mN'])], zeile: z => [zahl(z.an ? z.I * (z.um ? -1 : 1) : 0, 1), zahl(kraftmN(z), 0)],
    bau(A) {
      const N = A.labor(-.42, -.08), d = cassyanzeige(A, 'Kraft F', 'mN', .47, .0, -.35), w = .75, dreh = (x, y, z) => [x * cos(w) + z * sin(w), y, -x * sin(w) + z * cos(w)], m = A.gruppe(s => { s.basis = new THREE.Matrix4().makeRotationY(w); hufeisen(s, .05, .1, .06, .02); });
      A.gruppe(s => { dreifuss(s, .13, -.13, .5, .6); muffe(s, .13, .44, -.13); s.zyl('chrom', .0045, .19, .065, .44, -.065, { rz: PI / 2, ry: 0, n: 14 }); });
      A.gruppe(s => { lage(s, [0, .43, 0], [0, 0, -PI / 2], q => lage(q, [.036, -.019, 0], [0, 0, 0], r => MODELLE.ggKraftlang.baue(r, 0))); A.legen(s, 'schwarz', [0, .45, .07], [[.12, .3, .0], [.33, .04, -.16]], d.fuehler, .0024); });
      const r = A.gruppe(s => { const k = i => .0009 * i, P = i => [[-.0012, 0, -RAHMEN.s / 2 - k(i)], [-.0012, 0, RAHMEN.s / 2 + k(i)], [-.0012, .26, RAHMEN.s / 2 + k(i)], [-.0012, .26, -RAHMEN.s / 2 - k(i)], [-.0012, 0, -RAHMEN.s / 2 - k(i)]].map(q => dreh(q[0] + (i % 3) * .0012, q[1] + k(i % 4), q[2])); for (let i = 0; i < 5; i++) s.rohr('kupfer', P(i), .0006, 5, false); s.rohr('metall', [dreh(0, .262, -.025), [0, .285, 0], dreh(0, .262, .025)], .0008, 6); }, 0, .078, 0);
      A.kabel('rsKabelrot', N.ort('plus'), [[-.3, .12, .1], [-.12, .3, .06]], dreh(0, .334, .025), .0015); A.kabel('blau', N.ort('minus'), [[-.3, .1, .06], [-.14, .3, -.04]], dreh(0, .334, -.025), .0015);
      A.zeige = z => { N.zeige(true, z.an ? z.I * .8 : 0, z.an ? z.I : 0); d(zahl(kraftmN(z), 0)); r.position.y = .078 - (z.an ? (z.um ? -1 : 1) * leiterkraft(z.B, z.I) * .002 : 0); m.visible = true; };
    } },
  // ---------------------------------------------------------------- A315, Level 1: Ohmsches Gesetz
  r3151: { zettel: [.18, -.24, 0], strom: [[-.42, -.16], [.36, -.08]], blick: [0, .15, .02, 1.24, .5, 0, .28], blicke: ['Aufbau', 'Messgerät'], details: [[.36, .05, .05, .24, .15, 0, .12]], start: { an: false, U: 4 },
    felder: (p, z) => [ein(p, 'Netzgerät einschalten', 'Netzgerät ausschalten'), regler(p, 'Spannung U', 'U', 0, 20, .5, 'V', 1), werte(['Stromstärke I', () => z.an ? zahl(z.U / z.R, 2) + ' mA' : '0,00 mA'])], zeile: z => [zahl(z.U, 1), zahl(z.U / z.R, 2)], gesperrt: z => !z.an,
    bau(A) {
      const N = A.labor(-.42, -.08), d = multimeter(A, 'mA', .36, .02, -.1); A.gruppe(s => { s.kasten('anthrazit', .13, .05, .09, 0, .026, .04); bild(s, 'rsFrage', .038, .038, 0, .026, .0856); for (const v of seiten) s.zyl(v > 0 ? 'schwarz' : 'rot', .007, .014, v * .045, .057, .04, { n: 20 }); });
      A.kabel('rsKabelrot', N.ort('plus'), [[-.24, .02, .16], [-.12, .1, .08]], [-.045, .07, .04]); A.kabel('schwarz', [.045, .07, .04], [[.13, .1, .1], [.22, .02, .16]], d.buchse(1)); A.kabel('blau', d.buchse(-1), [[.2, .006, .21], [-.1, .005, .22], [-.3, .02, .17]], N.ort('minus')); A.zeige = z => { N.zeige(true, z.an ? z.U : 0, z.an ? z.U / z.R / 1000 : 0); d(zahl(z.an ? z.U / z.R : 0, 2)); };
    } },
  // ---------------------------------------------------------------- A315, Level 2: Innenwiderstand
  r3152: { zettel: [.16, -.27, 0], strom: [[-.2, -.12], [.4, -.12]], blick: [.05, .13, .02, 1.24, .46, 0, .3], blicke: ['Aufbau', 'Messgeräte'], details: [[.1, .06, .02, .72, .2, 0, .2]], start: { last: 0 },
    felder: (p, z) => [wahl(p, 'Verbraucher', 'last', ['keiner', '100 Ω', '47 Ω', '22 Ω', '10 Ω', '4,7 Ω']), werte(['Spannung an der Batterie', () => zahl(klemmen(z.U0, z.Ri, LAST[z.last]).U, 2) + ' V'], ['Stromstärke', () => zahl(klemmen(z.U0, z.Ri, LAST[z.last]).I, 3) + ' A'])],
    zeile: z => { const q = klemmen(z.U0, z.Ri, LAST[z.last]); return [z.last ? zahl(LAST[z.last], z.last === 5 ? 1 : 0) + ' Ω' : 'keiner', zahl(q.U, 2), zahl(q.I, 3)]; },
    bau(A) {
      const V = multimeter(A, 'V', -.2, .0), I = multimeter(A, 'A', .4, .0, -.1); A.gruppe(s => { s.kasten('laborblau', .1, .11, .036, -.45, .056, .02); bild(s, 'rsBatterie', .096, .106, -.45, .056, .0386); for (const v of seiten) s.kasten('rsMessing', .014, .0008, .03, -.45 + v * .026, .112, .024, .3, 0, 0); s.kasten('anthrazit', .15, .06, .1, .1, .031, .02); bild(s, 'rsVerbraucher', .13, .0279, .1, .018, .0706); for (const v of seiten) s.zyl(v > 0 ? 'schwarz' : 'rot', .006, .012, .1 + v * .055, .066, -.01, { n: 18 }); s.zyl('schwarz', .017, .014, .1, .068, .03, { n: 30 }); });
      const strich = A.gruppe(s => s.kasten('papier', .003, .0012, .015, 0, 0, -.008), .1, .0755, .03), D = A.screen(.1, .044, .0709, .07, .018, true), P = [-.476, .118, .03], M = [-.424, .118, .03];
      A.kabel('rsKabelrot', P, [[-.48, .17, .06], [-.36, .1, .1], [-.28, .02, .1]], V.buchse(-1), .0018); A.kabel('blau', M, [[-.4, .17, .05], [-.3, .08, .08], [-.17, .02, .1]], V.buchse(1), .0018); A.kabel('rsKabelrot', P, [[-.44, .2, -.06], [-.1, .16, -.16], [.02, .1, -.08]], [.045, .074, -.01], .0018); A.kabel('schwarz', [.155, .074, -.01], [[.22, .1, .06], [.32, .02, .1]], I.buchse(-1), .0018); A.kabel('blau', I.buchse(1), [[.42, .006, .14], [.0, .005, .17], [-.36, .01, .12], [-.41, .1, .07]], M, .0018);
      A.zeige = z => { const q = klemmen(z.U0, z.Ri, LAST[z.last]); V(zahl(q.U, 2)); I(zahl(q.I, 3)); strich.rotation.y = 1.2 - z.last * .48; D(z.last ? zahl(LAST[z.last], z.last === 5 ? 1 : 0) : 'offen'); };
    } },
  // ---------------------------------------------------------------- A315, Level 3: Entladung eines Kondensators
  r3153: { zettel: [.22, -.25, 0], strom: [[-.42, -.16], [.34, -.12]], blick: [0, .16, .02, 1.28, .52, 0, .26], blicke: ['Aufbau', 'Anzeigen'], details: [[.42, .06, .0, .5, .2, 0, .18]], start: { lade: false, U: 0, t: 0, fest: null },
    felder: (p, z) => [tasten(um(p, 'lade', 'Laden', 'Entladen', an => { if (!an) { z.t = 0; z.lauf = true; } else z.lauf = false; z.fest = null; }, true), knopf(() => z.fest ? 'Anzeigen weiterlaufen lassen' : 'Anzeigen festhalten', () => { z.fest = z.fest ? null : [z.t, z.U]; }, false, () => !z.lauf)), werte(['Stoppuhr', () => zahl((z.fest || [z.t])[0], 1) + ' s'], ['Spannung am Kondensator', () => zahl(z.fest ? z.fest[1] : z.U, 2) + ' V'])],
    zeile: z => [zahl((z.fest || [z.t])[0], 1), zahl(z.fest ? z.fest[1] : z.U, 2)], gesperrt: z => !z.lauf,
    takt(z, dt) { const soll = z.lade ? 10 : 0, tau = z.lade ? .35 : RC * z.C / 1000; z.U = soll + (z.U - soll) * exp(-dt / tau); if (z.lauf && !z.lade) z.t += dt; },
    bau(A) {
      const N = A.labor(-.42, -.08), V = multimeter(A, 'V', .28, .02), u = stoppuhr(A, .5, -.06, -.2); A.gruppe(s => { s.zyl('rsElko', .036, .1, .06, .056, -.02, { n: 40 }).zyl('schwarz', .037, .008, .06, .109, -.02, { n: 40 }).zyl('alu', .034, .004, .06, .003, -.02, { n: 40 }); for (const v of seiten) s.zyl('chrom', .004, .016, .06 + v * .014, .12, -.02, { n: 14 }); s.kasten('anthrazit', .1, .035, .06, -.14, .019, .06).kasten('hellgrau', .11, .03, .05, .1, .016, .14); bild(s, 'rsVorwid', .1, .026, .1, .016, .1656); for (const v of seiten) buchse(s, v > 0 ? 'schwarz' : 'rot', -.14 + v * .035, .02, .09); });
      const hebel = A.gruppe(s => s.kasten('chrom', .006, .034, .006, 0, .017, 0).zyl('rot', .007, .012, 0, .036, 0, { n: 18 }), -.14, .034, .06), a = [.046, .13, -.02], b = [.074, .13, -.02];
      A.kabel('rsKabelrot', N.ort('plus'), [[-.3, .02, .1], [-.22, .02, .14]], [-.175, .02, .098], .0018); A.kabel('rsKabelrot', [-.105, .02, .098], [[-.07, .06, .1], [.0, .16, .03]], a, .0018); A.kabel('blau', b, [[.1, .17, -.08], [-.1, .06, -.15], [-.26, .02, -.02], [-.31, .02, .08]], N.ort('minus'), .0018); A.kabel('rsKabelrot', a, [[.06, .19, .0], [.2, .1, .08]], V.buchse(-1), .0018); A.kabel('blau', b, [[.12, .19, .0], [.28, .1, .09]], V.buchse(1), .0018); A.kabel('gelb', [-.14, .02, .098], [[-.08, .006, .18]], [.044, .016, .14], .0018); A.kabel('gelb', [.156, .016, .14], [[.18, .05, .1], [.12, .15, .02]], b, .0018);
      A.zeige = z => { const q = z.fest || [z.t, z.U]; N.zeige(true, 10, z.lade ? min(.5, (10 - z.U) / 20) : 0); V(zahl(q[1], 2)); u(zahl(q[0], 1)); hebel.rotation.z = z.lade ? .45 : -.45; };
    } },
  // ---------------------------------------------------------------- A316, Level 2: Luftsäule über Wasser
  r3162: { zettel: [.2, .2, -.08], strom: [[-.42, -.1], [.4, -.1]], blick: [0, .5, 0, 1.2, 1.1, 0, .06], blicke: ['Aufbau', 'Wasserspiegel'], details: [z => [-.02, .9 - z.L / 100, .02, .2, .15, 0, .03]], start: { an: false, L: 8, t: 0 },
    felder: p => [ein(p, 'Ton einschalten', 'Ton ausschalten'), regler(p, 'Länge der Luftsäule L', 'L', 4, 84, .2, 'cm', 1), werte(['Messmikrofon', () => zahl(pegel(p.z), 0) + ' mV'])], zeile: z => [zahl(z.L, 1), zahl(pegel(z), 0)], gesperrt: z => !z.an, ton: z => z.an ? [.012 + .1 * mitklang(z.L / 100, z.f), z.f] : null, takt(z, dt) { z.t += dt; },
    bau(A) {
      const O = .9, x = -.05, d = multimeter(A, 'mV', -.42, .06, .15, true); A.gruppe(s => { dreifuss(s, x - .1, -.1, 1.0, .3); for (const y of [.2, .7]) { muffe(s, x - .1, y, -.1); s.zyl('chrom', .004, .14, x - .05, y, -.05, { rz: PI / 2, ry: -PI / 4, n: 12 }); ring(s, 'spGrauguss', .029, .003, x, y, 0, PI / 2, 0); } s.zyl('rsGlas', .025, O - .03, x, .03 + (O - .03) / 2, 0, { n: 40, offen: true }).zyl('schwarz', .03, .024, x, .024, 0, { n: 36 }).zyl('schwarz', .05, .012, x, .006, 0, { n: 40 }); s.kasten('kbKoffer', .034, .86, .006, x + .052, O - .425, -.004); bild(s, 'rsRohr', .0333, .85, x + .052, O - .425, -.0006); muffe(s, x - .1, .965, -.1); s.zyl('chrom', .004, .14, x - .05, .965, -.05, { rz: PI / 2, ry: -PI / 4, n: 12 }).zyl('anthrazit', .036, .03, x, .965, 0, { n: 40 }).zyl('schwarz', .034, .004, x, .948, 0, { n: 40, r2: .02 }); dreifuss(s, x + .22, -.08, .98, 1); lage(s, [x - .093, .918, .012], [0, 0, 0], sonde); s.kasten('spGrauguss', .016, .02, .03, x - .1, .918, -.006).zyl('chrom', .0035, .1, x - .1, .918, -.05, { ...tief, n: 14 }); lage(s, [-.22, 0, .15], [0, 0, 0], verstaerker); A.legen(s, 'schwarz', [x - .167, .918, .012], [[-.3, .8, .05], [-.32, .3, .12], [-.27, .04, .14]], [-.282, .013, .15], .0018); });
      const G = generator(A, .36, -.03, -.15), mik = a => [-.253 + a * .0095, .013, .182]; G.zeige('----'); A.kabel('rot', mik(1), [[-.24, .006, .24], [-.34, .005, .24]], d.buchse(1), .0018); A.kabel('blau', mik(-1), [[-.27, .005, .25], [-.38, .005, .26]], d.buchse(-1), .0018); for (const [m, a] of [['rot', 1], ['blau', -1]]) A.kabel(m, G.buchse(a), [[.32 + a * .01, .02, .2], [.27, .3, .1], [.12, .8, .0]], [x + .034, .966, a * .008], .0018);
      const saeule = A.gruppe(s => s.zyl('rsWasser', .0238, 1, 0, .5, 0, { n: 36 }), x, .036, 0), spiegel = A.eben(new THREE.CircleGeometry(.0238, 36).rotateX(-PI / 2), leuchten({ color: '#8fd4f7', opacity: .55 }), x, 0, 0), gefaess = A.gruppe(s => { s.zyl('rsGlas', .034, .12, 0, 0, 0, { n: 36, offen: true }).zyl('rsGlas', .034, .003, 0, -.06, 0, { n: 36 }).zyl('rsWasser', .032, .06, 0, -.03, 0, { n: 36 }); ring(s, 'spGrauguss', .037, .0035, 0, -.02, 0, PI / 2, 0); s.zyl('chrom', .004, .08, 0, -.02, -.05, { ...tief, n: 12 }); muffe(s, 0, -.02, -.08); }, x + .22, 0, 0), schlauch = A.schnur('rsWasser', .0045), strich = A.gruppe(s => s.kasten('rot', .1, .0011, .0011, x + .03, 0, .027));
      const wellen = reihe(3).map(() => A.eben(new THREE.RingGeometry(.9, 1, 40).rotateX(-PI / 2), leuchten({ color: '#ffd069', side: THREE.DoubleSide }), x, O + .02, 0));
      A.zeige = z => { const y = O - z.L / 100, m = z.an ? mitklang(z.L / 100, z.f) : 0; saeule.scale.y = y - .036; spiegel.position.y = y + .0004; strich.position.y = y; gefaess.position.y = max(.066, y); schlauch([x + .22, gefaess.position.y - .062, 0], [x + .2, .012, .03], [x + .1, .008, .04], [x + .03, .02, 0]); d(zahl(pegel(z), 1)); wellen.forEach((r, i) => { const q = (z.t * .9 + i / 3) % 1; r.visible = z.an; r.scale.setScalar(.026 + q * .09 * (.35 + m)); r.position.y = O + .012 + q * .03; r.material.opacity = (1 - q) * (.12 + .75 * m); }); };
    } },
  // ---------------------------------------------------------------- A316, Level 3: Beugung am Gitter
  r3163: { zettel: [.44, .12, -.45], strom: [[-.55, -.08]], blick: [0, .34, 0, 1.34, .74, -.42, .12], blicke: ['Aufbau', 'Schirm'], details: [z => [-.36 + z.e / 100, .34 + z.x / 200, 0, .34, .4, -1.2, .06]], start: { an: false, e: 45, x: 5 },
    felder: p => [ein(p, 'Laser einschalten', 'Laser ausschalten'), regler(p, 'Abstand Gitter zum Schirm e', 'e', 30, 60, 1, 'cm'), regler(p, 'Marke auf dem Schirm x', 'x', 0, 30, .1, 'cm', 1)], zeile: z => [zahl(z.e, 0), zahl(z.x, 1)], gesperrt: z => !z.an,
    bau(A) {
      const X = -.36, Y = .34, H = .62; A.gruppe(s => { tonnenfuss(s, -.55, 0, Y - .02); s.kasten('anthrazit', .13, .04, .045, -.55, Y, 0).zyl('chrom', .007, .008, -.482, Y, 0, { ...quer, n: 20 }); tonnenfuss(s, X, 0, Y - .03); for (const v of seiten) s.kasten('schwarz', .004, .056, .008, X, Y, v * .024).kasten('schwarz', .004, .008, .056, X, Y + v * .024, 0); s.kasten('rsGlas', .0016, .042, .042, X, Y, 0).kasten('kbKoffer', .72, .004, .03, .0, .0022, .1); bild(s, 'rsMass', .7, .022, X + .35, .0045, .1, -PI / 2); });
      const schirm = A.gruppe(s => { s.kasten('spWeiss', .006, H, .2, 0, Y, 0).dazu('rsSchirm', new THREE.PlaneGeometry(.13, H), -.0034, Y, .03, 0, -PI / 2, 0); for (const v of seiten) s.kasten('spGrauguss', .09, .016, .02, 0, .008, v * .08).kasten('spGrauguss', .012, .06, .016, .008, .03, v * .08); }), marke = A.gruppe(s => s.kasten('blau', .003, .0012, .2, 0, 0, 0).kasten('blau', .014, .014, .014, 0, 0, .107)), k = [0, 1, -1, 2, -2], strahlen = k.map(() => A.draht('#ff3a2a', .0011)), flecken = k.map(() => A.punkt(.075, '#ff5a45', 0, 0, 0)), rein = A.draht('#ff3a2a', .0014);
      strahlen.forEach((_, i) => { flecken[i].material.opacity = i ? i > 2 ? .5 : .85 : 1; }); A.zeige = z => { const e = z.e / 100; schirm.position.x = X + e; marke.position.set(X + e - .006, Y + z.x / 100, -.0); rein([-.478, Y, 0], [X, Y, 0], z.an); k.forEach((n, i) => { const h = n ? maximum(z.g, e, abs(n)) : 0, da = z.an && h !== null && h < H / 2 - .005; strahlen[i]([X, Y, 0], [X + e - .004, Y + Math.sign(n) * (h || 0), 0], da); flecken[i].visible = da; if (da) flecken[i].position.set(X + e - .008, Y + Math.sign(n) * h, 0); }); };
    } },
};
const kraftmN = z => z.null0 + (z.an ? (z.um ? -1 : 1) * leiterkraft(z.B, z.I) * 1000 : 0), pegel = z => z.an ? 2 + 300 * Math.sqrt(mitklang(z.L / 100, z.f)) : 2; // Spannung des Messmikrofons in mV
export const szene = id => SZENEN[id];

// ---------------------------------------------------------------- Der Platz
export class Raetselplatz extends Lichtplatz {
  // ort: { x, y, z, w } der Tischmitte, w zeigt mit +z zum Betrachter
  constructor(app, raum, aufgabe, ort) {
    super(); const V = SZENEN[aufgabe.id]; Object.assign(this, { app, aufgabe, V, raetsel: true, titel: aufgabe.titel, kurz: aufgabe.titel, extra: null, einzeln: [], griffe: [], nah: 0, liste: [], key: 'raetsel' }); this.t = { raum, ort: { g: ort.w }, u: [], draussen: true };
    this.z = { ...structuredClone(V.start), ...aufgabe.wuerfle(Math.random) }; this.wissen = `<li>${aufgabe.merk}</li>`;
    const g = this.innen = new THREE.Group(), k = this.koerper = { userData: { netze: [] } }; g.position.set(ort.x, ort.y, ort.z); g.rotation.y = ort.w; gruppe(app.welt, raum).add(g); g.updateWorldMatrix(true, true);
    const W = werkbank(g, k, raum), A = this.A = ausruesten(station(W, this)); if (V.strom) this.netz(A, V.strom); this.karte(A, ...V.zettel); V.bau(A, this); A.zeige(this.z, 0, this);
    this.felder = [this.sicht([...V.blicke, 'Zettel']), ...V.felder(this, this.z), ...this.notizen(aufgabe.spalten, () => V.zeile(this.z), () => !!V.gesperrt?.(this.z))];
    // Im Raum: ein Griff über dem ganzen Aufbau. Ist das Bedienfeld offen, gibt er den Weg zu den Geräten frei
    const [mx, my, , b, h] = V.blick, m = this.griffAussen = new THREE.Mesh(new THREE.BoxGeometry(min(b, 1.3), min(h, 1), .5)); m.visible = false; m.position.set(mx, my, 0); m.userData.aktion = { get raeume() { return app.geraeteplatz.offen ? [] : [raum]; }, reichweite: 3, text: () => 'Versuchsplatz öffnen', tun: () => app.geraeteplatz.oeffne(this) }; g.add(m); app.griffe.push(m);
  }
  get wert() { return this.z.wert; }
  get offen() { return this.app.geraeteplatz.geraet === this; }
  blick() { const V = this.V, [x, z, w] = V.zettel, b = this.nah ? V.details[this.nah - 1] || [x, .076, z, .25, .18, w, .22] : V.blick; return this.ausschnitt(...typeof b === 'function' ? b(this.z) : b); }
  tipp() { return this.aufgabe.schritte[0]; }
  geoeffnet() { this.meldeGriffe(true); }
  geschlossen() { this.meldeGriffe(false); this.nah = 0; dauerton(0, 0, this.key); }
  schritt(dt) { const V = this.V, z = this.z; V.takt?.(z, min(dt, .1), this); this.A.zeige(z, dt, this); if (V.ton) { const t = this.offen && V.ton(z); t ? dauerton(...t, this.key) : dauerton(0, 0, this.key); } return this.offen || !!z.lauf || !!z.an || (z.flug ?? null) !== null && z.ziel === null; }
  // Merkzettel mit den Formeln, wie ein Tischkärtchen aufgestellt
  karte(A, x, z, w) {
    const Z = this.aufgabe.zettel, tex = leinwand(840, 600, (g, b, h) => { g.fillStyle = '#fffdf2'; g.fillRect(0, 0, b, h); g.fillStyle = '#6a93b0'; g.fillRect(0, 0, b, 26); const l = min(86, 470 / Z.length); Z.forEach((t, i) => { // v_y, F_oben: tiefgestellt
      const T = t.split(/_(\p{L}+)/u), breite = px => T.reduce((n, q, j) => { g.font = `700 ${j % 2 ? px * .68 : px}px Arial`; return n + g.measureText(q).width; }, 0); let px = 68; while (breite(px) > b - 70) px--; g.fillStyle = '#1d2733'; g.textBaseline = 'middle'; g.textAlign = 'left'; const y = h / 2 + 12 + (i - (Z.length - 1) / 2) * l * 1.25; let x = 38; T.forEach((q, j) => { g.font = `700 ${j % 2 ? px * .68 : px}px Arial`; g.fillText(q, x, y + (j % 2 ? px * .24 : 0)); x += g.measureText(q).width; }); }); });
    const g = A.gruppe(s => s.kasten('rsPapier', .214, .154, .0012, 0, .074, -.0012, -.22).kasten('rsPapier', .214, .154, .0012, 0, .074, -.036, .22), x, 0, z); g.rotation.y = w; const n = A.eben(new THREE.PlaneGeometry(.21, .15), texturMat(tex, this.raum, { roughness: .9 }), 0, .074, -.0002, g); n.rotation.x = -.22; n.renderOrder = 0;
  }
  netz(A, geraete) { A.leiste(...geraete); A.gruppe(s => s.rohr('schwarz', [[.052, .018, -.194], [.1, .008, -.2], [.16, .005, -.27], [.18, .0, -.37], [.19, -.2, -.385], [.2, -.62, -.4], [.28, -.745, -.46], [.5, -.747, -.5]], .0034, 7)); }
  weg() { const G = this.app.griffe; if (this.offen) this.app.geraeteplatz.schliesse(); this.meldeGriffe(false); const i = G.indexOf(this.griffAussen); if (i >= 0) G.splice(i, 1); dauerton(0, 0, this.key); this.innen.removeFromParent(); this.innen.traverse(n => n.geometry?.dispose?.()); }
}
