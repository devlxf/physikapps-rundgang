// Zählversuche zur Kernphysik am Tisch bei Schrank 7 in A316: Kernstrahlungsmessgerät NEVA 7140 mit Halbleiterdetektor und
// Fensterzählrohr 559 05, beide am Zähler NEVA 7272 aus A315. Aufbau und Verhalten nach den Anleitungen, Rechnung in kernphysik.js.
import * as THREE from 'three';
import { werte, anzeige } from './laborplatz.js';
import { knopf, tasten } from './messgeraete.js';
import { neueMaterialien } from './material.js';
import { seiten, reihe, tief, quer, ring, bild } from './nachbau.js';
import { zahl as n, klemm, front } from './versuchsaufbau.js';
import { regler, wahl, um, achsen, Sammlungsplatz } from './sammlungsplatz.js';
import { ausruesten } from './schrankplatz.js';
import { multimeter } from './echtgeraete.js';
import { lage } from './mechanikteile.js';
import { nevazaehler, NZ } from './zaehlergeraete.js';
import { GERAEUSCH as Ton } from './ton.js';
import { NEVAKNOPF, nevaort, nevaschwelle, nevabereich, nevahebel, nevabereichwinkel, detektorkasten, kegelfuss, strahlerstift, fensterrohr } from './kerngeraete.js';
import { RA226, DETEKTOR, alpharate, betarate, restenergie, rohrrate, mittotzeit, poisson, gauss } from './kernphysik.js';
import { ZAEHLKERN } from './kernauftraege.js';

const { PI, min, max, round, random } = Math;
neueMaterialien({
  zkSchiene: { color: '#c7c9c8', roughness: .4, metalness: .4 }, zkHaube: { color: '#0b0c0e', roughness: .95, transparent: true, opacity: .7, depthWrite: false, side: THREE.DoubleSide }, zkHaubefront: { color: '#0b0c0e', roughness: .95, transparent: true, opacity: .16, depthWrite: false, side: THREE.DoubleSide }, zkHaubenrand: { color: '#15171a', roughness: .9 }, zkPapier: { color: '#f4f2ea', roughness: .9, side: THREE.DoubleSide }, zkBlei: { color: '#5b6067', roughness: .55, metalness: .35 },
  zkCm: front(2400, 90, '#eceee9', [], g => { g.fillStyle = '#25282b'; g.font = 'bold 34px Arial'; g.textAlign = 'center'; for (let i = 0; i <= 200; i++) { const x = 2320 - i * 11.2; g.fillRect(x - 1, 0, 2, i % 10 ? i % 5 ? 18 : 28 : 40); if (i % 10 === 0) g.fillText(String(i / 10), x, 80); } }),
  zkAlpha: { color: '#d8433a', roughness: .5 }, zkBeta: { color: '#3b74c4', roughness: .5 }, zkGamma: { color: '#e8bb2c', roughness: .5 }, 
});
const ZX = -.4, ZZ = -.1, zort = (x, y, d = .006) => [ZX + (x - 310) / 620 * .148, .063 + (235 - y) / 470 * .112, ZZ + NZ.t / 2 + d];   // Bildpunkte im Frontbild des Zählers
const NEUZAEHLEN = z => { z.N = 0; z.t = 0; z.fertig = false; z.lauf = false; };
// Zählen über die eingestellte Torzeit. Die Klicks aus dem Lautsprecher folgen der Rate, höchstens zwölf je Sekunde
function zaehlen(z, dt, rate, p) {
  if (z.lauf) { const d = min(dt, z.T - z.t); z.t += d; z.N += poisson(rate * d); if (z.t >= z.T - 1e-6) { z.lauf = false; z.fertig = true; p.app.unruhe(400); } }
  z.klick = max(0, (z.klick || 0) - dt); z.blink = max(0, (z.blink || 0) - dt); if (rate > 0 && random() < rate * dt) { z.blink = .06; if (z.ton && !z.klick) { Ton.tick(.5); z.klick = .08; } }
  if (z.lauf || z.ton && rate > 0) p.app.unruhe(200);
}
const starttaste = z => knopf(() => z.lauf ? 'Anhalten' : 'Zähler starten', () => { if (z.lauf) { z.lauf = false; return; } if (z.fertig || z.t >= z.T) NEUZAEHLEN(z); z.lauf = true; }, true), nulltaste = z => knopf('Nullsetzen', () => NEUZAEHLEN(z));
const rate = z => z.t ? z.N / z.t : 0;
// Schiene mit Teilung: Null liegt beim Fenster des Detektors
function schiene(s, x0, z, l) { s.kasten('zkSchiene', l, .014, .05, x0 - l / 2 + .05, .012, z).kasten('zkSchiene', l, .006, .012, x0 - l / 2 + .05, .022, z).kasten('schwarz', .03, .006, .06, x0 + .02, .003, z).kasten('schwarz', .03, .006, .06, x0 - l + .08, .003, z); s.kasten('zkSchiene', .214 * l / .3, .002, .02, x0 - l / 2 + .05, .0195, z + .034); }
const reiter = s => { s.kasten('anthrazit', .026, .018, .058, 0, .024, 0).zyl('schwarz', .006, .012, 0, .024, .034, { ...tief, n: 14 }).zyl('chrom', .0042, .06, 0, .058, 0, { n: 18 }); };

// ================================================================ Halbleiterdetektor
const EX = .14, EY = .118, EZ = .1, GX = .37, GZ = -.09, geraeterate = z => { if (!z.an) return 0; const licht = z.haube ? 0 : 1, s = z.s; return mittotzeit(alpharate(RA226, z.r, z.ab ? s / 10 : s, !!z.weg, licht) + (z.ab ? betarate(RA226, z.r, s) * (1 - licht) : 0) + (licht && s < 2.5 ? DETEKTOR.lampen : 0)); };
// Ein einzelner Impuls: Höhe in MeV, zufällig nach den Anteilen der Linien
function impuls(z) { const g = RA226.linien.map(([E, w]) => { const e = restenergie(E, z.r + gauss() * DETEKTOR.straggle); return [e, e > 0 ? w : 0]; }), S = g.reduce((a, [, w]) => a + w, 0); if (!S) return 0; let q = random() * S; for (const [e, w] of g) { q -= w; if (q <= 0) return e + gauss() * .07; } return 0; }
const halbleiter = {
  strom: true, blick: [-.01, .1, .02, 1.12, .5, 0, .42], details: [[.09, .1, .1, .34, .22, 0, .25], [GX, .075, GZ + .1, .24, .18, 0, .08]], blicke: ['Aufbau', 'Detektor', 'Betriebsgerät'],
  wissen: 'Der Detektor ist eine Siliziumdiode mit hauchdünnem Goldfenster. Ihre Sperrschicht ist nur 0,1 mm dick. Alpha-Teilchen bleiben darin vollständig stecken, Gammastrahlung geht fast immer hindurch. Licht löst ebenfalls Ladungen aus, deshalb muss es beim Messen dunkel sein. Das Gerät schafft höchstens 1000 Impulse in der Sekunde. Der Strahlerstift enthält Radium 226 und dessen Folgeprodukte, seine Alpha-Teilchen haben darum verschiedene Energien.',
  start: { an: false, haube: false, ab: 0, s: 0, b: 1, r: 2, T: 5, weg: 0, ton: false, N: 0, t: 0, lauf: false, fertig: false, U: 0, P: [], M: [], uhr: 0 },
  felder: (p, z) => {
    const neu = () => NEUZAEHLEN(z);
    return [tasten(um(p, 'an', 'Betriebsgerät einschalten', 'Betriebsgerät ausschalten', null, true), um(p, 'haube', 'Haube aufsetzen', 'Haube abnehmen', neu)), regler(p, 'Abstand r', 'r', 1.5, 7.5, .1, 'cm', 1, neu),
      tasten(starttaste(z), nulltaste(z), um(p, 'ton', 'Lautsprecher ein', 'Lautsprecher aus')), wahl(p, 'Schalter links', 'ab', ['α', 'β'], neu), regler(p, 'Schwelle (roter Knopf)', 's', 0, 10, .1, '', 1, neu), wahl(p, 'Vor dem Strahler', 'weg', ['nichts', 'Papier'], neu), wahl(p, 'Impulse je s und Volt', 'b', ['10', '100', '1000']), regler(p, 'Torzeit', 'T', 1, 20, 1, 's', 0, neu),
      werte(['Impulse', () => z.N], ['Rate n', () => n(rate(z), 1) + ' / s'], ['n · r²', () => n(rate(z) * z.r * z.r, 0)], ['Voltmeter', () => z.an ? z.U > 10 ? 'über 10 V' : n(z.U, 2) + ' V' : 'aus']),
      anzeige('Impulse des Detektors und Schwelle', 118, g => {
        g.fillStyle = '#101e30'; g.fillRect(0, 0, 340, 118); g.strokeStyle = '#2c4360'; g.lineWidth = 1; for (let i = 0; i <= 8; i += 2) { g.beginPath(); g.moveTo(34, 100 - i * 10.6); g.lineTo(332, 100 - i * 10.6); g.stroke(); g.fillStyle = '#ccdae7'; g.font = '11px sans-serif'; g.textAlign = 'right'; g.fillText(i, 29, 104 - i * 10.6); }
        const y = 100 - min(8.6, z.s * DETEKTOR.schwelle) * 10.6; for (const q of z.P) { const x = 332 - (z.uhr - q.t) * 90; if (x < 34) continue; const h = 100 - q.e * 10.6; g.strokeStyle = h < y ? '#64e8ca' : '#5b7390'; g.beginPath(); g.moveTo(x, 100); g.lineTo(x, h); g.stroke(); } g.strokeStyle = '#ff6a5c'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(34, y); g.lineTo(332, y); g.stroke(); g.fillStyle = '#ccdae7'; g.textAlign = 'left'; g.fillText('Energie in MeV', 6, 12); g.textAlign = 'right'; g.fillStyle = '#ff9a8e'; g.fillText('Schwelle', 332, max(22, y - 4));
      }),
      anzeige('Fertige Messungen: n · r² über r', 150, g => { const m = max(500, ...z.M.map(q => q[1] * 1.1)), top = Math.ceil(m / 500) * 500, k = achsen(g, 150, [1, 8, 7, 0, 'r in cm'], [0, top, 5, 0, 'n · r²']); for (const [r, v, f] of z.M) k.punkt(r, min(top, v), f ? '#7fb0ff' : '#ffd069'); if (z.t && !z.fertig) k.punkt(z.r, min(top, rate(z) * z.r * z.r), '#ffffff', 2.4); })];
  },
  gesperrt: z => !z.t, zeile: z => [n(z.r, 1), n(z.s, 1), n(rate(z), 1), n(rate(z) * z.r * z.r, 0)],
  takt(z, dt, p) {
    const R = geraeterate(z), war = z.fertig; zaehlen(z, dt, R, p); if (z.fertig && !war) { z.M.push([z.r, rate(z) * z.r * z.r, z.s > 0 || z.ab]); if (z.M.length > 40) z.M.shift(); }
    z.uhr += dt; const mess = R + sqrtstreu(R); z.U += ((z.an ? mess / [10, 100, 1000][z.b] : 0) - z.U) * min(1, dt / .8);
    if (z.an) { const roh = mittotzeit(alpharate(RA226, z.r, 0, !!z.weg, z.haube ? 0 : 1)), k = min(6, poisson(min(90, roh) * dt)); for (let i = 0; i < k; i++) { const e = impuls(z); if (e > .3) z.P.push({ t: z.uhr - random() * dt, e }); } if (!z.haube && Math.floor(z.uhr * 25) > Math.floor((z.uhr - dt) * 25)) z.P.push({ t: z.uhr, e: 1.9 }); while (z.P.length && z.uhr - z.P[0].t > 3.4) z.P.shift(); p.app.unruhe(300); } else if (z.P.length) z.P.length = 0;
  },
  bau(A, p) {
    ausruesten(A); A.gruppe(s => nevazaehler(s, false), ZX, 0, ZZ); const lcd = A.screen(ZX + .0125, .0765, ZZ + NZ.t / 2 + .0016, .073, .021, true), V = multimeter(A, 'V', -.21, -.09, .1), q = A.geraet('kgNeva', GX, GZ);
    A.leiste([ZX, ZZ - .085], [-.21, -.18], [GX - .05, GZ - .1, .03]);
    const dreh = k => { const o = nevaort(...NEVAKNOPF[k]); return A.gruppe(k === 'schwelle' ? nevaschwelle : k === 'bereich' ? nevabereich : nevahebel, ...o, q.g); }, S = dreh('schwelle'), B = dreh('bereich'), H = dreh('ab'), I = dreh('netz');
    A.klick([.03, .04, .03], [0, 0, 0], () => p.z.an ? 'Betriebsgerät ausschalten' : 'Betriebsgerät einschalten', () => { p.z.an = !p.z.an; Ton.lampe(); }, null, I); A.klick([.026, .036, .03], [0, 0, 0], 'Umschalten zwischen α und β', () => { p.z.ab = 1 - p.z.ab; NEUZAEHLEN(p.z); Ton.tick(); }, null, H); A.klick([.026, .03, .034], [0, 0, 0], 'Bereich umschalten', () => { p.z.b = (p.z.b + 1) % 3; Ton.tick(); }, null, B);
    A.zieh([.05, .05, .04], [0, 0, .01], 'Schwelle verstellen', { entlang: [1, 0, 0], beginn: () => p.z.s, zieh: (d, v) => { p.z.s = round(klemm(v + d * 80, 0, 10) * 10) / 10; NEUZAEHLEN(p.z); } }, S);
    // Detektor auf Stativ, Fenster nach links; Schiene mit Zentimeterteilung davor
    A.gruppe(s => { schiene(s, EX, EZ, .26); bild(s, 'zkCm', .24, .009, EX - .104, .0206, EZ + .034, -PI / 2); lage(s, [EX, EY, EZ], [0, -PI / 2, 0], s => detektorkasten(s)); lage(s, [EX + .056, .012, EZ], [0, .5, 0], s => kegelfuss(s)); s.kasten('schwarz', .07, .012, .07, EX + .056, .006, EZ).zyl('chrom', .0046, .05, EX + .056, .068, EZ, { n: 20 }); });
    const quelle = A.gruppe(s => { reiter(s); s.zyl('schwarz', .0125, .01, 0, .0885, 0, { n: 26 }).kasten('kgHaube', .003, .03, .014, -.0112, .098, 0); lage(s, [0, EY - .0205, 0], [0, 0, 0], strahlerstift); }, 0, 0, EZ); A.zieh([.05, .12, .06], [0, .07, 0], 'Strahlerstift verschieben', { entlang: [-1, 0, 0], beginn: () => p.z.r, zieh: (d, v) => { p.z.r = round(klemm(v + d * 100, 1.5, 7.5) * 10) / 10; NEUZAEHLEN(p.z); } }, quelle);
    const blatt = A.gruppe(s => s.kasten('zkPapier', .0006, .036, .03, .0075, EY - .002, 0).kasten('zkPapier', .009, .0006, .012, .0032, EY - .0195, 0), 0, 0, 0, quelle), haube = A.gruppe(s => { const b = .19, h = .13, t = .1, x = -.045, y = .155; for (const v of seiten) s.kasten(v > 0 ? 'zkHaubefront' : 'zkHaube', b, h, .002, x, y - h / 2, v * t / 2).kasten('zkHaube', .002, h, t, x + v * b / 2, y - h / 2, 0).kasten('zkHaubenrand', b + .003, .003, .003, x, y, v * t / 2).kasten('zkHaubenrand', .003, .003, t + .003, x + v * b / 2, y, 0); s.kasten('zkHaube', b, .002, t, x, y, 0); for (const u of seiten) for (const v of seiten) s.kasten('zkHaubenrand', .003, h, .003, x + u * b / 2, y - h / 2, v * t / 2); }, EX, 0, EZ);
    A.klick([.2, .02, .11], [-.045, .155, 0], 'Haube abnehmen', () => { p.z.haube = false; NEUZAEHLEN(p.z); }, () => p.z.haube, haube);
    A.gruppe(s => { const a = q.ort(32, 109, 0), z0 = a[2]; s.zyl('kgAlu', .0066, .018, a[0], a[1], z0 + .014, { ...tief, n: 24 }).zyl('schwarz', .0048, .024, a[0], a[1] - .002, z0 + .034, { rx: PI / 2 + .12, n: 18, r2: .0028 }); s.rohr('kgKabel', [[a[0], a[1] - .004, z0 + .046], [a[0] - .006, .012, z0 + .075], [.31, .004, .13], [.27, .02, .125], [EX + .096, EY - .006, EZ + .016], [EX + .083, EY + .011, EZ + .013]], .0026); });
    A.kabel('gelb', q.ort(107, 109), [[.33, .012, .1], [.2, .005, .19], [-.1, .005, .2], [-.3, .006, .1]], zort(122, 160), .0018); A.kabel('schwarz', q.ort(88, 109), [[.31, .01, .11], [.18, .005, .205], [-.12, .005, .215], [-.34, .006, .11]], zort(46, 160), .0018);
    A.kabel('blau', q.ort(155, 25), [[.474, .07, .06], [.482, .008, -.05], [.45, .006, -.225], [.1, .006, -.24], [-.1, .006, -.2], [-.12, .012, -.05]], V.buchse(1), .0018); A.kabel('schwarz', q.ort(134, 25), [[.462, .06, .075], [.492, .008, -.04], [.46, .006, -.238], [.1, .006, -.25], [-.09, .006, -.21], [-.11, .01, -.02]], V.buchse(-1), .0018);
    const licht = A.punkt(.02, '#ff5533', ...zort(560, 60, .003));
    A.zeige = z => {
      lcd(String(z.N).padStart(5, '0')); V(z.an ? z.U > 10 ? '1.' : n(z.U, 2) : ''); S.rotation.z = (136 - 27.2 * z.s) * PI / 180; B.rotation.z = nevabereichwinkel(z.b); H.rotation.z = z.ab ? 0 : PI; I.rotation.z = z.an ? 0 : PI; quelle.position.x = EX - z.r / 100; blatt.visible = !!z.weg; haube.visible = z.haube; licht.visible = z.blink > 0 && z.an;
    };
  }
};
const sqrtstreu = R => R ? gauss() * Math.sqrt(R) * .35 : 0;

// ================================================================ Fensterzählrohr
const FX = .16, FY = .1, FZ = .06, rrate = z => mittotzeit(rohrrate(z.art, z.art === 3 ? 1 : z.r, z.mm || 0));
const zaehlrohr = blei => ({
  strom: true, blick: [-.03, .1, .02, 1.02, .46, 0, .42], details: [[.08, .085, .06, .4, .24, 0, .25], [ZX, .07, ZZ + .09, .24, .17, 0, .1]], blicke: ['Aufbau', 'Zählrohr', 'Zähler'],
  wissen: blei ? 'Der Strahler Cobalt 60 sendet Gammastrahlung mit 1,2 und 1,3 MeV aus. Ein Zählrohr weist davon nur etwa ein Prozent nach. Auch ohne Präparat zählt es Impulse, denn überall gibt es natürliche Strahlung. Diese Nullrate ziehst du von jeder Messung ab. Bei wenigen Impulsen schwankt das Ergebnis stark, eine längere Torzeit hilft.' : 'Das Fenster besteht aus einer hauchdünnen Glimmerfolie. Alpha-Teilchen fliegen in Luft nur wenige Zentimeter weit, Beta-Teilchen aus Strontium 90 mehrere Meter. Auch ohne Präparat zählt das Rohr Impulse, das ist die Nullrate.',
  start: { art: 3, q: 0, r: blei ? 4 : 1, mm: 0, T: 10, ton: false, N: 0, t: 0, lauf: false, fertig: false, R0: 0, M: [] },
  felder: (p, z) => { const neu = () => NEUZAEHLEN(z); return [tasten(starttaste(z), nulltaste(z), um(p, 'ton', 'Lautsprecher ein', 'Lautsprecher aus')), blei ? wahl(p, 'Präparat', 'q', ['ohne', 'γ · Co-60'], i => { z.art = i ? 2 : 3; neu(); }) : wahl(p, 'Präparat', 'art', ['α', 'β⁻', 'γ', 'ohne'], neu),
    regler(p, 'Abstand', 'r', blei ? 4 : 1, 14, .5, 'cm', 1, neu), ...(blei ? [regler(p, 'Bleiplatten', 'mm', 0, 24, 3, 'mm', 0, neu)] : []), regler(p, 'Torzeit', 'T', 5, 60, 5, 's', 0, neu), werte(['Impulse N', () => z.N], ['Zeit', () => n(z.t, 1) + ' s'], ['Rate R', () => n(rate(z), 2) + ' / s'], ['Nullrate R0', () => z.R0 ? n(z.R0, 2) + ' / s' : 'noch nicht gemessen']),
    anzeige(blei ? 'Rate ohne Nullrate über der Bleidicke' : 'Rate über dem Abstand', 150, g => { const m = max(blei ? 10 : 20, ...z.M.map(q => q[1])), top = blei ? Math.ceil(m / 10) * 10 : Math.ceil(m / 100) * 100, k = achsen(g, 150, blei ? [0, 24, 8, 0, 'Blei in mm'] : [0, 14, 7, 0, 'd in cm'], [0, top, 5, 0, 'R in 1/s']); for (const [x, y, f] of z.M) k.punkt(x, min(top, y), f); })]; },
  gesperrt: z => !z.t, zeile: z => blei ? [z.art === 3 ? 'ohne' : z.mm, z.N, n(rate(z), 2), z.R0 && z.art !== 3 ? n(rate(z) - z.R0, 2) : ''] : [['α', 'β⁻', 'γ', 'ohne'][z.art], z.art === 3 ? '' : n(z.r, 1), z.N, n(rate(z), 2)],
  takt(z, dt, p) { const war = z.fertig; zaehlen(z, dt, rrate(z), p); if (z.fertig && !war) { if (z.art === 3) z.R0 = rate(z); else z.M.push(blei ? [z.mm, max(0, rate(z) - z.R0), '#ffd069'] : [z.r, rate(z), ['#ff8a7a', '#7fb0ff', '#ffd069'][z.art]]); if (z.M.length > 40) z.M.shift(); } },
  bau(A, p) {
    A.gruppe(s => nevazaehler(s, false), ZX, 0, ZZ); const lcd = A.screen(ZX + .0125, .0765, ZZ + NZ.t / 2 + .0016, .073, .021, true); A.leiste([ZX, ZZ - .085]);
    A.gruppe(s => { schiene(s, FX, FZ, .34); bild(s, 'zkCm', .24, .009, FX - .104, .0206, FZ + .034, -PI / 2); lage(s, [FX, FY, FZ], [0, 0, 0], s => fensterrohr(s, .11)); for (const x of [.035, .085]) { ring(s, 'schwarz', .0128, .0022, FX + x, FY, FZ, 0, PI / 2); } s.kasten('anthrazit', .07, .018, .058, FX + .06, .024, FZ).kasten('anthrazit', .062, .008, .016, FX + .06, FY - .0165, FZ).zyl('chrom', .0046, .062, FX + .06, .059, FZ, { n: 20 }).kasten('zkSchiene', .1, .014, .05, FX + .08, .012, FZ); });
    const probe = A.gruppe(s => { reiter(s); s.kasten('anthrazit', .02, .024, .02, -.012, FY, 0).zyl('schwarz', .0056, .012, -.012, FY + .018, 0, { n: 18 }); }, 0, 0, FZ), farben = reihe(3).map(i => A.gruppe(s => { s.zyl('metall', .005, .062, -.03, FY, 0, { ...quer, n: 24 }).zyl(['zkAlpha', 'zkBeta', 'zkGamma'][i], .0054, .009, -.05, FY, 0, { ...quer, n: 24 }).zyl('schwarz', .002, .0006, .0012, FY, 0, { ...quer, n: 16 }); }, 0, 0, 0, probe));
    A.zieh([.07, .13, .06], [-.01, .065, 0], 'Präparat verschieben', { entlang: [-1, 0, 0], beginn: () => p.z.r, zieh: (d, v) => { p.z.r = round(klemm(v + d * 100, blei ? 4 : 1, 14) * 2) / 2; NEUZAEHLEN(p.z); } }, probe);
    const platten = reihe(blei ? 8 : 0).map(i => A.gruppe(s => s.kasten('zkBlei', .0027, .06, .06, 0, 0, 0), FX - .0085 - i * .003, FY - .008, FZ)); if (blei) { A.gruppe(s => { s.kasten('anthrazit', .034, .022, .066, FX - .02, .032, FZ); for (const v of seiten) s.kasten('anthrazit', .034, .06, .003, FX - .02, .066, FZ + v * .0325); }); A.teil('aqBlei7', -.17, 0, -.13); }
    A.gruppe(s => { const e = FX + .118; s.zyl('schwarz', .0062, .02, e + .004, FY, FZ, { ...quer, n: 20 }); s.rohr('schwarz', [[e + .014, FY, FZ], [e + .05, FY - .01, FZ + .02], [e + .07, .02, FZ + .09], [e - .05, .005, .19], [-.1, .005, .19], [-.36, .006, .12], [ZX - .055, .017, ZZ + NZ.t / 2 + .03], [ZX - .055, .017, ZZ + NZ.t / 2 + .012]], .0026); });
    if (!blei) A.teil('aqSet', -.12, 0, -.12, .1); const licht = A.punkt(.02, '#ff5533', ...zort(560, 60, .003));
    A.zeige = z => { lcd(String(z.N).padStart(5, '0')); probe.position.x = FX - z.r / 100; probe.visible = z.art !== 3; farben.forEach((f, i) => { f.visible = i === z.art; }); platten.forEach((q, i) => { q.visible = z.mm >= (i + 1) * 3; }); licht.visible = z.blink > 0; };
  }
});
export class Zaehlkern extends Sammlungsplatz {
  constructor(app) { super(app, 'zaehler7', 'Zählversuche zur Kernphysik', ZAEHLKERN, [6.56, 22.55], .4, 'A316'); }
  get versuche() { return VERSUCHE; }
}
const VERSUCHE = { kernrate: halbleiter, bleischutz: zaehlrohr(true), fensterrohr: zaehlrohr(false) };
