// Fortbewegung in der Brille: Wer wirklich geht, geht auch hier. Weite Wege macht man mit einem Sprung an eine freie Stelle am Boden,
// gedreht wird in Stufen von 30 Grad. Beides mit kurzer Blende, denn gleitende Bilder machen vielen Menschen übel.
import * as THREE from 'three';
import { RAEUME, OEFFNUNGEN, raumBei } from '../plan.js';
import { tueren } from '../bau.js';
import { begehbar, durchgang, AUGE } from '../steuerung.js';
import { sperren } from '../terminals.js';
import { hindernisse } from '../lehrmittel.js';

const klemm = (x, a, b) => Math.min(b, Math.max(a, x)), HOCH = new THREE.Vector3(0, 1, 0), winkel = a => Math.atan2(Math.sin(a), Math.cos(a));
const frei = (x, z) => begehbar(x, z) && !sperren.some(f => f(x, z));
const durch = (x, z) => OEFFNUNGEN.some(o => o.typ === 'offen' && durchgang(o, x, z)) || tueren.some(t => t.offen > .45 && durchgang(t, x, z)) || OEFFNUNGEN.some(o => o.id === 'GW' && durchgang({ ...o, a: 10.95 }, x, z));
// Kommt man auf geradem Weg hin, ohne dass eine Wand oder eine geschlossene Tür dazwischen ist?
export function wegFrei(x0, z0, x1, z1) {
  const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / .06); let r0 = raumBei(x0, z0); for (let i = 1; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n, r = raumBei(x, z); if (r !== r0 || !r) { if (!durch(x, z) && !(r && r0 && nachbarOffen(r, r0))) return false; } if (r) r0 = r; } return true;
}
const OFFEN = new Set(['FLUR|GANGS', 'FLUR|GANGO', 'FLUR|TREPPE', 'GANGO|TREPPE', 'GANGS|WC'].flatMap(p => [p, p.split('|').reverse().join('|')])), nachbarOffen = (a, b) => OFFEN.has(a + '|' + b);
function naechsteFreie(x, z, weit = .6) { if (frei(x, z)) return [x, z]; for (let d = .08; d <= weit; d += .08) for (let i = 0; i < 12; i++) { const a = x + Math.cos(i * Math.PI / 6) * d, b = z + Math.sin(i * Math.PI / 6) * d; if (frei(a, b) && raumBei(a, b) === raumBei(x, z)) return [a, b]; } return null; }

export class Gang {
  constructor(V) {
    this.V = V; this.basis = null; this.raum = null; this.w = 0; this.t = new THREE.Vector3(); this.kopf = { p: new THREE.Vector3(0, AUGE, 0), g: 0 }; this.hoch = 0; this.sitz = 0; this.tauch = 0; /* so viel höher schwebt man beim Tauchgang */ this.blende = 0; this.warte = null; this.dunkel = 0; this.ziel = null;
    this.vorhang = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { a: { value: 0 } }, vertexShader: 'void main() { gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'uniform float a; void main() { gl_FragColor = vec4(.008, .012, .025, a); }' })); this.vorhang.frustumCulled = false; this.vorhang.renderOrder = 3000; this.vorhang.visible = false;
    const blau = (o = {}) => new THREE.MeshBasicMaterial({ color: '#56b7e0', transparent: true, depthWrite: false, toneMapped: false, ...o }); this.zeichen = new THREE.Group(); this.zeichen.visible = false; const ring = new THREE.Mesh(new THREE.RingGeometry(.17, .21, 48).rotateX(-Math.PI / 2), blau()), mitte = new THREE.Mesh(new THREE.CircleGeometry(.17, 48).rotateX(-Math.PI / 2), blau({ opacity: .22 })), pfeil = new THREE.Mesh(new THREE.CircleGeometry(.055, 3).rotateX(-Math.PI / 2).rotateY(Math.PI / 2).translate(0, 0, -.275), blau()); this.zeichen.add(ring, mitte, pfeil); this.zeichen.pfeil = pfeil; for (const n of this.zeichen.children) { n.renderOrder = 900; n.position.y = .012; } this.stoffe = [ring.material, mitte.material, pfeil.material];
    this.bogen = new THREE.InstancedMesh(new THREE.SphereGeometry(.009, 8, 6), blau({ opacity: .9 }), 40); this.bogen.frustumCulled = false; this.bogen.visible = false; this.bogen.renderOrder = 901; this.stoffe.push(this.bogen.material); this.g = new THREE.Group(); this.g.add(this.vorhang, this.zeichen, this.bogen);
  }
  // Die Welt steht fest, verschoben wird der Bezugsraum der Brille. Lage in der Welt = Drehung w um die Hochachse, dann t
  lege() { Q.setFromAxisAngle(HOCH, -this.w); P.copy(this.t).negate().applyQuaternion(Q); this.raum = this.basis.getOffsetReferenceSpace(new XRRigidTransform({ x: P.x, y: P.y, z: P.z }, { x: Q.x, y: Q.y, z: Q.z, w: Q.w })); this.V.renderer.xr.setReferenceSpace(this.raum); }
  lies(frame) { // Kopf im Zimmer der Brille
    const v = frame.getViewerPose(this.basis); if (!v) return false; const { position: p, orientation: q } = v.transform; this.roh = this.roh || new THREE.Vector3(); this.roh.set(p.x, p.y, p.z); E.setFromQuaternion(Q.set(q.x, q.y, q.z, q.w), 'YXZ'); this.rohG = E.y; return true;
  }
  stelle(x, z, g = null) { // sofort hinstellen: Der Kopf ist danach genau über (x, z) und schaut in Richtung g
    if (g !== null) this.w = winkel(g - this.rohG); P.set(this.roh.x, 0, this.roh.z).applyAxisAngle(HOCH, this.w); this.t.set(x - P.x, this.hoch + this.sitz + this.tauch, z - P.z); this.lege(); this.neu = true;
  }
  springe(x, z, g = null, danach = null) { if (this.warte) { Object.assign(this.warte, { x, z, g, danach }); return; } this.warte = { x, z, g, danach }; }
  gleite(x, y, z) { this.t.x += x; this.t.y += y; this.t.z += z; this.tauch += y; this.lege(); } // ohne Blende, gilt ab dem nächsten Bild
  drehe(s) { const k = this.V.ort; this.springe(k.x, k.z, this.V.gier + s * Math.PI / 6); }
  // ------------------------------------------------------------ Wohin? Bogen aus der Hand, oder gerade auf den Boden gezeigt
  pruefe(x, z) { const k = this.V.ort, o = naechsteFreie(x, z); if (!o) return { x, z, gut: false }; return { x: o[0], z: o[1], gut: wegFrei(k.x, k.z, o[0], o[1]) }; }
  wirf(H) { // Wurfparabel bis zum Boden
    const v = 5.2, p = A.copy(H.o), d = B.copy(H.d).multiplyScalar(v); let n = 0; const M4 = M, l = []; while (p.y > 0 && l.length < 200) { l.push(p.clone()); p.addScaledVector(d, .02); d.y -= 9.8 * .02; } const ende = l.at(-1) || p; const m = Math.min(40, l.length); for (let i = 0; i < m; i++) { const q = l[Math.floor(i * (l.length - 1) / Math.max(1, m - 1))]; if (!q) break; M4.makeTranslation(q.x, q.y, q.z); this.bogen.setMatrixAt(n++, M4); } this.bogen.count = n; this.bogen.instanceMatrix.needsUpdate = true; this.bogen.visible = n > 0; return this.pruefe(ende.x, ende.z);
  }
  boden(H) { // Zeigt die Hand auf freien Boden? Was davor steht, verdeckt ihn
    if (H.d.y > -.12) return null; const t = -H.o.y / H.d.y; if (t > 7) return null; const x = H.o.x + H.d.x * t, z = H.o.z + H.d.z * t, r = raumBei(x, z); if (!r) return null; const jetzt = performance.now(); if (!this.kisten || this.kisten.r !== r || jetzt - this.kisten.t > 600) this.kisten = { r, t: jetzt, l: hindernisse(r) };
    for (const k of this.kisten.l) { const c = Math.cos(k.w), s = Math.sin(k.w), dx = H.o.x - k.x, dz = H.o.z - k.z, o = [c * dx - s * dz, H.o.y, s * dx + c * dz], d = [c * H.d.x - s * H.d.z, H.d.y, s * H.d.x + c * H.d.z]; let a = 0, b = t - .05; for (const [i, u, w] of [[0, -k.b / 2, k.b / 2], [1, k.y0, k.y1], [2, -k.t / 2, k.t / 2]]) { let p = (u - o[i]) / (d[i] || 1e-9), q = (w - o[i]) / (d[i] || 1e-9); if (p > q) [p, q] = [q, p]; a = Math.max(a, p); b = Math.min(b, q); } if (a < b) return null; }
    const e = this.pruefe(x, z); return e.gut && Math.hypot(e.x - x, e.z - z) < .5 ? { ...e, t, p: new THREE.Vector3(x, 0, z) } : null;
  }
  zeige(z, g) { this.zeichen.visible = !!z; if (!z) { this.bogen.visible = false; return; } this.zeichen.position.set(z.x, 0, z.z); this.zeichen.rotation.y = g ?? this.V.gier; for (const s of this.stoffe) s.color.set(z.gut ? '#56b7e0' : '#e94362'); }
  // Daumenstick nach vorn: zielen, loslassen: springen. Zur Seite: drehen. Nach hinten: einen Schritt zurück
  stick(H, gesperrt) {
    const { x, y } = H.stick, S = H.gang ||= { art: null }; if (S.art === 'ziel') { if (Math.hypot(x, y) < .25) { S.art = null; const z = this.ziel; this.ziel = null; this.zeige(null); if (z?.gut) { H.stoss(.4, 25); this.springe(z.x, z.z, z.g); } return true; } const z = this.ziel = this.wirf(H); z.g = Math.hypot(x, y) > .7 ? Math.atan2(-H.d.x, -H.d.z) - Math.atan2(x, -y) : null; this.zeige(z, z.g ?? Math.atan2(-H.d.x, -H.d.z)); return true; }
    if (S.art === 'warte') { if (Math.hypot(x, y) < .3) S.art = null; return false; } if (Math.abs(x) > .6) { S.art = 'warte'; this.drehe(-Math.sign(x)); H.stoss(.2, 12); return true; } if (gesperrt) return false; if (y < -.55 && Math.abs(x) < .6) { S.art = 'ziel'; return true; }
    if (y > .7) { S.art = 'warte'; const k = this.V.ort, g = this.V.gier; for (const d of [.6, .4, .25]) { const a = k.x + Math.sin(g) * d, b = k.z + Math.cos(g) * d; if (frei(a, b) && wegFrei(k.x, k.z, a, b)) { this.springe(a, b); break; } } return true; } return false;
  }
  schritt(dt) { // Blende, und die Höhe: auf der Leiter steht man höher, im Sitzen hebt die Ansicht an
    const soll = this.V.app.steuerung.stufe || 0; if (Math.abs(soll - this.hoch) > .01 && !this.warte) this.warte = { hoehe: soll }; if (this.warte) { this.blende = Math.min(1, this.blende + dt / .09); if (this.blende >= 1) { const w = this.warte; this.warte = null; this.hoch = w.hoehe ?? soll; const k = this.V.kopf; this.stelle(w.x ?? k.x, w.z ?? k.z, w.g ?? null); w.danach?.(); } } else this.blende = Math.max(0, this.blende - dt / .16);
    const a = Math.max(this.blende, this.dunkel); this.vorhang.material.uniforms.a.value = a * a * (3 - 2 * a); this.vorhang.visible = a > .004;
  }
  weg() { this.g.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); this.g.removeFromParent(); }
}
const P = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler(), A = new THREE.Vector3(), B = new THREE.Vector3(), M = new THREE.Matrix4();
export { frei, naechsteFreie, winkel, klemm, RAEUME, raumBei };
