// Bausteine für die Versuche mit den Geräten aus den Glasschränken 2 bis 5 in A313: Geräte mit Anzeigen, Stative, Spulen, Taster.
import * as THREE from 'three';
import { FRONT, helfer } from './fronten.js';
import { leinwand, neueMaterialien, texturMat } from './material.js';
import { bild, kugel, ring, seiten, reihe, tief, quer } from './nachbau.js';
import { front, klemm, leitung } from './versuchsaufbau.js';
import { ps2403, psAnzeige, psBuchse } from './laborgeraete.js';
import { spuleSteck, ukern } from './magnetteile.js';
import { voltmeter, winkel } from './elektrostatik.js';

const { PI, sin, cos } = Math;
neueMaterialien({
  spLineal: front(400, 3000, '#f3e6bd', [], (g, B, H) => { g.fillStyle = '#2b2118'; g.font = 'bold 74px Arial'; g.textAlign = 'right'; for (let i = 0; i <= 100; i++) { const y = H - 20 - i * 29.6; g.fillRect(0, y - 2, i % 10 ? i % 5 ? 90 : 130 : 180, i % 10 ? 4 : 7); if (i % 10 === 0) g.fillText(i, 370, y + (i < 100 ? 26 : 60)); } }),
  spQuer: front(3000, 120, '#f3e6bd', [], (g, B, H) => { g.fillStyle = '#2b2118'; g.font = 'bold 46px Arial'; g.textAlign = 'center'; for (let i = -30; i <= 30; i++) { const x = B / 2 + i * 48; g.fillRect(x - 2, 0, 4, i % 10 ? i % 5 ? 28 : 42 : 56); if (i % 5 === 0) g.fillText(Math.abs(i), x, 104); } }),
  spMorse: { color: '#1b1c1e', roughness: .4 }, spGrauguss: { color: '#858a8c', roughness: .6, metalness: .25 }, spWeiss: { color: '#f2f1ea', roughness: .5 },
});
// Ergänzt die Station A um Geräte mit Frontplatte und lebendigen Anzeigen
export function ausruesten(A) {
  // Gerät aus fronten.js. ort(x, y): Punkt auf der Front in mm, als Anfang eines Kabels
  A.geraet = (name, x, z, w = 0, y = 0) => { // y: steht auf einem anderen Gerät
    const m = FRONT[name], c = cos(w), s = sin(w), g = A.gruppe(() => {}, x, y, z); g.rotation.y = w; A.teil(name, x, y, z, w);
    const hin = (mx, my, d) => [(mx - m.b / 2) / 1000, (m.fuss + m.h - my) / 1000, m.t / 2000 + d];
    return { g,
      ort(mx, my, d = .006) { const [u, v, q] = hin(mx, my, d); return [x + u * c + q * s, y + v, z - u * s + q * c]; },
      // Zeigerinstrument neu zeichnen: Feld [x, y, b, h] in mm, zeige(0…1)
      skala([X, Y, b, h], zahlen, einheit = '', opt = {}) {
        const k = Math.min(8, 900 / b), tex = leinwand(Math.round(b * k), Math.round(h * k), () => {}), [u, v, q] = hin(X + b / 2, Y + h / 2, .0016), G = tex.image.getContext('2d'); let alt = null;
        A.eben(new THREE.PlaneGeometry(b / 1000, h / 1000), texturMat(tex, A.W.raum, { roughness: .5 }), u, v, q, g);
        return lage => { const l = Math.round(klemm(lage, -.03, 1.05) * 400) / 400; if (l === alt) return; alt = l; G.setTransform(k, 0, 0, k, 0, 0); helfer(G).instrument(0, 0, b, h, zahlen, einheit, { ...opt, lage: l }); tex.needsUpdate = true; };
      },
      ziffern(mx, my, b, h) { const [u, v, q] = hin(mx, my, .0022); return A.screen(u, v, q, b / 1000, h / 1000, true, 0, g); },
      zeiger(mx, my, r, m2 = 'papier') { const [u, v, q] = hin(mx, my, .0145); return A.dreh(t => t.kasten(m2, r * .00016, r * .0008, .0006, 0, r * .00052, 0), u, v, q, g); },
    };
  };
  // Großes Demonstrationsinstrument PHYWE mit bewegtem Zeiger
  A.demo = (name, zahlen, x, z, w = 0) => { const q = A.geraet(name, x, z, w); q.zeige = q.skala([16, 19, 203, 166], zahlen, '', { teil: 10, px: 17, grund: '#eef0e6', tiefe: 1.0, bogen: .62, weit: 48 }); return q; };
  // Labornetzgerät VOLTCRAFT mit vier Anzeigen; ort('plus' | 'minus')
  A.labor = (x, z) => { A.gruppe(s => ps2403(s, x, z, { ohne: [0] })); const q = psAnzeige({ ...A.W, eben: (...a) => A.eben(...a), gruppe: (...a) => A.gruppe(...a) }, A.W.raum, x, z); return { zeige: (an, U, I) => q.zeige(an, U, I, true), ort: pol => { const [a, b, c] = psBuchse('A', pol, x, z); return [a, b, c + .008]; } }; };
  // Statisches Voltmeter 0 bis 7 kV
  A.kilovolt = (x, z, w = 0) => { const g = A.gruppe(s => voltmeter(s, false), x, 0, z); g.rotation.y = w; const zeig = A.dreh(s => s.kasten('schwarz', .002, .092, .001, 0, .066, 0), 0, .1, .076, g); return { zeige: u => zeig(winkel(klemm(Math.abs(u), 0, 7.2))), kopf: [x, .33, z] }; };
  // Bewegliche Leitung, die durchhängt: wird nur neu gebaut, wenn sich ein Ende spürbar bewegt
  A.schnur = (farbe, r = .0019) => { let netz = null, alt = '', da = true; const f = (...p) => { const k = p.map(q => q.map(v => v.toFixed(3)).join()).join('|'); if (k !== alt) { alt = k; if (netz) A.W.entferne(netz); netz = A.gruppe(s => A.legen(s, farbe, p[0], p.slice(1, -1), p[p.length - 1], r)); } netz.visible = da; }; f.da = v => { da = v; if (netz) netz.visible = v; return v; }; return f; };
  A.ausgeruestet = true; return A;
}
// ---------------------------------------------------------------- Stative
export function dreifuss(s, x, z, h, w = 0, m = 'chrom') { // V-Fuß aus Grauguss mit Stange
  for (const a of [w, w + 2.1, w - 2.1]) s.kasten('spGrauguss', .1, .016, .022, x + cos(a) * .045, .012, z - sin(a) * .045, 0, a).zyl('spGrauguss', .011, .02, x + cos(a) * .096, .01, z - sin(a) * .096, { n: 16 });
  s.zyl('spGrauguss', .018, .034, x, .025, z, { n: 24 }); if (h) s.zyl(m, .0058, h, x, h / 2 + .01, z, { n: 16 });
}
export function tonnenfuss(s, x, z, h = 0, m = 'chrom') { s.zyl('spGrauguss', .034, .04, x, .02, z, { n: 32, r2: .026 }).zyl('schwarz', .0045, .022, x + .036, .026, z, { ...quer, n: 14 }); if (h) s.zyl(m, .0052, h, x, h / 2 + .02, z, { n: 16 }); }
export function muffe(s, x, y, z) { s.kasten('spGrauguss', .024, .026, .024, x, y, z).zyl('chrom', .0032, .034, x + .018, y, z + .004, { ...quer, n: 12 }).kasten('chrom', .003, .016, .006, x + .036, y, z + .004); }
export const querstange = (s, x0, x1, y, z, m = 'chrom', r = .005) => s.zyl(m, r, Math.abs(x1 - x0), (x0 + x1) / 2, y, z, { ...quer, n: 16 });
export const laengsstange = (s, x, y, z0, z1, m = 'chrom', r = .005) => s.zyl(m, r, Math.abs(z1 - z0), x, y, (z0 + z1) / 2, { ...tief, n: 16 });
// Stütze mit gerilltem Isolator und Klemme oben; Klemmhöhe .165
export function isolatorstuetze(s, x, z, m = 'spGrauguss') { s.zyl(m, .034, .04, x, .02, z, { n: 32, r2: .028 }); for (const i of reihe(5)) s.zyl('spWeiss', .021 - i * .0022, .012, x, .05 + i * .0165, z, { n: 28 }).zyl('spWeiss', .013 - i * .001, .018, x, .057 + i * .0165, z, { n: 24 }); s.zyl('chrom', .004, .036, x, .15, z, { n: 14 }).zyl('chrom', .011, .012, x, .17, z, { n: 18 }); }
// Morsetaster: schwarze Platte, Hebel mit Knopf. Buchsen vorn bei (x ± .02, .03, z)
export function taster(A, x, z, w = 0) {
  const g = A.gruppe(s => { s.kasten('spMorse', .062, .012, .15, 0, .007, 0).kasten('spGrauguss', .04, .02, .05, 0, .024, -.02).kasten('chrom', .008, .03, .012, -.014, .04, -.02).kasten('chrom', .008, .03, .012, .014, .04, -.02); for (const a of seiten) s.zyl(a > 0 ? 'rot' : 'blau', .0052, .018, a * .02, .036, -.05, { n: 16 }); }, x, 0, z);
  g.rotation.y = w; const h = A.gruppe(s => { s.kasten('chrom', .007, .005, .11, 0, 0, .02).zyl('spMorse', .017, .012, 0, .008, .07, { n: 28, r2: .014 }).zyl('spMorse', .02, .004, 0, .001, .07, { n: 28 }); }, 0, .044, -.02, g);
  return { g, druck(an) { h.rotation.x = an ? .1 : 0; }, ort: a => { const u = a * .02, v = -.05; return [x + u * cos(w) + v * sin(w), .044, z - u * sin(w) + v * cos(w)]; } };
}
// ---------------------------------------------------------------- Elektromagnet: U-Kern, zwei Spulen, Polschuhe. Die Pole stehen sich in z-Richtung gegenüber
export const POL = { y: .148, spalt: .008 };
export function emagnet(s, spalt = POL.spalt, breite = .036, seite = 1) { // seite: Buchsen rechts (1) oder links (-1)
  const A = s.basis; s.basis = A.clone().multiply(new THREE.Matrix4().makeRotationY(PI / 2)); ukern(s); for (const a of seiten) { s.kasten('spGrauguss', .1, .012, .06, 0, .006, 0); spuleSteck(s, 'mfWdg600', a * .05, .03, 0, seite > 0 ? 0 : PI); const l = .062, x = a * (spalt + l / 2); s.kasten('mfEisen', l, .032, breite, x, POL.y, 0).kasten('schwarz', .012, .012, .05, a * .05, POL.y + .024, 0).zyl('chrom', .0035, .03, a * .05, POL.y + .04, 0, { n: 12 }).zyl('schwarz', .008, .01, a * .05, POL.y + .056, 0, { n: 8 }); }
  s.basis = A;
}
// Buchsen des Elektromagneten: Spule vorn (a = +1) oder hinten (−1), davon die vordere (b = +1) oder hintere Buchse
export const magnetbuchse = (x, z, a, b, seite = 1) => [x + seite * .073, .064, z + a * .05 + b * .02];
// Kurze Leitung zwischen beiden Spulen, damit sie in Reihe liegen
export const spulenbruecke = (A, x, z = 0, seite = 1) => A.kabel('schwarz', magnetbuchse(x, z, -1, 1, seite), [[x + seite * .105, .058, z - .018], [x + seite * .105, .058, z + .018]], magnetbuchse(x, z, 1, -1, seite), .0017);
// Umlenkrolle: Kugelgelagertes Rad mit Rille, Achse in z-Richtung
export const umlenkrolle = (s, r = .02) => { s.zyl('spWeiss', r, .002, 0, 0, -.0032, { ...tief, n: 36 }).zyl('spWeiss', r, .002, 0, 0, .0032, { ...tief, n: 36 }).zyl('spWeiss', r - .003, .006, 0, 0, 0, { ...tief, n: 32 }).zyl('chrom', .003, .014, 0, 0, 0, { ...tief, n: 14 }); for (const i of reihe(5)) s.zyl('schwarz', .003, .0005, cos(i * 1.257) * r * .6, sin(i * 1.257) * r * .6, .0044, { ...tief, n: 12 }); };
// Senkrechtes und waagerechtes Lineal in cm
export const hochlineal = (s, x, z, h = 1, y = 0) => { s.kasten('kbKoffer', .03, h, .008, x, y + h / 2, z); bild(s, 'spLineal', .028, h * .99, x, y + h / 2, z + .0045); };
export const querlineal = (s, x, y, z, b = .6) => { s.kasten('kbKoffer', b + .02, .03, .006, x, y, z); const g = new THREE.PlaneGeometry(b + .02, .026), u = g.attributes.uv, k = (b + .02) / .625; for (let i = 0; i < u.count; i++) u.setX(i, .5 + (u.getX(i) - .5) * k); s.dazu('spQuer', g, x, y, z + .0034); }; // Ausschnitt, damit die Teilung maßstäblich bleibt
// Funke als kurzer Lichtblitz mit Zickzack
export function blitz(A, farbe = '#cfe0ff') { const L = reihe(4).map(() => A.draht(farbe, .0011)), P = A.punkt(.05, farbe, 0, 0, 0); let t = 0, a = [0, 0, 0], b = a; const aus = () => { for (const l of L) l(a, b, false); P.visible = false; }; aus(); return { los(von, nach) { a = von; b = nach; t = .12; }, takt(dt) { if (t <= 0) return; t -= dt; if (t <= 0) return aus(); let q = a; L.forEach((l, i) => { const f = (i + 1) / 4, z = i < 3 ? .12 * Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) : 0, n = a.map((v, k) => v + (b[k] - v) * f + (Math.random() - .5) * z); l(q, n); q = n; }); P.visible = true; P.position.set(...a.map((v, k) => (v + b[k]) / 2)); } }; }
export { kugel, ring };
