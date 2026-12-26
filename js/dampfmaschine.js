// Dampfmaschine (Schrank A314-3 unten rechts, eigene Fotos): liegender Kessel auf gemauertem Feuerraum, Schornstein,
// Armaturentafel mit Manometer und Dampfventil, doppelt wirkender Zylinder mit Schwungrad und Fliehkraftregler.
// Kesselinhalt, Kolbenmaße, Brenndauer und Verluste sind angenommen; am Gerät steht dazu nichts.
import * as THREE from 'three';
import { neueMaterialien, leinwand, zufall } from './material.js';
import { MODELLE } from './modelle.js';
import { quer, tief, drehteil, kugel, ring, rund, bild, schrift, strich, reihe, seiten } from './nachbau.js';
import { Messplatz, knopf, tasten } from './messgeraete.js';
import { Handuhr, tabelle } from './bodenplatz.js';
import { front, werkbank, zahl, klemm, weich } from './versuchsaufbau.js';
import { GERAEUSCH as Ton } from './ton.js';

const { PI, sin, cos, abs, sqrt, max, min, exp, atan2, hypot } = Math, g0 = 9.81;
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_dampfmaschine.mjs benutzt)
export const DM = { voll: 600, luft: 101325, kesselmetall: 140, verlust: .4, L: 2.24e6, tablette: { m: 4, E: 120e3, zeit: 330 }, eta: .42, sicher: 1.5e5, V: 7.2e-6, k: 3.6e-7, J: 5e-4, haft: .009, zaeh: 1.5e-4, welle: .0025, H: .4 }; // ml, Pa, J/K, W/K, J/kg, g und J und s, Anteil der Wärme im Kessel, Ventil öffnet, Hubraum je Umdrehung, Durchlass am Dampfventil, Schwungrad, Reibung, Radius der Welle für die Schnur, Hubhöhe
export const psat = T => 133.322 * 10 ** (8.07131 - 1730.63 / (233.426 + T));               // Dampfdruck von Wasser in Pa (Antoine), T in °C
export const ueberdruck = T => max(0, psat(T) - DM.luft);
const dichte = (p, T) => p / (461.5 * (T + 273.15)) * 1.04;                                 // Sattdampf, kg/m³
// z: { ml, T, brennt, rest, f, w, phi, last, h, dampf }: Wasser, Temperatur, Zahl der Tabletten, Restwärme in J, Winkelgeschwindigkeit, Winkel, Masse an der Schnur in kg, Höhe
export function schritt(z, ventil, dt, hebt = false) {
  const n = Math.ceil(dt / .002), h = dt / n; z.puff = 0; z.blaest = false;
  for (let i = 0; i < n; i++) {
    const p = ueberdruck(z.T), P = z.brennt ? z.brennt * DM.tablette.E / DM.tablette.zeit : 0; let aus = 0, M = 0;
    if (z.brennt) { z.rest -= P * h; if (z.rest <= 0) { z.brennt = 0; z.rest = 0; } }
    if (ventil > 0 && p > 0) { const q = DM.V * abs(z.w) / (2 * PI), fall = (q / (DM.k * ventil)) ** 2, pz = max(0, p - fall); z.pz = pz; M = pz * DM.V / 4 * abs(sin(z.phi)); aus += q * dichte(pz + DM.luft, z.T); } else z.pz = 0;
    if (p > DM.sicher) { aus += (p - DM.sicher) * 6e-8; z.blaest = true; }
    const F = hebt ? z.last * g0 : 0, ML = F * DM.welle, J = DM.J + (hebt ? z.last * DM.welle ** 2 : 0), reib = DM.haft + DM.zaeh * abs(z.w);
    if (abs(z.w) < .05 && M - ML <= DM.haft) { z.w = M - ML < -DM.haft ? z.w - (ML - M - DM.haft) / J * h : 0; } else z.w += (M - ML - reib * Math.sign(z.w || 1)) / J * h;
    if (hebt) { z.h += z.w * DM.welle * h; if (z.h <= 0) { z.h = 0; z.w = max(0, z.w); } }
    const alt = Math.floor(z.phi / PI); z.phi += z.w * h; if (Math.floor(z.phi / PI) !== alt) z.puff++;
    const m = z.ml / 1000, C = m * 4190 + DM.kesselmetall; z.T += (P * DM.eta - DM.verlust * (z.T - 20) - aus * DM.L) / C * h; z.ml = max(0, z.ml - aus * 1000 * h); z.t += h; if (z.w > .5) z.dreh += z.w * h;
    if (z.ml < 40 && z.brennt) { z.brennt = 0; z.rest = 0; z.trocken = true; }
  } return z;
}
export const neuerKessel = () => ({ ml: 0, T: 20, brennt: 0, rest: 0, w: 0, phi: .7, last: .6, h: 0, t: 0, dreh: 0, pz: 0, puff: 0, blaest: false, trocken: false });

// ---------------------------------------------------------------- Modell; Nullpunkt: Mitte der Grundplatte
const KX = -.123, KZ = -.022, KY = .108, KR = .041, KL = .185, WX = .088, WY = .066, WZ = -.058, ZX = .135, ZZ = .062, HUB = .011, PLEUEL = .078, TAFEL = [.034, .062, .1], TW = -.62, OBEN = .022; // Kessel, Schwungrad und Welle, Zylinder, Kurbel, Pleuel, Armaturentafel, Oberkante der Grundplatte
const ziegel = (reihen, spalten, a, b) => leinwand(512, 512, (g, B, H) => { const r = zufall(9), h = H / reihen, w = B / spalten; g.fillStyle = b; g.fillRect(0, 0, B, H); for (let i = 0; i < reihen; i++) for (let j = -1; j <= spalten; j++) { const v = r() * 26 - 13; g.fillStyle = a; g.fillRect(j * w + (i % 2 ? w / 2 : 0) + w * .05, i * h + h * .09, w * .9, h * .82); g.fillStyle = v > 0 ? `rgba(255,214,170,${v / 60})` : `rgba(30,8,0,${-v / 40})`; g.fillRect(j * w + (i % 2 ? w / 2 : 0) + w * .05, i * h + h * .09, w * .9, h * .82); g.fillStyle = 'rgba(255,230,200,.25)'; g.fillRect(j * w + (i % 2 ? w / 2 : 0) + w * .05, i * h + h * .09, w * .9, h * .13); } });
const NAEHTE = { color: '#c9c3bb', roughness: .24, metalness: .86 };
neueMaterialien({
  dmplatte: { color: '#6d747b', roughness: .42, metalness: .2 }, dmlinie: { color: '#d9dbd8', roughness: .5 }, dmrot: { color: '#742a27', roughness: .42, metalness: .1 }, dmkessel: { ...NAEHTE }, dmblau: { color: '#34586c', roughness: .4, metalness: .15 }, dmkolben: { color: '#dadcdf', roughness: .16, metalness: 1 }, dmzinn: { color: '#b9b6ae', roughness: .36, metalness: .7 },
  dmkamin: { map: () => ziegel(46, 9, '#a45a34', '#3b1c10'), roughness: .42, metalness: .35 }, dmmauer: { map: () => ziegel(9, 8, '#8d4a33', '#c9bba6'), roughness: .75 },
  dmriffel: { map: () => leinwand(512, 512, (g, B, H) => { g.fillStyle = '#8c1f1f'; g.fillRect(0, 0, B, H); g.strokeStyle = 'rgba(255,170,150,.34)'; g.lineWidth = 3; for (let i = -16; i < 32; i++) { strich(g, i * 32, 0, i * 32 + H, H); strich(g, i * 32 + H, 0, i * 32, H); } }), roughness: .45, metalness: .1 },
  dmtafel: front(900, 760, '#15171b', [['Manometer', 330, 62, 44, '#e9e6da', 500], ['Dampf', 330, 470, 38, '#e9e6da', 500], ['Oeler', 690, 470, 40, '#e9e6da', 500]], (g, B, H) => { g.strokeStyle = '#d9d6cb'; g.lineWidth = 16; g.strokeRect(10, 10, B - 20, H - 20); }),
  dmuhr: front(512, 512, '#f5f3ea', [['bar', 256, 350, 54, '#23262a', 600]], g => { g.strokeStyle = '#1c1e22'; for (let i = 0; i <= 25; i++) { const w = wink(i / 10); g.lineWidth = i % 5 ? 5 : 12; strich(g, 256 + sin(w) * 222, 256 - cos(w) * 222, 256 + sin(w) * (i % 5 ? 196 : 176), 256 - cos(w) * (i % 5 ? 196 : 176)); if (!(i % 5)) schrift(g, zahl(i / 10, 1).replace(',0', ''), 256 + sin(w) * 138, 256 - cos(w) * 138, 58, '#1c1e22', 700); } g.strokeStyle = '#c02a22'; g.lineWidth = 20; g.beginPath(); g.arc(256, 256, 236, wink(1.5) - PI / 2, wink(2.5) - PI / 2); g.stroke(); }),
  dmesbit: { color: '#f3f1ec', roughness: .9 }, dmflamme: { color: '#000000', emissive: '#5a86ff', emissiveIntensity: 1.5, transparent: true, opacity: .42, depthWrite: false }, dmflammegelb: { color: '#000000', emissive: '#ffb14a', emissiveIntensity: 1.9, transparent: true, opacity: .5, depthWrite: false }, dmglas: { color: '#dfe9ea', roughness: .05, transparent: true, opacity: .28, depthWrite: false }, dmwasser: { color: '#8fbfd6', roughness: .05, transparent: true, opacity: .75 }, dmpfeife: { color: '#c9a04b', roughness: .28, metalness: .9 },
});
const stand = ml => ml > 0 ? klemm((ml - 40) / 590, .02, 1) : 0;                              // Wasserstand im Schauglas, 0 bis 1
function wink(bar) { return -2.2 + klemm(bar, 0, 2.6) / 2.5 * 4.4; }
function grundplatte(s) {
  s.kasten('dmplatte', .43, .003, .31, 0, OBEN - .0015, 0); for (const v of seiten) { s.kasten('dmplatte', .43, .018, .003, 0, OBEN - .009, v * .1535).kasten('dmplatte', .003, .018, .31, v * .2135, OBEN - .009, 0); for (const w of seiten) s.kasten('dmplatte', .07, .02, .012, v * .178, .01, w * .148).kasten('dmplatte', .012, .02, .05, v * .208, .01, w * .13); }
  for (const v of seiten) { s.kasten('dmlinie', .4, .0004, .0014, 0, OBEN + .0001, v * .14).kasten('dmlinie', .0014, .0004, .281, v * .2, OBEN + .0001, 0); }
  for (const v of seiten) for (const w of seiten) s.zyl('schwarz', .0026, .001, v * .207, OBEN + .0003, w * .147, { n: 12 });
}
function kesselhaus(s) {
  const y0 = OBEN, h = KY - KR * .55 - y0; for (const v of seiten) s.kasten('dmmauer', .003, h, KL - .02, KX + v * .037, y0 + h / 2, KZ); s.kasten('dmmauer', .074, h, .003, KX, y0 + h / 2, KZ - KL / 2 + .012); for (const v of seiten) s.kasten('dmmauer', .015, h, .003, KX + v * .03, y0 + h / 2, KZ + KL / 2 - .012); s.kasten('schwarz', .07, .001, KL - .03, KX, y0 + .001, KZ);
  // Kessel mit gewölbten Böden und zwei Spannringen
  drehteil(s, 'dmkessel', [[.0001, -KL / 2 - .004], [.018, -KL / 2 - .0035], [KR - .006, -KL / 2 - .001], [KR, -KL / 2 + .005], [KR, KL / 2 - .005], [KR - .006, KL / 2 + .001], [.018, KL / 2 + .0035], [.0001, KL / 2 + .004]], KX, KY, KZ, PI / 2, 0, 0, 72); for (const v of [-1, 1]) ring(s, 'dmkessel', KR + .0002, .0011, KX, KY, KZ + v * (KL / 2 - .006));
  // Laufstege, Geländer, Leitern
  for (const v of seiten) {
    const x = KX + v * .057, y = .083, l = .168, z0 = KZ; s.kasten('dmrot', .034, .0022, l, x, y, z0).kasten('dmrot', .0018, .009, l, x + v * .017, y - .004, z0); for (const i of reihe(22)) s.kasten('schwarz', .026, .0003, .0016, x, y + .0012, z0 - l / 2 + .008 + i * .0073); for (const e of seiten) s.kasten('dmrot', .008, y - OBEN, .003, x + v * .012, (y + OBEN) / 2, z0 + e * (l / 2 - .004));
    const gx = x + v * .0165, o = y + .031; for (const i of reihe(4)) { const z = z0 - l / 2 + .006 + i * (l - .012) / 3; s.zyl('dmzinn', .0011, .031, gx, y + .0155, z, { n: 10 }); kugel(s, 'dmzinn', .0024, gx, o - .002, z, 14); } s.rohr('dmzinn', [[gx, y, z0 - l / 2 + .006], [gx, o, z0 - l / 2 + .006], [gx, o, z0 + l / 2 - .006], [gx, o - .006, z0 + l / 2 + .002], [gx, y + .002, z0 + l / 2 + .003]], .0011, 8, false);
    for (const e of seiten) s.kasten('dmrot', .0018, .068, .005, x + e * .0085, (y + OBEN) / 2 + .001, z0 + l / 2 + .012, -.28, 0, 0); for (const i of reihe(8)) { const u = i / 7; s.kasten('dmrot', .017, .0014, .0045, x, OBEN + .006 + u * .052, z0 + l / 2 + .021 - u * .0155); }
  }
  // Rauchkammer mit Schornsteinfuß
  s.zyl('dmrot', .036, .006, KX, .026, KZ - KL / 2 - .03, { n: 48 }).zyl('dmrot', .019, .02, KX, .037, KZ - KL / 2 - .03, { n: 36, r2: .017 }); s.kasten('dmrot', .05, .045, .02, KX, .047, KZ - KL / 2 - .008);
  // Armaturen auf dem Kessel: Füllstutzen, Dampfdom mit Leitung, Sicherheitsventil mit Hebel
  s.zyl('dmzinn', .008, .008, KX, KY + KR + .002, KZ - .058, { n: 6 }); s.zyl('dmzinn', .0065, .007, KX + .006, KY + KR + .002, KZ - .012, { n: 6 }); s.rohr('dmzinn', [[KX + .006, KY + KR + .004, KZ - .012], [KX + .012, KY + KR + .012, KZ - .011], [KX + .034, KY + KR + .002, KZ - .004], [KX + .05, KY + .008, KZ + .004], [KX + .052, .06, KZ + .02], [KX + .056, OBEN + .012, KZ + .06], [-.01, OBEN + .008, .07], [.02, OBEN + .008, .083]], .0023, 10);
  s.zyl('dmzinn', .0085, .006, KX - .003, KY + KR + .002, KZ + .034, { n: 6 }).zyl('dmzinn', .0052, .012, KX - .003, KY + KR + .009, KZ + .034, { n: 24 }); kugel(s, 'dmzinn', .0085, KX - .003, KY + KR + .016, KZ + .034); s.kasten('dmzinn', .004, .012, .006, KX - .003, KY + KR + .023, KZ + .034);
  // Schauglas, Ablasshahn
  ring(s, 'dmzinn', .0145, .0016, KX, KY - .008, KZ + KL / 2 + .0045); s.zyl('schwarz', .0138, .001, KX, KY - .008, KZ + KL / 2 + .0036, { ...tief, n: 40 }); s.zyl('dmzinn', .0034, .008, KX + .003, KY + .026, KZ + KL / 2 + .005, { ...tief, n: 6 });
  s.zyl('dmzinn', .003, .02, KX + .026, KY - .032, KZ + KL / 2 + .006, { ...tief, n: 14 }).zyl('dmzinn', .004, .016, KX + .026, KY - .036, KZ + KL / 2 + .014, { n: 14 }).rohr('dmzinn', [[KX + .026, KY - .04, KZ + KL / 2 + .015], [KX + .034, KY - .046, KZ + KL / 2 + .02], [KX + .04, KY - .056, KZ + KL / 2 + .021], [KX + .041, OBEN + .012, KZ + KL / 2 + .021]], .0018, 8); handrad(s, KX + .026, KY - .05, KZ + KL / 2 + .024, .0085);
}
function handrad(s, x, y, z, r) { ring(s, 'dmrot', r, r * .17, x, y, z); for (const i of reihe(4)) s.kasten('dmrot', r * 2, r * .16, r * .14, x, y, z, 0, 0, i * PI / 4); s.zyl('dmrot', r * .3, r * .5, x, y, z, { ...tief, n: 18 }).zyl('dmzinn', r * .13, r * .7, x, y, z, { ...tief, n: 10 }); }
function kamin(s) { const x = KX, z = KZ - KL / 2 - .03; s.zyl('dmkamin', .0155, .33, x, .2, z, { n: 44, r2: .0125, offen: true }).zyl('dmzinn', .0135, .006, x, .367, z, { n: 40 }).zyl('schwarz', .0105, .0066, x, .3672, z, { n: 32 }).zyl('dmzinn', .0168, .006, x, .046, z, { n: 40 }); }
function maschinenbett(s) {
  const X = .108, b = .136, t = .235, z = 0, y = OBEN; for (const [B, T, h, d] of [[b, t, .009, .0045], [b - .012, t - .012, .004, .011]]) s.dazu('dmplatte', new THREE.ExtrudeGeometry(eck(B, T, .012), { depth: h, bevelEnabled: true, bevelSize: .002, bevelThickness: .002, bevelSegments: 3, curveSegments: 8 }).rotateX(-PI / 2), X, y + d - .0045, z); s.kasten('dmriffel', b - .03, .0012, t - .03, X, y + .0168, z);
  for (const v of seiten) for (const w of seiten) s.zyl('dmzinn', .0028, .003, X + v * (b / 2 - .009), y + .017, z + w * (t / 2 - .009), { n: 6 }); const B = y + .017;
  for (const [x, l] of [[WX - .031, .014], [WX + .023, .014]]) { s.kasten('schwarz', l, .012, .03, x, B + .006, WZ).kasten('schwarz', l, WY - B - .008, .014, x, (WY + B) / 2, WZ).zyl('schwarz', .0085, l, x, WY, WZ, { ...quer, n: 28 }).zyl('dmzinn', .002, .007, x, WY + .011, WZ, { n: 6 }); }
  s.kasten('schwarz', .024, .0014, .1, WX, B - .0002, WZ); // Schlitz für das Schwungrad
  const g = [X + b / 2 - .008, X - b / 2 + .012]; for (const [x, zz] of [[g[0], -.1], [g[0], -.05], [g[0], .005], [X + .02, -.108]]) { s.zyl('dmzinn', .0012, .026, x, B + .012, zz, { n: 10 }); kugel(s, 'dmzinn', .0026, x, B + .026, zz, 14); } s.rohr('dmzinn', [[g[0], B + .021, .005], [g[0], B + .021, -.1], [g[0] - .006, B + .021, -.108], [X + .02, B + .021, -.108]], .001, 8, false);
  // Zylinder mit Kühlrippen, Schieberkasten, Rohre
  const Y = WY; for (const v of [-1, 1]) s.zyl('dmzinn', .0175, .005, ZX, Y, ZZ + v * .032, { ...tief, n: 40 }); s.zyl('dmblau', .0145, .06, ZX, Y, ZZ, { ...tief, n: 40 }); for (const i of reihe(18)) { const w = i / 18 * 2 * PI; s.kasten('dmblau', .0026, .005, .058, ZX + sin(w) * .0155, Y + cos(w) * .0155, ZZ, 0, 0, -w); } for (const i of reihe(6)) { const w = i / 6 * 2 * PI; s.zyl('dmzinn', .0014, .003, ZX + sin(w) * .0145, Y + cos(w) * .0145, ZZ + .0355, { ...tief, n: 6 }); } s.zyl('dmzinn', .0045, .006, ZX, Y, ZZ + .037, { ...tief, n: 6 }).zyl('dmzinn', .0055, .012, ZX, Y, ZZ - .038, { ...tief, n: 24 });
  s.kasten('dmblau', .012, .022, .046, ZX - .021, Y + .001, ZZ).zyl('dmzinn', .0032, .01, ZX - .021, Y + .003, ZZ - .027, { ...tief, n: 16 }); s.kasten('dmplatte', .03, Y - B - .012, .05, ZX, (Y + B) / 2 - .006, ZZ); s.kasten('dmplatte', .038, .007, .066, ZX, B + .0035, ZZ);
  s.rohr('dmzinn', [[TAFEL[0] + .03, TAFEL[1] - .008, TAFEL[2] - .012], [TAFEL[0] + .05, Y + .004, ZZ + .012], [ZX - .036, Y + .006, ZZ + .008], [ZX - .024, Y + .004, ZZ + .006]], .002, 8); s.rohr('dmzinn', [[ZX + .012, Y - .008, ZZ + .004], [ZX + .028, Y - .012, ZZ + .004], [.186, .05, ZZ - .01], [.19, .034, ZZ + .02], [.205, .032, ZZ + .024]], .002, 8);
  // Fliehkraftregler: Säule und Lager der Riemenscheibe
  s.zyl('schwarz', .006, .004, RX, B + .002, RZ, { n: 20 }).zyl('dmzinn', .0022, .062, RX, B + .031, RZ, { n: 14 }).kasten('schwarz', .012, .008, .012, RX, B + .03, RZ);
}
const RX = .105, RZ = .012;
const eck = (b, t, r) => { const f = new THREE.Shape(), x = b / 2, y = t / 2; f.moveTo(-x + r, -y); f.lineTo(x - r, -y); f.absarc(x - r, -y + r, r, -PI / 2, 0); f.lineTo(x, y - r); f.absarc(x - r, y - r, r, 0, PI / 2); f.lineTo(-x + r, y); f.absarc(-x + r, y - r, r, PI / 2, PI); f.lineTo(-x, -y + r); f.absarc(-x + r, -y + r, r, PI, 1.5 * PI); return f; };
const anTafel = (s, tun) => { const A = s.basis.clone(); s.basis = A.clone().multiply(new THREE.Matrix4().makeRotationX(TW).setPosition(...TAFEL)); tun(s); s.basis = A; };
function tafel(s) {
  s.kasten('dmblau', .088, .012, .05, TAFEL[0], OBEN + .006, TAFEL[2] - .004).kasten('dmblau', .08, .03, .03, TAFEL[0], OBEN + .022, TAFEL[2] - .014); anTafel(s, s => { s.kasten('alu', .094, .079, .004, 0, 0, -.0022); bild(s, 'dmtafel', .09, .076, 0, 0, .0002); drehteil(s, 'chrom', [[.0176, 0], [.0176, .004], [.0196, .005], [.0205, .002], [.0205, 0]], -.012, .013, 0, PI / 2, 0, 0, 48); s.dazu('dmuhr', new THREE.CircleGeometry(.0178, 56), -.012, .013, .0012); s.zyl('dmzinn', .0052, .006, .024, -.021, .003, { ...tief, n: 24 }).zyl('dmzinn', .0038, .003, .024, -.021, .007, { ...tief, n: 24 }).zyl('dmzinn', .004, .012, -.012, -.02, .006, { ...tief, n: 20 }); for (const v of seiten) for (const w of seiten) s.zyl('dmzinn', .0015, .0012, v * .041, w * .034, .0006, { ...tief, n: 10 }); });
}
function schale(s) { s.kasten('rotlack', .05, .0014, .05, .012, OBEN + .0008, .024); for (const v of seiten) s.kasten('rotlack', .05, .008, .0014, .012, OBEN + .004, .024 + v * .0245).kasten('rotlack', .0014, .008, .05, .012 + v * .0245, OBEN + .004, .024); }
function schwungrad(s) { // Achse x
  drehteil(s, 'alu', [[.036, -.0095], [.046, -.0095], [.0466, -.0085], [.0466, .0085], [.046, .0095], [.036, .0095], [.0355, .008], [.0355, -.008], [.036, -.0095]], 0, 0, 0, 0, 0, -PI / 2, 80); for (const i of reihe(6)) { const w = i / 6 * 2 * PI; s.kasten('rot', .006, .03, .0065, 0, cos(w) * .022, sin(w) * .022, w, 0, 0); } s.zyl('rot', .01, .014, 0, 0, 0, { ...quer, n: 30 });
  s.kasten('dmlinie', .0192, .0012, .004, 0, .0468, 0);
}
function welle(s) { // dreht sich mit; x bezogen auf das Schwungrad
  s.zyl('dmkolben', .0022, .15, .014, 0, 0, { ...quer, n: 18 }); drehteil(s, 'schwarz', [[.0022, -.003], [.0088, -.003], [.0065, 0], [.0088, .003], [.0022, .003]], .012, 0, 0, 0, 0, -PI / 2, 30); drehteil(s, 'dmzinn', [[.0025, -.012], [.0065, -.012], [.0065, -.0105], [.0025, -.0105], [.0025, .0105], [.0065, .0105], [.0065, .012], [.0025, .012]], TROMMEL - WX, 0, 0, 0, 0, -PI / 2, 30);
  const k = ZX - WX - .006; s.zyl('dmzinn', .0115, .005, k, 0, 0, { ...quer, n: 34 }).kasten('dmzinn', .005, .016, .009, k, HUB / 2, 0).zyl('dmkolben', .0019, .01, k + .006, HUB, 0, { ...quer, n: 14 }); s.zyl('dmzinn', .0062, .004, ZX - .021 - WX, .003, 0, { ...quer, n: 26 }); // Kurbelscheibe und Exzenter für den Schieber
}
const TROMMEL = .176;
function pleuel(s, l, x = 0) { s.kasten('dmkolben', .0036, .0036, l, x, 0, l / 2); for (const z of [0, l]) s.zyl('dmkolben', .0042, .0042, x, 0, z, { ...quer, n: 22 }).zyl('dmpfeife', .0024, .0046, x, 0, z, { ...quer, n: 16 }); }
const kolbenstange = s => { s.zyl('dmkolben', .002, .05, 0, 0, .025, { ...tief, n: 16 }).kasten('dmzinn', .007, .008, .01, 0, 0, 0); };
const schieberstange = s => { s.zyl('dmkolben', .0014, .05, 0, 0, .025, { ...tief, n: 12 }).kasten('dmzinn', .005, .006, .006, 0, 0, 0); };
function hebel(s) { s.zyl('dmzinn', .0013, .062, -.029, 0, 0, { ...quer, n: 12 }).kasten('dmzinn', .012, .001, .005, -.063, 0, 0).zyl('schwarz', .0058, .013, -.042, -.002, 0, { n: 24 }); }
function schieber(s, anzahl) { // Brennerschieber, wird von vorn in den Feuerraum geschoben
  s.kasten('dmrot', .046, .0014, .13, 0, .0007, -.04).kasten('dmrot', .05, .026, .002, 0, .013, .026).kasten('dmrot', .026, .003, .02, 0, .012, .036); for (const v of seiten) s.kasten('dmrot', .0014, .006, .13, v * .023, .003, -.04);
  for (const i of reihe(anzahl)) s.kasten('dmesbit', .012, .007, .017, (i % 2 ? 1 : -1) * (anzahl === 1 ? 0 : .009), .0052, -.012 - Math.floor(i / 2) * .026);
}
const flamme = (s, m, r, h) => drehteil(s, m, rund([[.0001, 0], [r, h * .22], [r * .62, h * .6], [.0001, h]], 14), 0, 0, 0, 0, 0, 0, 14);
const trichter = s => { drehteil(s, 'rotlack', [[.0042, 0], [.005, .016], [.0225, .036], [.0235, .037], [.0215, .037], [.0042, .0165], [.0034, 0]], 0, 0, 0, 0, 0, 0, 40); s.kasten('rotlack', .012, .0014, .009, .029, .0365, 0); };
function regler(s) { s.zyl('dmzinn', .0032, .006, 0, .05, 0, { n: 20 }).zyl('dmzinn', .0095, .003, 0, .012, 0, { n: 30 }); }
const kugelarm = s => { s.zyl('dmzinn', .0009, .019, 0, -.0095, 0, { n: 8 }); kugel(s, 'dmzinn', .0044, 0, -.021, 0, 20); };
function galgen(s) { const z = ROLLE[1], x = TROMMEL + .056; s.kasten('eisen', .05, .014, .13, x + .008, .007, z - .012).zyl('metall', .0055, ROLLE[0] + .02, x, (ROLLE[0] + .02) / 2 + .006, z, { n: 20 }).kasten('muffengrau', .022, .024, .022, x, ROLLE[0], z).zyl('metall', .0032, .064, TROMMEL + .028, ROLLE[0], z, { ...quer, n: 14 }); for (const i of reihe(9)) s.kasten(i % 8 ? 'dmlinie' : 'rot', i % 8 ? .0116 : .016, i % 8 ? .0008 : .0035, i % 8 ? .0116 : .016, x, MASS0 + i * .05, z); }
const ROLLE = [.545, -.2], RR = .016, MASS0 = .075;                                         // Höhe und Tiefe der Umlenkrolle, ihr Radius, untere Marke
const umlenk = s => { drehteil(s, 'dmpfeife', [[.0035, -.004], [RR + .002, -.004], [RR, -.001], [RR, .001], [RR + .002, .004], [.0035, .004]], 0, 0, 0, 0, 0, -PI / 2, 44); for (const i of reihe(3)) s.zyl('schwarz', .0036, .0084, 0, cos(i * 2.094) * .009, sin(i * 2.094) * .009, { ...quer, n: 14 }); };
function ruhe(s) { // stehende Maschine als Ganzes
  const A = s.basis.clone(), an = (x, y, z, f, rx = 0) => { s.basis = A.clone().multiply(new THREE.Matrix4().makeRotationX(rx).setPosition(x, y, z)); f(s); s.basis = A; }, w = .7; an(WX, WY, WZ, s => { schwungrad(s); welle(s); }, w); const y = cos(w) * HUB, z = sin(w) * HUB, K = z + sqrt(PLEUEL ** 2 - y ** 2); an(ZX, WY + y, WZ + z, s => pleuel(s, PLEUEL), atan2(y, PLEUEL)); an(ZX, WY, WZ + K, kolbenstange); an(ZX - .021, WY, WZ, s => pleuel(s, .056)); an(ZX - .021, WY, WZ + .056, schieberstange); an(RX, OBEN + .017, RZ, regler); for (const v of seiten) an(RX + v * .006, OBEN + .062, RZ, kugelarm); an(KX - .003, KY + KR + .022, KZ + .034, hebel); an(KX, OBEN + .002, KZ + KL / 2 - .036, s => schieber(s, 0));
}
const alles = s => { grundplatte(s); kesselhaus(s); kamin(s); maschinenbett(s); tafel(s); schale(s); };
MODELLE.dampfanlage = { baue: s => { alles(s); ruhe(s); anTafel(s, s => handrad(s, -.012, -.02, .0125, .0125)); }, schatten: [.2, .2, .16, .16] };
MODELLE.dampfplatz = { baue: s => { alles(s); galgen(s); }, schatten: [.24, .24, .2, .2] };

export class Dampfmaschine extends Messplatz {
  titel = 'Dampfmaschine';
  wissen = '<li><b>Anheizen</b> · Beobachte Manometer und Zeit. Warum steigt der Druck erst spät und dann immer schneller?</li><li><b>Wärme</b> · Eine Tablette Trockenbrennstoff wiegt 4 g und gibt beim Verbrennen etwa 120 kJ ab.</li><li><b>Hubarbeit</b> · Die Schnur wickelt sich auf die Welle. Zwischen den roten Marken liegen 40 cm. Stoppe die Zeit und berechne die Leistung.</li><li><b>Wirkungsgrad</b> · Vergleiche die Leistung beim Heben mit der Wärme, die die Tabletten in jeder Sekunde abgeben. Wo bleibt der Rest?</li><li><b>Regler</b> · Schau dir die beiden Kugeln an, während das Schwungrad schneller wird.</li><li>Kessel und Kolben sind hier geschätzt, die Zahlen gelten also nur ungefähr. In echt bleibt immer jemand dabei, und nachgefüllt wird erst, wenn der Kessel keinen Druck mehr hat.</li>';
  constructor(app) {
    super(); const mein = t => /^Dampfmaschine von Wilesco/.test(t.n); this.richteEin(app, { name: 'Dampfmaschine mit Hubgerüst', kurz: 'Dampfmaschine', modell: 'dampfplatz', mass: [.5, .58, .44], stamm: ['A314', 2.86, 5.4], teile: mein, einzeln: mein, leiste: [0, 0, 0] }); this.t.u = ['dampfmaschine']; this.beginne();
    const k = () => this.kessel, kalt = () => ueberdruck(k().T) > 2000;
    this.felder = [
      tasten(knopf('50 ml Wasser einfüllen', () => { const z = k(); z.T = (z.T * (z.ml + 33) + 20 * 50) / (z.ml + 83); z.ml = min(DM.voll, z.ml + 50); z.trocken = false; this.trichter = 1.6; Ton.zischt(.5, .06); }, false, () => kalt() || k().ml >= DM.voll), knopf('Wasser ablassen', () => { k().ml = 0; Ton.zischt(.8, .1); }, false, () => kalt() || !k().ml || k().brennt > 0)),
      { art: 'bild', name: 'Schauglas am Kessel und Manometer', b: 340, h: 150, zeichne: (g, b, h) => this.armaturen(g, b, h) },
      { art: 'regler', name: 'Tabletten auf dem Schieber', min: 1, max: 6, stufe: 1, lies: () => this.tabletten, stelle: v => { this.tabletten = v; this.neuerSchieber = true; }, text: v => zahl(v), fest: () => k().brennt > 0 },
      tasten(knopf(() => k().brennt ? 'Schieber herausziehen' : 'Anzünden und einschieben', () => this.zuende(), true, () => !k().brennt && k().ml < 100)), this.wahl('Zeit', 'raffer', ['normal', '20-mal schneller']),
      { art: 'regler', name: 'Handrad am Dampfventil', min: 0, max: 100, stufe: 5, lies: () => this.ventil, stelle: v => { this.ventil = v; if (v) this.raffer = 0; }, text: v => v ? zahl(v) + ' % offen' : 'zu' },
      tasten(knopf('Schwungrad anwerfen', () => { const z = k(); if (abs(z.w) < 4) z.w = 7; this.raffer = 0; Ton.rutscht(); })),
      { art: 'regler', name: 'Last an der Schnur', min: 200, max: 2000, stufe: 200, lies: () => Math.round(k().last * 1000), stelle: v => { k().last = v / 1000; this.neueLast = true; }, text: v => zahl(v) + ' g', fest: () => this.hebt },
      tasten(knopf(() => this.hebt ? 'Last absetzen' : 'Schnur einhängen', () => { if (this.hebt) this.setzeAb(); else { this.hebt = true; k().h = 0; this.uhr.t = 0; this.uhr.an = false; } Ton.riegel(); }), knopf(() => this.uhr.text(), () => this.uhr.druecke())), { art: 'werte', liste: [['Stoppuhr', () => zahl(this.uhr.t, 2) + ' s']] },
      tasten(knopf('Messwert eintragen', () => { this.liste.push([zahl(k().last * 1000), '40', zahl(this.uhr.t, 2), zahl(this.ventil)]); if (this.liste.length > 7) this.liste.shift(); this.uhr.t = 0; Ton.riegel(); }, false, () => this.uhr.an || !this.uhr.t)),
      { art: 'bild', name: 'Messwerttabelle', b: 340, h: 176, zeichne: (g, b, h) => tabelle(g, b, h, [['Masse / g', 48], ['Höhe / cm', 134], ['Zeit / s', 212], ['Ventil / %', 294]], this.liste), wenn: () => this.liste.length > 0 },
    ];
  }
  verbinde() {} zieheKabel() { return false; }
  beginne() { Object.assign(this, { kessel: neuerKessel(), tabletten: 3, neuerSchieber: true, neueLast: true, ventil: 0, raffer: 0, hebt: false, uhr: new Handuhr(), liste: [], trichter: 0, pfeif: 0, wolken: [], schiebt: 0, zeiger: 0 }); this.kessel.last = .6; }
  leer(an) { if (an) this.uhr.druecke(); }
  zuende() { const z = this.kessel; if (z.brennt) { z.brennt = 0; z.rest = 0; Ton.rutscht(); return; } z.trocken = false; z.brennt = this.tabletten; z.rest = this.tabletten * DM.tablette.E; Ton.rutscht(); }
  setzeAb() { this.hebt = false; this.kessel.h = 0; this.uhr.an = false; }
  tipp() {
    const z = this.kessel, p = ueberdruck(z.T) / 1e5; if (z.trocken) return 'Fast kein Wasser mehr im Kessel! Der Brenner ist gelöscht. Lass den Druck ab und fülle nach.'; if (z.ml < 100) return 'Fülle zuerst Wasser ein. Im Schauglas siehst du, wie voll der Kessel ist.'; if (z.blaest) return 'Das Sicherheitsventil bläst ab. Öffne das Dampfventil oder nimm den Brenner weg.';
    if (!z.brennt && p < .1) return 'Lege Tabletten auf den Schieber und zünde sie an.'; if (z.T < 99.5) return 'Das Wasser wird erst einmal nur heiß. Mit der schnelleren Zeit musst du nicht so lange warten.'; if (p < .5) return 'Der Druck steigt. Warte, bis das Manometer etwa 1 bar zeigt.'; if (!this.ventil) return 'Genug Druck. Öffne jetzt das Dampfventil.'; if (abs(z.w) < .2) return this.hebt && z.last > .6 ? 'Die Last ist zu schwer oder der Kolben steht am Umkehrpunkt. Wirf das Schwungrad noch einmal an.' : 'Der Kolben steht nah am Umkehrpunkt. Gib dem Schwungrad einen Stoß.'; if (this.hebt) return z.h >= DM.H + .02 ? 'Oben angekommen. Setze die Last ab und miss noch einmal.' : 'Stoppe die Zeit zwischen den beiden roten Marken.'; return z.brennt ? 'Die Maschine läuft. Hänge jetzt eine Last an die Schnur.' : 'Der Brennstoff ist verbraucht. Wie lange reicht der Druck noch?';
  }
  blick() { return { mitte: this.welt(.01, this.hebt ? .24 : .15, -.02), w: this.t.ort.g, a: .28, b: .5, breite: .6, hoch: this.hebt ? .6 : .46, von: .3, bis: 1.7 }; }
  armaturen(g, b, h) {
    const z = this.kessel; g.fillStyle = '#1a2430'; g.fillRect(0, 0, b, h); // links das Schauglas in der Kesselwand, rechts das Manometer
    g.save(); g.beginPath(); g.arc(84, 76, 56, 0, 7); g.clip(); g.fillStyle = '#0c1014'; g.fillRect(0, 0, b, h); const y = 132 - stand(z.ml) * 104; if (z.ml > 0) { const v = g.createLinearGradient(0, y, 0, 140); v.addColorStop(0, '#a9d3e6'); v.addColorStop(1, '#4d8198'); g.fillStyle = v; g.beginPath(); g.moveTo(20, 150); for (let x = 20; x <= 150; x += 5) g.lineTo(x, y + (z.T > 97 ? 1.8 * sin(x * .3 + z.t * 9) * min(1, (z.T - 97) / 3) : 0)); g.lineTo(150, 150); g.fill(); if (z.T > 85) for (let i = 0; i < min(24, (z.T - 85) * 1.6); i++) { const u = (z.t * (.7 + i % 5 * .12) + i * .37) % 1, X = 40 + i * 37 % 90; g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.2; g.beginPath(); g.arc(X, 140 - u * (140 - y), 1.4 + u * 2.4, 0, 7); if (140 - u * (140 - y) > y) g.stroke(); } } g.restore(); g.strokeStyle = '#b9b6ae'; g.lineWidth = 7; g.beginPath(); g.arc(84, 76, 58, 0, 7); g.stroke();
    const X = 246, Y = 76, w = wink(this.zeiger); g.fillStyle = '#f5f3ea'; g.beginPath(); g.arc(X, Y, 60, 0, 7); g.fill(); g.strokeStyle = '#c9c9c4'; g.lineWidth = 6; g.stroke(); g.strokeStyle = '#c02a22'; g.lineWidth = 4; g.beginPath(); g.arc(X, Y, 53, wink(1.5) - PI / 2, wink(2.5) - PI / 2); g.stroke(); g.strokeStyle = '#1c1e22'; for (let i = 0; i <= 25; i++) { const a = wink(i / 10); g.lineWidth = i % 5 ? 1.2 : 2.4; const r = i % 5 ? 46 : 42; strich(g, X + sin(a) * 52, Y - cos(a) * 52, X + sin(a) * r, Y - cos(a) * r); if (!(i % 5)) schrift(g, zahl(i / 10, 1).replace(',0', ''), X + sin(a) * 32, Y - cos(a) * 32, 12, '#1c1e22', 700); }
    schrift(g, 'bar', X, Y + 24, 12, '#1c1e22', 600); g.strokeStyle = '#a01b16'; g.lineWidth = 2.6; strich(g, X - sin(w) * 10, Y + cos(w) * 10, X + sin(w) * 44, Y - cos(w) * 44); g.fillStyle = '#1c1e22'; g.beginPath(); g.arc(X, Y, 4, 0, 7); g.fill();
  }

  // ------------------------------------------------------------ Aufbau
  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), T = this.T = {}; T.rad = W.gruppe(s => { schwungrad(s); welle(s); }, WX, WY, WZ); T.pleuel = W.gruppe(s => pleuel(s, PLEUEL), ZX, WY, WZ); T.kolben = W.gruppe(kolbenstange, ZX, WY, WZ); T.stange2 = W.gruppe(s => pleuel(s, .056), ZX - .021, WY, WZ); T.schieber2 = W.gruppe(schieberstange, ZX - .021, WY, WZ);
    T.regler = W.gruppe(regler, RX, OBEN + .017, RZ); T.arme = seiten.map(v => { const n = new THREE.Group(); n.position.set(v * .003, .048, 0); T.regler.add(n); W.gruppe(kugelarm, 0, 0, 0, n); return [n, v]; });
    T.riemen = seiten.map(v => W.gruppe(s => { const a = [WX + .012, WY + v * .0066, WZ + .001], b = [RX + v * .0066, OBEN + .03, RZ - .002]; s.rohr('schwarz', [a, b], .0007, 6, false); }));
    T.tafel = new THREE.Group(); T.tafel.position.set(...TAFEL); T.tafel.rotation.x = TW; g.add(T.tafel); T.handrad = W.gruppe(s => handrad(s, 0, 0, 0, .0125), -.012, -.02, .0125, T.tafel); T.zeiger = W.gruppe(s => s.kasten('rot', .0009, .016, .0005, 0, .0055, 0).zyl('schwarz', .0013, .001, 0, 0, 0, { ...tief, n: 12 }), -.012, .013, .002, T.tafel); W.gruppe(s => s.zyl('dmglas', .0176, .0006, -.012, .013, .004, { ...tief, n: 36 }), 0, 0, 0, T.tafel);
    T.hebel = W.gruppe(hebel, KX - .003, KY + KR + .022, KZ + .034); T.brenner = W.gruppe(() => {}, KX, OBEN + .002, KZ + KL / 2 - .036); T.flammen = reihe(6).map(i => { const n = W.gruppe(s => { flamme(s, 'dmflamme', .0062, .03); flamme(s, 'dmflammegelb', .0036, .042); }, 0, 0, 0, T.brenner); n.visible = false; return n; }); T.glut = W.punkt(.2, '#ff9a4a', KX, OBEN + .03, KZ + .03);
    T.trichter = W.gruppe(trichter, KX, KY + KR + .005, KZ - .058); T.spiegel = W.gruppe(s => s.kasten('dmwasser', 1, 1, .0008, 0, .5, 0), KX, KY - .0215, KZ + KL / 2 + .0045); W.gruppe(s => s.zyl('dmglas', .0138, .0006, KX, KY - .008, KZ + KL / 2 + .0058, { ...tief, n: 36 }));
    T.rolle = W.gruppe(umlenk, TROMMEL, ROLLE[0], ROLLE[1]); T.last = W.gruppe(() => {}, TROMMEL, 0, ROLLE[1] - RR); T.schnur = [0, 1].map(() => W.gruppe(s => s.zyl('schnurweiss', .0008, 1, 0, .5, 0, { n: 6 }))); T.wickel = W.gruppe(s => s.zyl('schnurweiss', .0034, .008, 0, 0, 0, { ...quer, n: 20 }), TROMMEL, WY, WZ);
    T.wolken = reihe(14).map(() => { const n = W.punkt(.05, '#ffffff', 0, 0, 0); n.material.blending = THREE.NormalBlending; n.visible = false; return n; }); this.W = W; this.neuerSchieber = this.neueLast = true;
    this.griff(g, [.06, .1, .1], [WX, WY, WZ], () => 'Schwungrad anwerfen', () => this.felder[6].liste[0].tun()); this.griff(T.tafel, [.03, .03, .02], [-.012, -.02, .012], () => this.ventil ? 'Dampfventil schließen' : 'Dampfventil öffnen', () => { this.ventil = this.ventil ? 0 : 100; this.raffer = 0; Ton.riegel(); }); this.griff(g, [.06, .04, .06], [KX, OBEN + .02, KZ + KL / 2 + .01], () => this.kessel.brennt ? 'Schieber herausziehen' : 'Anzünden und einschieben', () => { const f = this.felder[3].liste[0]; if (!f.fest()) f.tun(); }); this.griff(g, [.03, .05, .03], [KX, KY + KR + .02, KZ - .058], () => '50 ml Wasser einfüllen', () => { const f = this.felder[0].liste[0]; if (!f.fest()) f.tun(); }); this.zeige(0);
  }
  tausche(gruppe, baue) { for (const n of [...gruppe.children]) if (n.isMesh) { n.geometry.dispose(); n.removeFromParent(); const L = this.t.koerper?.userData.netze, i = L ? L.indexOf(n) : -1; if (i >= 0) L.splice(i, 1); } const h = this.W.gruppe(baue, 0, 0, 0, gruppe); for (const n of [...h.children]) gruppe.add(n); h.removeFromParent(); }
  zeige(dt) {
    const T = this.T, z = this.kessel; if (!T) return; const w = z.phi, y = cos(w) * HUB, q = sin(w) * HUB, K = q + sqrt(PLEUEL ** 2 - y ** 2); T.rad.rotation.x = w; T.pleuel.position.set(ZX, WY + y, WZ + q); T.pleuel.rotation.x = atan2(y, K - q); T.kolben.position.z = WZ + K; const e = sin(w + PI / 2) * .003; T.stange2.position.z = WZ + e; T.schieber2.position.z = WZ + .056 + e;
    this.dreh = (this.dreh || 0) + z.w * dt * .7; T.regler.rotation.y = this.dreh; const auf = klemm(z.w ** 2 / 4200, 0, 1.05); for (const [n, v] of T.arme) n.rotation.z = v * (.14 + auf);
    T.handrad.rotation.z = -this.ventil / 100 * 5; T.zeiger.rotation.z = -wink(this.zeiger); T.hebel.rotation.z = z.blaest ? -.1 + .02 * sin(z.t * 60) : 0;
    if (this.neuerSchieber) { this.neuerSchieber = false; const n = this.tabletten; this.tausche(T.brenner, s => schieber(s, n)); }
    const an = z.brennt > 0, u = klemm(z.rest / (max(1, z.brennt) * DM.tablette.E), 0, 1); T.brenner.position.z = KZ + KL / 2 - .036 + .075 * (1 - weich(this.schiebt)); T.flammen.forEach((n, i) => { n.visible = an && i < z.brennt; if (!n.visible) return; n.position.set((i % 2 ? 1 : -1) * (z.brennt === 1 ? 0 : .009), .007, -.012 - Math.floor(i / 2) * .026); const f = (.75 + .25 * u) * (1 + .12 * sin(z.t * 13 + i * 2) + .08 * sin(z.t * 29 + i)); n.scale.set(1, f, 1); }); T.glut.visible = an; T.glut.material.opacity = .34 + .06 * sin(z.t * 17);
    T.trichter.visible = this.trichter > 0; const r = .0132, hh = stand(z.ml) * 1.86 * r; T.spiegel.visible = hh > .0004; T.spiegel.scale.set(1.35 * sqrt(max(1e-6, r * r - (min(hh, r) - r) ** 2)) + .004, hh, 1);
    if (this.neueLast) { this.neueLast = false; const m = z.last; this.tausche(T.last, s => { const H = .02 + .02 * m, R = sqrt(m / 8400 / PI / H); s.zyl('dmpfeife', R, H, 0, H / 2, 0, { n: 44 }).zyl('dmpfeife', .0024, MASS0 + .006 - H, 0, (H + MASS0 + .006) / 2, 0, { n: 14 }); ring(s, 'metall', .0045, .001, 0, MASS0 + .009, 0, 0, PI / 2); s.kasten('rot', .034, .0022, .003, .018, MASS0, 0); }); }
    const hoch = this.hebt ? z.h : 0; T.last.position.y = hoch; T.schnur.forEach(n => { n.visible = this.hebt; }); T.wickel.visible = this.hebt; T.wickel.rotation.x = w; T.rolle.rotation.x = this.hebt ? z.h / RR : 0;
    if (this.hebt) { const lege = (n, a, b) => { const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), l = d.length(); n.position.set(...a); n.scale.set(1, l, 1); n.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); }; lege(T.schnur[0], [TROMMEL, WY + .001, WZ + .0034], [TROMMEL, ROLLE[0] + .002, ROLLE[1] + RR]); lege(T.schnur[1], [TROMMEL, hoch + MASS0 + .013, ROLLE[1] - RR], [TROMMEL, ROLLE[0], ROLLE[1] - RR]); }
    let j = 0; for (const n of T.wolken) { const c = this.wolken[j++]; n.visible = !!c; if (c) { n.position.set(...c.p); const R = c.r * (1 + 3 * c.t / c.l); n.scale.set(R, R, 1); n.material.opacity = .34 * (1 - c.t / c.l); } }
  }
  dampf(p, v, r = .02, l = .8) { if (this.wolken.length < 14) this.wolken.push({ p: [...p], v, r, l, t: 0 }); }
  aktualisiere(dt) {
    const z = this.kessel; this.uhr.schritt(dt); if (this.raffer && ueberdruck(z.T) > 1e5) { this.raffer = 0; Ton.glocke(.08); } schritt(z, this.ventil / 100, dt * (this.raffer ? 20 : 1), this.hebt); this.schiebt = klemm(this.schiebt + (z.brennt ? dt : -dt) / .5, 0, 1); this.trichter = max(0, this.trichter - dt); this.zeiger += (ueberdruck(z.T) / 1e5 - this.zeiger) * min(1, dt * 6);
    if (this.hebt && z.h > DM.H + .06) { z.h = DM.H + .06; z.w = 0; this.setzeAb(); this.app.melde?.('Die Last war oben. Sie steht jetzt wieder unten.', 3500); }
    if (z.puff && !this.raffer) { this.dampf([.206, .034, ZZ + .024], [.12, .05, .02], .012, .5); if (z.w > 1) Ton.zischt(.05 + .3 / max(4, z.w), klemm(.02 + z.pz / 4e6, .015, .06)); }
    if (z.blaest) { this.dampf([KX - .003, KY + KR + .026, KZ + .034], [0, .4, 0], .018, .6); if ((this.pfeif -= dt) < 0) { this.pfeif = .5; Ton.zischt(.6, .1); } } if (z.brennt && Math.random() < dt * 5) this.dampf([KX, .372, KZ - KL / 2 - .03], [.01, .07, .02], .012, 1.4);
    for (const c of this.wolken) { c.t += dt; for (const i of [0, 1, 2]) c.p[i] += c.v[i] * dt; c.v = c.v.map((x, i) => x * (1 - min(1, 2 * dt)) + (i === 1 ? .1 * dt : 0)); } this.wolken = this.wolken.filter(c => c.t < c.l); this.zeige(dt); return !!z.brennt || abs(z.w) > .01 || this.wolken.length > 0 || z.T > 97 || this.trichter > 0 || abs(this.zeiger - ueberdruck(z.T) / 1e5) > .002;
  }
}
