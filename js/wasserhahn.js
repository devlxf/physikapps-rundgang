// Die vier Wasserhähne: Spülen in A314 und A316, Waschbecken in A313 und A315. Ein Griff mit blauem Punkt
// dreht das Wasser auf und zu. Der Strahl wird nach unten dünner, weil das Wasser schneller wird.
import * as THREE from 'three';
import { Sammler, gruppe } from './bau.js';
import { MOEBEL } from './plan.js';
import { mat, neueMaterialien } from './material.js';
import { reihe, tief } from './nachbau.js';
import { klemm, leuchten } from './versuchsaufbau.js';
import { Strahl } from './strahl.js';
import { GERAEUSCH as Ton, fliessen } from './ton.js';

const { PI, sin, cos, min, max, random } = Math, G = 9.81, V0 = .55, R0 = .0052;   // Tempo am Auslauf in m/s, Radius des Strahls
export const strahlradius = tiefe => R0 * Math.pow(V0 * V0 / (V0 * V0 + 2 * G * tiefe), .25); // Was oben durchfließt, fließt auch unten durch: r² · v bleibt gleich
neueMaterialien({ kaltblau: { color: '#1f62c4', roughness: .35 }, wasserfilm: { color: '#cfe4ea', roughness: .04, metalness: 0, transparent: true, opacity: .34, depthWrite: false } });

// Maße in Möbelkoordinaten. aus: Auslauf, boden: Höhe des Beckens darunter, ab: Abfluss, griff: Drehpunkt des Griffs
const SPUELE = { aus: [-.25, 1.074, -.225], boden: .807, ab: [-.27, -.34], griff: [-.1, 1.0, -.083], vorn: -1, film: [.09, .1] };
const BECKEN = { aus: [0, 1.052, .207], boden: .762, ab: [0, .225], griff: [0, .949, .054], vorn: 1, film: [.07, .05], hebel: true };

class Wasserhahn {
  constructor(app, m) {
    Object.assign(this, { app, raum: m.raum, an: false, auf: 0, uhr: 0, tropfen: [] }); const M = this.M = m.art === 'medien' ? SPUELE : BECKEN, H = this.heim = new THREE.Group(); H.position.set(m.x, 0, m.z); H.rotation.y = m.dreh * PI / 180; gruppe(app.welt, m.raum).add(H);
    const teil = (fn, x, y, z) => { const s = new Sammler(m.raum), n = new THREE.Group(); fn(s); s.fertig(n, q => mat(q, m.raum)); n.position.set(x, y, z); for (const c of n.children) c.raycast = () => {}; H.add(n); return n; };
    this.griff = teil(s => {
      if (M.hebel) { s.kasten('chrom', .08, .008, .015, .037, 0, .013, 0, 0, .12).zyl('chrom', .013, .012, 0, 0, 0, { n: 24 }).zyl('kaltblau', .005, .001, 0, .0065, 0, { n: 18 }); return; }
      s.zyl('chrom', .007, .03, 0, 0, -.006, { ...tief, n: 18 }).zyl('chrom', .0165, .012, 0, 0, -.026, { ...tief, n: 32 }); // Dreikantknopf wie an Laborarmaturen
      for (const i of reihe(3)) { const w = i * 2 * PI / 3 + PI / 2; s.zyl('chrom', .0082, .012, .0155 * cos(w), .0155 * sin(w), -.026, { ...tief, n: 20 }); } s.zyl('kaltblau', .0095, .002, 0, 0, -.0328, { ...tief, n: 28 });
    }, ...M.griff);
    const [x, y, z] = M.aus; this.strahl = new Strahl({ userData: { netze: [] } }, H, m.raum, 22, 10, 'strahlwasser');
    this.film = teil(s => s.zyl('wasserfilm', 1, .0012, 0, 0, 0, { n: 40 }), (x + M.ab[0]) / 2, M.boden + .002, (z + M.ab[1]) / 2); this.film.visible = false;
    this.ringe = reihe(3).map(() => { const r = new THREE.Mesh(new THREE.RingGeometry(.86, 1, 40).rotateX(-PI / 2), leuchten({ color: '#ffffff', opacity: 0 })); r.position.set(x, M.boden + .004, z); r.raycast = () => {}; r.visible = false; H.add(r); return r; });
    this.perlen = reihe(8).map(i => { const p = teil(s => s.dazu('strahlwasser', new THREE.SphereGeometry(.0017 + (i % 3) * .0005, 8, 6)), 0, 0, 0); p.visible = false; return p; });
    const box = (b, h, t, X, Y, Z) => { const n = new THREE.Mesh(new THREE.BoxGeometry(b, h, t)); n.visible = false; n.position.set(X, Y, Z); n.userData.aktion = { raeume: [m.raum], reichweite: 2.7, text: () => this.schlauch ? 'Am Hahn steckt der Schlauch des Wasserwurfs' : this.an ? 'Wasser zudrehen' : 'Wasser aufdrehen', tun: () => this.drehe() }; H.add(n); };
    if (M.hebel) box(.13, .22, .22, .015, 1.0, .13); else { box(.11, .14, .11, M.griff[0], .995, -.09); box(.13, .15, .19, -.215, 1.13, -.2); }
  }
  get schlauch() { return this.raum === 'A314' && !!this.app.wasserwurf?.t.draussen; }
  drehe(an = !this.an) { if (this.schlauch) { this.app.melde('Hier steckt gerade der Schlauch des Wasserwurfs.'); return; } if (an !== this.an) Ton.rad(); this.an = an; this.app.unruhe(900); }
  zeige() {
    const { M, auf } = this, [x, y, z] = M.aus, tiefe = y - M.boden; if (M.hebel) this.griff.rotation.set(0, .5 * auf, .32 * auf); else this.griff.rotation.z = -auf * 2.1;
    if (auf > .02) { const k = Math.sqrt(auf); this.strahl.lege(reihe(22).map(i => { const s = i / 21 * tiefe; return [x + .0009 * sin(this.uhr * 23 - i * .8) * i / 21, y - s, z + .0009 * cos(this.uhr * 19 - i * .9) * i / 21]; }), i => strahlradius(i / 21 * tiefe) * k * (1 + .07 * sin(this.uhr * 41 - i * 1.7))); } else this.strahl.aus();
    this.film.visible = auf > .05; this.film.scale.set(M.film[0] * auf * (1 + .03 * sin(this.uhr * 9)), 1, M.film[1] * auf);
    this.ringe.forEach((r, i) => { const f = (this.uhr * 2.4 + i / 3) % 1; r.visible = auf > .3; r.scale.setScalar(.008 + .055 * f); r.material.opacity = .4 * (1 - f) * auf; });
    this.perlen.forEach((p, i) => { const q = this.tropfen[i]; p.visible = !!q; if (q) p.position.set(x + q.vx * q.t, M.boden + .004 + q.vy * q.t - G / 2 * q.t * q.t, z + q.vz * q.t); });
  }
  schritt(dt) {
    const ziel = +(this.an && !this.schlauch), hier = this.app.steuerung.raum === this.raum; if (this.auf === ziel && !ziel) { if (this.laut) fliessen(this.laut = 0, this.raum); return false; }
    dt = min(dt, .1); this.auf = klemm(this.auf + Math.sign(ziel - this.auf) * dt * 3.2, min(this.auf, ziel), max(this.auf, ziel)); this.uhr += dt;
    for (const i of reihe(8)) { let q = this.tropfen[i]; if (!q && this.auf > .5 && random() < .25) { const w = random() * 2 * PI, v = .15 + .3 * random(); q = this.tropfen[i] = { t: 0, vx: v * cos(w), vz: v * sin(w), vy: .4 + .5 * random() }; } if (q && (q.t += dt) > 2 * q.vy / G) this.tropfen[i] = null; }
    const s = this.app.steuerung, d = Math.hypot(this.heim.position.x - s.x, this.heim.position.z - s.z), laut = hier ? .16 * this.auf / (1 + d * .5) : 0; if (Math.abs(laut - (this.laut || 0)) > .004 || (!laut && this.laut)) fliessen(this.laut = laut, this.raum);
    if (!hier) { if (!this.auf) this.zeige(); return false; } this.zeige(); return true;
  }
}
export const richteWasserEin = app => app.haehne = MOEBEL.filter(m => m.art === 'medien' || m.art === 'waschbecken').map(m => { const h = new Wasserhahn(app, m); h.zeige(); return h; });
