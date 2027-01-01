// Zwei große Versuche im Flur vor A314 mit den rollbaren Stühlen: Kräfte addieren mit zwei Seilen und Abstoßen auf zwei Stühlen.
// Mitspieler sind Gliederpuppen. Gerechnet wird mit F = m · a, der Rollwiderstand der Stühle ist angenommen.
import * as THREE from 'three';
import { knopf, tasten } from './messgeraete.js';
import { werte } from './laborplatz.js';
import { regler, wahl } from './sammlungsplatz.js';
import { zahl, klemm } from './versuchsaufbau.js';
import { baueArt } from './moebel.js';
import { tabelle } from './bodenplatz.js';
import { F, stoff, diagramm, bogen, weich } from './buehne.js';
import { puppe, BODEN, GRAD, metall } from './grosshilfe.js';
import { GERAEUSCH as Ton } from './ton.js';

const { PI, sin, cos, sqrt, abs, min, max, atan2, hypot, round } = Math;
// ================================================================ Rechnung
export const STUHL = { m: 9, roll: .025, g: 9.81 };                             // Masse des Stuhls in kg, Rollreibungszahl (angenommen)
export const summe = (F1, F2, a, b) => { const x = F1 * cos(a * GRAD) + F2 * cos(b * GRAD), z = -F1 * sin(a * GRAD) + F2 * sin(b * GRAD); return { x, z, F: hypot(x, z), w: atan2(-z, x) / GRAD }; }; // a nach links, b nach rechts von der Blickrichtung
export const beschleunigung = (Fr, m) => max(0, Fr - STUHL.roll * m * STUHL.g) / m;
// Abstoßen: gleiche Kraft auf beide, bis die Arme gestreckt sind. Rückgabe: [Dauer, Tempo 1, Tempo 2]
export const ARM = .42;
export const abstoss = (K, m1, m2) => { const t = min(.5, sqrt(2 * ARM / (K / m1 + K / m2))); return [t, K * t / m1, K * t / m2]; };

const stuhl = (W, p, ziel) => W.gruppe(s => baueArt(s, { art: 'drehstuhl' }, 'FLUR', ziel, 'drehstuhl'), 0, 0, 0, ziel);
const sitzt = (P, v, { haende, neige = 0, kopf = 0, hoch = 0 }) => P.setze({ hueft: [0, .61, .02], neige, kopf, haende, fuesse: [1, -1].map(s => [s * .12, .1 + .17 * hoch, .44 + .1 * hoch, -.25 * hoch]), knie: [0, 1, .35] });

// ================================================================ 1 · Kräfte addieren
const SEIL = 1.55;
const kraefte = {
  dunkel: false, frei: true, schimmer: 0, start: { F1: 80, F2: 80, a: 35, b: 35, m: 60, hoch: 0, lage: 'steht', x: 0, z: 0, v: 0, t: 0, weg: 0, t1: 0, par: 1, zahlen: 0, liste: [], gang: 0, fuss: 0 },
  blicke: [['Alle drei', .4, -.5, 0, 4, 2.2, -.2, .44], ['Von oben', z => [z.x + .45, -.35, z.z, 2.9, 2.2, 0, .95]], ['Über die Schulter', z => [z.x + .4, -.45, z.z, 2.4, 1.3, -PI / 2, .35]]],
  felder: p => [tasten(knopf(() => p.z.lage === 'steht' ? 'Füße hoch!' : 'Zurück an den Start', () => heb(p), true)), regler(p, 'Kraft am linken Seil F_1', 'F1', 0, 150, 5, 'N', 0, () => halt(p.z)), regler(p, 'Kraft am rechten Seil F_2', 'F2', 0, 150, 5, 'N', 0, () => halt(p.z)), regler(p, 'Winkel des linken Seils', 'a', 0, 90, 5, '°', 0, () => halt(p.z)), regler(p, 'Winkel des rechten Seils', 'b', 0, 90, 5, '°', 0, () => halt(p.z)), regler(p, 'Masse auf dem Stuhl', 'm', 35, 90, 5, 'kg', 0, () => halt(p.z)),
    wahl(p, 'Kräfteparallelogramm', 'par', ['aus', 'an']), wahl(p, 'Werte an den Pfeilen', 'zahlen', ['aus', 'an']), werte(['Masse mit Stuhl', () => zahl(p.z.m + STUHL.m, 0) + ' kg'], ['Stoppuhr', () => zahl(p.z.t, 2) + ' s'], ['Zeit für den ersten Meter', () => p.z.t1 ? zahl(p.z.t1, 2) + ' s' : '…']),
    { art: 'bild', name: 'Messwerte', b: 340, h: 190, wenn: () => p.z.liste.length > 0, zeichne: (g, b, h) => tabelle(g, b, h, [['F₁ in N', 34], ['F₂ in N', 92], ['α + β', 150], ['m in kg', 208], ['t für 1 m', 280]], p.z.liste) }],
  tipp: z => z.lage === 'rollt' ? 'In welche Richtung rollt der Stuhl? Vergleiche mit dem roten Pfeil.' : z.liste.length === 0 ? 'Solange die Füße am Boden sind, hält die Reibung dagegen. Sage voraus, wohin es geht, und hebe dann die Füße.' : z.a + z.b > 150 ? 'Beide ziehen fast entgegengesetzt. Was bleibt von den Kräften übrig?' : z.F1 === z.F2 ? 'Verändere nur den Winkel. Wann ist die Gesamtkraft am größten?' : 'Ziehe ungleich stark. Zu welchem Seil neigt sich der rote Pfeil?',
  wissen: '<li><b>Kräfte haben eine Richtung</b> · Darum darf man sie nicht einfach zusammenzählen. Zweimal 80 N ergeben nur dann 160 N, wenn beide in dieselbe Richtung ziehen.</li><li><b>Parallelogramm</b> · Zeichne beide Kraftpfeile von einem Punkt aus und ergänze sie zum Parallelogramm. Die Diagonale ist die Gesamtkraft, man nennt sie resultierende Kraft.</li><li><b>Senkrecht zueinander</b> · Bei 90° hilft der Satz des Pythagoras: F² = F₁² + F₂².</li><li><b>Füße am Boden</b> · Die Haftreibung wirkt genau entgegen der resultierenden Kraft. Alle Kräfte zusammen sind null, der Stuhl bleibt stehen.</li><li><b>Füße hoch</b> · Jetzt fehlt die Gegenkraft. Der Stuhl wird in Richtung der resultierenden Kraft schneller: a = F : m.</li><li><b>So geht es im Flur</b> · Helm auf, nicht ruckartig ziehen, freie Bahn. Die Kraftmesser sitzen zwischen Seil und Hand.</li><li><b>Angenommen</b> · Die Helfer ziehen mit gleich bleibender Kraft und laufen mit. Der Stuhl hat 9 kg und eine Rollreibungszahl von 0,025.</li>',
  leer(an, z, p) { if (an) heb(p); },
  bau(A, p) {
    const W = p.werk(), M = A.gruppe(0, BODEN, 0); stuhl(W, p, M); const sitz = A.gruppe(0, 0, 0, M); M.rotation.y = PI / 2; const P = puppe(A, '#56B7E0', sitz, { haut: '#c99a76', hose: '#2f3d54', haar: '#2a1d16' }), H = ['#FDC300', '#48AE83'].map((f, i) => puppe(A, f, A.gruppe(0, BODEN, 0), { haut: ['#e3bd9c', '#8d5f43'][i], hose: ['#39485f', '#5a4a3a'][i], haar: ['#6a4a2a', '#15110f'][i] })), helfer = H.map(h => h.g.parent); A.dreh([[.115, 0], [.118, .04], [.1, .09], [.05, .125], [0, .135]], '#e94362', 0, .03, -.01, P.kopf, { n: 30 });
    const seil = [0, 1].map(() => A.linie(2, '#f3ead2', .014)), km = [0, 1].map(i => { const g = A.gruppe(0, 0, 0); A.zyl(.022, .022, .2, stoff('#dfeef5', { deckt: .45, rand: 1 }), 0, 0, 0, g); const k = A.zyl(.016, .016, .05, i ? F.gruen : F.gelb, 0, 0, 0, g); A.zyl(.006, .006, .3, metall(), 0, 0, 0, g); return [g, k]; });
    const pf = [A.pfeil(F.gelb, .02), A.pfeil(F.gruen, .02), A.pfeil(F.rot, .03), A.pfeil('#c9d2dc', .02)], st = [0, 1].map(() => A.linie(2, '#dfe8ee', .009, { strich: .06 })), tx = [A.text('F₁', 0, 0, 0, .1, F.gelb), A.text('F₂', 0, 0, 0, .1, '#7fe0b4'), A.text('F', 0, 0, 0, .12, '#ff8da1'), A.text('Reibung', 0, 0, 0, .07, '#dfe8ee')];
    const band = A.linie(2, F.rot, .02), spur = A.linie(2, '#ffffff', .012, { strich: .1 }), kreuz = A.ring(.3, .008, '#ffffff', 0, BODEN + .006, 0); kreuz.rotation.x = PI / 2; band.an(false);
    [0, 1].forEach(i => p.fass(helfer[i], [.5, 1.7, .5], [0, .85, 0], () => p.z.lage === 'steht' ? 'Helfer an eine andere Stelle ziehen' : '', { ebene: [0, 1, 0, BODEN + .9], wenn: () => p.z.lage === 'steht', zieh: b => { const w = atan2(i ? b[2] : -b[2], b[0]) / GRAD; p.z[i ? 'b' : 'a'] = klemm(round(w / 5) * 5, 0, 90); }, lass: () => p.app.geraeteplatz.neu?.(true) })); p.fass(M, [.6, 1.4, .7], [0, .75, .1], () => p.z.lage === 'steht' ? 'Füße hoch!' : 'Zurück an den Start', {}, () => heb(p));
    const S = .0062, Y = .2;
    A.zeige = z => {
      M.position.set(z.x, BODEN, z.z); const Fn = [z.F1, z.F2], w = [-z.a, z.b].map(q => q * GRAD), lehn = z.v * .03; sitzt(P, 0, { neige: .05 - lehn, hoch: z.fuss, haende: [0, 1].map(i => { const q = i ? w[1] : w[0], s = i ? -1 : 1; return [s * .12 - .44 * sin(q), .97, .1 + .44 * cos(q)]; }) });
      helfer.forEach((h, i) => { const r = SEIL, q = w[i], X = z.x + .1 + r * cos(q), Z = z.z + r * sin(q), f = Fn[i] / 150, g = z.gang * 5 + i * 1.4, s = z.v > .02 ? .17 * min(1, z.v * 1.6) : 0; h.position.set(X, BODEN, Z); h.rotation.y = atan2(-cos(q), -sin(q)); H[i].setze({ hueft: [0, .87 - .05 * f, -.16 * f - .03], neige: -.3 * f, kopf: .2 * f, haende: [[.05, 1 - .05 * f, .4 - .1 * f], [-.05, .96 - .05 * f, .36 - .1 * f]], fuesse: [[.11, .1 + max(0, s * .5 * sin(g)), .2 * f + .06 + s * cos(g), -.1 * f], [-.11, .1 + max(0, -s * .5 * sin(g)), -.14 - s * cos(g), 0]] });
        const e = [z.x + .1 * cos(0) + .44 * cos(q) + 0 * i, BODEN + .97, z.z + (i ? .12 : -.12) + .44 * sin(q)], o = [X - .33 * cos(q), BODEN + .97 - .05 * f, Z - .33 * sin(q)]; seil[i].setze([e, o]); const [K, kk] = km[i], a = .62; K.position.set(...e.map((c, j) => c + (o[j] - c) * a)); K.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...o.map((c, j) => c - e[j])).normalize()); kk.position.y = -.07 + .13 * f; });
      const R = summe(z.F1, z.F2, z.a, z.b), o = [z.x, Y, z.z], spitz = (k, q) => [o[0] + k * S * cos(q), Y, o[2] + k * S * sin(q)], e1 = spitz(z.F1, w[0]), e2 = spitz(z.F2, w[1]), er = [o[0] + R.x * S, Y, o[2] + R.z * S]; pf[0](z.F1 > 0, o, e1); pf[1](z.F2 > 0, o, e2); pf[2](R.F > 2, o, er); st.forEach((l, i) => { l.an(!!z.par && z.F1 > 0 && z.F2 > 0); l.setze([i ? e2 : e1, er]); }); const steht = z.lage === 'steht'; pf[3](steht && R.F > 2, [o[0], BODEN + .06, o[2]], [o[0] - R.x * S, BODEN + .06, o[2] - R.z * S]); tx[3].an(steht && R.F > 12); tx[3].ort(o[0] - R.x * S * 1.12, BODEN + .15, o[2] - R.z * S * 1.12);
      const n = (t, k) => z.zahlen ? t + ' = ' + zahl(k, 0) + ' N' : t; tx[0].setze(n('F₁', z.F1)); tx[1].setze(n('F₂', z.F2)); tx[2].setze(n('F', R.F)); [e1, e2, er].forEach((e, i) => { tx[i].an([z.F1, z.F2, R.F][i] > 8); const l = hypot(e[0] - o[0], e[2] - o[2]) || 1; tx[i].ort(e[0] + .12 * (e[0] - o[0]) / l, Y + .1, e[2] + .12 * (e[2] - o[2]) / l); }); spur.an(z.weg > .05); spur.setze([[0, BODEN + .01, 0], [z.x, BODEN + .01, z.z]]);
    };
  },
  takt(z, dt, p) {
    z.fuss += ((z.lage === 'rollt' ? 1 : 0) - z.fuss) * min(1, dt * 9); if (z.lage !== 'rollt' && z.lage !== 'bremst') return abs(z.fuss) > .01;
    const R = summe(z.F1, z.F2, z.a, z.b), m = z.m + STUHL.m; if (z.lage === 'rollt') { z.v += beschleunigung(R.F, m) * dt; z.t += dt; if (z.t > 1.5 && !z.v) { z.lage = 'da'; p.melde('Die Kraft reicht nicht, um den Stuhl ins Rollen zu bringen.'); } } else z.v = max(0, z.v - 3.2 * dt); const s = z.v * dt; z.weg += s; z.gang += s; if (R.F > 0) { z.x += s * R.x / R.F; z.z += s * R.z / R.F; } if (!z.t1 && z.weg >= 1) { z.t1 = z.t; z.liste.push([zahl(z.F1, 0), zahl(z.F2, 0), zahl(z.a + z.b, 0) + '°', zahl(m, 0), zahl(z.t1, 2) + ' s']); if (z.liste.length > 7) z.liste.shift(); Ton.tick(1); } if (z.lage === 'rollt' && z.weg > 1.15) z.lage = 'bremst'; if (z.lage === 'bremst' && !z.v) z.lage = 'da'; return true;
  },
};
const halt = z => { Object.assign(z, { lage: 'steht', x: 0, z: 0, v: 0, t: 0, t1: 0, weg: 0, gang: 0 }); };
function heb(p) { const z = p.z; if (z.lage === 'steht') { z.lage = 'rollt'; Ton.rutscht(); } else halt(z); p.app.unruhe(1500); }

// ================================================================ 2 · Abstoßen auf zwei Stühlen
const ABSTAND = .5, WEIT = 2.75;                                                // halber Abstand der Stühle am Anfang, so weit dürfen sie rollen
const stossen = {
  dunkel: false, frei: true, schimmer: 0, start: { m1: 60, m2: 60, K: 120, wer: 0, lage: 'bereit', t: 0, x: [-ABSTAND, ABSTAND], v: [0, 0], v0: [0, 0], spur: [[], []], verl: [], liste: [], fuss: 0, arm: 0 },
  blicke: [['Beide Stühle', 0, -.75, 0, 5.6, 2, .12, .2], ['Von oben', 0, -.7, 0, 5.8, 2.4, 0, 1.25], ['Hände', 0, -.5, 0, 1.7, 1.15, .3, .15]],
  felder: p => [tasten(knopf(() => p.z.lage === 'bereit' ? 'Abstoßen' : 'Zurück an den Start', () => drueck(p), true)), regler(p, 'Masse links mit Stuhl', 'm1', 40, 110, 5, 'kg', 0, () => bereit(p.z)), regler(p, 'Masse rechts mit Stuhl', 'm2', 40, 110, 5, 'kg', 0, () => bereit(p.z)), regler(p, 'Kraft beim Abstoßen', 'K', 60, 200, 10, 'N', 0, () => bereit(p.z)), wahl(p, 'Wer drückt?', 'wer', ['beide', 'nur links', 'nur rechts'], () => bereit(p.z)),
    werte(['Tempo links', () => p.z.v0[0] ? zahl(p.z.v0[0], 2) + ' m/s' : '…'], ['Tempo rechts', () => p.z.v0[1] ? zahl(p.z.v0[1], 2) + ' m/s' : '…']),
    { art: 'bild', name: 'Geschwindigkeit, nach rechts positiv', b: 340, h: 170, zeichne: (g, b, h) => { const D = diagramm(g, b, h, [0, 4, 4, 't in s'], [-2, 2, 4, 'v in m/s']); D.zug([[0, 0], [4, 0]], '#7f93aa', 1, 4); D.zug(p.z.verl.map(q => [q[0], -q[1]]), F.cyan, 2.6); D.zug(p.z.verl.map(q => [q[0], q[2]]), F.rot, 2.6); } },
    { art: 'bild', name: 'Messwerte direkt nach dem Abstoßen', b: 340, h: 190, wenn: () => p.z.liste.length > 0, zeichne: (g, b, h) => tabelle(g, b, h, [['m₁ in kg', 40], ['v₁ in m/s', 116], ['m₂ in kg', 200], ['v₂ in m/s', 284]], p.z.liste) }],
  tipp: z => z.lage === 'bereit' ? z.liste.length ? z.wer ? 'Nur einer drückt. Bleibt der andere deshalb stehen, oder drückt er selbst mehr?' : 'Mache eine Seite doppelt so schwer. Was erwartest du?' : 'Beide sind gleich schwer. Wer wird schneller, wenn sie sich abstoßen?' : z.liste.length > 2 ? 'Multipliziere für jeden Versuch Masse und Tempo. Was fällt dir auf?' : 'Die Punkte am Boden zeigen den Ort alle 0,2 Sekunden.',
  wissen: '<li><b>Actio und reactio</b> · Wer drückt, wird selbst gleich stark zurückgedrückt. Beide Kräfte sind gleich groß und entgegengesetzt, sie wirken auf verschiedene Körper.</li><li><b>Nur einer drückt</b> · Das ist nicht möglich. Auch wenn nur links die Arme streckt, bewegen sich beide mit denselben Geschwindigkeiten.</li><li><b>Impuls</b> · p = m · v ist auf beiden Seiten gleich groß, nur die Richtung ist entgegengesetzt. Vorher war der Gesamtimpuls null, nachher ist er es auch.</li><li><b>Masse und Tempo</b> · Darum gilt v₁ : v₂ = m₂ : m₁. Doppelte Masse heißt halbes Tempo.</li><li><b>Energie</b> · Der Leichtere bekommt mehr Bewegungsenergie, denn er legt beim Drücken den längeren Weg zurück.</li><li><b>So geht es im Flur</b> · Freie Bahn nach beiden Seiten, Füße erst nach dem Abstoßen anheben, nicht kippeln.</li><li><b>Angenommen</b> · Gleich bleibende Kraft, bis die Arme gestreckt sind, Rollreibungszahl 0,025.</li>',
  leer(an, z, p) { if (an) drueck(p); },
  bau(A, p) {
    const W = p.werk(), farben = [['#56B7E0', '#c99a76', '#2a1d16'], ['#E94362', '#8d5f43', '#15110f']], L = [0, 1].map(i => { const M = A.gruppe(0, BODEN, 0); M.rotation.y = i ? -PI / 2 : PI / 2; stuhl(W, p, M); const P = puppe(A, farben[i][0], M, { haut: farben[i][1], haar: farben[i][2], hose: '#33415c' }); A.dreh([[.115, 0], [.118, .04], [.1, .09], [.05, .125], [0, .135]], '#e3e3e3', 0, .03, -.01, P.kopf, { n: 30 }); const ruck = A.gruppe(0, 0, 0, M); for (const k of [0, 1, 2, 3, 4]) A.kasten(.17, .05, .11, metall('#8d99a8'), 0, .16 + k * .054, -.03, ruck); p.fass(M, [.6, 1.4, .6], [0, .75, .05], () => p.z.lage === 'bereit' ? 'Abstoßen' : 'Zurück an den Start', {}, () => drueck(p)); return { M, P, ruck }; });
    const pf = [A.pfeil(F.gelb, .022), A.pfeil(F.gelb, .022)], pv = [A.pfeil(F.cyan, .02), A.pfeil(F.rot, .02)], tx = [0, 1].map(i => A.text('', 0, 0, 0, .1, i ? '#ff9fb0' : '#9fdcf7')), kt = A.text('gleiche Kraft', 0, .28, 0, .09, '#ffe27a'), pkt = A.wolke(60, .07, { farbe: '#ffffff' }); for (let i = -5; i <= 5; i++) { A.kasten(.012, .004, i % 2 ? .2 : .34, '#f2f2ea', i * .5, BODEN + .004, .52); if (i % 2 === 0) A.text(zahl(abs(i * .5), 0) + ' m', i * .5, BODEN + .06, .78, .075, '#e8eef4'); } A.kasten(5.2, .004, .02, '#f2f2ea', 0, BODEN + .004, .52);
    A.zeige = z => {
      const a = z.arm, zug = [z.wer !== 2, z.wer !== 1]; L.forEach(({ M, P, ruck }, i) => { const m = i ? z.m2 : z.m1, halb = (abs(z.x[1] - z.x[0]) / 2), h = z.lage === 'bereit' || z.lage === 'druck'; M.position.x = z.x[i]; const wb = sqrt(klemm(m - 9, 31, 101) / 62); P.g.scale.set(wb, .94 + .06 * wb, wb); const eigen = abs(z.x[i]), vor = h ? eigen - .035 : .3 + .25 * (1 - a), y = 1.0; sitzt(P, 0, { neige: h ? .1 - .16 * a : -.05, hoch: z.fuss, haende: [1, -1].map(s => [s * .15 / wb, y / (.94 + .06 * wb), vor / wb]) }); ruck.children.forEach((c, k) => { c.visible = m > 75 + k * 7; }); void halb; void zug; });
      const d = z.lage === 'druck', mitte = (z.x[0] + z.x[1]) / 2, l = z.K * .0042; pf[0](d, [mitte - .06, .06, 0], [mitte - .06 - l, .06, 0]); pf[1](d, [mitte + .06, .06, 0], [mitte + .06 + l, .06, 0]); kt.an(d); kt.ort(mitte, .28, 0); [0, 1].forEach(i => { const s = i ? 1 : -1, v = z.v[i], an = z.lage === 'rollt' && v > .03; pv[i](an, [z.x[i], .1, 0], [z.x[i] + s * v * .55, .1, 0]); tx[i].an(an); tx[i].setze('v'); tx[i].ort(z.x[i] + s * (v * .55 + .12), .12, 0); });
      let n = 0; z.spur.forEach((S, i) => S.forEach(x => { if (n < 60) pkt.setze(n++, x, BODEN + .03, .52, i ? F.rot : F.cyan, 1); })); pkt.fertig(n);
    };
  },
  takt(z, dt, p) {
    z.fuss += ((z.lage === 'rollt' ? 1 : 0) - z.fuss) * min(1, dt * 7); const M = [z.m1, z.m2], alt = z.t; if (z.lage === 'druck') { const [T, a, b] = abstoss(z.K, ...M), s = .35, h = dt * s, e = min(h, T - z.t); [a, b].forEach((v, i) => { const k = v / T; z.x[i] += (i ? 1 : -1) * (z.v[i] * e + k * e * e / 2); z.v[i] += k * e; }); z.t += e; z.arm = weich(z.t / T); z.verl.push([z.t, ...z.v]); if (z.t >= T - 1e-6) { z.lage = 'rollt'; z.v0 = [a, b]; Ton.rutscht(); z.liste.push([zahl(z.m1, 0), zahl(a, 2), zahl(z.m2, 0), zahl(b, 2)]); if (z.liste.length > 7) z.liste.shift(); } }
    else if (z.lage === 'rollt') { const b = STUHL.roll * STUHL.g; z.t += dt; for (const i of [0, 1]) { const v = z.v[i], br = abs(z.x[i]) > WEIT ? 5 : b; z.x[i] += (i ? 1 : -1) * v * dt; z.v[i] = max(0, v - br * dt); } if (z.t < 4) z.verl.push([z.t, ...z.v]); if (!z.v[0] && !z.v[1]) z.lage = 'da'; } else return z.fuss > .01;
    if ((alt / .2 | 0) !== (z.t / .2 | 0) && z.lage === 'rollt') [0, 1].forEach(i => { if (z.v[i] > 0 && z.spur[i].length < 30) z.spur[i].push(z.x[i]); }); return true;
  },
};
const bereit = z => { Object.assign(z, { lage: 'bereit', t: 0, x: [-ABSTAND, ABSTAND], v: [0, 0], v0: [0, 0], spur: [[], []], verl: [], arm: 0 }); };
function drueck(p) { const z = p.z; if (z.lage === 'bereit') z.lage = 'druck'; else bereit(z); p.app.unruhe(2500); }

export const SIM = { kraefteaddition: kraefte, rollstuhlstoss: stossen };
void bogen;
