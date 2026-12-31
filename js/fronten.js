// Baukasten für Geräte mit beschrifteter Frontplatte. Alle Maße in Millimetern, Nullpunkt oben links auf der Front.
// geraet(name, Maße, zeichnen(g, Helfer), Bedienteile). Bedienteile: ['knopf',x,y,r,Material,Winkel] ['kegel',…] ['buchse',x,y,Farbe]
// ['hv',x,y,Ring] ['kipp',x,y] ['wippe',x,y,b,h,Farbe] ['lampe',x,y,Farbe,r] ['klemme',x,y,Farbe] ['schraube',x,y] ['kasten',x,y,b,h,t,Material]
import { MODELLE } from './modelle.js';
import { neueMaterialien } from './material.js';
import { bild, flaeche, schrift, tief, quer, seiten, ring } from './nachbau.js';

const { PI, sin, cos } = Math, PX = 3.2;
neueMaterialien({
  vsNachtblau: { color: '#20233a', roughness: .5 }, vsPhywe: { color: '#35598a', roughness: .5 }, vsGraublau: { color: '#3d4f66', roughness: .55 }, vsHammer: { color: '#8d8d88', roughness: .5, metalness: .25 },
  vsGraubraun: { color: '#6d6962', roughness: .6 }, vsCreme: { color: '#e4e2d8', roughness: .55 }, vsRot: { color: '#d5382f', roughness: .5 }, vsAnthrazit: { color: '#26282b', roughness: .55 }, vsAluplatte: { color: '#c9cac6', roughness: .4, metalness: .35 },
  vsRauch: { color: '#9aa4ab', transparent: true, opacity: .5, roughness: .2 }, vsLicht: { color: '#ff9d2e', emissive: '#7a3400', roughness: .4 }, vsGruenlicht: { color: '#36d264', emissive: '#0b5a22', roughness: .4 },
});
export const helfer = g => {
  const text = (t, x, y, px = 4, f = '#23262b', d = 600, a = 'center') => schrift(g, t, x, y, px, f, d, a);
  const linie = (p, f = '#23262b', d = .5) => { g.strokeStyle = f; g.lineWidth = d; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
  const feld = (x, y, b, h, f, r = 0, rand = null, d = .6) => { g.beginPath(); g.roundRect(x, y, b, h, r); if (f) { g.fillStyle = f; g.fill(); } if (rand) { g.strokeStyle = rand; g.lineWidth = d; g.stroke(); } };
  const kreis = (x, y, r, f, rand = null, d = .5) => { g.beginPath(); g.arc(x, y, r, 0, 2 * PI); if (f) { g.fillStyle = f; g.fill(); } if (rand) { g.strokeStyle = rand; g.lineWidth = d; g.stroke(); } };
  return { text, linie, feld, kreis,
    // Skalenkranz um einen Drehknopf: Werte von w0 bis w1 (Grad, 0 = oben, im Uhrzeigersinn)
    kranz(x, y, r, werte, w0 = -135, w1 = 135, px = 3, teil = 1, f = '#23262b') { const n = werte.length - 1; for (let i = 0; i <= n * teil; i++) { const w = (w0 + (w1 - w0) * i / (n * teil)) * PI / 180, l = i % teil ? 1.4 : 2.6; linie([[x + sin(w) * r, y - cos(w) * r], [x + sin(w) * (r + l), y - cos(w) * (r + l)]], f, .4); if (!(i % teil) && werte[i / teil] !== '') text(werte[i / teil], x + sin(w) * (r + 3.6 + px * .6), y - cos(w) * (r + 3.6 + px * .6), px, f); } },
    // Bogen, der breiter wird: „lauter drehen“
    keil(x, y, r, w0 = -60, w1 = 60, d = 2.4, f = '#23262b') { g.fillStyle = f; g.beginPath(); for (let i = 0; i <= 30; i++) { const w = (w0 + (w1 - w0) * i / 30) * PI / 180; g.lineTo(x + sin(w) * r, y - cos(w) * r); } for (let i = 30; i >= 0; i--) { const w = (w0 + (w1 - w0) * i / 30) * PI / 180, q = r + d * i / 30; g.lineTo(x + sin(w) * q, y - cos(w) * q); } g.fill(); },
    blitz(x, y, h = 10, f = '#23262b') { const k = h / 10; g.fillStyle = f; g.beginPath(); for (const [a, b] of [[1.4, -5], [-2, .6], [.1, .3], [-1.3, 4], [-2, 3.4], [-1.5, 5.4], [.2, 4.2], [-.6, 4.1], [2, -.8], [-.1, -.5]]) g.lineTo(x + a * k, y + b * k); g.fill(); },
    dreieck(x, y, h = 9, f = '#23262b') { linie([[x, y - h / 2], [x + h * .58, y + h / 2], [x - h * .58, y + h / 2], [x, y - h / 2]], f, .7); text('!', x, y + h * .12, h * .62, f, 700); },
    // Zeigerinstrument: Feld b × h, Drehpunkt unten; lage 0…1 gibt den Ausschlag
    instrument(x, y, b, h, zahlen, einheit = '', { lage = 0, teil = 5, px = h * .13, grund = '#f4f3ea', tiefe = .92, bogen = .72, weit = 44 } = {}) {
      feld(x, y, b, h, grund, 1.5); const X = x + b / 2, Y = y + h * tiefe, r = h * bogen, n = (zahlen.length - 1) * teil; g.save(); g.beginPath(); g.rect(x, y, b, h); g.clip();
      for (let i = 0; i <= n; i++) { const w = (-weit + 2 * weit * i / n) * PI / 180, l = i % teil ? r * .06 : r * .12; linie([[X + sin(w) * r, Y - cos(w) * r], [X + sin(w) * (r + l), Y - cos(w) * (r + l)]], '#33363a', i % teil ? .3 : .55); if (!(i % teil)) text(zahlen[i / teil], X + sin(w) * (r + l + px * .72), Y - cos(w) * (r + l + px * .72), px, '#33363a'); }
      g.strokeStyle = '#33363a'; g.lineWidth = .4; g.beginPath(); g.arc(X, Y, r, -PI / 2 - weit * PI / 180, -PI / 2 + weit * PI / 180); g.stroke(); if (einheit) text(einheit, X, Y - r * .45, px * 1.15, '#33363a'); const w = (-weit + 2 * weit * lage) * PI / 180; linie([[X + sin(w) * r * .12, Y - cos(w) * r * .12], [X + sin(w) * r * 1.03, Y - cos(w) * r * 1.03]], '#1d1f22', .8); g.restore(); } };
};
export const FARBMAT = { rot: 'rot', blau: 'blau', schwarz: 'schwarz', gelb: 'gelb', gruen: 'gruen', braun: 'braun', weiss: 'weiss' };
export function bedienteile(s, liste, X, Y, z) {
  for (const [art, x, y, a, b, c, d] of liste) {
    const u = X(x), v = Y(y), q = { ...tief, n: 26 };
    if (art === 'knopf') { const r = (a || 9) / 1000, w = (c || 0) * PI / 180; s.zyl(b || 'schwarz', r, .013, u, v, z + .0065, { ...tief, n: 34 }).zyl(b || 'schwarz', r * 1.18, .0035, u, v, z + .0018, { ...tief, n: 34 }).kasten(d || 'papier', r * .14, r * .8, .0008, u + sin(w) * r * .52, v + cos(w) * r * .52, z + .0133, 0, 0, -w); }
    else if (art === 'kegel') { const r = (a || 9) / 1000, w = (c || 0) * PI / 180; s.zyl(b || 'schwarz', r, .008, u, v, z + .004, { ...tief, n: 30 }).kasten(b || 'schwarz', r * .62, r * 2.1, .011, u, v, z + .013, 0, 0, -w).kasten(d || 'papier', r * .12, r * .8, .0008, u + sin(w) * r * .6, v + cos(w) * r * .6, z + .0188, 0, 0, -w); }
    else if (art === 'buchse') s.zyl(FARBMAT[a] || a || 'schwarz', .0046, .0045, u, v, z + .0022, q).zyl('chrom', .0027, .0048, u, v, z + .0024, { ...tief, n: 14 }).zyl('schwarz', .0019, .0051, u, v, z + .0026, { ...tief, n: 12 });
    else if (art === 'hv') { const r = (b || 9) / 1000; s.zyl(a || 'vsRauch', r, .012, u, v, z + .006, { ...tief, n: 30, offen: true }); ring(s, a || 'vsRauch', r, .0014, u, v, z + .012); s.zyl('schwarz', r * .72, .003, u, v, z + .0016, q).zyl('chrom', r * .3, .009, u, v, z + .0045, { ...tief, n: 14 }); }
    else if (art === 'kipp') s.zyl('chrom', .0052, .003, u, v, z + .0015, q).zyl('chrom', .0022, .012, u, v + (a ? -.002 : .002), z + .007, { rx: PI / 2 + (a ? .5 : -.5), n: 12, r2: .003 });
    else if (art === 'wippe') s.kasten('schwarz', (a + 2.5) / 1000, (b + 2.5) / 1000, .002, u, v, z + .001).kasten(c || 'schwarz', a / 1000, b / 1000, .004, u, v, z + .0028, -.12);
    else if (art === 'lampe') s.zyl('chrom', (b || 2.6) / 1000 * 1.35, .0018, u, v, z + .001, q).zyl(a || 'ledrot', (b || 2.6) / 1000, .004, u, v, z + .002, { ...tief, n: 18, r2: (b || 2.6) / 1400 });
    else if (art === 'klemme') s.zyl(FARBMAT[a] || a, .0058, .004, u, v, z + .002, q).zyl(FARBMAT[a] || a, .0048, .017, u, v, z + .01, { ...tief, n: 10 }).zyl(FARBMAT[a] || a, .0054, .004, u, v, z + .0175, q).zyl('schwarz', .002, .0006, u, v, z + .0197, { ...tief, n: 12 });
    else if (art === 'schraube') s.zyl('chrom', .0032, .0014, u, v, z + .0007, { ...tief, n: 16 }).kasten('schwarz', .0045, .0006, .0004, u, v, z + .0015, 0, 0, .6);
    else if (art === 'kasten') s.kasten(d || 'schwarz', a / 1000, b / 1000, c / 1000, u, v, z + c / 2000);
  }
}
// Gehäuse mit Frontplatte. fuss: Höhe der Füße, rahmen: [Material, Breite] um die Platte, griff: 'buegel' (Chrom), 'schwarz', 'leder'
export const FRONT = {}; // Maße der gebauten Geräte in mm, für Kabel und bewegliche Zeiger (schrankplatz.js)
export function geraet(name, { b, h, t, gehaeuse = 'vsCreme', platte = '#dedcd2', fuss = 6, rahmen = null, griff = null, rand = 3, glanz = .5, schlitze = 0 }, mal, liste = [], mehr = null) {
  FRONT[name] = { b, h, t, fuss }; const F = name + 'Front', pb = b - 2 * rand, ph = h - 2 * rand; neueMaterialien({ [F]: flaeche(Math.round(pb * PX), Math.round(ph * PX), platte, g => { g.scale(PX, PX); g.translate(-rand, -rand); mal(g, helfer(g)); }, { roughness: glanz }) });
  MODELLE[name] = { baue: s => {
    const B = b / 1000, H = h / 1000, T = t / 1000, f = fuss / 1000, z = T / 2, y = f + H / 2, X = x => (x - b / 2) / 1000, Y = v => f + (h - v) / 1000;
    s.kasten(gehaeuse, B, H, T, 0, y, 0); if (rahmen) { const [m, w] = rahmen, q = w / 1000; for (const a of seiten) s.kasten(m, B + .002, q, .006, 0, y + a * (H / 2 - q / 2 + .001), z + .001).kasten(m, q, H + .002, .006, a * (B / 2 - q / 2 + .001), y, z + .001); }
    s.kasten('schwarz', pb / 1000, ph / 1000, .0012, 0, y, z); bild(s, F, pb / 1000, ph / 1000, 0, y, z + .0009);
    if (fuss) for (const a of seiten) for (const c of seiten) s.zyl(rahmen?.[0] || 'schwarz', .007, f, a * (B / 2 - .016), f / 2, c * (T / 2 - .018), { n: 16 });
    if (griff === 'buegel') { for (const a of seiten) s.zyl('chrom', .0028, .032, a * .032, f + H + .014, T * .1, { n: 12 }); s.zyl('chrom', .0028, .066, 0, f + H + .03, T * .1, { ...quer, n: 12 }).kasten('chrom', .086, .003, .05, 0, f + H + .001, T * .1); }
    if (griff === 'schwarz') { s.rohr('schwarz', [[0, f + H, T * .3], [0, f + H + .022, T * .25], [0, f + H + .026, 0], [0, f + H + .022, -T * .25], [0, f + H, -T * .3]], .0062, 10); }
    if (griff === 'leder') s.kasten('braun', .024, .004, T * .62, 0, f + H + .006, 0).kasten('chrom', .028, .006, .012, 0, f + H + .003, T * .3).kasten('chrom', .028, .006, .012, 0, f + H + .003, -T * .3);
    for (let i = 0; i < schlitze; i++) s.kasten('schwarz', B * .62, .0006, .003, 0, f + H + .0003, -T * .32 + i * .011);
    bedienteile(s, liste, X, Y, z + .001); mehr?.(s, { X, Y, z, B, H, T, f });
  }, blick: Math.max(b, h) / 1000 * 1.5, schatten: [.45] };
}
