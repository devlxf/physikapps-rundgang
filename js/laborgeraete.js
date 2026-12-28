// Laborgeräte, die in mehreren Versuchen vorkommen und einzeln in den Schränken liegen:
//   ps2403    Labornetzgerät VOLTCRAFT PS-2403D (A314, 8 Stück), nach den Bildern dazu
//   sps1540   Labornetzgerät VOLTCRAFT SPS 1540PFC (A315, 5 Stück)
//   cassy     Sensor-CASSY 2 LEYBOLD 524 013 (A315, 4 Stück), nach IMG_20261125_163512
//   hv25      Hochspannungsnetzgerät 25 kV LEYBOLD (A313)
//   laptop, flachbatterie, sensorbox
// Wie überall: Meter, vorn ist +z, Unterkante y = 0. Beim Netzgerät PS-2403D und beim
// Hochspannungsgerät gibt z die Lage der Frontplatte an, das Gehäuse liegt dahinter.
// Firmenzeichen stehen nicht auf den Modellen, nur die Typenbezeichnung.
import * as THREE from 'three';
import { leinwand, neueMaterialien, texturMat } from './material.js';
import { MODELLE } from './modelle.js';
import { flaeche, schrift, strich, seiten, reihe, tief, quer, bild } from './nachbau.js';
import { sieben } from './roehre.js';
import { front, leuchten, buchse } from './versuchsaufbau.js';

const PI = Math.PI, { sin, cos } = Math;
// Etwas an anderer Stelle und gedreht aufstellen; w: Drehung um die Hochachse
export function stelle(s, x, z, w, baue, y = 0) { const A = s.basis; s.basis = A.clone().multiply(new THREE.Matrix4().makeRotationY(w).setPosition(x, y, z)); baue(s); s.basis = A; return s; }
export const rundeck = (b, h, r) => { const f = new THREE.Shape(), x = b / 2, y = h / 2; f.moveTo(-x + r, -y); f.lineTo(x - r, -y); f.absarc(x - r, -y + r, r, -PI / 2, 0); f.lineTo(x, y - r); f.absarc(x - r, y - r, r, 0, PI / 2); f.lineTo(-x + r, y); f.absarc(-x + r, y - r, r, PI / 2, PI); f.lineTo(-x, -y + r); f.absarc(-x + r, -y + r, r, PI, 1.5 * PI); return f; };
const rahmen = (b, h, bi, hi, t, fase) => { const f = rundeck(b - 2 * fase, h - 2 * fase, .001), l = new THREE.Path(); l.moveTo(-bi / 2, -hi / 2); l.lineTo(-bi / 2, hi / 2); l.lineTo(bi / 2, hi / 2); l.lineTo(bi / 2, -hi / 2); l.closePath(); f.holes.push(l); return new THREE.ExtrudeGeometry(f, { depth: t, bevelEnabled: true, bevelSize: fase, bevelThickness: fase, bevelSegments: 2, curveSegments: 4 }); };
// Buchse in einer waagrechten Platte
export const buchseOben = (s, m, x, y, z, r = .0056) => s.zyl(m, r, .0034, x, y + .0017, z, { n: 24 }).zyl('schwarz', r * .46, .0036, x, y + .0018, z, { n: 16 }).zyl('metall', r * .3, .0037, x, y + .0018, z, { n: 12 });

// ---------------------------------------------------------------- Labornetzgerät PS-2403D: zwei Ausgänge, je 0–40 V / 0,01–3 A
// Lage der Teile auf der Frontplatte in Bruchteilen von Breite und Höhe, von links oben
export const PS = { b: .33, h: .114, t: .25, fuss: .013, lcd: [.117, .362, .606, .847], lcdy: .325, knopf: [.085, .19, .297, .678, .784, .89], knopfy: .865, led: [.135, .215, .297, .727, .808, .886], ledy: .67, buchsen: { A: { minus: [.369, .735], plus: [.446, .735], erde: [.41, .9] }, B: { minus: [.523, .735], plus: [.6, .735], erde: [.56, .9] } } };
const psx = f => (f - .5) * PS.b, psy = f => PS.fuss + (1 - f) * PS.h;
// Punkt einer Buchse im Aufbau, für Stecker und Leitungen
export const psBuchse = (aus, pol, x = 0, z = 0) => { const [u, v] = PS.buchsen[aus][pol]; return [x + psx(u), psy(v), z]; };
function drehgriff(s, x, y, z, r, w) { // grauer Knopf mit Rillen, Strich zeigt in Richtung w (0 = oben)
  s.zyl('knopfgrau', r * 1.08, .003, x, y, z + .0015, { ...tief, n: 30 }).zyl('knopfgrau', r, .013, x, y, z + .009, { rx: PI / 2, r2: r * .93, n: 30 }).zyl('knopfhell', r * .74, .0012, x, y, z + .0158, { ...tief, n: 28 }); for (const i of reihe(14)) { const a = i / 14 * 2 * PI; s.kasten('knopfgrau', .0016, .0022, .0125, x + sin(a) * r, y + cos(a) * r, z + .009, 0, 0, -a); } s.kasten('schwarz', .0011, r * .8, .0004, x + sin(w) * r * .55, y + cos(w) * r * .55, z + .0165, 0, 0, -w);
}
export function ps2403(s, x = 0, z = 0, { ohne = [] } = {}) {
  const { b: B, h: H, t: T, fuss: f } = PS, y = f + H / 2;
  s.kasten('psgrau', B - .004, H, T - .004, x, y, z - T / 2 - .002).dazu('psfront', new THREE.PlaneGeometry(B - .004, H), x, y, z + .0004);
  s.kasten('psgrau', B + .004, .0025, T + .012, x, f + H + .001, z - T / 2 + .006); for (const v of seiten) s.kasten('psgrau', .0025, H + .002, T + .012, x + v * (B / 2 + .0008), y, z - T / 2 + .006); // Haube steht vorn etwas über
  for (const v of seiten) for (const i of reihe(9)) for (const j of reihe(2)) s.kasten('schwarz', .003, .0004, .042, x + v * .085 + (i - 4) * .0085, f + H + .0024, z - .085 - j * .06); for (const v of seiten) for (const w of [.012, .2]) s.zyl('messing', .0032, .002, x + v * .07, f + H + .003, z - w, { n: 12 });
  for (const u of seiten) for (const w of [.028, T - .03]) s.zyl('knopfgrau', .0125, f, x + u * (B / 2 - .036), f / 2, z - w, { r2: .011, n: 22 });
  for (const u of PS.lcd) s.dazu('psrahmen', rahmen(.0625, .0375, .0418, .0192, .0035, .0022), x + psx(u), psy(PS.lcdy), z + .002).kasten('lcdaus', .042, .0196, .001, x + psx(u), psy(PS.lcdy), z + .001);
  PS.knopf.forEach((u, i) => { if (!ohne.includes(i)) drehgriff(s, x + psx(u), psy(PS.knopfy), z, .0098, [-2.1, -1.1, -.5, -2.3, .4, -1.9][i]); });
  PS.led.forEach((u, i) => s.zyl('schwarz', .0034, .0016, x + psx(u), psy(PS.ledy), z + .0008, { ...tief, n: 18 }).zyl(['ledgrauglas', 'ledgelbglas', 'ledrotglas'][i % 3], .0024, .003, x + psx(u), psy(PS.ledy), z + .0014, { ...tief, n: 16 }));
  for (const aus of ['A', 'B']) for (const [pol, m] of [['minus', 'blau'], ['plus', 'rot'], ['erde', 'erdgelb2']]) { const [X, Y] = psBuchse(aus, pol, x); buchse(s, m, X, Y, z); } s.zyl('gruen', .0048, .005, x + psx(.484), psy(.9), z + .0025, { ...tief, n: 18 }).zyl('schwarz', .0019, .0054, x + psx(.484), psy(.9), z + .0027, { ...tief, n: 12 });
  // Rückseite: zwei Kühlkörper mit Lüfterkanal, Netzschalter, Sicherung, Kaltgerätebuchse
  const R = z - T - .004; for (const v of [-.62, .28]) { const X = x + v * B / 2; for (const i of reihe(10)) s.kasten('kuehlschwarz', .0016, H * .95, .03, X + (i - 4.5) * .0125, y - .002, R - .015); s.kasten('kuehlschwarz', .127, H * .95, .004, X, y - .002, R - .002).kasten('kuehlschwarz', .036, H * .95, .033, X, y - .002, R - .0165); }
  const N = x + B / 2 - .018; s.kasten('schwarz', .015, .022, .005, N, psy(.2), R - .001).zyl('schwarz', .0065, .008, N, psy(.46), R - .003, { ...tief, n: 18 }).kasten('schwarz', .026, .03, .008, N, psy(.78), R - .003);
}
// Leuchtende und bewegliche Teile: vier Anzeigen, Lämpchen, Knopf COARSE am Ausgang A
export function psAnzeige(W, raum, x = 0, z = 0, mitKnopf = true) {
  const tex = leinwand(1024, 116, () => {}), m = texturMat(tex, raum, { roughness: .25, transparent: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); let alt = '';
  PS.lcd.forEach((u, i) => { const g = new THREE.PlaneGeometry(.0412, .0188), t = g.attributes.uv; for (let k = 0; k < t.count; k++) t.setX(k, (i + t.getX(k)) / 4); W.eben(g, m, x + psx(u), psy(PS.lcdy), z + .0052); });
  const led = (i, farbe) => { const l = W.eben(new THREE.CircleGeometry(.0024, 18), leuchten({ color: farbe }), x + psx(PS.led[i]), psy(PS.ledy), z + .0031); l.visible = false; return l; }, lampen = [led(0, '#2cf07a'), led(2, '#ff4030'), led(3, '#2cf07a')], knopf = mitKnopf ? W.gruppe(s => drehgriff(s, 0, 0, 0, .0098, 0), x + psx(PS.knopf[0]), psy(PS.knopfy), z) : null;
  return { knopf, zeige(an, U, I, cc = false, B = [0, 0]) { // Ausgang A: Spannung und Stromstärke; Ausgang B steht meist auf null
    const t = an ? [U.toFixed(1).padStart(4, ' '), I.toFixed(2).padStart(4, ' '), B[0].toFixed(1).padStart(4, ' '), B[1].toFixed(2)] : ['', '', '', ''], key = t.join() + cc; if (knopf) knopf.rotation.z = 2.35 - U / 40 * 4.7; if (key === alt) return false; alt = key; const g = tex.image.getContext('2d'); g.fillStyle = an ? '#aeb7a0' : '#8f9786'; g.fillRect(0, 0, 1024, 116); g.fillStyle = 'rgba(40,48,40,.18)'; for (const i of reihe(4)) g.fillRect(i * 256, 0, 256, 7); t.forEach((q, i) => q && sieben(g, q.replace(/^( *)\./, '$10.'), i * 256 + 52, 96, 60, '#1c211c', null)); tex.needsUpdate = true; lampen[0].visible = an && !cc; lampen[1].visible = an && cc; lampen[2].visible = an; return true;
  } };
}

// ---------------------------------------------------------------- Labornetzgerät SPS 1540PFC: Schaltnetzgerät, 3–15 V / 40 A
const SPS = { b: .29, h: .125, t: .28 };
export function sps1540(s) {
  const { b: B, h: H, t: T } = SPS, f = .008, y = f + H / 2, F = T / 2; s.kasten('spsweiss', B, H, T - .02, 0, y, -.01).dazu('spsweiss', new THREE.ExtrudeGeometry(rundeck(B - .004, H - .004, .008), { depth: .014, bevelEnabled: true, bevelSize: .002, bevelThickness: .003, bevelSegments: 2, curveSegments: 8 }), 0, y, F - .0225).dazu('spsfront', new THREE.PlaneGeometry(B - .016, H - .012), 0, y, F - .0051);
  const o = (u, v) => [(u - .5) * (B - .016), f + .006 + (1 - v) * (H - .012)], X = (u, v, m, r, h) => s.zyl(m, r, h, ...o(u, v), F - .005 + h / 2, { ...tief, n: 34 });
  X(.88, .27, 'spsweiss', .0145, .015); X(.88, .27, 'hellgrau', .0152, .002); for (const [u, m] of [[.4, 'schwarz'], [.53, 'rot']]) { X(u, .84, m, .0098, .012); for (const i of reihe(18)) { const a = i / 9 * PI, [x, q] = o(u, .84); s.kasten(m, .0016, .0016, .012, x + sin(a) * .0098, q + cos(a) * .0098, F + .001, 0, 0, -a); } X(u, .84, 'metall', .0028, .0126); X(u, .84, 'schwarz', .0018, .0129); }
  { const [x, q] = o(.085, .8); s.kasten('schwarz', .018, .028, .003, x, q, F - .0038).kasten('schwarz', .013, .021, .003, x, q, F - .002, .14).kasten('ledrotglas', .004, .0015, .0004, x, q + .005, F - .0002); }
  for (const v of seiten) { for (const i of reihe(16)) s.kasten('hellgrau', .0006, .046, .0024, v * (B / 2 + .0002), y - .008, F - .06 - i * .006); for (const w of [.03, .15, .25]) for (const q of [.02, H - .012]) s.zyl('metall', .0026, .0014, v * (B / 2 + .0005), f + q, F - w, { ...quer, n: 10 }); for (const w of [.04, .22]) s.zyl('metall', .0026, .0014, v * .11, f + H + .0005, F - w, { n: 10 }).zyl('schwarz', .008, f, v * (B / 2 - .03), f / 2, F - w, { n: 18 }); }
  const R = -T / 2; s.kasten('schwarz', .05, .05, .004, -.07, y, R + .001).zyl('anthrazit', .021, .005, -.07, y, R, { ...tief, n: 30 }).kasten('schwarz', .028, .024, .006, .09, y - .02, R);
}

// ---------------------------------------------------------------- Sensor-CASSY 2: 115 × 295 × 45 mm, beide Eingänge oben
export const CASSY = { b: .115, l: .295, h: .043, input: { A: [.024, -.088], B: [.024, .002] }, usb: .083 }; // input: Mitte der Steckplätze für Sensorboxen
export function cassy(s) {
  const { b: B, l: L, h: H } = CASSY, y = H / 2 + .003, f = rundeck(L, H, .006); s.dazu('cassyweiss', new THREE.ExtrudeGeometry(f, { depth: B - .014, bevelEnabled: true, bevelSize: .0004, bevelThickness: .002, bevelSegments: 2, curveSegments: 8 }).translate(0, 0, -(B - .014) / 2), 0, y, 0, 0, PI / 2);
  s.dazu('cassyplatte', new THREE.PlaneGeometry(.0985, .278), 0, y + H / 2 + .0008, 0, -PI / 2); for (const v of seiten) { s.kasten('lichtleiste', .006, .017, L - .02, v * (B / 2 - .0036), y + .0105, 0).kasten('cassyweiss', .005, .02, L - .02, v * (B / 2 - .0044), y - .0095, 0); for (const w of [-.082, .085]) s.kasten('schwarz', .003, .007, .05, v * (B / 2 - .0012), y - .006, w); s.dazu('alu', new THREE.ExtrudeGeometry(rundeck(B - .016, .026, .003), { depth: .002, bevelEnabled: true, bevelSize: .0008, bevelThickness: .001, bevelSegments: 2, curveSegments: 6 }), 0, y - .003, v > 0 ? L / 2 - .001 : -L / 2 + .001, 0, v > 0 ? 0 : PI); }
  const o = y + H / 2 + .0006; for (const [m, x, z] of [['rot', -.035, -.099], ['rot', -.035, -.083], ['blau', -.035, -.067], ['rot', -.035, .007], ['blau', -.035, .023]]) buchseOben(s, m, x, o, z);
  for (const x of [-.028, -.008, .012]) buchseOben(s, 'grau', x, o, .066, .0058); s.zyl('schwarz', .0068, .005, -.03, o + .0025, .086, { n: 24 }).zyl('metall', .0024, .0055, -.03, o + .0026, .086, { n: 14 }).zyl('metall', .0046, .003, -.008, o + .0015, .086, { n: 20 }).zyl('papier', .0024, .011, -.008, o + .0065, .085, { rx: -.25, r2: .003, n: 14 }).zyl('ledrotglas', .0016, .002, .003, o + .001, .086, { n: 12 }); buchseOben(s, 'rot', .014, o, .086);
  for (const z of [CASSY.input.A[1], CASSY.input.B[1]]) s.kasten('schwarz', .036, .0012, .012, CASSY.input.A[0], o + .0005, z).kasten('metall', .03, .0014, .007, CASSY.input.A[0], o + .0006, z);
  s.kasten('schwarz', .003, .009, .012, -B / 2 + .0008, y - .004, CASSY.usb); for (const a of seiten) for (const b of seiten) s.zyl('schwarz', .005, .003, a * .04, .0015, b * .12, { n: 14 });
}
export function sensorbox(s) { // steckt in einem Eingang; Kabel kommt oben heraus
  s.dazu('cassyweiss', new THREE.ExtrudeGeometry(rundeck(.05, .062, .004), { depth: .018, bevelEnabled: true, bevelSize: .001, bevelThickness: .002, bevelSegments: 2, curveSegments: 6 }), 0, .033, -.009).kasten('hellgrau', .03, .001, .012, 0, .0645, 0); bild(s, 'sensorschild', .034, .012, 0, .014, .0113); s.zyl('schwarz', .0048, .012, 0, .069, 0, { r2: .0034, n: 16 });
}

// ---------------------------------------------------------------- Hochspannungsnetzgerät 25 kV: Buchsen in weißen Kragen, Anzeige in kV
export const HV25 = { b: .185, h: .21, t: .24, plus: [.053, .064], minus: [-.053, .064], erde: [0, .067], knopf: [.063, .172], anzeige: [0, .176] };
export function hv25(s, x = 0, z = 0) {
  const { b: B, h: H, t: T } = HV25, y = H / 2 + .006; s.kasten('hvbeige', B - .006, H - .012, T - .02, x, y, z - T / 2 - .008).dazu('hvbeige', new THREE.ExtrudeGeometry(rundeck(B - .004, H - .004, .008), { depth: .014, bevelEnabled: true, bevelSize: .002, bevelThickness: .003, bevelSegments: 2, curveSegments: 8 }), x, y, z - .0172).dazu('hv25front', new THREE.PlaneGeometry(B - .018, H - .016), x, y, z + .0002);
  for (const p of [HV25.plus, HV25.minus]) s.zyl('isolierweiss2', .0135, .022, x + p[0], p[1], z + .011, { ...tief, n: 30 }).zyl(p[0] > 0 ? 'rot' : 'blau', .0072, .0224, x + p[0], p[1], z + .0113, { ...tief, n: 24 }).zyl('schwarz', .003, .0228, x + p[0], p[1], z + .0115, { ...tief, n: 14 }); buchse(s, 'erdgelb2', x + HV25.erde[0], HV25.erde[1], z);
  s.kasten('schwarz', .0155, .0205, .003, x - .063, .176, z + .001).kasten('kabelorange', .011, .016, .003, x - .063, .176, z + .0022, .1); for (const v of [0, 1]) s.zyl('schwarz', .0038, .002, x - .064, .148 - v * .016, z + .001, { ...tief, n: 16 });
  s.kasten('schwarz', .02, .009, .12, x, H + .026, z - .12); for (const w of [.066, .174]) s.kasten('schwarz', .02, .02, .013, x, H + .014, z - w); for (const v of seiten) for (const w of [.03, .21]) s.zyl('schwarz', .008, .007, x + v * (B / 2 - .025), .0035, z - w, { n: 16 });
  s.kasten('schwarz', .03, .024, .005, x + .04, .04, z - T + .001);
}
export function hvAnzeige(W, x = 0, z = 0) { // rote Ziffern und Drehknopf
  const tex = leinwand(300, 120, () => {}); let alt = '-'; W.eben(new THREE.PlaneGeometry(.034, .0136), leuchten({ map: tex }), x + HV25.anzeige[0], HV25.anzeige[1], z + .0012); const knopf = W.gruppe(s => drehgriff(s, 0, 0, 0, .0125, 0), x + HV25.knopf[0], HV25.knopf[1], z);
  return { knopf, zeige(an, U) { const t = an ? U.toFixed(1).padStart(4, ' ') : ''; knopf.rotation.z = 2.35 - U / 25 * 4.7; if (t === alt) return false; alt = t; const g = tex.image.getContext('2d'); g.fillStyle = '#2a0b10'; g.fillRect(0, 0, 300, 120); if (an) sieben(g, t, 30, 100, 80, '#ff3d4a', null); tex.needsUpdate = true; return true; } };
}

// ---------------------------------------------------------------- Kleinkram
export function laptop(s, w = 1.85, m = 'notebook', m2 = 'notebook2') { // aufgeklappt; w: Öffnungswinkel, m, m2: Farbe von Gehäuse und Tastfeld. Der Bildschirm bekommt sein Bild im Aufbau
  const B = .312, T = .212; s.dazu(m, new THREE.ExtrudeGeometry(rundeck(B, T, .012), { depth: .0105, bevelEnabled: true, bevelSize: .0014, bevelThickness: .002, bevelSegments: 2, curveSegments: 8 }), 0, .003, 0, -PI / 2); bild(s, 'tastatur', .272, .102, 0, .0162, -.034, -PI / 2); s.kasten(m2, .118, .0004, .066, 0, .0157, .062).zyl('schwarz', .0045, B * .8, 0, .0165, -T / 2 + .002, { ...quer, n: 14 });
  const A = s.basis; s.basis = A.clone().multiply(new THREE.Matrix4().makeRotationX(PI / 2 - w).setPosition(0, .017, -T / 2 + .002)); s.dazu(m, new THREE.ExtrudeGeometry(rundeck(B, .2, .009), { depth: .0045, bevelEnabled: true, bevelSize: .001, bevelThickness: .0012, bevelSegments: 2, curveSegments: 8 }), 0, .101, -.0045).kasten('schwarz', B - .008, .19, .0006, 0, .101, .0014); s.basis = A;
}
export const SCHIRM = { b: .29, h: .174, y: .1035 }; // Bildfläche des Laptops im Deckel
export function laptopSchirm(W, tex, x, z, w0, w = 1.85) { const g = W.gruppe(() => {}, x, 0, z), d = new THREE.Group(); g.rotation.y = w0; d.position.set(0, .017, -.104); d.rotation.x = PI / 2 - w; g.add(d); const n = new THREE.Mesh(new THREE.PlaneGeometry(SCHIRM.b, SCHIRM.h), leuchten({ map: tex })); n.renderOrder = 3; n.position.set(0, SCHIRM.y, .0022); n.raycast = () => {}; d.add(n); return n; }
export function flachbatterie(s) { // 4,5 V, zwei Zungen aus Messing: die kurze ist der Pluspol
  s.kasten('batterieblau', .062, .056, .022, 0, .028, 0).kasten('batterierot', .0624, .016, .0224, 0, .05, 0).kasten('schwarz', .06, .004, .02, 0, .06, 0); bild(s, 'batterieschild', .056, .034, 0, .024, .0113); s.kasten('messing', .007, .022, .0006, -.016, .071, 0, 0, 0, .12).kasten('messing', .007, .03, .0006, .016, .074, -.003, -.35);
}

neueMaterialien({
  psgrau: { color: '#c3c8ce', roughness: .42, metalness: .1 }, psrahmen: { color: '#d3d2c8', roughness: .5 }, knopfgrau: { color: '#8f918c', roughness: .55 }, knopfhell: { color: '#c9cac4', roughness: .5 }, lcdaus: { color: '#8a927f', roughness: .22 }, kuehlschwarz: { color: '#1b1d1e', roughness: .5, metalness: .35 }, erdgelb2: { color: '#cfd02a', roughness: .42 }, isolierweiss2: { color: '#e9e8e2', roughness: .4 },
  ledgrauglas: { color: '#1d4a33', roughness: .2 }, ledgelbglas: { color: '#8f7a1e', roughness: .2 }, ledrotglas: { color: '#5a1512', roughness: .2 }, spsweiss: { color: '#e6e6e4', roughness: .42 }, cassyweiss: { color: '#dcddd9', roughness: .45 }, lichtleiste: { color: '#eef0ee', roughness: .25 }, hvbeige: { color: '#dad9cf', roughness: .5 }, kabelorange: { color: '#e08a1e', roughness: .35 }, notebook: { color: '#1f2a3d', roughness: .42, metalness: .2 }, notebook2: { color: '#27334a', roughness: .3 }, batterieblau: { color: '#20427e', roughness: .45 }, batterierot: { color: '#c22a24', roughness: .45 },
  psfront: front(1960, 684, '#dfe4ea', [['LABORATORY  POWER  SUPPLY', 208, 44, 46, '#2f86c8', 500, 'left'], ['PS - 2403D', 1880, 44, 50, '#2f86c8', 500, 'right'], ['OUTPUT A', 804, 408, 34, '#2f86c8'], ['OUTPUT B', 1110, 408, 34, '#2f86c8'], ['0-40V/ 0,01-3A', 800, 443, 30, '#2f86c8', 500], ['0-40V/ 0,01-3A', 1110, 443, 30, '#2f86c8', 500]], (g, b, h) => {
    const x = f => f * b, y = f => f * h, blau = '#48a4e2'; g.strokeStyle = g.fillStyle = blau; g.fillRect(30, 72, b - 60, 13); g.lineWidth = 5; for (const X of [30, b - 30]) strich(g, X, 78, X, 350); for (const [a, c] of [[30, x(.478)], [x(.492), b - 30]]) { g.beginPath(); g.roundRect(a, 408, c - a, h - 426, 18); g.stroke(); }
    PS.lcd.forEach((u, i) => schrift(g, i % 2 ? 'A' : 'V', x(u), y(.545), 30, '#2f86c8', 500)); for (const [t, u] of [['VOLT', .135], ['AMPERE', .297], ['VOLT', .727], ['AMPERE', .886]]) { g.fillStyle = '#dfe4ea'; g.fillRect(x(u) - 66, 392, 132, 36); schrift(g, t, x(u), 408, 34, '#2f86c8', 600); } g.fillStyle = '#dfe4ea'; for (const X of [804, 1110]) { g.fillRect(X - 92, 392, 184, 34); }
    PS.led.forEach((u, i) => schrift(g, ['CV', 'TEMP', 'CC'][i % 3], x(u), y(.735), 24, '#2f86c8', 500)); PS.knopf.forEach((u, i) => { g.strokeStyle = blau; g.lineWidth = 9; g.beginPath(); g.arc(x(u), y(PS.knopfy), 78, PI * .92, PI * 1.35); g.stroke(); }); for (const [t, u] of [['COARSE', .138], ['FINE', .238], ['COARSE', .73], ['FINE', .832]]) schrift(g, t, x(u), y(.955), 22, '#2f86c8', 500);
    for (const a of ['A', 'B']) for (const [p, t] of [['minus', '−'], ['plus', '+']]) schrift(g, t, x(PS.buchsen[a][p][0]) + (p === 'plus' ? 6 : 0), y(.825), 46, '#2f86c8', 600); g.strokeStyle = '#2f86c8'; g.lineWidth = 5; for (const [u, v] of [[.41, -1], [.56, 1]]) { const X = x(u) + v * 74, Y = y(.9); strich(g, x(u) + v * 44, Y, X, Y); strich(g, X, Y, X, Y + 16); for (const i of [0, 1, 2]) strich(g, X - 20 + i * 7, Y + 16 + i * 9, X + 20 - i * 7, Y + 16 + i * 9); }
  }),
  spsfront: front(1644, 678, '#e9e9e7', [['SPS 1540 PFC', 210, 176, 40, '#3c4043', 500], ['V', 660, 268, 34, '#e8e8e4', 700], ['A', 965, 268, 34, '#e8e8e4', 700], ['OVERLOAD', 1090, 110, 27, '#2a2d30', 500], ['VOLTAGE', 1448, 60, 32, '#2a2d30', 500], ['MIN', 1360, 300, 26, '#2a2d30', 500], ['MAX', 1540, 300, 26, '#2a2d30', 500], ['POWER', 140, 420, 32, '#2a2d30', 500], ['ON', 52, 480, 26, '#2a2d30', 500], ['OFF', 50, 598, 26, '#2a2d30', 500], ['MAIN OUTPUT', 764, 408, 32, '#2a2d30', 500], ['40A CONTINUOUS', 764, 446, 32, '#2a2d30', 500], ['−', 575, 566, 54], ['+', 954, 566, 54], ['SWITCHING MODE', 1500, 556, 30, '#2a2d30', 500], ['DC REGULATED', 1500, 606, 30, '#2a2d30', 500], ['POWER SUPPLY', 1500, 640, 30, '#2a2d30', 500]], (g, b, h) => {
    for (const [d, f, w] of [[0, 'rgba(70,74,78,.34)', 16], [14, 'rgba(255,255,255,.95)', 12]]) { g.strokeStyle = f; g.lineWidth = w; g.beginPath(); g.moveTo(0, 300 + d); g.bezierCurveTo(330, 290 + d, 380, 352 + d, 760, 352 + d); g.bezierCurveTo(1180, 352 + d, 1260, 292 + d, b, 300 + d); g.stroke(); }
    g.fillStyle = '#0e1210'; g.fillRect(440, 76, 556, 216); for (const x of [476, 736]) { sieben(g, '888', x, 226, 98, '#26302a', null); } g.strokeStyle = '#8b8f92'; g.lineWidth = 3; g.beginPath(); g.moveTo(40, 146); g.bezierCurveTo(160, 120, 260, 122, 400, 150); g.stroke(); g.beginPath(); g.moveTo(1390, 578); g.bezierCurveTo(1450, 566, 1540, 568, 1610, 580); g.stroke();
    g.fillStyle = '#5a1a16'; g.beginPath(); g.arc(1094, 150, 13, 0, 7); g.fill(); g.fillStyle = '#c9c89a'; g.beginPath(); g.arc(232, 470, 16, 0, 7); g.fill(); g.fillStyle = '#2a2d30'; for (const x of [1400, 1500]) { g.beginPath(); g.arc(x, 300, 6, 0, 7); g.fill(); }
  }),
  cassyplatte: flaeche(788, 2224, '#dedfdc', (g, b, h) => {
    const m = 8000, X = x => b / 2 + x * m, Y = z => h / 2 + z * m, feld = (x0, z0, x1, z1) => { g.fillStyle = '#8b95a1'; g.beginPath(); g.roundRect(X(x0), Y(z0), (x1 - x0) * m, (z1 - z0) * m, 10); g.fill(); }, W = '#23282e', t = (s, x, z, px, d = 600, a = 'center') => schrift(g, s, X(x), Y(z), px, W, d, a);
    for (const [z0, z1] of [[-.122, -.036], [-.031, .046]]) { feld(-.0455, z0, .0005, z1); feld(.0045, z0, .0455, z1); } feld(-.0455, .053, .0455, .099); t('INPUT', -.033, -.1145, 40); t('A', -.012, -.1145, 54, 700); t('INPUT', -.033, -.0235, 40); t('B', -.012, -.0235, 54, 700);
    for (const [s, z] of [['I', -.099], ['U', -.083], ['⏚', -.067], ['U', .007], ['⏚', .023]]) t(s, -.021, z, 34); t('max. 100 V', -.022, -.056, 24, 500); t('max. 100 V', -.022, .036, 24, 500); t('R', -.041, .066, 44, 700); g.strokeStyle = W; g.lineWidth = 4; strich(g, X(-.028), Y(.0585), X(.012), Y(.0585)); for (const x of [-.028, -.008, .012]) strich(g, X(x), Y(.0585), X(x), Y(.061)); t('max. 100 V / 2 A', .032, .066, 22, 500); t('12 V ⎓', -.0425, .0795, 20, 500); t('S', .024, .086, 36, 700); t('0 V', -.017, .0945, 22, 500); t('16 V', -.001, .0945, 22, 500);
    t('524 013', .0455, .108, 26, 500, 'right'); t('SENSOR-CASSY 2', .0455, .1155, 34, 600, 'right');
  }, { roughness: .42 }),
  sensorschild: flaeche(340, 120, '#e4e9ee', g => { g.fillStyle = '#5a7390'; for (const [y, l] of [[26, 240], [48, 200], [70, 260], [92, 150]]) g.fillRect(24, y, l, 9); }),
  hv25front: front(1336, 1552, '#dad9cf', [['kV', 668, 330, 62, '#24282d', 700], ['0…25 kV', 668, 860, 34, '#24282d', 500], ['max. 0,5 mA', 668, 906, 28, '#24282d', 500], ['−', 246, 950, 60], ['+', 1090, 950, 60], ['0…25 kV', 1172, 420, 26, '#24282d', 500], ['HOCHSPANNUNGSNETZGERÄT 25 KV', 1290, 1452, 30, '#24282d', 600, 'right'], ['HIGH VOLTAGE POWER SUPPLY 25 KV', 1290, 1492, 26, '#24282d', 500, 'right']], (g, b, h) => { g.fillStyle = '#a9b4c2'; g.fillRect(70, 150, b - 140, 1120); g.fillStyle = '#dad9cf'; g.fillRect(70, 150, 200, 190); g.fillRect(500, 150, 336, 130); g.fillStyle = '#2a0b10'; g.fillRect(516, 168, 304, 122); g.strokeStyle = '#8f9086'; g.lineWidth = 4; strich(g, 40, 1360, b - 40, 1360); g.fillStyle = '#1d2024'; g.beginPath(); g.moveTo(690, 560); g.lineTo(630, 690); g.lineTo(672, 690); g.lineTo(640, 806); g.lineTo(724, 652); g.lineTo(682, 652); g.lineTo(718, 560); g.closePath(); g.fill(); }),
  tastatur: flaeche(1360, 510, '#161e2c', (g, b, h) => { for (const r of reihe(6)) { const n = r === 5 ? 9 : 14, y = 8 + r * 83; let x = 8; for (const i of reihe(n)) { const w = r === 5 ? (i === 3 ? 520 : 92) : 88 + (i === 0 || i === 13 ? (r % 3) * 8 : 0); g.fillStyle = '#222d40'; g.beginPath(); g.roundRect(x, y, w, 72, 9); g.fill(); x += w + 9; if (x > b - 40) break; } } }),
  batterieschild: flaeche(560, 340, '#20427e', (g, b, h) => { schrift(g, '4,5 V', b / 2, 130, 130, '#f2f3f4', 800); schrift(g, 'Flachbatterie 3LR12', b / 2, 250, 44, '#d6dde8', 600); }),
});

MODELLE.ps2403 = { baue: s => ps2403(s, 0, PS.t / 2), schatten: [.45] };
MODELLE.sps1540 = { baue: sps1540, schatten: [.45] };
MODELLE.cassy = { baue: cassy, schatten: [.4] };
MODELLE.hv25 = { baue: s => { hv25(s, 0, HV25.t / 2); drehgriff(s, HV25.knopf[0], HV25.knopf[1], HV25.t / 2, .0125, 2.35); }, schatten: [.45] };
MODELLE.flachbatterie = { baue: flachbatterie, schatten: [.35] };
