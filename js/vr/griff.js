// Geräte mit der Hand nehmen: Greiftaste (oder Daumen und Zeigefinger) halten, tragen, drehen und irgendwo loslassen.
import * as THREE from 'three';
import * as lehr from '../lehrmittel.js';
import { winkel } from './gehen.js';

const HOCH = new THREE.Vector3(0, 1, 0), P = new THREE.Vector3(), R = new THREE.Vector3(), Q = new THREE.Quaternion(), I = new THREE.Matrix4(), strahl = new THREE.Ray(), UNTEN = new THREE.Vector3(0, -1, 0);
const hq = H => H.bloss ? H.griffQ : H.q;
export class Griff {
  constructor(V) { this.V = V; this.t = null; this.H = null; this.art = 'kleben'; this.rel = null; this.wunsch = null; this.dreh = 0; this.loslassen = 0; this.g = 0; }
  // Was liegt so nah an dieser Hand, dass man es greifen kann?
  nahe(H) {
    const wo = H.bloss ? H.zwickort || H.spitze : H.p, raum = this.V.app.steuerung.raum || 'FLUR'; let best = null, d0 = H.bloss ? .05 : .09; for (const g of this.V.app.griffe) { const a = g.userData.aktion; if (!a?.teil || a.teil.fest || !a.teil.draussen || !a.raeume.includes(raum)) continue; I.copy(g.matrixWorld).invert(); P.copy(wo).applyMatrix4(I); g.geometry.boundingBox || g.geometry.computeBoundingBox(); const d = g.geometry.boundingBox.distanceToPoint(P); if (d < d0) { d0 = d; best = a; } } return best;
  }
  nimm(H, t, art = 'halten', nah = false) { if (lehr.hand || !t) return false; this.wunsch = { t, H, art, nah, seit: performance.now() }; lehr.nimm(t); H.stoss(.5, 30); return true; }
  // Folgt dem, was die App in die Hand nimmt oder wieder weglegt, auch aus einer Kiste oder vom Geräteblatt
  schritt() {
    const t = lehr.hand, V = this.V; if (t !== this.t) { this.t = t; this.rel = null; this.dreh = 0; this.loslassen = 0; if (t) { const w = this.wunsch?.t === t ? this.wunsch : null; this.H = w?.H || V.zeiger.H; this.art = w?.art || 'kleben'; this.nah = !!w?.nah; if (this.art === 'halten' && !this.haelt(this.H)) this.loslassen = performance.now(); } else this.H = null; this.wunsch = null; }
    if (this.wunsch && performance.now() - this.wunsch.seit > 4000) this.wunsch = null; if (!t || !t.koerper) return; if (!this.H.da && this.art === 'kleben') { const a = V.haende[this.H.seite === 'left' ? 'right' : 'left']; if (a.da) { this.H = a; this.rel = null; } }
    P.set(0, 0, 1).applyQuaternion(t.koerper.quaternion); if (Math.hypot(P.x, P.z) > .15) this.g = Math.atan2(P.x, P.z); const soll = winkel(this.g - V.app.steuerung.gier - this.dreh); if (Math.abs(soll) > 1e-4) { this.dreh += soll; lehr.drehe(soll); }
    if (this.loslassen) this.lege();
  }
  haelt(H) { return H.bloss ? H.druck : H.greift; }
  lage(t, p, q) { // Ort und Drehung in der Hand, gefragt von lehrmittel.js
    const H = this.H || this.V.zeiger.H, Hq = hq(H); if (!this.rel || this.rel.t !== t) {
      const r = this.rel = { t, p: new THREE.Vector3(), q: new THREE.Quaternion() }, m = t.mass, k = t.ort === 'heim' || !t.koerper ? null : t.koerper, mitte = k && P.set(0, m.y / 2, 0).applyQuaternion(k.quaternion).add(k.position); Q.copy(Hq).invert();
      if (this.nah && k && mitte.distanceTo(H.p) < .3 + Math.hypot(m.x, m.y, m.z) / 2) { r.q.copy(Q).multiply(k.quaternion); r.p.copy(k.position).sub(H.p).applyQuaternion(Q); } // dort anfassen, wo die Hand ist
      else { const g = this.V.gier; R.set(H.d.x, 0, H.d.z); if (R.lengthSq() < .01) R.set(-Math.sin(g), 0, -Math.cos(g)); R.normalize(); R.multiplyScalar(m.z / 2 + .11); R.y = this.art === 'kleben' ? -m.y - .05 : -m.y / 2; r.p.copy(R).applyQuaternion(Q); r.q.copy(Q).multiply(new THREE.Quaternion().setFromAxisAngle(HOCH, g)); }
    }
    q.copy(Hq).multiply(this.rel.q); p.copy(this.rel.p).applyQuaternion(Hq).add(H.p);
  }
  wende(s) { if (!this.rel) return; this.rel.q.multiply(Q.setFromAxisAngle(HOCH, s * Math.PI / 6)); } // Daumenstick zur Seite dreht das Gerät
  // Senkrecht unter dem Gerät: Tisch, Boden, oder das Gerät, an das es gehört
  darunter(dx = 0, dz = 0) { const t = this.t, k = t.koerper, m = t.mass; P.set(0, m.y / 2, 0).applyQuaternion(k.quaternion).add(k.position); strahl.origin.set(P.x + dx, k.position.y + Math.min(.35, m.y / 2 + .2), P.z + dz); strahl.direction.copy(UNTEN); return strahl; }
  ziel() { if (!this.t?.koerper) return null; const z = this.V.zielAuf(this.darunter(), 3.4); if (z?.ablage || z === lehr.zurueck) { const v = this.V.zielAuf(this.H.strahl, .9 + this.t.mass.z); return v === lehr.zurueck ? v : z; } return z; }
  lass() { if (this.t) this.loslassen = performance.now(); }
  lege() { // gleich nach dem Loslassen; fliegt das Gerät noch in die Hand, einen Moment warten
    const V = this.V; let z = this.ziel(); if (z && !z.ablage) { this.loslassen = 0; z.tun(); V.app.unruhe(); return; } if (z?.ablage && !z.frei) { // daneben ist vielleicht Platz
      suche: for (const d of [.08, .16, .25, .36]) for (let i = 0; i < 8; i++) { const n = V.zielAuf(this.darunter(Math.cos(i * Math.PI / 4) * d, Math.sin(i * Math.PI / 4) * d), 3.4); if (n?.ablage && n.frei) { z = n; break suche; } } }
    if (z?.ablage && z.frei) { this.loslassen = 0; z.tun(); this.H?.stoss(.3, 20); return; } if (performance.now() - this.loslassen < 650) return; this.loslassen = 0; lehr.legeZurueck(); V.app.melde('Dort ist kein Platz. Das Gerät liegt wieder im Schrank.', 3200);
  }
}
