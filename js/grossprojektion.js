// Großsimulationen als 3D-Projektion in der Saalmitte von A314. Ein Projektor am Boden des Mittelgangs wirft ein Bild in die Luft, um das
// man herumgehen kann. Jede Simulation ist ein Eintrag { dunkel, sterne, start, felder(p, z), bau(A, p), takt(z, dt, p), blicke, tipp(z, p), wissen }
// in einem der Module gross….js. Sie werden erst geladen, wenn jemand sie auswählt. z ist der Zustand, A die Bühne (buehne.js),
// A.zeige(z, dt) stellt ihn dar. takt gibt false zurück, wenn sich gerade nichts bewegt.
import * as THREE from 'three';
import { MODELLE } from './modelle.js';
import { neueMaterialien } from './material.js';
import { knopf, tasten } from './messgeraete.js';
import { reihe } from './nachbau.js';
import { Bodenplatz } from './bodenplatz.js';
import { buehne } from './buehne.js';
import { verdunkle } from './licht.js';
import { versuchZu } from './versuchsliste.js';
import { KAPITEL } from './grossauftraege.js';
import { GERAEUSCH as Ton } from './ton.js';

const { PI, cos, sin } = Math;
const LADE = { weltraum: () => import('./grossweltraum.js'), optik: () => import('./grossoptik.js'), motor: () => import('./grossmotoren.js'), kraftwerk: () => import('./grosskraftwerke.js'), elektrik: () => import('./grosselektrik.js'), energie: () => import('./grossenergie.js'), resonanz: () => import('./grossresonanz.js'), rakete: () => import('./grossraketen.js') };
const MODUL = Object.fromEntries(Object.values(KAPITEL).flatMap(([, m, l]) => l.map(id => [id, m]))), name = id => versuchZu(id)?.titel || id;
neueMaterialien({ gpring: { color: '#0d2c3a', emissive: '#56B7E0', emissiveIntensity: 1.1, roughness: .4 }, gpglas: { color: '#0a1830', roughness: .12, metalness: .3 } });
MODELLE.grossprojektor = { baue: s => { s.zyl('schwarz', .42, .03, 0, .015, 0, { n: 72 }).zyl('gpring', .405, .006, 0, .032, 0, { n: 72 }).zyl('schwarz', .385, .01, 0, .033, 0, { n: 72 }).zyl('gpglas', .15, .05, 0, .05, 0, { r2: .12, n: 48 }).zyl('gpring', .124, .004, 0, .076, 0, { n: 48 }).zyl('gpglas', .115, .008, 0, .078, 0, { n: 48 }); for (const i of reihe(6)) { const w = i * PI / 3; s.zyl('gpglas', .03, .02, .27 * cos(w), .046, .27 * sin(w), { r2: .022, n: 24 }).zyl('gpring', .018, .004, .27 * cos(w), .057, .27 * sin(w), { n: 20 }); } }, schatten: [.02] };

export class Grossprojektion extends Bodenplatz {
  ort = { raum: 'A314', x: 4.055, z: 4.55, g: PI, stellen: [[4.055, 4.55]], radius: .3, nachbarn: ['laborwagen', 'cavendish', 'riesenpendel', 'kletterseil', 'seil', 'wurf', 'wasserwurf', 'energiependel', 'kugelwurf', 'affenschuss', 'gummipfeil', 'wassereimer', 'galilei', 'wasserrakete', 'raketepult'], nur: 'Die 3D-Projektion schwebt in der Mitte von A314.', voll: 'In der Mitte von A314 steht etwas im Weg. Schiebe es weg oder drücke auf „Möbel ordnen“.' };
  constructor(app) { super(); this.id = 'kepler'; this.def = null; this.z = {}; this.nah = 0; this.richteEin(app, { name: '3D-Projektor für Großsimulationen', kurz: '3D-Projektion', modell: 'grossprojektor', mass: [.84, .1, .84], teile: () => false, einzeln: () => false, leiste: [0, 0, 0] }); this.t.u = []; }
  get v() { return { id: this.id }; }
  get titel() { return name(this.id); }
  get wissen() { return this.def?.wissen || ''; }
  get offen() { return this.app.geraeteplatz.geraet === this; }
  melde(t, ms = 4200) { this.app.melde(t, ms); }
  beginne() { this.nah = 0; }
  geheHin() { this.app.steuerung.setze(4.055, 1.35, PI, -.04); this.app.unruhe(1500); }
  // Eine Simulation auf die Bühne holen. werte überschreiben den Anfangszustand
  async stelle(id, werte = {}) {
    const neu = id !== this.id || !this.def; this.id = id; this.nah = 0; if (neu) { this.def = null; this.raeume(); } this.app.geraeteplatz.neu?.(true);
    if (neu) { let M; try { M = await LADE[MODUL[id]](); } catch (e) { console.error(e); this.melde('Die Simulation ließ sich nicht laden. Prüfe die Internetverbindung.'); return; } if (this.id !== id) return; this.def = M.SIM[id]; }
    this.wunsch = werte; this.zurueck(); this.baue(); if (this.def.dunkel && !this.hell && this.raum === 'A314') this.verdunkle(); else if (!this.def.dunkel) this.erhelle(); this.app.geraeteplatz.neu?.(true); this.app.unruhe(2500);
  }
  zurueck() { this.z = { ...structuredClone(this.def.start || {}), ...this.wunsch }; this.app.unruhe(1500); }
  raeume() { this.B?.weg(); this.B = null; }
  baue() { this.raeume(); if (!this.S || !this.def) return; const A = this.B = buehne(this.S, this.app); if (this.def.sterne) A.sterne(this.def.sterne === true ? 900 : this.def.sterne); this.def.bau(A, this); A.zeige?.(this.z, 0); }
  get felder() {
    const D = this.def, wahl = { art: 'liste', name: 'Simulation', gruppen: Object.values(KAPITEL).map(([t, , l]) => [t.replace('3D-Projektion · ', ''), l.map(id => [id, name(id)])]), lies: () => this.id, stelle: id => this.stelle(id) }; if (!D) return [wahl, { art: 'werte', liste: [['Die Projektion', () => 'wird geladen …']] }];
    const B = D.blicke || [], blick = B.length > 1 ? [this.wahl('Blick', 'nah', B.map(b => b[0]), i => { this.nah = i; this.app.geraeteplatz.passe(true); })] : [];
    return [...D.felder(this, this.z), ...blick, tasten(knopf(() => this.hell ? 'Raum erhellen' : 'Raum verdunkeln', () => this.hell ? this.erhelle() : this.verdunkle()), knopf('Von vorn', () => { this.zurueck(); this.app.geraeteplatz.neu(); })), wahl];
  }
  tipp() { return this.def?.tipp ? typeof this.def.tipp === 'function' ? this.def.tipp(this.z, this) : this.def.tipp : ''; }
  verdunkle() { if (this.hell) return; this.hell = verdunkle('A314', 0); Ton.lampe(); Ton.rollo(2); this.app.unruhe(3000); }
  erhelle() { if (!this.hell || this.bleibt) return; this.hell(0); this.hell = null; Ton.lampe(); Ton.rollo(2); this.app.unruhe(3000); }
  geschlossen() { this.bleibt = true; super.geschlossen(); this.bleibt = false; this.def?.still?.(this); } // Man darf im Dunkeln um die Projektion herumgehen
  raeumeEin() { this.def?.still?.(this); this.tafel = false; this.erhelle(); super.raeumeEin(); }
  blick() {
    const B = this.def?.blicke?.[this.nah] || [], [x = 0, y = 0, z = 0, breite = 2.9, hoch = 1.9, a = 0, b = .12] = typeof B[1] === 'function' ? B[1](this.z, this) : B.slice(1); return { mitte: this.welt(x, y + HOCH, z), w: this.ort.g, a, b, breite, hoch, von: .35, bis: 4 };
  }
  // ------------------------------------------------------------ Aufbau
  baueTeile(g, k, raum) {
    this.S = new THREE.Group(); this.S.position.y = HOCH; g.add(this.S);
    // Lichtkegel vom Projektor nach oben
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform float t;void main(){float s=.55+.45*sin(u.x*50.+t*.6)*sin(u.x*23.-t*.37);float k=pow(1.-u.y,1.7)*s*.13;gl_FragColor=vec4(.2*k,.58*k,.8*k,1.);}' });
    const n = this.kegel = new THREE.Mesh(new THREE.CylinderGeometry(1.05, .13, .95, 64, 1, true).translate(0, .56, 0), m); n.raycast = () => {}; n.renderOrder = 1; g.add(n); this.baue();
  }
  aktualisiere(dt) {
    const s = this.app.steuerung, d = Math.min(dt, .06); if (!this.B || !this.def) return false; if (this.hell && this.app.geraeteplatz.offen && !this.offen && s.raum === 'A314') this.erhelle(); const T = this.app.tafelplatz?.offen; if (T && this.hell) { this.tafel = true; this.erhelle(); } else if (this.tafel && !T && this.offen) { this.tafel = false; this.verdunkle(); } /* an der Tafel braucht man Licht */ if (s.raum !== 'A314') return false;
    this.kegel.material.uniforms.t.value += d; const r = this.def.takt ? this.def.takt(this.z, d, this) : false; this.B.zeige?.(this.z, d); this.B.schritt(); return r !== false;
  }
}
const HOCH = 1.5;
