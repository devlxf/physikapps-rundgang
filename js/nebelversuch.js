// Nebelkammer NEVA 7121 mit Punktlichtlampe am Tisch bei Schrank 7 in A316. Ablauf nach der Anleitung: Nebelflüssigkeit einfüllen,
// Strahlerstift zur Mitte drehen, Deckel reiben, Gummiball drücken und loslassen. Rechnung: kernphysik.js.
import * as THREE from 'three';
import { werte } from './laborplatz.js';
import { knopf, tasten } from './messgeraete.js';
import { neueMaterialien, leinwand } from './material.js';
import { seiten, reihe, tief, quer } from './nachbau.js';
import { zahl as n, klemm, schein, leuchten } from './versuchsaufbau.js';
import { regler, wahl, um, Sammlungsplatz } from './sammlungsplatz.js';
import { ausruesten } from './schrankplatz.js';
import { lage } from './mechanikteile.js';
import { stativ } from './tongeraete.js';
import { rundkasten } from './moebel.js';
import { verdunkle } from './licht.js';
import { GERAEUSCH as Ton } from './ton.js';
import { NK, nebelkammer, nebelball, strahlerstift, punktlampe } from './kerngeraete.js';
import { SPUREN, nebeltemperatur, nebelart, poisson, gauss } from './kernphysik.js';
import { NEBELKERN } from './kernauftraege.js';

const { PI, sin, cos, tan, sqrt, abs, min, max, round, random, exp } = Math, C = [-.02, .152, .06], Q = NK.strahler, SY = NK.boden + .0075, FAHNE = .02;   // Mitte der Kammer, Strahler, Höhe der Spuren, Abstand des Fähnchens
neueMaterialien({ nkTuch: { color: '#8c3f3a', roughness: 1 }, nkPapier: { color: '#f2efe4', emissive: '#4a4638', roughness: .95, side: THREE.DoubleSide }, nkFolie: { color: '#dfe9ee', roughness: .1, transparent: true, opacity: .32, depthWrite: false, side: THREE.DoubleSide }, nkTrafo: { color: '#5a6066', roughness: .55 } });
// Eine Spur als weicher, leicht körniger Streifen. Kurz vor dem Ende ist sie am dichtesten
const spurbild = ende => { const t = leinwand(256, 32, () => {}), g = t.image.getContext('2d'), D = g.createImageData(256, 32); for (let x = 0; x < 256; x++) for (let y = 0; y < 32; y++) { const v = (y - 15.5) / 6.2, u = x / 255, a = exp(-v * v) * (.62 + .38 * random()) * (ende ? 1 - max(0, u - .55) / .45 : min(1, u * 14) * (.72 + .28 * u)), i = (y * 256 + x) * 4; D.data[i] = 255; D.data[i + 1] = 253; D.data[i + 2] = 244; D.data[i + 3] = 255 * a; } g.putImageData(D, 0, 0); t.needsUpdate = true; return t; };
// Neue Spuren: Winkel zur Blickrichtung des Stifts, Reichweite je nach Gruppe, Hindernis und Wand
function neueSpuren(z) {
  const L = []; if (nebelart(z.kraft / 100) !== 1 || z.tropfen < 8) return L; const w0 = z.stift * PI / 180, zahl = max(9, poisson(19 * min(1, z.gehalten)));
  for (let i = 0; i < zahl; i++) {
    const w = w0 + (random() - .5) * 1.75, lang = random() < SPUREN[1][1], R = (lang ? SPUREN[1][0] : SPUREN[0][0]) + gauss() * .1; let l = R, stopp = false;
    if (z.weg && abs(w) < 1.4 && abs(tan(w)) * FAHNE < .0125) { const d = FAHNE * 100 / cos(w); if (z.weg === 1) { l = min(l, d); stopp = true; } else l = max(d, R - 1.1); }
    const px = Q * cos(w), wand = -px + sqrt(max(0, px * px + (NK.r - .001) ** 2 - Q * Q)); if (l > wand * 100) { l = wand * 100; stopp = true; }
    L.push({ w, l, stopp, lang, an: random() * .5 + (i < 5 ? 0 : .05), knick: stopp ? 0 : gauss() * .16, gabel: !stopp && random() < .018, hell: .75 + random() * .25, breit: .00042 + random() * .0002 });
  }
  return L;
}
const versuch = {
  strom: true, blick: [.04, .13, .02, .72, .36, 0, .5], details: [[C[0] + .004, C[1] + .02, C[2], .14, .112, 0, 1.12], [C[0], C[1] - .03, C[2], .26, .21, 0, .2]], blicke: ['Aufbau', 'Von oben', 'Gummiball'],
  wissen: 'C. T. R. Wilson baute 1911 die erste Nebelkammer dieser Art und bekam dafür 1927 den Nobelpreis. Beim Zusammendrücken nimmt die erwärmte Luft mehr Dampf auf. Beim Loslassen kühlt sie sich in Sekundenbruchteilen ab. Das Reiben lädt den Deckel elektrisch auf, sein Feld zieht alte Ionen ab. Ohne Reiben entsteht nur ein Schleier. Trifft ein Teilchen genau auf einen Atomkern, gabelt sich die Spur, das kommt sehr selten vor. Die Anleitung gibt 3,6 cm für Radium 226 und 6,3 cm für ein Folgeprodukt an.',
  start: { licht: false, tropfen: 0, stift: 70, kraft: 90, druck: 0, drueckt: false, gehalten: 0, t: 9, halt: false, ionen: .9, weg: 0, r: 2, S: [], T: 20, reibt: 0, tropft: 0 },
  felder: (p, z) => [
    tasten(knopf(() => p.hell ? 'Raum erhellen' : 'Raum verdunkeln', () => p.hell ? p.erhelle() : p.verdunkle()), um(p, 'licht', 'Punktlichtlampe ein', 'Punktlichtlampe aus')),
    tasten(knopf('5 Tropfen einfüllen', () => { z.tropfen = min(20, z.tropfen + 5); z.tropft = .8; Ton.plopp?.(.3); p.app.unruhe(1200); }, false, () => z.tropfen >= 20), knopf('Deckel reiben', () => { z.reibt = 1.3; Ton.reibt?.(); p.app.unruhe(2000); })),
    regler(p, 'Strahlerstift drehen', 'stift', -90, 90, 5, '°'), regler(p, 'Kraft der Hand', 'kraft', 40, 100, 5, '%'),
    tasten(knopf(() => z.drueckt ? 'Ball loslassen' : 'Ball zusammendrücken', () => drueck(p), true), um(p, 'halt', 'Bild anhalten', 'Weiter', null, false, () => z.t > 6 && !z.halt)),
    wahl(p, 'Im Strahlengang', 'weg', ['nichts', 'Papier', 'dünne Folie']), regler(p, 'Kreisbogen im Abstand r', 'r', 1, 8, .1, 'cm', 1),
    werte(['Tropfen', () => z.tropfen < 8 ? z.tropfen + ', zu wenig' : z.tropfen], ['Restionen', () => z.ionen > .6 ? 'viele' : z.ionen > .25 ? 'einige' : 'kaum'], ['Temperatur in der Kammer', () => n(z.T, 0) + ' °C'], ['Spuren im Bild', () => z.S.length], ['davon länger als r', () => z.S.filter(s => s.l >= z.r).length])
  ],
  gesperrt: z => !z.S.length, zeile: z => [['nichts', 'Papier', 'Folie'][z.weg], n(z.r, 1), z.S.length, z.S.filter(s => s.l >= z.r).length],
  takt(z, dt, p) {
    const ziel = z.drueckt ? z.kraft / 100 : 0; z.druck += (ziel - z.druck) * min(1, dt * (z.drueckt ? 5 : 22)); if (z.drueckt) z.gehalten += dt; if (!z.halt && z.t < 9) z.t += dt;
    z.T = z.drueckt ? 20 + 12 * z.druck * exp(-z.gehalten * .8) : z.t < 9 ? 20 + (nebeltemperatur(z.kraft / 100) - 20) * exp(-z.t / 1.1) : 20; if (z.t > 6 && z.S.length && !z.halt && !z.drueckt && z.t >= 9) z.S = [];
    if (z.reibt > 0) { z.reibt -= dt; z.ionen = max(.02, z.ionen - dt * .8); } else z.ionen = min(1, z.ionen + dt * .006); if (z.tropft > 0) z.tropft -= dt; if (z.drueckt || z.t < 9 || z.reibt > 0 || z.tropft > 0 || z.druck > .01) p.app.unruhe(200);
  },
  bau(A, p) {
    ausruesten(A); const K = A.gruppe(s => { nebelkammer(s, false, false); s.zyl('chrom', .0066, .009, Q, -.004, 0, { n: 24 }); }, ...C), ball = A.gruppe(nebelball, ...C), stift = A.gruppe(strahlerstift, Q, 0, 0, K);
    A.leiste([.29, -.195, .04]);
    // Stativ mit Kreuzmuffe am Stiel
    A.gruppe(s => { const x = C[0] + .148, y = C[1] - .008; lage(s, [x + .012, 0, C[2] - .02], [0, 0, 0], s => stativ(s, .24)); s.kasten('spGrauguss', .03, .024, .044, x + .006, y, C[2] - .012).zyl('schwarz', .0065, .014, x + .006, y + .018, C[2] + .002, { n: 18 }).zyl('schwarz', .0065, .014, x + .028, y, C[2] - .02, { ...quer, n: 18 }).zyl('chrom', .0046, .04, C[0] + .142, y, C[2], { ...quer, n: 20 }); });
    // Punktlichtlampe hinter der Kammer, das Licht läuft quer zu den Spuren
    const LZ = -.045, ly = C[1] + SY; A.gruppe(s => { lage(s, [C[0], ly, LZ], [0, 0, 0], punktlampe); lage(s, [C[0], 0, LZ - .06], [0, 0, 0], s => { s.zyl('spGrauguss', .036, .034, 0, .017, 0, { n: 32, r2: .028 }).zyl('chrom', .0055, ly - .04, 0, (ly - .04) / 2 + .02, 0, { n: 18 }).zyl('schwarz', .0045, .02, .034, .022, 0, { ...quer, n: 14 }); });
      s.kasten('nkTrafo', .13, .08, .11, .29, .046, -.14).kasten('schwarz', .12, .07, .002, .29, .046, -.084); for (const a of seiten) { s.zyl(a > 0 ? 'rot' : 'schwarz', .005, .008, .29 + a * .02, .028, -.08, { ...tief, n: 18 }); for (const c of seiten) s.zyl('schwarz', .008, .006, .29 + a * .05, .003, -.14 + c * .04, { n: 14 }); } s.kasten('rot', .012, .018, .004, .25, .062, -.082); });
    for (const a of seiten) A.kabel(a > 0 ? 'rot' : 'schwarz', [.29 + a * .02, .028, -.075], [[.27 + a * .01, .008, -.03], [.17, .006, -.1 + a * .01], [.08, .01, -.2]], [C[0] + a * .006, ly, LZ - .13], .0018);
    const glueh = A.punkt(.075, '#ffe9b8', C[0], ly, LZ + .004), kegel = A.eben(new THREE.PlaneGeometry(.1, .15).rotateX(-PI / 2), schein({ map: strahlbild(), color: '#fff3d6', opacity: .5, side: THREE.DoubleSide }), C[0], ly, C[2] - .02);
    // Zubehör
    A.teil('aqNebelmittel', -.2, 0, .02, .3); const tuch = A.gruppe(s => { s.dazu('nkTuch', rundkasten(.075, .011, .055, .005, 3), 0, .006, 0).dazu('nkTuch', rundkasten(.05, .011, .045, .005, 3), .008, .015, .004, 0, .5, 0); }, 0, 0, 0), tropfen = A.gruppe(s => { s.zyl('kgFlasche', .0022, .06, 0, .05, 0, { n: 14, r2: .0032 }).zyl('kgGummi', .006, .022, 0, .09, 0, { n: 20, r2: .0045 }); }, C[0] + Q, C[1] + .045, C[2]);
    // Fähnchen aus Papier oder Folie am Drahtbügel, in der Kammer vor dem Stift
    const fahne = ['nkPapier', 'nkFolie'].map(m => A.gruppe(s => { s.kasten(m, .0004, .0105, .025, Q + FAHNE, NK.boden + .0065, 0); for (const v of seiten) s.zyl('chrom', .0004, .0125, Q + FAHNE, NK.boden + .0066, v * .0125, { n: 8 }); }, 0, 0, 0, K));
    // Spuren: Haupt- und Endstück, bei einer Gabel zwei Endstücke
    const G = new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2).translate(.5, 0, 0), T1 = spurbild(false), T2 = spurbild(true), streif = t => { const m = A.eben(G, schein({ map: t, opacity: 0, side: THREE.DoubleSide }), 0, 0, 0, K); m.visible = false; return m; }, NETZ = reihe(34).map(() => [streif(T1), streif(T2), streif(T2)]);
    const schleier = A.eben(new THREE.CircleGeometry(NK.r - .001, 60).rotateX(-PI / 2), leuchten({ color: '#dfe8f0', opacity: 0 }), 0, SY, 0, K); let bogen = null, alt = null; const linie = leuchten({ color: '#ffd23c', opacity: .95, side: THREE.DoubleSide });
    A.klick([.1, .12, .1], [0, -.07, 0], () => p.z.drueckt ? 'Ball loslassen' : 'Ball zusammendrücken', () => drueck(p), null, ball); A.klick([.1, .02, .08], [0, .014, 0], 'Deckel reiben', () => { p.z.reibt = 1.3; Ton.reibt?.(); p.app.unruhe(2000); }, null, tuch); A.klick([.07, .07, .14], [C[0], ly, LZ - .07], () => p.z.licht ? 'Punktlichtlampe ausschalten' : 'Punktlichtlampe einschalten', () => { p.z.licht = !p.z.licht; Ton.lampe(); });
    A.zeige = z => {
      ball.scale.set(1 - .42 * z.druck, 1 + .05 * z.druck, 1 - .3 * z.druck); stift.rotation.y = -z.stift * PI / 180; glueh.visible = kegel.visible = z.licht; fahne.forEach((f, i) => { f.visible = z.weg === i + 1; }); tropfen.visible = z.tropft > 0;
      if (z.reibt > 0) { const u = z.reibt * 9; tuch.position.set(C[0] + .022 * sin(u), C[1] + .0295, C[2] + .012 * cos(u * .7)); tuch.rotation.y = .3 * sin(u); } else { tuch.position.set(-.2, 0, .15); tuch.rotation.y = .4; }
      const hell = (z.licht ? 1 : .05) * (p.hell ? 1 : .5), klar = 1 - .85 * z.ionen, t = z.t; NETZ.forEach((N, i) => {
        const s = z.S[i], a = s && !z.drueckt ? hell * klar * s.hell * klemm((t - s.an) / .12, 0, 1) * klemm(1 - (t - s.an - 1) / 1.9, 0, 1) : 0; for (const m of N) m.visible = a > .004; if (a <= .004) return; const alter = max(0, t - s.an), b = s.breit * (1 + alter * 1.1), L = s.l / 100, h = s.stopp ? L : L * .9, y = SY - alter * .0009 + (i % 7 - 3) * .0004, d = [cos(s.w), sin(s.w)];
        N[0].position.set(Q + .002 * d[0], y, .002 * d[1]); N[0].rotation.y = -s.w; N[0].scale.set(max(.001, h - .002), 1, b * 3); N[0].material.opacity = a; for (const k of [1, 2]) { const w = s.w + (k === 1 ? s.knick : -.9 * Math.sign(s.knick || 1)); N[k].visible = k === 1 ? !s.stopp : s.gabel; N[k].position.set(Q + h * d[0], y, h * d[1]); N[k].rotation.y = -w; N[k].scale.set(L * (k === 1 ? .1 : .06) + .001, 1, b * 3); N[k].material.opacity = a; }
      });
      schleier.material.opacity = t < 4 && !z.drueckt && z.tropfen >= 8 && nebelart(z.kraft / 100) === 1 ? hell * z.ionen * .5 * min(1, t * 6) * exp(-t / 1.6) : 0; schleier.visible = schleier.material.opacity > .003;
      if (z.r !== alt) { alt = z.r; const g = new THREE.RingGeometry(z.r / 100 - .00035, z.r / 100 + .00035, 72, 1, -.85, 1.7).rotateX(-PI / 2); if (bogen) { bogen.geometry.dispose(); bogen.geometry = g; } else bogen = A.eben(g, linie, Q, NK.boden + NK.hoehe + .0036, 0, K); } bogen.visible = p.nah > 0;
    };
  }
};
const strahlbild = (() => { let t; return () => t ||= (() => { const b = leinwand(128, 128, () => {}), g = b.image.getContext('2d'), D = g.createImageData(128, 128); for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) { const u = (x - 63.5) / (22 + y * .3), a = max(0, 1 - u * u) * .32 * (1 - y / 190), i = (y * 128 + x) * 4; D.data[i] = D.data[i + 1] = D.data[i + 2] = 255; D.data[i + 3] = 255 * a; } g.putImageData(D, 0, 0); b.needsUpdate = true; return b; })(); })();
function drueck(p) { const z = p.z; if (z.drueckt) { z.drueckt = false; z.halt = false; z.t = 0; z.S = neueSpuren(z); z.ionen = min(1, z.ionen + .16); Ton.plopp?.(.6); if (z.tropfen < 8) p.melde('In der Kammer ist zu wenig Nebelflüssigkeit.'); else if (nebelart(z.kraft / 100) !== 1) p.melde('Die Luft wurde nicht kalt genug. Drücke den Ball kräftiger.'); } else { z.drueckt = true; z.gehalten = 0; z.halt = false; } p.app.unruhe(3000); }
export class Nebelplatz extends Sammlungsplatz {
  constructor(app) { super(app, 'spur7', 'Nebelkammer', NEBELKERN, [2.86, 22.55], .4, 'A316'); }
  get versuche() { return { nebelspur: versuch }; }
  verdunkle() { if (this.hell) return; this.hell = verdunkle('A316', 0); Ton.lampe(); Ton.rollo(2); this.app.unruhe(3000); }
  erhelle() { if (!this.hell) return; this.hell(0); this.hell = null; Ton.lampe(); Ton.rollo(2); this.app.unruhe(3000); }
}
