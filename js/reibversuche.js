// Reibungselektrizität und Ladekabel zum Anfassen (A313, Schrank 3): zwei Bälle am Hochspannungskabel, zwei Luftballons, geriebene Stäbe am Elektroskop.
// Fell, Stäbe und Kabel lassen sich frei ziehen. Die Knöpfe führen dieselben Bewegungen vor, gerechnet wird beides Mal gleich (schrankauftraege4.js).
import * as THREE from 'three';
import { werte } from './laborplatz.js';
import { knopf, tasten } from './messgeraete.js';
import { kugel, ring, seiten, reihe, quer, tief } from './nachbau.js';
import { zahl as n, klemm } from './versuchsaufbau.js';
import { neueMaterialien, leinwand } from './material.js';
import { MODELLE } from './modelle.js';
import { hv25, HV25 } from './laborgeraete.js';
import { BALL, ball } from './elektroteile.js';
import { fell } from './reibzeug.js';
import { GERAEUSCH } from './ton.js';
import { regler, wahl, um } from './sammlungsplatz.js';
import { ausruesten, dreifuss, muffe, querstange, laengsstange, blitz } from './schrankplatz.js';
import { BALLON, ESK, SPITZE, leiterladung, leiterkraft, geriebenauf, uebertrage, eskspannung, ausschlag, geerdet } from './schrankauftraege4.js';

const { PI, sin, cos, sqrt, exp, min, max, abs, hypot, sign, tanh, ceil } = Math, KC = 8.9876e9, V3 = THREE.Vector3, OBEN = new V3(0, 1, 0);
neueMaterialien({
  rvRot: { color: '#d8213b', roughness: .22, transparent: true, opacity: .9, side: THREE.DoubleSide, glanz: true }, rvBlau: { color: '#2b62c4', roughness: .22, transparent: true, opacity: .9, side: THREE.DoubleSide, glanz: true },
  rvKnoten: { color: '#8f1c2c', roughness: .5 }, rvKnotenBlau: { color: '#1c3f82', roughness: .5 },
});
const quelle = (A, x, z) => { A.gruppe(s => hv25(s, x, z)); const lcd = A.screen(x + HV25.anzeige[0], HV25.anzeige[1], z + .0035, .046, .018, true); A.leiste([x + .03, z - .25, .05]); const b = p => [x + p[0], p[1], z + .012]; return { zeige: (an, U) => lcd(an ? n(U, 1) : '0,0'), pol: [b(HV25.plus), b(HV25.minus)] }; };
const VZ = q => abs(q) < 1e-9 ? 'neutral' : q > 0 ? 'plus' : 'minus';
// Zeichen für die Ladung: rot mit Plus fehlen Elektronen, blau mit Minus sind es zu viele. setze(an, Q, voll, ort(i, Anzahl) → [x, y, z])
let zeichen = null;
const marke = (farbe, plus) => new THREE.SpriteMaterial({ map: leinwand(64, 64, g => { g.fillStyle = farbe; g.beginPath(); g.arc(32, 32, 29, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(14, 27, 36, 10); if (plus) g.fillRect(27, 14, 10, 36); }), transparent: true, depthWrite: false, toneMapped: false });
export const ladungspunkte = (A, anzahl, r = .014) => {
  zeichen ||= [marke('#e0263f', true), marke('#2367d8', false)]; const P = reihe(anzahl).map(() => { const m = new THREE.Sprite(zeichen[0]); m.scale.setScalar(r); m.raycast = () => {}; m.renderOrder = 6; m.visible = false; A.g.add(m); return m; });
  return (an, Q, voll, ort) => { const k = an ? ceil(min(1, abs(Q) / voll) * anzahl - .15) : 0; P.forEach((p, i) => { p.visible = i < k; if (i < k) { p.material = zeichen[Q > 0 ? 0 : 1]; p.position.set(...ort(i, k)); } }); };
};
const rund = i => { const h = 1 - 2 * ((i * 7 % 16) + .5) / 16, w = i * 2.4, q = sqrt(1 - h * h); return [q * cos(w), h, q * sin(w)]; };
// Was man in der Hand hält, folgt dem Zeiger oder einer Folge von Wegpunkten [x, y, Pause] oder () => [x, y, Pause]
const laufe = (z, dt, tempo = .75) => { const w = z.weg?.[0]; if (!w) return; const [x, y, warte = 0] = typeof w === 'function' ? w() : w, d = hypot(x - z.ort[0], y - z.ort[1]), s = tempo * dt; if (d > s) { z.ort[0] += (x - z.ort[0]) / d * s; z.ort[1] += (y - z.ort[1]) / d * s; return; } z.ort[0] = x; z.ort[1] = y; z.pause = (z.pause || 0) + dt; if (z.pause >= warte) { z.pause = 0; z.weg.shift(); if (!z.weg.length) z.fertig?.(z); } };
const greife = (z, was, ort) => { if (z.ding !== was) { z.ding = was; z.ort = [ort[0], ort[1]]; } z.weg = null; z.hand = true; return [...z.ort]; };
const lege = z => { z.ding = ''; z.weg = null; z.hand = false; };
// Kabel mit isoliertem Griff: Spitze im Ursprung, der Griff zeigt nach vorn unten
const pruefgriff = A => A.gruppe(s => { const B = s.basis; s.basis = B.clone().multiply(new THREE.Matrix4().makeRotationX(.5)); s.zyl('chrom', .002, .034, 0, 0, .017, { ...tief, n: 12 }).zyl('chrom', .0036, .01, 0, 0, .03, { ...tief, n: 14 }).zyl('rot', .0075, .11, 0, 0, .088, { ...tief, n: 20 }); ring(s, 'schwarz', .008, .002, 0, 0, .036); s.basis = B; kugel(s, 'chrom', .003, 0, 0, 0, 12); });
const GRIFFENDE = [0, -.143 * sin(.5), .143 * cos(.5)];
const reibton = (z, dt, an) => { z.still = an ? 0 : (z.still || 0) + dt; z.reibt = max(0, (z.reibt || 0) - dt); if (an && !z.reibt) { z.reibt = .74; GERAEUSCH.reibt(); } };

// ---------------------------------------------------------------- Zwei Bälle an Isolierfäden, geladen mit dem Kabel
const B = { a: .062, L: .6, m: .0028, auf: .79, z: .02, ruhe: [.33, .06], rz: .07 }, by = (z, i) => B.auf - sqrt(max(.01, B.L ** 2 - (z.x[i] - (i ? 1 : -1) * B.a / 2) ** 2));
const kabel = {
  strom: true, blick: [0, .375, 0, 1.24, 1, -.1, .12], details: [[0, .22, .04, .56, .36, 0, .06]], blicke: ['Aufbau', 'Bälle'],
  wissen: 'Die Bälle hängen hier an Fäden, die nicht leiten. Ladung bekommen sie nur bei der Berührung mit dem Kabel. Jeder Ball wiegt mit Grafitschicht 2,8 g und hat 2 cm Radius. Ein geladener Ball zieht auch einen ungeladenen an. Stoßen sie zusammen, teilen sie sich die Ladung. Rote Punkte stehen für fehlende, blaue für zusätzliche Elektronen.',
  start: { U: 15, an: true, pol: 0, zeig: false, x: [-.031, .031], v: [0, 0], q: [0, 0], ding: '', ort: [...B.ruhe], weg: null, funk: 0 },
  felder: (p, z) => [
    tasten(um(p, 'an', 'Spannung ein', 'Spannung aus', null, true), knopf('Bälle entladen', () => { z.q = [0, 0]; })), regler(p, 'Spannung', 'U', 5, 25, 1, 'kV'), wahl(p, 'Kabel steckt am', 'pol', ['Pluspol', 'Minuspol']),
    tasten(...['Linken Ball berühren', 'Rechten Ball berühren'].map((t, i) => knopf(t, () => { const a = i ? 1 : -1, bei = d => () => [z.x[i] + a * d, by(z, i), 0]; z.ding = 'kabel'; z.hand = false; z.n = 0; z.weg = [[a * .2, .3], bei(.07), () => { const o = bei(z.n > 0 ? .07 : .02)(); o[2] = z.n > 0 ? .1 : 2.5; return o; }, [a * .24, .25], B.ruhe]; z.fertig = lege; }))),
    tasten(um(p, 'zeig', 'Ladungen zeigen', 'Ladungen verbergen')), werte(['Abstand der Ballmitten', () => n(abs(z.x[1] - z.x[0]) * 100, 1) + ' cm'])
  ],
  takt(z, dt) {
    laufe(z, dt, .45); const U = z.an ? z.U * (z.pol ? -1 : 1) : 0, qs = leiterladung(U, SPITZE.r), voll = leiterladung(U, BALL), da = z.ding === 'kabel';
    for (let t = 0; t < dt; t += .001) {
      const h = min(.001, dt - t), r = max(abs(z.x[1] - z.x[0]), 2 * BALL), FC = leiterkraft(z.q[0], z.q[1], BALL, r) + leiterkraft(z.q[1], z.q[0], BALL, r) - KC * z.q[0] * z.q[1] / (r * r); // mit Influenz in beiden Bällen
      for (const i of [0, 1]) {
        const a = i ? 1 : -1; let F = a * FC - B.m * 9.81 / B.L * (z.x[i] - a * B.a / 2);
        if (da) { const dx = z.x[i] - z.ort[0], dy = by(z, i) - z.ort[1], d = max(hypot(dx, dy), 1e-4), nah = BALL + .0035; if (d < nah + .0004 && abs(z.q[i] - voll) > abs(voll) * .05 + 1e-10) { if (abs(z.q[i] - voll) > 6e-9) { z.funk = .1; z.fi = i; GERAEUSCH.funke(0, .2); } z.q[i] = voll; z.n = 1; } F += klemm(leiterkraft(qs, z.q[i], BALL, max(d, nah)), -.02, .02) * dx / d; if (d < nah) { z.x[i] += (sign(dx) || a) * (nah - d); z.v[i] *= .5; } }
        z.v[i] += (F / B.m - 1.1 * z.v[i]) * h; z.q[i] *= exp(-h / 150);
      }
      for (const i of [0, 1]) z.x[i] += z.v[i] * h;
      if (z.x[1] - z.x[0] < 2 * BALL) { const e = (2 * BALL - z.x[1] + z.x[0]) / 2; z.x[0] -= e; z.x[1] += e; if (z.v[1] < z.v[0]) { const m = (z.v[0] + z.v[1]) / 2, k = (z.v[0] - z.v[1]) * .2; z.v = [m - k, m + k]; } if (abs(z.q[0] - z.q[1]) > 1e-10) { if (abs(z.q[0] - z.q[1]) > 8e-9) { z.funk = .1; z.fi = 2; GERAEUSCH.funke(0, .2); } z.q[0] = z.q[1] = (z.q[0] + z.q[1]) / 2; } }
    }
    z.funk = max(0, z.funk - dt);
  },
  zeile: z => [VZ(z.q[0]), VZ(z.q[1]), n(abs(z.x[1] - z.x[0]) * 100, 1)],
  bau(A, p) {
    ausruesten(A); const hv = quelle(A, -.47, -.1);
    A.gruppe(s => { dreifuss(s, -.26, -.16, .86, .5); dreifuss(s, .26, -.16, .86, 2.6); for (const x of [-.26, .26]) { muffe(s, x, .82, -.16); laengsstange(s, x, .82, -.17, B.z + .01); } querstange(s, -.28, .28, .82, B.z, 'spWeiss', .006); for (const a of seiten) s.kasten('schwarz', .012, .018, .018, a * B.a / 2, .82, B.z).zyl('spWeiss', .0016, .022, a * B.a / 2, .804, B.z, { n: 8 }); });
    const baelle = seiten.map(() => A.gruppe(s => ball(s, 0, 0, 0))), faeden = seiten.map(() => A.draht('#f4f2ea', .0005)), G = pruefgriff(A), leit = [A.schnur('rot'), A.schnur('blau')], F = blitz(A), L = seiten.map(() => ladungspunkte(A, 9, .0125)); let alt = 0;
    A.halte([.06, .1, .17], [0, -.03, .07], 'Kabel an einen Ball führen', { ebene: B.z, beginn: () => greife(p.z, 'kabel', B.ruhe), zieh: o => { p.z.ort = [klemm(o[0], -.45, .45), klemm(o[1], .03, .7)]; }, lass: () => lege(p.z) }, G);
    A.zeige = (z, dt) => {
      const frei = z.ding !== 'kabel', o = frei ? [...B.ruhe, B.rz] : [...z.ort, B.z]; G.position.lerp(new V3(...o), dt && frei ? 1 - exp(-dt * 7) : 1); const e = G.position;
      baelle.forEach((b, i) => { const a = i ? 1 : -1, y = by(z, i); b.position.set(z.x[i], y, B.z); faeden[i]([a * B.a / 2, B.auf, B.z], [z.x[i], y + BALL, B.z]); L[i](z.zeig, z.q[i], 6e-8, k => { const r = rund(k); return [z.x[i] + r[0] * (BALL + .002), y + r[1] * (BALL + .002), B.z + r[2] * (BALL + .002)]; }); });
      const E = [e.x + GRIFFENDE[0], e.y + GRIFFENDE[1], e.z + GRIFFENDE[2]]; leit[1 - z.pol].da(false); leit[z.pol].da(true); leit[z.pol](hv.pol[z.pol], [hv.pol[z.pol][0] + .03, .02, .1], [(hv.pol[z.pol][0] + E[0]) / 2, .004, .25], [E[0], max(.006, E[1] - .03), E[2] + .05], E);
      hv.zeige(z.an, z.U); if (z.funk && !alt) { const i = z.fi, m = i < 2 ? [z.x[i], by(z, i), B.z] : [(z.x[0] + z.x[1]) / 2, by(z, 0), B.z], s = i < 2 ? sign(z.ort[0] - z.x[i]) || 1 : 1; F.los(i < 2 ? [m[0] + s * BALL, m[1], m[2]] : [m[0] - .004, m[1], m[2]], i < 2 ? [m[0] + s * (BALL + .007), m[1], m[2]] : [m[0] + .004, m[1], m[2]]); } alt = z.funk; F.takt(dt);
    };
  }
};
// ---------------------------------------------------------------- Zwei Luftballons
const Y = { auf: .82, z: 0, fell: [-.24, .035], fz: .1, kabel: [.36, .06], kz: .06 }, cy = (z, i) => Y.auf - sqrt(max(.01, BALLON.L ** 2 - (z.x[i] - (i ? 1 : -1) * BALLON.a / 2) ** 2));
function ballon(s, haut, knoten) { // hängt am Knoten: unten rund, nach oben zum Hals schmaler
  const R = BALLON.R, P = []; for (let i = 0; i <= 40; i++) { const w = -PI / 2 + PI * i / 40, h = sin(w); P.push(new THREE.Vector2(max(1e-4, R * cos(w) * (1 - .13 * max(0, h) ** 2)), R * h * (h > 0 ? 1.14 : 1))); } P[40].x = .006;
  s.dazu(haut, new THREE.LatheGeometry(P, 56), 0, 0, 0); s.zyl(knoten, .0075, .012, 0, R * 1.14 + .004, 0, { n: 18, r2: .004 }); ring(s, knoten, .0068, .0022, 0, R * 1.14 - .002, 0, PI / 2);
}
const streich = (z, i, was) => { const o = (a, b) => () => [z.x[i] + a, cy(z, i) + b]; z.ding = was; z.hand = false; z.weg = [[(i ? 1 : -1) * .1, .16], o(-.05, -.03), ...reihe(8).map(k => o(k % 2 ? -.055 : .055, -.03 + k * .008)), [(i ? 1 : -1) * .14, .14], Y[was]]; z.fertig = lege; };
const ballons = {
  strom: true, blick: [0, .385, 0, 1.24, 1.02, -.08, .12], details: [[0, .33, .05, .74, .46, 0, .06]], blicke: ['Aufbau', 'Ballons'],
  wissen: 'Latex leitet nicht. Deshalb sitzt die Ladung nur dort, wo der Ballon gerieben oder abgestreift wurde, und sie bleibt lange. Im Modell rechnet jeder Ballon so, als säße seine Ladung in der Mitte. Ein Ballon wiegt ungefähr 3 g, mitbewegen muss er aber auch die Luft in ihm und um ihn herum. Darum schwingt er so träge.',
  start: { U: 20, an: false, pol: 1, zeig: false, x: [-.095, .095], v: [0, 0], q: [0, 0], qf: 0, ding: '', ort: [...Y.fell], alt: null, weg: null },
  felder: (p, z) => [
    tasten(...['Linken Ballon reiben', 'Rechten Ballon reiben'].map((t, i) => knopf(t, () => streich(z, i, 'fell'), true))), tasten(knopf('Ballons entladen', () => { z.q = [0, 0]; z.qf = 0; }), um(p, 'zeig', 'Ladungen zeigen', 'Ladungen verbergen')),
    tasten(um(p, 'an', 'Hochspannung ein', 'Hochspannung aus')), regler(p, 'Spannung', 'U', 5, 25, 1, 'kV'), wahl(p, 'Kabel steckt am', 'pol', ['Pluspol', 'Minuspol']),
    tasten(...['Links abstreifen', 'Rechts abstreifen'].map((t, i) => knopf(t, () => { if (!z.an) return p.melde('Schalte zuerst die Hochspannung ein.'); streich(z, i, 'kabel'); }))), werte(['Abstand der Ballonmitten', () => n((z.x[1] - z.x[0]) * 100, 1) + ' cm'])
  ],
  takt(z, dt) {
    laufe(z, dt, .6); const was = z.ding, U = z.an ? z.U * (z.pol ? -1 : 1) : 0; let auf = -1, ds = 0, vx = 0; const o = z.ort;
    if (was) { if (z.alt && dt) { ds = hypot(o[0] - z.alt[0], o[1] - z.alt[1]); vx = klemm((o[0] - z.alt[0]) / dt, -1, 1); } auf = [0, 1].map(i => hypot(o[0] - z.x[i], o[1] - cy(z, i))).reduce((m, d, i, l) => d < BALLON.R * .98 && (m < 0 || d < l[m]) ? i : m, -1); z.alt = [...o]; } else z.alt = null;
    const reibt = auf >= 0 && ds > .0005; if (reibt) { const q0 = z.q[auf], ziel = was === 'fell' ? BALLON.fell : z.an ? leiterladung(U, BALLON.R) * .95 : q0; z.q[auf] = geriebenauf(q0, ziel, min(ds, .1), was === 'fell' ? BALLON.weg : .22); if (was === 'fell') z.qf = klemm(z.qf + q0 - z.q[auf], 0, 2.4e-7); }
    if (was !== 'kabel') reibton(z, dt, reibt); else if (reibt && z.an && Math.random() < dt * 9) GERAEUSCH.funke(0, .06); z.auf = auf; z.qf *= exp(-dt / 25);
    for (let t = 0; t < dt; t += .002) {
      const h = min(.002, dt - t), r = max(z.x[1] - z.x[0], 2 * BALLON.R), FC = KC * z.q[0] * z.q[1] / (r * r);
      for (const i of [0, 1]) {
        const a = i ? 1 : -1; let F = a * FC - BALLON.G / BALLON.L * (z.x[i] - a * BALLON.a / 2);
        if (was) { const dx = z.x[i] - o[0], dy = cy(z, i) - o[1], d = max(hypot(dx, dy), BALLON.R + .025); F += KC * z.q[i] * (was === 'fell' ? z.qf : leiterladung(U, SPITZE.r)) / (d * d) * dx / d; } if (auf === i) F += .012 * tanh(vx * 4);
        z.v[i] += (F / BALLON.traege - 1.3 * z.v[i]) * h; z.q[i] *= exp(-h / 400);
      }
      for (const i of [0, 1]) z.x[i] += z.v[i] * h;
      const e = (2 * BALLON.R - z.x[1] + z.x[0]) / 2; if (e > 0) { z.x[0] -= e; z.x[1] += e; if (z.v[1] < z.v[0]) { const m = (z.v[0] + z.v[1]) / 2, k = (z.v[0] - z.v[1]) * .15; z.v = [m - k, m + k]; } }
    }
  },
  zeile: z => [VZ(abs(z.q[0]) < 8e-9 ? 0 : z.q[0]), VZ(abs(z.q[1]) < 8e-9 ? 0 : z.q[1]), n((z.x[1] - z.x[0]) * 100, 1)],
  bau(A, p) {
    ausruesten(A); const hv = quelle(A, -.47, -.12);
    A.gruppe(s => { dreifuss(s, 0, -.2, .9, 1.57); muffe(s, 0, .85, -.2); laengsstange(s, 0, .85, -.21, .01); muffe(s, 0, .85, 0); querstange(s, -.13, .13, .85, 0); for (const a of seiten) { s.kasten('schwarz', .012, .018, .018, a * BALLON.a / 2, .85, 0).zyl('chrom', .0014, .024, a * BALLON.a / 2, .832, 0, { n: 8 }); } });
    const K = [['rvRot', 'rvKnoten'], ['rvBlau', 'rvKnotenBlau']].map(([h, k]) => A.gruppe(s => ballon(s, h, k))), fd = seiten.map(() => A.draht('#f4f2ea', .0005)), L = seiten.map(() => ladungspunkte(A, 12, .026)), LF = ladungspunkte(A, 8, .02);
    const FE = A.gruppe(s => fell(s, { l: .15, b: .115 })), G = pruefgriff(A), leit = [A.schnur('rot'), A.schnur('blau')], qz = new THREE.Quaternion(), ziel = new V3(), nv = new V3();
    const zug = (g, was, mass, mitte, text, ruhe) => A.halte(mass, mitte, text, { ebene: Y.z + .09, beginn: () => greife(p.z, was, ruhe), zieh: o => { p.z.ort = [klemm(o[0], -.42, .42), klemm(o[1], .03, .6)]; }, lass: () => lege(p.z) }, g);
    zug(FE, 'fell', [.17, .05, .13], [0, .012, 0], 'Mit dem Fell über einen Ballon reiben', Y.fell); zug(G, 'kabel', [.09, .1, .17], [0, -.03, .07], 'Mit dem Kabel über einen Ballon streifen', Y.kabel);
    for (const i of [0, 1]) A.klick([.15, .16, .15], [0, 0, 0], 'Ballon anstoßen', () => { p.z.v[i] += (i ? 1 : -1) * .35; }, () => !p.z.ding, K[i]);
    A.zeige = (z, dt) => {
      K.forEach((g, i) => { const a = i ? 1 : -1, y = cy(z, i), X = a * BALLON.a / 2, w = Math.asin(klemm((z.x[i] - X) / BALLON.L, -1, 1)), k = BALLON.R * 1.14 + .01; g.position.set(z.x[i], y, Y.z); g.rotation.z = w; fd[i]([X, Y.auf, Y.z], [z.x[i] - sin(w) * k, y + cos(w) * k, Y.z]); L[i](z.zeig, z.q[i], 2.3e-7, j => { const r = rund(j); return [z.x[i] + r[0] * .098, y + r[1] * .098, Y.z + r[2] * .098]; }); });
      for (const [g, was, ruhe, rz] of [[FE, 'fell', Y.fell, Y.fz], [G, 'kabel', Y.kabel, Y.kz]]) {
        if (z.ding !== was) { ziel.set(ruhe[0], was === 'fell' ? .004 : ruhe[1], rz); qz.identity(); } else {
          ziel.set(z.ort[0], z.ort[1], Y.z + .06); nv.set(0, -.2, -1); if (z.auf >= 0) { const dx = z.ort[0] - z.x[z.auf], dy = z.ort[1] - cy(z, z.auf), t = sqrt(max(0, BALLON.R ** 2 - dx * dx - dy * dy)); ziel.z = Y.z + t + (was === 'fell' ? .019 : .003); nv.set(-dx, -dy, -t); } else ziel.z = Y.z + .1; if (was === 'fell') qz.setFromUnitVectors(OBEN, nv.normalize()); else qz.identity(); }
        const k = dt ? 1 - exp(-dt * 16) : 1; g.position.lerp(ziel, k); g.quaternion.slerp(qz, k);
      }
      LF(z.zeig, z.qf, 2.3e-7, j => { const v = new V3((j % 4 - 1.5) * .03, .02, j < 4 ? -.025 : .025).applyQuaternion(FE.quaternion).add(FE.position); return [v.x, v.y, v.z + .01]; });
      const e = G.position, E = [e.x + GRIFFENDE[0], e.y + GRIFFENDE[1], e.z + GRIFFENDE[2]], P = hv.pol[z.pol]; leit[1 - z.pol].da(false); leit[z.pol].da(true); leit[z.pol](P, [P[0] + .03, .02, .1], [-.2, .004, .265], [(E[0] - .1) / 2 + .05, .004, .275], [E[0], max(.006, E[1] - .03), E[2] + .04], E); hv.zeige(z.an, z.U);
    };
  }
};
// ---------------------------------------------------------------- Geriebene Stäbe am Elektroskop
const S = { l: .3, r: .0065, kopf: [.22, .373], kr: .029, fell: -.13, fz: 0, hf: .0095, ruhe: [[-.33, .0065, .1], [-.33, .0065, .165]], namen: ['PVC-Stab', 'Acrylglasstab'], ziel: [ESK.pvc, ESK.acryl] };
// Kürzester Abstand des geriebenen Stücks (zone, vom Stabende gerechnet) zum Kopf des Elektroskops, Oberfläche zu Oberfläche
const abstand = (o, zone) => { if (!zone) return Infinity; const x = klemm(S.kopf[0], o[0] + zone[0], o[0] + zone[1]); return hypot(x - S.kopf[0], o[1] - S.kopf[1]) - S.kr - S.r; };
// Der Stab geht nicht durch das Elektroskop und nicht in den Tisch. Dicht über dem Tisch gleitet er durch das gefaltete Fell
function fuehre(o) {
  let [x, y] = o; const e = S.l / 2, im = y < .05 && x + e > S.fell - .07 && x - e < S.fell + .07; if (im) return [min(x, S.kopf[0] - .05 - e), S.hf, true]; y = max(y, S.r);
  for (const [cx, cyy, r] of [[S.kopf[0], S.kopf[1], S.kr + S.r], [S.kopf[0], .165, .085]]) { const px = klemm(cx, x - e, x + e), dx = px - cx, dy = y - cyy, d = hypot(dx, dy); if (d < r) { if (d < 1e-5) y = cyy + r; else { x += dx / d * (r - d); y += dy / d * (r - d); } } }
  if (y > .24 && y < .35 && x + e > S.kopf[0] - .011) x = S.kopf[0] - .011 - e; return [x, y, false];
}
const stabweg = (z, punkte, fertig = null) => { if (!z.ding) { z.ding = 'stab'; const r = S.ruhe[z.stab]; z.ort = [r[0], r[1]]; z.pos = [r[0], r[1]]; } else z.ort = [...z.pos]; z.hand = false; z.weg = punkte; z.fertig = fertig; };
const KX = S.kopf[0] - S.kr - S.r - S.l / 2;
const staebe = {
  blick: [-.08, .215, 0, .96, .56, -.06, .13], details: [[S.kopf[0] - .02, .25, .02, .42, .38, 0, .05], [-.2, .05, .05, .46, .24, 0, .34]], blicke: ['Aufbau', 'Elektroskop', 'Fell und Stäbe'],
  wissen: 'PVC nimmt dem Fell Elektronen weg und wird negativ. Acrylglas gibt Elektronen ab und wird positiv. Welches Vorzeichen ein Stab bekommt, hängt immer von beiden Stoffen ab. Ein Stab aus Kunststoff gibt nur dort Ladung ab, wo er berührt. Streifst du ihn am Kopf entlang, geht mehr über. Im Modell wirkt die Ladung des Stabs umso stärker auf das Elektroskop, je näher er kommt.',
  start: { stab: 0, q: [0, 0], zone: [null, null], Q: 0, ding: '', ort: [-.33, .0065], pos: [-.33, .0065], weg: null, th: 0, vt: 0, zeig: false, dran: false, alt: null },
  felder: (p, z) => [
    wahl(p, 'Stab', 'stab', S.namen, () => lege(z)),
    tasten(knopf('Am Fell reiben', () => stabweg(z, [[-.3, .07], [-.3, S.hf], ...reihe(9).map(i => [i % 2 ? -.3 : -.16, S.hf]), [-.3, S.hf], [-.27, .12], [-.2, .22]]), true), knopf('Annähern', () => stabweg(z, [[KX - .1, .3], [KX - .02, S.kopf[1]]])), knopf('Berühren', () => stabweg(z, [[KX - .08, S.kopf[1]], [KX + .001, S.kopf[1], .3]]), true), knopf('Weglegen', () => stabweg(z, [[KX - .12, .33], [-.33, .15], [-.33, .02]], lege))),
    tasten(knopf('Elektroskop mit dem Finger antippen', () => { z.Q = geerdet(z.ding ? z.q[z.stab] : 0, z.ding ? abstand(z.pos, z.zone[z.stab]) : 9); GERAEUSCH.tick(.5); }), knopf('Alles entladen', () => { z.Q = 0; z.q = [0, 0]; z.zone = [null, null]; })), tasten(um(p, 'zeig', 'Ladungen zeigen', 'Ladungen verbergen')),
    werte(['Abstand zum Elektroskop', () => { const d = z.ding ? abstand(z.pos, [-S.l / 2, S.l / 2]) : 9; return d > .5 ? 'weit weg' : d < .002 ? 'berührt' : n(d * 100, 1) + ' cm'; }], ['Ausschlag', () => n(z.th, 0) + '°'])
  ],
  takt(z, dt) {
    laufe(z, dt, .5); const i = z.stab; let d = Infinity, reibt = false;
    if (z.ding) {
      const [x, y, im] = fuehre(z.ort); z.pos = [x, y]; z.im = im; const ds = z.alt ? hypot(x - z.alt[0], y - z.alt[1]) : 0, dx = z.alt ? abs(x - z.alt[0]) : 0;
      if (im && dx > .0004) { reibt = true; const a = max(-S.l / 2, S.fell - .06 - x), b = min(S.l / 2, S.fell + .06 - x); if (b > a) { const o = z.zone[i]; z.zone[i] = o ? [min(o[0], a), max(o[1], b)] : [a, b]; z.q[i] = geriebenauf(z.q[i], S.ziel[i], min(dx, .1), ESK.strich); } }
      d = abstand(z.pos, z.zone[i]); const dran = d < .0015; if (dran && z.zone[i]) { const neu = !z.dran; if (neu && abs(z.q[i]) > 4e-9) GERAEUSCH.tick(.35); if (neu || ds > .0004) z.q[i] = uebertrage(z, z.q[i], neu, neu ? 0 : min(ds, .05)); } z.dran = dran; z.alt = [...z.pos];
    } else { z.alt = null; z.dran = false; z.im = false; }
    reibton(z, dt, reibt); z.Q *= exp(-dt / 240); for (const k of [0, 1]) z.q[k] *= exp(-dt / 400); z.d = d; z.V = eskspannung(z.Q, z.ding && d < 9 ? z.q[i] : 0, d);
    const soll = ausschlag(z.V); for (let t = 0; t < dt; t += .004) { const h = min(.004, dt - t); z.vt += ((soll - z.th) * 90 - 8 * z.vt) * h; z.th += z.vt * h; if (z.th < 0) { z.th = 0; z.vt = abs(z.vt) * .2; } }
  },
  zeile: z => [z.ding ? S.namen[z.stab].replace('-Stab', '').replace('stab', '') : 'keiner', z.ding ? z.dran ? 'berührt' : z.d < .5 ? n(max(0, z.d) * 100, 0) + ' cm' : 'weit' : 'weit', n(z.th, 0)],
  bau(A, p) {
    ausruesten(A); A.gruppe(s => MODELLE.elektroskop.baue(s, 1), S.kopf[0], 0, 0); const zeiger = A.dreh(s => s.kasten('metall', .0035, .1, .0012, 0, 0, 0).zyl('messing', .004, .004, 0, 0, .001, { ...tief, n: 14 }), S.kopf[0], .167, .0065);
    A.gruppe(s => fell(s, { l: .15, b: .13, stab: .0165 }), S.fell, 0, S.fz);
    const T = ['rzPvc', 'acryl'].map(m => A.gruppe(s => s.zyl(m, S.r, S.l, 0, 0, 0, { ...quer, n: 24 }))), LS = T.map(() => ladungspunkte(A, 10, .016)), LK = ladungspunkte(A, 8, .016), LZ = ladungspunkte(A, 6, .014), ziel = new V3();
    T.forEach((g, i) => A.halte([S.l + .02, .026, .034], [0, .004, 0], () => S.namen[i] + (p.z.q[i] ? ' an das Elektroskop führen' : ' durch das Fell ziehen'), { ebene: S.fz, beginn: () => { const z = p.z; if (z.stab !== i) { lege(z); z.stab = i; } if (z.ding) z.ort = [...z.pos]; z.pos = greife(z, 'stab', S.ruhe[i]); }, zieh: o => { p.z.ort = [klemm(o[0], -.44, .3), klemm(o[1], S.r, .56)]; }, lass: () => { const z = p.z; z.hand = false; z.ort = [...z.pos]; if (z.ort[1] < .05 && !z.im) lege(z); } }, g));
    A.klick([.07, .08, .07], [S.kopf[0], S.kopf[1], 0], 'Mit dem Finger antippen', () => { const z = p.z; z.Q = geerdet(z.ding ? z.q[z.stab] : 0, z.ding ? abstand(z.pos, z.zone[z.stab]) : 9); GERAEUSCH.tick(.5); });
    A.zeige = (z, dt) => {
      T.forEach((g, i) => { const an = z.ding && z.stab === i; ziel.set(...(an ? [z.pos[0], z.pos[1], S.fz] : S.ruhe[i])); g.position.lerp(ziel, dt ? 1 - exp(-dt * (an ? 22 : 7)) : 1); const o = z.zone[i]; LS[i](z.zeig && !!o, z.q[i], 4e-8, (k, m) => [g.position.x + o[0] + (o[1] - o[0]) * (k + .5) / m, g.position.y + (k % 2 ? .007 : -.004), g.position.z + .008]); });
      zeiger(-.06 - z.th * PI / 180); const q = z.ding && z.d < 9 ? z.V * ESK.C - z.Q : 0, kopf = z.Q * .45 - q, zg = z.Q * .55 + q; // Influenz: Was am Zeiger dazukommt, fehlt am Kopf
      LK(z.zeig, kopf, 1.8e-8, k => { const r = rund(k); return [S.kopf[0] + r[0] * .029, S.kopf[1] + r[1] * .033, .01 + abs(r[2]) * .027]; }); const w = -.06 - z.th * PI / 180; LZ(z.zeig, zg, 1.8e-8, k => { const t = (k < 3 ? 1 : -1) * (.018 + (k % 3) * .014); return [S.kopf[0] - sin(w) * t, .167 + cos(w) * t, .018]; });
    };
  }
};
export const REIBVERSUCHE = { ballkabel: kabel, luftballons: ballons, reibstaebe: staebe };
