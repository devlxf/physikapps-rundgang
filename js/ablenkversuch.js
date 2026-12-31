// Ablenkkammern für Nuklearstrahlen LEYBOLD 559 22 am Tisch bei Schrank 7 in A316. Aufbau nach Abb. 3 und 4 der Anleitung:
// Elektromagnet mit aufgesetzten Polschuhen, Kammer im 11-mm-Spalt, Fensterzählrohr direkt dahinter, Vakuumpumpe, 3-kV-Netzgerät.
// Strahl nach rechts, Magnetfeld nach vorn oder hinten, elektrisches Feld senkrecht. Rechnung: kernphysik.js.
import * as THREE from 'three';
import { werte, anzeige } from './laborplatz.js';
import { knopf, tasten } from './messgeraete.js';
import { neueMaterialien } from './material.js';
import { seiten, reihe, tief, quer } from './nachbau.js';
import { zahl as n, klemm } from './versuchsaufbau.js';
import { regler, wahl, um, achsen, Sammlungsplatz } from './sammlungsplatz.js';
import { ausruesten, tonnenfuss } from './schrankplatz.js';
import { multimeter } from './echtgeraete.js';
import { vakuskop, hgsegment } from './druckgeraete.js';
import { lage } from './mechanikteile.js';
import { ukern, spuleLeybold } from './magnetteile.js';
import { nevazaehler, NZ } from './zaehlergeraete.js';
import { GERAEUSCH as Ton } from './ton.js';
import { AK, ablenkkammer, polschuh, zaehlrohrhalter, spannbuegelschwarz, fensterrohr } from './kerngeraete.js';
import { AKD, QM, flussdichte, kammerrate, luftdurchlass, zuendet, poisson, kruemmung } from './kernphysik.js';
import { ABLENKKERN } from './kernauftraege.js';

const { PI, min, max, exp, abs, random } = Math, X = .03, Y = .1507, Z = .06, ZEIT = 100, SCHNELL = 20;                    // Mitte des Spalts; 100 s Messzeit laufen in 5 s ab
neueMaterialien({ akBeta: { color: '#3b74c4', roughness: .5 }, akHvrot: { color: '#b3242c', roughness: .5 } });
const B = z => (z.pol ? -1 : 1) * flussdichte(z.I + z.f), druckt = p => p >= 10 ? n(p, 0) : p >= .1 ? n(p, p >= 1 ? 1 : 2) : n(p, 3);
const leer = z => { z.N = 0; z.t = 0; z.lauf = false; z.fertig = false; }, ratenwert = z => kammerrate(z.kammer, z.art, z.kammer ? 0 : z.U, B(z)) * (z.art ? 1 : luftdurchlass(z.p)) + (z.art ? 0 : AKD.grund * .2);
const spule = (s, x, y, z, w) => { const A = s.basis; s.basis = A.clone().multiply(new THREE.Matrix4().makeTranslation(x, y + .041, z)).multiply(new THREE.Matrix4().makeRotationY(w)).multiply(new THREE.Matrix4().makeRotationX(PI / 2)).multiply(new THREE.Matrix4().makeTranslation(0, -.029, 0)); spuleLeybold(s); s.basis = A; };
// Schnitt durch die Kammer im Bedienfeld: Länge 65 mm, Höhe stark vergrößert
function schnitt(g, z) {
  const x0 = 46, x1 = 306, m = 76, k = 52, px = u => x0 + (x1 - x0) * (u + .5), py = v => m - v * k * 2; g.fillStyle = '#101e30'; g.fillRect(0, 0, 340, 152); g.font = '11px sans-serif'; g.fillStyle = '#ccdae7'; g.textAlign = 'left'; g.fillText(z.kammer ? 'Versetzte Spalte, Höhe stark vergrößert' : 'Zwischen den Platten, Höhe stark vergrößert', 8, 13); g.textAlign = 'center';
  const frei = z.art || luftdurchlass(z.p) > .5, f = z.art ? '#7fb0ff' : '#ffb35c', kr = z.art ? kruemmung(z.kammer ? 0 : z.U / AKD.d, B(z), 2.75e8, 4.9e-3) : kruemmung(z.kammer ? 0 : z.U / AKD.d, B(z), AKD.v, AKD.v / QM), s = kr * AKD.l * AKD.l / 2 / AKD.d;     // y in Einheiten des Plattenabstands, x von 0 bis 1
  const bahnen = z.kammer ? reihe(9).map(i => [0, (i - 4) * .5]) : reihe(11).map(i => [-.42 + .084 * i, (i % 3 - 1) * .12]), treffer = (y, u) => z.kammer ? (u >= .5 && u < .53 && abs(y + .555) > .28 || u >= .97 && abs(y) > .28 || abs(y) > .72) : abs(y) > .5;
  for (const [a, b] of bahnen) { g.strokeStyle = f; g.lineWidth = 1.5; g.beginPath(); let da = true, u = 0, y = a; g.moveTo(8, py(a - b * .14)); for (; u <= 1.0001; u += .02) { y = a + b * u + s * u * u; g.lineTo(px(u - .5), py(klemm(y, -.75, .75))); if (treffer(y, u) || !frei && u > .16) { da = false; break; } } if (da) g.lineTo(334, py(klemm(y + (b + 2 * s) * .1, -.8, .8))); g.stroke(); if (!da) { g.fillStyle = f; g.beginPath(); g.arc(px(u - .5), py(klemm(y, -.75, .75)), 2.2, 0, 7); g.fill(); } }
  g.fillStyle = '#c99a4d'; if (z.kammer) for (const [u, v] of [[0, 0], [.5, -.555], [1, 0]]) { const a = py(v + .28), b = py(v - .28); g.fillRect(px(u - .5) - 3, m - 46, 6, a - m + 46); g.fillRect(px(u - .5) - 3, b, 6, m + 46 - b); } else for (const v of seiten) g.fillRect(x0, v > 0 ? py(.5) - 7 : py(-.5), x1 - x0, 7);
  g.fillStyle = '#ccdae7'; if (!z.kammer && z.U > 0) { g.fillText('+', 28, py(-.5) + 6); g.fillText('−', 28, py(.5)); } if (abs(B(z)) > .0005) { g.fillText('B ' + (B(z) > 0 ? '⊙' : '⊗'), 322, 30); } g.fillText(z.kammer ? 'zwei Blenden, die mittlere sitzt 0,5 mm tiefer' : 'Länge 65 mm, Abstand 0,9 mm', 176, 146);
}
const pumpen = p => { const z = p.z; z.pumpe = !z.pumpe; Ton.lampe(); if (!z.pumpe) return; if (z.U > 50 && z.p > .04) p.melde('Stelle die Hochspannung beim Abpumpen auf null.'); }, messen = z => knopf(() => z.lauf ? 'Anhalten' : 'Zähler starten (100 s)', () => { if (z.lauf) { z.lauf = false; return; } leer(z); z.lauf = true; }, true);
const versuch = filter => ({
  strom: true, blick: [-.055, .13, .01, 1.12, .55, 0, .46], details: [[X, Y + .005, Z, .26, .2, 0, .82], [X + .02, Y - .02, Z, .34, .27, .3, .2]], blicke: ['Aufbau', 'Spalt', 'Magnet'],
  wissen: filter ? 'Im Geschwindigkeitsfilter wirken beide Felder entgegengesetzt. Für die zweite Kammer gilt r = 1,05 m, denn die mittlere Blende ist um 0,5 mm versetzt. Der Elektromagnet ist mit 11 mm Spalt geeicht, daraus folgt B aus dem Strom. Ein Heliumkern hat 4,82 · 10⁷ As/kg.' : 'Die Folie vor dem Austrittsfenster ist nur 3,5 µm dick. In Luft kämen Alpha-Teilchen nicht durch die Kammer, deshalb wird sie leer gepumpt. Bei zu hohem Druck zündet zwischen den Platten eine Gasentladung. Alpha-Strahler ist Americium 241 am Messingstab, Beta-Strahler ist Strontium 90. Beta-Teilchen sind fast so schnell wie das Licht.',
  start: { kammer: 0, art: 0, U: 0, I: 0, f: 0, pol: false, pumpe: false, p: 1013, N: 0, t: 0, lauf: false, fertig: false, N0: [0, 0], M: [], blitz: 0 },
  felder: (p, z) => { const neu = () => leer(z); return [
    tasten(knopf(() => z.pumpe ? 'Pumpe ausschalten' : 'Pumpe einschalten', () => pumpen(p), true), knopf('Belüften', () => { z.pumpe = false; z.p = 1013; z.U = 0; neu(); Ton.zischt?.(.8, .2); }, false, () => z.p > 900)), ...(filter ? [wahl(p, 'Kammer', 'kammer', ['Plattenkondensator', 'versetzte Spalte'], i => { if (i) z.U = 0; neu(); })] : []), wahl(p, 'Präparat', 'art', ['α · Am-241', 'β⁻ · Sr-90'], neu),
    regler(p, 'Spannung U an den Platten', 'U', 0, 3000, 50, 'V', 0, () => { if (z.kammer) z.U = 0; neu(); }), regler(p, 'Spulenstrom I', 'I', 0, 10, .1, 'A', 1, neu), regler(p, 'Feinregler für den Strom', 'f', 0, .5, .01, 'A', 2, neu),
    tasten(messen(z), um(p, 'pol', 'Strom umpolen', 'Strom zurückpolen', neu)), werte(['Druck am Vakuskop', () => druckt(z.p) + ' mbar'], ['E = U / d', () => n((z.kammer ? 0 : z.U) / AKD.d / 1e6, 2) + ' MV/m'], ['B aus der Eichkurve', () => n(B(z) * 1000, 1) + ' mT'], ['Impulse N', () => z.N + (z.fertig ? ' in 100 s' : '')], ['N / N0', () => z.fertig && z.N0[z.art] && !z.kammer ? n(z.N / z.N0[z.art], 2) : 'erst ohne Feld messen']),
    anzeige('Schnitt durch die Kammer', 152, g => schnitt(g, z)),
    filter ? anzeige('Impulse in 100 s über B', 150, g => { const M = z.M.filter(q => q.kammer === z.kammer && q.art === z.art), m = max(100, ...M.map(q => q.N)), top = Math.ceil(m / 200) * 200, k = achsen(g, 150, z.art ? [0, 40, 4, 0, 'B in mT'] : [0, 450, 9, 0, 'B in mT'], [0, top, 4, 0, 'N']); for (const q of M) if (q.B >= 0) k.punkt(q.B * 1000, min(top, q.N), z.art ? '#7fb0ff' : '#ffd069'); })
      : anzeige('N / N0 über Spannung und Strom', 150, g => { for (const [i, x] of [[0, [0, 3, 3, 0, 'U in kV']], [1, [0, 10, 5, 0, 'I in A']]]) { g.save(); g.translate(i * 170, 0); const k = achsen(g, 150, x, [0, 1.2, 4, 1, 'N/N0'], 170); for (const q of z.M) if (q.r && (i ? q.U === 0 : q.I === 0)) k.punkt(i ? q.I : q.U / 1000, min(1.2, q.r), q.art ? '#7fb0ff' : '#ffb35c', 3.2); g.restore(); } })]; },
  gesperrt: z => !z.fertig, zeile: z => filter ? [z.kammer ? 'Spalte' : 'Platten', z.kammer ? '' : z.U, n(B(z) * 1000, 0), z.N] : [z.art ? 'β⁻' : 'α', z.U, n(B(z) * 1000, 1), z.N0[z.art] ? n(z.N / z.N0[z.art], 2) : z.N],
  takt(z, dt, p) {
    const ziel = z.pumpe ? .009 : z.p; if (z.p > ziel) { z.p = ziel + (z.p - ziel) * exp(-dt / 1.15); if (z.p < ziel * 1.02) z.p = ziel; p.app.unruhe(300); } else if (!z.pumpe && z.p < 1013) z.p = min(1013, z.p + dt * .0004); z.blitz = max(0, z.blitz - dt);
    if (!z.kammer && zuendet(z.U, z.p)) { z.U = 0; z.blitz = .7; Ton.funke?.(0, .15); leer(z); p.melde('Gasentladung in der Kammer. Pumpe erst unter 0,04 mbar, dann Spannung anlegen.'); }
    const R = ratenwert(z); if (z.lauf) { const d = min(dt * SCHNELL, ZEIT - z.t); z.t += d; z.N += poisson(R * d); if (z.t >= ZEIT - 1e-6) { z.lauf = false; z.fertig = true; const ohne = !z.U && !(z.I + z.f) && !z.kammer; if (ohne && (z.art || z.p < 1)) z.N0[z.art] = z.N; z.M.push({ kammer: z.kammer, art: z.art, U: z.U, I: z.I + z.f, B: B(z), N: z.N, r: z.N0[z.art] ? z.N / z.N0[z.art] : 0 }); if (z.M.length > 60) z.M.shift(); } p.app.unruhe(300); }
  },
  bau(A, p) {
    ausruesten(A); const HV = A.geraet('vsHv3kV', -.13, -.13), kv = A.kilovolt(.075, -.17), NT = A.geraet('vsStelltrafo', .4, -.12), zx = .385, zz = .14, VK0 = [-.2, .165, .2], am = multimeter(A, 'A', .2, .2, -.1, true, .35);
    A.teil('drehschieber', -.42, 0, -.05); A.gruppe(s => { const q = s.basis.clone(); s.basis.multiply(new THREE.Matrix4().makeTranslation(zx, 0, zz)); nevazaehler(s, false); s.basis.copy(q); }); const lcd = A.screen(zx + .0125, .0765, zz + NZ.t / 2 + .0016, .073, .021, true); A.leiste([-.13, -.24, .03], [.4, -.235, .04], [-.42, -.18, .03]);
    // Elektromagnet: U-Kern quer zum Strahl, zwei Spulen mit 500 Windungen, Polschuhe mit Spannbügeln
    A.gruppe(s => { lage(s, [X, 0, Z], [0, PI / 2, 0], s => ukern(s)); s.kasten('spGrauguss', .075, .01, .155, X, .005, Z); for (const a of seiten) { spule(s, X, .032, Z + a * .05, a > 0 ? 0 : PI); lage(s, [X, Y, Z], [0, 0, 0], s => polschuh(s, a)); lage(s, [X, Y, Z + a * .05], [0, 0, 0], s => spannbuegelschwarz(s)); } });
    const kammer = [0, 1].map(i => A.gruppe(s => ablenkkammer(s, i), X, Y, Z)), quelle = [0, 1].map(i => A.gruppe(s => { s.zyl(i ? 'metall' : 'kgMessing', .005, .085, -.137, 0, 0, { ...quer, n: 26 }); if (i) s.zyl('akBeta', .0062, .02, -.17, 0, 0, { ...quer, n: 26 }); else s.zyl('schwarz', .0016, .006, -.172, .006, 0, { n: 10 }); }, X, Y, Z));
    A.gruppe(s => { lage(s, [X + .0475, Y, Z], [0, 0, 0], s => fensterrohr(s, .088)); lage(s, [X + .074, Y, Z], [0, 0, 0], zaehlrohrhalter); s.zyl('schwarz', .006, .02, X + .146, Y, Z, { ...quer, n: 20 }); s.rohr('schwarz', [[X + .156, Y, Z], [X + .19, Y - .012, Z + .006], [.268, .06, .1], [.278, .008, .2], [.3, .008, .27], [zx - .055, .018, zz + NZ.t / 2 + .04], [zx - .055, .017, zz + NZ.t / 2 + .012]], .0026); });
    // Vakuumschlauch vom Haltrohr zur Pumpe, Abzweig zum Vakuummeter
    A.gruppe(s => { const h = [X + AK.rohr, Y, Z + .15]; s.rohr('dvGummi', [h, [h[0] - .004, Y - .004, Z + .185], [h[0] - .05, Y - .02, Z + .19], [-.2, .115, .235], [-.32, .16, .235], [-.4, .205, .215], [-.416, .21, .205]], .0068, 12).zyl('chrom', .0075, .016, h[0], Y, Z + .148, { ...tief, n: 20 }); const v = [-.17, .1, .115]; tonnenfuss(s, VK0[0] - .055, VK0[2], .24); s.kasten('spGrauguss', .02, .02, .02, VK0[0] - .055, VK0[1], VK0[2] - .046).zyl('chrom', .0035, .05, VK0[0] - .03, VK0[1], VK0[2] - .046, { ...quer, n: 14 }); lage(s, VK0, [0, .25, 0], s => { vakuskop(s); s.dazu('kbHg', hgsegment(.0062, .042), 0, 0, 0); }); s.rohr('dvGummi', [[VK0[0] - .016, VK0[1], VK0[2] - .062], [VK0[0] - .02, VK0[1] + .002, VK0[2] - .08], [-.25, .14, .1], [-.31, .13, .17], [-.32, .158, .228]], .0055, 12); });
    // Kabel: Hochspannung über das statische Voltmeter zu den Platten, Spulenstrom über das Amperemeter
    const hv = A.gruppe(s => { const o = [X - .055, Y + .031, Z], u = [X - .055, Y - .031, Z]; for (const [m, q, v] of [['akHvrot', o, 1], ['schwarz', u, -1]]) s.zyl(m, .0052, .02, q[0], q[1] + v * .008, Z, { n: 18 }); A.legen(s, 'akHvrot', HV.ort(119, 120), [[-.06, .05, .05], [-.045, .13, .05], [-.04, .215, .05]], [o[0], o[1] + .018, Z], .0024); A.legen(s, 'schwarz', HV.ort(30, 120), [[-.17, .03, .04], [-.12, .03, .07], [-.05, .06, .075]], [u[0], u[1] - .018, Z], .0024); A.legen(s, 'akHvrot', HV.ort(119, 120), [[-.05, .08, .02], [-.02, .3, -.08]], [.075, .335, -.17], .0024); });
    const oben = (a, b) => [X + b * .033, .073, Z + a * .121]; A.kabel('rot', NT.ort(104, 144), [[.37, .02, .04], [.29, .008, .08], [.287, .006, .24]], am.buchse(1), .002); A.kabel('rot', am.buchse(-1), [[.13, .012, .285], [.1, .03, .24]], oben(1, 1), .002); A.kabel('blau', NT.ort(104, 159), [[.35, .008, .04], [.22, .006, .05], [.13, .01, -.06], [.09, .05, -.09]], oben(-1, 1), .002); A.kabel('blau', oben(1, -1), [[-.06, .05, .2], [-.07, .012, .1], [-.05, .02, -.03], [-.03, .05, -.075]], oben(-1, -1), .002);
    const dU = HV.zeiger(70, 64, 17), dI = NT.zeiger(93, 78, 22, 'schwarz'), glimm = A.punkt(.05, '#b38cff', X + .01, Y, Z), licht = A.punkt(.02, '#ff5533', zx + 250 / 620 * .148, .063 + 175 / 470 * .112, zz + NZ.t / 2 + .003);
    A.klick([.12, .16, .2], [-.43, .1, .05], () => p.z.pumpe ? 'Pumpe ausschalten' : 'Pumpe einschalten', () => pumpen(p));
    A.zeige = z => {
      kammer.forEach((q, i) => { q.visible = i === z.kammer; }); quelle.forEach((q, i) => { q.visible = i === z.art; }); hv.visible = !z.kammer; lcd(String(z.N).padStart(5, '0')); am(n(z.I + z.f, 2)); kv.zeige(z.kammer ? 0 : z.U / 1000); dU((-150 + z.U / 3000 * 300) * -PI / 180 * 1); dI(((z.I + z.f) * 1.6 / 25 - .5) * -196 * PI / 180);
      glimm.visible = z.blitz > 0 && random() > .3; licht.visible = z.lauf && random() < .5;
    };
  }
});
const VERSUCHE = { ablenkkammer: versuch(false), ablenkfilter: versuch(true) };
export class Ablenkplatz extends Sammlungsplatz {
  constructor(app) { super(app, 'ablenk7', 'Ablenkkammern für Nuklearstrahlen', ABLENKKERN, [2.86, 18], .5, 'A316'); }
  get versuche() { return VERSUCHE; }
}
