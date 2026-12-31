// Unsichtbare Strahlung mit Geräten aus Schrank 4 in A316: Ultraviolett-Leuchtschirm 469 42, Zinksulfidschirm 468 72 und
// Strahlungswürfel 389 26 mit Rührwerk, alle LEYBOLD. Aufbauten nach den Gerätekarten, Rechnungen in schrankauftraege2.js
import * as THREE from 'three';
import { werte } from './laborplatz.js';
import { knopf, tasten } from './messgeraete.js';
import { bild, ring, seiten, reihe, quer, tief, kugel } from './nachbau.js';
import { zahl as n, klemm, leuchten, schein, leitung, front } from './versuchsaufbau.js';
import { neueMaterialien, leinwand } from './material.js';
import { MODELLE } from './modelle.js';
import { lampe as hgLampe, quelle as hgQuelle } from './hallwachs.js';
import { farbe as spektralfarbe } from './spektren.js';
import { verdunkle } from './licht.js';
import { GERAEUSCH as Ton } from './ton.js';
import { Sammlungsplatz, regler, wahl, um } from './sammlungsplatz.js';
import { ausruesten, tonnenfuss, muffe, querstange } from './schrankplatz.js';
import { STRAHLUNG, HGLINIEN, UVSTOFFE, optikdurchlass, spektrallage, kuerzeste, SEITEN, thermospannung, abkuehlung } from './schrankauftraege2.js';

const { PI, sin, cos, min, max, abs, round, exp, floor, sqrt } = Math, flach = PI / 2;
neueMaterialien({
  stWeiss: { color: '#f3f2ec', roughness: .75 }, stLeuchtstoff: { color: '#f1ecc9', roughness: .9 }, stZns: { color: '#eef0dc', roughness: .92 }, stSchwarz: { color: '#17181a', roughness: .82 }, stLackweiss: { color: '#f5f5f1', roughness: .55 }, stMatt: { color: '#b59a62', roughness: .72, metalness: .45 }, stPoliert: { color: '#d9b866', roughness: .08, metalness: .98 }, stMessing: { color: '#c3a155', roughness: .32, metalness: .85 },
  stQuarz: { color: '#dff0f6', transparent: true, opacity: .34, roughness: .03, depthWrite: false, side: THREE.DoubleSide }, stGlas: { color: '#c2dccf', transparent: true, opacity: .45, roughness: .04, depthWrite: false, side: THREE.DoubleSide }, stFolie: { color: '#f2f6f8', transparent: true, opacity: .28, roughness: .2, depthWrite: false }, stCreme: { color: '#f6f3ea', transparent: true, opacity: .8, roughness: .6 }, stUvfilter: { color: '#1c1230', roughness: .12 }, stIrfilter: { color: '#240909', roughness: .12 },
  stSchild: front(300, 60, '#f3f2ec', [['LEYBOLD', 150, 40, 30, '#23272b', 800]], null, { roughness: .7 }), stLineal: front(1900, 120, '#ead9a8', [], g => { g.fillStyle = '#2b2118'; g.font = 'bold 40px Arial'; g.textAlign = 'center'; for (let i = 0; i <= 36; i++) { const x = 50 + i * 50; g.fillRect(x - 1.5, 0, 3, i % 5 ? 30 : 50); if (i % 5 === 0) g.fillText(i, x, 96); } }), stTisch: { color: '#3a3d42', roughness: .5 }
});
// ---------------------------------------------------------------- Geräte im Schrank. Schirme stehen hochkant auf der langen Kante, Mitte im Ursprung
const SB = .14, SH = .1;
const uvplatte = s => { s.kasten('stWeiss', SB, SH, .003, 0, 0, -.0016); s.kasten('stLeuchtstoff', SB - .001, SH / 2 - .0005, .0004, 0, SH / 4, .0001); }, znsplatte = s => { s.kasten('stWeiss', SB, SH, .003, 0, 0, -.0016).kasten('stZns', SB - .006, SH - .006, .0004, 0, 0, .0001); };
const liegend = f => s => { const alt = s.basis.clone(); s.basis.multiply(new THREE.Matrix4().makeRotationX(-flach).setPosition(0, .0032, 0)); f(s); s.basis.copy(alt); };
MODELLE.stUvschirm = { baue: liegend(uvplatte), blick: .3, schatten: [.2] }; MODELLE.stZinkschirm = { baue: liegend(znsplatte), blick: .3, schatten: [.2] };
const W = .1, SEITENMAT = ['stSchwarz', 'stPoliert', 'stLackweiss', 'stMatt']; // Seite i zeigt bei Drehung 0 in Richtung i · 90° gegen den Uhrzeigersinn, von oben gesehen ab +x
function wuerfel(s) { // Boden bei y 0; Öffnungen oben in der Mitte und an einer Ecke
  s.kasten('stMessing', W - .001, W, W - .001, 0, W / 2, 0); SEITENMAT.forEach((m, i) => { const a = i * flach; s.kasten(m, .0014, W, W, cos(a) * (W / 2 - .0004), W / 2, -sin(a) * (W / 2 - .0004), 0, a); });
  s.kasten('stMessing', W + .001, .0014, W + .001, 0, W, 0).zyl('stMessing', .012, .012, 0, W + .006, 0, { n: 30 }).zyl('stMessing', .009, .014, .033, W + .007, -.033, { n: 26 }); bild(s, 'stSchild', .03, .006, -.022, W + .001, .036, -flach);
}
const ruehrer = s => { s.zyl('chrom', .0022, .15, 0, .055, 0, { n: 14 }).zyl('schwarz', .0115, .014, 0, .019, 0, { n: 30, r2: .0105 }).zyl('stSchwarz', .021, .004, 0, .043, 0, { n: 40 }).zyl('stSchwarz', .013, .005, 0, .0475, 0, { n: 36 }).zyl('stSchwarz', .021, .004, 0, .052, 0, { n: 40 }).kasten('rot', .006, .0008, .002, .013, .0544, 0); }; // Nullpunkt: Rand der mittleren Öffnung
MODELLE.stWuerfel = { baue: s => { wuerfel(s); const B = s.basis.clone(); s.basis.multiply(new THREE.Matrix4().makeTranslation(0, W + .004, 0)); ruehrer(s); s.basis.copy(B); s.zyl('schwarz', .0075, .016, .033, W + .02, -.033, { n: 22, r2: .0085 }); }, blick: .4, schatten: [.24] };
const saeule = s => { // Thermosäule nach Moll: Messinghülse mit Trichter, Öffnung nach −x, Achse im Ursprung
  s.zyl('stMessing', .015, .062, .036, 0, 0, { ...quer, n: 40 }).dazu('stPoliert', new THREE.CylinderGeometry(.021, .0095, .026, 44, 1, true).rotateZ(flach), -.008, 0, 0).zyl('stSchwarz', .0095, .001, .0052, 0, 0, { ...quer, n: 30 }).zyl('schwarz', .0155, .008, .069, 0, 0, { ...quer, n: 36 }); ring(s, 'stMessing', .021, .0012, -.021, 0, 0, 0, flach);
  for (const a of seiten) s.zyl('schwarz', .0045, .016, .05, .02, a * .007, { n: 18 }).zyl('chrom', .0028, .004, .05, .0295, a * .007, { n: 14 });
};
MODELLE.stThermosaeule = { baue: s => { const B = s.basis.clone(); s.zyl('chrom', .005, .12, .03, .075, 0, { n: 16 }).zyl('spGrauguss', .034, .03, .03, .015, 0, { n: 32, r2: .028 }); s.basis.multiply(new THREE.Matrix4().makeTranslation(0, .15, 0)); saeule(s); s.basis.copy(B); }, blick: .4, schatten: [.2] };

// ---------------------------------------------------------------- Gemeinsames: Verdunkelung, Bank, Halter
const licht = p => knopf(() => p.hell ? 'Raum erhellen' : 'Raum verdunkeln', () => p.hell ? p.erhelle() : p.verdunkle());
const H = .235, stiel = (s, x, z = 0, y = H - .05) => s.zyl('chrom', .005, y - .045, x, (y + .045) / 2, z, { n: 16 }).kasten('spGrauguss', .03, .032, .05, x, .055, z);
const fassung = (s, x, r, m, z = 0) => { ring(s, 'schwarz', r, .0032, x, H, z, 0, flach); s.zyl(m, r - .001, .004, x, H, z, { ...quer, n: 44 }); stiel(s, x, z, H - r); };
const strahl = (A, x0, x1, h0, h1, farbe, b = .012, z = 0) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([x0, H - h0, z, x1, H - h1, z, x1, H + h1, z, x0, H - h0, z, x1, H + h1, z, x0, H + h0, z, x0, H, z - b * h0 / max(h0, h1), x1, H, z - b * h1 / max(h0, h1), x1, H, z + b * h1 / max(h0, h1), x0, H, z - b * h0 / max(h0, h1), x1, H, z + b * h1 / max(h0, h1), x0, H, z + b * h0 / max(h0, h1)], 3)); return A.eben(g, schein({ color: farbe, opacity: .14, side: THREE.DoubleSide }), 0, 0, 0); };

// ---------------------------------------------------------------- Spektrum auf dem Ultraviolett-Leuchtschirm
const PX = .0, AB = .72, DL = .4, LX = -.52, LAMPEN = ['Quecksilberlampe', 'Glühlampe'], MATERIAL = [null, 'stQuarz', 'stGlas', 'stGlas', 'stFolie', 'stCreme'];
const lage = (l, glas) => 40 - spektrallage(l, glas);                          // mm rechts der Schirmmitte, von vorn gesehen
const uvschirm = {
  strom: true, blick: [-.13, .19, -.06, 1.3, .6, .12, .42], details: [[PX + DL * cos(AB), H, -DL * sin(AB), .24, .17, -flach + AB, 0], [LX + .2, H, 0, .42, .26, -.3, .35]], blicke: ['Aufbau', 'Schirm', 'Lampe und Spalt'],
  wissen: 'Die obere Hälfte des Schirms trägt den Leuchtstoff, die untere ist einfach weiß. Der Stoff im Strahlengang steht dicht hinter dem Spalt. Eine Quecksilberlampe mit Quarzkolben sendet auch kurzwelliges UV aus. Deshalb gehört sie in ein geschlossenes Gehäuse, und niemand schaut hinein.',
  start: { l: 0, g: 0, s: 0, an: true, alt: '' },
  felder: (p, z) => [tasten(licht(p), um(p, 'an', 'Lampe einschalten', 'Lampe ausschalten', null, true)), wahl(p, 'Lampe', 'l', LAMPEN), wahl(p, 'Linse und Prisma', 'g', ['aus Quarz', 'aus Glas']), wahl(p, 'Im Strahlengang', 's', UVSTOFFE.map(u => u.n)), werte(['Letzte Linie auf der Leuchtschicht', () => !z.an ? '–' : letzte(z)])],
  zeile: z => [LAMPEN[z.l], z.g ? 'Glas' : 'Quarz', UVSTOFFE[z.s].n, z.an ? letzte(z).replace(' nm', '') : ''],
  bau(A, p) {
    A.leiste([LX + .02, -.33, .05]);
    A.gruppe(s => { s.kasten('alu', .72, .02, .034, -.24, .03, 0); for (const x of [-.56, .08]) s.kasten('spGrauguss', .05, .022, .13, x, .011, 0); fassung(s, -.16, .026, 'stQuarz'); s.kasten('spGrauguss', .03, .032, .05, PX, .055, 0).zyl('chrom', .005, .14, PX, .13, 0, { n: 16 }).zyl('stTisch', .032, .005, PX, H - .02, 0, { n: 40 }); });
    const hg = A.gruppe(s => { const B = s.basis; hgLampe(s, 0, H - .012, 0, false); s.zyl('hwlampe', .014, .03, 0, H - .12, 0, { n: 26 }).zyl('chrom', .0062, .07, 0, H - .165, 0, { n: 20 }).kasten('spGrauguss', .03, .032, .05, 0, .055, 0); s.basis = B; }, LX, 0, 0), gl = A.gruppe(s => { s.kasten('schwarz', .085, .1, .075, 0, H, 0).zyl('schwarz', .02, .03, .055, H, 0, { ...quer, n: 30 }).zyl('chrom', .0062, .13, 0, H - .11, 0, { n: 18 }).kasten('spGrauguss', .03, .032, .05, 0, .055, 0); for (const i of reihe(5)) s.kasten('grau', .05, .002, .004, 0, H + .051, -.024 + i * .012); }, LX, 0, 0);
    A.gruppe(s => { hgQuelle(s, LX - .02, -.24); leitung(s, 'schwarz', [[LX - .016, .075, -.105]], [[LX - .02, .03, -.06], [LX - .06, .008, .02]], [[LX - .01, .1, .012]], .0032); });
    // Spalt: schwarze Scheibe mit schmaler Öffnung
    A.gruppe(s => { const x = LX + .13; for (const a of seiten) s.kasten('stSchwarz', .003, .09, .042, x, H, a * .0218); s.kasten('stSchwarz', .003, .026, .003, x, H + .033, 0).kasten('stSchwarz', .003, .026, .003, x, H - .033, 0).zyl('chrom', .0035, .02, x, H + .02, .05, { ...tief, n: 14 }); stiel(s, x, 0, H - .045); });
    const stoff = MATERIAL.map(m => m && A.gruppe(s => { const x = LX + .165; s.kasten(m, .003, .07, .07, x, H, 0); if (m === 'stCreme') s.kasten('stQuarz', .002, .07, .07, x - .003, H, 0); s.kasten('schwarz', .012, .012, .02, x, H - .038, 0); stiel(s, x, 0, H - .04); }));
    A.klick([.03, .09, .09], [LX + .165, H, 0], 'Anderen Stoff in den Strahlengang halten', () => { p.z.s = (p.z.s + 1) % UVSTOFFE.length; });
    const prisma = ['stQuarz', 'stGlas'].map(m => A.gruppe(s => s.dazu(m, new THREE.CylinderGeometry(.0175, .0175, .034, 3), PX, H, 0, 0, .35)));
    // Schirm am schweren Fuß, senkrecht zum abgelenkten Licht
    const mx = PX + DL * cos(AB), mz = -DL * sin(AB), w = Math.atan2(-cos(AB), sin(AB)), S = A.gruppe(s => { s.ort(0, H, 0); uvplatte(s); s.ort(0, 0, 0); s.zyl('chrom', .005, H - .03, 0, (H + .0) / 2 - .02, -.014, { n: 16 }).kasten('schwarz', .03, .02, .016, 0, H - .04, -.008); tonnenfuss(s, 0, -.014); }, mx, 0, mz); S.rotation.y = w;
    const K = 7, tex = leinwand(SB * 1000 * K, SH * 1000 * K, () => {}), g = tex.image.getContext('2d'), M = schein({ map: tex }), F = A.eben(new THREE.PlaneGeometry(SB, SH), M, 0, H, .0012, S);
    const sl = [strahl(A, LX + .04, LX + .13, .012, .014, '#dfe6ff'), strahl(A, LX + .13, -.16, .004, .018, '#dfe6ff'), strahl(A, -.16, PX, .018, .013, '#dfe6ff')];
    const faecher = [0, 1].map(glas => HGLINIEN.filter(q => q[2]).map(([l, , f]) => { const u = lage(l, glas) / 1000, P = [PX, H, 0], Q = [mx + cos(w) * u, H, mz - sin(w) * u], b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute([P[0], H - .012, P[2], Q[0], H - .034, Q[2], Q[0], H + .034, Q[2], P[0], H - .012, P[2], Q[0], H + .034, Q[2], P[0], H + .012, P[2]], 3)); return [A.eben(b, schein({ color: f, opacity: .1, side: THREE.DoubleSide }), 0, 0, 0), l]; }));
    let alt = '';
    A.zeige = z => {
      hg.visible = !z.l; gl.visible = !!z.l; stoff.forEach((q, i) => { if (q) q.visible = i === z.s; }); prisma.forEach((q, i) => { q.visible = i === z.g; }); const d = p.hell ? 1 : .22; M.opacity = z.an ? min(1, d * 1.15) : 0; F.visible = z.an; sl.forEach(q => { q.visible = z.an; q.material.opacity = .15 * d; });
      faecher.forEach((L, i) => L.forEach(([q, l]) => { q.visible = z.an && !z.l && i === z.g && p.nah !== 1; q.material.opacity = .13 * d * UVSTOFFE[z.s].t(l); })); const k = [z.l, z.g, z.s].join(); if (k === alt) return; alt = k; male(g, K, z); tex.needsUpdate = true;
    };
  }
};
function letzte(z) { // kürzeste Wellenlänge, die auf der Leuchtschicht noch zu sehen ist
  if (!z.l) { const l = kuerzeste(z.s, z.g); return l ? l + ' nm' : '–'; } for (let l = 320; l < 700; l += 5) if (gluehlicht(l) * UVSTOFFE[z.s].t(l) * optikdurchlass(l, z.g) > .055) return 'etwa ' + l + ' nm'; return '–';
}
function gluehlicht(l) { return 1 / (1 + exp(-(l - 470) / 34)); }
function male(g, K, z) {
  const B = SB * 1000 * K, T = SH * 1000 * K, X = mm => B / 2 + mm * K; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#000'; g.fillRect(0, 0, B, T); g.globalCompositeOperation = 'lighter';
  const streif = (x, br, y0, y1, f, a) => { const v = g.createLinearGradient(x - br * 2.6, 0, x + br * 2.6, 0); v.addColorStop(0, f + ',0)'); v.addColorStop(.36, f + ',' + a * .35 + ')'); v.addColorStop(.5, f + ',' + a + ')'); v.addColorStop(.64, f + ',' + a * .35 + ')'); v.addColorStop(1, f + ',0)'); g.fillStyle = v; g.fillRect(x - br * 2.6, y0, br * 5.2, y1 - y0); };
  const rgba = c => { const [r, gg, b] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); return `rgba(${r},${gg},${b}`; }, o = T * .14, m = T / 2, u = T * .86, durch = l => UVSTOFFE[z.s].t(l) * optikdurchlass(l, z.g);
  if (!z.l) for (const [l, st, f] of HGLINIEN) { const a = st * durch(l), x = X(lage(l, z.g)); if (f) { streif(x, 1.5 * K, m, u, rgba(f), min(1, a * 1.15)); streif(x, 1.5 * K, o, m, rgba(f), min(1, a * .95)); } if (l < 440) streif(x, 1.7 * K, o, m, 'rgba(150,255,190', min(1, a * (l > 400 ? .35 : 1.1))); }
  else for (let l = 700; l > 320; l -= 1.5) { const a = gluehlicht(l) * durch(l), x = X(lage(l, z.g)), f = l > 385 ? 'rgba(' + spektralfarbe(l).match(/\d+/g).slice(0, 3).join() : null, br = max(.35, abs(lage(l, z.g) - lage(l + 3, z.g))) * K; if (f) { g.fillStyle = f + ',' + min(1, a * .5) + ')'; g.fillRect(x - br / 2, o, br, u - o); } if (l < 430) { g.fillStyle = 'rgba(150,255,190,' + min(1, a * .9) + ')'; g.fillRect(x - br / 2, o, br, m - o); } }
}

// ---------------------------------------------------------------- Zinksulfidschirm: belichten, nachleuchten, löschen
const NX = 112, NZ = 80, TAU = 9, SX = 0, SZ = -.12, schluesselbild = (() => { let m = null; return () => m ||= (() => { const c = document.createElement('canvas'); c.width = NX; c.height = NZ; const g = c.getContext('2d'); g.translate(NX / 2, NZ / 2); g.lineWidth = 6; g.strokeStyle = g.fillStyle = '#fff'; g.beginPath(); g.arc(-26, 0, 11, 0, 7); g.stroke(); g.fillRect(-14, -3, 50, 6); g.fillRect(20, 2, 5, 11); g.fillRect(29, 2, 6, 14); return g.getImageData(0, 0, NX, NZ).data; })(); })();
const wendel = (() => { let w = null; return () => w ||= Float32Array.from({ length: NX * NZ }, (_, i) => { const x = i % NX - NX / 2 - 8, y = floor(i / NX) - NZ / 2 + 4; if (abs(x) > 30) return exp(-(((abs(x) - 30) ** 2 + y * y) / 6)); const s = 11 * sin(x * .62), k = 11 * .62 * cos(x * .62); return exp(-(((y - s) / sqrt(1 + k * k)) ** 2) / 3.2); }); })();
const zinksulfid = {
  strom: true, blick: [.02, .17, 0, 1.1, .54, -.05, .28], details: [[SX, H, SZ, .24, .17, 0, .02], [-.36, H, .02, .4, .26, -.2, .3], [.36, H, .02, .4, .26, .2, .3]], blicke: ['Aufbau', 'Schirm', 'Quecksilberlampe', 'Glühlampe'],
  wissen: 'Vor der Quecksilberlampe sitzt ein Filter, der nur ultraviolettes Licht durchlässt. Vor der Glühlampe sitzt ein Infrarotfilter. Eine Linse bildet ihre Wendel auf dem Schirm ab. Beides ist für das Auge fast unsichtbar. Die Leuchtstoffkörnchen halten einen Teil der Energie fest und geben sie erst nach und nach wieder ab.',
  start: { uv: false, ir: false, key: true, bel: 0, seit: 0, mess: 0, neu: 1 },
  felder: (p, z) => [tasten(licht(p), um(p, 'uv', 'Ultraviolett einschalten', 'Ultraviolett ausschalten', v => { if (v) { z.ir = false; if (z.seit) z.bel = 0; z.seit = 0; } }, true)), tasten(um(p, 'key', 'Schlüssel vor den Schirm hängen', 'Schlüssel wegnehmen'), um(p, 'ir', 'Infrarot einschalten', 'Infrarot ausschalten', v => { if (v) z.uv = false; })), tasten(knopf('Schirm ganz löschen', () => { z.neu = 1; z.bel = z.seit = 0; z.uv = z.ir = false; })), werte(['Belichtet', () => n(z.bel, 0) + ' s'], ['Seit dem Ausschalten', () => z.bel && !z.uv ? n(z.seit, 0) + ' s' : '–'], ['Helligkeit am Rand', () => z.uv ? 'leuchtet mit' : n(z.mess * 100, z.mess < .1 ? 1 : 0) + ' %'])],
  zeile: z => [n(z.bel, 0), n(z.seit, 0), n(z.mess * 100, 1)], gesperrt: z => z.uv || !z.bel,
  takt(z, dt) { if (z.uv) { z.bel += dt; z.seit = 0; } else if (z.bel) z.seit += dt; },
  bau(A, p) {
    A.leiste([-.5, -.33, .05], [.44, -.33, .05]); A.gruppe(s => { s.ort(SX, H, SZ); znsplatte(s); s.ort(0, 0, 0); s.zyl('chrom', .005, H - .03, SX, H / 2 - .02, SZ - .014, { n: 16 }).kasten('schwarz', .03, .02, .016, SX, H - .04, SZ - .008); tonnenfuss(s, SX, SZ - .014); });
    const arm = (x, z, f) => { const g = A.gruppe(f, x, 0, z); g.rotation.y = Math.atan2(-(SZ - z), SX - x); return g; }, fuss = (s, x) => { s.zyl('chrom', .005, H - .05, x, H / 2 - .01, 0, { n: 16 }); tonnenfuss(s, x, 0); }, filter = (s, x, m) => { s.kasten('schwarz', .006, .066, .066, x, H, 0).kasten(m, .0066, .052, .052, x, H, 0).zyl('chrom', .005, H - .06, x, H / 2 - .02, 0, { n: 16 }); tonnenfuss(s, x, 0); };
    const L1 = arm(-.42, .13, s => { hgLampe(s, 0, H - .012, 0, false); s.zyl('hwlampe', .014, .03, 0, H - .12, 0, { n: 26 }); fuss(s, 0); filter(s, .1, 'stUvfilter'); }), L2 = arm(.42, .13, s => { s.kasten('schwarz', .085, .1, .075, 0, H, 0).zyl('schwarz', .02, .03, .055, H, 0, { ...quer, n: 30 }); for (const i of reihe(5)) s.kasten('grau', .05, .002, .004, 0, H + .051, -.024 + i * .012); fuss(s, 0); filter(s, .115, 'stIrfilter'); ring(s, 'schwarz', .03, .0032, .2, H, 0, 0, flach); s.zyl('stQuarz', .029, .005, .2, H, 0, { ...quer, n: 44 }).zyl('chrom', .005, H - .05, .2, H / 2 - .02, 0, { n: 16 }); tonnenfuss(s, .2, 0); });
    A.gruppe(s => { hgQuelle(s, -.46, -.22); leitung(s, 'schwarz', [[-.456, .075, -.085]], [[-.47, .03, -.03], [-.5, .008, .06], [-.47, .02, .13]], [[-.43, .1, .135]], .0032); s.kasten('geraetelicht', .13, .08, .13, .47, .045, -.2).kasten('ledaus', .012, .017, .003, .43, .06, -.134).zyl('schwarz', .006, .012, .47, .04, -.13, { ...tief, n: 16 }).zyl('schwarz', .006, .012, .5, .04, -.13, { ...tief, n: 16 }); for (const x of [.47, .5]) leitung(s, 'schwarz', [[x, .04, -.122]], [[x + .03, .01, -.05], [x + .02, .008, .08]], [[.44 + (x - .47), H - .05, .15]], .0024); });
    const schl = A.gruppe(s => { ring(s, 'chrom', .0137, .0022, -.0325, 0, 0); s.zyl('chrom', .0027, .063, .013, 0, 0, { ...quer, n: 16 }).kasten('chrom', .006, .013, .002, .028, -.009, 0).kasten('chrom', .007, .017, .002, .04, -.011, 0).zyl('papier', .0005, .09, -.0325, .058, 0, { n: 6 }).zyl('papier', .0005, .09, .03, .046, 0, { n: 6 }); }, SX, H, SZ + .012);
    A.gruppe(s => { s.zyl('chrom', .003, .17, SX, H + .1, SZ + .012, { ...quer, n: 12 }).zyl('chrom', .004, H + .1, SX + .1, (H + .1) / 2, SZ + .012, { n: 14 }).kasten('chrom', .016, .006, .006, SX + .092, H + .1, SZ + .012); tonnenfuss(s, SX + .1, SZ + .012); });
    A.klick([.11, .05, .02], [0, 0, 0], 'Schlüssel wegnehmen', () => { p.z.key = false; }, () => p.z.key, schl); A.klick([.09, .13, .09], [0, H, 0], 'Quecksilberlampe einschalten oder ausschalten', () => { const z = p.z; z.uv = !z.uv; if (z.uv) { z.ir = false; if (z.seit) z.bel = 0; z.seit = 0; } }, null, L1); A.klick([.1, .12, .09], [0, H, 0], 'Glühlampe einschalten oder ausschalten', () => { const z = p.z; z.ir = !z.ir; if (z.ir) z.uv = false; }, null, L2);
    const c = document.createElement('canvas'); c.width = NX; c.height = NZ; const g = c.getContext('2d'), I = g.createImageData(NX, NZ), tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; const M = schein({ map: tex }), voll = new Float32Array(NX * NZ), hellx = new Float32Array(NX * NZ); A.eben(new THREE.PlaneGeometry(SB - .006, SH - .006), M, SX, H, SZ + .0012);
    A.zeige = (z, dt) => {
      schl.position.set(...(z.key ? [SX, H, SZ + .012] : [.14, .004, .16])); schl.rotation.x = z.key ? 0 : -flach; if (z.neu) { voll.fill(0); z.neu = 0; } const S = schluesselbild(), WD = wendel(), rand = NX * 8 + 8;
      const h = min(dt, .1); for (let i = 0; i < voll.length; i++) { let v = voll[i]; const uv = z.uv && !(z.key && S[i * 4 + 3] > 120) ? 1 : 0, ab = v * v / TAU, ir = z.ir ? WD[i] * v * 1.7 : 0; hellx[i] = v * v + uv * .75 + ir * 1.5; v += ((uv ? (1 - v) * .55 : 0) - ab * (uv ? .2 : 1) - ir) * h; voll[i] = klemm(v, 0, 1); }
      z.mess = z.bel && !z.uv ? voll[rand] ** 2 : 0; const D = I.data; for (let i = 0; i < voll.length; i++) { const q = min(1.6, hellx[i]) ** .62, j = i * 4; D[j] = min(255, q * 118); D[j + 1] = min(255, q * 235); D[j + 2] = min(255, q * 140); D[j + 3] = 255; } g.putImageData(I, 0, 0); tex.needsUpdate = true; M.opacity = p.hell ? 1 : .2;
    };
  }
};

// ---------------------------------------------------------------- Strahlungswürfel nach Leslie
const CX = -.17, CY = .12, TY = CY + W / 2, emission = w => { let e = 0, g = 0; SEITEN.forEach((s, i) => { const k = max(0, cos(w + i * flach)); e += s.e * k; g += k; }); return e / g * min(1, g); }; // schräg stehende Seiten strahlen weniger in die Öffnung
const nahe = w => { const i = round(-w / flach); return ((i % 4) + 4) % 4; };
const waerme = (e, T) => { const k = klemm(e * ((T + 273) ** 4 - 293 ** 4) / (363 ** 4 - 293 ** 4), 0, 1), c = new THREE.Color(); return c.setHSL(.72 - .6 * k, .95, .22 + .36 * k); };
const strahlung = {
  strom: true, blick: [-.02, .17, 0, 1.12, .56, -.12, .32], details: [[CX + .06, TY, 0, .4, .26, -.35, .3], [.36, .2, -.04, .4, .36, -.1, .05]], blicke: ['Aufbau', 'Würfel', 'Messgerät'],
  wissen: 'Der Würfel ist hohl und steht drehbar auf einem kleinen Tisch. Durch die mittlere Öffnung reicht das Rührwerk, in der zweiten steckt das Thermometer. Ohne Rühren ist die Wand kälter als das Wasser in der Mitte. Der Trichter der Thermosäule sammelt nur Strahlung von vorn. Im Wärmebild zeigt helles Gelb viel und dunkles Blau wenig Strahlung.',
  start: { s: 0, w: 0, ziel: 0, T: 20, wand: 20, r: false, d: 10, zeit: 0, U: 0, bild: false, dreh: 0 },
  felder: (p, z) => [
    tasten(knopf('Heißes Wasser einfüllen', () => { z.T = 90; z.wand = z.r ? 89 : 84; Ton.rad?.(); }, true), um(p, 'r', 'Rührwerk einschalten', 'Rührwerk ausschalten')), { ...wahl(p, 'Seite zur Thermosäule', 's', SEITEN.map(s => s.n)), lies: () => nahe(z.ziel), stelle: i => { z.s = +i; z.ziel = -i * flach + 2 * PI * round((z.w + i * flach) / (2 * PI)); } },
    regler(p, 'Abstand', 'd', 6, 25, 1, 'cm'), wahl(p, 'Zeit', 'zeit', ['wie in Wirklichkeit', '60-mal schneller']), tasten(um(p, 'bild', 'Wärmebild zeigen', 'Wärmebild ausblenden')), werte(['Thermometer', () => n(z.T, 1) + ' °C'], ['Thermosäule', () => n(z.U, 2) + ' mV'])
  ],
  takt(z, dt) { const t = dt * (z.zeit ? 60 : 1); z.T = abkuehlung(z.T, t, z.r); z.wand += (z.T - (z.r ? .3 : 6) * (z.T - 20) / 70 - z.wand) * (1 - exp(-t / 4)); z.w += (z.ziel - z.w) * min(1, dt * 7); z.dreh += z.r ? dt : 0; const soll = thermospannung(emission(z.w), z.wand, z.d / 100); z.U += (soll - z.U) * min(1, dt * 2.2); },
  zeile: z => [SEITEN[nahe(z.ziel)].n, n(z.wand, 1), n(z.U, 2)], gesperrt: z => abs(z.w - z.ziel) > .02,
  bau(A, p) {
    ausruesten(A); const D = A.geraet('vsDemoMV', .38, -.1, -.12), skala = D.skala([16, 19, 203, 166], ['0', '2', '4', '6', '8', '10'], 'mV', { teil: 5, px: 15, grund: '#eef0e6', tiefe: 1, bogen: .62, weit: 48 }); A.leiste([-.44, -.3, .05], [.38, -.3, .05]);
    A.gruppe(s => { tonnenfuss(s, CX, 0, CY - .03); s.zyl('stTisch', .012, .02, CX, CY - .014, 0, { n: 24 }).zyl('stTisch', .068, .006, CX, CY - .003, 0, { n: 60 }); });
    const O = A.gruppe(wuerfel, CX, CY, 0), R = A.gruppe(ruehrer, CX, CY + W + .004, 0); A.gruppe(s => { s.zyl('esKlar', .003, .17, .033, W + .075, -.033, { n: 14 }).zyl('rot', .0009, .12, .033, W + .06, -.033, { n: 8 }).zyl('schwarz', .0075, .012, .033, W + .018, -.033, { n: 22 }); }, 0, 0, 0, O);
    const farben = SEITEN.map((_, i) => { const m = leuchten({ color: '#ffffff', opacity: .92 }), q = A.eben(new THREE.PlaneGeometry(W, W), m, cos(i * flach) * (W / 2 + .0014), W / 2, -sin(i * flach) * (W / 2 + .0014), O); q.rotation.y = i * flach + flach; return q; });
    A.schiebe([.12, .12, .12], [0, W / 2, 0], 'Würfel drehen', () => p.z.ziel, (dx, dz, a) => { p.z.ziel = a + dx * 13; }, null, O, () => { p.z.ziel = round(p.z.ziel / flach) * flach; });
    // Motor am Stativ, Schnur zum Rührer
    const MX = -.44, MY = CY + W + .004 + .0475; A.gruppe(s => { tonnenfuss(s, MX, -.05, .36); s.zyl('spGrauguss', .024, .075, MX + .045, MY - .058, -.05, { n: 40 }).zyl('schwarz', .0245, .012, MX + .045, MY - .09, -.05, { n: 40 }); muffe(s, MX, MY - .05, -.05); querstange(s, MX, MX + .025, MY - .05, -.05); leitung(s, 'schwarz', [[MX + .045, MY - .096, -.05]], [[MX + .04, .1, -.06], [MX + .02, .01, -.12]], [[-.44, .05, -.29]], .003); }); const Q = A.gruppe(s => s.zyl('chrom', .002, .03, 0, -.012, 0, { n: 10 }).zyl('stSchwarz', .012, .003, 0, -.0025, 0, { n: 32 }).zyl('stSchwarz', .008, .003, 0, 0, 0, { n: 30 }).zyl('stSchwarz', .012, .003, 0, .0025, 0, { n: 32 }).kasten('rot', .004, .0008, .002, .008, .0044, 0), MX + .045, MY, -.05);
    A.gruppe(s => { const a = [MX + .045, -.05, .008], b = [CX, 0, .013], w = Math.atan2(b[1] - a[1], b[0] - a[0]); for (const v of seiten) s.rohr('schwarz', [[a[0] - sin(w) * a[2] * v, MY, a[1] + cos(w) * a[2] * v], [b[0] - sin(w) * b[2] * v, MY, b[1] + cos(w) * b[2] * v]], .0009, 6); ring(s, 'schwarz', b[2], .0009, b[0], MY, b[1], flach); ring(s, 'schwarz', a[2], .0009, a[0], MY, a[1], flach); });
    const TS = A.gruppe(s => { const B = s.basis; tonnenfuss(s, .036, 0, TY - .03); s.kasten('schwarz', .02, .012, .02, .036, TY - .02, 0); s.ort(0, TY, 0); saeule(s); s.basis = B; }), k = [A.schnur('rot'), A.schnur('blau')]; A.zieh([.1, .07, .07], [.036, TY, 0], 'Thermosäule verschieben', { entlang: [1, 0, 0], beginn: () => p.z.d, zieh: (d, v) => { p.z.d = round(klemm(v + d * 100, 6, 25)); } }, TS);
    A.gruppe(s => { s.kasten('holz', .4, .012, .03, CX + W / 2 + .19, .006, .075); bild(s, 'stLineal', .38, .024, CX + W / 2 + .19, .0125, .075, -flach); });
    const dampf = reihe(9).map(() => A.gruppe(s => kugel(s, 'dvNebel', .009, 0, 0, 0, 10))), uhr = { t: 0 };
    A.zeige = (z, dt) => {
      uhr.t += dt; O.rotation.y = z.w; R.rotation.y = -z.dreh * 9; Q.rotation.y = -z.dreh * 14; const x = CX + W / 2 + z.d / 100 + .021; TS.position.x = x; k[0]([x + .05, TY + .03, .007], [x + .09, TY - .02, .05], [x + .1, .02, .08], [.34, .02, .08], D.ort(113, 319)); k[1]([x + .05, TY + .03, -.007], [x + .1, TY - .01, .03], [x + .12, .014, .06], [.37, .01, .1], D.ort(130, 319)); skala(z.U / 10);
      farben.forEach((q, i) => { q.visible = z.bild; if (z.bild) q.material.color.copy(waerme(SEITEN[i].e, z.wand)); }); const st = klemm((z.T - 45) / 45, 0, 1); dampf.forEach((q, i) => { const f = (uhr.t * .35 + i / 9) % 1; q.visible = st > 0; q.position.set(CX + .02 * sin(i * 2.3 + uhr.t), CY + W + .02 + f * .13, .012 * sin(i * 4.1)); q.scale.setScalar(max(.01, st * (.3 + f * .9))); });
    };
  }
};
export const STRAHLUNGSVERSUCHE = { uvschirm, zinksulfid, strahlungswuerfel: strahlung };
export class Strahlungsplatz extends Sammlungsplatz {
  constructor(app) { super(app, 'strahlungsplatz', 'Unsichtbare Strahlung', STRAHLUNG, [5.25, 20.15], .4, 'A316'); }
  get versuche() { return STRAHLUNGSVERSUCHE; }
  verdunkle() { if (this.hell) return; this.hell = verdunkle('A316', 0); Ton.lampe(); Ton.rollo(2); this.app.unruhe(3000); }
  erhelle() { if (!this.hell) return; this.hell(0); this.hell = null; Ton.lampe(); Ton.rollo(2); this.app.unruhe(3000); }
}
