// Induktion mit den Geräten aus Schrank 4 in A313 (Fotos im Ordner 027): Ringversuch, Lenz, bewegter Leiter, Wirbelströme, Fernleitung, Ringentladung.
import * as THREE from 'three';
import { werte } from './laborplatz.js';
import { knopf, tasten } from './messgeraete.js';
import { kugel, ring, bild, seiten, reihe, quer, tief } from './nachbau.js';
import { zahl as n, klemm, front, leuchten } from './versuchsaufbau.js';
import { neueMaterialien } from './material.js';
import { MODELLE } from './modelle.js';
import { geraet } from './fronten.js';
import { GERAEUSCH } from './ton.js';
import { ringversuch } from './ringversuch.js';
import { pendelkoerper, spuleSteck, ukern, joch } from './magnetteile.js';
import { Sammlungsplatz, regler, wahl, um } from './sammlungsplatz.js';
import { INDUKTIONSGERAETE } from './induktionsgeraete.js';
import { ausruesten, dreifuss, tonnenfuss, muffe, querstange, laengsstange, isolatorstuetze, taster, emagnet, magnetbuchse, spulenbruecke, umlenkrolle, hochlineal, POL } from './schrankplatz.js';
import { INDUKT, RINGE, RINGM, ringkraft, SCHIENEN, bewegungsspannung, KOERPER, PENDELW, waltenschritt, bremsrate, BREMSE, bremsantrieb, enddrehzahl, ROHRE, ROHRL, fallweg, rohrzeit, LAMPE, leitung as netzleitung, zuendspannung, ringleuchten, G } from './schrankauftraege.js';

const { PI, sin, cos, exp, min, max, abs, round } = Math, flach = PI / 2;
const schild = t => front(420, 60, '#22405f', [[t, 210, 40, 30, '#fff']], null, { roughness: .45 });
neueMaterialien({
  ivA: schild('Amperemeter  A ~'), ivMV: schild('Millivoltmeter  mV'), ivDreh: schild('Drehzahl  1/s'), ivUhr: schild('Stoppuhr  s'), ivMA: schild('Leitung  mA ~'), ivVolt: schild('Voltmeter  V ~'),
  ivRing: { color: '#d3d7da', roughness: .3, metalness: .7 }, ivReif: { color: '#e9f3f8', roughness: .85, metalness: .2 }, ivKern: { color: '#77797c', roughness: .55, metalness: .45 }, ivRohrklar: { color: '#c98256', transparent: true, opacity: .28, roughness: .3, depthWrite: false }, ivPlast: { color: '#d8dde0', transparent: true, opacity: .4, roughness: .3 },
  ivSkala: front(400, 400, '#fdfcf5', [], g => { g.strokeStyle = '#23272b'; for (let i = 0; i < 72; i++) { const a = i * PI / 36; g.lineWidth = i % 6 ? 2 : 5; g.beginPath(); g.moveTo(200 + cos(a) * 196, 200 + sin(a) * 196); g.lineTo(200 + cos(a) * (i % 6 ? 178 : 160), 200 + sin(a) * (i % 6 ? 178 : 160)); g.stroke(); } }),
  ivGlut: { color: '#fff4d6', emissive: '#ffcf70', emissiveIntensity: 1, roughness: .4 },
});
const D = '#1e2126', hammer = { b: 170, h: 200, t: 200, gehaeuse: 'vsHammer', platte: '#cfd0ca', griff: 'leder', fuss: 5, glanz: .4 };
geraet('ivHfNetz', hammer, (g, z) => { z.text('LEYBOLD', 128, 20, 11, D, 900); z.keil(50, 62, 18, -60, 60, 4); z.keil(122, 62, 18, -60, 60, 4); z.text('0…50 V', 50, 92, 6); z.text('0…300 V', 122, 92, 6); z.linie([[30, 108], [68, 108]]); z.linie([[102, 108], [142, 108]]); z.text('6,3 V~', 40, 156, 5.5); z.text('6,3 V~', 128, 156, 5.5); z.text('Sender', 85, 120, 7, D, 500); z.text('eingeschaltet', 85, 129, 7, D, 500); }, [['kipp', 24, 24], ['lampe', 44, 24, 'vsLicht', 5], ['kegel', 50, 62, 13, 'schwarz', -40], ['kegel', 122, 62, 13, 'schwarz', 30], ['kipp', 85, 140], ...[[34, 108], [52, 108], [108, 108], [136, 108], [34, 168], [50, 168], [120, 168], [138, 168]].map(([x, y]) => ['buchse', x, y, 'schwarz'])]);
geraet('ivHfSender', hammer, (g, z) => {
  z.text('LEYBOLD-HERAEUS', 122, 16, 6.5, D, 800); g.strokeStyle = D; g.lineWidth = 1.6; g.beginPath(); for (let i = 0; i < 4; i++) { g.moveTo(48 + i * 18, 46); g.bezierCurveTo(48 + i * 18, 24, 66 + i * 18, 24, 66 + i * 18, 46); } g.stroke(); for (const x of [34, 136]) { z.kreis(x, 104, 11, null, D, .8); z.linie([[x - 6, 100], [x + 6, 100]]); z.linie([[x, 100], [x, 84]]); z.linie([[x - 7, 107], [x + 7, 107]], D, .8); z.linie([[x, 115], [x, 138]]); } z.linie([[34, 84], [34, 46], [48, 46]]); z.linie([[136, 84], [136, 46], [120, 46]]); z.linie([[34, 138], [136, 138]]); z.linie([[45, 104], [70, 92], [100, 92], [125, 104]], D, .7); z.text('MHz', 85, 146, 7); z.kranz(85, 162, 13, ['60', '', '', '80', '', '', '100'], -120, 120, 5);
}, [['hv', 30, 36, 'weiss', 11], ['hv', 140, 36, 'weiss', 11], ['kegel', 85, 72, 10, 'schwarz', 10], ['kegel', 85, 162, 10, 'schwarz', 0], ...[[30, 172], [46, 172], [124, 172], [140, 172]].map(([x, y]) => ['buchse', x, y, 'schwarz'])]);
const drehknopfTrafo = q => q.zeiger(93, 78, 22, 'schwarz'), trafoU = U => (U / 25 - .5) * -196 * PI / 180;
// ---------------------------------------------------------------- Lenzsche Regel
const PHI = x => 1 / (1 + (x / .032) ** 2) ** 1.5, lenz = {
  blick: [.02, .22, 0, 1.0, .62, -.3, .2], details: [[0, .16, 0, .44, .32, -.35, .16]], blicke: ['Aufbau', 'Ring'],
  wissen: 'Der Ring hängt an zwei Fäden wie eine Schaukel. Im geschlitzten Ring entsteht zwar eine Spannung, aber es kann kein Strom im Kreis fließen. Aluminium selbst wird vom Magneten nicht angezogen.',
  start: { art: 0, pol: 0, m: -.2, ziel: -.2, tempo: .6, mv: 0, r: 0, v: 0, spitze: 0 },
  felder: (p, z) => [
    wahl(p, 'Ring', 'art', ['geschlossen', 'geschlitzt']), wahl(p, 'Pol vorn', 'pol', ['Nord', 'Süd']), { ...regler(p, 'Tempo der Hand', 'tempo', .1, 1.2, .1, 'm/s', 1) },
    tasten(knopf('In den Ring schieben', () => { z.ziel = .0; z.spitze = 0; }, true), knopf('Herausziehen', () => { z.ziel = -.2; z.spitze = 0; }, true))
  ],
  takt(z, dt) { for (let t = 0; t < dt; t += .002) { const h = min(.002, dt - t), a = z.m, w = z.ziel - z.m; z.m += klemm(w, -z.tempo * h, z.tempo * h); z.mv = (z.m - a) / h; const e = .0015, x = z.m + .05 - z.r, f = (PHI(x + e) - PHI(x - e)) / (2 * e); z.v += (-G / .3 * z.r - .5 * z.v + (z.art ? 0 : .045) * f * f * (z.mv - z.v)) * h; z.r += z.v * h; if (abs(z.r) > abs(z.spitze)) z.spitze = z.r; } },
  zeile: z => [z.art ? 'geschlitzt' : 'geschlossen', z.pol ? 'S' : 'N', z.ziel > -.1 ? 'hinein' : 'heraus', abs(z.spitze) < .002 ? 'gar nicht' : z.spitze > 0 ? 'nach rechts' : 'nach links'],
  bau(A, p) {
    ausruesten(A); const cx = .1, y = .15, L = .3; A.gruppe(s => { dreifuss(s, cx + .14, -.13, .52, 2.2); muffe(s, cx + .14, y + L + .01, -.13); querstange(s, cx - .02, cx + .16, y + L + .01, -.13); laengsstange(s, cx, y + L + .01, -.15, .06, 'acryl', .004); });
    const R = [0, 1].map(i => A.gruppe(s => { s.dazu('ivRing', new THREE.TorusGeometry(.034, .006, 10, 60, i ? PI * 2 - .2 : PI * 2).scale(1, 1, 2.2), 0, 0, 0, 0, flach); }, cx, y, 0)), F = seiten.map(() => A.draht('#e9e4d2', .0006));
    const hand = [0, 1].map(k => A.gruppe(s => { for (const [a, m] of [[1, k ? 'mfGruen' : 'mfRotmagnet'], [-1, k ? 'mfRotmagnet' : 'mfGruen']]) s.kasten(m, .07, .022, .022, a * .035 - .02, 0, 0); s.kasten('spGrauguss', .06, .05, .05, -.1, -.0, 0).zyl('chrom', .005, y - .03, -.1, -(y - .03) / 2 - .015, 0, { n: 14 }).kasten('spGrauguss', .08, .02, .08, -.1, -y + .012, 0); }, 0, y, 0));
    for (const h of hand) A.zieh([.2, .08, .08], [-.04, 0, 0], 'Magnet hineinschieben oder herausziehen', { entlang: [1, 0, 0], beginn: () => p.z.m, zieh: (d, v) => { p.z.tempo = max(p.z.tempo, .6); p.z.ziel = klemm(v + d, -.25, .02); } }, h);
    A.zeige = z => { hand.forEach((h, i) => { h.visible = i === z.pol; h.position.x = cx + z.m; }); const w = z.r / L, x = cx + z.r, Y = y + L * (1 - cos(w)); R.forEach((r, i) => { r.visible = i === z.art; r.position.set(x, Y, 0); r.rotation.z = w; }); F.forEach((f, i) => { const a = i ? 1 : -1; f([cx, y + L + .01, a * .05 + .0], [x - sin(w) * 0, Y + .028, a * .024]); }); };
  }
};
// ---------------------------------------------------------------- Induktion im bewegten Leiter
const leiter = {
  blick: [0, .1, .04, 1.1, .44, -.12, .32], details: [[-.08, .05, .06, .46, .2, -.05, .5], [.34, .18, -.06, .36, .36, 0, .05]], blicke: ['Aufbau', 'Schienen', 'Millivoltmeter'],
  wissen: 'Unter den Schienen liegen Magnetplatten. Jedes Plattenpaar bringt 35 mT dazu. Ein Motor zieht den Stab mit gleichbleibender Geschwindigkeit. Am Anfang und Ende des Magnetfelds springt die Spannung auf null.',
  start: { v: 10, N: 2, l: 0, x: 0, lauf: 0, U: 0, zeig: 0, letzt: 0 },
  felder: (p, z) => [
    tasten(knopf(() => z.x > .5 ? 'Stab nach links ziehen' : 'Stab nach rechts ziehen', () => { z.lauf = z.x > .5 ? -1 : 1; z.letzt = 0; }, true)), regler(p, 'Geschwindigkeit', 'v', 5, 40, 5, 'cm/s'), regler(p, 'Magnetplatten-Paare', 'N', 1, 4, 1, ''), wahl(p, 'Abstand der Schienen', 'l', SCHIENEN.map(l => l * 100 + ' cm'))
  ],
  takt(z, dt) { if (z.lauf) { z.x += z.lauf * z.v / 100 / .42 * dt; if (z.x >= 1 || z.x <= 0) { z.x = klemm(z.x, 0, 1); z.lauf = 0; } } const im = z.x > .1 && z.x < .9; z.U = z.lauf && im ? z.lauf * bewegungsspannung(z.N, SCHIENEN[z.l], z.v / 100) * 1000 : 0; if (z.U) z.letzt = z.U; z.zeig += (z.U - z.zeig) * min(1, dt * 14); },
  zeile: z => [z.N * 35, SCHIENEN[z.l] * 100, z.v, n(abs(z.letzt), 2)],
  bau(A, p) {
    ausruesten(A); const x0 = -.36, y = .052, zp = .07, demo = A.geraet('vsDemoMV', .38, -.12, -.15), sk = demo.skala([16, 19, 203, 166], ['-3', '-2', '-1', '0', '1', '2', '3'], '', { teil: 5, px: 15, grund: '#eef0e6', tiefe: 1, bogen: .62, weit: 48 });
    A.gruppe(s => { s.kasten('esKlar', .52, .006, .16, -.13, .035, zp).kasten('spGrauguss', .06, .05, .06, .15, .026, zp).zyl('mfHolzgriff', .012, .02, .15, .062, zp, { n: 24 }); for (const a of seiten) for (const b of seiten) s.zyl('spGrauguss', .008, .032, -.13 + a * .24, .017, zp + b * .07, { n: 14 }); bild(s, 'mfSchild', .1, .03, -.13, .0385, zp + .066, -flach); });
    const S = SCHIENEN.map(l => A.gruppe(s => { for (const a of seiten) s.zyl('chrom', .0028, .5, -.13, y - .006, zp + a * l / 2, { ...quer, n: 14 }).zyl('mfBraunplatte', .006, .012, .115, y - .006, zp + a * l / 2, quer); })), M = reihe(4).map(i => A.gruppe(s => s.kasten('mfRotmagnet', .33, .0055, .1, -.15, .005 + i * .0065, zp).kasten('mfGruen', .33, .001, .1, -.15, .0085 + i * .0065, zp)));
    const stab = SCHIENEN.map(l => A.gruppe(s => { s.zyl('messing', .0045, l + .03, 0, 0, 0, { ...tief, n: 18 }).kasten('rot', .001, .0012, .02, .0, .0046, 0); }, 0, y + .0018, zp)), faden = A.draht('#e9e4d2', .0007), leit = [A.schnur('rot'), A.schnur('blau')];
    A.zieh([.08, .06, .16], [0, .01, 0], 'Stab ziehen', { entlang: [1, 0, 0], beginn: () => p.z.x, zieh: (d, v) => { p.z.lauf = Math.sign(v + d / .42 - p.z.x) || p.z.lauf; } }, stab[0]); A.zieh([.08, .06, .2], [0, .01, 0], 'Stab ziehen', { entlang: [1, 0, 0], beginn: () => p.z.x, zieh: (d, v) => { p.z.lauf = Math.sign(v + d / .42 - p.z.x) || p.z.lauf; } }, stab[1]);
    A.zeige = z => { const x = x0 + .02 + z.x * .42; S.forEach((s, i) => { s.visible = i === z.l; }); M.forEach((m, i) => { m.visible = i < z.N; }); stab.forEach((s, i) => { s.visible = i === z.l; s.position.x = x; s.rotation.z = -(x - x0) / .0045; }); faden([x, y + .002, zp], [.14, .062, zp]); sk(.5 + z.zeig / 6); const h = SCHIENEN[z.l] / 2; leit[1]([.12, y - .006, zp + h], [.2, .03, zp + .1], [.28, .01, .14], demo.ort(130, 319)); leit[0]([.12, y - .006, zp - h], [.18, .05, zp - .06], [.25, .02, .08], demo.ort(113, 319)); /* Feld nach unten, Stab nach rechts: hinten entsteht der Pluspol */ };
  }
};
// ---------------------------------------------------------------- Waltenhofen-Pendel
const PY = POL.y + PENDELW.L, walten = {
  strom: true, blick: [-.05, .28, .03, 1.3, .86, -.34, .24], details: [[-.02, .17, 0, .46, .34, -.6, .22]], blicke: ['Aufbau', 'Platte und Pole'],
  wissen: 'Alle vier Pendelkörper bestehen aus demselben Blech. Entscheidend ist, wie weit die Ströme im Metall kreisen können. Gezählt wird, bis das Pendel weniger als 3 Grad ausschlägt.',
  start: { art: 0, I: 1, an: false, w: .6, v: 0, fest: true, n: 0, alt: 1, fertig: false },
  felder: (p, z) => [
    wahl(p, 'Pendelkörper', 'art', KOERPER.map(k => k.n), () => { z.fest = true; z.w = .6; z.v = z.n = 0; }), tasten(um(p, 'an', 'Magnet einschalten', 'Magnet ausschalten', null, true), knopf(() => z.fest ? 'Loslassen' : 'Wieder auslenken', () => { if (z.fest) { z.fest = false; z.n = 0; z.alt = 1; z.fertig = false; } else { z.fest = true; z.w = .6; z.v = 0; } }, true)),
    regler(p, 'Stromstärke', 'I', 0, 2, .25, 'A', 2), werte(['Ganze Schwingungen', () => n(z.n, 1)], ['Pendel', () => z.fest ? 'ausgelenkt' : z.fertig ? 'steht' : 'schwingt'])
  ],
  takt(z, dt) { if (z.fest) return; for (let t = 0; t < dt; t += .002) { const v0 = z.v; waltenschritt(z, z.art, z.an ? z.I : 0, min(.002, dt - t)); if (v0 * z.v < 0 && abs(z.w) < .05) z.fertig = true; if (z.alt * z.w < 0) { if (!z.fertig) z.n += .5; z.alt = z.w; } } if (abs(z.w) < .02 && abs(z.v) < .05) z.fertig = true; },
  zeile: z => [KOERPER[z.art].n, z.an ? n(z.I, 2) : '0', z.fertig ? n(z.n, 1) : 'schwingt noch'],
  bau(A, p) {
    ausruesten(A); const cx = -.06, ng = A.labor(.38, -.12), T = taster(A, .3, .14, -flach); A.leiste([.5, -.38, .05]); A.gruppe(s => { emagnet(s); dreifuss(s, .17, -.14, .72, 2.2); muffe(s, .17, PY, -.14); querstange(s, -.02, .2, PY, -.14); laengsstange(s, 0, PY, -.16, .03, 'chrom', .004); }, cx, 0, 0);
    const P = KOERPER.map((k, i) => A.gruppe(s => { const B = s.basis; s.basis = B.clone().multiply(new THREE.Matrix4().makeTranslation(0, -PENDELW.L, 0)); pendelkoerper(s, i, PENDELW.L - .03, 'mfBlaukasten'); s.basis = B; s.zyl('chrom', .007, .012, 0, 0, 0, { ...tief, n: 20 }); }, cx, PY, 0));
    const lose = KOERPER.map((k, i) => { const g = A.gruppe(s => pendelkoerper(s, i, 0, 'mfBlaukasten'), -.4 + (i % 2) * .115, .004, .03 + (i > 1 ? .11 : 0)); g.rotation.x = -flach; A.klick([.1, .08, .03], [0, 0, 0], k.n + ' einhängen', () => { p.z.art = i; p.z.fest = true; p.z.w = .6; p.z.v = p.z.n = 0; }, null, g); return g; });
    for (const g of P) A.zieh([.12, .12, .06], [0, -PENDELW.L, 0], 'Pendel auslenken', { entlang: [1, 0, 0], beginn: () => { p.z.fest = true; p.z.v = 0; return p.z.w; }, zieh: (d, v) => { p.z.w = klemm(v + d / PENDELW.L, -.7, .7); } }, g);
    A.kabel('blau', ng.ort('minus'), [[.3, .012, .02], [.16, .004, -.03]], magnetbuchse(cx, 0, -1, -1)); A.kabel('rot', ng.ort('plus'), [[.42, .02, .06]], T.ort(1)); A.kabel('rot', T.ort(-1), [[.2, .012, .15], [.1, .004, .11]], magnetbuchse(cx, 0, 1, 1)); spulenbruecke(A, cx);
    A.zeige = z => { P.forEach((g, i) => { g.visible = i === z.art; g.rotation.z = z.w; }); lose.forEach((g, i) => { g.visible = i !== z.art; }); T.druck(z.an); ng.zeige(true, z.an ? z.I * 7 : 0, z.an ? z.I : 0); };
  }
};
// ---------------------------------------------------------------- Wirbelstrombremse
const RS = .1, SY = POL.y + .072, RY = .74, STUECK = [0, .0085, .0105, .014], hand = z => { z.last = 0; z.w = z.n0 = 4; z.t = z.t12 = 0; }, neu = z => { z.fest = true; z.weg = z.w = z.t = z.t12 = z.n0 = 0; }, gleich = z => z.last && !z.fest && z.weg < BREMSE.weg && abs(z.w / enddrehzahl(BREMSE.massen[z.last], z.an ? z.I : 0) - 1) < .02;
const bremse = {
  strom: true, blick: z => z.last ? [-.02, .4, 0, 1.2, .98, -.36, .12] : [-.03, .2, 0, 1.2, .64, -.45, .2], details: [[-.06, .2, 0, .44, .34, -.65, .16], [-.02, .42, 0, .5, .84, -.2, .06]], blicke: ['Aufbau', 'Scheibe und Pole', 'Gewicht am Faden'],
  wissen: 'Die Lichtschranke misst die Drehzahl. Beim Anwerfen von Hand hält die Stoppuhr an, sobald die Drehzahl auf die Hälfte gesunken ist. Der Faden läuft von der Schnurscheibe (Radius 1 cm) über zwei Umlenkrollen zum Gewichtsstück. Lager und Luft bremsen in diesem Modell auch ohne Magnetfeld ein wenig.',
  start: { last: 0, fest: true, weg: 0, I: 1, an: false, w: 0, phi: 0, n0: 0, t: 0, t12: 0 },
  felder: (p, z) => [
    wahl(p, 'Antrieb', 'last', ['von Hand', ...BREMSE.massen.slice(1).map(m => m + ' g')], () => { neu(z); p.app.geraeteplatz.passe(); }),
    tasten(knopf(() => !z.last ? 'Scheibe anwerfen' : z.fest ? 'Gewicht loslassen' : 'Gewicht hochziehen', () => { if (!z.last) hand(z); else if (z.fest) z.fest = false; else neu(z); }, true), um(p, 'an', 'Magnet einschalten', 'Magnet ausschalten', () => { z.n0 = z.last ? 0 : z.w; z.t12 = 0; if (!z.last) z.t = 0; }, true)),
    regler(p, 'Stromstärke', 'I', 0, 2, .25, 'A', 2, () => { if (!z.last) { z.n0 = z.w; z.t = z.t12 = 0; } }), werte(['Drehzahl', () => n(z.w, 2) + ' 1/s'], ['Stoppuhr', () => n(z.t12 || z.t, 1) + ' s'], ['Zustand', () => !z.last ? z.w ? 'läuft aus' : 'steht' : z.fest ? 'Gewicht hängt oben' : z.weg >= BREMSE.weg ? 'Gewicht ist unten' : gleich(z) ? 'dreht gleichmäßig' : 'wird schneller oder langsamer'])
  ],
  takt(z, dt) {
    for (let t = 0; t < dt; t += .005) { const h = min(.005, dt - t), zieht = z.last && !z.fest && z.weg < BREMSE.weg; z.w += ((zieht ? bremsantrieb(BREMSE.massen[z.last]) : 0) - bremsrate(z.an ? z.I : 0) * z.w) * h; if (zieht) z.weg = min(BREMSE.weg, z.weg + z.w * 2 * PI * BREMSE.r * h); z.phi += z.w * 2 * PI * h; }
    if (z.w < .01 && !(z.last && !z.fest && z.weg < BREMSE.weg)) z.w = 0; if (z.last) { if (!z.fest && z.weg < BREMSE.weg) z.t += dt; } else if (z.w && z.n0 && !z.t12) { z.t += dt; if (z.w <= z.n0 / 2) z.t12 = z.t; }
  },
  zeile: z => [z.last ? BREMSE.massen[z.last] + ' g' : 'von Hand', z.an ? n(z.I, 2) : '0', n(z.last ? z.w : z.n0, 2) + (gleich(z) ? ' (Ende)' : ''), z.last ? '' : z.t12 ? n(z.t12, 1) : 'läuft'],
  bau(A, p) {
    ausruesten(A); const cx = -.1, zf = .014, x1 = cx + .011, x2 = cx + .17, xm = x2 + .021, ng = A.labor(.36, -.12), T = taster(A, .3, .14, -flach), dz = A.messgeraet('ivDreh', -.4, .06, .25); A.leiste([.48, -.38, .05]);
    A.gruppe(s => { emagnet(s); dreifuss(s, .16, -.15, RY + .06, 2.2); muffe(s, .16, SY, -.15); querstange(s, -.02, .19, SY, -.15); laengsstange(s, 0, SY, -.17, .02, 'chrom', .0045); tonnenfuss(s, -.17, .02, .3); s.kasten('schwarz', .02, .05, .04, -.112, SY, .0).zyl('chrom', .004, .06, -.14, SY, .02, { ...quer, n: 12 }); }, cx, 0, 0);
    A.gruppe(s => { muffe(s, cx + .16, RY, -.15); querstange(s, x1 - .02, x2 + .03, RY, -.15); for (const x of [x1, x2]) { laengsstange(s, x, RY, -.17, zf, 'chrom', .003); s.kasten('spGrauguss', .014, .018, .018, x, RY, -.15); } s.zyl('fvTuch', .024, .006, xm, .003, zf, { n: 30 }); });
    const R = [x1, x2].map(x => A.gruppe(umlenkrolle, x, RY, zf)), S = A.gruppe(s => { s.zyl('mfAlu', RS, .003, 0, 0, 0, { ...tief, n: 72 }).zyl('mfHolzgriff', .016, .008, 0, 0, .0055, { ...tief, n: 32 }).zyl('mfHolzgriff', .01, .01, 0, 0, zf, { ...tief, n: 28 }).zyl('mfHolzgriff', .016, .004, 0, 0, zf + .006, { ...tief, n: 32 }).zyl('chrom', .004, .008, 0, 0, zf + .01, { ...tief, n: 16 }).zyl('rot', .009, .0008, .06, 0, .0019, { ...tief, n: 22 }).kasten('schwarz', .012, .004, .0036, RS - .004, 0, 0); }, cx, SY, 0), wickel = A.gruppe(s => { for (const i of reihe(4)) ring(s, 'spWeiss', .0106, .0008, 0, 0, zf - .003 + i * .0018, 0); }, cx, SY, 0); A.klick([.2, .12, .05], [0, .05, 0], 'Scheibe von Hand anwerfen', () => { hand(p.z); p.app.geraeteplatz.passe(); }, null, S);
    const faden = reihe(3).map(() => A.draht('#f4efe0', .0008)), G3 = STUECK.map((r, i) => A.gruppe(s => { if (!i) return; const h = r * 2.1; s.zyl('messing', r, h, 0, -.024 - h / 2, 0, { n: 30 }).zyl('messing', r * .35, .008, 0, -.02, 0, { n: 18 }); ring(s, 'chrom', .005, .0009, 0, -.011, 0); })), rest = STUECK.map((r, i) => A.gruppe(s => { if (i) s.zyl('messing', r, r * 2.1, 0, r * 1.05, 0, { n: 30 }).zyl('messing', r * .35, .008, 0, r * 2.1 + .004, 0, { n: 18 }); }, .06 + i * .038, 0, .16));
    rest.forEach((g, i) => i && A.klick([.034, .05, .034], [0, .02, 0], BREMSE.massen[i] + ' g an den Faden hängen', () => { p.z.last = i; neu(p.z); p.app.geraeteplatz.passe(); }, null, g)); const oben = RY - .06; G3.forEach((g, i) => i && A.zieh([.05, .08, .05], [0, -.03, 0], 'Loslassen (ziehen: wieder hochheben)', { entlang: [0, 1, 0], beginn: () => { const z = p.z; z.fest = true; z.w = 0; z.t = 0; return z.weg; }, zieh: (d, v) => { p.z.weg = klemm(v - d, 0, BREMSE.weg); } }, g, () => { p.z.fest = !p.z.fest; }));
    A.kabel('blau', ng.ort('minus'), [[.28, .012, .02], [.12, .004, -.04]], magnetbuchse(cx, 0, -1, -1)); A.kabel('rot', ng.ort('plus'), [[.41, .02, .06]], T.ort(1)); A.kabel('rot', T.ort(-1), [[.2, .012, .13], [.06, .004, .1]], magnetbuchse(cx, 0, 1, 1)); spulenbruecke(A, cx); A.kabel('schwarz', [cx - .122, SY - .02, .01], [[-.26, .06, .08], [-.3, .01, .14]], dz.buchse(1));
    A.zeige = z => {
      const an = z.last > 0, y = oben - z.weg; S.rotation.z = wickel.rotation.z = -z.phi; wickel.visible = an; R.forEach(r => { r.rotation.z = -z.weg / .018; }); G3.forEach((g, i) => { g.visible = an && i === z.last; g.position.set(xm, y, zf); }); rest.forEach((g, i) => { g.visible = i !== z.last; });
      faden[0]([cx - .0105, SY, zf], [x1 - .0205, RY, zf], an); faden[1]([x1, RY + .018, zf], [x2, RY + .018, zf], an); faden[2]([xm - .0025, RY, zf], [xm, y - .006, zf], an);
      T.druck(z.an); dz(n(z.w, 2)); ng.zeige(true, z.an ? z.I * 7 : 0, z.an ? z.I : 0);
    };
  }
};
// ---------------------------------------------------------------- Magnet im Kupferrohr
const Y0 = .1, nullen = z => { z.lauf = false; z.t = 0; z.s = [0, 0]; z.erg = [0, 0]; }, rohr = {
  blick: z => z.art ? [.02, .66, 0, 1.3, 1.62, -.06, .04] : [.05, .66, 0, 1.1, 1.62, -.1, .04], details: [z => z.art ? [.09, .16, .04, .56, .34, 0, .2] : [-.03, .16, .04, .4, .3, 0, .2], z => [z.art * .09, 1.2, .04, .5, .34, 0, .16]], blicke: ['Aufbau', 'Unteres Ende', 'Oberes Ende'],
  wissen: 'Das Rohr ist 1,20 m lang. Reibung an der Wand ist nicht berücksichtigt. Bei −196 °C leitet Kupfer ungefähr sechsmal so gut wie bei Raumtemperatur. Durch den Schlitz kann der Strom nicht mehr ganz herum fließen, aber noch in kleinen Wirbeln daneben.',
  start: { art: 0, r: 0, r2: 2, m: 1, t: 0, lauf: false, s: [0, 0], erg: [0, 0], klar: true },
  felder: (p, z) => [
    wahl(p, 'Versuch', 'art', ['ein Rohr', 'Wettrennen'], () => { nullen(z); p.app.geraeteplatz.passe(); }), ...['Rohr', 'Rohr links'].map((t, i) => ({ ...wahl(p, t, 'r', ROHRE.map(r => r.n), () => nullen(z)), wenn: () => !!z.art === !!i })), { ...wahl(p, 'Rohr rechts', 'r2', ROHRE.map(r => r.n), () => nullen(z)), wenn: () => z.art }, { ...wahl(p, 'Körper', 'm', ['Stahlstück', 'Magnet'], () => nullen(z)), wenn: () => !z.art },
    tasten(knopf(() => z.lauf ? 'Fällt …' : z.art ? 'Beide loslassen' : 'Oben loslassen', () => { nullen(z); z.lauf = true; }, true, () => z.lauf), um(p, 'klar', 'Ins Rohr sehen', 'Rohr undurchsichtig')), { ...werte(['Stoppuhr', () => n(z.erg[0] || z.t, 2) + ' s']), wenn: () => !z.art }, { ...werte(['Stoppuhr links', () => n(z.erg[0] || z.t, 2) + ' s'], ['Stoppuhr rechts', () => n(z.erg[1] || z.t, 2) + ' s']), wenn: () => z.art }
  ],
  takt(z, dt) { if (!z.lauf) return; z.t += dt; for (const i of [0, 1].slice(0, z.art + 1)) { if (z.erg[i]) continue; const m = z.art || z.m, r = i ? z.r2 : z.r; z.s[i] = fallweg(z.t, m ? ROHRE[r].v : Infinity); if (z.s[i] >= ROHRL) { z.s[i] = ROHRL + .055; z.erg[i] = rohrzeit(r, m); GERAEUSCH.aufprall(.35, m ? 700 : 1200); } } if (z.erg[0] && (z.erg[1] || !z.art)) z.lauf = false; },
  zeile: z => z.art ? [ROHRE[z.r].n + ' gegen ' + ROHRE[z.r2].n, 'zwei Magnete', z.erg[1] ? n(z.erg[0], 2) + ' und ' + n(z.erg[1], 2) : ''] : [ROHRE[z.r].n, z.m ? 'Magnet' : 'Stahl', z.erg[0] ? n(z.erg[0], 2) : ''], gesperrt: z => z.lauf,
  bau(A, p) {
    ausruesten(A); const X = [0, .18], xs = .09, zp = .04, mitte = Y0 + ROHRL / 2, oben = Y0 + ROHRL; A.gruppe(s => { dreifuss(s, xs, -.12, 1.4, 2.4); for (const y of [.32, 1.12]) muffe(s, xs, y, -.12); });
    const halt = X.map(x => A.gruppe(s => { for (const y of [.32, 1.12]) { querstange(s, x, xs, y, -.12); laengsstange(s, x, y, -.13, zp - .016); s.kasten('spGrauguss', .04, .02, .012, x, y, zp - .016); } s.kasten('esKarton', .13, .05, .13, x, .026, zp).kasten('fvTuch', .12, .004, .12, x, .052, zp); }));
    const R = X.map(x => ROHRE.map((r, i) => reihe(2).map(k => A.gruppe(s => { if (i === 3) return void s.zyl('ivPlast', .0115, ROHRL, x, mitte, zp, { n: 32, offen: true }); if (k) s.zyl('ivRohrklar', .0115, ROHRL, x, mitte, zp, { n: 32, offen: true }); else s.zyl(i === 1 ? 'ivReif' : 'mfKupfer', .0115, ROHRL, x, mitte, zp, { n: 32, offen: true }).zyl('mfKupferdunkel', .0095, ROHRL, x, mitte, zp, { n: 28, offen: true }); if (i === 2) s.kasten('schwarz', .0032, ROHRL * .985, .0014, x, mitte, zp + .0112); for (const y of [Y0, oben]) ring(s, i === 1 ? 'ivReif' : 'mfKupfer', .0105, .001, x, y, zp, flach); }))));
    const magnet = s => s.zyl('mfRotmagnet', .0078, .012, 0, .006, 0, { n: 26 }).zyl('mfGruen', .0078, .012, 0, -.006, 0, { n: 26 }), K = [A.gruppe(s => s.zyl('chrom', .0078, .024, 0, 0, 0, { n: 26 })), A.gruppe(magnet), A.gruppe(magnet)], zweit = ['mfRotmagnet', 'chrom'].map((m, i) => A.gruppe(s => { s.zyl(m, .0078, .024, .2, .0085, .16, { ...quer, n: 26 }); if (!i) s.zyl('mfGruen', .0079, .012, .206, .0085, .16, { ...quer, n: 26 }); })), uhr = [A.messgeraet('ivUhr', .4, .08, -.3), A.messgeraet('ivUhr', -.24, .08, .3)];
    const los = () => { const z = p.z; if (!z.lauf) { nullen(z); z.lauf = true; } }; for (const [i, x] of X.entries()) A.klick([.06, .1, .06], [x, oben + .02, zp], 'Oben loslassen', los, i ? () => p.z.art : null); A.klick([.08, .05, .05], [.2, .01, .16], 'Anderen Körper nehmen', () => { if (!p.z.lauf) { p.z.m = p.z.m ? 0 : 1; nullen(p.z); } }, () => !p.z.art);
    A.zeige = z => { const ort = i => oben + .014 - z.s[i] * (ROHRL + .014) / ROHRL + (z.s[i] > ROHRL ? .012 : 0); R.forEach((Q, j) => Q.forEach((q, i) => q.forEach((g, k) => { g.visible = (!j || !!z.art) && i === (j ? z.r2 : z.r) && k === (z.klar && i < 3 ? 1 : 0); }))); halt[1].visible = !!z.art; K.forEach((g, i) => { g.visible = i === 2 ? !!z.art : i === (z.art ? 1 : z.m); g.position.set(X[+(i === 2)], ort(+(i === 2)), zp); }); zweit.forEach((g, i) => { g.visible = !z.art && i !== (z.m ? 0 : 1); }); uhr[z.art ? 1 : 0](n(z.erg[0] || z.t, 2)); if (z.art) uhr[0](n(z.erg[1] || z.t, 2)); else uhr[1]('–'); };
  }
};
// ---------------------------------------------------------------- Energieübertragung
const UE = [1, 5, 10, 20], fern = {
  strom: true, blick: [0, .13, .02, 1.26, .56, -.05, .34], details: [[.36, .12, .06, .42, .32, -.2, .25], [-.2, .12, .04, .5, .32, .1, .25]], blicke: ['Aufbau', 'Lampe', 'Erster Trafo'],
  wissen: 'Die Lampe ist für 6 V und 3 W gebaut. Der lange Draht wird durch einen Schiebewiderstand nachgebildet. Beide Transformatoren zusammen haben 97 % Wirkungsgrad. Vorsicht im echten Versuch: Bei 1 zu 20 liegen schon 120 V auf der Leitung, das ist lebensgefährlich.',
  start: { ue: 0, R: 30, an: false },
  felder: (p, z) => [tasten(um(p, 'an', 'Einschalten', 'Ausschalten', null, true)), wahl(p, 'Transformatoren', 'ue', ['ohne', '1 : 5', '1 : 10', '1 : 20']), regler(p, 'Widerstand der Leitung', 'R', 0, 100, 5, 'Ω'), werte(['Leitung', () => z.an ? n(fern.L(z).I * 1000, 0) + ' mA' : '0 mA'], ['Lampe', () => z.an ? n(fern.L(z).UL, 1) + ' V' : '0,0 V'])],
  L: z => netzleitung(UE[z.ue], z.R),
  zeile: z => { const l = fern.L(z), a = z.an ? 1 : 0; return [z.ue ? '1 : ' + UE[z.ue] : 'ohne', z.R, n(l.I * a, 3), '', '']; },
  bau(A, p) {
    ausruesten(A); const netz = A.geraet('vsStelltrafo', -.47, -.12), dreh = drehknopfTrafo(netz), iL = A.messgeraet('ivMA', -.02, -.2), uL = A.messgeraet('ivVolt', .45, -.17, -.15); A.leiste([-.47, -.25, .05]);
    const trafo = (x, w) => { const g = A.gruppe(s => { ukern(s); joch(s, 0, .13, 0); s.kasten('spGrauguss', .16, .008, .08, 0, .004, 0); spuleSteck(s, 'mfWdg300', -.05 * w, .038, 0); spuleSteck(s, 'mfWdg600', .05 * w, .038, 0); s.kasten('kvWarn', .02, .014, .001, .05 * w, .052, .0632); }, x, 0, .03); return g; }, T = [trafo(-.24, 1), trafo(.24, -1)];
    A.gruppe(s => { isolatorstuetze(s, -.13, .2); isolatorstuetze(s, .13, .2, 'gruen'); s.kasten('spGrauguss', .27, .006, .07, 0, .003, .1).zyl('spWeiss', .026, .24, 0, .045, .1, { ...quer, n: 30 }).zyl('mfKupferdunkel', .0268, .22, 0, .045, .1, { ...quer, n: 30 }); for (const a of seiten) s.kasten('spGrauguss', .012, .09, .07, a * .127, .045, .1); s.zyl('chrom', .004, .25, 0, .085, .1, { ...quer, n: 12 }); s.kasten('spWeiss', .09, .1, .012, .47, .055, .1).kasten('spGrauguss', .1, .008, .07, .47, .004, .1).zyl('schwarz', .012, .02, .47, .05, .115, { ...tief, n: 24 }); });
    const schieb = A.gruppe(s => s.kasten('schwarz', .022, .03, .03, 0, 0, 0).kasten('messing', .006, .02, .008, 0, -.02, 0), 0, .088, .1); A.zieh([.05, .06, .05], [0, 0, 0], 'Widerstand der Leitung verstellen', { entlang: [1, 0, 0], beginn: () => p.z.R, zieh: (d, v) => { p.z.R = round(klemm(v + d * 500, 0, 100) / 5) * 5; } }, schieb);
    A.gruppe(s => kugel(s, 'glas', .013, 0, 0, 0, 24), .47, .05, .138); const glut = A.punkt(.02, '#fff0c0', .47, .05, .138), schein = A.punkt(.3, '#ffcf80', .47, .05, .145); A.gruppe(s => s.rohr('mfKupfer', [[-.13, .17, .2], [0, .162, .2], [.13, .17, .2]], .0008, 5));
    const B = (x, i, b) => [x + i * .05 + b * .02, .072, .103], mit = A.gruppe(s => { const l = (f, ...q) => A.legen(s, f, q[0], q.slice(1, -1), q[q.length - 1]); l('rot', netz.ort(124, 144), [-.4, .03, .06], [-.35, .012, .16]  , B(-.24, -1, -1)); l('blau', netz.ort(124, 159), [-.41, .012, .1], [-.3, .004, .2], B(-.24, -1, 1)); l('rot', B(-.24, 1, -1), [-.2, .1, .17], [-.16, .17, .2], [-.13, .176, .2]); l('rot', [.13, .176, .2], [.16, .17, .2], [.2, .1, .17], B(.24, -1, 1)); l('blau', B(-.24, 1, 1), [-.166, .06, .13], [-.15, .046, .12], [-.125, .05, .1]); l('blau', [.125, .05, .1], [.15, .046, .12], [.166, .06, .13], B(.24, -1, -1)); l('rot', B(.24, 1, -1), [.29, .02, .17], [.38, .006, .19], [.44, .06, .108]); l('blau', B(.24, 1, 1), [.33, .02, .15], [.4, .006, .16], [.5, .04, .108]); }), ohne = A.gruppe(s => { const l = (f, ...q) => A.legen(s, f, q[0], q.slice(1, -1), q[q.length - 1]); l('rot', netz.ort(124, 144), [-.36, .04, .12], [-.2, .1, .2], [-.13, .176, .2]); l('rot', [.13, .176, .2], [.28, .1, .2], [.44, .06, .108]); l('blau', netz.ort(124, 159), [-.36, .01, .12], [-.2, .02, .12], [-.125, .05, .1]); l('blau', [.125, .05, .1], [.28, .02, .14], [.5, .04, .108]); });
    A.kabel('schwarz', uL.buchse(-1), [[.4, .02, -.02]], [.44, .05, .096]); A.kabel('schwarz', uL.buchse(1), [[.5, .02, -.02]], [.5, .05, .096]);
    A.zeige = z => { const l = fern.L(z), a = z.an ? 1 : 0, P = klemm(l.PL / 3 * a, 0, 1); T.forEach(t => { t.visible = z.ue > 0; }); mit.visible = z.ue > 0; ohne.visible = !z.ue; schieb.position.x = -.1 + z.R / 100 * .2; iL(n(l.I * a * 1000, 0)); uL(n(l.UL * a, 1)); dreh(trafoU(a * LAMPE.U)); const h = P ** 1.7; glut.visible = schein.visible = P > .02; glut.scale.setScalar(.018 + .02 * h); glut.material.opacity = min(1, .2 + h); schein.material.opacity = h * .8; schein.scale.setScalar(.12 + .3 * h); };
  }
};
// ---------------------------------------------------------------- Ringentladung
const entlad = {
  strom: true, blick: [0, .13, 0, 1.0, .5, -.05, .3], details: [[.13, .15, .07, .3, .26, .8, .14], [.13, .15, .07, .3, .26, -.77, .1]], blicke: ['Aufbau', 'Von der Seite', 'In den Ring'],
  wissen: 'Der Sender arbeitet mit zwei Röhren im Gegentakt. Der Kupferring steht senkrecht um die Kugel, deshalb liegt seine Achse waagerecht. Die Kugel enthält Neon bei kleinem Druck. Leitungen in die Kugel hinein gibt es nicht. Ladungen, die einmal frei sind, halten das Leuchten auch bei etwas kleinerer Spannung aufrecht. Das ist hier vereinfacht.',
  start: { U: 0, f: 80, an: false, hell: 0 },
  felder: (p, z) => [tasten(um(p, 'an', 'Sender einschalten', 'Sender ausschalten', null, true)), regler(p, 'Spannung für den Sender', 'U', 0, 300, 5, 'V'), regler(p, 'Frequenz', 'f', 60, 100, 5, 'MHz')],
  takt(z, dt) { const s = zuendspannung(z.f), an = z.an && z.U > s * (z.hell > .02 ? .9 : 1), Z = an ? .3 + ringleuchten(z.U, z.f) : 0; z.hell += (Z - z.hell) * min(1, dt * 9); },
  zeile: z => [z.an ? z.U : 0, z.f, z.hell < .03 ? 'dunkel' : z.hell < .8 ? 'schwacher Ring' : z.hell < 1.6 ? 'heller Ring' : 'sehr heller Ring'],
  bau(A) {
    ausruesten(A); const n1 = A.geraet('ivHfNetz', -.4, -.1, .12), n2 = A.geraet('ivHfSender', -.17, -.12), kU = n1.zeiger(122, 62, 13), kf = n2.zeiger(85, 162, 10), cx = .14, cz = .07, cy = .15, w = .8, or = (x, y, z) => [cx + x * cos(w) + z * sin(w), y, cz - x * sin(w) + z * cos(w)]; A.leiste([-.4, -.22, .05]);
    A.teil('ringentladung', cx, 0, cz, w); /* Der Kupferring steht senkrecht, der Leuchtring liegt in derselben Ebene */ const lampe = A.punkt(.03, '#ff9a30', ...n1.ort(44, 24, .012)), T = [[.05, .012, '#ff6a3a', .9], [.05, .02, '#ff3c1c', .5], [.047, .006, '#ffd0a8', .9]].map(([r, d, f, o]) => { const m = A.eben(new THREE.TorusGeometry(r, d, 16, 60), leuchten({ color: f, blending: THREE.AdditiveBlending }), ...or(-.004, cy, 0)); m.rotation.y = w + flach; m.userData.o = o; return m; }), licht = A.punkt(.34, '#ff5a2a', cx, cy, cz);
    A.kabel('rot', n2.ort(30, 36, .014), [[-.25, .06, .1], [-.1, .006, .24], [cx + .1, .006, cz + .17]], or(0, .035, .1), .0026); A.kabel('rot', n2.ort(140, 36, .014), [[-.07, .08, .02], [-.03, .012, -.06]], or(0, .035, -.1), .0026); for (const x of [108, 136]) A.kabel(x < 120 ? 'blau' : 'rot', n1.ort(x, 108), [[-.32, .05, .05 + (x - 108) / 900]], n2.ort(x < 120 ? 30 : 46, 172));
    A.zeige = z => { const h = z.hell * (1 + .04 * sin(performance.now() / 40)); T.forEach(m => { m.visible = h > .02; m.material.opacity = min(.8, m.userData.o * min(1.1, h) * .55); m.scale.set(1, 1, .7 + .4 * min(1, h)); }); licht.visible = h > .02; licht.material.opacity = min(.4, h * .2); lampe.visible = z.an; kU(2.2 - z.U / 300 * 4.4); kf((80 - z.f) / 20 * 2.09); };
  }
};
export const INDUKTIONSVERSUCHE = { ringversuch, lenz, leiterinduktion: leiter, waltenhofen: walten, scheibenbremse: bremse, wirbelrohr: rohr, fernleitung: fern, ringentladung: entlad, ...INDUKTIONSGERAETE };
export class Induktionsplatz extends Sammlungsplatz {
  constructor(app) { super(app, 'induktionsplatz', 'Induktion und Wirbelströme', INDUKT, [11.73, 5.6], .4, 'A313'); }
  get versuche() { return INDUKTIONSVERSUCHE; }
}

