// Elektrolyse von Wasser mit den Geräten aus dem Glasschrank in A313: Becherglas mit Sodalösung, zwei Nickelelektroden aus dem
// PHYWE-Karton und zwei umgestülpte Messgläser. Danach Knallgasprobe und Glimmspanprobe. Aufgabe und Rechnungen: wasserauftraege.js
import * as THREE from 'three';
import { Sammlungsplatz, regler, wahl, um } from './sammlungsplatz.js';
import { werte } from './laborplatz.js';
import { knopf, tasten } from './messgeraete.js';
import { neueMaterialien } from './material.js';
import { seiten, reihe, tief, ring, drehteil, bild } from './nachbau.js';
import { klemm, zahl, front, leuchten } from './versuchsaufbau.js';
import { ausruesten, tonnenfuss } from './schrankplatz.js';
import { becher } from './glaswaren.js';
import { flamme } from './fliehversuche.js';
import { buehne } from './buehne.js';
import { ELYSE, ZELLE, zellenstrom, gas, gasprobe } from './wasserauftraege.js';
import { GERAEUSCH as Ton } from './ton.js';

const { PI, abs, max, min, sin, cos, random } = Math, flach = PI / 2;
const BECHER = { r: .056, h: .1 }, SPIEGEL = .084, GX = .025, MUND = .043, OBEN = .192, INNEN = .0078, AUSSEN = .0091, NULLPUNKT = .187, NX = .37, NZ = -.1, SPITZE = .055, BLASEN = 160, DAUER = 5.2;
const hoehe = ml => ml * 1e-6 / ZELLE.flaeche, spiegel = ml => NULLPUNKT - hoehe(min(ZELLE.voll, ml)); // so weit ist das Wasser im Glas
neueMaterialien({
  elwasser: { color: '#a9d3e0', roughness: .04, transparent: true, opacity: .34, depthWrite: false }, elsaeule: { color: '#7fbdd2', roughness: .05, transparent: true, opacity: .5, depthWrite: false }, elspan: { color: '#c79a5d', roughness: .85 }, elkohle: { color: '#1d1a18', roughness: .9 }, elsoda: { color: '#f5f6f2', roughness: .85 },
  elskala: { ...front(150, 1310, '#0000', [], (g, b, h) => { g.fillStyle = '#16232c'; g.font = '700 44px Arial'; g.textBaseline = 'middle'; g.textAlign = 'left'; for (const i of reihe(51)) { const y = 4 + i * (h - 8) / 50, v = i % 10 === 0; g.fillRect(8, y - 2.5, v ? 66 : i % 2 ? 24 : 42, 5); if (v && i) g.fillText(String(i / 2), 80, y); } }), transparent: false, alphaTest: .35, side: THREE.DoubleSide },
  eletikett: front(400, 220, '#f7f5ea', [['Soda', 200, 76, 74, '#1d3f73', 700], ['Na₂CO₃', 200, 160, 50, '#1d3f73', 600]], null, {}), elkarton: front(620, 180, '#b98d5b', [['Elektroden', 310, 90, 84, '#3a2a18', 700]], null, { roughness: .9 }),
});
// Umgestülptes Messglas: Öffnung bei y = 0, geschlossenes Ende oben, Teilung von oben nach unten
const LANG = OBEN - MUND;
function messglas(s) {
  drehteil(s, 'glKlar', [[AUSSEN + .0012, 0], [AUSSEN, .003], [AUSSEN, LANG - .009], [AUSSEN * .82, LANG - .0035], [AUSSEN * .4, LANG - .0006], [0, LANG]], 0, 0, 0, 0, 0, 0, 22); ring(s, 'glRand', AUSSEN + .0012, .0009, 0, .0008, 0, flach);
  const h = hoehe(ZELLE.voll); s.dazu('elskala', new THREE.CylinderGeometry(AUSSEN + .0003, AUSSEN + .0003, h, 14, 1, true, -.8, 1.5), 0, NULLPUNKT - MUND - h / 2, 0);
}
function elektrode(s, v) { // isolierter Bügel über den Becherrand, blankes Nickelblech im Glas
  s.rohr('schwarz', [[v * .074, .07, 0], [v * .0735, .1, 0], [v * .066, .1085, 0], [v * .0515, .104, 0], [v * .0485, .08, 0], [v * .047, .035, 0], [v * .041, .019, 0], [v * .031, .017, 0], [v * GX, .022, 0], [v * GX, .03, 0]], .0019, 12);
  s.kasten('chrom', .0062, .028, .0008, v * GX, .043, 0).zyl('chrom', .0022, .006, v * GX, .031, 0, { n: 14 }).zyl('chrom', .0017, .014, v * .074, .064, 0, { n: 12 });
}
function krokodil(s, m, v) { s.kasten('chrom', .009, .026, .006, v * .0745, .056, 0).kasten(m, .012, .026, .009, v * .0745, .035, 0); }
const voll = g => g.h + g.o, minus = z => z.pol ? 1 : 0; // Glas am Minuspol: 0 links, 1 rechts
const strom = z => z.an ? zellenstrom(z.U, z.soda) : 0, leer = () => [{ h: 0, o: 0 }, { h: 0, o: 0 }];
const MELDUNG = {
  wenig: 'Dafür ist noch zu wenig Gas im Glas.', plopp: 'Ein leises Plopp: Das Gas brennt ruhig ab, und am Glas beschlägt Wasser.', knall: 'Ein lauter, pfeifender Knall: Im Glas war eine Mischung aus beiden Gasen.',
  hell: 'Kein Knall. Die Flamme am Span wird im Gas viel heller.', auf: 'Der Span glüht hell auf und fängt wieder Feuer.', aus: 'Der glimmende Span erlischt.' };
const versuch = {
  strom: true, blatt: 'elektrolyse', gesperrt: z => !!z.probe,
  wissen: 'Gleichstrom zerlegt Wasser in Wasserstoff und Sauerstoff. Soda macht das Wasser leitend und wird dabei nicht verbraucht. Kochsalz ist ungeeignet, denn dann entsteht am Pluspol giftiges Chlor. Erst ab etwa 2 Volt fließt merklich Strom. Wasserstoff und Luft bilden Knallgas: Schutzbrille tragen, nur kleine Mengen prüfen und jede Flamme weit weg von der laufenden Zelle halten. In der flachen Glaszelle von Leybold lassen sich dieselben Vorgänge an die Wand projizieren. Gerechnet wird mit 20 °C und 1013 hPa. Dass sich etwas Sauerstoff im Wasser löst, ist vernachlässigt.',
  start: { U: 6, soda: 5, pol: 0, an: false, eile: 0, t: 0, glas: leer(), probe: null, span: 0, seite: 0, blasen: [], ergebnis: '' },
  blick: z => z.probe ? [.02, .15, .05, .62, .42, 0, .22] : [.1, .11, 0, 1.0, .5, -.16, .4], details: [[0, .118, 0, .2, .2, 0, .08], [0, .07, 0, .16, .13, 0, .1], [NX, .07, NZ + .1, .3, .2, 0, .3]], blicke: ['Aufbau', 'Messgläser', 'Elektroden', 'Netzgerät'], nahgrenze: .05,
  felder: (p, z) => {
    const ruht = () => !!z.probe; return [
      tasten(um(p, 'an', 'Netzgerät einschalten', 'Netzgerät ausschalten', () => { Ton.riegel(); z.ergebnis = ''; }, true, ruht), knopf('Gläser neu füllen', () => { z.glas = leer(); z.t = 0; z.ergebnis = ''; Ton.plopp(.5); }, false, () => z.an || ruht())),
      { ...regler(p, 'Spannung', 'U', 0, 12, .5, 'V', 1), fest: ruht }, { ...regler(p, 'Soda im Wasser', 'soda', 0, 10, 1, '%'), fest: () => z.an || ruht() }, { ...wahl(p, 'Minuspol am', 'pol', ['linken Glas', 'rechten Glas'], () => Ton.riegel()), fest: () => z.an || ruht() }, wahl(p, 'Zeit', 'eile', ['normal', '10-mal schneller']),
      werte(['Zeit mit Strom', () => zahl(z.t) + ' s'], ['Stromstärke am Netzgerät', () => zahl(strom(z), 2) + ' A']),
      { ...wahl(p, 'Gasprobe am', 'seite', ['linken Glas', 'rechten Glas']), fest: ruht }, { ...wahl(p, 'Womit?', 'span', ['brennender Span', 'glimmender Span']), fest: ruht }, tasten(knopf('Gas prüfen', () => pruefe(p, z), false, () => z.an || ruht())), { art: 'werte', liste: [['Beobachtung', () => z.ergebnis]], wenn: () => !!z.ergebnis },
    ];
  },
  zeile: z => [zahl(z.U, 1), zahl(strom(z), 2), zahl(z.t), zahl(Math.round(voll(z.glas[0]) * 2) / 2, 1), zahl(Math.round(voll(z.glas[1]) * 2) / 2, 1)],
  takt(z, dt, p) {
    const I = strom(z), q = minus(z); if (I > 0) {
      const t = dt * (z.eile ? 10 : 1); z.t += t; const H = z.glas[q], O = z.glas[1 - q], h = min(gas(I, t, 2), ZELLE.voll - voll(H)), o = min(gas(I, t, 4), ZELLE.voll - voll(O)); H.h += max(0, h); O.o += max(0, o); if (voll(H) >= ZELLE.voll - 1e-6 && !z.randvoll) { z.randvoll = true; p.melde('Ein Glas ist voll, das Gas perlt jetzt daneben heraus. Schalte ab.'); } if (voll(H) < 24) z.randvoll = false;
      for (const k of [0, 1]) for (let n = I * (k === q ? 46 : 23) * dt; n > 0; n--) if (random() < n && z.blasen.length < BLASEN) z.blasen.push({ k, x: (random() - .5) * .006, z: (random() < .5 ? -1 : 1) * (.001 + random() * .003), y: .03 + random() * .026, g: k === q ? .6 + random() * .4 : .9 + random() * .6 });
    }
    z.blasen = z.blasen.filter(b => { b.y += .055 * dt * b.g ** .5; b.x = klemm(b.x + (random() - .5) * .012 * dt, -.005, .005); return b.y < spiegel(voll(z.glas[b.k])) - .001; });
    const P = z.probe; if (P) { P.t += dt; if (!P.da && P.t > 2) { P.da = true; z.ergebnis = MELDUNG[P.was]; p.melde(z.ergebnis); if (P.was === 'plopp') Ton.plopp(.9); else if (P.was === 'knall') Ton.knall(.35); else if (P.was === 'aus') Ton.zischt(.3, .05); else Ton.zischt(.5, .06); } if (P.t > DAUER) { z.glas[P.seite] = { h: 0, o: 0 }; z.probe = null; p.app.geraeteplatz.passe(true); } }
  },
  bau(A, p) {
    ausruesten(A); const netz = A.labor(NX, NZ); A.leiste([NX, NZ - .13, .05]);
    A.gruppe(s => { becher(s, 0, 0, 0, BECHER.r, BECHER.h, 40, true); for (const v of seiten) elektrode(s, v); tonnenfuss(s, 0, -.13, .26); s.zyl('chrom', .0042, .1, 0, .165, -.085, { ...tief, n: 14 }).kasten('hammer', .018, .022, .018, 0, .165, -.13).kasten('alu', .062, .012, .005, 0, .165, -.026); });
    A.gruppe(s => { s.zyl('klarweiss', .034, .09, -.3, .045, .12, { n: 30 }).zyl('elsoda', .032, .06, -.3, .032, .12, { n: 30 }).zyl('schwarz', .029, .014, -.3, .097, .12, { n: 30 }); s.dazu('eletikett', new THREE.CylinderGeometry(.0346, .0346, .042, 24, 1, true, -.75, 1.5), -.3, .045, .12); s.kasten('samKarton', .17, .045, .1, -.36, .0225, -.1); bild(s, 'elkarton', .15, .038, -.36, .0225, -.0497, 0, 0, 0); });
    for (const v of seiten) A.gruppe(s => krokodil(s, v > 0 ? 'rot' : 'blau', v)).name = 'klemme'; const wasser = A.gruppe(s => s.zyl('elwasser', BECHER.r - .0025, SPIEGEL - .004, 0, (SPIEGEL + .004) / 2, 0, { n: 40 })); wasser.traverse(n => { if (n.isMesh) n.renderOrder = 2; });
    // Zwei Sätze Kabel, je nachdem, wo der Minuspol liegt
    const kabel = [0, 1].map(k => A.gruppe(s => { const M = [(k ? 1 : -1) * .0745, .022, 0], P = [(k ? -1 : 1) * .0745, .022, 0], weg = q => q[0] > 0 ? [[.24, .01, .02], [.14, .006, .035]] : [[.24, .007, .075], [.1, .006, .11], [-.06, .006, .105], [-.13, .007, .05]]; A.legen(s, 'blau', netz.ort('minus'), weg(M), M); A.legen(s, 'rot', netz.ort('plus'), weg(P), P); }));
    // Messgläser, jedes mit seiner Wassersäule
    const G = [0, 1].map(k => { const g = A.gruppe(messglas, (k ? 1 : -1) * GX, MUND, 0), s = A.saeule('elsaeule', INNEN, 0, .0006, 0, g); g.traverse(n => { if (n.isMesh) n.renderOrder = 3; }); return { g, s }; }), klammer = A.gruppe(s => { for (const v of seiten) ring(s, 'hammer', AUSSEN + .0016, .0016, v * GX, .165, 0, flach); });
    // Holzspan mit Flamme oder Glut
    const span = A.gruppe(s => s.kasten('elspan', .0035, .0018, .15, 0, 0, .082).kasten('elkohle', .0036, .0019, .01, 0, 0, .003)), fl = A.eben(flamme(.0045, .026), leuchten({ color: '#ffb23e', opacity: .9 }), 0, 0, 0, span), kern = A.eben(flamme(.0026, .014), leuchten({ color: '#fff6d0', opacity: .95 }), 0, 0, 0, span), glut = A.eben(new THREE.SphereGeometry(.0026, 12, 8), leuchten({ color: '#ff5a1f' }), 0, 0, 0, span), blitz = A.eben(new THREE.SphereGeometry(1, 20, 14), leuchten({ color: '#9fc4ff', opacity: .6 }), 0, 0, 0);
    const B = buehne(A.g, p.app), blasen = B.wolke(BLASEN, .0012, { farbe: '#ffffff', deckt: .85 }); blasen.m.renderOrder = 5;
    for (const k of [0, 1]) A.klick([.022, .15, .03], [(k ? 1 : -1) * GX, .15, 0], () => p.z.an ? 'Netzgerät ausschalten' : 'Gas in diesem Glas prüfen', () => { if (p.z.an) p.z.an = false; else if (!p.z.probe) { p.z.seite = k; pruefe(p, p.z); } });
    A.zeige = z => {
      netz.zeige(z.an, z.U, strom(z)); kabel[0].visible = !z.pol; kabel[1].visible = !!z.pol; const P = z.probe, um1 = (a, b, t) => { const u = klemm((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
      G.forEach(({ g, s }, k) => { const w = (P?.seite === k) ? um1(0, 1.3, P.t) * (1 - um1(DAUER - 1.1, DAUER - .1, P.t)) : 0, r = k ? 1 : -1, hoch = um1(0, .45, w), raus = um1(.3, 1, w), fertig = P?.seite === k && P.da; g.position.set(r * (GX + .11 * raus), MUND + .1 * hoch, .12 * raus); s(w > .02 ? 0 : max(0, spiegel(fertig ? 0 : voll(z.glas[k])) - MUND)); });
      const da = P && P.t > .8; span.visible = !!da; if (da) { const r = P.seite ? 1 : -1, an = um1(1, 2, P.t) * (1 - um1(3.4, 4.1, P.t)); span.position.set(r * (GX + .11), MUND + .1 - .016 + .01 * an, .12 + .1 * (1 - an)); span.rotation.x = .25; const nach = P.da ? P.t - 2 : -1, was = P.was, brennt = P.span ? was === 'auf' && nach > 0 : true, gross = was === 'hell' && nach > 0 && nach < 1.6 ? 1.9 : was === 'auf' && nach > 0 && nach < 1.6 ? 1.6 : 1, fl1 = 1 + .1 * sin(P.t * 31) + .06 * sin(P.t * 47);
        fl.visible = kern.visible = brennt; fl.scale.set(gross, gross * fl1, gross); kern.scale.copy(fl.scale); glut.visible = P.span && !(was === 'aus' && nach > .25); glut.material.color.set(was === 'auf' && nach > 0 ? '#ffe0a0' : '#ff5a1f'); const b = (was === 'plopp' || was === 'knall') && nach > 0 ? Math.exp(-nach * (was === 'knall' ? 9 : 6)) : 0; blitz.visible = b > .02; blitz.position.set(r * (GX + .11), MUND + .1 + (was === 'knall' ? 0 : .06 * min(1, nach * 3)), .12); blitz.scale.set(was === 'knall' ? .03 : .008, was === 'knall' ? .035 : .014, was === 'knall' ? .03 : .008); blitz.material.opacity = b * .8; } else blitz.visible = false;
      klammer.visible = true; z.blasen.forEach((b, i) => blasen.setze(i, (b.k ? 1 : -1) * GX + b.x, b.y, b.z, null, b.g)); blasen.fertig(z.blasen.length);
    };
  }
};
function pruefe(p, z) { const g = z.glas[z.seite], was = gasprobe(g.h, g.o, z.span); if (was === 'wenig') { p.melde(MELDUNG.wenig); return; } z.probe = { seite: z.seite, span: z.span, was, t: 0, da: false }; z.ergebnis = ''; p.nah = 0; p.app.geraeteplatz.passe(true); p.app.unruhe(7000); }
export class Elektrolyseplatz extends Sammlungsplatz {
  constructor(app) { super(app, 'elektrolyseplatz', 'Elektrolyse von Wasser', ELYSE, [11.73, 5.6], .4, 'A313'); }
  get versuche() { return { elektrolyse: versuch }; }
}
