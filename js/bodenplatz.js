// Gemeinsames der Versuche, die an einer festen Stelle frei im Raum stehen oder hängen
// (riesenpendel.js, wurfversuch.js, wasserrakete.js): Platz prüfen, Nachbarn abbauen, aufstellen.
import * as THREE from 'three';
import * as lehr from './lehrmittel.js';
import { schrift, strich } from './nachbau.js';
import { Messplatz } from './messgeraete.js';
import { haltePult } from './pult.js';

// baut die genannten Versuche ab, die in diesem Raum gerade stehen, und nennt sie. ich: Auch wer selbst diesen Versuch als Nachbarn nennt, macht Platz
export const macheFrei = (app, raum, namen = [], ich = null) => { const mit = ich ? app.aufbauten.filter(v => v.ort?.nachbarn?.some(n => app[n] === ich)) : [], weg = [...new Set([...namen.map(n => app[n]), ...mit])].filter(v => v?.t.draussen && v.t.raum === raum); for (const v of weg) v.abbauen(); return weg; };
// Was oben auf einem Schrank steht, lässt sich anklicken und baut den Versuch auf. gruppe: v.oben
export function schrankgriff(v, [b, h, t], [x, y, z], raum, text, u) {
  const app = v.app, m = v.obengriff = new THREE.Mesh(new THREE.BoxGeometry(b, h, t)); m.visible = false; m.position.set(x, y, z); v.oben.add(m);
  m.userData.aktion = { get raeume() { return v.oben.visible ? [raum] : []; }, reichweite: 3.6, u, geraet: { get raum() { return app.steuerung.raum; }, knopf: v.kurz + ' aufbauen', hole: () => v.baueAuf() }, text: () => text, tun: () => v.baueAuf() }; return m;
}
export class Bodenplatz extends Messplatz {
  // ort: { raum, x, z, g, stellen: [[x, z], …], radius, nachbarn: [Namen in app], nur, voll }
  //   stellen: Was frei sein muss; nachbarn: Versuche, die denselben Platz brauchen und dafür abgebaut werden
  //   pult: Der Versuch ist am Pult befestigt, es bleibt so lange auf Tischhöhe
  //   nur, voll: Meldungen, wenn man im falschen Raum steht oder etwas im Weg ist
  verbinde() {} zieheKabel() { return false; }                     // braucht keinen Strom
  baueAuf() {
    const a = this.app, O = this.ort, s = a.steuerung; if (!this.frei) return; if (this.t.draussen) { if (s.raum === O.raum) this.hole(); else a.melde(`${this.kurz}: Der Versuch steht schon in ${O.raum}.`); return; }
    if (s.raum !== O.raum) { a.melde(O.nur, 5000); return; }
    const weg = macheFrei(a, O.raum, O.nachbarn, this);
    if (O.stellen.some(([x, z]) => Math.hypot(x - s.x, z - s.z) < O.radius + .35)) this.geheHin();
    const ohne = [...this.einzeln, ...weg.map(v => v.t), ...(O.moebel || [])]; if (O.stellen.some(p => !lehr.freierBoden(O.raum, [p], O.radius, ohne))) { a.melde(O.voll, 6000); return; }
    this.beginne(); return this.stelleAuf({ raum: O.raum, x: O.x, y: .002, z: O.z, g: O.g }, .45, () => { if (s.aktiv && s.raum === O.raum) this.hole(); });
  }
  stelleAuf(...w) { if (this.ort.pult) haltePult(this.ort.raum, this, true, t => this.app.melde(t, 4000)); const r = super.stelleAuf(...w); if (this.oben) this.oben.visible = false; this.app.unruhe(800); return r; }
  raeumeEin() { super.raeumeEin(); if (this.ort.pult) haltePult(this.ort.raum, this, false); if (this.oben) this.oben.visible = true; this.app.unruhe(800); }
  geschlossen() { super.geschlossen(); this.app.unruhe(); }
  // Punkt auf der Ebene z = tiefe des Aufbaus, auf den der Strahl zeigt
  aufEbene(strahl, tiefe = 0) { const n = this.welt(0, 0, tiefe + 1).sub(this.welt(0, 0, tiefe)), p = new THREE.Plane().setFromNormalAndCoplanarPoint(n, this.welt(0, 0, tiefe)), q = strahl.intersectPlane(p, new THREE.Vector3()); return q && this.innen.worldToLocal(q); }
}
// Werkzeuge vom Schrank, die sich nicht anfassen lassen, bis der Versuch sie braucht
export const stumm = g => { g.traverse(n => { if (n.isMesh) n.raycast = () => {}; }); return g; };
// Messwerttabelle auf dunklem Grund; spalten: [[Überschrift, x], …]
export function tabelle(g, b, h, spalten, zeilen, hoch = 20) {
  g.fillStyle = '#132232'; g.fillRect(0, 0, b, h); for (const [t, x] of spalten) schrift(g, t, x, 15, 11.5, '#a9c3d4', 600); g.strokeStyle = '#40566c'; g.lineWidth = 1; strich(g, 8, 27, b - 8, 27);
  zeilen.forEach((z, j) => z.forEach((t, i) => schrift(g, t, spalten[i][1], 40 + j * hoch, 13.5, '#f2f6f8', 500)));
}
// Stoppuhr von Hand: Start, Stopp, danach zurück auf null
export class Handuhr {
  constructor() { this.t = 0; this.an = false; }
  druecke() { if (this.an) this.an = false; else if (this.t) this.t = 0; else this.an = true; }
  text() { return this.an ? 'Uhr stoppen' : this.t ? 'Uhr auf null' : 'Uhr starten'; }
  schritt(dt) { if (this.an) this.t += dt; }
}
