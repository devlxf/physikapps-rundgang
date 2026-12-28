// Vektormodell aus Holz (Schrank A314-2): drei weiße Platten bilden die Ecke eines Koordinatensystems, Pfeile aus
// Rundholz zeigen Ortsvektoren, Verbindungsvektor, Summe und eine Gerade in Parameterform. Die Koordinaten liest man an den Platten ab.
import * as THREE from 'three';
import { neueMaterialien, mat } from './material.js';
import { MODELLE } from './modelle.js';
import { reihe, seiten } from './nachbau.js';
import { Messplatz, knopf, tasten } from './messgeraete.js';
import { werkbank, zahl, klemm } from './versuchsaufbau.js';
import { VM, vektorecke, imModell } from './bahnteile.js';
import { schattenbild } from './lehrmittel.js';

const { PI, sin, cos, acos, hypot, round } = Math;
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_vektormodell.mjs benutzt)
export const plus = (a, b) => a.map((v, i) => v + b[i]), minus = (a, b) => a.map((v, i) => v - b[i]), mal = (a, k) => a.map(v => v * k), betrag = a => hypot(...a), skalar = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
export const winkelZwischen = (a, b) => betrag(a) && betrag(b) ? acos(Math.max(-1, Math.min(1, skalar(a, b) / betrag(a) / betrag(b)))) * 180 / PI : 0;
// ---------------------------------------------------------------- Ende der Rechnung

const SCHAU = ['Orte A, B', 'A nach B', 'Summe', 'Gerade'], F = { a: 'pfeilrot', b: 'pfeilblau', c: 'pfeilgruen' };
neueMaterialien({ pfeilrot: { color: '#c62a2a', roughness: .5 }, pfeilblau: { color: '#2257b8', roughness: .5 }, pfeilgruen: { color: '#1f8a45', roughness: .5 }, pfeilgrau: { color: '#8b9298', roughness: .7 } });
MODELLE.vektorplatz = { baue: s => { s.basis = new THREE.Matrix4().makeRotationY(PI / 4).setPosition(0, .013, -.2); vektorecke(s); s.basis = new THREE.Matrix4(); }, schatten: [0] };
const spalte = v => `( ${v.map(q => zahl(q, q % 1 ? 1 : 0)).join(' | ')} )`;

export class Vektormodell extends Messplatz {
  titel = 'Vektoren im Raum';
  wissen = '<li><b>Ablesen</b> · Jeder Pfeil hat drei Koordinaten. Schau senkrecht auf eine Platte, dann liest du zwei davon ab.</li><li><b>Schatten</b> · Die Hilfslinien zeigen den Quader, dessen Raumdiagonale der Pfeil ist. Daraus folgt seine Länge mit zweimal Pythagoras.</li><li><b>Verbindungsvektor</b> · Von A nach B kommst du mit b − a. Warum steht das Ziel vorn?</li><li><b>Summe</b> · Hänge den zweiten Pfeil an die Spitze des ersten. Ändert sich das Ergebnis, wenn du die Reihenfolge tauschst?</li><li><b>Gerade</b> · Beim Start in A geht es t-mal in Richtung b. Verändere t und verfolge, wo der grüne Pfeil hinzeigt. So bewegt sich auch ein Körper mit konstanter Geschwindigkeit.</li>';
  verbinde() {} zieheKabel() { return false; }
  constructor(app) {
    super(); const mein = t => t.modell === 'vektorecke'; this.richteEin(app, { name: 'Vektormodell auf dem Tisch', kurz: 'Vektormodell', modell: 'vektorplatz', mass: [.52, .34, .52], teile: mein, einzeln: mein, leiste: [0, 0, 0] }); this.t.u = ['vektormodell']; this.beginne(); const r = (k, i, name) => ({ art: 'regler', name, min: 0, max: i === 2 ? 9 : 10, stufe: 1, lies: () => this[k][i], stelle: v => { this[k] = this[k].map((q, j) => j === i ? v : q); this.offen_ = false; this.zeige(); this.app.unruhe(); }, text: v => '' + v }); const t_ = { ...this.regler('Parameter t', 't_', 0, 1.5, .1, '', 1, v => { this.t_ = v; this.offen_ = false; this.zeige(); this.app.unruhe(); }), wenn: () => this.schau === 3 };
    this.felder = [
      this.wahl('Zeigen', 'schau', SCHAU, i => { this.schau = i; this.offen_ = false; this.zeige(); }), ...reihe(3).map(i => r('a', i, `Roter Pfeil a, x${'₁₂₃'[i]}`)), ...reihe(3).map(i => r('b', i, `Blauer Pfeil b, x${'₁₂₃'[i]}`)), t_,
      tasten(knopf(() => this.linien ? 'Hilfslinien weg' : 'Hilfslinien', () => { this.linien = !this.linien; this.zeige(); }), knopf(() => this.offen_ ? 'Lösung verbergen' : 'Lösung zeigen', () => { this.offen_ = !this.offen_; }, true)), this.wahl('Blick', 'sicht', ['schräg', 'auf x₁ und x₃', 'auf x₂ und x₃', 'von oben'], i => { this.sicht = i; this.app.geraeteplatz.passe(true); }),
      { art: 'werte', liste: [[() => ['Länge von a', 'Vektor von A nach B', 'Summe a + b', 'Punkt a + t · b'][this.schau], () => this.loesung(0)], [() => ['Länge von b', 'Abstand von A und B', 'Länge der Summe', 'Abstand vom Ursprung'][this.schau], () => this.loesung(1)], [() => ['Winkel zwischen a und b', 'Mitte zwischen A und B', 'Skalarprodukt a · b', 'Weg von A aus'][this.schau], () => this.loesung(2)]] },
    ];
  }
  beginne() { Object.assign(this, { schau: 0, a: [6, 2, 5], b: [2, 7, 4], t_: .5, linien: true, offen_: false, sicht: 0 }); }
  get c() { const { a, b } = this; return this.schau === 1 ? minus(b, a) : this.schau === 2 ? plus(a, b) : plus(a, mal(b, this.t_)); }
  loesung(i) { if (!this.offen_) return '?'; const { a, b, c } = this; return [[() => zahl(betrag(a), 2), () => zahl(betrag(b), 2), () => zahl(winkelZwischen(a, b), 1) + '°'], [() => spalte(c), () => zahl(betrag(c), 2), () => `( ${mal(plus(a, b), .5).map(q => zahl(q, q % 1 ? 1 : 0)).join(' | ')} )`], [() => spalte(c), () => zahl(betrag(c), 2), () => zahl(skalar(a, b))], [() => spalte(c), () => zahl(betrag(c), 2), () => zahl(betrag(b) * this.t_, 2)]][this.schau][i](); }
  leer(an) { if (an) this.offen_ = !this.offen_; }
  tipp() { return this.offen_ ? 'Ändere einen der beiden Pfeile und rechne zuerst selbst.' : ['Lies die Koordinaten der Spitzen ab und berechne beide Längen.', 'Wie kommt man von der roten zur blauen Spitze? Schreibe die drei Schritte auf.', 'Der blaue Pfeil hängt an der Spitze des roten. Wohin zeigt die Summe?', 'Der blaue Pfeil gibt die Richtung vor. Wo landest du bei t = 0, wo bei t = 1?'][this.schau]; }
  blick() { const w = this.t.ort.g, m = this.welt(0, .17, .02); return [{ a: 0, b: .42 }, { a: PI / 4, b: .06 }, { a: -PI / 4, b: .06 }, { a: 0, b: 1.45 }].map(q => ({ mitte: m, w, ...q, breite: .56, hoch: .46, von: .6, bis: 1.4 }))[this.sicht]; }
  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), T = this.T = {}; T.ecke = new THREE.Group(); T.ecke.position.set(0, .013, -.2); T.ecke.rotation.y = PI / 4; g.add(T.ecke); const m = imModell([VM.n1 / 2, VM.n2 / 2, 0]); W.eben(new THREE.PlaneGeometry(.45, .45).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: schattenbild(), transparent: true, depthWrite: false, toneMapped: false, opacity: .45, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), m.x, -.012, m.z, T.ecke); const pfeil = m => { const G = new THREE.Group(); T.ecke.add(G); const st = W.gruppe(s => s.zyl(m, .0032, 1, 0, .5, 0, { n: 16 }), 0, 0, 0, G), sp = W.gruppe(s => s.dazu(m, new THREE.ConeGeometry(.0088, .024, 24), 0, -.012, 0), 0, 0, 0, G); return { G, st, sp }; };
    T.pa = pfeil(F.a); T.pb = pfeil(F.b); T.pb2 = pfeil(F.b); T.pc = pfeil(F.c); T.linie = reihe(18).map(i => { const n = new THREE.Mesh(new THREE.CylinderGeometry(.0009, .0009, 1, 6).translate(0, .5, 0), mat('pfeilgrau~', raum)); n.raycast = () => {}; T.ecke.add(n); return n; }); this.zeige();
  }
  zeige() {
    const T = this.T; if (!T?.pa) return; const hoch = new THREE.Vector3(0, 1, 0), lege = (P, von, nach) => { const a = imModell(von), d = imModell(nach).sub(a), l = d.length(); P.G.visible = l > .004; if (!P.G.visible) return; P.G.position.copy(a); P.G.quaternion.setFromUnitVectors(hoch, d.normalize()); P.st.scale.y = Math.max(.001, l - .02); P.sp.position.y = l; }, { a, b, schau: s } = this, O = [0, 0, 0];
    lege(T.pa, O, a); lege(T.pb, O, b); T.pb2.G.visible = false; if (s === 2 || s === 3) lege(T.pb2, a, plus(a, b)); if (s === 3) T.pb.G.visible = false; T.pc.G.visible = false; if (s === 1) lege(T.pc, a, b); if (s > 1) lege(T.pc, O, this.c);
    const linie = (i, p, q) => { const n = T.linie[i], u = imModell(p), d = imModell(q).sub(u), l = d.length(); n.visible = this.linien && l > .002; if (!n.visible) return; n.position.copy(u); n.quaternion.setFromUnitVectors(hoch, d.normalize()); n.scale.y = l; }; [a, b].forEach((v, k) => { const [x, y, z] = v, P = [[[x, 0, 0], [x, y, 0]], [[0, y, 0], [x, y, 0]], [[x, y, 0], [x, y, z]], [[0, 0, z], [x, 0, z]], [[0, 0, z], [0, y, z]], [[x, 0, z], [x, y, z]], [[0, y, z], [x, y, z]], [[x, 0, 0], [x, 0, z]], [[0, y, 0], [0, y, z]]]; P.forEach(([p, q], i) => linie(k * 9 + i, p, q)); });
  }
  aktualisiere() { return false; }
}
