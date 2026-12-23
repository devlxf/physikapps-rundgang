// Die Pulte in A314 und A316 sind höhenverstellbar (Foto 121525): Handschalter
// rechts unter der Tischkante. Bildschirm, Dokumentenkamera und alles, was
// jemand abgestellt hat, fahren mit; die Kabel biegen sich.
import * as THREE from 'three';
import { MOEBEL, TERMINALS } from './plan.js';
import { Sammler, gruppe } from './bau.js';
import { leinwand, texturMat } from './material.js';
import { baueArt } from './moebel.js';
import { neuesMoebel, setze, schatten } from './beweglich.js';

export const pulte = {};
const TIEF = -.1, HOCH = .33, TEMPO = .05;        // Hub in Metern; höher ginge der Bildschirm ans Deckenterminal
const PLATTE = .77, hoehe = P => Math.round((PLATTE + P.ist) * 100) + ' cm';

// Kabel zwischen Pult und Festem: Jeder Punkt fährt nach seiner Höhe anteilig mit.
// oben = Höhe, ab der nichts mehr mitfährt, unten = Höhe, ab der alles mitfährt (oder umgekehrt)
export function biegsam(P, ziel, fest, mit) {
  for (const n of ziel.children) if (n.isMesh) { const p = n.geometry.attributes.position; P.kabel.push({ n, p, y: Float32Array.from({ length: p.count }, (_, i) => p.getY(i)), fest, mit }); n.frustumCulled = false; }
}
function biege(P) { for (const { p, y, fest, mit } of P.kabel) { for (let i = 0; i < p.count; i++) p.setY(i, y[i] + P.ist * Math.min(1, Math.max(0, (y[i] - fest) / (mit - fest)))); p.needsUpdate = true; } }

class Pult {
  constructor(m, welt) {
    Object.assign(this, { ist: 0, soll: 0, letztes: -1, kabel: [], raum: m.raum }); const r = m.raum, bau = art => { const s = new Sammler(r), g = new THREE.Group(); baueArt(s, m, r, welt, art); s.fertig(g); return g; };
    const T = this.T = neuesMoebel(m, { platte: [[0, 0, m.b, m.t, .71, PLATTE]], quader: [[(m.dreh ? 1 : -1) * .3, .05, .56, .06, PLATTE, 1.24], [(m.dreh ? -1 : 1) * .42, -.13, .24, .18, PLATTE, 1.19], ...[-1, 1].flatMap(v => [[v * (m.b / 2 - .28), 0, .08, .07, .02, .71], [v * (m.b / 2 - .28), 0, .07, m.t - .06, 0, .036]])] });
    T.flaechen.forEach((k, i) => { if (i > 2) k.mit = 0; }); T.hub = true; T.aktion = { raeume: [r] }; gruppe(welt, r).add(T.g); this.fest = bau('pultFuss'); this.mitte = bau('pultMitte'); this.oben = bau('pult'); T.g.add(this.fest, this.mitte, this.oben, schatten(T));
    // Handschalter
    const x = m.b / 2 - .16, z = m.t / 2 + .012, s = new Sammler(r), schalter = new THREE.Group(), bild = leinwand(256, 128, (g, b, h) => { g.fillStyle = '#17181a'; g.fillRect(0, 0, b, h); g.fillStyle = '#e8e8e4'; for (const [c, d] of [[70, -1], [186, 1]]) { g.beginPath(); g.moveTo(c - 26, 64 - d * 16); g.lineTo(c + 26, 64 - d * 16); g.lineTo(c, 64 + d * 20); g.fill(); } });
    s.kasten('schwarz', .12, .022, .075, 0, 0, 0).fertig(schalter); const f = new THREE.Mesh(new THREE.PlaneGeometry(.112, .056).rotateX(-Math.PI / 2), texturMat(bild, r, { roughness: .5 })); f.position.set(0, .0117, .006); schalter.add(f); schalter.position.set(x, .735, z); schalter.rotation.x = .3; this.oben.add(schalter);
    const griff = (ziel, b, h, t, X, Y, Z, text, tun) => { const k = new THREE.Mesh(new THREE.BoxGeometry(b, h, t)); k.visible = false; k.position.set(X, Y, Z); k.userData.aktion = { raeume: [r], reichweite: 2.2, text, tun }; ziel.add(k); }, laeuft = () => this.ist !== this.soll;
    griff(schalter, .06, .05, .09, -.03, .01, .005, () => laeuft() ? 'Pult anhalten' : this.ist >= HOCH ? 'Pult steht ganz oben · ' + hoehe(this) : 'Pult hochfahren · ' + hoehe(this), () => this.fahre(1)); griff(schalter, .06, .05, .09, .03, .01, .005, () => laeuft() ? 'Pult anhalten' : this.ist <= TIEF ? 'Pult steht ganz unten · ' + hoehe(this) : 'Pult herunterfahren · ' + hoehe(this), () => this.fahre(-1));
    const wohin = () => this.ist >= HOCH ? -1 : this.ist <= TIEF ? 1 : -this.letztes, text = () => laeuft() ? 'Pult anhalten' : `Pult ${wohin() > 0 ? 'hochfahren' : 'herunterfahren'} · ${hoehe(this)}`, tun = () => this.fahre(wohin());
    griff(this.oben, m.b, .05, .03, 0, .735, m.t / 2 - .01, text, tun); for (const v of [-1, 1]) griff(T.g, .1, .6, .1, v * (m.b / 2 - .28), .34, 0, text, tun);
    // Kabel: vom Lehrerterminal hinter den Bildschirm. Der Strom kommt in A314 vom Boden, in A316 ebenfalls aus dem Terminal (Foto 120015)
    if (r === 'A314') { const zumBoden = new Sammler(r), unten = new THREE.Group(); zumBoden.rohr('schwarz', [[-.25, .776, -.2], [-.4, .776, -.34], [-.45, .75, -.41], [-.5, .4, -.3], [-.6, .08, -.35], [-.7, .012, -.8]], .006, 5).fertig(unten); T.g.add(unten); biegsam(this, unten, .03, .75); }
    const te = TERMINALS.find(t => t.raum === r && t.lehrer), k = te.vorn, oben = new Sammler(r), haengt = new THREE.Group(), y = 1.705; if (r === 'A314') for (const [f, d, h] of [['schwarz', -.03, .04], ['gruen', .04, .06], ['schwarz', -.05, -.03], ['gruen', .05, .02], ['schwarz', .11, .04]]) oben.rohr(f, [[te.x + d * k, y + h, te.z + .065 * k], [te.x + (d + .01) * k, y + h - .04, te.z + .1 * k], [te.x + (d * 1.4 + .02) * k, y - .3, te.z + .06 * k], [te.x + (d * 1.6 - .05) * k, 1.1, te.z - .1 * k], [te.x + (d - .1) * k, .79, te.z - .22 * k]], .0045, 5);
    else { // rechtes Steckfeld: Netzstecker in der roten Steckdose, Kabel zur Steckdosenleiste am hinteren Tischrand; daneben zwei Netzwerkkabel. dx zählt von der Lehrkraft aus nach rechts, dz zu ihr hin
      const W = l => l.map(([dx, Y, dz]) => [te.x + dx * k, Y, te.z + dz * k]), an = (f, R, h, dx, Y, dz, o = {}) => { const [[x, Q, z]] = W([[dx, Y, dz]]); oben.zyl(f, R, h, x, Q, z, { rx: Math.PI / 2, n: 20, ...o }); };
      an('schwarz', .0215, .012, .111, 1.745, .066); an('schwarz', .017, .03, .111, 1.743, .084, { rx: Math.PI / 2 + .25 * k }); oben.rohr('schwarz', W([[.111, 1.742, .094], [.113, 1.722, .112], [.118, 1.66, .118], [.128, 1.45, .09], [.15, 1.2, .0], [.2, 1.0, -.14], [.262, .9, -.27], [.28, .868, -.3], [.28, .845, -.302]]), .0052, 8); an('schwarz', .019, .026, .28, .848, -.302, { rx: 0 });
      for (const [a, p] of [[.036, [[.036, 1.728, .078], [.035, 1.7, .098], [.03, 1.55, .09], [-.02, 1.2, .0], [-.08, .92, -.16], [-.1, .79, -.24]]], [.054, [[.054, 1.728, .078], [.06, 1.7, .1], [.082, 1.5, .1], [.1, 1.25, .02], [.165, 1.0, -.13], [.2, .84, -.24], [.12, .782, -.25]]]]) { const [[x, Q, z]] = W([[a, 1.742, .068]]); oben.kasten('hellgrau', .013, .014, .02, x, Q, z).rohr('gruen', W(p), .003, 6); }
    }
    oben.fertig(haengt); gruppe(welt, r).add(haengt); biegsam(this, haengt, 1.65, .95);
  }
  fahre(r) { if (this.ist !== this.soll) { this.soll = this.ist; return; } this.letztes = r; this.soll = r > 0 ? HOCH : TIEF; }
  schritt(dt) { if (this.ist === this.soll) return false; const d = this.soll - this.ist; this.ist = Math.abs(d) <= dt * TEMPO ? this.soll : this.ist + Math.sign(d) * dt * TEMPO; this.stelle(); return true; }
  stelle() { const T = this.T; this.oben.position.y = this.ist; this.mitte.position.y = this.ist / 2; biege(this); setze(T, T.x, T.z, T.w, this.ist); }
}
export function bauePulte(welt) { for (const m of MOEBEL) if (m.art === 'pult') pulte[m.raum] = new Pult(m, welt); }
export function pultSchritt(dt) { let b = false; for (const r in pulte) if (pulte[r].schritt(dt)) b = true; return b; }
