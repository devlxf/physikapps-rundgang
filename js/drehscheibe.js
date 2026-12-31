// Drehscheibe mit Stellmotor auf dem Rolltisch in A315 (Fotos 120528, 120535, 120543). Beim freien Begehen steht
// dort der Franck-Hertz-Versuch. Die Führung und die Versuchsliste bauen die Scheibe auf.
// Am Netzgerät lässt sich nur die Spannung stellen. Wie schnell sich die Scheibe
// dreht, zeigt nichts an: Dafür klebt ein blauer Punkt auf ihr. Drei rote
// Gummistopfen stehen auf der Scheibe: Reicht die Haftreibung nicht mehr, rutschen
// sie und fliegen davon, der äußere zuerst. Gerechnet wird in drehphysik.js, was
// stillsteht, ist drehtisch() in nachbau.js.
import * as THREE from 'three';
import { Sammler, gruppe, gruppen } from './bau.js';
import { mat, texturMat } from './material.js';
import { RAEUME, koerper } from './plan.js';
import { moebel, beiFahrt, drehe } from './beweglich.js';
import { DREHTISCH, drehtisch, drehplatte, drehstopfen } from './nachbau.js';
import { bodenkabel } from './bodenkabel.js';
import { DS, omegaBei, grenze, gleite } from './drehphysik.js';
import { GERAEUSCH as Ton, summen } from './ton.js';

const PI = Math.PI, OBEN = .752 + DREHTISCH.hoehe, LIEGT = .018, HOCH = new THREE.Vector3(0, 1, 0), NAMEN = ['innere', 'mittlere', 'äußere'];
const zahl = (x, n) => x.toFixed(n).replace('.', ','), klemm = (x, a, b) => Math.min(b, Math.max(a, x)), sanft = t => t * t * (3 - 2 * t);
export let drehscheibe = null; let feste = null; // feste: unbewegliche Dinge je Raum, an denen ein Stopfen abprallt

class Drehscheibe {
  U = 4; an = false; rampe = 0; pause = 0; w = 0; phi = 0; holt = false; text = '';
  constructor(app, T) {
    this.app = app; this.T = T; const r = T.raum, y = .752, vorher = new Set(T.g.children); this.teil(s => drehtisch(s, y), T.g); this.scheibe = this.teil(drehplatte, T.g); this.scheibe.position.set(DREHTISCH.x, OBEN, 0);
    this.stopfen = DS.radien.map((r0, i) => { const g = new THREE.Group(), m = this.teil(drehstopfen, g); return { i, g, m, r0, r: r0, art: 'haftet', x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, auf: null }; });
    // Frontplatte: vier Zeigerinstrumente wie am Gerät, darunter die Bedienung
    const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const t = this.bild = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const [fx, fy, fz] = DREHTISCH.feld;
    this.platte = new THREE.Mesh(new THREE.PlaneGeometry(.288, .144), texturMat(t, r, { roughness: .45 })); this.platte.position.set(fx, y + fy, fz); T.g.add(this.platte); this.leuchtet = new THREE.Mesh(new THREE.PlaneGeometry(.288, .144), new THREE.MeshBasicMaterial({ map: this.ziffern(), transparent: true, toneMapped: false, depthWrite: false })); this.leuchtet.position.set(fx, y + fy, fz + .0006); T.g.add(this.leuchtet);
    // Griffe
    const a = this.aktionen = [], kiste = (ziel, b, h, t2, x, Y, z, text, tun, weit = 2.4) => { const k = new THREE.Mesh(new THREE.BoxGeometry(b, h, t2)); k.visible = false; k.position.set(x, Y, z); k.userData.aktion = { raeume: [r], reichweite: weit, text, tun, dreh: this }; a.push(k.userData.aktion); ziel.add(k); return k; };
    kiste(T.g, .074, .07, .03, fx - .088, y + fy - .034, fz + .012, () => (this.U > 0 ? 'Spannung verringern' : 'Spannung steht auf null') + ' · ' + this.stand(), () => this.stelle(-1)); kiste(T.g, .074, .07, .03, fx - .012, y + fy - .034, fz + .012, () => (this.U < DS.uMax ? 'Spannung erhöhen' : 'höchste Spannung') + ' · ' + this.stand(), () => this.stelle(1)); kiste(T.g, .09, .15, .03, fx + .095, y + fy, fz + .012, () => 'Motor ' + (this.an ? 'ausschalten' : 'einschalten') + ' · ' + this.stand(), () => this.schalte());
    // Scheibe und Zeigerinstrumente führen zum Versuchsplatz (drehplatz.js); dort schaltet ein Klick auf die Scheibe den Motor
    const P = app, frei = 'Spannung einstellen und experimentieren'; kiste(T.g, .3, .075, .03, fx, y + fy + .04, fz + .008, () => P.drehplatz.offen ? 'Motor ' + (this.an ? 'ausschalten' : 'einschalten') : frei, () => P.drehplatz.offen ? this.schalte() : P.drehplatz.oeffne());
    kiste(T.g, .4, .075, .4, DREHTISCH.x, OBEN + .012, 0, () => !P.drehplatz.offen ? frei : this.fehlt() ? 'Motor anhalten und Stopfen wieder aufsetzen' : 'Motor ' + (this.an ? 'ausschalten' : 'einschalten'), () => !P.drehplatz.offen ? P.drehplatz.oeffne() : this.fehlt() ? this.setzeAuf() : this.schalte());
    for (const s of this.stopfen) { s.griff = kiste(s.g, .09, .08, .09, 0, .018, 0, () => 'Stopfen wieder aufsetzen', () => this.setzeAuf(), 2.8); Object.assign(s.griff.userData.aktion, { raeume: s.raeume = [], dreh: null, stopfen: s }); a.pop(); this.sitzt(s); }
    beiFahrt.push(t => { if (t === T) this.netzkabel(); if (t === T) for (const k of this.aktionen) k.raeume.splice(0, 9, ...(this.da ? T.aktion.raeume : [])); else for (const s of this.stopfen) if (s.auf === t && s.art === 'liegt') { s.art = 'fliegt'; s.auf = null; s.vx = s.vy = s.vz = s.dreh = 0; } }); this.male(); this.da = true; this.dinge = T.g.children.filter(n => !vorher.has(n)); // alles, was auf dem Rolltisch steht
  }
  teil(baue, ziel) { const s = new Sammler(this.T.raum), g = new THREE.Group(); baue(s); s.fertig(g); ziel.add(g); return g; }
  // Die Versuchsliste räumt zuerst den Rolltisch für die Drehscheibe frei.
  // Netzkabel vom Labornetzgerät über die Tischkante zur Wandsteckdose; fährt mit dem Rolltisch mit
  netzkabel() {
    const T = this.T, [x, , z] = DREHTISCH.feld, c = Math.cos(T.w), s = Math.sin(T.w), h = z - .262, W = (a, y, b) => [T.x + c * a + s * b, y, T.z - s * a + c * b]; this.kabel ??= bodenkabel(this.app);
    this.kabel(T.raum, this.da ? [W(x + .06, .8, h), W(x + .06, .79, h - .03), W(x + .07, .76, h - .09), W(x + .06, .762, -.37), W(x + .06, .73, -.425), W(x + .05, .35, -.43), W(x + .03, .04, -.44), W(x, .008, -.5)] : null);
  }
  stelleHin(da) {
    if (this.da === da) return; this.da = da; this.T.plan.belegt = da ? 'drehteller' : undefined; for (const n of this.dinge) if (!n.userData.aktion) n.visible = da; for (const k of this.aktionen) k.raeume.splice(0, 9, ...(da ? this.T.aktion.raeume : []));
    if (!da) { this.setzeAuf(true); this.an = false; this.w = 0; this.rampe = 0; summen(0, 34); this.brummt = false; } this.netzkabel(); this.app.beiHand?.(); this.app.unruhe?.(600);
  }
  stand = () => `${zahl(this.U, 1)} V`;
  fehlt = () => this.stopfen.some(s => s.art !== 'haftet' || s.r !== s.r0);

  // ------------------------------------------------------------ Bedienung
  stelle(d) { this.rampe = 0; const n = this.U / DS.stufe, u = klemm((d > 0 ? Math.floor(n + 1e-6) + 1 : Math.ceil(n - 1e-6) - 1) * DS.stufe, 0, DS.uMax); if (u !== this.U) Ton.rad(); this.U = u; this.male(); this.app.unruhe(); }
  stelleU(U) { this.rampe = 0; const u = klemm(U, 0, DS.uMax), n = x => Math.round(x / DS.stufe); if (n(u) !== n(this.U)) Ton.rad(); this.U = u; this.male(); this.app.unruhe(); } // in feinen Schritten, am Versuchsplatz
  schalte(an = !this.an) { this.rampe = 0; if (an !== this.an) Ton.lampe(); this.an = an; if (an && this.holt) { this.holt = false; for (const s of this.stopfen) if (s.art === 'kommt') this.sitzt(s); } this.male(); this.app.unruhe(); }
  setzeAuf(sofort = false) { this.rampe = 0; if (!this.fehlt()) return; this.an = false; this.holt = true; if (sofort) { this.w = 0; for (const s of this.stopfen) this.sitzt(s); this.holt = false; } this.male(); this.app.unruhe(); }
  // Für die geführte Tour: Die Spannung steigt Stufe um Stufe. Gibt zurück, wie es vorher war
  fuehreVor(bis = 10) { const alt = { U: this.U, an: this.an }; this.setzeAuf(true); this.w = 0; this.U = 4; this.an = true; this.rampe = bis; this.pause = 2; this.male(); return alt; }
  stelleHer(alt) { this.setzeAuf(true); for (const s of this.stopfen) s.bei = null; this.U = alt.U; this.an = alt.an; if (!alt.an) this.w = 0; this.male(); }
  male() {
    const t = [this.U, this.an].join(); if (t !== this.text) {
      this.text = t; const c = this.bild.image, q = c.getContext('2d'), schrift = (s, x, y, px, f = '#d9dcdd', dick = 600) => { q.fillStyle = f; q.font = `${dick} ${px}px Arial, Helvetica, sans-serif`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(s, x, y); };
      q.fillStyle = '#17181b'; q.fillRect(0, 0, 1024, 512); schrift('Labornetzgerät 0–12 V', 512, 26, 26, '#aeb3b6'); const I = this.an ? .35 + .05 * this.U : 0;
      [['V', this.U / 15], ['A', I / 3], ['V', .33], ['A', 0]].forEach(([e, k], i) => { // Zeigerinstrumente
        const x = 134 + i * 252, y = 206; q.fillStyle = '#efeee6'; q.beginPath(); q.roundRect(x - 108, 48, 216, 176, 8); q.fill(); q.strokeStyle = '#1b1c1f'; q.fillStyle = '#1b1c1f'; for (let j = 0; j <= 15; j++) { const w = PI * (1.22 + .56 * j / 15), l = j % 5 ? 12 : 24; q.lineWidth = j % 5 ? 3 : 5; q.beginPath(); q.moveTo(x + Math.cos(w) * 126, y + Math.sin(w) * 126); q.lineTo(x + Math.cos(w) * (126 - l), y + Math.sin(w) * (126 - l)); q.stroke(); } schrift(e, x, 168, 34, '#1b1c1f', 700);
        const w = PI * (1.22 + .56 * klemm(k, 0, 1)); q.strokeStyle = '#b3261e'; q.lineWidth = 5; q.beginPath(); q.moveTo(x, y); q.lineTo(x + Math.cos(w) * 118, y + Math.sin(w) * 118); q.stroke(); q.fillStyle = '#17181b'; q.fillRect(x - 108, 200, 216, 26); });
      for (const [x, s] of [[200, '−'], [470, '+']]) { q.fillStyle = '#d5d7d8'; q.beginPath(); q.roundRect(x - 62, 306, 124, 104, 12); q.fill(); schrift(s, x, 356, 88, '#22262a', 700); } const w = PI * (.75 + 1.5 * this.U / DS.uMax); q.fillStyle = '#3a3d42'; q.beginPath(); q.arc(335, 358, 58, 0, 7); q.fill(); q.strokeStyle = '#f2f2ee'; q.lineWidth = 8; q.beginPath(); q.moveTo(335 + Math.cos(w) * 24, 358 + Math.sin(w) * 24); q.lineTo(335 + Math.cos(w) * 54, 358 + Math.sin(w) * 54); q.stroke(); schrift('Spannung', 335, 268, 28, '#aeb3b6');
      q.fillStyle = this.an ? '#c0572f' : '#5d4238'; q.beginPath(); q.roundRect(790, 306, 170, 104, 12); q.fill(); schrift(this.an ? 'EIN' : 'AUS', 875, 358, 44, '#f6f4ee', 700); schrift('Motor', 875, 268, 28, '#aeb3b6'); schrift('Anzeige', 651, 268, 28, '#aeb3b6'); q.fillStyle = '#170706'; q.fillRect(556, 306, 190, 104); this.bild.needsUpdate = true;
    }
    if (t !== this.t2) { this.t2 = t; const q = this.zc; q.clearRect(0, 0, 1024, 512); q.fillStyle = '#ff5a3c'; q.textBaseline = 'middle'; q.textAlign = 'right'; q.font = '700 54px ui-monospace, Consolas, monospace'; q.fillText(zahl(this.U, 1), 700, 358); q.textAlign = 'left'; q.font = '600 34px Arial, Helvetica, sans-serif'; q.fillText('V', 706, 366); if (this.an) { q.fillStyle = '#4dff7a'; q.beginPath(); q.arc(984, 358, 9, 0, 7); q.fill(); } this.zt.needsUpdate = true; } // selbstleuchtende Ziffern
  }
  ziffern() { const c = document.createElement('canvas'); c.width = 1024; c.height = 512; this.zc = c.getContext('2d'); const t = this.zt = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }

  // ------------------------------------------------------------ Stopfen
  raumlicht(s, raum) { s.g.traverse(n => { if (n.isMesh && n.name) n.material = mat(n.name, raum); }); }
  sitzt(s) { s.art = 'haftet'; s.r = s.r0; if (s.bei && s.bei.r !== s.r0) s.bei = null; s.auf = s.von = null; s.m.position.y = 0; this.scheibe.add(s.g); s.g.position.set(s.r0, 0, 0); s.g.quaternion.identity(); this.raumlicht(s, this.T.raum); s.raeume.length = 0; }
  mitte() { const [a, c] = drehe(DREHTISCH.x, 0, this.T.w); return [this.T.x + a, this.T.z + c]; }
  loest(s) { // ab hier von außen betrachtet; bei: eingestellte Spannung und Abstand beim Wegrutschen
    s.bei = { U: this.U, r: s.r }; const raum = this.T.raum, [mx, mz] = this.mitte(); this.raum = raum; gruppe(this.app.welt, raum).attach(s.g); s.x = s.g.position.x - mx; s.z = s.g.position.z - mz; s.vx = this.w * s.z; s.vz = -this.w * s.x; s.art = 'gleitet'; s.raeume.splice(0, 9, raum); if (this.nah(5)) Ton.rutscht();
    const a = this.app; if (a.steuerung.raum === raum && !a.drehplatz?.offen && !a.tour?.laeuft && !a.escape?.laeuft) a.melde(`Der ${NAMEN[s.i]} Stopfen rutscht weg: bei ${this.stand()}.`, 3400);
  }
  nah(d) { const s = this.app.steuerung; return s.raum === this.T.raum && Math.hypot(s.x - this.T.x, s.z - this.T.z) < d; }
  faellt(s) { const [mx, mz] = this.mitte(), v = Math.hypot(s.vx, s.vz); s.x += mx; s.z += mz; s.y = OBEN + this.T.y + LIEGT; s.vy = 0; s.art = 'fliegt'; s.dreh = 5 + 6 * Math.random(); s.achse = new THREE.Vector3(s.vz, 0, -s.vx).divideScalar(v || 1); s.m.position.y = -LIEGT; s.g.position.set(s.x, s.y, s.z); }
  // Was liegt unter dem Stopfen? Höhe der Fläche und, wenn es ein Möbel ist, welches
  boden(s) {
    let h = 0, auf = null; for (const t of moebel) if (Math.abs(t.x - s.x) < 1.4 && Math.abs(t.z - s.z) < 1.4 && !t.auf) { const [u, v] = drehe(s.x - t.x, s.z - t.z, -t.w), f = (a, b, B, L, y) => { if (y <= s.y + .004 && y > h && Math.abs(u - a) < B / 2 && Math.abs(v - b) < L / 2) { h = y; auf = t; } }; for (const k of t.flaechen) f(k.u, k.v, k.b, k.t, k.y1); if (t === this.T) for (const [a, b, B, L, y] of DREHTISCH.quader) f(a, b, B, L, .752 + y); }
    for (const k of this.feste()) if (k.y1 <= s.y + .004 && k.y1 > h && s.x > k.x0 && s.x < k.x1 && s.z > k.z0 && s.z < k.z1) { h = k.y1; auf = null; } return [h, auf];
  }
  feste() { return ((feste ||= {})[this.raum] ||= koerper().filter(k => k.raum === this.raum)); }
  prallt(s) { // Wände, Schränke und das, was auf dem Tisch steht
    const R = RAEUME[this.raum], e = -.35, l = .02; if (s.x < R.x0 + l) { s.x = R.x0 + l; s.vx = Math.abs(s.vx * e); } if (s.x > R.x1 - l) { s.x = R.x1 - l; s.vx = -Math.abs(s.vx * e); } if (s.z < R.z0 + l) { s.z = R.z0 + l; s.vz = Math.abs(s.vz * e); } if (s.z > R.z1 - l) { s.z = R.z1 - l; s.vz = -Math.abs(s.vz * e); }
    for (const k of this.feste()) if (s.y > k.y0 && s.y < k.y1 - .005 && s.x > k.x0 - l && s.x < k.x1 + l && s.z > k.z0 - l && s.z < k.z1 + l) { const d = [s.x - k.x0 + l, k.x1 + l - s.x, s.z - k.z0 + l, k.z1 + l - s.z], m = Math.min(...d); if (m === d[0]) { s.x = k.x0 - l; s.vx = -Math.abs(s.vx * e); } else if (m === d[1]) { s.x = k.x1 + l; s.vx = Math.abs(s.vx * e); } else if (m === d[2]) { s.z = k.z0 - l; s.vz = -Math.abs(s.vz * e); } else { s.z = k.z1 + l; s.vz = Math.abs(s.vz * e); } }
    const T = this.T; if (s.y > .752 + T.y && s.y < 1 + T.y) for (const [a, b, B, L, y] of DREHTISCH.quader) { const [u, v] = drehe(s.x - T.x, s.z - T.z, -T.w), du = B / 2 + l - Math.abs(u - a), dv = L / 2 + l - Math.abs(v - b); if (s.y > .752 + T.y + y - .004 || du <= 0 || dv <= 0) continue; let [p, q] = drehe(s.vx, s.vz, -T.w), U = u, V = v; if (du < dv) { const g = Math.sign(u - a) || 1; U += g * du; p = g * Math.abs(p * e); } else { const g = Math.sign(v - b) || 1; V += g * dv; q = g * Math.abs(q * e); } const [x, z] = drehe(U, V, T.w); s.x = T.x + x; s.z = T.z + z; [s.vx, s.vz] = drehe(p, q, T.w); }
  }
  bewege(s, dt) {
    if (s.art === 'gleitet') { const a = gleite(s, this.w, dt), [mx, mz] = this.mitte(); s.g.position.x = mx + s.x; s.g.position.z = mz + s.z; if (a === 'haftet') { this.scheibe.attach(s.g); s.r = Math.hypot(s.x, s.z); s.art = 'haftet'; } else if (a === 'weg') this.faellt(s); return; }
    this.prallt(s); const [h, auf] = this.boden(s);
    if (s.art === 'fliegt') {
      s.vy -= 9.81 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; if (s.achse) s.g.quaternion.premultiply(Q.setFromAxisAngle(s.achse, s.dreh * dt));
      if (s.y < h + LIEGT && s.vy < 0) { s.y = h + LIEGT; if (s.vy < -.3 && this.nah(6)) Ton.plopp(klemm(-s.vy / 2.5, .15, 1)); s.vx *= .72; s.vz *= .72; if (s.vy < -.55) { s.vy *= -.42; s.dreh = 4 + 9 * Math.random(); } else { s.vy = 0; s.art = 'rollt'; s.auf = auf; s.lenk = (Math.random() < .5 ? -1 : 1) * (2 + 3 * Math.random()); s.weich = 0; } }
    } else if (s.art === 'rollt') { // auf der Seite; weil er kegelig ist, rollt er im Bogen
      if (h < s.y - LIEGT - .01) { s.art = 'fliegt'; s.auf = null; s.vy = 0; s.dreh = 4; return; } const v = Math.hypot(s.vx, s.vz), n = Math.max(0, v - .75 * dt), a = Math.atan2(s.vx, s.vz) + s.lenk * v * dt; s.vx = Math.sin(a) * n; s.vz = Math.cos(a) * n; s.x += s.vx * dt; s.z += s.vz * dt; s.weg = (s.weg || 0) + n * dt / LIEGT; s.weich = Math.min(1, s.weich + dt * 9);
      Q.setFromAxisAngle(HOCH, a).multiply(Q2.setFromAxisAngle(ACHSE, s.weg)).multiply(Q3.setFromAxisAngle(LAENGS, (s.lenk > 0 ? 1 : -1) * PI / 2)); s.g.quaternion.slerp(Q, s.weich); if (n === 0 && s.weich === 1) { s.art = 'liegt'; if (s.auf === this.T) { this.T.g.attach(s.g); return; } }
    }
    s.g.position.set(s.x, s.y, s.z);
  }
  hole(s, dt) { // im Bogen zurück an seinen Platz
    if (!s.von) { const p = s.g.getWorldPosition(new THREE.Vector3()); if (p.distanceTo(this.scheibe.getWorldPosition(V)) > 6) { this.sitzt(s); return; } this.scheibe.attach(s.g); s.von = s.g.position.clone(); s.dv = s.g.quaternion.clone(); s.mv = s.m.position.y; s.t = -.14 * s.i; s.art = 'kommt'; this.raumlicht(s, this.T.raum); }
    s.t = Math.min(1, s.t + dt / .8); const e = sanft(Math.max(0, s.t)); s.g.position.lerpVectors(s.von, V.set(s.r0, 0, 0), e); s.g.position.y += .16 * Math.sin(PI * e); s.g.quaternion.slerpQuaternions(s.dv, Q.identity(), e); s.m.position.y = s.mv * (1 - e); if (s.t === 1) { this.sitzt(s); if (this.nah(5)) Ton.plopp(.3); }
  }
  schritt(dt) {
    if (!this.da) return false; const ziel = this.an ? omegaBei(this.U) : 0; let bewegt = false;
    if (this.rampe && (this.pause -= dt) < 0) { this.pause = .42; this.U = Math.min(this.rampe, this.U + DS.stufe); if (this.U === this.rampe) this.rampe = 0; }
    if (this.w !== ziel) { this.w += (ziel - this.w) * (1 - Math.exp(-dt / (this.holt ? .45 : DS.traege))); if (Math.abs(this.w - ziel) < .012) this.w = ziel; }
    if (this.w) { this.phi = (this.phi + this.w * dt) % (2 * PI); this.scheibe.rotation.y = this.phi; bewegt = true; }
    for (const s of this.stopfen) { if (s.art === 'haftet' && this.w > grenze(s.r)) this.loest(s); if (s.art !== 'haftet' && s.art !== 'liegt' && s.art !== 'kommt') { const n = Math.ceil(dt * 240); for (let i = 0; i < n && !['liegt', 'haftet'].includes(s.art); i++) this.bewege(s, dt / n); bewegt = true; } }
    if (this.holt && this.w < .25) { this.w = 0; let fertig = true; for (const s of this.stopfen) if (s.art !== 'haftet' || s.r !== s.r0) { this.hole(s, dt); if (s.art !== 'haftet') fertig = false; } if (fertig) this.holt = false; bewegt = true; }
    if (bewegt || this.brummt) { const S = this.app.steuerung, d = Math.hypot(S.x - this.T.x, S.z - this.T.z), laut = this.w > .3 && S.raum === this.T.raum ? .05 * Math.min(1, this.w / 6) / (1 + d * d * .35) : 0; summen(laut, 34 + this.w * 7); this.brummt = laut > 0; this.male(); }
    return bewegt && !!gruppen[this.T.raum]?.visible;
  }
}
const Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), Q3 = new THREE.Quaternion(), V = new THREE.Vector3(), ACHSE = new THREE.Vector3(1, 0, 0), LAENGS = new THREE.Vector3(0, 0, 1);

export function baueDrehscheibe(app) { const T = moebel.find(t => t.plan.belegt === 'drehteller'); if (T) { T.plan = { ...T.plan }; app.drehscheibe = drehscheibe = new Drehscheibe(app, T); drehscheibe.stelleHin(false); } }
export const drehscheibeSchritt = dt => drehscheibe?.schritt(dt) || false;
