// Fahrbare Garderoben in A314 und A316: Am oberen Holm lassen sich Jacken aufhängen und wieder abnehmen, unten am
// Gestell lässt sich der Ständer durch den Raum rollen. Die Jacken fahren mit.
import * as THREE from 'three';
import { Sammler } from './bau.js';
import { anorak } from './anorak.js';
import { GERAEUSCH as Ton } from './ton.js';

const JACKEN = [
  ['anorakrotHell','anorakrot',1,.67],
  ['anorakschwarz','anorakdunkel',-1.4,.63,'anorakorange',false],
  ['anorakgruen','anorakdunkel',2.2,.72],
  ['anorakblau','anorakschwarz',.3,.65,'anorakblau',false],
  ['anorakschwarz','anorakdunkel',-.4,.66,'anorakorange',false],
  ['anorakrotHell','anorakrot',1.7,.69],
  ['anorakgrau','anorakrot',-.6,.64,'anorakdunkel',false],
  ['anoraktuerkis','anorakdunkel',2.9,.71],
];
const HAKEN = [1, 4, 7, 10].flatMap(i => [[i, 1], [i, -1]]).sort((a, b) => b[1] - a[1]), weich = t => t * t * (3 - 2 * t); // erst die Seite zum Raum, dann die zur Wand
class Garderobe {
  constructor(app, T) {
    Object.assign(this, { app, T, b: T.plan.b, jacken: [], flug: [], naechste: T.raum === 'A316' ? 4 : 0 });
    const k = new THREE.Mesh(new THREE.BoxGeometry(this.b, .5, .5)); k.visible = false; k.position.set(0, 1.56, 0); k.userData.aktion = { raeume: T.aktion.raeume, reichweite: 2.4, text: () => this.frei() ? 'Jacke aufhängen' : 'alle Jacken abnehmen', tun: () => this.frei() ? this.haenge() : this.leere() }; T.g.add(k); this.griff = k;
  }
  frei() { return HAKEN.find(([i, v]) => !this.jacken.some(j => j.i === i && j.v === v)); }
  hand() { const s = this.app.steuerung, w = s.gier; return this.T.g.worldToLocal(new THREE.Vector3(s.x - Math.sin(w) * .35, 1.5, s.z - Math.cos(w) * .35)); } // von hier kommt die Jacke, hierhin geht sie zurück
  haenge() {
    const [i, v] = this.frei(), [stoff, futter, k, lang, arm, kapuze] = JACKEN[this.naechste++ % JACKEN.length], g = new THREE.Group(), s = new Sammler(this.T.raum), ort = new THREE.Vector3(-this.b / 2 + .08 + i * .095, 1.695, v * .145); anorak(s, 0, 0, stoff, futter, k, lang, arm, kapuze); s.fertig(g); this.T.g.add(g);
    const j = { i, v, g, ort, w: v > 0 ? 0 : Math.PI }, m = new THREE.Mesh(new THREE.BoxGeometry(.27, lang, .13)); m.visible = false; m.position.set(0, -lang / 2 - .02, .06); m.userData.aktion = { raeume: this.T.aktion.raeume, reichweite: 2.4, text: () => 'Jacke abnehmen', tun: () => this.nimm(j) }; g.add(m); j.griff = m; this.app.griffe.push(m);
    this.jacken.push(j); this.flug.push({ j, t: 0, von: this.hand(), nach: ort, w0: j.w + .9, w1: j.w }); this.setze(this.flug.at(-1)); Ton.rutscht(); this.app.unruhe(1200);
  }
  nimm(j, warte = 0) { if (this.flug.some(f => f.j === j)) return; const i = this.app.griffe.indexOf(j.griff); if (i >= 0) this.app.griffe.splice(i, 1); this.flug.push({ j, t: -warte, von: j.ort, nach: this.hand(), w0: j.w, w1: j.w - .9, weg: true }); Ton.rutscht(); this.app.unruhe(1200); }
  leere(sofort = false) { if (sofort) { this.flug.length = 0; for (const j of [...this.jacken]) this.entferne(j); } else this.jacken.forEach((j, i) => this.nimm(j, i * .12)); }
  entferne(j) { j.g.removeFromParent(); j.g.traverse(n => n.geometry?.dispose()); this.jacken.splice(this.jacken.indexOf(j), 1); const i = this.app.griffe.indexOf(j.griff); if (i >= 0) this.app.griffe.splice(i, 1); this.app.unruhe(); }
  setze(f) { const t = weich(Math.max(0, Math.min(1, f.t))), g = f.j.g; g.position.lerpVectors(f.von, f.nach, t); g.position.y += Math.sin(t * Math.PI) * .12; g.rotation.y = f.w0 + (f.w1 - f.w0) * t; g.rotation.z = f.weg ? 0 : Math.max(0, f.t - 1) < .001 ? 0 : .09 * Math.sin((f.t - 1) * 9) * Math.exp(-(f.t - 1) * 3.4); }
  schritt(dt) { if (!this.flug.length) return false; for (const f of [...this.flug]) { f.t += Math.min(dt, .1) / .6; this.setze(f); if (f.t >= (f.weg ? 1 : 2.6)) { this.flug.splice(this.flug.indexOf(f), 1); if (f.weg) this.entferne(f.j); else f.j.g.rotation.z = 0; } } return true; } // nach dem Aufhängen pendelt sie kurz aus
}
export function richteGarderobenEin(app) { return app.garderoben = app.moebel.filter(T => T.plan.art === 'garderobe').map(T => new Garderobe(app, T)); }
