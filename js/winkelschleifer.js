// Winkelschleifer an der Eisenstange, vorgeführt von der Figur aus prandtlperson.js in A316 (nach dem Video zur Kreisbewegung).
// Ein Stativ ist am Tisch festgeklemmt, daran waagerecht eine Eisenstange, die von hinten bis an die Scheibe reicht. Wo sie
// die Scheibe berührt, reißt diese glühende Späne ab. Die Figur steht links, die Berührstelle liegt immer so, dass die Funken
// nach rechts, nach oben oder nach unten fliegen, nie zu ihr hin. Sie fliegen mit der Bahngeschwindigkeit des Scheibenrands geradeaus weiter, also entlang der Tangente.
// Späne, Lebensdauer und Luftwiderstand sind angenommen, ebenso Marke und Maße des Geräts (übliche 125-mm-Scheibe).
import * as THREE from 'three';
import { leinwand, neueMaterialien } from './material.js';
import { MODELLE } from './modelle.js';
import { bild, schrift, strich, seiten, reihe, tief, quer } from './nachbau.js';
import { knopf, tasten } from './messgeraete.js';
import { werkbank, klemm, weich, front, holeFigur } from './versuchsaufbau.js';
import { Bodenplatz } from './bodenplatz.js';
import { doppelmuffe } from './mechanikteile.js';
import { baueArt } from './moebel.js';
import { person, aermel, hand, stehbeine, fotosBereit } from './prandtlperson.js';
import { schulter, oberarm, unterarm, handlaenge } from './drehimpuls.js';
import { verdunkle } from './licht.js';
import { RAEUME } from './plan.js';
import { GERAEUSCH as Ton, summen, fliessen } from './ton.js';

const { PI, sin, cos, abs, hypot, max, min, sqrt, exp, random, floor } = Math, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), OBEN = V(0, 1, 0);
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_winkelschleifer.mjs benutzt)
export const FL = { d: .125, g: 9.81, zeitlupe: 400, stellen: [-PI / 2, 0, PI] }; // Scheibendurchmesser; Berührstelle als Winkel um die Achse: unten, rechts, links
export const rand = n => PI * FL.d * n / 60;                                    // Bahngeschwindigkeit des Rands bei n Umdrehungen je Minute
export const tangente = a => [-Math.sin(a), Math.cos(a)];                       // Die Scheibe dreht sich von vorn gesehen gegen den Uhrzeigersinn
export const bremsweg = durchmesser => 4 * 7800 * durchmesser / (3 * 1.2 * 1.1); // Strecke, auf der die Luft einen Span auf 1/e abbremst, Stahlkugel mit c_w = 1,1
export function spanSchritt(q, dt) { // q: { p: [x, y, z], v: [x, y, z], L }, Luftwiderstand ~ v², danach die Erdanziehung
  const v = Math.hypot(...q.v) || 1e-9, k = 1 + v * dt / q.L, weg = q.L * Math.log(k); for (let i = 0; i < 3; i++) { q.p[i] += q.v[i] / v * weg; q.v[i] /= k; } q.v[1] -= FL.g * dt; q.p[1] -= FL.g * dt * dt / 2; return q;
}

// ---------------------------------------------------------------- Teile
const TISCH = [.8, .6], TY = .76, D = V(.1, 1.07, .58), R = FL.d / 2, SX = .372, ORT = { x: 5.75, z: 15.95 }, BODY = -.052, KIPP = -PI * 3 / 4, STAB = V(D.x + .2, 0, .317), HALT = STAB.z + .026; // Vor den Stuhlstapeln an der Wand. Mitte der Scheibe vor dem Tisch; KIPP: Neigung des Gehäuses, nach links unten; STAB: Stativstange an der vorderen Tischkante, HALT: Ebene der Querstange
neueMaterialien({
  flexscheibe: { map: () => leinwand(512, 512, (g, b) => { g.fillStyle = '#3b3431'; g.fillRect(0, 0, b, b); for (let i = 0; i < 9000; i++) { g.fillStyle = ['#544a45', '#2a2523', '#6b5f57'][i % 3]; g.fillRect((i * 97.13) % b, (i * 53.77) % b, 2, 2); } g.save(); g.translate(256, 256); g.fillStyle = '#d9d4c4'; g.beginPath(); g.arc(0, 0, 150, 0, 7); g.arc(0, 0, 62, 0, 7, true); g.fill(); g.fillStyle = '#c4312a'; g.beginPath(); g.arc(0, 0, 150, -.5, .5); g.arc(0, 0, 62, .5, -.5, true); g.fill(); schrift(g, 'STAHL', 0, -106, 44, '#1c1c1c', 800); schrift(g, 'Ø 125 mm', 0, 106, 34, '#1c1c1c', 700); g.restore(); }), roughness: .95 },
  flexwisch: { color: '#4d443f', roughness: .95 }, flexgrau: { color: '#8d9297', roughness: .4, metalness: .75 }, flexhaus: { color: '#23272b', roughness: .55 }, flexgummi: { color: '#121314', roughness: .9 },
  haube: { color: '#6f757a', roughness: .42, metalness: .7, side: THREE.DoubleSide }, eisenstange: { color: '#7a7c7e', roughness: .5, metalness: .8 }, vermutung: { color: '#2aa9ff', roughness: .5, emissive: '#1470b8', emissiveIntensity: .8 },
  brillenglas: { color: '#e9f4f6', roughness: .04, transparent: true, opacity: .2, depthWrite: false, side: THREE.DoubleSide }, brillenrand: { color: '#39434b', roughness: .4 },
  flexkarton: front(760, 260, '#f1862a', [['Winkelschleifer', 30, 62, 62, '#ffffff', 800, 'left'], ['mit Schleifscheibe für Stahl', 32, 112, 30, '#ffffff', 600, 'left'], ['Nur für die Vorführung durch die Lehrkraft', 32, 226, 25, '#4a2407', 600, 'left']], (g, b, h) => {
    g.fillStyle = '#fbe9d6'; g.fillRect(0, h - 66, b, 66); g.fillStyle = '#23272b'; g.fillRect(560, 128, 150, 30); g.fillStyle = '#8d9297'; g.beginPath(); g.arc(545, 143, 24, 0, 7); g.fill(); g.fillStyle = '#4d443f'; g.beginPath(); g.arc(520, 150, 40, 0, 7); g.fill(); g.strokeStyle = '#ffe28a'; g.lineWidth = 4; for (const [x, y] of [[440, 186], [452, 192], [430, 178]]) strich(g, 520, 190, x, y); }),
});
export function flexkarton(s, offen = 0) { // 30 cm × 13 cm × 12 cm
  s.kasten('kork', .3, offen ? .12 : .126, .12, 0, offen ? .06 : .063, 0); for (const v of seiten) bild(s, 'flexkarton', .298, .102, 0, .063, v * .0603, 0, v < 0 ? PI : 0); if (!offen) { s.kasten('papier', .302, .0008, .03, 0, .1264, 0); return; }
  s.kasten('schwarz', .28, .001, .1, 0, .1203, 0).kasten('kork', .3, .002, .07, 0, .148, -.085, -.75); for (const v of seiten) s.kasten('kork', .05, .002, .115, v * .165, .132, 0, 0, 0, v * .5);
}
MODELLE.flexkarton = { baue: s => flexkarton(s), blick: 1.2, schatten: [.4] };
MODELLE.flexplatz = { baue: s => baueArt(s, { b: TISCH[0], t: TISCH[1] }, s.raum, null, 'rolltisch'), schatten: [.4] };
// Ursprung in der Mitte der Scheibe, ihre Achse zeigt nach vorn (+z), das Gehäuse liegt dahinter und reicht nach rechts (+x)
function schleifer(s) {
  s.zyl('flexgrau', .025, .05, 0, 0, BODY + .004, { ...tief, n: 36 }).zyl('flexgrau', .012, .03, 0, 0, -.014, { ...tief, n: 24 }).kasten('flexgrau', .05, .046, .044, .026, 0, BODY).zyl('flexhaus', .031, .012, .054, 0, BODY, { ...quer, n: 36 });
  s.zyl('flexhaus', .031, .11, .112, 0, BODY, { ...quer, r2: .028, n: 36 }).zyl('flexgummi', .0285, .006, .168, 0, BODY, { ...quer, n: 30 }).zyl('flexhaus', .0215, .13, .234, 0, BODY, { ...quer, r2: .023, n: 30 }).zyl('flexgummi', .025, .012, .304, 0, BODY, { ...quer, n: 30 }).zyl('flexgummi', .0065, .035, .325, 0, BODY, { ...quer, r2: .0045, n: 16 });
  for (const v of reihe(6)) s.kasten('flexgummi', .003, .03, .004, .078 + v * .009, 0, BODY + .0295); s.kasten('ledrot', .026, .008, .012, .15, .029, BODY);
  s.zyl('metall', .006, .02, .004, -.034, BODY, { n: 14 }).zyl('flexgummi', .017, .008, .004, -.046, BODY, { n: 26 }).zyl('flexgummi', .0125, .1, .004, -.1, BODY, { r2: .0135, n: 26 }).zyl('flexgummi', .017, .008, .004, -.152, BODY, { n: 26 }); // Zusatzgriff, auf der linken Seite eingeschraubt
}
// Schutzhaube: Sie lässt sich drehen und deckt 144° ab, hier von 0 an gegen den Uhrzeigersinn
function schutzhaube(s) {
  s.dazu('haube', new THREE.CylinderGeometry(.0695, .0695, .03, 48, 1, true, PI / 2, PI * .8).rotateX(PI / 2), 0, 0, -.006).dazu('haube', new THREE.RingGeometry(.02, .0695, 48, 1, 0, PI * .8), 0, 0, -.0205);
}
const scheibe = (s, wisch) => { s.zyl('flexwisch', R, .004, 0, 0, 0, { ...tief, n: 72 }); if (!wisch) s.dazu('flexscheibe', new THREE.CircleGeometry(R - .0004, 72), 0, 0, .00215); s.zyl('metall', .0135, .006, 0, 0, .004, { ...tief, n: 6 }).zyl('chrom', .006, .009, 0, 0, .005, { ...tief, n: 20 }); };
function schutzbrille(s) { // vor den Augen der Figur, Maße aus dem Netz des Kopfes
  const g = new THREE.CylinderGeometry(1, 1, .05, 40, 1, true, -1.32, 2.64).scale(.087, 1, .112); s.dazu('brillenglas', g, 0, 1.382, .062);
  for (const [y, r] of [[1.408, .0024], [1.357, .0016]]) s.rohr('brillenrand', reihe(15).map(i => { const a = -1.32 + i * 2.64 / 14; return [.087 * sin(a), y - (y < 1.4 ? .006 * cos(a * 3) : 0), .062 + .112 * cos(a)]; }), r, 8);
  for (const v of seiten) s.rohr('brillenrand', [[v * .0845, 1.404, .09], [v * .094, 1.404, .055], [v * .099, 1.406, .015]], .0026, 8);
}
function klemmstativ(s) { // Tischklemme mit Stativstange an der rechten Tischkante
  s.zyl('chrom', .008, .62, SX + .045, TY + .27, -.034, { n: 26 }).kasten('hammer', .05, .034, .04, SX + .045, TY + .012, -.034).kasten('hammer', .016, .13, .04, SX + .043, TY - .05, -.034).kasten('hammer', .075, .018, .04, SX + .012, TY - .108, -.034).kasten('hammer', .06, .012, .04, SX, TY + .006, -.034).zyl('metall', .006, .07, SX - .005, TY - .085, -.034, { n: 14 }).zyl('metall', .014, .005, SX - .005, TY - .05, -.034, { n: 22 }).kasten('messing', .04, .012, .005, SX - .005, TY - .124, -.034);
}
// Arm der Figur: griff und daumen (Richtung der umfassten Stange) sind vorgegeben, der Ellenbogen weicht nach aus aus
export function arm(W, mensch, v, S, aus) {
  const o = W.gruppe(s => aermel(s, oberarm, true), ...S.toArray(), mensch), u = W.gruppe(s => aermel(s, unterarm, false), 0, 0, 0, mensch), h = W.gruppe(s => hand(s, v, 0), 0, 0, 0, mensch), r = V(), q = V(), k = V(), d = V(), e = V(), w = V(), M = new THREE.Matrix4();
  return (P, daumen) => {
    q.copy(daumen).normalize().multiplyScalar(-v); r.subVectors(P, S).normalize(); r.addScaledVector(q, -r.dot(q)).normalize(); h.position.copy(P); h.quaternion.setFromRotationMatrix(M.makeBasis(q, k.crossVectors(r, q), r));
    w.copy(P).addScaledVector(r, -handlaenge); d.subVectors(w, S); const weit = d.length(), l = min(weit, oberarm + unterarm - .003), m = (l * l + oberarm ** 2 - unterarm ** 2) / (2 * l); d.normalize(); e.copy(aus); e.addScaledVector(d, -e.dot(d)).normalize().multiplyScalar(sqrt(max(0, oberarm ** 2 - m * m))).addScaledVector(d, m).add(S);
    o.quaternion.setFromUnitVectors(OBEN, k.subVectors(e, S).normalize()); u.position.copy(e); u.quaternion.setFromUnitVectors(OBEN, k.subVectors(w, e).normalize()); return weit;
  };
}

// Leuchtende Bänder, immer zur Kamera gedreht: je Span ein Schweif und ein hellerer Kopf
class Funkenbild {
  constructor(ziel, zahl) {
    this.zahl = zahl; const g = this.geo = new THREE.BufferGeometry(), ix = []; this.p = new Float32Array(zahl * 24); this.c = new Float32Array(zahl * 32); for (let i = 0; i < zahl * 2; i++) ix.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3);
    g.setAttribute('position', new THREE.BufferAttribute(this.p, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('color', new THREE.BufferAttribute(this.c, 4).setUsage(THREE.DynamicDrawUsage)); g.setIndex(ix);
    const m = this.netz = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })); m.frustumCulled = false; m.raycast = () => {}; m.renderOrder = 4; ziel.add(m); this.a = V(); this.b = V(); this.q = V(); this.i = 0;
  }
  beginne() { this.i = 0; }
  band(von, bis, auge, breite, f0, f1) {
    if (this.i >= this.zahl * 2) return; const { a, b, q, p, c } = this, k = this.i++ * 12; a.set(bis[0] - von[0], bis[1] - von[1], bis[2] - von[2]); b.set(auge.x - bis[0], auge.y - bis[1], auge.z - bis[2]); const w = breite(b.length()), o = k / 3 * 4; q.crossVectors(a, b); const l = q.length() || 1; q.multiplyScalar(w / 2 / l);
    [[von, -.35], [von, .35], [bis, -1], [bis, 1]].forEach(([P, v], j) => { const f = j < 2 ? f0 : f1; p[k + j * 3] = P[0] + q.x * v; p[k + j * 3 + 1] = P[1] + q.y * v; p[k + j * 3 + 2] = P[2] + q.z * v; for (let i = 0; i < 4; i++) c[o + j * 4 + i] = f[i]; });
  }
  fertig() { this.geo.setDrawRange(0, this.i * 6); this.geo.attributes.position.needsUpdate = this.geo.attributes.color.needsUpdate = true; this.netz.visible = this.i > 0; }
}
const GLUT = [[0, [1, .8, .3, 1]], [.35, [1, .55, .1, 1]], [.75, [.95, .27, .03, .85]], [1, [.6, .08, .01, 0]]], glut = u => { for (let i = 1; i < GLUT.length; i++) if (u <= GLUT[i][0]) { const [a, A] = GLUT[i - 1], [b, B] = GLUT[i], k = (u - a) / (b - a); return A.map((x, j) => x + (B[j] - x) * k); } return [0, 0, 0, 0]; }, blass = (f, a) => [f[0], f[1], f[2], f[3] * a];
const normal = () => sqrt(-2 * Math.log(1 - random())) * cos(2 * PI * random());

const HUEFTE = .925, DY = .14, BEUGE = .5, FIGUR = V(D.x - .74, 0, D.z - .3), DREH = 1.22, NACKEN = V(0, 1.33, -.01), ACHSE = V(0, .8, 0), HAND = [V(.004, -.1, BODY), V(.245, 0, BODY)].map(q => q.applyAxisAngle(V(0, 0, 1), KIPP)), HAUBE = [72, 100, 215].map(w => w * PI / 180), STEHT = [[.15, .1, .25], [-.17, -.12, -.5]], GRENZE = [RAEUME.A316.x1 - ORT.x - .03, RAEUME.A316.z0 - ORT.z + .03, RAEUME.A316.h - .02];

export class Winkelschleifer extends Bodenplatz {
  titel = 'Funken am Winkelschleifer: Wohin fliegt, was sich löst?';
  wissen = '<li><b>Beobachte</b> · Der Rand der Scheibe läuft im Kreis. Die glühenden Späne fliegen trotzdem nicht im Bogen weiter.</li><li><b>Vermuten, dann prüfen</b> · Zeichne zuerst deine Vermutung ein. Schalte dann die Zeitlupe ein.</li><li><b>Warum?</b> · Solange ein Teilchen an der Scheibe haftet, zieht eine Kraft es zur Mitte und hält es auf der Kreisbahn. Löst es sich, fehlt diese Kraft. Es behält Richtung und Tempo, die es in diesem Moment hat.</li><li><b>Bahngeschwindigkeit</b> · Berechne aus Durchmesser und Drehzahl, wie schnell ein Span startet.</li><li><b>Später</b> bremst die Luft die winzigen Späne, und sie sinken langsam ab.</li><li><b>Sicherheit</b> · Das führt nur die Lehrkraft vor: Schutzbrille für alle in der Nähe, viel Abstand, niemand und nichts Brennbares in Flugrichtung. Weil man die Richtung vorher kennt, lässt sich die Stange immer so anlegen, dass die Funken von allen wegfliegen.</li>';
  ort = { raum: 'A316', x: ORT.x, z: ORT.z, g: 0, stellen: [[ORT.x - .1, ORT.z + .05], [ORT.x + .2, ORT.z + .05], [ORT.x + D.x, ORT.z + D.z], [ORT.x + D.x + .6, ORT.z + D.z], [ORT.x + FIGUR.x, ORT.z + FIGUR.z]], radius: .32, nachbarn: ['luftkissentisch', 'wassereimer', 'induktion316', 'schalllabor'], nur: 'Der Winkelschleifer braucht die freie Fläche vorn in A316. Baue den Versuch dort auf.', voll: 'Rechts vor der Tafel in A316 steht etwas im Weg. Räume die Fläche frei oder drücke auf „Möbel ordnen“.' };
  constructor(app) {
    super(); const mein = t => t.modell === 'flexkarton'; this.richteEin(app, { name: 'Winkelschleifer mit Eisenstange am Stativ', kurz: 'Funkenversuch', modell: 'flexplatz', mass: [TISCH[0], TY, TISCH[1]], teile: mein, einzeln: mein, leiste: [0, 0, 0] }); this.t.u = ['winkelschleifer']; this.beginne();
    this.felder = [
      tasten(knopf(() => this.an ? 'Vorführung beenden' : 'Vorführen lassen', () => this.schalte(), true)), this.wahl('Die Stange berührt die Scheibe', 'wo', ['unten', 'rechts', 'links'], i => { this.wo = i; this.app.geraeteplatz.passe(true); }),
      this.wahl('Zeit', 'langsam', ['normal', `${FL.zeitlupe}-mal langsamer`], i => { this.langsam = i; this.spaene.length = 0; if (i) this.nah = 1; this.app.geraeteplatz.passe(true); }), this.wahl('Deine Vermutung einzeichnen', 'tippe', ['keine', 'im Kreis', 'nach außen', 'geradeaus']),
      this.regler('Drehzahl der Scheibe', 'dreh', 3000, 11000, 500, '/min'), this.wahl('Blick', 'nah', ['ganzer Versuch', 'Scheibe von nah'], i => { this.nah = i; this.app.geraeteplatz.passe(true); }), tasten(knopf(() => this.hell ? 'Raum erhellen' : 'Raum verdunkeln', () => this.wechsleLicht())),
    ];
  }
  beginne() { this.spaene ||= []; this.spaene.length = 0; Object.assign(this, { an: false, wo: 0, stelle: FL.stellen[0], langsam: 0, tippe: 0, dreh: 11000, nah: 0, n: 0, zeit: 0, naehe: 0, winkel: .6, rest: 0, stange: this.ziel(0), zurueck: 0, haube: HAUBE[0], zittern: 0 }); } // zurueck: Beim Umsetzen gleitet die Stange nach hinten, weg vom Gehäuse
  ziel(i) { const a = FL.stellen[i]; return [D.x + (R + .006) * cos(a), D.y + (R + .006) * sin(a)]; }
  schalte() { this.an = !this.an; this.zeit = 0; Ton.riegel(); this.app.unruhe(3000); }
  leer(an) { if (an) this.schalte(); }
  wechsleLicht() { if (this.hell) this.erhelle(); else { this.hell = verdunkle('A316', 0); Ton.lampe(); Ton.rollo(2); this.app.unruhe(); } }
  erhelle() { this.hell?.(0); this.hell = null; Ton.lampe(); this.app.unruhe(); }
  geheHin() { this.app.steuerung.setze(6.0, 18.3, 0, -.03); this.app.unruhe(1500); }
  stelleAuf(...w) { holeFigur(this.app, this); return super.stelleAuf(...w); }
  still() { this.an = false; summen(0, 0, 'flex'); fliessen(0, 'flex'); }
  raeumeEin() { this.still(); this.spaene.length = 0; if (this.hell) this.erhelle(); super.raeumeEin(); }
  geschlossen() { this.an = false; super.geschlossen(); }
  get greift() { return this.naehe > .98 && this.n > 1500; }
  tipp() {
    if (!this.an) return this.spaene.length || this.n > 500 ? 'Die Scheibe läuft aus.' : 'Was macht ein Span, wenn er sich von der Scheibe löst? Zeichne deine Vermutung ein und lass es dir vorführen.'; if (!this.greift) return 'Die Scheibe läuft hoch.';
    if (!this.langsam) return 'Die Funken bilden einen geraden Strahl. Schalte die Zeitlupe ein, um einzelne Späne zu verfolgen.'; return this.tippe === 3 ? 'Prüfe es auch an einer anderen Stelle der Scheibe: In welche Richtung fliegen die Späne dort?' : this.tippe ? 'Passt deine Vermutung zu den Bahnen der Späne?' : 'Verfolge einen Span vom Ablösen an. In welche Richtung lief der Scheibenrand genau dort?';
  }
  blick() { return this.nah ? { mitte: this.welt(D.x + [.07, .035, -.035][this.wo], D.y + [-.03, .055, -.055][this.wo], D.z), w: this.t.ort.g, a: 0, b: .02, breite: .42, hoch: .32, von: .35, bis: 1.6 } : { mitte: this.welt(D.x + [.35, .05, .05][this.wo], [1.05, 1.35, .95][this.wo], D.z - .1), w: this.t.ort.g, a: .1, b: .06, breite: [3.1, 2.4, 2.4][this.wo], hoch: [1.95, 2.5, 1.95][this.wo], von: .9, bis: 3.4 }; }

  // ------------------------------------------------------------ Aufbau
  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), T = this.T = {}, leer = (x, y, z, ziel = g) => { const n = new THREE.Group(); n.position.set(x, y, z); ziel.add(n); return n; }; W.gruppe(klemmstativ, STAB.x - .034, 0, -.1).rotation.y = -PI / 2; W.gruppe(s => flexkarton(s, 1), -.2, TY, -.08).rotation.y = .16;
    T.stange = W.gruppe(s => { s.zyl('eisenstange', .006, .42, 0, 0, -.2, { ...tief, n: 20 }); }); T.muffe = W.gruppe(s => doppelmuffe(s, 0, 0, 0), 0, 1, HALT); T.halter = W.gruppe(s => { doppelmuffe(s, STAB.x, 0, STAB.z + .013); s.zyl('chrom', .006, .36, STAB.x - .13, 0, HALT, { ...quer, n: 22 }); }, 0, 1, 0);
    const F = T.flex = leer(...D.toArray()); W.gruppe(schleifer, 0, 0, 0, F).rotation.z = KIPP; T.haube = W.gruppe(schutzhaube, 0, 0, 0, F); T.scheibe = W.gruppe(s => scheibe(s, false), 0, 0, 0, F); T.wisch = W.gruppe(s => scheibe(s, true), 0, 0, 0, F);
    T.kabel = new THREE.Mesh(new THREE.BufferGeometry(), T.stange.children[0].material.clone()); T.kabel.material.color.set('#141516'); T.kabel.material.metalness = 0; T.kabel.material.roughness = .85; T.kabel.raycast = () => {}; g.add(T.kabel); T.kx = null;
    W.gruppe(s => s.zyl('schwarz', .019, .03, 0, 0, .018, { ...tief, r2: .015, n: 24 }), 6.994 - ORT.x, .985, RAEUME.A316.z0 - ORT.z);
    // Figur: Beine stehen fest, der Oberkörper ist nach vorn gebeugt, der Kopf schaut auf die Berührstelle
    const M = T.mensch = leer(...FIGUR.toArray()); M.rotation.y = DREH; W.gruppe(s => stehbeine(s, HUEFTE, STEHT), 0, 0, 0, M); const H = leer(ACHSE.x, ACHSE.y + DY, ACHSE.z - .02, M), N = leer(...NACKEN.clone().sub(ACHSE).toArray(), H); H.rotation.x = BEUGE; N.rotation.set(-.12, .16, 0); W.gruppe(s => person(s, 'brust'), ...ACHSE.clone().negate().toArray(), H); W.gruppe(s => { person(s, 'kopf'); schutzbrille(s); }, ...NACKEN.clone().negate().toArray(), N);
    const S = v => V(v * schulter[0], schulter[1], schulter[2]).sub(ACHSE).applyEuler(H.rotation).add(H.position); T.arme = [arm(W, M, 1, S(1), V(1, .1, -.3)), arm(W, M, -1, S(-1), V(-1, -.7, -.3))]; M.updateMatrix(); this.um = M.matrix.clone().invert(); this.daumen = [V(0, -1, 0), V(-1, 0, 0)].map(q => q.applyAxisAngle(V(0, 0, 1), KIPP).applyQuaternion(M.quaternion.clone().invert()));
    M.visible = false; fotosBereit().then(() => { M.visible = true; this.app.unruhe(800); });
    // Vermutungen, gezeichnet für eine Berührstelle ganz rechts: Kreis, radial nach außen, Tangente
    T.tipp = leer(...D.toArray()); const stueck = (s, x, y, a, l = .012) => s.kasten('vermutung', l, .0026, .0026, x, y, .006, 0, 0, a), spitze = (s, x, y, a) => s.zyl('vermutung', .0065, .018, x, y, .006, { r2: .0002, rz: a - PI / 2, n: 16 });
    T.tipps = [s => { for (let i = 0; i < 26; i++) { const a = .04 + i * .235; stueck(s, (R + .006) * cos(a), (R + .006) * sin(a), a + PI / 2, .0095); } spitze(s, (R + .006) * cos(6.18), (R + .006) * sin(6.18), 6.2 + PI / 2); }, s => { for (let i = 0; i < 9; i++) stueck(s, R + .012 + i * .02, 0, 0); spitze(s, R + .195, 0, 0); }, s => { for (let i = 0; i < 9; i++) stueck(s, R, .012 + i * .02, PI / 2); spitze(s, R, .195, PI / 2); }].map(f => W.gruppe(f, 0, 0, 0, T.tipp));
    T.schein = W.punkt(.1, '#ffb347', 0, 0, .004); this.bild = new Funkenbild(g, 260); this.griff(F, [.36, .4, .14], [-.07, -.05, -.03], () => this.an ? 'Vorführung beenden' : 'Funken vorführen lassen', () => this.schalte()); this.auge = V(); this.zeige();
  }
  zeige() {
    const T = this.T; if (!T) return; const a = this.stelle, hub = .036 * (1 - weich(this.naehe)), z = this.greift ? .0004 : 0, dx = -cos(a) * hub + z * sin(this.zittern * 61), dy = -sin(a) * hub + z * sin(this.zittern * 47); T.flex.position.set(D.x + dx, D.y + dy, D.z); T.haube.rotation.z = this.haube;
    const wisch = !this.langsam && this.n > 700; T.wisch.visible = wisch; T.scheibe.visible = !wisch; T.scheibe.rotation.z = this.winkel; T.stange.position.set(this.stange[0], this.stange[1], D.z - .13 * weich(this.zurueck)); T.muffe.position.set(this.stange[0], this.stange[1], HALT); T.halter.position.y = this.stange[1]; T.tipp.rotation.z = a; T.tipps.forEach((q, i) => { q.visible = this.tippe === i + 1; });
    this.weit = T.arme.map((A, i) => A(HAND[i].clone().add(T.flex.position).applyMatrix4(this.um), this.daumen[i])); const key = Math.round(hub * 400) + '|' + this.wo; if (key !== T.kx) { T.kx = key; const p = T.flex.position, e = [cos(KIPP), sin(KIPP)], x = p.x + .335 * e[0], y = p.y + .335 * e[1], z = p.z + BODY, w = RAEUME.A316.z0 - ORT.z, sx = 6.994 - ORT.x, c = new THREE.CatmullRomCurve3([[x, y, z], [x + .04 * e[0], y + .04 * e[1], z], [x - .06, .5, z - .03], [x - .03, .14, z - .05], [x + .01, .03, z - .1], [x + .07, .009, z - .18], [x + .18, .008, z - .34], [x + .3, .008, z - .5], [sx - .3, .008, w + .4], [sx - .02, .008, w + .2], [sx, .06, w + .06], [sx, .6, w + .035], [sx, .9, w + .05], [sx, .985, w + .034]].map(q => V(...q)), false, 'centripetal'); T.kabel.geometry.dispose(); T.kabel.geometry = new THREE.TubeGeometry(c, 110, .0042, 8); }
    T.schein.visible = this.greift; if (this.greift) { T.schein.position.set(D.x + R * cos(a), D.y + R * sin(a), D.z + .006); const r = .09 * (.85 + .3 * random()) * (this.langsam ? .35 : 1); T.schein.scale.set(r, r, 1); }
    // Bänder: normal so lang wie der Weg in 9 ms, in der Zeitlupe die ganze Bahn seit dem Ablösen
    const B = this.bild, L = this.langsam; this.app.kamera.getWorldPosition(this.auge); this.innen.worldToLocal(this.auge); B.beginne(); for (const q of this.spaene) { const f = glut(q.t / q.leben), v = hypot(...q.v), l = L ? 9 : min(.009 * v, hypot(q.p[0] - q.von[0], q.p[1] - q.von[1], q.p[2] - q.von[2])), von = L ? q.von : q.p.map((x, i) => x - q.v[i] / v * l), kopf = q.p.map((x, i) => x - q.v[i] / v * (L ? .0045 : l * .3)); B.band(von, q.p, this.auge, d => L ? .0013 : .0008 + .0011 * d, blass(f, L ? .35 : .05), blass(f, L ? .7 : .8)); B.band(kopf, q.p, this.auge, d => L ? .0052 : .0008 + .0015 * d, f, f); } B.fertig();
  }
  neuerSpan() {
    const a = this.stelle, [tx, ty] = tangente(a), v = rand(this.n) * (.82 + .18 * random()), w = normal() * .028 + (random() < .05 && !this.langsam ? normal() * .25 : 0), h = normal() * .03, d = .00008 + .00026 * random() ** 2, p = [D.x + R * cos(a), D.y + R * sin(a), D.z + (random() - .5) * .003];
    this.spaene.push({ p, von: [...p], v: [(tx * cos(w) - ty * sin(w)) * v, (tx * sin(w) + ty * cos(w)) * v, h * v], L: bremsweg(d), t: 0, leben: .035 + .17 * random() });
  }
  aktualisiere(dt) {
    const f = this.langsam ? FL.zeitlupe : 1, h = dt / f, ziel = this.ziel(this.wo), a1 = FL.stellen[this.wo], passt = abs(this.stelle - a1) < 1e-4 && hypot(this.stange[0] - ziel[0], this.stange[1] - ziel[1]) < 1e-4 && !this.zurueck && this.haube === HAUBE[this.wo]; this.zeit += dt; this.zittern += dt;
    const n1 = this.an ? this.dreh : 0; this.n += (n1 - this.n) * (1 - exp(-dt / (this.an ? .32 : .8))); if (!this.an && this.n < 25) this.n = 0; this.winkel = (this.winkel + this.n / 60 * 2 * PI * h) % (2 * PI);
    const nah = this.an && this.zeit > 1.1 && passt ? 1 : 0; this.naehe = klemm(this.naehe + klemm(nah - this.naehe, -3.2 * dt, 1.7 * dt), 0, 1); if (this.naehe < .02) {
      const da = hypot(this.stange[0] - ziel[0], this.stange[1] - ziel[1]) < 1e-4; this.haube += klemm(HAUBE[this.wo] - this.haube, -2.4 * dt, 2.4 * dt); // erst die Stange zurückziehen, dann umsetzen, dann wieder vorschieben
      if (!da && this.zurueck < 1) this.zurueck = min(1, this.zurueck + 2.6 * dt); else if (!da) { this.stelle = a1; const x = ziel[0] - this.stange[0], y = ziel[1] - this.stange[1], l = hypot(x, y), k = min(1, .16 * dt / l); this.stange[0] += x * k; this.stange[1] += y * k; } else { this.stelle = a1; this.zurueck = max(0, this.zurueck - 2.6 * dt); }
    }
    if (this.greift) { this.rest += (this.langsam ? 900 : 1100) * h; while (this.rest > 1) { this.rest--; if (this.spaene.length < 250) this.neuerSpan(); } } const [XW, ZW, YD] = GRENZE;
    for (const q of this.spaene) {
      q.t += h; for (let r = h; r > 0; r -= .004) spanSchritt(q, min(r, .004)); if (this.langsam) { if (hypot(q.p[0] - q.von[0], q.p[1] - q.von[1]) > .7) q.t = 9; continue; }
      const boden = abs(q.p[0]) < TISCH[0] / 2 && abs(q.p[2]) < TISCH[1] / 2 && q.p[1] > TY - .12 ? TY : .004, prall = i => { q.v[i] *= -.25; for (const j of [0, 1, 2]) if (j !== i) q.v[j] = q.v[j] * .5 + normal() * .7; q.von = [...q.p]; }; if (q.p[1] < boden) { q.p[1] = boden; prall(1); } if (q.p[1] > YD) { q.p[1] = YD; prall(1); } if (q.p[0] > XW) { q.p[0] = XW; prall(0); } if (q.p[2] < ZW) { q.p[2] = ZW; prall(2); }
    }
    if (this.spaene.some(q => q.t > q.leben)) this.spaene = this.spaene.filter(q => q.t <= q.leben); const laut = this.app.steuerung.raum === 'A316' ? (this.langsam ? .25 : 1) : 0, u = this.n / 11000; summen(u > .03 ? .09 * u * laut : 0, 60 + 330 * u * (this.greift ? .94 : 1), 'flex'); fliessen(this.greift ? .22 * laut : u > .2 ? .03 * laut : 0, 'flex'); this.zeige();
    return this.an || this.n > 0 || this.naehe > 0 || this.spaene.length > 0 || !passt;
  }
}
