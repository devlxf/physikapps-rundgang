// Licht und Verdunkelung: Schalter neben den Türen, Lamellen (Jalousien) vor
// den Fenstern, blickdichte Rollos innen in der Laibung.
// Wie hell es dadurch wird, mischt material.js aus den vorberechneten Kanälen.
import * as THREE from 'three';
import { RAEUME, OEFFNUNGEN, KANAELE, KANALZAHL } from './plan.js';
import { Sammler, gruppe } from './bau.js';
import { mat, leinwand, texturMat, setzeLicht, faerbe, gewoehne } from './material.js';
import { bestelleSonde } from './sonden.js';

const T_LAMELLEN = 9, T_ROLLO = 7, T_LAMPE = .18;          // Sekunden für den ganzen Weg
export const raeume = {}, beiLicht = [];                   // beiLicht: wer Fotos nachbelichten muss
export const hinweis = { zeige() {} };                     // Meldung an den Benutzer, trägt fensterfluegel.js ein
const treppe = (x, a, b) => Math.min(1, Math.max(0, (x - a) / (b - a)));

// ---------------------------------------------------------------- Antriebe
// ist läuft auf soll zu; ein zweiter Druck hält an, der nächste kehrt um
export class Antrieb {
  constructor(name, dauer) { Object.assign(this, { name, dauer, ist: 0, soll: 0, letztes: 0 }); }
  get laeuft() { return this.ist !== this.soll; }
  druecke() { if (this.laeuft) this.soll = this.ist; else { this.letztes = this.ist <= 0 ? 1 : this.ist >= 1 ? 0 : 1 - this.letztes; this.soll = this.letztes; } }
  schritt(dt) { if (!this.laeuft || this.wartet?.()) return false; const d = this.soll - this.ist, T = this.eile || this.dauer; this.ist = Math.abs(d) <= dt / T ? this.soll : this.ist + Math.sign(d) * dt / T; if (!this.laeuft) this.eile = 0; this.stelle?.(); return true; } // eile: Dauer für diese eine Fahrt (Zeitraffer in der Tour)
  text() { return this.name + (this.laeuft ? ' anhalten' : (this.ist <= 0 ? 1 : this.ist >= 1 ? 0 : 1 - this.letztes) ? ' herunterfahren' : ' hochfahren'); }
}
class Lampe {
  constructor(name, raum, kanal) { Object.assign(this, { name, kanal, ist: 1, soll: 1, m: mat('leuchte:' + kanal, raum) }); this.stark = this.m.emissiveIntensity; }
  schritt(dt) { if (this.ist === this.soll) return false; const d = this.soll - this.ist; this.ist = Math.abs(d) <= dt / T_LAMPE ? this.soll : this.ist + Math.sign(d) * dt / T_LAMPE; this.m.emissiveIntensity = this.stark * this.ist; return true; }
}

// ---------------------------------------------------------------- Lamellen und Rollo eines Fensters
const LAMELLE = .072, BREIT = .08;
function lamellen(o, ziel) {
  const nachInnen = o.id.startsWith('F313') ? -1 : 1, aussen = nachInnen > 0 ? o.von : o.bis, L = o.b - o.a - .03, n = Math.ceil((o.y1 - o.y0) / LAMELLE) + 1, g = new THREE.BoxGeometry(BREIT, .0025, L, 4, 1, 1), p = g.attributes.position, c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const u = p.getX(i) / BREIT * 2 * nachInnen; p.setY(i, p.getY(i) - .006 * u * u); const h = .17 + .13 * (u + 1) / 2 + (p.getY(i) > 0 ? .05 : 0); c.set([h * .95, h * .98, h], i * 3); } // zum Raum hin etwas heller
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  const m = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }), n); m.name = 'Lamellen'; m.frustumCulled = false; ziel.add(m);
  const x = aussen - nachInnen * .05, z = (o.a + o.b) / 2, M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), E = new THREE.Vector3(1, 1, 1), A = new THREE.Vector3(0, 0, 1);
  return s => { // erst herunter, dann drehen sich die Lamellen zu
    const weg = treppe(s, 0, .88), zu = treppe(s, .88, 1), unten = o.y1 + .2 - weg * (o.y1 + .2 - o.y0 - .01); Q.setFromAxisAngle(A, nachInnen * (.2 + .82 * zu)); m.visible = s > 0;
    for (let i = 0; i < n; i++) { P.set(x, Math.max(o.y1 - .01 - i * LAMELLE, unten + (n - 1 - i) * .007), z); m.setMatrixAt(i, M.compose(P, Q, E)); } m.instanceMatrix.needsUpdate = true;
  };
}
function rollo(o, raum, ziel) { // schwarze Führungsschienen wie auf Foto 121530
  const s = new Sammler(raum), x = o.bis - .035, z = (o.a + o.b) / 2, H = o.y1 - o.y0, L = o.b - o.a;
  for (const v of [o.a + .017, o.b - .017]) s.kasten('schwarz', .016, H - .02, .005, x, o.y0 + H / 2, v).kasten('hellgrau', .004, H - .02, .008, x + .012, o.y0 + H / 2, v).kasten('hellgrau', .004, H - .02, .008, x - .012, o.y0 + H / 2, v);
  s.kasten('schwarz', .018, .005, L - .03, x, o.y1 - .017, z).kasten('hellgrau', .004, .008, L - .03, x + .013, o.y1 - .017, z).fertig(ziel);
  const tuch = new THREE.Mesh(new THREE.BoxGeometry(.002, 1, L - .026), mat('rollo', raum)), leiste = new THREE.Mesh(new THREE.BoxGeometry(.012, .028, L - .034), mat('alu', raum)); tuch.name = 'Rollo'; ziel.add(tuch, leiste); tuch.position.set(x, 0, z); leiste.position.set(x, 0, z);
  return s => { const l = s * (H - .035) + .004; tuch.scale.y = l; tuch.position.y = o.y1 - .015 - l / 2; leiste.position.y = o.y1 - .015 - l; tuch.visible = s > 0; };
}

// ---------------------------------------------------------------- Schalter
// felder: Spalten von links nach rechts, darin von oben nach unten.
// l = Licht (ein oder zwei Kanäle), j = Lamellen, r = Rollo, d = Steckdose, a = alle Lampen
const SAAL = [[{ l: ['Tafel', 'Fenster'] }, { l: ['Mitte', 'Tür'] }, { d: 1 }], [{ j: 'vorne' }, { j: 'hinten' }, { r: 1 }]];
const TAFELN = [
  { raum: 'A316', wand: 'N', u: 7.04, y: 1.08, felder: SAAL }, { raum: 'A314', wand: 'S', u: 7.04, y: 1.08, felder: SAAL },
  { raum: 'A315', wand: 'S', u: 7.152, y: 1.08, felder: [[{ l: ['vorne', 'hinten'] }, { j: '' }, { r: 1 }, { d: 1 }]] },
  { raum: 'A315', wand: 'O', u: 11.565, y: 1.06, felder: [[{ l: ['vorne', 'hinten'] }, { j: '' }, { r: 1 }, { d: 1 }]] },
  { raum: 'A313', wand: 'S', u: 13.5, y: .92, felder: [[{ l: ['vorne', 'hinten'] }, { a: ['vorne', 'hinten'] }, { j: 'vorne' }, { j: 'hinten' }, { d: 1 }]] },
  { raum: 'A314', wand: 'O', u: 9.44, y: 1.1, felder: [[{ a: ['Fenster', 'Mitte', 'Tür'] }, { l: ['Tafel'] }]] }, { raum: 'A316', wand: 'O', u: 21.35, y: 1.1, felder: [[{ a: ['Fenster', 'Mitte', 'Tür'] }, { l: ['Tafel'] }]] },
];
const F = .071;
function male(g, x, y, w, f) { // ein Feld, 160 × 160 Bildpunkte
  g.fillStyle = '#f1f0eb'; g.fillRect(x, y, w, w); g.strokeStyle = 'rgba(60,62,66,.55)'; g.lineWidth = 2.5; g.strokeRect(x + 3, y + 3, w - 6, w - 6); g.fillStyle = '#54585c'; g.textAlign = 'center'; g.font = '600 21px Arial, Helvetica, sans-serif'; const m = x + w / 2;
  const birne = (cx, cy) => { g.lineWidth = 2.5; g.strokeStyle = '#54585c'; g.beginPath(); g.arc(cx, cy, 10, 0, 7); g.moveTo(cx - 7, cy - 7); g.lineTo(cx + 7, cy + 7); g.moveTo(cx + 7, cy - 7); g.lineTo(cx - 7, cy + 7); g.stroke(); };
  if (f.l) { const n = f.l.length; if (n > 1) { g.beginPath(); g.moveTo(m, y + 4); g.lineTo(m, y + w - 4); g.stroke(); } f.l.forEach((t, i) => { const c = x + w * (2 * i + 1) / (2 * n); birne(c, y + 62); g.font = `600 ${n > 1 ? 17 : 21}px Arial, Helvetica, sans-serif`; g.fillText(t, c, y + 118); }); }
  else if (f.a) { for (const d of [-26, 0, 26]) birne(m + d, y + 62); g.fillText('alle', m, y + 118); }
  else if (f.d) { g.fillStyle = '#e3e2dc'; g.beginPath(); g.arc(m, y + w / 2, 56, 0, 7); g.fill(); g.strokeStyle = 'rgba(60,62,66,.5)'; g.stroke(); g.fillStyle = '#25272a'; for (const d of [-24, 24]) { g.beginPath(); g.arc(m + d, y + w / 2, 7, 0, 7); g.fill(); } g.fillStyle = '#9b9b96'; for (const d of [-50, 36]) g.fillRect(m - 7, y + w / 2 + d, 14, 14); }
  else { g.beginPath(); for (const [c, v] of [[y + 34, -1], [y + 74, 1]]) { g.moveTo(m, c + v * 12); g.lineTo(m - 13, c - v * 8); g.lineTo(m + 13, c - v * 8); } g.fill(); g.font = '600 20px Arial, Helvetica, sans-serif'; g.fillText(f.r ? 'Rollo' : 'Lamellen', m, y + 114); if (f.j) g.fillText(f.j, m, y + 137); }
}
function schalttafel(t, welt) {
  const r = RAEUME[t.raum], quer = t.wand === 'O' || t.wand === 'W', R = raeume[t.raum], g = new THREE.Group(), n = t.felder.length, h = Math.max(...t.felder.map(s => s.length)), B = n * F + (n - 1) * .012 + .012, H = h * F + .012;
  g.position.set(quer ? (t.wand === 'O' ? r.x1 : r.x0) : t.u, t.y, quer ? t.u : t.wand === 'S' ? r.z1 : r.z0); g.rotation.y = { N: 0, S: Math.PI, O: -Math.PI / 2, W: Math.PI / 2 }[t.wand]; gruppe(welt, t.raum).add(g);
  const s = new Sammler(t.raum), griff = (x, y, b, hh, ding) => { const m = new THREE.Mesh(new THREE.BoxGeometry(b, hh, .05)); m.visible = false; m.position.set(x, y, .02); m.userData.aktion = { raeume: [t.raum], reichweite: 2.3, ...ding }; g.add(m); };
  t.felder.forEach((spalte, i) => {
    const x = (i - (n - 1) / 2) * (F + .012), hs = spalte.length * F, oben = H / 2 - .006; s.kasten('weiss', F + .01, hs + .01, .008, x, oben - hs / 2, .004);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(F, hs), texturMat(leinwand(160, 160 * spalte.length, c => spalte.forEach((f, k) => male(c, 0, k * 160, 160, f))), t.raum, { roughness: .45 })); p.position.set(x, oben - hs / 2, .0115); s.kasten('weiss', F - .002, hs - .002, .006, x, oben - hs / 2, .008); g.add(p);
    spalte.forEach((f, k) => {
      const y = oben - (k + .5) * F, licht = (namen, X, b) => { const l = namen.map(n => R.lampen.find(l => l.name === n)); s.kasten('glimm', .013, .0036, .001, X, y + .028, .0122); griff(X, y, b, F, { text: () => (namen.length > 1 ? 'alle Lampen' : 'Licht ' + namen[0]) + (l.some(l => l.soll) ? ' ausschalten' : ' einschalten'), tun: () => { const an = l.some(l => l.soll) ? 0 : 1; for (const q of l) q.soll = an; } }); };
      if (f.l) f.l.forEach((q, j) => licht([q], x + F * ((j + .5) / f.l.length - .5), F / f.l.length)); else if (f.a) licht(f.a, x, F);
      else if (!f.d) { const a = f.r ? R.rollo : R.lamellen.find(l => l.ort === f.j); griff(x, y, F, F, { text: () => a.sperre?.() ? a.name + ' gesperrt: Ein Fenster ist offen' : a.text(), tun: () => { const g = a.sperre?.(); if (g) hinweis.zeige(g); else a.druecke(); } }); }
    });
  });
  s.fertig(g);
}

// ---------------------------------------------------------------- Aufbau und Takt
export function baueLicht(welt) {
  for (const n in KANAELE) {
    const R = raeume[n] = { lampen: [], lamellen: [], rollo: null, offen: false, zeit: 0, ruhe: 0 }, ziel = gruppe(welt, n), tuecher = [];
    KANAELE[n].forEach((k, i) => {
      if (k.lampe) { R.lampen.push(new Lampe(k.lampe, n, i)); return; }
      const o = OEFFNUNGEN.find(o => o.id === k.fenster), a = new Antrieb('Lamellen' + (k.name && ' ' + k.name), T_LAMELLEN); a.ort = k.name; a.kanal = i; a.stelle = (f => () => f(a.ist))(lamellen(o, ziel)); a.stelle(); R.lamellen.push(a); if (n !== 'A313') tuecher.push(rollo(o, n, ziel));
    });
    if (tuecher.length) { R.rollo = new Antrieb('Rollo', T_ROLLO); R.rollo.stelle = () => { for (const f of tuecher) f(R.rollo.ist); }; R.rollo.stelle(); }
  }
  for (const t of TAFELN) schalttafel(t, welt);
}
let tageslicht = 1;
export function setzeTageslicht(hell) {
  tageslicht = .026 + .974*hell;
  for (const R of Object.values(raeume)) if (R.lamellen.length) {
    R.fertig = false;
    R.offen = true;
    R.ruhe = performance.now();
  }
}
// Vor dem Start: Lichtwerte ohne Übergang setzen, die Spiegelbilder entstehen erst danach
export function stelleLicht() { for (const n in raeume) { setzeLicht(n, lichtwerte(n)); raeume[n].offen = false; raeume[n].fertig = true; } for (const f of beiLicht) f(); }
const fenster = (a, R) => tageslicht * (1 - treppe(a.ist, 0, .88) * (.45 + .45 * treppe(a.ist, .88, 1))) * (1 - (R.rollo?.ist || 0));
// Abdunkeln: Lampen aus, Lamellen und Rollos zu. eile: Sekunden im Zeitraffer. Zurück kommt eine Funktion, die alles wieder so stellt wie vorher
// glimmen: So viel Licht der Lampen bleibt als farbiger Schimmer übrig, damit man den Raum noch ahnt (grossprojektion.js). ton: seine Farbe
export function verdunkle(raum, eile = 0, glimmen = 0, ton = [.5, .78, 1.35]) {
  const R = raeume[raum]; if (!R) return () => {}; const A = [...R.lamellen, R.rollo].filter(Boolean), lampen = R.lampen.map(l => l.soll), antriebe = A.map(a => a.soll); const fluegel = (R.fluegel || []).map(f => f.soll); for (const f of R.fluegel || []) f.soll = 0; for (const l of R.lampen) l.soll = 0; for (const a of A) { a.soll = a.letztes = 1; a.eile = eile; } const warGlimm = R.glimmSoll || 0; R.glimmSoll = glimmen; if (glimmen) R.ton = ton;
  return (eile = 0) => { R.glimmSoll = warGlimm; R.lampen.forEach((l, i) => { l.soll = lampen[i]; }); A.forEach((a, i) => { a.soll = a.letztes = antriebe[i]; a.eile = eile; }); (R.fluegel || []).forEach((f, i) => { f.soll = fluegel[i]; }); };
}
export const dunkelheit = raum => { const R = raeume[raum]; if (!R) return 0; return 1 - Math.min(1, lichtwerte(raum).reduce((a, b) => a + b, 0) / (R.lampen.length + R.lamellen.length || 1) * 1.15); }; // 0 hell, 1 dunkel
export function lichtwerte(n) { const R = raeume[n], w = new Array(KANALZAHL).fill(0); for (const l of R.lampen) w[l.kanal] = Math.max(l.ist, R.glimm || 0); for (const a of R.lamellen) w[a.kanal] = fenster(a, R); return w; }
export function lichtSchritt(dt, app, gebaut = true) {
  let bewegt = false; const jetzt = performance.now();
  for (const n in raeume) {
    const R = raeume[n]; let b = false; for (const a of [...R.lampen, ...R.lamellen, R.rollo]) if (a?.schritt(dt)) b = true; const gs = R.glimmSoll || 0, gi = R.glimm || 0; if (gs !== gi) { b = true; R.glimm = Math.abs(gs - gi) < .0008 ? gs : gi + (gs - gi) * Math.min(1, dt * 1.6); }
    if (b) { bewegt = R.offen = true; R.ruhe = jetzt; } if (!R.offen) continue; bewegt = true;
    if (jetzt - R.zeit > 45 || !b) { R.zeit = jetzt; if (b || !R.fertig) { setzeLicht(n, lichtwerte(n)); if (R.ton) faerbe(n, R.ton, (1 - Math.max(...R.lampen.map(l => l.ist), ...R.lamellen.map(a => fenster(a, R)))) * Math.min(1, (R.glimm || 0) / .02)); } R.fertig = !b; }
    if (!b && jetzt - R.ruhe > 350 && gebaut) { R.offen = R.fertig = false; bestelleSonde(app.renderer, app.welt, n); } // Spiegelbilder an das neue Licht anpassen
  }
  if (gewoehne(dt)) bewegt = true; if (bewegt) for (const f of beiLicht) f(); return bewegt;
}
