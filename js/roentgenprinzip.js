// Müller-Drehanodenröhre (Schrank A316-7): Modell nach Foto und eine Animation, die nur das Prinzip zeigt.
// Die echte Röhre ist unbrauchbar gemacht und hängt an keinem Gerät.
import * as THREE from 'three';
import { neueMaterialien, leinwand } from './material.js';
import { drehteil, quer, tief, seiten, reihe, ring, flaeche, schrift, bild } from './nachbau.js';
import { leuchten } from './versuchsaufbau.js';
import { verbindung } from './laborplatz.js';

const { PI, sin, cos, min, max, exp, abs } = Math;
neueMaterialien({
  mrHolz: { map: 'holz', color: '#dc9a52', roughness: .28 }, mrKante: { map: 'holz', color: '#7d4524', roughness: .4 },
  mrLaeufer: { color: '#4b4a4b', roughness: .5, metalness: .45 }, mrTeller: { color: '#5d5751', roughness: .55, metalness: .35 },
  mrBahn: { color: '#8a8378', roughness: .4, metalness: .5 }, mrDunst: { color: '#6b4d37', transparent: true, opacity: .3, roughness: .2, depthWrite: false, side: THREE.DoubleSide },
  mrSchild: flaeche(1024, 150, '#fbfaf2', g => { schrift(g, 'Prinzipdarstellung', 512, 48, 54, '#17203a'); schrift(g, 'Röhre unbrauchbar gemacht, ohne Hochspannung', 512, 110, 38, '#a8261a'); }),
});
// Ort der Glühwendel und des Brennflecks. Der Tellerrand fällt nach außen ab, deshalb tritt der Nutzstrahl nach außen aus, nach links.
export const WENDEL = [-.032, .1685, 0], FLECK = [-.032, .1556, 0];
export function muellerroehre(s) {
  s.kasten('mrHolz', .15, .022, .134, 0, .0115, 0);
  for (const a of seiten) s.kasten('mrKante', .01, .021, .134, a * .0795, .011, 0);
  s.zyl('chrom', .018, .014, 0, .0295, 0, { n: 40 }).zyl('schwarz', .0235, .007, 0, .039, 0, { n: 44 }).zyl('edelstahl', .0228, .003, 0, .044, 0, { n: 44 })
    .zyl('chrom', .0185, .026, 0, .0585, 0, { n: 44 }).zyl('mrLaeufer', .0192, .062, 0, .1025, 0, { n: 44 }).zyl('edelstahl', .0055, .016, 0, .14, 0, { n: 24 });
  drehteil(s, 'mrTeller', [[.001, .146], [.012, .146], [.04, .1486], [.04, .1527], [.0245, .1582], [.001, .1582]], 0, 0, 0);
  drehteil(s, 'mrBahn', [[.037, .1539], [.0275, .1573]], 0, 0, 0);
  s.zyl('edelstahl', .0075, .005, 0, .1605, 0, { n: 28 }).zyl('schwarz', .003, .001, 0, .1633, 0, { n: 16 });
  // Kathode: Topf, Bund mit Schraube, seitlich der Kopf mit der Wendel
  s.zyl('edelstahl', .0236, .047, -.002, .2225, 0, { n: 48 }).zyl('edelstahl', .0325, .013, -.002, .1935, 0, { n: 56 }).zyl('schwarz', .0021, .001, .013, .1935, .0282, { ...tief, n: 14 })
    .kasten('edelstahl', .021, .017, .021, -.031, .1785, 0).kasten('schwarz', .0125, .0008, .0085, -.032, .1699, 0);
  for (const a of seiten) s.zyl('chrom', .001, .006, -.032 + a * .005, .1705, 0, { n: 8 });
  drehteil(s, 'aqGlas', [[.0215, .035], [.0236, .042], [.0236, .127], [.029, .139], [.05, .1475], [.06, .16], [.0625, .188], [.0585, .213], [.053, .229], [.047, .243], [.035, .2505]], 0, 0, 0);
  drehteil(s, 'mrDunst', [[.0525, .2295], [.0465, .2432], [.0345, .2503]], 0, 0, 0);
  s.zyl('alu', .0345, .003, 0, .252, 0, { n: 48 }).zyl('aqGlas', .0052, .012, .019, .2595, 0, { n: 20 }).zyl('aqGlas', .0045, .011, .019, .271, 0, { n: 18, r2: .0008 });
  for (const p of [[[-.006, .253, .004], [-.008, .272, .004], [-.022, .287, .006], [-.044, .284, .01], [-.05, .266, .013]], [[.0, .253, -.004], [.004, .277, -.004], [.002, .291, .002], [-.012, .284, .01], [-.008, .271, .016]], [[.004, .253, .002], [-.002, .284, 0], [.016, .3, -.004], [.042, .298, -.006], [.056, .294, -.006]]]) {
    s.rohr('rot', p, .0013); const [x, y, z] = p.at(-1), [a, b] = p.at(-2), w = Math.atan2(y - b, x - a);
    s.zyl('schwarz', .0021, .007, x, y, z, { rz: w - PI / 2, n: 12 }); ring(s, 'chrom', .0034, .0009, x + .0068 * cos(w), y + .0068 * sin(w), z, .35);
  }
}
// ---------------------------------------------------------------- Rechnung
export const K_KANTE = 69.5; // keV, Bindungsenergie der K-Schale von Wolfram
export const grenzwelle = kv => 1239.841984 / kv; // pm
// Bremsspektrum nach Kramers über der Wellenlänge, langwellige Anteile schluckt das Glas; dazu Kα und Kβ von Wolfram
export function strahlspektrum(pm, kv) {
  const g = grenzwelle(kv); if (pm <= g) return 0;
  const brems = (pm / g - 1) / pm ** 2 * 900 * (kv / 60) ** .5 * exp(-((pm / 62) ** 3)), l = kv > K_KANTE ? (kv / K_KANTE - 1) ** 1.3 : 0;
  return brems + l * (1.5 * exp(-(((pm - 20.9) / .55) ** 2)) + .55 * exp(-(((pm - 18.4) / .5) ** 2)));
}
export const SCHRITTE = [
  'Der Heizstrom bringt die Wendel zum Glühen. Elektronen treten aus und bilden eine Wolke vor der Kathode.',
  'Zwischen Kathode und Anode liegt die Hochspannung. Die Elektronen werden immer schneller, ihre Abstände wachsen.',
  'Im Anodenteller bremsen die Elektronen ab. Der größte Teil ihrer Energie wird zu Wärme, deshalb dreht sich der Teller.',
  'Etwa ein Prozent der Energie wird zu Röntgenstrahlung. Der schräge Tellerrand lässt sie zur Seite hinaus.'];

// ---------------------------------------------------------------- Zeichnungen
const welle = (g, x, y, w, l, a, n) => { g.beginPath(); for (let i = 0; i <= 60; i++) { const u = i / 60, q = a * sin(u * n * 2 * PI) * sin(u * PI), px = x + cos(w) * u * l - sin(w) * q, py = y + sin(w) * u * l + cos(w) * q; i ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke(); };
const kugel2 = (g, x, y, r, f) => { const v = g.createRadialGradient(x - r * .3, y - r * .3, r * .1, x, y, r); v.addColorStop(0, '#fff'); v.addColorStop(.35, f); v.addColorStop(1, f); g.fillStyle = v; g.beginPath(); g.arc(x, y, r, 0, 2 * PI); g.fill(); };
const bogen = (P, t) => { const [a, b, c] = P, q = 1 - t; return [0, 1].map(i => q * q * a[i] + 2 * q * t * b[i] + t * t * c[i]); };
// Blick in den Teller: art 0 Bremsstrahlung, 1 charakteristische Strahlung. t läuft in Sekunden
export function maleLupe(g, B, art, kv, t, an) {
  const m = B / 2, u = (t % 3.4) / 3.4; g.save(); g.fillStyle = '#101a33'; g.fillRect(0, 0, B, B); g.translate(m, m * .96); g.scale(B / 512, B / 512); g.textAlign = 'center'; g.textBaseline = 'middle';
  const R = [52, 104, 158], Z = [2, 6, 11]; g.lineWidth = 2; R.forEach((r, i) => { g.strokeStyle = i ? '#38507f' : '#5f7fb8'; g.beginPath(); g.arc(0, 0, r, 0, 2 * PI); g.stroke(); });
  const hoch = kv > K_KANTE, frei = art && hoch && an && u > .3, nach = frei ? min(1, max(0, (u - .52) / .14)) : 0, ziel = -PI / 2;
  R.forEach((r, i) => { for (let j = 0; j < Z[i]; j++) { const w = -PI / 2 + j * 2 * PI / Z[i] + (i ? t * .25 / i : 0); if (!i && !j && frei) continue; if (i === 1 && !j && frei) { const q = R[1] + (R[0] - R[1]) * nach, W = w + (ziel - w % (2 * PI)) * 0; kugel2(g, cos(W) * q, sin(W) * q, 8, '#59b3ff'); continue; } kugel2(g, cos(w) * r, sin(w) * r, 8, '#59b3ff'); } });
  g.fillStyle = '#d63a30'; g.beginPath(); g.arc(0, 0, 27, 0, 2 * PI); g.fill(); g.fillStyle = '#fff'; g.font = 'bold 23px Arial'; g.fillText('+74', -2, 1);
  if (an) {
    if (!art) { // Der Kern zieht das Elektron an: Es wird umgelenkt und langsamer, die fehlende Energie trägt das Photon fort
      const P = [[74, -262], [70, 74], [-196, 236]], s = u < .45 ? u / .45 * .55 : min(1, .55 + (u - .45) / .5 * .45), [x, y] = bogen(P, s); g.strokeStyle = 'rgba(120,215,255,.4)'; g.lineWidth = 3; g.setLineDash([7, 8]); g.beginPath(); for (let i = 0; i <= 40; i++) g.lineTo(...bogen(P, i / 40)); g.stroke(); g.setLineDash([]);
      kugel2(g, x, y, 11, '#7fe0ff'); if (u > .43) { const l = (u - .43) * 560; g.strokeStyle = '#ffd34a'; g.lineWidth = 5; welle(g, -10 - l, 52 + l * .06, PI - .06, 92, 15, 4); }
    } else {
      const x = 14 - 14 * min(1, u / .3), y = -262 + (262 - R[0]) * min(1, u / .3);
      if (u < .3) kugel2(g, x, y, 11, '#7fe0ff');
      else if (hoch) { const q = (u - .3) * 640; kugel2(g, q * .8, -R[0] - q * .32, 11, '#7fe0ff'); kugel2(g, -q * .55, -R[0] - q * .8, 8, '#59b3ff'); if (nach < 1) { g.strokeStyle = '#ffd34a'; g.lineWidth = 2; g.beginPath(); g.arc(0, -R[0], 11, 0, 2 * PI); g.stroke(); } if (nach >= 1) { const l = (u - .66) * 640; g.strokeStyle = '#ffd34a'; g.lineWidth = 5; welle(g, -16 - l, -R[0] + 8, PI, 78, 14, 6); } }
      else { const q = (u - .3) * 560; kugel2(g, q * .5, -R[0] - q * .8, 11, '#7fe0ff'); }
    }
  }
  g.fillStyle = '#e9eefb'; g.font = '23px Arial'; g.fillText(!art ? 'Bremsstrahlung' : hoch ? 'Charakteristische Strahlung' : 'Energie reicht nicht: 69,5 keV nötig', 0, 196); g.restore();
}
export function maleStrahlspektrum(g, b, h, kv) {
  g.fillStyle = '#0f1a30'; g.fillRect(0, 0, b, h); const x0 = 30, y0 = h - 30, X = pm => x0 + pm / 80 * (b - x0 - 10), Y = v => y0 - min(1.02, v / 5.2) * (y0 - 12);
  g.strokeStyle = 'rgba(255,255,255,.14)'; g.lineWidth = 1; g.fillStyle = '#b9c4d8'; g.font = '11px Arial'; g.textAlign = 'center'; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(X(i * 10), 10); g.lineTo(X(i * 10), y0); g.stroke(); if (i < 8) g.fillText(i * 10, X(i * 10), y0 + 13); } for (let i = 0; i < 80; i++) if (i % 10) { g.beginPath(); g.moveTo(X(i), y0); g.lineTo(X(i), y0 - (i % 5 ? 4 : 7)); g.stroke(); }
  g.textAlign = 'right'; g.fillText('λ in pm', b - 6, h - 4); g.save(); g.translate(12, h / 2 - 8); g.rotate(-PI / 2); g.textAlign = 'center'; g.fillText('Intensität', 0, 4); g.restore();
  g.strokeStyle = '#ffd34a'; g.lineWidth = 2; g.beginPath(); for (let pm = 0; pm <= 80; pm += .1) { const x = X(pm), y = Y(strahlspektrum(pm, kv)); pm ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
}
// ---------------------------------------------------------------- Animation am Modell m; liefert zeige(an, schritt, art, kv, zeit, dt)
export function strahlanimation(W, m) {
  const N = 16, wendel = W.gruppe(s => { for (const i of reihe(6)) ring(s, 'chrom', .0012, .0004, WENDEL[0] - .004 + i * .0016, WENDEL[1], 0, 0, PI / 2); }, 0, 0, 0, m);
  const glut = W.eben(new THREE.CylinderGeometry(.0013, .0013, .0098, 12), leuchten({ color: '#ff9a3c' }), ...WENDEL, m); glut.rotation.z = PI / 2; const schein = W.punkt(.022, '#ff8a30', ...WENDEL, m);
  const elektronen = reihe(N).map(() => W.eben(new THREE.SphereGeometry(.00115, 10, 8), leuchten({ color: '#7fe0ff' }), 0, 0, 0, m)), hof = elektronen.map(e => W.punkt(.0065, '#43bfff', 0, 0, 0, e));
  const teller = W.gruppe(s => { for (const i of reihe(6)) { const w = i * PI / 3; s.kasten('schwarz', .011, .0006, .0009, cos(w) * .0165, .1585, -sin(w) * .0165, 0, w, 0); } for (const i of reihe(5)) { const w = i * 2 * PI / 5; s.kasten('hellgrau', .0008, .05, .0022, cos(w) * .0192, .1025, -sin(w) * .0192, 0, w, 0); } }, 0, 0, 0, m); W.gruppe(s => s.kasten('hammer', .124, .0205, .0016, 0, .0112, 0).kasten('mrSchild', .122, .0179, .0004, 0, .0112, .001), 0, 0, .0695, m).rotation.x = -.06
  const bahn = W.eben(new THREE.TorusGeometry(.032, .0011, 8, 72), leuchten({ color: '#ff6a24' }), 0, .1558, 0, m); bahn.rotation.x = PI / 2; const fleck = W.punkt(.02, '#ffb040', ...FLECK, m), kern = W.eben(new THREE.SphereGeometry(.0019, 14, 10), leuchten({ color: '#fff1c8' }), ...FLECK, m);
  // Wellenzüge des Nutzstrahls, Fächer von −13° bis +13° um die Waagrechte
  const zug = new THREE.CatmullRomCurve3(reihe(49).map(i => { const u = i / 48; return new THREE.Vector3(-u * .034, sin(u * 5 * 2 * PI) * .0032 * sin(u * PI), 0); })), geo = new THREE.TubeGeometry(zug, 120, .00062, 6), wellen = reihe(10).map(i => { const n = W.eben(geo, leuchten({ color: '#ffd23c' }), ...FLECK, m); n.rotation.z = (i % 5 - 2) * .115; n.userData.u = i % 5 * .37 % 1 * .5 + (i > 4 ? .5 : 0); return n; });
  const faecher = W.eben(new THREE.ShapeGeometry(new THREE.Shape([[0, 0], [-.19, -.046], [-.19, .046]].map(p => new THREE.Vector2(...p)))), leuchten({ color: '#ffd23c', side: THREE.DoubleSide }), ...FLECK, m);
  // Lupe: runder Einblick in den Teller
  const tex = leinwand(512, 512, () => {}), g = tex.image.getContext('2d'), lupe = new THREE.Group(); lupe.position.set(.147, .2, .02); lupe.rotation.set(-.2, -.3, 0, 'YXZ'); m.add(lupe);
  W.eben(new THREE.CircleGeometry(.066, 72), leuchten({ map: tex, transparent: false, depthWrite: true }), 0, 0, 0, lupe); W.eben(new THREE.TorusGeometry(.0668, .0016, 10, 90), leuchten({ color: '#ffd34a' }), 0, 0, 0, lupe);
  const strich = [verbindung(W, 0xffd34a, .0004, m), verbindung(W, 0xffd34a, .0004, m)]; let dreh = 0;
  return (an, schritt, art, kv, zeit, dt, mitLupe = true) => {
    glut.visible = schein.visible = an; wendel.visible = !an; const v = .55 + .45 * Math.sqrt(kv / 60);
    elektronen.forEach((e, j) => {
      e.visible = an; const a = j * 2.399, q = Math.sqrt((j + .5) / N);
      if (!schritt) e.position.set(WENDEL[0] + cos(a + zeit * .7) * q * .0062, WENDEL[1] - .0032 - abs(sin(a * 3 + zeit * 1.3)) * .0028, sin(a + zeit * .7) * q * .004);
      else { const u = (j / N + zeit * .42 * v) % 1, eng = 1 - .72 * u; e.position.set(WENDEL[0] + cos(a) * q * .0046 * eng, WENDEL[1] - .0012 - (WENDEL[1] - FLECK[1] - .0018) * u * u, sin(a) * q * .0032 * eng); } // gleichmäßig beschleunigt: Weg wächst mit t²
      hof[j].visible = an;
    });
    if (an && schritt > 0) dreh += dt * 7; teller.rotation.y = dreh; const heiss = an && schritt > 1; bahn.visible = fleck.visible = kern.visible = heiss; if (heiss) { bahn.material.opacity = .28 + .12 * sin(zeit * 6); fleck.material.opacity = .75 + .2 * sin(zeit * 17); }
    const strahlt = an && schritt > 2; faecher.visible = strahlt; faecher.material.opacity = .1;
    for (const n of wellen) { n.visible = strahlt; if (!strahlt) continue; const u = (n.userData.u + zeit * .3) % 1, l = .008 + u * .15; n.position.set(FLECK[0] - cos(n.rotation.z) * l, FLECK[1] - sin(n.rotation.z) * l, 0); n.material.opacity = min(1, u * 8, (1 - u) * 5); }
    const zeigt = heiss && mitLupe; lupe.visible = zeigt; strich.forEach((f, i) => f(FLECK, [.147 - .012 * (1 - i) - .03, .2 + (i ? -.056 : .058), .02], zeigt)); if (zeigt) { maleLupe(g, 512, art, kv, zeit, true); tex.needsUpdate = true; }
  };
}
