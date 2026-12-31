// Durchgebrannte Sicherung am Multimeter: Blitz an der Buchse, Schild über dem Gerät, und beim Tauschen wandert das alte
// Glasröhrchen heraus und ein neues hinein. Gerechnet wird in kofferfrei.js (belaste), erklärt in kofferfeld.js.
import * as THREE from 'three';
import { leinwand } from './material.js';
import { schrift } from './nachbau.js';
import { klemm } from './versuchsaufbau.js';
import { VC } from './vc272.js';

let bild = null;
const schild = () => bild ||= leinwand(640, 220, (g, b, h) => {
  g.clearRect(0, 0, b, h); g.fillStyle = '#e94362'; g.beginPath(); g.roundRect(6, 6, b - 12, h - 40, 26); g.fill(); g.beginPath(); g.moveTo(b / 2 - 26, h - 36); g.lineTo(b / 2 + 26, h - 36); g.lineTo(b / 2, h - 4); g.fill();
  g.fillStyle = '#fdc300'; g.beginPath(); g.moveTo(84, 40); g.lineTo(134, 128); g.lineTo(34, 128); g.closePath(); g.fill(); schrift(g, '!', 84, 97, 66, '#2a1a10', 800);
  schrift(g, 'Sicherung', 160, 66, 58, '#fff', 800, 'left'); schrift(g, 'durchgebrannt', 160, 126, 58, '#fff', 800, 'left');
});
export function sicherungszeichen(G, W, F, werke, f) {
  const weich = x => x * x * (3 - 2 * x), Z = werke.map(w => {
    const tafel = new THREE.Sprite(new THREE.SpriteMaterial({ map: schild(), depthTest: false, transparent: true, toneMapped: false })), [u, v] = VC.buchsen.mA, x = w.x + u, z = w.tief + v, H = VC.h; tafel.scale.set(.093, .032, 1); tafel.position.set(w.x, H + .044, w.tief - .1); tafel.raycast = () => {}; F.add(tafel);
    const glut = W.punkt(.05, '#ff3a2a', x, H + .004, z), blitz = W.punkt(.2, '#fff0c8', x, H + .008, z), rohr = kaputt => W.gruppe(s => { s.zyl(kaputt ? 'anthrazit' : 'klarkasten', .0042, .03, 0, 0, 0, { rz: Math.PI / 2, n: 18 }); for (const k of [-1, 1]) s.zyl('chrom', .0047, .009, k * .0175, 0, 0, { rz: Math.PI / 2, n: 20 }); }, w.x, H, w.tief, F);
    const alt = rohr(true), neu = rohr(false), m = G.griff(F, [VC.b, .02, VC.l], [w.x, H + .012, w.tief], 'Sicherung tauschen', () => f.tausche()); let wo = []; const hier = () => f.kaputt()?.i === w.m.i; Object.defineProperty(m.userData.aktion, 'raeume', { get: () => hier() && !f.neu ? wo : [], set: q => { wo = q; } });
    return { w, tafel, glut, blitz, alt, neu, H, t: 9, hier };
  });
  const zeige = dt => { let lebt = false; for (const q of Z) {
    const an = q.hier(), wechsel = an && f.neu ? (performance.now() - f.neu.t0) / 1000 : -1; q.t += dt; q.tafel.visible = an && wechsel < 0; q.glut.visible = an && wechsel < 0; q.glut.material.opacity = .45 + .4 * Math.sin(performance.now() / 170); q.blitz.visible = q.t < .45; q.blitz.material.opacity = klemm(1 - q.t / .45, 0, 1); q.blitz.scale.setScalar(.06 + .22 * klemm(q.t / .12, 0, 1));
    const a = klemm(wechsel / .7, 0, 1), b = klemm((wechsel - .7) / .7, 0, 1); q.alt.visible = wechsel >= 0 && a < 1; q.neu.visible = wechsel >= .7 && b < 1; q.alt.position.set(q.w.x - .07 * weich(a), q.H - .004 + .05 * Math.sin(Math.PI * Math.min(1, a * .8)), q.w.tief); q.neu.position.set(q.w.x + .07 * (1 - weich(b)), q.H - .004 + .05 * Math.sin(Math.PI * Math.min(1, (1 - b) * .8)), q.w.tief);
    if (an || q.t < .45) lebt = true; } return lebt; };
  zeige(0); return { zeige, knall(i) { const q = Z[i]; if (q) q.t = 0; } };
}
