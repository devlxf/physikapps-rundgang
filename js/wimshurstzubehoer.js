// Zubehör für die Wimshurst-Maschine (A313, Schrank 3): Papierbüschel, Glimmlampe am Pol, Kästchen mit Styroporkügelchen, Metallteller mit Ring und Kugel.
// Alle vier teilen sich die Maschine mit Kurbel, beweglichen Kugeln und Funken. Die Rechnungen stehen in schrankauftraege4.js, das Glockenspiel in ladungsversuche.js.
import * as THREE from 'three';
import { werte } from './laborplatz.js';
import { knopf, tasten } from './messgeraete.js';
import { INFLUENZ, kugel, ring, seiten, reihe, quer, tief } from './nachbau.js';
import { zahl as n, klemm, leuchten } from './versuchsaufbau.js';
import { neueMaterialien } from './material.js';
import { MODELLE } from './modelle.js';
import { GERAEUSCH } from './ton.js';
import { regler, um } from './sammlungsplatz.js';
import { ausruesten, blitz } from './schrankplatz.js';
import { ARM, armlage, naechsterLeiter, anlegen, WIM, HAGEL, TELLER, LAMPE, maschinenschritt, papierhebung, glimmseite, neueKuegelchen, hagelschritt, hagelstrom, tellerschritt, tellerladung, funkenspannung } from './schrankauftraege4.js';

const { PI, sin, cos, exp, min, max, abs, hypot, round, random } = Math, flach = PI / 2;
neueMaterialien({ wzStyropor: { color: '#fbfbf7', roughness: .9 }, wzKlar: { color: '#dfeaf0', roughness: .06, transparent: true, opacity: .16, depthWrite: false, side: THREE.DoubleSide, glanz: true }, wzKante: { color: '#c6d8e0', roughness: .15, transparent: true, opacity: .55 } });
export const ZUBEHOER = [['wimpapier', 'Papierbüschel'], ['wimglimm', 'Glimmlampe an einem Pol'], ['glockenspiel', 'Glockenspiel'], ['wimkugeln', 'Kästchen mit Styroporkügelchen'], ['wimteller', 'Metallteller mit Kugel']];
export const zubehoer = p => ({ art: 'liste', name: 'Zubehör an der Maschine', gruppen: [['Zubehör an der Maschine', ZUBEHOER]], lies: () => p.v.id, stelle: id => p.waehle(p.reihe.findIndex(v => v.id === id)) });

// ---------------------------------------------------------------- Die Maschine
const X = -.3, Z = -.04, POLE = seiten.map(v => [X + v * .155, .245, Z + .035]), GX = .22;
const START = { dreh: 0, w: 0, U: 0, spalt: 10, funk: 0, seit: 0, letzte: 0 };
const kurbel = (p, z, mehr = []) => [zubehoer(p), regler(p, 'Kurbel', 'dreh', 0, 2.5, .1, 'U/s', 1), tasten(knopf(() => z.dreh ? 'Kurbel anhalten' : 'Kurbeln', () => { z.dreh = z.dreh ? 0 : 1; }, true), knopf('Mit dem Bügel entladen', () => { if (z.U > 1) GERAEUSCH.funke(0, .6); z.U = 0; z.seit = 0; }), ...mehr), regler(p, 'Abstand der Kugeln', 'spalt', 4, 20, 1, 'mm')];
function drehe(z, dt, ab = 0) { // ein Bild der Maschine. ab: Strom durch das Zubehör in A
  let f = false; for (let t = 0; t < dt; t += .005) { const h = min(.005, dt - t); if (z.dreh || z.U > .5) z.seit += h; if (maschinenschritt(z, h, ab)) { f = true; z.letzte = z.seit; z.seit = 0; } } z.funk = max(0, z.funk - dt); if (f) { z.funk = .13; GERAEUSCH.funke(0, min(1, .35 + z.spalt * .04)); } return f;
}
function maschine(A, p) {
  A.teil('influenz', X, 0, Z, 0, 2); A.gruppe(s => { s.kasten('anthrazit', .31, .016, .009, X, .233, Z + .058); for (const v of seiten) { s.zyl('chrom', .004, .036, X + v * .155, .24, Z + .052, { rx: flach }); } });
  const sch = seiten.map(v => A.gruppe(s => INFLUENZ.scheibe(s, v), X, INFLUENZ.y, Z)), rad = A.gruppe(INFLUENZ.kurbel, X, .075, Z), F = blitz(A, '#d9ccff'); let alt = 0;
  const arme = seiten.map(v => A.gruppe(s => { s.zyl('metall', .003, .166, -v * .083, 0, 0, quer).zyl('schwarz', .006, .082, v * .041, 0, 0, quer); kugel(s, 'chrom', .012, -v * .166, 0, 0); }, X + v * .155, .24, Z + .068));
  A.zieh([.12, .14, .08], [0, 0, -.1], 'Kurbel schneller oder langsamer drehen', { entlang: [1, 0, 0], beginn: () => p.z.dreh, zieh: (d, v) => { p.z.dreh = round(klemm(v + d * 10, 0, 2.5) * 10) / 10; } }, rad, () => { p.z.dreh = p.z.dreh ? 0 : 1; });
  A.zieh([.13, .09, .07], [X, .33, Z + .07], 'Kugeln auseinanderziehen', { entlang: [1, 0, 0], beginn: () => p.z.spalt, zieh: (d, v) => { p.z.spalt = round(klemm(v + d * 200, 4, 20)); } });
  return (z, dt) => {
    const { a, y } = armlage(z.spalt), g = z.spalt / 2000; seiten.forEach((v, j) => { arme[j].rotation.z = -v * a; sch[j].rotation.z = v * z.w * 1.6; }); rad.rotation.z = z.w;
    if (z.funk && !alt) F.los([X - g, y, Z + .068], [X + g, y, Z + .068]); alt = z.funk; F.takt(dt);
  };
}
// Viele gleiche Teile auf einmal zeichnen: Form und Material kommen aus einem Muster
function schwarm(A, muster, anzahl, x, y, z) { const g = A.gruppe(muster), m = g.children[0], N = new THREE.InstancedMesh(m.geometry, m.material, anzahl), O = new THREE.Object3D(); g.removeFromParent(); N.raycast = () => {}; N.frustumCulled = false; N.position.set(x, y, z); N.renderOrder = m.renderOrder; A.g.add(N); return { O, setze(i) { O.updateMatrix(); N.setMatrixAt(i, O.matrix); }, fertig() { N.instanceMatrix.needsUpdate = true; } }; }
const isolierplatte = (s, x, z, b = .12, t = .12) => s.kasten('acryl', b, .012, t, x, .006, z);
// ---------------------------------------------------------------- Papierbüschel
const STREIFEN = 23, GLIEDER = 12, PY = .012;
const papier = {
  blick: [-.075, .21, 0, 1.12, .62, -.05, .12], details: [[GX, .22, .02, .46, .44, 0, .06], [X, .28, .03, .34, .26, 0, .05]], blicke: ['Aufbau', 'Papierbüschel', 'Kugeln'],
  wissen: 'Das Büschel ist mit einem Kabel an einer Kugel der Maschine angeschlossen. Streifen, Kabel und Leidener Flaschen haben hier zusammen 90 pF. Luft schlägt zwischen den Kugeln bei ungefähr 3 kV je Millimeter durch. Beim Funken bleibt ein kleiner Rest Ladung zurück. Die Maschine selbst sprüht bei hoher Spannung und schafft deshalb nicht jeden Abstand gleich schnell.',
  start: { ...START, hoch: 0, vh: 0 },
  felder: (p, z) => [...kurbel(p, z), werte(['Zeit seit dem Funken', () => n(z.seit, 1) + ' s'], ['zuletzt von Funke zu Funke', () => z.letzte ? n(z.letzte, 1) + ' s' : '–'])],
  takt(z, dt) { drehe(z, dt); for (let t = 0; t < dt; t += .004) { const h = min(.004, dt - t); z.vh += ((papierhebung(z.U) - z.hoch) * 75 - 9 * z.vh) * h; z.hoch += z.vh * h; } },
  zeile: z => [z.spalt, n(z.dreh, 1), z.letzte ? n(z.letzte, 1) : '–'],
  bau(A, p) {
    ausruesten(A); const M = maschine(A, p); A.gruppe(s => { isolierplatte(s, 0, 0); s.zyl('metall', .037, .007, 0, PY + .004, 0, { n: 32 }).zyl('metall', .002, .186, 0, PY + .1, 0); kugel(s, 'chrom', .008, 0, PY + .197, 0); s.zyl('rot', .0045, .016, -.026, PY + .014, .014, { n: 14 }); }, GX, 0, 0);
    A.kabel('rot', POLE[1], [[X + .24, .2, .08], [.06, .01, .1]], [GX - .026, PY + .026, .014]);
    const N = schwarm(A, s => s.dazu('papier', new THREE.BoxGeometry(.006, .0126, .00055), 0, 0, 0), STREIFEN * GLIEDER, GX, PY, 0), L = .012, alt = reihe(STREIFEN).map(() => 0), lag = reihe(STREIFEN).map(i => 10 + 9 * abs(sin(i * 5.3)));
    N.O.rotation.order = 'YXZ';
    A.zeige = (z, dt) => {
      M(z, dt); const zeit = p.zeit;
      for (let i = 0; i < STREIFEN; i++) {
        alt[i] += (z.hoch - alt[i]) * (dt ? 1 - exp(-dt * lag[i]) : 1); const h = klemm(alt[i] + .025 * sin(zeit * (5 + i % 4) + i) * min(1, z.hoch * 3), -.05, 1.08), a = 2 * PI * i / STREIFEN; let x = 0, y = .196;
        for (let j = 0; j < GLIEDER; j++) { const b0 = 2.92 - .3 * sin(i * 7) - .8 * exp(-j), b1 = .96 + .6 * sin(i * 7) + .038 * j, b = b0 + (b1 - b0) * h, dx = L * sin(b), dy = L * cos(b); N.O.position.set((x + dx / 2) * sin(a), y + dy / 2, (x + dx / 2) * cos(a)); N.O.rotation.set(b, a, 0); N.setze(i * GLIEDER + j); x += dx; y += dy; }
      }
      N.fertig();
    };
  }
};
// ---------------------------------------------------------------- Glimmlampe an einem Pol
const LX = .2, LZ = .08, RUHE = [.06, .04], TIPP = [0, -.143 * sin(.5), .143 * cos(.5)], ZARM = Z + .068; // die Stäbe mit den Funkenkugeln liegen etwas vor den Polen
const lampenziel = ({ i, teil }, spalt) => { const v = i ? 1 : -1, K = armlage(spalt); return teil === 'pol' ? [X + v * (ARM.x + ARM.pol + ARM.spitze + 1e-4), ARM.y] : [X + v * K.x, K.y - ARM.kugel - ARM.spitze - 1e-4]; };
function lupe(g, z) { // vergrößerter Blick auf die beiden Elektroden
  g.fillStyle = '#132232'; g.fillRect(0, 0, 340, 84); g.fillStyle = '#243a50'; g.strokeStyle = '#8197ac'; g.lineWidth = 1.5; g.beginPath(); g.roundRect(106, 12, 128, 46, 23); g.fill(); g.stroke(); g.font = '12px Arial'; g.textAlign = 'center';
  seiten.forEach((v, i) => { const k = z.seite === i ? max(z.blitz ? z.hell * min(1, z.blitz * 9) : 0, z.glimm) : 0, x = 170 + v * 13; g.fillStyle = i ? '#4c84d8' : '#e0424f'; g.fillRect(i ? 234 : 36, 33, 70, 4); g.fillStyle = '#b5c3cb'; g.fillRect(i ? x : 106, 33, i ? 234 - x : x - 106, 4); if (k > .02) { g.save(); g.globalAlpha = min(1, .35 + k); g.shadowColor = '#ff6c17'; g.shadowBlur = 20; g.fillStyle = '#ffae48'; g.fillRect(x - 8, 19, 16, 32); g.restore(); } g.fillStyle = k > .02 ? '#fff4c0' : '#d5dde2'; g.fillRect(x - 4, 22, 8, 26); g.fillStyle = '#ccdae7'; g.fillText(i ? 'blaues Kabel, Erde' : 'rotes Kabel', i ? 272 : 68, 76); });
}
const lampe = {
  blick: [-.075, .2, 0, 1.12, .62, -.05, .12], details: [[LX, .05, LZ, .24, .16, 0, .2], [X, .27, .03, .44, .3, 0, .05]], blicke: ['Aufbau', 'Glimmlampe', 'Pole der Maschine'],
  wissen: 'Die eine Seite der Lampe hängt am Kabel mit dem roten Griff, die andere ist über das blaue Kabel geerdet. Jeder Pol ist über einen Metallstab mit seiner Funkenkugel verbunden, das Kabel lässt sich an allen drei Stellen anlegen. Hältst du es dicht davor, springen kleine Funken und die Lampe blitzt hell. Berührst du das Metall, fließt die Ladung ständig ab und die Lampe glimmt schwach. Leuchtdauer und Helligkeit sind vergrößert.',
  start: { ...START, vz: 0, ding: '', ort: [...RUHE], ziel: null, blitz: 0, glimm: 0, seite: -1, sprung: 0, letzteSeite: -1, an: null },
  felder: (p, z) => [{ art: 'bild', name: 'Glimmlampe, vergrößert', b: 340, h: 84, zeichne: g => lupe(g, z) }, ...kurbel(p, z, [knopf('Entladen und neu anfangen', () => { z.U = 0; z.dreh = 0; z.vz = random() < .5 ? -1 : 1; z.letzteSeite = -1; })]), tasten(...[['An den linken Pol', 0, 'pol'], ['An den rechten Pol', 1, 'pol'], ['An die linke Funkenkugel', 0, 'kugel'], ['An die rechte Funkenkugel', 1, 'kugel']].map(([t, i, teil]) => knopf(t, () => { z.ding = 'kabel'; z.ziel = { i, teil }; }, true)), knopf('Weglegen', () => { z.ziel = null; z.ding = ''; }))],
  takt(z, dt) {
    if (!z.vz) z.vz = random() < .5 ? -1 : 1; if (z.ziel && z.ding) { const q = lampenziel(z.ziel, z.spalt), u = q[0] - z.ort[0], v = q[1] - z.ort[1], d = hypot(u, v), s = .6 * dt; z.ort = d <= s ? q : [z.ort[0] + u / d * s, z.ort[1] + v / d * s]; }
    if (z.ding) { const q = anlegen(z.ort[0] - X, z.ort[1], z.spalt); z.ort = [q[0] + X, q[1]]; }
    drehe(z, dt); z.blitz = max(0, z.blitz - dt); z.sprung = max(0, z.sprung - dt); z.glimm = 0; z.bei = -1; if (!z.ding) { if (!z.blitz) z.seite = -1; return; }
    const L = naechsterLeiter(z.ort[0] - X, z.ort[1], z.spalt), i = L.i, mm = max(0, L.d - ARM.spitze - .0005) * 1000, vorz = (i ? -1 : 1) * z.vz; z.an = L; if (mm < 40) z.bei = i; // Pol, Stab und Funkenkugel einer Seite sind leitend verbunden
    if (z.U / 2 > max(LAMPE.U, funkenspannung(mm))) { if (z.U > 1.2) { z.blitz = .17; z.hell = min(1, .45 + z.U / 25); GERAEUSCH.funke(0, min(.4, .05 + z.U / 60)); if (mm > 0) z.sprung = .1; } z.U = min(z.U, .2); z.seite = glimmseite(vorz); z.letzteSeite = z.seite; z.wo = i; }
    if (mm === 0 && z.dreh > 0) { z.glimm = .3 + .12 * random(); z.seite = glimmseite(vorz); } else if (!z.blitz) z.seite = -1;
  },
  zeile: z => [z.letzteSeite < 0 ? '–' : z.wo ? 'rechts' : 'links', z.letzteSeite < 0 ? 'keine' : z.letzteSeite ? 'am blauen Kabel' : 'am roten Kabel'],
  bau(A, p) {
    ausruesten(A); const M = maschine(A, p); A.teil('glimmlampe', LX, 0, LZ);
    const G = A.gruppe(s => { const B = s.basis; s.basis = B.clone().multiply(new THREE.Matrix4().makeRotationX(.5)); s.zyl('chrom', .002, .034, 0, 0, .017, { ...tief, n: 12 }).zyl('rot', .0075, .11, 0, 0, .088, { ...tief, n: 20 }); ring(s, 'schwarz', .008, .002, 0, 0, .036); s.basis = B; kugel(s, 'chrom', .003, 0, 0, 0, 12); }), leit = A.schnur('rot'), ziel = new THREE.Vector3(), F = blitz(A, '#d9ccff'); let alt = 0;
    A.kabel('blau', [LX + .036, .049, LZ], [[LX + .1, .05, LZ + .03], [LX + .2, .008, LZ + .1]], [.46, .016, .21]); A.gruppe(s => s.kasten('chrom', .012, .01, .034, .46, .012, .235).kasten('blau', .014, .011, .02, .46, .013, .222)); // Krokodilklemme an der geerdeten Metallplatte
    A.halte([.06, .1, .17], [0, -.03, .07], 'Kabel an die Maschine halten', { ebene: ZARM, beginn: () => { const z = p.z; if (!z.ding) { z.ding = 'kabel'; z.ort = [...RUHE]; } z.ziel = null; }, zieh: o => { const q = anlegen(klemm(o[0], -.52, .4) - X, klemm(o[1], .03, .5), p.z.spalt); p.z.ort = [q[0] + X, q[1]]; }, lass: () => { const z = p.z; if (z.bei < 0) z.ding = ''; } }, G);
    const glut = seiten.map(v => { const l = A.eben(new THREE.CylinderGeometry(.0065, .0065, .011, 20), leuchten({ color: 0xff9f34, transparent: true, opacity: 1 }), LX + v * .0075, .028, LZ), h = A.punkt(.055, 0xff6214, LX + v * .009, .03, LZ + .004); l.rotation.z = flach; return { l, h }; });
    A.zeige = (z, dt) => {
      M(z, dt); if (z.ding) ziel.set(z.ort[0], z.ort[1], z.an?.teil === 'pol' ? POLE[0][2] : ZARM); else ziel.set(RUHE[0], .075, .15); G.position.lerp(ziel, dt ? 1 - exp(-dt * (z.ding ? 20 : 7)) : 1); const e = G.position, E = [e.x + TIPP[0], e.y + TIPP[1], e.z + TIPP[2]];
      leit([LX - .036, .049, LZ], [LX - .09, .06, LZ + .05], [(E[0] + LX - .05) / 2, max(.008, E[1] * .25), .2], [E[0], max(.006, E[1] - .03), E[2] + .04], E);
      glut.forEach(({ l, h }, i) => { const k = z.seite === i ? max(z.blitz ? z.hell * min(1, z.blitz * 9) : 0, z.glimm) : 0; l.visible = h.visible = k > .02; l.material.opacity = min(1, .35 + k); h.material.opacity = k; h.scale.setScalar(.055 * (.5 + k)); });
      if (z.sprung && !alt && z.an) { const q = z.an, x = z.ort[0] - X - q.x, y = z.ort[1] - q.y, d = hypot(x, y) || 1, t = q.teil === 'pol' ? POLE[0][2] : ZARM; F.los([X + q.x + x / d * q.r, q.y + y / d * q.r, t], [z.ort[0], z.ort[1], t]); } alt = z.sprung; F.takt(dt);
    };
  }
};
// ---------------------------------------------------------------- Kästchen mit Styroporkügelchen
const KN = 110, KY = .032;
const hagel = {
  blick: [-.075, .2, 0, 1.12, .62, -.05, .12], details: [[GX, .075, .02, .3, .2, 0, .1]], blicke: ['Aufbau', 'Kästchen'],
  wissen: 'Boden und Deckel des Kästchens sind aus Metall und hängen an den beiden Polen, die Wände sind durchsichtig und isolieren. Ein Kügelchen hat ungefähr 5 mm Durchmesser und wiegt nur etwas mehr als ein Millionstel Kilogramm. Nicht alle nehmen gleich viel Ladung auf. Die Luft bremst sie stark.',
  start: { ...START, K: null, strom: 0, takt: 0 },
  felder: (p, z) => [...kurbel(p, z), tasten(knopf('Kästchen schütteln', () => { z.K = neueKuegelchen(KN); }))],
  takt(z, dt) {
    z.K ||= neueKuegelchen(KN); drehe(z, dt, z.strom); let auf = 0; for (let t = 0; t < dt; t += .001) auf += hagelschritt(z.K, z.U, min(.001, dt - t)); z.strom += (hagelstrom(auf, z.U, dt) - z.strom) * (1 - exp(-dt * 8)); z.takt += auf; if (auf && random() < dt * 14) GERAEUSCH.tick(.06);
  },
  zeile: z => [n(z.dreh, 1), '', ''],
  bau(A, p) {
    ausruesten(A); const M = maschine(A, p), { b, t, h } = HAGEL;
    A.gruppe(s => {
      for (const u of seiten) for (const v of seiten) s.zyl('acryl', .006, KY - .003, u * (b / 2 - .012), (KY - .003) / 2, v * (t / 2 - .012), { n: 16 }); s.kasten('alublank', b + .012, .003, t + .012, 0, KY - .0015, 0).kasten('alublank', b + .012, .003, t + .012, 0, KY + h + .0015, 0);
      for (const u of seiten) s.kasten('wzKlar', .002, h, t + .004, u * (b / 2 + .001), KY + h / 2, 0).kasten('wzKlar', b + .004, h, .002, 0, KY + h / 2, u * (t / 2 + .001)); for (const u of seiten) for (const v of seiten) s.kasten('wzKante', .0026, h, .0026, u * (b / 2 + .001), KY + h / 2, v * (t / 2 + .001));
      s.zyl('rot', .0048, .018, -b / 2 + .01, KY + h + .011, .02, { n: 16 }).kasten('alublank', .022, .003, .018, b / 2 + .014, KY - .0015, .02).zyl('blau', .0048, .018, b / 2 + .017, KY + .008, .02, { n: 16 });
    }, GX, 0, 0);
    A.kabel('rot', POLE[1], [[X + .24, .27, .03], [.06, .2, .03]], [GX - b / 2 + .01, KY + h + .022, .02]); A.kabel('blau', POLE[0], [[X - .215, .16, .06], [X - .19, .008, .14], [-.1, .006, .17], [GX, .006, .14], [GX + .13, .02, .09]], [GX + b / 2 + .017, KY + .02, .02]);
    const N = schwarm(A, s => kugel(s, 'wzStyropor', HAGEL.r, 0, 0, 0, 12), KN, GX, KY, 0);
    A.zeige = (z, dt) => { M(z, dt); (z.K ||= neueKuegelchen(KN)).forEach((k, i) => { N.O.position.set(k.x, k.y, k.z); N.O.scale.setScalar(.8 + k.k * .25); N.setze(i); }); N.fertig(); };
  }
};
// ---------------------------------------------------------------- Metallteller mit Ring und Kugel
const TY = .052;
const teller = {
  blick: [-.075, .2, 0, 1.12, .62, -.05, .16], details: [[GX, .07, .02, .34, .24, 0, .55], [GX, .07, .02, .34, .24, 0, 1.3]], blicke: ['Aufbau', 'Teller', 'Von oben'],
  wissen: 'Der Teller steht auf einem isolierenden Fuß, der Metallring liegt auf kleinen Isolatoren über seinem Rand. Teller und Ring hängen an verschiedenen Polen. Die leichte Kugel hat eine dünne leitende Schicht. Deshalb lädt der Teller sie nur nach und nach um, der Ring dagegen auf einen Schlag.',
  start: { ...START, k: { x: .035, z: .02, u: 0, w: 0, q: 0 }, uhr: -1, n: 0, erg: 0, kl: 0 },
  felder: (p, z) => [...kurbel(p, z), tasten(knopf('Kugel anstoßen', () => { const a = random() * 2 * PI; z.k.u += .3 * cos(a); z.k.w += .3 * sin(a); }), knopf(() => z.uhr >= 0 ? 'Zählt …' : 'Berührungen 10 s zählen', () => { z.uhr = 0; z.n = 0; }, false, () => z.uhr >= 0)), werte(['Stoppuhr', () => z.uhr >= 0 ? n(z.uhr, 1) + ' s' : '10,0 s'], ['Berührungen', () => z.uhr >= 0 ? z.n : z.erg])],
  takt(z, dt) {
    drehe(z, dt); let b = 0; for (let t = 0; t < dt; t += .001) if (tellerschritt(z.k, z.U, min(.001, dt - t))) { b++; z.U = max(0, z.U - 2 * tellerladung(z.U) / WIM.C / 1000); }
    if (b) { GERAEUSCH.tick(.4); if (z.U > 3) z.kl = .09; if (z.uhr >= 0) z.n += b; } z.kl = max(0, z.kl - dt); if (z.uhr >= 0) { z.uhr += dt; if (z.uhr >= 10) { z.uhr = -1; z.erg = z.n; } }
  },
  zeile: z => [n(z.dreh, 1), z.uhr >= 0 ? 'läuft' : z.erg], gesperrt: z => z.uhr >= 0,
  bau(A, p) {
    ausruesten(A); const M = maschine(A, p), R = TELLER.R, r = TELLER.r;
    A.gruppe(s => {
      s.zyl('spGrauguss', .05, .01, 0, .005, 0, { n: 40 }).zyl('acryl', .011, TY - .012, 0, TY / 2 + .002, 0, { n: 24 }); s.dazu('alublank', new THREE.LatheGeometry([[.0005, -.004], [R + .012, -.004], [R + .016, -.001], [R + .016, .002], [R + .013, .002], [R + .011, 0], [.0005, 0]].map(q => new THREE.Vector2(...q)), 72), 0, TY, 0);
      ring(s, 'chrom', R + .003, .003, 0, TY + r, 0, flach); for (const i of reihe(4)) { const a = i * flach + .6; s.zyl('acryl', .0035, r, (R + .006) * cos(a), TY + r / 2, (R + .006) * sin(a), { n: 12 }); }
      s.zyl('rot', .0046, .018, -R - .006, TY - .012, .03, { n: 14 }).kasten('chrom', .016, .003, .008, -R + .002, TY - .006, .03); s.kasten('chrom', .014, .003, .008, R + .01, TY + r, .0).zyl('blau', .0046, .018, R + .018, TY + r + .006, 0, { n: 14 });
    }, GX, 0, 0);
    A.kabel('rot', POLE[1], [[X + .225, .16, .06], [X + .24, .012, .1], [.03, .008, .1]], [GX - R - .006, TY - .02, .03]); A.kabel('blau', POLE[0], [[X - .215, .16, .06], [X - .19, .008, .16], [-.1, .006, .2], [GX, .006, .2], [GX + .19, .02, .12]], [GX + R + .018, TY + r + .017, 0]);
    const K = A.gruppe(s => kugel(s, 'alublank', r, 0, 0, 0, 30)), F = blitz(A, '#d9ccff'); let alt = 0; A.klick([.05, .05, .05], [0, 0, 0], 'Kugel anstoßen', () => { const a = random() * 2 * PI; p.z.k.u += .3 * cos(a); p.z.k.w += .3 * sin(a); }, null, K);
    A.zeige = (z, dt) => { M(z, dt); const k = z.k; K.position.set(GX + k.x, TY + r, k.z); if (z.kl && !alt) { const d = hypot(k.x, k.z) || 1; F.los([GX + k.x / d * (R - .003), TY + r + .004, k.z / d * (R - .003)], [GX + k.x / d * (R + .003), TY + r, k.z / d * (R + .003)]); } alt = z.kl; F.takt(dt); };
  }
};
export const ZUBEHOERVERSUCHE = { wimpapier: papier, wimglimm: lampe, wimkugeln: hagel, wimteller: teller };
