// Die schmalen Fenster in A313 bis A316 lassen sich kippen und nach innen öffnen. Die Lamellen hängen draußen und
// fahren weiter. Der blickdichte Sichtschutz läuft innen in der Laibung: Er ist gesperrt, solange ein Flügel offen steht.
import * as THREE from 'three';
import { OEFFNUNGEN, istFluegel } from './plan.js';
import { Sammler, gruppe } from './bau.js';
import { mat } from './material.js';
import { raeume, hinweis } from './licht.js';
import { klemm, weich } from './versuchsaufbau.js';
import { GERAEUSCH as Ton } from './ton.js';

const { PI, sign, abs, min } = Math, KIPP = .11, AUF = 1.62, GRIFF = [0, PI, PI / 2]; // Winkel; Stellung des Griffs: 0 zu (unten), 1 gekippt (oben), 2 offen (waagerecht)

class Fluegel {
  constructor(app, raum, o, u0, u1) {
    Object.assign(this, { app, raum, soll: 0, art: 0, weit: 0, dreh: 0 }); const ost = o.id.startsWith('F313'), ri = ost ? -1 : 1, aussen = ost ? o.bis : o.von, B = u1 - u0 - .11, H = o.y1 - o.y0 - .11, r = .06, D = .055;
    const P = new THREE.Group(), F = this.blatt = new THREE.Group(); P.position.set(aussen + ri * .137, o.y0 + .055, ost ? u0 + .055 : u1 - .055); P.rotation.y = ri * PI / 2; P.add(F); gruppe(app.welt, raum).add(P);
    const teil = (fn, ziel) => { const s = new Sammler(raum), n = new THREE.Group(); fn(s); s.fertig(n, q => mat(q, raum)); for (const c of n.children) c.raycast = () => {}; ziel.add(n); return n; };
    teil(s => { // Rahmen des Flügels, Scheibe, Bänder an der Angelseite, Dichtung
      for (const x of [r / 2, B - r / 2]) s.kasten('anthrazit', r, H, D, x, H / 2, -D / 2); for (const y of [r / 2, H - r / 2]) s.kasten('anthrazit', B - 2 * r, r, D, B / 2, y, -D / 2);
      s.kasten('fensterglas', B - 2 * r + .01, H - 2 * r + .01, .006, B / 2, H / 2, -.03); for (const x of [r + .002, B - r - .002]) s.kasten('schwarz', .004, H - 2 * r, .012, x, H / 2, -.024); for (const y of [r + .002, H - r - .002]) s.kasten('schwarz', B - 2 * r, .004, .012, B / 2, y, -.024);
      for (const y of [.09, H - .09]) s.zyl('hellgrau', .008, .07, .004, y, .004, { n: 14 }); s.kasten('hellgrau', .026, .07, .01, B - r / 2, H * .44, .005);
    }, F);
    this.griff = teil(s => s.zyl('hellgrau', .009, .03, 0, 0, .012, { rx: PI / 2, n: 16 }).kasten('hellgrau', .019, .13, .013, 0, -.052, .034), F); this.griff.position.set(B - r / 2, H * .44, .008);
    [[.75, 1, 'Fenster kippen'], [.25, 2, 'Fenster ganz öffnen']].forEach(([y, art, text]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(B, H / 2, .06)); m.visible = false; m.position.set(B / 2, H * y, -.01); m.userData.aktion = { raeume: [raum], reichweite: 2.8, text: () => this.soll ? 'Fenster schließen' : text, tun: () => this.stelle(this.soll ? 0 : art) }; F.add(m); });
  }
  get offen() { return !!this.soll || this.weit > 0 || this.dreh > 0; }
  stelle(art) {
    const R = raeume[this.raum].rollo; if (art && R && (R.ist > 0 || R.soll > 0)) { this.app.melde('Der blickdichte Sichtschutz ist unten. Fahre ihn zuerst hoch, sonst verklemmt er sich am Fenster.', 5000); return; }
    this.soll = art; Ton.riegel(); this.app.unruhe(2500);
  }
  zu() { this.soll = this.art = this.weit = this.dreh = 0; this.griff.rotation.z = 0; this.blatt.rotation.set(0, 0, 0); } // sofort
  schritt(dt) { // erst dreht sich der Griff, dann bewegt sich der Flügel; beim Schließen umgekehrt
    const rollo = raeume[this.raum].rollo, darf = !rollo || (rollo.ist === 0 && rollo.soll === 0); dt = min(dt, .1); const vor = [this.weit, this.dreh].join(), zu = (k, z, v) => { this[k] += sign(z - this[k]) * min(abs(z - this[k]), v * dt); };
    if (this.soll && this.soll !== this.art && this.weit === 0 && darf) this.art = this.soll; const will = this.soll === this.art && this.soll && darf;
    if (will) { zu('dreh', GRIFF[this.art], 7); if (this.dreh === GRIFF[this.art]) zu('weit', 1, this.art === 1 ? 1.7 : .85); } else { zu('weit', 0, this.art === 1 ? 1.7 : .85); if (!this.weit) zu('dreh', 0, 7); if (!this.weit && !this.dreh) this.art = 0; }
    if (vor === [this.weit, this.dreh].join()) return false; const e = weich(this.weit); if (this.weit === 0 && +vor.split(',')[0] > 0) Ton.plopp(.6);
    this.griff.rotation.z = -this.dreh; this.blatt.rotation.set(this.art === 1 ? KIPP * e : 0, this.art === 2 ? -AUF * e : 0, 0); return true;
  }
}
export function richteFensterEin(app) {
  hinweis.zeige = t => app.melde(t, 5000); app.fenster = [];
  for (const o of OEFFNUNGEN) if (/^F31/.test(o.id)) { const raum = 'A' + o.id.slice(1, 4); let u = o.a; o.teile.forEach((a, i) => { const b = a * (o.b - o.a); if (istFluegel(o, i)) app.fenster.push(new Fluegel(app, raum, o, u, u + b)); u += b; }); }
  for (const n in raeume) {
    const R = raeume[n], F = R.fluegel = app.fenster.filter(f => f.raum === n); if (!R.rollo || !F.length) continue;
    // Verdunkelt ein Versuch oder der Escape-Room den Raum, gehen offene Flügel vorher von selbst zu
    R.rollo.wartet = () => { const im = F.filter(f => f.weit > 0 || f.dreh > 0); if (R.rollo.soll > R.rollo.ist) for (const f of im) f.soll = 0; return im.length > 0; };
    R.rollo.sperre = () => R.rollo.ist === 0 && F.some(f => f.offen) ? 'Ein Fenster ist gekippt oder offen. Der blickdichte Sichtschutz bleibt gesperrt, bis es zu ist. Die Lamellen draußen kannst du herunterfahren.' : '';
  }
  return app.fenster;
}
