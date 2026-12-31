// Vakuskop C nach Gaede, Leybold 160 23, am Zwischenstück 554 00 mit aufgesetztem Entladungsrohr 554 16, wie es die Gerätekarte vorschlägt.
// Zu jeder Leuchterscheinung wird der Druck gemessen: Stellung II von 35 bis 2 Torr, Stellung III von 3 bis 0,05 Torr.
import * as THREE from 'three';
import { werte, anzeige } from './laborplatz.js';
import { knopf, tasten } from './messgeraete.js';
import { neueMaterialien, leinwand } from './material.js';
import { kugel, drehteil, seiten, tief, quer } from './nachbau.js';
import { zahl as n, klemm, schein } from './versuchsaufbau.js';
import { wahl, um } from './sammlungsplatz.js';
import { ausruesten } from './schrankplatz.js';
import { zwischenstueck } from './atomgeraete.js';
import { VK, vakuskop, hgsegment } from './druckgeraete.js';
import { vakuanzeige } from './sammlungsauftraege.js';
import { GERAEUSCH as Ton } from './ton.js';

const { PI, sin, sqrt, exp, min, max, abs, random, floor } = Math, C = [-.02, .228, -.1], ZV = C[2] + .1405, YR = C[1] + .132, ROHR = .322;      // Kreuzung des Zwischenstücks, Drehachse des Vakuskops, Achse des Entladungsrohrs
const STELL = ['I · liegend', 'II · U-Rohr', 'III · Kompression'], WINKEL = [-PI / 2, 0, -PI], MITTE = -.0595, druck = z => z.luft + z.wasser, lies = z => vakuanzeige(z.stell, z.stell === 2 ? z.fang : z.luft, z.stell === 2 ? 0 : z.wasser);
neueMaterialien({ vvElektrode: { color: '#b9bdbd', roughness: .3, metalness: .6 }, vvKarton: { color: '#1a1e24', roughness: .95 }, vvSteck: { color: '#1c1d1f', roughness: .5 } });
export const leuchtart = (p, an = true) => !an ? 'aus' : p > 45 ? 'dunkel' : p > 8 ? 'dünner Leuchtfaden' : p > 2.2 ? 'breite rosa Säule' : p > .3 ? 'Säule mit Schichten' : p > .07 ? 'Dunkelraum wächst' : 'Glas leuchtet grün';
// Gasentladung: links Anode, rechts Kathode. Längen in mm, Rohr 322 mm lang
function entladung(g, p, t) {
  const B = 966, H = 132, k = 3; g.clearRect(0, 0, B, H); if (p > 45) return; g.globalCompositeOperation = 'lighter'; const m = H / 2, quer2 = (x, b, farbe, a, h = 60) => { const v = g.createRadialGradient(0, 0, 0, 0, 0, 1); v.addColorStop(0, `rgba(${farbe},${a})`); v.addColorStop(.55, `rgba(${farbe},${a * .6})`); v.addColorStop(1, `rgba(${farbe},0)`); g.save(); g.translate(x, m); g.scale(b, h); g.fillStyle = v; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); g.restore(); };
  if (p > 8) { const d = 3 + 26 * (45 - p) / 37; for (const [w, a] of [[d * 2.2, .16], [d, .45], [d * .4, .8]]) { g.strokeStyle = `rgba(226,120,220,${a})`; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); for (let x = 6; x <= B - 6; x += 12) { const f = sin(PI * x / B) * (p / 45), y = m + f * (24 * sin(x * .013 + t * 3.1) + 13 * sin(x * .031 - t * 4.7)); x === 6 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); } quer2(B - 14, 16, '150,160,255', .9, 30); g.globalCompositeOperation = 'source-over'; return; }
  const dk = min(330, 7 / p), gl = min(120, 12 + dk * .9), fa = min(130, 10 + dk * 1.1), ende = 322 - 4 - dk - gl - fa, stark = klemm(.4 + p * .1, .4, .62) * klemm(p / .1, .12, 1);
  if (ende > 12) { const s = klemm((2.4 - p) / 1.4, 0, 1), w = 9 + 9 / sqrt(max(p, .12)), z = max(1, floor(ende / w)), b = ende / z; if (s < 1) { const v = g.createLinearGradient(0, 0, 0, H); v.addColorStop(0, 'rgba(255,120,160,0)'); v.addColorStop(.5, `rgba(255,128,168,${stark * (1 - s * .8)})`); v.addColorStop(1, 'rgba(255,120,160,0)'); g.fillStyle = v; g.fillRect(0, 0, ende * k - 40, H); g.save(); g.beginPath(); g.rect(ende * k - 40, 0, 60, H); g.clip(); quer2(ende * k - 40, 52, '255,128,168', stark * (1 - s * .8), 62); g.restore(); } if (s > 0) for (let i = 0; i < z; i++) quer2((i + .5 + .05 * sin(t * 5 + i)) * b * k, b * k * .52, '255,132,172', stark * s, 60); }
  const x0 = (322 - 4 - dk - gl) * k; if (dk < 300) quer2(x0 + gl * k * .55, gl * k * .62, '130,150,255', klemm(.8 - dk / 330, .1, .75) * klemm(p / .09, .12, 1), 58); quer2(B - 10, 10, '255,170,150', klemm(p * 3, .1, .7), 40);
  const gruen = klemm((.09 - p) / .06, 0, 1); if (gruen) { const v = g.createLinearGradient(0, 0, 0, H); for (const [q, a] of [[0, .85], [.18, .4], [.5, .16], [.82, .4], [1, .85]]) v.addColorStop(q, `rgba(120,255,120,${a * gruen})`); g.fillStyle = v; g.fillRect(0, 0, B, H); } g.globalCompositeOperation = 'source-over';
}
// Beide Skalen vergrößert, wie durch eine Lupe
function lupe(g, z, da) {
  const H = 250; g.fillStyle = '#eef1ef'; g.fillRect(0, 0, 340, H); g.font = '13px Arial'; g.textAlign = 'center'; g.fillStyle = '#1b2126'; if (!da) { g.fillText('Das Quecksilber fließt um.', 170, 120); return; }
  if (!z.stell) { g.fillText('Stellung I: Das Quecksilber liegt im Gefäß.', 170, 112); g.fillText('Beide Messrohre sind mit der Apparatur verbunden.', 170, 134); return; }
  const rohr = (x, oben, unten, b, zu) => { g.fillStyle = '#fff'; g.fillRect(x - b, oben, 2 * b, unten - oben); g.strokeStyle = '#7f9298'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - b, unten); g.lineTo(x - b, oben); if (zu) g.bezierCurveTo(x - b, oben - b, x + b, oben - b, x + b, oben); else g.moveTo(x + b, oben); g.lineTo(x + b, unten); g.stroke(); }, hg = (x, oben, unten, b) => { g.fillStyle = '#8d949a'; g.fillRect(x - b, oben, 2 * b, unten - oben); g.beginPath(); g.ellipse(x, oben, b, b * .4, 0, 0, 7); g.fill(); };
  if (z.stell === 1) {
    const p = min(35, druck(z)), Y = v => 226 - v * 5.6; rohr(96, 26, H, 13, true); rohr(224, 0, H, 13, false); hg(96, Y(17.5 + p / 2), H, 11.5); hg(224, Y(17.5 - p / 2), H, 11.5);
    g.fillStyle = '#1b2126'; for (let i = 0; i <= 35; i++) { const y = Y(i), l = i % 5 ? 11 : 20; g.fillRect(114, y - .7, l, 1.4); g.fillRect(206 - l, y - .7, l, 1.4); if (i % 5 === 0) g.fillText(i, 160, y + 4.5); } g.fillText('zu', 96, 14); g.textAlign = 'left'; g.fillText('zum Gefäß', 246, 20); g.fillText('Lies oben an', 246, 92); g.fillText('der Kuppe ab.', 246, 108); g.fillText('1 mm = 1 Torr', 246, 130);
  } else { const y = p => 26 + 208 * sqrt(p / 3), p = min(3.4, z.fang); rohr(140, 24, H, 11, true); hg(140, min(H - 4, max(25, y(p))), H, 9.5); g.fillStyle = '#a02a1e'; g.textAlign = 'left'; for (const v of [.05, .1, .2, .5, 1, 1.5, 2, 2.5, 3]) { g.fillRect(156, y(v) - 1, 18, 2); g.fillText(n(v, v < .1 ? 2 : 1), 182, y(v) + 5); } g.fillText('Torr', 232, 30); g.fillStyle = '#1b2126'; g.textAlign = 'right'; g.fillText('gepresstes Gas', 120, 34); g.fillText('Quecksilber', 120, 226); }
}
const lueften = (z, voll) => { z.luft = voll ? 760 : min(760, z.luft + max(.12, z.luft * .7)); if (voll) { z.pumpe = false; z.wasser = z.tropfen = 0; z.hv = false; } Ton.zischt?.(voll ? .8 : .2, .15); };
export const vakuversuch = {
  strom: true, blick: [.02, .215, .02, 1.06, .5, 0, .28], details: [[C[0] + .005, C[1], ZV, .25, .25, .12, .06], [C[0], YR - .01, C[2], .44, .2, 0, .12]], blicke: ['Aufbau', 'Vakuskop', 'Entladung'],
  wissen: 'Wolfgang Gaede baute auch die erste Drehschieberpumpe für hohes Vakuum. In Stellung I ist jedes Messrohr leer gepumpt wie die Apparatur. In Stellung II hält der Druck der Luft das Quecksilber im offenen Schenkel tiefer, der Höhenunterschied in Millimetern ist der Druck in Torr. In Stellung III schiebt das Quecksilber die Luft aus dem weiten in das enge Röhrchen. Dampf wird dabei flüssig und fehlt in der Anzeige. Der Schliff ist gefettet, damit er sich drehen lässt und dicht bleibt.',
  start: { luft: 760, wasser: 0, tropfen: 0, pumpe: false, hahn: true, hv: false, stell: 0, fang: 760, t: 0 },
  felder: (p, z) => [
    tasten(knopf(() => z.pumpe ? 'Pumpe aus' : 'Pumpe ein', () => { z.pumpe = !z.pumpe; Ton.lampe(); }, true), um(p, 'hahn', 'Absperrhahn öffnen', 'Absperrhahn schließen')),
    tasten(knopf('Etwas Luft einlassen', () => lueften(z, false), false, () => z.luft > 700), knopf('Wassertropfen', () => { z.tropfen = 1; Ton.plopp?.(.3); }), knopf('Belüften', () => lueften(z, true))),
    wahl(p, 'Stellung des Vakuskops', 'stell', STELL, i => { z.fang = i === 2 ? z.luft : z.fang; }), tasten(um(p, 'hv', 'Hochspannung einschalten', 'Hochspannung ausschalten', () => Ton.lampe(), true)),
    anzeige('Skala am Vakuskop', 250, g => lupe(g, z, p.umgelegt !== false)),
    werte(['Anzeige', () => { const v = lies(z), q = z.stell === 1 ? druck(z) : z.fang; return !z.stell ? 'keine in Stellung I' : v !== null ? 'ablesbar' : z.stell === 1 ? q > 35 ? 'Druck zu hoch' : 'zu klein, nimm III' : q > 3 ? 'Druck zu hoch' : 'am Ende der Skala'; }], ['Im Entladungsrohr', () => leuchtart(druck(z), z.hv)])
  ],
  takt(z, dt, p) {
    if (z.pumpe) z.t += dt; if (z.pumpe && z.hahn) z.luft = .012 + (z.luft - .012) * exp(-dt / 3.2); else z.luft = min(760, z.luft + dt * .0006); const zieht = z.pumpe && z.hahn, ziel = z.tropfen > 0 ? zieht ? 9 : 17.5 : zieht ? 0 : z.wasser;
    z.tropfen = max(0, z.tropfen - dt / (zieht ? 28 : 400)); z.wasser += (ziel - z.wasser) * min(1, dt * .9); if (z.wasser < 1e-4) z.wasser = 0; if (zieht || z.hv && druck(z) < 45 || z.tropfen > 0) p.app.unruhe(200);
  },
  gesperrt: z => lies(z) === null,
  zeile: z => { const v = lies(z); return [['I', 'II', 'III'][z.stell], n(v, z.stell === 1 ? 0 : v < .1 ? 2 : 1), n(v * 1.333, z.stell === 1 ? 0 : v < .1 ? 2 : 1), leuchtart(druck(z), z.hv)]; },
  bau(A, p) {
    ausruesten(A); A.teil('drehschieber', -.4, 0, -.05); const HV = A.geraet('phywe25', .4, -.09), dU = HV.zeiger(49, 100, 18); A.leiste([-.4, -.2, .03], [.4, -.21, .04]);
    // Zwischenstück: Hülse für das Vakuskop nach vorn, Kernschliff nach oben, Belüftungshahn nach hinten
    const zw = A.gruppe(s => zwischenstueck(s, false), ...C); zw.rotation.y = -PI / 2;
    A.gruppe(s => {
      const [x, y, z] = C; s.kasten('vvKarton', .5, .46, .003, x, .232, z - .185); for (const a of seiten) s.kasten('vvKarton', .003, .1, .07, x + a * .2, .05, z - .22); s.kasten('spGrauguss', .2, .016, .13, x, .008, z - .035).zyl('chrom', .0062, .33, x + .075, .175, z - .06, { n: 18 }).kasten('spGrauguss', .024, .026, .026, x + .075, y + .02, z - .06).rohr('chrom', [[x + .075, y + .02, z - .06], [x + .05, y + .02, z - .03], [x + .024, y + .02, z - .004]], .0042).kasten('schwarz', .03, .016, .03, x + .002, y + .02, z).zyl('schwarz', .0065, .014, x + .094, y + .02, z - .06, { ...quer, n: 16 });
      // Schlauch zur Pumpe mit Stopfen in der unteren Hülse, Tropfgefäß am Belüftungshahn
      s.zyl('dvGummi', .0118, .02, x, y - .142, z, { n: 26, r2: .0095 }).rohr('dvGummi', [[x, y - .148, z], [x - .001, y - .172, z + .003], [x - .022, .03, z + .02], [x - .1, .014, z + .055], [x - .2, .02, .03], [-.31, .09, .16], [-.385, .19, .2], [-.396, .21, .175]], .0072, 14); drehteil(s, 'thGlas', [[.004, 0], [.006, .004], [.017, .014], [.02, .027], [.016, .04], [.006, .048], [.0055, .06]], x, y - .012, z - .13, 0, 0, 0, 30); s.rohr('dvGummi', [[x, y, z - .1], [x, y + .002, z - .114]], .0062, 12);
      // Entladungsrohr mit zwei Scheibenelektroden, der Stutzen sitzt auf dem Kernschliff
      drehteil(s, 'aqGlas', [[.004, -.194], [.012, -.19], [.0195, -.182], [.0225, -.17], [.0225, .17], [.0195, .182], [.012, .19], [.004, .194]], x, YR, z, 0, 0, PI / 2, 44); drehteil(s, 'aqGlas', [[.0098, .058], [.0082, .1], [.0078, .112]], x, y, z, 0, 0, 0, 30);
      for (const a of seiten) s.zyl('vvElektrode', .0165, .003, x + a * .161, YR, z, { ...quer, n: 36 }).zyl('vvElektrode', .0018, .034, x + a * .18, YR, z, { ...quer, n: 12 }).zyl('vvSteck', .0075, .024, x + a * .206, YR, z, { ...quer, n: 24 }).zyl('chrom', .0042, .012, x + a * .222, YR, z, { ...quer, n: 18 }); for (const a of seiten) s.zyl('chrom', .0052, YR - .03, x + a * .13, (YR - .03) / 2, z, { n: 16 }).zyl('spGrauguss', .03, .03, x + a * .13, .015, z, { n: 30, r2: .024 }).kasten('spGrauguss', .016, .012, .05, x + a * .13, YR - .028, z);
      A.legen(s, 'rot', HV.ort(187, 76), [[.55, .24, .06], [.5, .42, -.06], [.1, .47, -.14], [-.2, .42, -.14]], [x - .228, YR + .006, z], .0024); A.legen(s, 'schwarz', HV.ort(187, 124), [[.53, .08, .08], [.42, .02, .11], [.26, .05, .02], [.23, .24, -.07]], [x + .23, YR, z], .0024);
    });
    const tex = leinwand(966, 132, () => {}), G = tex.image.getContext('2d'), glut = A.eben(new THREE.PlaneGeometry(ROHR, .044), schein({ map: tex, side: THREE.DoubleSide }), C[0], YR, C[2]), hof = A.punkt(.2, '#c08cff', C[0], YR, C[2] + .02), tropfen = A.gruppe(s => kugel(s, 'drFluessig', .0075, 0, 0, 0, 16), C[0], C[1] + .004, C[2] - .13);
    // Vakuskop mit Quecksilber für jede Stellung
    const K = A.gruppe(s => vakuskop(s), C[0], C[1], ZV), { auf, zu, u, fein, kappe, topf, eng, weit } = VK, m = (auf + zu) / 2, R = (auf - zu) / 2, RI = .0037, hgI = A.gruppe(s => s.dazu('dvHg', hgsegment(.0062, .042)), 0, 0, 0, K);
    const hgII = A.gruppe(s => s.rohr('dvHg', [[auf, -.092, 0], [auf, u, 0], ...[1, 2, 3, 4, 5, 6, 7].map(i => [m + R * Math.cos(-i * PI / 8), u + R * sin(-i * PI / 8), 0]), [zu, u, 0], [zu, -.092, 0]], RI, 14).zyl('dvHg', .0035, .003, 0, -.0325, 0, { n: 16 }), 0, 0, 0, K), l = A.saeule('dvHg', RI, zu, -.0925, 0, K), r = A.saeule('dvHg', RI, auf, -.0925, 0, K);
    const hgIII = A.gruppe(s => { drehteil(s, 'dvHg', [[.0005, .0125], [.0158, .0128], [.0163, .014], [.0163, .0212], [.015, .0244], [.0095, .0268], [.0026, .029]], 0, 0, 0, 0, 0, 0, 36); s.rohr('dvHg', [[0, .027, 0], [0, .045, 0], [-.0002, .062, 0], [-.0035, .0695, 0], [-.011, .0712, 0], [-.02, .0712, 0], [fein, .0712, 0]], .0023, 14); drehteil(s, 'dvHg', [[eng, .0625], [eng + .0006, .066], [weit - .001, .0708], [weit - .001, topf - .005], [weit * .55, topf - .0018], [.0004, topf - .0012]], fein, 0, 0, 0, 0, 0, 24); }, 0, 0, 0, K), presse = A.gruppe(s => s.zyl('dvHg', eng, 1, 0, -.5, 0, { n: 18 }), fein, .0628, 0, K);
    A.klick([.075, .22, .06], [-.008, 0, 0], 'Vakuskop in die nächste Stellung drehen', () => { const z = p.z; z.stell = (z.stell + 1) % 3; if (z.stell === 2) z.fang = z.luft; }, null, K); A.klick([.24, .3, .3], [-.42, .15, .02], () => p.z.pumpe ? 'Pumpe ausschalten' : 'Pumpe einschalten', () => { p.z.pumpe = !p.z.pumpe; Ton.lampe(); }); A.klick([.2, .15, .19], [.4, .08, -.09], () => p.z.hv ? 'Hochspannung ausschalten' : 'Hochspannung einschalten', () => { p.z.hv = !p.z.hv; Ton.lampe(); });
    A.klick([.05, .05, .06], [C[0], C[1] - .047, C[2] + .03], () => p.z.hahn ? 'Absperrhahn schließen' : 'Absperrhahn öffnen', () => { p.z.hahn = !p.z.hahn; }); let w = WINKEL[0], t = 0, alt = '';
    A.zeige = (z, dt) => {
      const ziel = WINKEL[z.stell]; w += klemm(ziel - w, -dt * 4.5, dt * 4.5); if (!dt) w = ziel; K.rotation.z = w; const da = abs(w - ziel) < .02, st = da ? z.stell : 0; p.umgelegt = da; if (!da) p.app.unruhe(300); hgI.visible = st === 0; hgII.visible = st === 1; hgIII.visible = presse.visible = st === 2; const q = min(35, druck(z)) / 2000; l(st === 1 ? MITTE + q + .0925 : 0); r(st === 1 ? MITTE - q + .0925 : 0); presse.scale.y = max(1e-4, .0628 - kappe - .0365 * sqrt(min(3, z.fang) / 3));
      const pr = druck(z), an = z.hv && pr < 45; glut.visible = an; hof.visible = an; dU(z.hv ? -.4 : .96); if (an) { t += dt; const s = pr.toPrecision(3) + floor(t * 14); if (s !== alt) { alt = s; entladung(G, pr, t); tex.needsUpdate = true; } hof.material.color?.set(pr < .07 ? '#59c85c' : pr > 8 ? '#9a5fc0' : '#c0688f'); hof.material.opacity = .18 + .04 * random(); }
      tropfen.visible = z.tropfen > 0; tropfen.scale.setScalar(.35 + .75 * z.tropfen);
    };
  }
};
