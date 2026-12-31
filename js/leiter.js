// Die beiden Einhängeleitern in A313 und A315. Sie hängen seitlich an der Schrankwand. Öffnet man einen Oberschrank,
// kommt die Leiter davor, hakt sich in die Schiene ein, und man steht oben. Erst dann gehen die Türen auf. Wer die
// Leiter verlässt, schließt damit den Schrank, und sie hängt wieder an ihrem Platz: Nie sind zwei Oberschränke offen.
import * as THREE from 'three';
import { MOEBEL, DREH, SCHRANK_H, raumBei } from './plan.js';
import { Sammler, gruppe } from './bau.js';
import { mat } from './material.js';
import { schraenke, schalte, obenauf } from './schrank.js';
import { begehbar, AUGE } from './steuerung.js';
import { sperren } from './terminals.js';
import { klemm, weich } from './versuchsaufbau.js';
import { leitermodell, LEITER } from './moebel.js';
import { GERAEUSCH as Ton } from './ton.js';

const { PI, sin, cos, atan2, hypot, abs, min, max } = Math, STUFE = .75, SCHIENE = [.045, SCHRANK_H + .022], weg = (a, b, k) => a + (atan2(sin(b - a), cos(b - a))) * k;
// So weit neigen, bis der Haken auf der Schiene liegt: Winkel und Abstand der Füße vor dem Schrank
export function lehnt({ haken: [a, l] } = LEITER, [vor, hoch] = SCHIENE) { let u = 0, o = .6; for (let i = 0; i < 40; i++) { const m = (u + o) / 2; if (l * cos(m) - a * sin(m) > hoch) u = m; else o = m; } return { winkel: u, fuss: vor + a * cos(u) + l * sin(u) }; }
const LEHNT = lehnt(), VOR = LEHNT.fuss + .27; // Abstand der Augen vom Schrank

class Leiter {
  constructor(app, m) {
    Object.assign(this, { app, raum: m.raum, haken: { x: m.x, z: m.z, w: (m.dreh || 0) * PI / 180, y: .05, neig: 0 }, s: null, fahrt: null, mensch: null, drauf: false, platz: null, ruhe: 0, offenSeit: 0 });
    const g = this.g = new THREE.Group(), n = new Sammler(m.raum); g.rotation.order = 'YXZ'; leitermodell(n); n.fertig(g, q => mat(q, m.raum)); for (const c of g.children) c.raycast = () => {}; gruppe(app.welt, m.raum).add(g); this.lege(this.haken);
    sperren.push((x, z) => { const P = this.platz; if (!P || this.fahrt) return false; const dx = x - P.mx, dz = z - P.mz, u = dx * P.nx + dz * P.nz, v = dx * P.nz - dz * P.nx; return u > -.1 && u < LEHNT.fuss + .2 && abs(v) < .42; });
  }
  lege(p) { this.p = p; this.g.position.set(p.x, p.y, p.z); this.g.rotation.set(0, p.w, p.neig); }
  // Wo passt die Leiter vor diesen Schrank? Möbel im Weg: null
  finde(s) {
    const w = DREH[s.plan.blick], nx = sin(w), nz = cos(w);
    for (const q of [0, .12, -.12, .24, -.24]) { const mx = s.mitte.x + nz * q, mz = s.mitte.z - nx * q, da = (u, v) => begehbar(mx + nx * u + nz * v, mz + nz * u - nx * v); if (da(VOR, 0) && [.35, .55, LEHNT.fuss].every(u => da(u, 0) && da(u, .12) && da(u, -.12))) return { s, mx, mz, nx, nz, x: mx + nx * VOR, z: mz + nz * VOR, ziel: { x: mx + nx * LEHNT.fuss, z: mz + nz * LEHNT.fuss, w: atan2(-nz, nx), y: 0, neig: LEHNT.winkel } }; }
    return null;
  }
  oeffne(s) { // true: Die Leiter kümmert sich darum
    const P = this.finde(s); if (!P) return false; const St = this.app.steuerung, alt = this.s; if (alt && alt !== s) schalte(alt, 0);
    this.s = s; this.drauf = false; this.ruhe = 0; s.wartet = () => !(this.s === s && this.platz === P && !this.fahrt); schalte(s, 1); this.geh(P.ziel, P, alt !== s ? alt : null);
    const dx = s.mitte.x - P.x, dz = s.mitte.z - P.z; this.mensch = { t: 0, x: St.x, z: St.z, gier: St.gier, neig: St.neig, zu: { x: P.x, z: P.z, gier: atan2(-dx, -dz), neig: atan2(s.mitte.y - .06 - AUGE - STUFE, hypot(dx, dz)) } }; this.app.unruhe(4000); return true;
  }
  fertig(s) { return this.s !== s || !this.fahrt && !this.mensch && s.offen >= 1 && performance.now() - this.offenSeit > 400; } // liegt die Leiter an und steht der Schrank offen?
  geh(ziel, platz, nach = null) { // vom jetzigen Ort im Bogen durch den Raum: vor den Schränken entlang; nach: erst wenn dieser Schrank zu ist
    const a = this.p, H = this.haken, vorn = p => { const P = platz || this.platz; return P ? [p.x + (P.mx + P.nx * .5 - p.x) * abs(P.nx), p.z + (P.mz + P.nz * .5 - p.z) * abs(P.nz)] : [p.x, p.z]; }, A = vorn(a), B = vorn(ziel);
    const c = new THREE.CatmullRomCurve3([[a.x, a.z], A, B, [ziel.x, ziel.z]].filter((p, i, l) => !i || hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]) > .02).map(p => new THREE.Vector3(p[0], 0, p[1])), false, 'centripetal'), lang = c.getLength(); this.platz = platz;
    this.fahrt = { t: 0, a, ziel, c, nach, dauer: klemm(.65 + .24 * lang, .7, 1.7), heim: ziel === H }; if (a.neig) Ton.rad();
  }
  schritt(dt) {
    dt = min(dt, .1); const St = this.app.steuerung, F = this.fahrt, M = this.mensch; let bewegt = false;
    if (F && !(F.nach && F.nach.offen > 0)) { // aushaken, tragen, wieder einhaken
      F.t = min(1, F.t + dt / F.dauer); const k = weich(F.t), p = F.c.getPoint(k), lehn = max(F.a.neig * (1 - klemm(F.t / .22, 0, 1)), F.ziel.neig * weich(klemm((F.t - .74) / .26, 0, 1)));
      this.lege({ x: p.x, z: p.z, y: F.a.y + (F.ziel.y - F.a.y) * k + .09 * sin(PI * klemm(F.t * 1.05, 0, 1)), w: weg(F.a.w, F.ziel.w, weich(klemm((F.t - .12) / .6, 0, 1))), neig: lehn }); bewegt = true;
      if (F.t >= 1) { this.lege(F.ziel); this.fahrt = null; Ton.riegel(); if (F.heim) this.platz = this.s = null; }
    }
    if (M && !(F && F.t < .72)) { // erst wenn die Leiter steht, geht es hinauf
      M.t = min(1, M.t + dt / .75); const k = weich(M.t); St.x = M.x + (M.zu.x - M.x) * k; St.z = M.z + (M.zu.z - M.z) * k; St.gier = weg(M.gier, M.zu.gier, k); St.neig = M.neig + (M.zu.neig - M.neig) * k; St.vx = St.vz = 0; bewegt = true; if (M.t > .55) this.drauf = true; if (M.t >= 1) this.mensch = null; }
    if (!this.s || this.s.offen < 1) this.offenSeit = performance.now(); // seit wann die Türen ganz offen stehen
    if (this.s && !this.mensch) {
      const P = this.platz; if (this.drauf && (!this.s.soll || hypot(St.x - P.x, St.z - P.z) > .42)) { this.drauf = false; if (this.s.soll) schalte(this.s, 0); }
      if (!this.drauf && !this.fahrt && this.s && this.s.offen === 0 && !this.s.soll) { this.ruhe += dt; bewegt = true; if (this.ruhe > .25) { this.s.wartet = null; this.geh(this.haken, null); } }
    }
    return bewegt;
  }
}
export function richteLeiternEin(app) {
  app.leitern = MOEBEL.filter(m => m.art === 'leiter').map(m => new Leiter(app, m));
  // Klick auf einen Oberschrank: davor die Leiter. Ohne Platz bleibt er zu. Ein zweiter Klick schließt ihn erst, wenn die Leiter anliegt
  // und die Türen ganz offen sind. Vorher war es ein versehentlicher Doppelklick
  obenauf.tun = s => { const L = app.leitern.find(l => l.raum === s.plan.raum); if (!L) return false; if (s.soll) { if (L.fertig(s)) schalte(s, 0); return true; } if (!L.oeffne(s)) app.melde('Vor diesem Schrank ist kein Platz für die Leiter. Schiebe das Möbel davor beiseite.', 4500); return true; };
  app.aufDieLeiter = s => { const L = s.plan.y > 1.9 && app.leitern.find(l => l.raum === s.plan.raum); return !!L && L.oeffne(s); };
  return app.leitern;
}
export const aufLeiter = app => app.leitern?.some(l => l.drauf) || schraenke.some(s => s.soll && s.plan.y > 1.9 && !s.wartet && s.plan.raum === app.steuerung.raum && hypot(s.mitte.x - app.steuerung.x, s.mitte.z - app.steuerung.z) < 1.9);
