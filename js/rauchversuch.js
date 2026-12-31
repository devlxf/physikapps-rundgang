// Brownsche Bewegung in der Rauchkammer LEYBOLD 372 51 unter dem Mikroskop, Tisch vor Schrank 6 in A316. Aufbau nach Abb. 2 der Gerätekarte:
// Lampe mit Kondensor, Linse f = 50 mm, Spiegelglaskasten mit Kupfersulfat, Kammer auf dem Objekttisch. Rechnung: kernphysik.js.
import * as THREE from 'three';
import { werte, anzeige } from './laborplatz.js';
import { knopf, tasten } from './messgeraete.js';
import { leinwand } from './material.js';
import { seiten, reihe, tief, quer, kugel } from './nachbau.js';
import { zahl as n, klemm, schein } from './versuchsaufbau.js';
import { regler, wahl, um, achsen, Sammlungsplatz } from './sammlungsplatz.js';
import { lage } from './mechanikteile.js';
import { augenfeld } from './okular.js';
import { GERAEUSCH as Ton } from './ton.js';
import { RK, rauchkammer, sockel, linsenscheibe, lampengehaeuse, sulfatkasten } from './rauchgeraet.js';
import { diffusion, sinkgeschwindigkeit, gauss } from './kernphysik.js';
import { RAUCHKERN } from './kernauftraege.js';

const { PI, sin, cos, abs, min, max, exp, sqrt, hypot, random, floor } = Math, MX = -.2, KX = MX, KY = .118, KZ = .03, Y = KY + RK.platte + RK.h / 2, WEG = .3;     // Mikroskop, Kammer, Höhe des Lichts, Wendel bis Kammer
const A0 = [.15, .3, .6], TEXT = ['0,15 µm', '0,3 µm', '0,6 µm'], D = A0.map(a => diffusion(a)), SINK = A0.map(sinkgeschwindigkeit), FELD = [900, 620], ZAHL = 300, GRUPPE = 40, TAKT = 2, ENDE = 20;  // Halbmesser des Sehfelds bei Okular 10× und 15× in µm
const scharf = 63.4, breite = z => 330 + 55 * abs(z.linse - scharf), lichtstark = z => z.licht ? 330 / breite(z) : 0;
const teilchen = () => ({ x: (random() * 2 - 1) * 1100, y: (random() * 2 - 1) * 1100, h: (random() * 2 - 1) * 110, k: random() < .45 ? 0 : random() < .7 ? 1 : 2, f: random() * 7 });
const fleck = (() => { let c; return () => { if (c) return c; c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), v = g.createRadialGradient(32, 32, 0, 32, 32, 32); for (const [q, a] of [[0, 1], [.22, .92], [.45, .4], [.72, .1], [1, 0]]) v.addColorStop(q, `rgba(255,250,232,${a})`); g.fillStyle = v; g.fillRect(0, 0, 64, 64); return c; }; })();
// Blick ins Okular: helle Beugungsscheibchen auf dunklem Grund, scharf nur nahe der eingestellten Ebene
function okularbild(g, p) {
  const z = p.z, m = 604 / FELD[z.ok], L = lichtstark(z), B = breite(z), f = (z.fokus - 50) * 5; g.fillStyle = '#04060a'; g.fillRect(-640, -640, 1280, 1280); if (!L) return;
  const nebel = g.createLinearGradient(0, -B * m * 1.9, 0, B * m * 1.9), a = min(.75, .035 + .3 * max(0, z.rauch - .55) + .02 * z.rauch) * L; nebel.addColorStop(0, 'rgba(150,170,190,0)'); nebel.addColorStop(.5, `rgba(186,200,212,${a})`); nebel.addColorStop(1, 'rgba(150,170,190,0)'); g.fillStyle = nebel; g.fillRect(-640, -640, 1280, 1280);
  const punkt = (x, y, h, k, q = 1) => { const d = abs(h - f), hell = klemm([.7, 1.2, 2][k] * L * exp(-((y / B) ** 2)) * exp(-((h / 75) ** 2)) / (1 + (d / 26) ** 2) * q, 0, 1), r = (6.5 + [0, 2, 4.5][k] + d * .2) * (.55 + .45 * m); if (hell < .015) return; g.globalAlpha = hell; g.drawImage(fleck(), x * m - r, y * m - r, 2 * r, 2 * r); };
  g.globalCompositeOperation = 'lighter'; const N = min(p.R.length, floor(ZAHL * z.rauch)); for (let i = 0; i < N; i++) { const t = p.R[i]; punkt(t.x, t.y, t.h, t.k, .82 + .18 * sin(t.f)); }
  if (p.G.length) { const [t] = p.G; punkt(t.x, t.y, f, z.k, 1.3); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  if (p.G.length && z.spur) { g.strokeStyle = '#ffd23c'; g.lineWidth = 2; g.beginPath(); p.S.forEach(([x, y], i) => i ? g.lineTo(x * m, y * m) : g.moveTo(x * m, y * m)); g.lineTo(p.G[0].x * m, p.G[0].y * m); g.stroke(); g.fillStyle = '#ffd23c'; for (const [x, y] of p.S) { g.beginPath(); g.arc(x * m, y * m, 3.4, 0, 7); g.fill(); } }
  if (p.G.length) { // Lupe: das verfolgte Teilchen und sein Weg. Der Ausschnitt wächst mit der Spur
    const [q] = p.G, S = [...p.S, [q.x, q.y]], R = [40, 80, 160, 320, 640].find(v => v > 1.15 * max(...S.map(([x, y]) => hypot(x, y)))) || 1280, r = 165, X = 285, Y = -275, k = r / R;
    g.save(); g.beginPath(); g.arc(X, Y, r, 0, 7); g.fillStyle = '#070a10'; g.fill(); g.save(); g.clip(); if (z.spur) { g.strokeStyle = '#ffd23c'; g.lineWidth = 3; g.lineJoin = 'round'; g.beginPath(); S.forEach(([x, y], i) => i ? g.lineTo(X + x * k, Y + y * k) : g.moveTo(X + x * k, Y + y * k)); g.stroke(); g.fillStyle = '#ffd23c'; for (const [x, y] of p.S) { g.beginPath(); g.arc(X + x * k, Y + y * k, 6, 0, 7); g.fill(); } }
    g.globalAlpha = klemm(L * 1.4, 0, 1); g.drawImage(fleck(), X + q.x * k - 20, Y + q.y * k - 20, 40, 40); g.restore(); g.strokeStyle = '#8fa6bb'; g.lineWidth = 3; g.beginPath(); g.arc(X, Y, r, 0, 7); g.stroke(); g.fillStyle = 'rgba(214,226,238,.9)'; g.font = '24px Arial'; g.textAlign = 'center'; g.fillText('Lupe: ' + 2 * R + ' µm', X, Y + r + 28); g.restore();
  }
  g.strokeStyle = 'rgba(200,215,230,.5)'; g.fillStyle = 'rgba(214,226,238,.85)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-100 * m, 470); g.lineTo(100 * m, 470); for (const v of seiten) { g.moveTo(v * 100 * m, 462); g.lineTo(v * 100 * m, 478); } g.stroke(); g.font = '26px Arial'; g.textAlign = 'center'; g.fillText('200 µm', 0, 508);
}
// Spur eines Teilchens, vergrößert
function spurbild(g, p, h) {
  const S = [...p.S, ...(p.G.length ? [[p.G[0].x, p.G[0].y]] : [])], w = max(40, ...S.map(([x, y]) => max(abs(x), abs(y)) * 1.15)), R = [50, 100, 200, 400, 800].find(v => v >= w) || 1600, m = (h - 24) / 2 / R, X = x => 170 + x * m, V = y => h / 2 + 4 + y * m; g.fillStyle = '#101e30'; g.fillRect(0, 0, 340, h); g.strokeStyle = '#304259'; g.lineWidth = 1; g.beginPath(); for (let i = -4; i <= 4; i++) { const u = i * R / 4; g.moveTo(X(u), V(-R)); g.lineTo(X(u), V(R)); g.moveTo(X(-R), V(u)); g.lineTo(X(R), V(u)); } g.stroke();
  g.font = '11px sans-serif'; g.fillStyle = '#ccdae7'; g.textAlign = 'left'; g.fillText('Kästchen', 8, 16); g.fillText(n(R / 4, R / 4 % 1 ? 1 : 0) + ' µm', 8, 30); if (!S.length) return; g.strokeStyle = '#ffd23c'; g.lineWidth = 1.6; g.beginPath(); S.forEach(([x, y], i) => i ? g.lineTo(X(x), V(y)) : g.moveTo(X(x), V(y))); g.stroke(); g.fillStyle = '#ffd23c'; for (const [x, y] of p.S) { g.beginPath(); g.arc(X(x), V(y), 2.4, 0, 7); g.fill(); } const [x, y] = S[S.length - 1]; g.fillStyle = '#fff'; g.beginPath(); g.arc(X(x), V(y), 3.4, 0, 7); g.fill();
}
// Modell: viele kleine Moleküle stoßen ein großes Teilchen an
function molekuele(g, p, h) {
  const M = p.M ??= { b: { x: 170, y: h / 2, u: 0, v: 0 }, m: reihe(130).map(() => ({ x: random() * 340, y: random() * h, w: random() * 2 * PI, v: 2.2 + random() * 2.6 })) }, b = M.b, r = 24; let u = 0, v = 0; g.fillStyle = '#101e30'; g.fillRect(0, 0, 340, h);
  for (const q of M.m) { q.x += cos(q.w) * q.v; q.y += sin(q.w) * q.v; if (q.x < 0 || q.x > 340) { q.w = PI - q.w; q.x = klemm(q.x, 0, 340); } if (q.y < 0 || q.y > h) { q.w = -q.w; q.y = klemm(q.y, 0, h); } const dx = q.x - b.x, dy = q.y - b.y, d = hypot(dx, dy) || 1; if (d < r + 2) { const e = Math.atan2(dy, dx), an = cos(q.w - e); if (an < 0) { u += an * cos(e) * q.v; v += an * sin(e) * q.v; q.w = 2 * e + PI - q.w; } q.x = b.x + dx / d * (r + 2.2); q.y = b.y + dy / d * (r + 2.2); } g.fillStyle = '#7fc4ff'; g.beginPath(); g.arc(q.x, q.y, 2, 0, 7); g.fill(); }
  b.u = b.u * .93 + u * .09; b.v = b.v * .93 + v * .09; b.x = klemm(b.x + b.u, r, 340 - r); b.y = klemm(b.y + b.v, r, h - r); g.fillStyle = '#efe6cf'; g.beginPath(); g.arc(b.x, b.y, r, 0, 7); g.fill(); g.fillStyle = '#ccdae7'; g.font = '11px sans-serif'; g.textAlign = 'left'; g.fillText('Modell: Die Moleküle sieht man im Mikroskop nicht.', 8, h - 7); p.app.unruhe(200);
}
const blase = p => { const z = p.z; z.rauch = min(2.4, z.rauch + 1.3); z.stroem = 1; z.puff = .6; neu(p); Ton.zischt?.(.3, .12); p.app.unruhe(2500); }, neu = p => { p.G = []; p.S = []; p.Q = []; p.z.t = 0; p.z.mess = false; };
const verfolge = p => { const z = p.z; if (z.mess) { z.mess = false; return; } if (z.stroem > .04) p.melde('Die Luft in der Kammer strömt noch. Warte besser, bis alle Teilchen an ihrem Ort zittern.'); neu(p); p.G = reihe(GRUPPE).map(() => ({ x: 0, y: 0 })); p.S = [[0, 0]]; z.mess = true; }, mittel = p => p.G.reduce((a, t) => a + t.x * t.x + t.y * t.y, 0) / (p.G.length || 1);
const versuch = {
  strom: true, blick: [-.045, .13, .03, .93, .42, 0, .42], details: [[KX + .035, KY + .018, KZ, .17, .13, .12, .5], [KX, .27, 0, .1, .1]], blicke: ['Aufbau', 'Kammer', 'Okular'],
  wissen: 'Der Botaniker Robert Brown sah das Zittern 1827 an winzigen Teilchen in Wasser. Albert Einstein erklärte es 1905 mit den Stößen der Moleküle, Jean Perrin bestätigte die Rechnung mit Messungen. Die Rauchteilchen selbst sind zu klein, um ihre Form zu zeigen. Du siehst nur das Licht, das sie zur Seite streuen. Die Kupfersulfatlösung hält die Wärme der Lampe zurück, denn sonst strömt die Luft in der Kammer. Ausgewertet werden 40 gleich große Teilchen auf einmal.',
  start: { licht: false, linse: 80, fokus: 34, rauch: 0, stroem: 0, filter: true, ok: 0, k: 1, mess: false, spur: true, modell: false, t: 0, puff: 0 },
  felder: (p, z) => { p.R = reihe(floor(ZAHL * 2.4)).map(teilchen); p.M = null; neu(p); return [
    tasten(um(p, 'licht', 'Lampe einschalten', 'Lampe ausschalten', () => Ton.lampe()), knopf('Rauch einblasen', () => blase(p), true, () => z.rauch > 1.9)),
    regler(p, 'Abstand Linse zur Kammer', 'linse', 45, 90, .5, 'mm', 1), regler(p, 'Feintrieb des Mikroskops', 'fokus', 20, 80, .5, '', 1), wahl(p, 'Okular', 'ok', ['10×', '15×']), wahl(p, 'Halbmesser a der verfolgten Teilchen', 'k', TEXT, () => neu(p)),
    tasten(knopf(() => z.mess ? 'Anhalten' : 'Teilchen verfolgen', () => verfolge(p), true, () => !z.licht || z.rauch < .15), um(p, 'spur', 'Spur zeigen', 'Spur ausblenden')), tasten(um(p, 'filter', 'Kupfersulfat aufstellen', 'Kupfersulfat wegnehmen', () => neu(p)), um(p, 'modell', 'Modell zeigen', 'Modell ausblenden')),
    werte(['Luft in der Kammer', () => z.stroem > .3 ? 'strömt stark' : z.stroem > .04 ? 'strömt noch' : z.licht && !z.filter ? 'strömt durch die Wärme' : 'ruhig'], ['Rauch', () => z.rauch < .1 ? 'keiner' : z.rauch > .9 ? 'zu dicht' : 'gut'], ['Zeit t', () => n(z.t, 1) + ' s'], ['⟨s²⟩ von 40 Teilchen', () => p.G.length ? n(mittel(p), 0) + ' µm²' : ''], ['D = ⟨s²⟩ / (4 t)', () => p.G.length && z.t > .5 ? n(mittel(p) / 4 / z.t, 0) + ' µm²/s' : '']),
    anzeige('Blick ins Okular', 300, (g, b, h) => { g.fillStyle = '#030406'; g.fillRect(0, 0, 340, h); if (p.feld) g.drawImage(p.feld, 20, 0, 300, 300); }), anzeige('Spur eines Teilchens, alle 2 s ein Punkt', 200, g => z.modell ? molekuele(g, p, 200) : spurbild(g, p, 200)),
    anzeige('Mittlere quadratische Verschiebung', 160, g => { const top = [500, 1000, 2000, 4000, 8000, 12000, 16000].find(v => v > 4 * D[z.k] * ENDE * 1.25) || 20000, k = achsen(g, 160, [0, ENDE, 5, 0, 't in s'], [0, top, 4, 0, '⟨s²⟩ in µm²']); if (z.t >= ENDE - .01) k.linie(t => 4 * D[z.k] * t, '#5d7791'); for (const [t, q] of p.Q) k.punkt(t, min(top, q)); })]; },
  gesperrt: () => false, zeile: (z, p) => { const q = mittel(p); return [TEXT[z.k], n(z.t, 0), p.G.length ? n(q, 0) : '', p.G.length && z.t > .5 ? n(q / 4 / z.t, 0) : '']; },
  takt(z, dt, p) {
    z.stroem = z.stroem * exp(-dt / 5.5); if (z.stroem < .004) z.stroem = 0; z.rauch *= exp(-dt / (z.rauch > .9 ? 16 : 150)); z.puff = max(0, z.puff - dt); z.dreh = (z.dreh || .6) + dt * .13;
    const v = 520 * z.stroem ** 1.5 + (z.licht ? z.filter ? .5 : 38 : 0), vx = v * cos(z.dreh) * dt, vy = v * sin(z.dreh) * dt, W = A0.map((a, k) => sqrt(2 * D[k] * dt)); if (z.licht && z.rauch > .02) p.app.unruhe(200);
    for (const t of p.R) { t.x += vx + W[t.k] * gauss(); t.y += vy + W[t.k] * gauss(); t.h += W[t.k] * gauss() - SINK[t.k] * dt; t.f += dt * 3; for (const q of ['x', 'y']) if (abs(t[q]) > 1100) t[q] -= 2200 * Math.sign(t[q]); if (abs(t.h) > 110) t.h -= 220 * Math.sign(t.h); }
    if (z.mess) { const d = min(dt, ENDE - z.t), alt = floor(z.t / TAKT + 1e-6), w = sqrt(2 * D[z.k] * d); z.t += d; for (const t of p.G) { t.x += w * gauss() + v * cos(z.dreh) * d; t.y += w * gauss() + v * sin(z.dreh) * d; } if (floor(z.t / TAKT + 1e-6) > alt) { p.S.push([p.G[0].x, p.G[0].y]); p.Q.push([z.t, mittel(p)]); } if (z.t >= ENDE - 1e-6) z.mess = false; p.app.unruhe(200); }
  },
  bau(A, p) {
    A.teil('mikroskop', MX, 0, 0); A.leiste([.29, -.195, .04]); A.gruppe(s => { rauchkammer(s, false); for (const v of seiten) s.kasten('metall', .005, .0007, .034, v * .03, RK.platte + .0006, 0, 0, v * .3); }, KX, KY, KZ).rotation.y = PI / 2;
    const kasten = A.gruppe(sulfatkasten, KX + .034, KY, KZ), linse = A.gruppe(s => { linsenscheibe(s); }, 0, Y, KZ), fuss = A.gruppe(s => sockel(s, 0, 0, Y - .066), 0, 0, KZ), LX = KX + WEG - .035;
    A.gruppe(s => { lage(s, [LX, Y, KZ], [0, 0, 0], lampengehaeuse); sockel(s, LX + .06, KZ, Y - .024);
      s.kasten('rgHammer', .12, .075, .1, .29, .044, -.135).kasten('schwarz', .11, .064, .002, .29, .044, -.084).kasten('rot', .012, .018, .004, .255, .058, -.082); for (const a of seiten) { s.zyl(a > 0 ? 'rot' : 'schwarz', .005, .008, .29 + a * .02, .026, -.08, { ...tief, n: 18 }); for (const c of seiten) s.zyl('schwarz', .008, .007, .29 + a * .045, .0035, -.135 + c * .036, { n: 14 }); }
      // Schläuche: vorn zum Glasrohr mit dem glimmenden Räucherstäbchen und dem Gummiball, hinten mit Klemme verschlossen
      s.rohr('rgSchlauch', [[KX, Y, KZ + .0135], [KX, Y - .002, KZ + .035], [KX - .002, .09, KZ + .062], [KX - .012, .03, KZ + .08], [KX - .04, .0125, KZ + .1], [KX - .07, .0125, KZ + .104]], .0024, 14);
      s.zyl('rgRohr', .0085, .085, KX - .115, .0125, KZ + .104, { ...quer, n: 30, offen: true }).zyl('rgBall', .009, .01, KX - .073, .0125, KZ + .104, { ...quer, n: 24 }).zyl('rgBall', .009, .01, KX - .157, .0125, KZ + .104, { ...quer, n: 24 }).zyl('rgStab', .0012, .05, KX - .13, .0118, KZ + .104, { ...quer, n: 10 }).zyl('rgAsche', .0013, .006, KX - .102, .0118, KZ + .104, { ...quer, n: 10 });
      for (const a of [-.14, -.09]) s.kasten('holz', .008, .005, .03, KX + a, .0025, KZ + .104);
      s.rohr('rgSchlauch', [[KX, Y, KZ - .0135], [KX - .012, Y + .001, KZ - .034], [KX - .05, .11, KZ - .05], [KX - .085, .05, KZ - .06], [KX - .11, .006, KZ - .04], [KX - .14, .0035, KZ - .02]], .0024, 14).kasten('chrom', .006, .014, .012, KX - .125, .008, KZ - .03, 0, .5); });
    const ball = A.gruppe(s => { kugel(s, 'rgBall', .021, 0, 0, 0, 28); s.zyl('rgBall', .007, .02, .024, 0, 0, { ...quer, n: 20 }); }, KX - .192, .021, KZ + .104);
    for (const a of seiten) A.kabel(a > 0 ? 'rot' : 'schwarz', [.29 + a * .02, .026, -.075], [[.29 + a * .012, .008, -.03], [.27, .012, .02 + a * .005]], [LX + .128, Y + a * .008, KZ], .0018);
    const wendel = A.punkt(.05, '#ffe2a4', LX - .002, Y, KZ), fleckchen = A.punkt(.02, '#fff1c8', KX, Y, KZ); A.punkt(.008, '#ff7a2a', KX - .104, .0118, KZ + .104); const kegel = reihe(2).map(() => A.eben(new THREE.PlaneGeometry(1, 1).translate(.5, 0, 0), schein({ map: leinwand(8, 64, (g, b, h) => { const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, '#0000'); v.addColorStop(.5, '#fff'); v.addColorStop(1, '#0000'); g.fillStyle = v; g.fillRect(0, 0, b, h); }), color: '#fff0cc', opacity: .17, side: THREE.DoubleSide }), 0, Y, KZ));
    const wolke = A.eben(new THREE.PlaneGeometry(.03, .09).translate(0, .045, 0), schein({ map: leinwand(64, 128, (g, b, h) => { for (let i = 0; i < 60; i++) { const t = i / 60, x = b / 2 + sin(t * 9) * 9 * t, r = 4 + 12 * t; const v = g.createRadialGradient(x, h - t * h, 0, x, h - t * h, r); v.addColorStop(0, `rgba(255,255,255,${.12 * (1 - t)})`); v.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = v; g.fillRect(0, 0, b, h); } }), color: '#d8dde2', opacity: .5, side: THREE.DoubleSide }), KX - .104, .02, KZ + .104);
    A.klick([.07, .06, .06], [KX - .185, .026, KZ + .104], 'Rauch einblasen', () => blase(p)); A.klick([.13, .07, .07], [LX + .06, Y, KZ], () => p.z.licht ? 'Lampe ausschalten' : 'Lampe einschalten', () => { p.z.licht = !p.z.licht; Ton.lampe(); }); A.klick([.05, .06, .05], [MX, .3, .005], 'Ins Okular schauen', () => { p.nah = 2; p.app.geraeteplatz.passe(true); });
    A.zieh([.03, .12, .12], [0, 0, 0], 'Linse verschieben', { entlang: [1, 0, 0], beginn: () => p.z.linse, zieh: (d, v) => { p.z.linse = klemm(v + d * 1000, 45, 90); } }, linse);
    A.zeige = z => {
      const x = KX + z.linse / 1000; linse.position.x = fuss.position.x = x; kasten.visible = z.filter; wendel.visible = z.licht; fleckchen.visible = z.licht && z.rauch > .05; fleckchen.scale.setScalar(.014 + .012 * min(1, z.rauch)); ball.scale.setScalar(z.puff > 0 ? 1 - .22 * sin(PI * z.puff / .6) : 1); wolke.visible = z.rauch > .3 || z.puff > 0;
      kegel.forEach((q, i) => { q.visible = z.licht; const a = i ? x : KX + .012, b = i ? LX : x; q.position.x = a; q.scale.set(b - a, i ? .03 : .016, 1); }); augenfeld(p, g => okularbild(g, p));
    };
  }
};
const VERSUCHE = { rauchkammer: versuch };
export class Rauchplatz extends Sammlungsplatz {
  constructor(app) { super(app, 'rauchplatz', 'Rauchkammer', RAUCHKERN, [5.25, 18.95], .4, 'A316'); }
  get versuche() { return VERSUCHE; }
  blick() { return this.nah === 2 ? { ...this.ausschnitt(MX, .27, 0, .1, .1, PI, 1.07), auge: this.welt(MX, .363, -.03), okular: this.feld } : super.blick(); }
}
