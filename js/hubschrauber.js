// Ferngesteuerter Hubschrauber aus Schrank A314-1: ein kleiner Koaxialhubschrauber mit Infrarot-
// Fernsteuerung. Er startet auf einem Tisch, fliegt durch den ganzen Raum, stößt an Wände, Lampen und
// Schränke und kann auf Tischen und Schränken landen. Ein Blatt mit H auf einem anderen Tisch ist das Ziel.
import * as THREE from 'three';
import * as lehr from './lehrmittel.js';
import { leinwand, neueMaterialien, mat } from './material.js';
import { MODELLE } from './modelle.js';
import { gruppen } from './bau.js';
import { RAEUME, LEUCHTEN } from './plan.js';
import { moebel } from './beweglich.js';
import { schrift, tief, quer, ring, kugel, bild, seiten, reihe } from './nachbau.js';
import { Messplatz, knopf, tasten } from './messgeraete.js';
import { werkbank, zahl, klemm } from './versuchsaufbau.js';
import { GERAEUSCH as Ton, summen } from './ton.js';

const { PI, sin, cos, abs, hypot, max, min, atan2, asin } = Math, V = (x, y, z) => new THREE.Vector3(x, y, z);
// ---------------------------------------------------------------- Flug (auch von werkzeuge/pruefe_hubschrauber.mjs benutzt)
export const ROTOR = .1, HOCH = .125, SCHNELL = 1.6, STEIGT = .95;  // Rotorradius, Höhe über den Kufen, größtes Tempo waagerecht und aufwärts
export const neu = (x, y, z, gier) => ({ x, y, z, gier, vx: 0, vy: 0, vz: 0, dreh: 0, nick: 0, roll: 0, lauf: 0, an: false, steht: true });
// K: Knüppel { hoch, vor, dreh } von −1 bis 1; R: { x0, x1, z0, z1, h }; gibt 'gelandet', 'stoss' oder '' zurück
export function flugschritt(H, K, dt, hindernis, R) {
  H.lauf += klemm((H.an ? 1 : 0) - H.lauf, -dt / 1.5, dt / 1.1); const traegt = H.lauf > .85, zu = (a, b, t) => a + (b - a) * min(1, dt * t); if (H.steht) { H.vx = H.vy = H.vz = H.dreh = 0; H.nick = zu(H.nick, 0, 8); H.roll = zu(H.roll, 0, 8); if (!traegt || K.hoch < .08) return ''; H.steht = false; H.vy = .12; }
  const v = traegt ? K.vor * SCHNELL : 0, s = sin(H.gier), c = cos(H.gier); H.vy = zu(H.vy, traegt ? K.hoch * STEIGT : -1.7, traegt ? 3 : 2); H.vx = zu(H.vx, -s * v, 1.5); H.vz = zu(H.vz, -c * v, 1.5); H.dreh = zu(H.dreh, traegt ? -K.dreh * 2 : 0, 5); H.gier += H.dreh * dt; H.nick = zu(H.nick, (traegt ? K.vor : 0) * -.24, 4); H.roll = zu(H.roll, H.dreh * .07, 4);
  H.x += H.vx * dt; H.y += H.vy * dt; H.z += H.vz * dt; let was = '';
  const lande = y => { H.y = y; H.vx = H.vy = H.vz = 0; H.steht = true; was = 'gelandet'; }, prall = v => { if (abs(v) > .12) was = 'stoss'; return -.35 * v; };
  if (H.x < R.x0 + ROTOR) { H.x = R.x0 + ROTOR; H.vx = abs(prall(H.vx)); } if (H.x > R.x1 - ROTOR) { H.x = R.x1 - ROTOR; H.vx = -abs(prall(H.vx)); } if (H.z < R.z0 + ROTOR) { H.z = R.z0 + ROTOR; H.vz = abs(prall(H.vz)); } if (H.z > R.z1 - ROTOR) { H.z = R.z1 - ROTOR; H.vz = -abs(prall(H.vz)); }
  if (H.y + HOCH > R.h) { H.y = R.h - HOCH; H.vy = -abs(prall(H.vy)); } if (H.y <= 0) { lande(0); return was; }
  for (const k of hindernis) {
    if (H.y >= k.y1 || H.y + HOCH <= k.y0) continue; const c = cos(k.w), s = sin(k.w), dx = H.x - k.x, dz = H.z - k.z, u = c * dx - s * dz, w = s * dx + c * dz, a = k.b / 2 + ROTOR - abs(u), b = k.t / 2 + ROTOR - abs(w); if (a <= 0 || b <= 0) continue;
    if (H.vy <= 0 && k.y1 - H.y < .06 && a > ROTOR - .03 && b > ROTOR - .03) { lande(k.y1); return was; } if (k.y1 - H.y < .045) continue; // Rotor ragt nur über die Kante
    const unten = H.y + HOCH - k.y0; if (unten < min(a, b) && k.y0 > .3) { H.y -= unten; H.vy = -abs(prall(H.vy)); continue; }
    const [nu, nw] = a < b ? [u < 0 ? -1 : 1, 0] : [0, w < 0 ? -1 : 1], nx = c * nu + s * nw, nz = -s * nu + c * nw, t = min(a, b), vn = H.vx * nx + H.vz * nz; H.x += nx * t; H.z += nz * t; if (vn < 0) { const r = prall(vn) - vn; H.vx += r * nx; H.vz += r * nz; }
  } return was;
}

// ---------------------------------------------------------------- Teile
neueMaterialien({
  hubblau: { color: '#1f4f8f', roughness: .25, metalness: .45 }, hubscheibe: { color: '#1a232c', roughness: .08, metalness: .3 }, hubscheiben: { color: '#e9edf0', roughness: .6, transparent: true, opacity: .2 },
  rotorblatt: { map: () => leinwand(256, 48, (g, b, h) => { g.fillStyle = '#f3f4f2'; g.fillRect(0, 0, b, h); g.fillStyle = '#23262b'; g.beginPath(); g.moveTo(96, 34); g.quadraticCurveTo(140, 8, 196, 14); g.quadraticCurveTo(160, 20, 150, 36); g.fill(); g.lineWidth = 4; g.strokeStyle = '#23262b'; g.beginPath(); g.arc(214, 24, 10, .4, 4.6); g.stroke(); }), roughness: .5 },
  landeplatz: { map: () => leinwand(512, 512, (g, b, h) => { g.fillStyle = '#fbfbf8'; g.fillRect(0, 0, b, h); g.strokeStyle = '#d3372c'; g.lineWidth = 26; g.beginPath(); g.arc(256, 256, 206, 0, 2 * PI); g.stroke(); schrift(g, 'H', 256, 268, 270, '#1c2024', 800); }), roughness: .85 },
});
function rumpf(s) { // Nase zeigt nach −z, Kufen auf y = 0
  s.dazu('hubblau', new THREE.SphereGeometry(1, 28, 18).scale(.021, .024, .042), 0, .037, -.012).dazu('hubscheibe', new THREE.SphereGeometry(1, 24, 14).scale(.0195, .019, .03), 0, .042, -.026).kasten('schwarz', .016, .02, .05, 0, .024, .006).kasten('hubblau', .004, .012, .036, 0, .058, .012);
  s.zyl('metall', .0016, .105, 0, .045, .078, { ...tief, n: 10 }).kasten('hubblau', .0016, .036, .024, 0, .055, .122, .25).kasten('hubblau', .042, .0014, .016, 0, .046, .1).zyl('schwarz', .0045, .008, 0, .05, .132, { n: 12 });
  for (const v of seiten) { s.rohr('schwarz', [[v * .024, .008, -.045], [v * .024, .0018, -.035], [v * .024, .0018, .03], [v * .024, .004, .036]], .0016, 6); for (const z of [-.02, .016]) s.rohr('schwarz', [[v * .024, .002, z], [v * .012, .022, z]], .0013, 5, false); }
  s.zyl('schwarz', .0022, .05, 0, .084, 0, { n: 12 }).zyl('schwarz', .006, .007, 0, .079, 0, { n: 16 }).zyl('schwarz', .006, .007, 0, .101, 0, { n: 16 });
}
const blaetter = (s, stab = false) => { for (const v of seiten) { const g = new THREE.BoxGeometry(.078, .0011, .017); g.translate(.049, 0, 0); if (v < 0) g.rotateY(PI); s.dazu('rotorblatt', g, 0, 0, 0, v * .09, 0, 0); } if (stab) { s.zyl('schwarz', .0011, .11, 0, .012, 0, { ...quer, n: 8 }); for (const v of seiten) s.zyl('schwarz', .003, .012, v * .055, .012, 0, { ...quer, n: 10 }); } };
function sender(s, x, z, w) { // schwarze Fernsteuerung mit zwei Knüppeln in Silberringen
  const A = s.basis.clone(); s.basis = A.clone().multiply(new THREE.Matrix4().makeRotationY(w).setPosition(x, 0, z)); s.dazu('schwarz', new THREE.SphereGeometry(1, 28, 16).scale(.078, .022, .052), 0, .02, 0).kasten('schwarz', .11, .03, .07, 0, .018, .004); for (const v of seiten) { ring(s, 'chrom', .016, .003, v * .042, .041, -.004, PI / 2); s.zyl('schwarz', .014, .002, v * .042, .04, -.004, { n: 24 }).zyl('chrom', .0022, .016, v * .042, .048, -.004, { n: 10 }).zyl('chrom', .006, .004, v * .042, .057, -.004, { n: 18 }).dazu('schwarz', new THREE.SphereGeometry(1, 16, 12).scale(.022, .02, .04), v * .064, .015, .034); } s.kasten('hellgrau', .012, .003, .006, 0, .0415, .012).zyl('ledrot', .002, .002, 0, .042, -.012, { n: 10 }).zyl('schwarz', .003, .05, .02, .035, -.056, { ...tief, n: 10 }); s.basis = A;
}
MODELLE.hubschrauber = { baue: s => { sender(s, -.09, .02, .3); const A = s.basis.clone(); s.basis = A.clone().multiply(new THREE.Matrix4().makeRotationY(-.5).setPosition(.07, 0, 0)); rumpf(s); for (const [y, w] of [[.079, .6], [.101, 2.1]]) { const B = s.basis.clone(); s.basis = B.clone().multiply(new THREE.Matrix4().makeRotationY(w).setPosition(0, y, 0)); blaetter(s, y > .1); s.basis = B; } s.basis = A; }, schatten: [.1] };
MODELLE.hubflug = { baue: s => { bild(s, 'landeplatz', .3, .3, 0, .0012, 0, -PI / 2); sender(s, .27, .08, -.15); }, schatten: [.16] };

export class Hubschrauber extends Messplatz {
  titel = 'Ferngesteuerter Hubschrauber';
  wissen = '<li><b>Warum zwei Rotoren?</b> · Sie drehen gegeneinander. Einer allein würde den Rumpf in die andere Richtung drehen.</li><li><b>Schweben</b> · Der Auftrieb ist genauso groß wie die Gewichtskraft. Zum Steigen müssen die Rotoren nur kurz mehr leisten, danach genügt wieder dieselbe Kraft.</li><li><b>Trägheit</b> · Lass den Knüppel los und beobachte, wie weit er noch fliegt.</li><li>Tasten: Pfeile fliegen und lenken, W steigt, S sinkt, Leertaste schaltet die Rotoren ein und aus.</li>';
  constructor(app) {
    super(); const mein = t => /^Modellhubschrauber/.test(t.n); this.richteEin(app, { name: 'Startplatz für den Hubschrauber', kurz: 'Hubschrauber', modell: 'hubflug', mass: [.7, .06, .32], stamm: null, teile: mein, einzeln: mein, leiste: [0, 0, 0] }); this.stamm = moebel.find(T => T.raum === 'A314' && T.plan.x === 2.86 && T.plan.z === 6.5); /* V am leeren Tisch holt den Kurbelmotor (motor.js) */ this.t.u = ['hubschrauber']; this.beginne();
    this.felder = [
      tasten(knopf(() => this.H.an ? 'Rotoren aus' : 'Rotoren starten', () => this.schalte(), true), knopf('Zum Startplatz', () => { this.setze(); Ton.riegel(); }, false, () => !this.geflogen)),
      { art: 'knueppel', name: 'Fernsteuerung', text: ['steigen, sinken', 'fliegen, drehen'], lies: () => [[0, this.K.hoch], [this.K.dreh, this.K.vor]], stelle: (i, x, y) => { if (i) Object.assign(this.finger, { dreh: abs(x) < .12 ? 0 : x, vor: abs(y) < .12 ? 0 : y }); else this.finger.hoch = abs(y) < .1 ? 0 : y; } },
      this.wahl('Blick', 'sicht_', ['hinterher', 'von deinem Platz', 'aus dem Cockpit'], i => { this.sicht_ = i; this.app.geraeteplatz.passe(true); }), { art: 'werte', liste: [['Gelungene Landungen auf dem H', () => zahl(this.punkte)]] },
    ];
  }
  verbinde() {} zieheKabel() { return false; }
  beginne() { Object.assign(this, { H: neu(0, 0, 0, 0), K: { hoch: 0, vor: 0, dreh: 0 }, finger: { hoch: 0, vor: 0, dreh: 0 }, gedrueckt: {}, sicht_: 0, punkte: 0, wechsel: false, geflogen: false, meldung: '', schau: 0, uhr: 0, liste: null, platz: V(0, 1.6, 0) }); }
  setze() { const p = this.welt(0, .003, 0); this.H = neu(p.x, p.y, p.z, this.t.ort.g); this.schau = this.H.gier; this.geflogen = false; this.meldung = ''; this.app.unruhe(1200); }
  schalte() { this.H.an = !this.H.an; Ton.riegel(); }
  leer(an) { if (an) this.schalte(); }
  taste(code, an) { if (!code) { this.gedrueckt = {}; return false; } const [k, v] = { ArrowUp: ['vor', 1], ArrowDown: ['vor', -1], ArrowLeft: ['dreh', -1], ArrowRight: ['dreh', 1], KeyA: ['dreh', -1], KeyD: ['dreh', 1], KeyW: ['hoch', 1], KeyS: ['hoch', -1] }[code] || []; if (!k) return false; this.gedrueckt[code] = an ? [k, v] : null; return true; }
  tipp() { const H = this.H; if (H.steht && !H.an) return this.meldung || 'Starte die Rotoren. Danach mit dem linken Knüppel steigen, mit dem rechten fliegen und drehen.'; if (H.steht) return this.meldung || 'Die Rotoren laufen. Steige mit dem linken Knüppel oder mit W.'; return this.stossUhr > 0 ? 'Angestoßen! Lass dem Hubschrauber etwas mehr Abstand.' : !H.an ? 'Ohne Antrieb sinkt er schnell. Die Rotoren bremsen den Fall nur ein wenig.' : 'Auf einem anderen Tisch liegt ein Blatt mit einem H. Schaffst du es, darauf zu landen?'; }
  geheHin() { const T = this.stamm, w = T.heim ? T.w : PI / 2; this.app.steuerung.setze(T.x + 1.25 * Math.sin(w), T.z + 1.25 * Math.cos(w) + .1, w, -.3); this.app.unruhe(1500); }
  geoeffnet() { super.geoeffnet(); const s = this.app.steuerung; this.platz.set(s.x, 1.6, s.z); }
  geschlossen() { super.geschlossen(); this.H.an = false; summen(0, 60, 'hub'); this.app.unruhe(); } // ohne Pilot sinkt er zu Boden
  raeumeEin() { super.raeumeEin(); this.blatt?.removeFromParent(); this.blatt = null; summen(0, 60, 'hub'); }
  blick() {
    const H = this.H, s = sin(H.gier), c = cos(H.gier);
    if (this.sicht_ === 2) return { mitte: V(H.x, H.y, H.z), auge: V(H.x - s * .075, H.y + .04, H.z - c * .075), w: H.gier, a: 0, b: .1, breite: 1, von: 1, bis: 1 };
    if (this.sicht_ === 1) { const d = this.platz.clone().sub(V(H.x, H.y + .05, H.z)).normalize(); return { mitte: V(H.x, H.y, H.z), auge: this.platz, w: 0, a: atan2(d.x, d.z), b: asin(d.y), breite: 1, von: 1, bis: 1 }; }
    return { mitte: V(H.x, H.y + .1, H.z), w: this.schau, a: 0, b: .3, breite: 1, hoch: .75, von: .8, bis: 2.4 };
  }
  legeZiel() { // Blatt mit H auf einen freien Tisch, möglichst weit weg
    const raum = this.t.raum, frei = moebel.filter(T => T.raum === raum && T !== this.t.ort.rt && T !== this.zieltisch && T.flaechen?.[0] && T.y + T.flaechen[0].h1 > .6 && T.y + T.flaechen[0].h1 < 1.1 && !T.oben?.length && !T.plan.belegt && !lehr.teile.some(q => q.ort?.rt === T)); if (!frei.length) return;
    const H = this.H, T = this.zieltisch = frei.map(T => [hypot(T.x - H.x, T.z - H.z) + 1.5 * Math.random(), T]).sort((a, b) => b[0] - a[0])[0][1]; if (!this.blatt) { this.blatt = new THREE.Mesh(new THREE.PlaneGeometry(.3, .3).rotateX(-PI / 2), mat('landeplatz~', raum)); this.blatt.raycast = () => {}; gruppen[raum].add(this.blatt); } this.blatt.position.set(T.x, T.y + T.flaechen[0].h1 + .0025, T.z); this.blatt.rotation.y = T.w; this.app.unruhe();
  }

  // ------------------------------------------------------------ Aufbau
  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), T = this.T = {}, n = T.hub = new THREE.Group(); n.rotation.order = 'YXZ'; g.add(n); W.gruppe(rumpf, 0, 0, 0, n); T.rotoren = [.079, .101].map((y, i) => W.gruppe(s => blaetter(s, i > 0), 0, y, 0, n)); T.heck = W.gruppe(s => s.kasten('schwarz', .034, .001, .006, 0, 0, 0), 0, .0545, .132, n);
    T.scheiben = [.079, .101].map(y => W.gruppe(s => s.zyl('hubscheiben', .088, .0008, 0, 0, 0, { n: 48 }), 0, y, 0, n)); T.licht = W.punkt(.03, '#7fb4ff', 0, .036, -.058, n); T.schatten = W.eben(new THREE.CircleGeometry(.075, 32), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: .2, depthWrite: false }), 0, 0, 0); T.schatten.rotation.x = -PI / 2;
    this.griff(n, [.2, .16, .26], [0, .06, .03], () => this.H.an ? 'Rotoren ausschalten' : 'Rotoren starten', () => this.schalte()); this.frisch = true;
  }
  zeige(dt) {
    const T = this.T, H = this.H; if (!T) return; const p = this.innen.worldToLocal(V(H.x, H.y, H.z)), z = H.steht ? 0 : 1; T.hub.position.copy(p); if (z) T.hub.position.y += .004 * sin(this.uhr * 3.1) + .002 * sin(this.uhr * 7.3); T.hub.rotation.set(H.nick, H.gier - this.t.ort.g, H.roll + z * .012 * sin(this.uhr * 2.3)); const w = H.lauf * H.lauf * 95 * dt; T.rotoren[0].rotation.y += w; T.rotoren[1].rotation.y -= w; T.heck.rotation.y += H.lauf * 60 * dt; T.scheiben.forEach(n => { n.visible = H.lauf > .35; }); T.licht.visible = H.lauf > .1;
    let boden = 0; for (const k of this.liste || []) { const c = cos(k.w), s = sin(k.w), dx = H.x - k.x, dz = H.z - k.z; if (k.y1 <= H.y + .02 && k.y1 > boden && abs(c * dx - s * dz) < k.b / 2 && abs(s * dx + c * dz) < k.t / 2) boden = k.y1; } T.schatten.position.set(p.x, p.y - (H.y - boden) + .003, p.z); T.schatten.material.opacity = .26 / (1 + 2 * (H.y - boden));
  }
  aktualisiere(dt) {
    const H = this.H, t = this.t; if (this.frisch) { if (!t.koerper || t.ort?.x === undefined) return true; this.setze(); if (!this.blatt) this.legeZiel(); if ((this.anfang = (this.anfang || 0) + dt) > .7) { this.frisch = false; this.anfang = 0; } this.zeige(dt); return true; }
    this.uhr += dt; this.stossUhr = max(0, (this.stossUhr || 0) - dt); if (!this.liste || (this.liesNeu = (this.liesNeu || 0) - dt) < 0) { this.liesNeu = 1; this.liste = [...lehr.hindernisse(t.raum, [t]), ...LEUCHTEN.filter(l => l.raum === t.raum && l.art === 'pendel').map(l => ({ x: l.x, z: l.z, w: 0, b: l.quer ? l.l : .22, t: l.quer ? .22 : l.l, y0: l.y - .05, y1: l.y + .06 }))]; }
    if (!H.an && !H.lauf && H.steht) { this.zeige(dt); return this.app.geraeteplatz.geraet === this; } const K = this.K, offen = this.app.geraeteplatz.geraet === this; for (const k of ['hoch', 'vor', 'dreh']) { let soll = this.finger[k]; for (const q of Object.values(this.gedrueckt)) if (q?.[0] === k) soll += q[1]; soll = offen ? klemm(soll, -1, 1) : 0; K[k] += klemm(soll - K[k], -5 * dt, 5 * dt); }
    let rest = dt, was = ''; while (rest > 0) { const h = min(rest, .012); rest -= h; was = flugschritt(H, K, h, this.liste, RAEUME[t.raum]) || was; } if (!H.steht) { this.geflogen = true; this.meldung = ''; if (this.wechsel) { this.wechsel = false; this.legeZiel(); } }
    if (was === 'stoss') { this.stossUhr = 1.6; Ton.plopp(.6); } if (was === 'gelandet') { Ton.plopp(.35); const b = this.blatt?.position, d = b ? hypot(b.x - H.x, b.z - H.z) : 9; if (d < .2 && !this.wechsel && abs(b.y - H.y) < .03) { this.punkte++; this.meldung = `Gelandet, nur ${zahl(d * 100)} cm neben der Mitte! Beim nächsten Start liegt das H auf einem anderen Tisch.`; Ton.geschafft(); this.wechsel = true; } else this.meldung = 'Gelandet. Zum Weiterfliegen wieder steigen.'; }
    const dw = atan2(sin(H.gier - this.schau), cos(H.gier - this.schau)); this.schau += dw * min(1, dt * 3.2); summen(H.lauf > .02 ? .05 * H.lauf : 0, 62 + 46 * H.lauf + 10 * K.hoch, 'hub'); this.zeige(dt); if (offen && this.sicht_ === 1) this.app.geraeteplatz.passe(true); return true;
  }
}
