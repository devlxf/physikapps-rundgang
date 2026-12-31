// Darda-Bahn, weiße Fahrbahn und Hohlspiegel brauchen zwei Tische nebeneinander.
// Am Schrank gilt das nächste freie Paar, bei der Führung die vorgesehene Reihe.
import * as THREE from 'three';
import { modell } from './modelle.js';
import { moebel, drehe, herunterstellen } from './beweglich.js';
import { Messplatz } from './messgeraete.js';
import { raeumeTisch } from './versuchsaufbau.js';
import * as lehr from './lehrmittel.js';

const { hypot, abs, atan2, sin, cos } = Math, tisch = (raum, x, z) => moebel.find(T => T.raum === raum && T.plan.x === x && T.plan.z === z);
export class Doppeltisch extends Messplatz {
  saal = 'A314'; reihen = [5.4, 6.5, 3.1, 4.25];                     // bevorzugte Tischreihen
  paar(z) { let A = tisch(this.saal, 1.55, z), B = tisch(this.saal, 2.86, z); if (A && B && cos(A.w) < 0) [A, B] = [B, A]; /* in A316 stehen die Tische andersherum */ if (!A || !B || A.raum !== B.raum) return null; const d = hypot(A.x - B.x, A.z - B.z), w = atan2(sin(A.w - B.w), cos(A.w - B.w)), [u, v] = drehe(B.x - A.x, B.z - A.z, -A.w); return d < 1.38 && abs(w) < .04 && abs(v) < .03 && u > 0 ? [A, B] : null; }
  async baueAuf() {
    if (!this.frei) return; const a = this.app, raum = a.steuerung.raum, t = this.t; if (!this.amSchrank && raum !== this.saal) { a.melde(`${this.kurz}: Dafür braucht es zwei Tische nebeneinander. Die stehen in ${this.saal}.`, 6000); return; } if (t.draussen && t.raum === raum) { this.hole(); return; }
    let P = null;
    if (this.amSchrank) {
      P = lehr.naechstesPaar();
      if (!P) { a.melde('In ' + raum + ' ist kein passendes Tischpaar frei.', 4800); return; }
      if (t.draussen) { this.abbauen(); lehr.gibGriffFrei(t); }
    }
    const fremd = T => lehr.draussen().some(q => q !== t && q.ort?.rt === T && q.geraet?.t !== q), belegt = T => lehr.draussen().some(q => q !== t && q.ort?.rt === T); if (!P) for (const pruefe of [belegt, fremd]) { for (const z of this.reihen) { const p = this.paar(z); if (p && !p.some(T=>T.messstrecke || pruefe(T))) { P = p; break; } } if (P) break; }
    if (!P) { a.melde(`${this.kurz}: In ${this.saal} müssen links vom Mittelgang zwei Tische nebeneinander frei sein. Räume eine Reihe ab.`, 6500); return; }
    for (const T of P) { raeumeTisch(a, T, t); for (const S of [...T.oben]) if (S.auf) herunterstellen(S); } if (P.some(T => T.oben.length)) await new Promise(ok => setTimeout(ok, 700));
    this.beginne(); const box = this.eigen ||= new THREE.Box3().setFromObject(modell(t.modell, 0, raum)), [A, B] = P, [x, z] = drehe((box.min.x + box.max.x) / 2, (box.min.z + box.max.z) / 2, A.w); await this.stelleAuf({ raum, x: (A.x + B.x) / 2 + x, z: (A.z + B.z) / 2 + z, y: A.y + A.flaechen[0].h1 + .002, g: A.w, rt: A }, .45, () => { if (a.steuerung.aktiv && a.steuerung.raum === raum) a.geraeteplatz.oeffne(this); });
  }
}
