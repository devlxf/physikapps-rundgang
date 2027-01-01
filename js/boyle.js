// Boyle-Mariotte: ein Kolbenprober steht im großen Glasbecken, das Wasser hält die Temperatur der Luft gleich. Den Kolben schiebt man von Hand
// oder belastet ihn mit Gewichtsstücken. Aufgabe und Rechnungen: sammlungsauftraege.js
import * as THREE from 'three';
import { werte, anzeige } from './laborplatz.js';
import { tasten } from './messgeraete.js';
import { ring, bild, reihe, seiten, tief, quer, flaeche, schrift } from './nachbau.js';
import { zahl, klemm, front } from './versuchsaufbau.js';
import { neueMaterialien } from './material.js';
import { regler, wahl, um, achsen } from './sammlungsplatz.js';
import { P0, BOYLE, boylemenge, boyledruck, gewichtsdruck, boylewaerme } from './sammlungsauftraege.js';
import { GERAEUSCH as Ton } from './ton.js';

const { PI, sin, cos, min, max, abs, sqrt, round } = Math, flach = PI / 2;
const KX = -.12, B = .3, T = .24, H = .25, NULL = .075, R = sqrt(BOYLE.A / PI), STAND = .234, MX = .33, MY = .12, MZ = .06, SX = .085; // Kolbenprober, Becken, Nullmarke, Wasserstand, Manometer, Stativ
neueMaterialien({
  bkGlas: { color: '#d8ecea', roughness: .04, transparent: true, opacity: .2, depthWrite: false, side: THREE.DoubleSide, spiegelstaerke: 2 }, bkKante: { color: '#8fc4bd', roughness: .15, transparent: true, opacity: .75 }, bkWasser: { color: '#6fb4cf', roughness: .04, transparent: true, opacity: .3, depthWrite: false },
  bkKolben: { color: '#eef3f3', roughness: .35, transparent: true, opacity: .93 }, bkSchlauch: { color: '#b5482f', roughness: .6 },
  bkSkala: flaeche(300, 1100, 'rgba(0,0,0,0)', (g, b, h) => { g.clearRect(0, 0, b, h); for (const i of reihe(51)) { const y = h - 50 - i * 20, l = i % 5 ? 46 : 92; g.fillStyle = '#1b2a38'; g.fillRect(0, y - 2.5, l, 5); if (i % 5 === 0) schrift(g, String(i * 2), 180, y, 62, '#1b2a38', 700); } }, { transparent: true, roughness: .5 }),
  bkMano: front(400, 400, '#fdfdf8', [['hPa', 200, 282, 34, '#23272b', 600]], g => { g.strokeStyle = '#23272b'; for (let i = 0; i <= 50; i++) { const a = PI * .75 + i * PI * 1.5 / 50, k = i % 10 ? i % 2 ? 160 : 152 : 140; g.lineWidth = i % 10 ? 2.4 : 6; g.beginPath(); g.moveTo(200 + cos(a) * 176, 200 + sin(a) * 176); g.lineTo(200 + cos(a) * k, 200 + sin(a) * k); g.stroke(); if (i % 10 === 0) { g.font = 'bold 34px Arial'; g.textAlign = 'center'; g.fillStyle = '#23272b'; g.fillText(i * 50, 200 + cos(a) * 104, 212 + sin(a) * 104); } } }),
});
const WASSER = ['kein Wasser', '20 °C', '50 °C'], kolben = V => NULL + V / BOYLE.voll * BOYLE.hub, bad = z => BOYLE.bad[z.wasser], druck = z => z.hahn ? P0 : boyledruck(z.menge, z.V, z.T), eng = z => z.hahn ? BOYLE.leer : max(BOYLE.leer, boyledruck(z.menge, 1, bad(z)) / BOYLE.pmax);
const schiebe = (p, v) => { const z = p.z; z.soll = klemm(v, eng(z), BOYLE.voll); if (v < eng(z) - 2 && !z.hahn && !z.voll) { z.voll = true; p.melde('Mehr Druck ist für das Manometer nicht erlaubt.'); } if (v > eng(z) + 4) z.voll = false; };

export const boyle = {
  wissen: 'Im Kolbenprober ist immer gleich viel Luft. Halb so viel Platz heißt: Die Teilchen stoßen doppelt so oft gegen die Wand, der Druck verdoppelt sich. Das gilt nur bei gleicher Temperatur. Schnelles Zusammendrücken erwärmt die Luft, dann steht der Zeiger kurz zu hoch. Das Wasser nimmt die Wärme rasch auf. Auf den Kolben drückt von außen auch der Luftdruck, deshalb zeigt das Manometer bei offenem Hahn 1013 hPa. Masse und Reibung des Kolbens und die Luft im Schlauch sind im Modell vernachlässigt.',
  blick: [.08, .25, .02, 1.02, .6, -.12, .24], details: [[KX, .17, .03, .3, .25, 0, .06], [MX, MY, MZ, .24, .16, 0, .08]], blicke: ['Aufbau', 'Skala', 'Manometer'],
  start: { V: 100, soll: 100, T: 20, menge: boylemenge(100), hahn: false, art: 0, m: 0, wasser: 1, stand: 1, achse: 0, mess: [], voll: false, zeiger: P0 },
  felder: (p, z) => [
    wahl(p, 'Kolben bewegen', 'art', ['von Hand', 'mit Gewichten'], a => { if (a) z.hahn = false; else z.soll = round(z.V); p.app.geraeteplatz.neu?.(true); }),
    { ...regler(p, 'Kolben', 'soll', BOYLE.leer, BOYLE.voll, 1, 'ml', 0), lies: () => z.art ? z.V : z.soll, stelle: v => { if (z.art) z.art = 0; schiebe(p, v); } },
    regler(p, 'Gewichtsstücke auf dem Kolben', 'm', 0, 5, .5, 'kg', 1, m => { if (m && !z.art) { z.art = 1; z.hahn = false; } Ton.tick(.5); }),
    tasten(um(p, 'hahn', 'Hahn öffnen', 'Hahn schließen', auf => { if (auf) { z.art = 0; z.m = 0; z.soll = round(z.V); Ton.zischt?.(.3); } else { z.T = bad(z); z.menge = boylemenge(z.V, z.T); } })),
    wahl(p, 'Wasser im Becken', 'wasser', WASSER),
    wahl(p, 'Auftragen über', 'achse', ['V', '1/V']),
    anzeige('Eingetragene Messwerte', 190, g => {
      if (!p.liste.length) z.mess = []; const D = z.achse ? achsen(g, 190, [0, .035, 7, 3, '1/V in 1/ml'], [0, 2500, 5, 0, 'p in hPa']) : achsen(g, 190, [0, 100, 5, 0, 'V in ml'], [0, 2500, 5, 0, 'p in hPa']), X = V => z.achse ? 1 / V : V; for (const [V, q] of z.mess) D.punkt(X(V), q); D.punkt(X(z.V), druck(z), '#e94362', 3);
    }),
    werte(['Manometer', () => zahl(round(druck(z) / 5) * 5, 0) + ' hPa'], ['Wasser', () => z.wasser ? WASSER[z.wasser] : 'abgelassen'], ['Hahn', () => z.hahn ? 'offen' : 'geschlossen']),
  ],
  zeile: z => { const q = round(druck(z) / 5) * 5, V = round(z.V); z.mess.push([V, q]); if (z.mess.length > 8) z.mess.shift(); return [V, zahl(q, 0), z.art ? zahl(z.m, 1) : '-']; },
  takt(z, dt) {
    dt = min(dt, .05); z.stand += klemm((z.wasser ? 1 : 0) - z.stand, -.7 * dt, .7 * dt); const tau = BOYLE.tau[z.stand > .6 ? 0 : 1], n = 4, h = dt / n;
    for (let i = 0; i < n; i++) { const ziel = z.art ? klemm(boyledruck(z.menge, 1, z.T) / gewichtsdruck(z.m), BOYLE.leer, BOYLE.voll) : z.soll, v = klemm((ziel - z.V) * (z.art ? 7 : 12), -160, 160), dV = v * h; if (z.hahn) z.T = bad(z); else z.T = boylewaerme(z.T, z.V, dV, h, bad(z), tau); z.V += dV; }
    if (z.hahn) z.menge = boylemenge(z.V, z.T); z.zeiger += (druck(z) - z.zeiger) * min(1, 14 * dt);
  },
  bau(A, p) {
    // Becken aus Glas mit Kanten
    A.gruppe(s => { s.kasten('bkGlas', B, .006, T, KX, .003, 0); for (const v of seiten) s.kasten('bkGlas', .005, H, T, KX + v * (B / 2 - .0025), H / 2, 0).kasten('bkGlas', B - .01, H, .005, KX, H / 2, v * (T / 2 - .0025)).kasten('bkKante', .0056, .002, T, KX + v * (B / 2 - .0025), H, 0).kasten('bkKante', B, .002, .0056, KX, H, v * (T / 2 - .0025)); for (const v of seiten) for (const w of seiten) s.kasten('bkKante', .003, H, .003, KX + v * (B / 2 - .0015), H / 2, w * (T / 2 - .0015)); });
    const wasser = A.gruppe(s => s.kasten('bkWasser', B - .012, 1, T - .012, 0, .5, 0), KX, .0062, 0); wasser.traverse(n => { if (n.isMesh) n.renderOrder = 3; });
    // Stativ mit Klemme über dem Beckenrand
    A.gruppe(s => { s.kasten('anthrazit', .1, .018, .17, SX + .005, .009, -.005).zyl('chrom', .006, .5, SX, .268, -.03, { n: 18 }).kasten('hellgrau', .024, .03, .026, SX, .267, -.03).zyl('schwarz', .006, .02, SX + .018, .267, -.03, { ...quer, n: 12 }).kasten('chrom', SX - KX - .03, .008, .008, (SX + KX + .03) / 2, .267, -.03).kasten('chrom', .008, .008, .034, KX + R + .012, .267, -.016); ring(s, 'chrom', R + .005, .0042, KX, .267, 0, flach); });
    // Zylinder des Kolbenprobers mit Ansatz unten, Skala vorn
    A.gruppe(s => { s.zyl('bkGlas', R + .0018, .2, KX, NULL + .1, 0, { n: 40, offen: true }).zyl('bkGlas', .0045, R + .0018, KX, NULL, 0, { n: 20 }); ring(s, 'bkKante', R + .004, .0026, KX, NULL + .2, 0, flach); ring(s, 'bkKante', R + .0012, .0014, KX, NULL, 0, flach); s.kasten('bkKante', R * 2, .0025, R * 1.2, KX, NULL - .0012, 0).zyl('bkGlas', .0042, .026, KX, NULL - .015, 0, { n: 20 }); });
    A.gruppe(s => s.dazu('bkSkala', new THREE.CylinderGeometry(R + .0024, R + .0024, BOYLE.hub * 1.1, 20, 1, true, -.1, 1), KX, NULL + BOYLE.hub / 2, 0)).traverse(n => { if (n.isMesh) n.renderOrder = 5; });
    const K = A.gruppe(s => { s.zyl('bkKolben', R - .0006, .055, 0, .0275, 0, { n: 40 }).zyl('bkKolben', .006, .17, 0, .14, 0, { n: 20 }).zyl('alu', .04, .006, 0, .228, 0, { n: 44 }); ring(s, 'rot', R - .0008, .0012, 0, .001, 0, flach); }, KX, 0, 0), stuecke = reihe(10).map(i => A.gruppe(s => { s.zyl('messing', .037, .0146, 0, .0073, 0, { n: 44 }).zyl('schwarz', .0045, .0004, 0, .0149, 0, { n: 16 }); bild(s, 'bkHalb', .03, .0085, 0, .0073, .0372); }, 0, .231 + i * .0152, 0, K)); K.traverse(n => { if (n.isMesh) n.renderOrder = 2; });
    // Schlauch vom Ansatz über den Beckenrand zum Hahn und weiter zum Manometer
    A.gruppe(s => { s.rohr('bkSchlauch', [[KX, NULL - .02, 0], [KX, .035, .004], [KX + .03, .02, .03], [KX + .09, .03, .075], [KX + .125, .12, .088], [KX + .134, .225, .088], [KX + .15, .272, .088], [KX + .175, .24, .088], [KX + .2, .15, .086], [KX + .25, MY, MZ], [MX - .125, MY, MZ]], .0046, 14); s.zyl('messing', .0055, .07, MX - .088, MY, MZ, { ...quer, n: 18 }).zyl('messing', .0095, .024, MX - .1, MY, MZ, { n: 20 }).zyl('messing', .004, .03, MX - .1, MY - .02, MZ, { n: 14 }); // offenes Ende zeigt nach unten
      s.zyl('schwarz', .045, .012, MX, .006, MZ, { n: 40 }).zyl('chrom', .005, MY - .05, MX, .012 + (MY - .05) / 2, MZ, { n: 14 }).zyl('messing', .054, .03, MX, MY, MZ, { ...tief, n: 48 }); ring(s, 'chrom', .0535, .0024, MX, MY, MZ + .0155); s.dazu('bkMano', new THREE.CircleGeometry(.0505, 56), MX, MY, MZ + .0158); });
    const griff = A.gruppe(s => s.kasten('rot', .034, .006, .009, .011, 0, 0).zyl('chrom', .0045, .01, 0, -.002, 0, { n: 14 }), MX - .1, MY + .017, MZ), nadel = A.dreh(s => s.kasten('rot', .0019, .044, .0007, 0, .016, 0).zyl('schwarz', .005, .0016, 0, 0, .0006, { ...tief, n: 20 }), MX, MY, MZ + .0172);
    A.zieh([.1, .2, .1], [0, .2, 0], () => p.z.art ? 'Kolben wieder von Hand führen' : 'Kolben verschieben', { entlang: [0, 1, 0], beginn: () => { const z = p.z; if (z.art) { z.art = 0; z.m = 0; z.soll = z.V; } return z.soll; }, zieh: (d, v) => schiebe(p, round(v + d / BOYLE.hub * BOYLE.voll)), lass: () => p.app.geraeteplatz.neu?.(true) }, K);
    A.klick([.06, .05, .05], [MX - .1, MY + .01, MZ], () => p.z.hahn ? 'Hahn schließen' : 'Hahn öffnen', () => p.V.felder(p, p.z)[3].liste[0].tun());
    A.klick([B, .1, T], [KX, .06, 0], () => p.z.wasser ? 'Wasser ablassen' : 'Wasser einfüllen', () => { p.z.wasser = p.z.wasser ? 0 : 1; Ton.plopp(.4); });
    A.zeige = z => {
      K.position.y = kolben(z.V); stuecke.forEach((g, i) => { g.visible = z.art > 0 && i < z.m * 2; }); wasser.visible = z.stand > .01; wasser.scale.y = max(.001, z.stand * (STAND - .006)); griff.rotation.y += ((z.hahn ? PI / 2 : 0) - griff.rotation.y) * .3; if (abs(griff.rotation.y - (z.hahn ? PI / 2 : 0)) < .01) griff.rotation.y = z.hahn ? PI / 2 : 0; nadel(-(klemm(z.zeiger, 0, 2540) / 2500 * 1.5 - .75) * PI);
    };
  },
};
neueMaterialien({ bkHalb: front(300, 85, '#c9a24a', [['500 g', 150, 46, 62, '#3a2a10', 700]], null, { roughness: .3, metalness: .5 }) });
void sin;
