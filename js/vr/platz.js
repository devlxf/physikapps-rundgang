// Vor einem Versuch stehen: Wer ihn öffnet, springt an eine gute Stelle davor, und das Bedienfeld schwebt griffbereit daneben.
// Den besten Blick kennt jeder Versuchsplatz schon für den Bildschirm. Hier fragt ihn eine Ersatzkamera danach.
import * as THREE from 'three';
import { raumBei } from '../plan.js';
import { hindernisse } from '../lehrmittel.js';
import { frei, winkel, klemm } from './gehen.js';

const ersatz = new THREE.PerspectiveCamera(66, 16 / 9, .06, 60), M = new THREE.Vector3(), P = new THREE.Vector3(), R = new THREE.Vector3(); ersatz.rotation.order = 'YXZ';
// Steckt dieser Punkt in einem Schrank, einem Tisch oder hinter einer Wand?
export function verbaut(x, y, z, raum, kisten = hindernisse(raum)) { if (raumBei(x, z) !== raum) return true; for (const k of kisten) { const c = Math.cos(k.w), s = Math.sin(k.w), dx = x - k.x, dz = z - k.z; if (y > k.y0 && y < k.y1 && Math.abs(c * dx - s * dz) < k.b / 2 && Math.abs(s * dx + c * dz) < k.t / 2) return true; } return false; }

export class Platz {
  constructor(V) { this.V = V; this.p = null; this.was = null; this.weit = 0; }
  get offen() { const a = this.V.app; return a.geraeteplatz.offen || a.messplatz.offen || a.wellenplatz.offen || a.drehplatz.offen || a.tafelplatz.offen; }
  welcher() {
    const a = this.V.app; if (a.geraeteplatz.offen) return [a.geraeteplatz, a.geraeteplatz.geraet, '#geraet']; if (a.messplatz.offen) return [a.messplatz, a.messplatz.versuch, '#platz']; if (a.wellenplatz.offen) return [a.wellenplatz, a.kanal, '#wellen']; if (a.drehplatz.offen) return [a.drehplatz, a.drehscheibe, '#scheibe']; if (a.tafelplatz.offen) return [a.tafelplatz, a.tafelplatz.tafel, '#tafelleiste']; return [null, null, null];
  }
  schliesse() { this.welcher()[0]?.schliesse(); }
  // Was die Platzkamera auf dem Bildschirm zeigen würde. Nebenbei hält der Aufruf das Gesichtsfeld eines Okulars aktuell
  frage(p, dt) { const a = this.V.app, K = a.kamera; ersatz.position.copy(K.position); ersatz.quaternion.copy(K.quaternion); a.kamera = ersatz; try { p.kamera(dt); } finally { a.kamera = K; ersatz.clearViewOffset(); } return ersatz; }
  mitte(p, was) { // Mittelpunkt und Breite des Versuchs
    const a = this.V.app; if (p === a.geraeteplatz) { const B = was.blick(); return [M.copy(B.mitte), B.breite || .5]; } if (p === a.messplatz) { const o = was.t.ort; return [M.set(o.x, o.y + .1, o.z), 1.5]; } const T = p === a.wellenplatz ? was.T : was.T; return [M.set(T.x, .95, T.z), p === a.wellenplatz ? 1.5 : .8];
  }
  schritt(dt) {
    const V = this.V, [p, was, feld] = this.welcher(), um = this.versetzt; this.versetzt = false; if (p !== this.p || was !== this.was || um) { // um: Die Versuchsliste hat uns für die nächste Aufgabe am selben Gerät neu hingestellt
      const alt = this.p; this.p = p; this.was = was; this.weit = 0; if (alt && alt !== p) for (const n of ['geraeteplatz', 'messplatz', 'wellenplatz', 'drehplatz', 'tafelplatz']) if (V.app[n] === alt) this.frage(alt, 10); if (p) this.beginne(p, was, feld); return; }
    if (!p) return; if (p === V.app.geraeteplatz) this.frage(p, 10); if (V.gang.warte) return;
    const d = Math.hypot(V.kopf.x - this.M.x, V.kopf.z - this.M.z); this.weit = d > this.grenze ? this.weit + dt : 0; if (this.weit > .6) p.schliesse(); // wer weggeht, ist fertig
  }
  beginne(p, was, feld) {
    const V = this.V, a = V.app; this.T = V.tafel(feld); if (p === a.tafelplatz) { this.vorTafel(was); return; } const K = this.frage(p, 10), [m, breite] = this.mitte(p, was), raum = raumBei(m.x, m.z) || a.steuerung.raum; this.M = m.clone(); if (V.taucht) { const g = Math.atan2(K.position.x - m.x, K.position.z - m.z); this.grenze = Infinity; this.S = { x: K.position.x, z: K.position.z }; V.stelleAuge(K.position, g); V.rahmen = null; this.stelle(g, raum); return; } /* Tauchgang: man ist mittendrin */ let w = Math.atan2(K.position.x - m.x, K.position.z - m.z); if (Math.hypot(K.position.x - m.x, K.position.z - m.z) < .12) w = Math.atan2(V.kopf.x - m.x, V.kopf.z - m.z); // von oben gesehen: einfach davor
    const will = klemm(breite * .62 + .32, .55, 2.4); this.grenze = Math.max(3, will + 1.8); let best = null; const pruefe = (x, z, zuschlag) => { if (!frei(x, z) || raumBei(x, z) !== raum) return; const d = Math.hypot(x - m.x, z - m.z), q = Math.abs(winkel(Math.atan2(x - m.x, z - m.z) - w)), kosten = Math.abs(d - will) * (d < will ? 1.4 : 1) + q * .55 + zuschlag; if (!best || kosten < best.kosten) best = { x, z, kosten }; };
    for (let d = Math.max(.4, will - .35); d < will + 1.5; d += .07) for (let i = -9; i <= 9; i++) pruefe(m.x + Math.sin(w + i * .17) * d, m.z + Math.cos(w + i * .17) * d, .0); const ich = V.ort, dichte = best ? best.kosten : 9; if (raumBei(ich.x, ich.z) === raum && !V.gang.warte) { const alt = best; best = null; pruefe(ich.x, ich.z, 0); if (!best || best.kosten > dichte + .3) best = alt; else best.hier = true; }
    if (!best) best = { x: ich.x, z: ich.z, hier: true }; this.S = best; const g = Math.atan2(best.x - m.x, best.z - m.z); if (!best.hier) V.gang.springe(best.x, best.z, g); this.stelle(g, raum);
  }
  stelle(g, raum) { // das Bedienfeld daneben, wo Platz ist
    const V = this.V, T = this.T, S = this.S; if (!T) return; T.messe(); const auge = V.augenhoehe(), b = T.b * T.mass, h = T.h * T.mass, kisten = hindernisse(raum), y = Math.max(auge - .3, h / 2 + .32); let best = null;
    for (const [q, v, z] of [[.66, .62, 0], [-.66, .62, .15], [.58, .42, .1], [-.58, .42, .25], [.5, .2, .35], [-.5, .2, .5], [.42, .62, .6], [.3, .45, .9]]) { const x = S.x - Math.sin(g) * v + Math.cos(g) * q, zz = S.z - Math.cos(g) * v - Math.sin(g) * q, a = Math.atan2(S.x - x, S.z - zz); let n = z; for (const i of [-.5, 0, .5]) for (const j of [-.45, 0, .45]) { const ex = x + Math.cos(a) * b * i, ez = zz - Math.sin(a) * b * i; if (verbaut(ex, y + h * j, ez, raum, kisten)) n += 1; } if (!best || n < best.n) best = { x, z: zz, n }; }
    T.stelle(P.set(best.x, y, best.z), R.set(S.x, auge - .02, S.z)); T.fest = true;
  }
  vorTafel(t) { // nah genug zum Schreiben, die Kreiden unten daneben
    const V = this.V, B = t.blaetter[0]; this.M = t.g.localToWorld(new THREE.Vector3(0, 1.4, B.z)); this.grenze = 3.2; const innen = t.g.worldToLocal(P.copy(V.kopf)), rand = Math.max(0, t.b / 2 - .55); let ort = null; for (const d of [.95, 1.1, 1.3, 1.5, 1.8]) { for (const x of [klemm(innen.x, -rand, rand), 0, rand / 2, -rand / 2]) { const q = t.g.localToWorld(new THREE.Vector3(x, 0, B.z - d)); if (frei(q.x, q.z)) { ort = q; break; } } if (ort) break; } ort ||= V.ort; this.S = { x: ort.x, z: ort.z };
    const n = t.g.localToWorld(new THREE.Vector3(0, 0, -1)).sub(t.g.localToWorld(new THREE.Vector3())), g = Math.atan2(n.x, n.z); if (Math.hypot(ort.x - V.ort.x, ort.z - V.ort.z) > .35) V.gang.springe(ort.x, ort.z, g); const T = this.T; if (!T) return; T.messe(); const auge = V.augenhoehe(); T.stelle(P.set(ort.x - Math.sin(g) * .5 + Math.cos(g) * .5, auge - .5, ort.z - Math.cos(g) * .5 - Math.sin(g) * .5), R.set(ort.x, auge, ort.z)); T.fest = true;
  }
}
