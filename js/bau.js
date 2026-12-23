// Das Gebäude: Raumflächen mit Öffnungen, Türen, Fenster, Glaswände, Aufzug,
// Treppe und die Umgebung draußen.
import * as THREE from 'three';
import { mergeGeometries } from './../vendor/BufferGeometryUtils.js';
import { RAEUME, OEFFNUNGEN, BLINDTUEREN, TREPPENLOCH, OBERLICHT, LEUCHTEN, loecher } from './plan.js';
import { baueSonnensystem } from './planeten.js';
import { flaeche, kachel, mat, bild, bildmat, leinwand, texturMat, lichtlage } from './material.js';

// ---------------------------------------------------------------- Sammler
// Fasst viele Kleinteile je Raum und Material zu einem Netz zusammen, damit
// die Grafikkarte wenige große statt tausender kleiner Aufträge bekommt.
const V = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler();
// Alles, was zu einem Raum gehört, hängt in dessen Gruppe: So lassen sich
// Räume, die man gerade nicht sehen kann, komplett überspringen.
export const gruppen = {};
export const gruppe = (welt, raum) => gruppen[raum] ||= (() => { const g = new THREE.Group(); g.name = raum; welt.add(g); return g; })();
export class Sammler {
  constructor(raum) { this.raum = raum; this.teile = {}; this.basis = new THREE.Matrix4(); }
  ort(x, y, z, grad = 0) { this.basis.makeRotationY(grad * Math.PI / 180).setPosition(x, y, z); return this; }
  dazu(m, geo, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone(); for (const a in g.attributes) if (!['position', 'normal', 'uv'].includes(a)) g.deleteAttribute(a);
    g.applyMatrix4(new THREE.Matrix4().compose(V.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), new THREE.Vector3(1, 1, 1))).applyMatrix4(this.basis);
    (this.teile[m] ||= []).push(g); return this;
  }
  kasten(m, b, h, t, x, y, z, rx, ry, rz) { return this.dazu(m, new THREE.BoxGeometry(b, h, t), x, y, z, rx, ry, rz); }
  zyl(m, r, h, x, y, z, { r2 = r, n = 14, rx, ry, rz, offen = false } = {}) { return this.dazu(m, new THREE.CylinderGeometry(r2, r, h, n, 1, offen), x, y, z, rx, ry, rz); }
  rohr(m, punkte, r = .012, n = 6, glatt = true) {
    const p = punkte.map(q => new THREE.Vector3(...q));
    if (glatt) return this.dazu(m, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p, false, 'catmullrom', .3), p.length * 4, r, n));
    for (let i = 1; i < p.length; i++) { const d = p[i].clone().sub(p[i - 1]), l = d.length(), g = new THREE.CylinderGeometry(r, r, l, n); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); const c = p[i].clone().add(p[i - 1]).multiplyScalar(.5); this.dazu(m, g, c.x, c.y, c.z); }
    return this;
  }
  fertig(ziel, materialVon = n => mat(n, this.raum)) {
    if (ziel.userData.welt) ziel = gruppe(ziel, this.raum);
    for (const m in this.teile) { const n = new THREE.Mesh(mergeGeometries(this.teile[m]), materialVon(m)); n.name = m; if (n.material.transparent) n.renderOrder = 2; ziel.add(n); }
    return ziel;
  }
}

// ---------------------------------------------------------------- Raumflächen
function raumflaeche(name, seite) {
  const r = RAEUME[name], liegt = seite === 'boden' || seite === 'decke', quer = seite === 'W' || seite === 'O';
  const [u0, u1] = quer ? [r.z0, r.z1] : [r.x0, r.x1], [v0, v1] = liegt ? [r.z0, r.z1] : [0, r.h];
  let art = seite === 'boden' ? r.boden : seite === 'decke' ? r.decke : r.wand[seite]; if (!liegt && art === 'rot') art = 'rotw';
  const loch = liegt ? (seite === 'boden' && name === 'TREPPE' ? [{ a: TREPPENLOCH.x0, b: TREPPENLOCH.x1, y0: TREPPENLOCH.z0, y1: TREPPENLOCH.z1 }] : seite === 'decke' && name === OBERLICHT.raum ? [{ a: OBERLICHT.x0, b: OBERLICHT.x1, y0: OBERLICHT.z0, y1: OBERLICHT.z1 }] : []) : loecher(name, seite);
  const schnitte = (a, b, w) => [...new Set([a, b, ...w.filter(x => x > a && x < b)])].sort((p, q) => p - q);
  const us = schnitte(u0, u1, loch.flatMap(l => [l.a, l.b])), vs = schnitte(v0, v1, loch.flatMap(l => [l.y0, l.y1]));
  const [px, py, nu, nv] = lichtlage.lage[name + '.' + seite], B = lichtlage.breite, H = lichtlage.hoehe;
  const ort = (u, v) => ({ boden: [u, 0, v], decke: [u, r.h, v], N: [u, v, r.z0], S: [u, v, r.z1], W: [r.x0, v, u], O: [r.x1, v, u] }[seite]);
  const nrm = { boden: [0, 1, 0], decke: [0, -1, 0], N: [0, 0, 1], S: [0, 0, -1], W: [1, 0, 0], O: [-1, 0, 0] }[seite];
  const drehsinn = { boden: 1, decke: 0, N: 0, S: 1, W: 1, O: 0 }[seite];
  // Lochdecken haben ringsum einen glatten Streifen
  const rand = art === 'loch' ? (name === 'A314' || name === 'A316' ? .14 : .42) : 0; if (rand) { us.push(u0 + rand, u1 - rand); vs.push(v0 + rand, v1 - rand); us.sort((p, q) => p - q); vs.sort((p, q) => p - q); }
  const netze = {}, ergebnis = [];
  for (let i = 1; i < us.length; i++) for (let j = 1; j < vs.length; j++) {
    const um = (us[i] + us[i - 1]) / 2, vm = (vs[j] + vs[j - 1]) / 2; if (us[i] - us[i - 1] < 1e-6 || vs[j] - vs[j - 1] < 1e-6 || loch.some(l => um > l.a && um < l.b && vm > l.y0 && vm < l.y1)) continue;
    const a = rand && (um < u0 + rand || um > u1 - rand || vm < v0 + rand || vm > v1 - rand) ? 'glatt' : art, [kb, kh] = kachel(a), z = netze[a] ||= { pos: [], no: [], uv: [], uv1: [] };
    const e = [[us[i - 1], vs[j - 1]], [us[i], vs[j - 1]], [us[i], vs[j]], [us[i - 1], vs[j]]];
    for (const k of drehsinn ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]) {
      const [u, v] = e[k]; z.pos.push(...ort(u, v)); z.no.push(...nrm); z.uv.push(u / kb, v / kh);
      z.uv1.push((px + .5 + (u - u0) / (u1 - u0) * (nu - 1)) / B, (py + .5 + (v - v0) / (v1 - v0) * (nv - 1)) / H);
    }
  }
  for (const a in netze) {
    const g = new THREE.BufferGeometry(), z = netze[a]; for (const [n, d, k] of [['position', z.pos, 3], ['normal', z.no, 3], ['uv', z.uv, 2], ['uv1', z.uv1, 2]]) g.setAttribute(n, new THREE.Float32BufferAttribute(d, k));
    const m = new THREE.Mesh(g, flaeche(a, name)); m.name = name + '.' + seite; ergebnis.push(m);
  }
  return ergebnis;
}

// ---------------------------------------------------------------- Türen
export const tueren = [];
function schildbild(text, zeile2 = '') {
  return leinwand(256, 256, (g, b, h) => { g.fillStyle = '#cfd8d6'; g.fillRect(0, 0, b, h); g.fillStyle = '#2d3a3c'; g.font = 'bold 62px sans-serif'; g.fillText(text, 24, 92); g.font = '30px sans-serif'; g.fillText(zeile2, 24, 150); });
}
function klinke(s, x, y, z, seite, richtung) {
  s.zyl('edelstahl', .025, .012, x, y, z + seite * .006, { rx: Math.PI / 2 }).zyl('edelstahl', .009, .05, x, y, z + seite * .03, { rx: Math.PI / 2 }).zyl('edelstahl', .0095, .12, x + richtung * .055, y, z + seite * .052, { rz: Math.PI / 2 });
  s.zyl('edelstahl', .022, .01, x, y - .09, z + seite * .005, { rx: Math.PI / 2 });
}
function tuer(o, welt) {
  const raeume = o.schilder.map(s => s === 'Flur' ? (o.id === 'A316-Flur' ? 'GANGS' : 'FLUR') : s), r0 = raeume[1];
  const rahmen = new Sammler(raeume[0]), d = o.bis - o.von + .03, m = (o.von + o.bis) / 2, l = (o.a + o.b) / 2, w = .05;
  const setz = (b, h, t, u, y) => o.wand === 'x' ? rahmen.kasten('zarge', t, h, b, m, y, u) : rahmen.kasten('zarge', b, h, t, u, y, m);
  setz(w, o.y1, d, o.a + w / 2, o.y1 / 2); setz(w, o.y1, d, o.b - w / 2, o.y1 / 2); setz(o.b - o.a, w, d, l, o.y1 - w / 2);
  // Schwelle: Bodenbelag in der Wandstärke
  o.wand === 'x' ? rahmen.kasten('dunkelholz', o.bis - o.von, .004, 1, m, 0, l) : rahmen.kasten('dunkelholz', 1, .004, o.bis - o.von, l, 0, m);
  let immer = welt.getObjectByName('immer'); if (!immer) { immer = new THREE.Group(); immer.name = 'immer'; welt.add(immer); } const vorher = immer.children.length; rahmen.fertig(immer); // Rahmen sieht man von beiden Seiten
  const blatt = new THREE.Group(), s = new Sammler(raeume[0]), b = o.b - o.a - 2 * w - .01, h = o.y1 - w - .012;
  s.kasten('holz', b, h, .042, b / 2, h / 2 + .008, 0); klinke(s, b - .07, 1.05, .021, 1, -1); klinke(s, b - .07, 1.05, -.021, -1, -1);
  for (const y of [.25, 1.85]) s.zyl('edelstahl', .011, .13, -.004, y, 0);
  s.fertig(blatt);
  const e = o.angel === 'a' ? 1 : -1, ez = o.wand === 'x' ? e : 0, ex = o.wand === 'x' ? 0 : e, nx = o.wand === 'x' ? o.auf : 0, nz = o.wand === 'x' ? 0 : o.auf;
  const zu = Math.atan2(-ez, ex); let auf = Math.atan2(-nz, nx); while (auf - zu > Math.PI) auf -= 2 * Math.PI; while (auf - zu < -Math.PI) auf += 2 * Math.PI;
  const lage = o.auf > 0 ? o.bis - .01 : o.von + .01, u = o.angel === 'a' ? o.a + w : o.b - w;
  blatt.position.set(o.wand === 'x' ? lage : u, 0, o.wand === 'x' ? u : lage); blatt.rotation.y = zu; welt.add(blatt);
  const t = { ...o, blatt, zu, auf: zu + (auf - zu) * .97, offen: 0, soll: 0, raeume: raeume, richtung: o.auf, rahmen: immer.children.slice(vorher), netze: blatt.children.slice() };
  const griff = new THREE.Mesh(new THREE.BoxGeometry(b, h, .06)); griff.position.set(b / 2, h / 2, 0); griff.visible = false; blatt.add(griff);
  griff.userData.aktion = { raeume, reichweite: 3, text: () => t.sperre ? t.sperre.text(t) : t.soll ? 'Tür schließen' : 'Tür öffnen', tun: () => { if (t.sperre) t.sperre.tun(t); else t.soll = t.soll ? 0 : 1; }, tuer: t }; t.griff = griff;
  tueren.push(t); return r0;
}
// Türen gehören zu zwei Räumen: beleuchtet aus dem, in dem man steht bzw. in den das offene Blatt ragt
export function tuerenLicht(raum) {
  const mitte = (n, w) => w === 'x' ? (RAEUME[n].x0 + RAEUME[n].x1) / 2 : (RAEUME[n].z0 + RAEUME[n].z1) / 2;
  for (const t of tueren) {
    const hier = t.raeume.includes(raum) ? raum : raum === 'GANGS' && t.raeume.includes('FLUR') ? 'FLUR' : t.licht || t.raeume[1], [p, q] = t.raeume, hinein = (mitte(p, t.wand) > mitte(q, t.wand)) === t.richtung > 0 ? p : q, blatt = t.offen > .35 ? hinein : hier; if (t.licht === hier && t.lichtBlatt === blatt) continue;
    for (const n of t.rahmen) n.material = mat(n.name, hier); for (const n of t.netze) n.material = mat(n.name, blatt); t.licht = hier; t.lichtBlatt = blatt;
  }
}
// Aufgesetzte Türblätter (dahinter ist nichts nachgebaut)
function blindtuer(t, welt) {
  const raum = t.z === 21.7 || t.z === 19.9 ? 'WC' : t.z === 16.4 ? (t.x < 15.65 ? 'FLUR' : 'GANGO') : 'GANGS';
  const s = new Sammler(raum); s.ort(t.x, 0, t.z, { N: 180, S: 0, W: -90, O: 90 }[t.blick]);
  const h = 2.13, blatt = t.art === 'grau' ? 'grau' : 'holz', ges = t.art === 'hoch' ? 3.08 : h;
  s.kasten('zarge', 1, ges, .02, 0, ges / 2, .01).kasten(blatt, .91, h - .06, .03, 0, (h - .06) / 2 + .01, .015); klinke(s, .38, 1.05, .03, 1, -1);
  if (t.art === 'hoch') s.kasten('holz', .91, .84, .03, 0, 2.13 + .47, .015);
  s.fertig(welt);
  const g = new THREE.Mesh(new THREE.BoxGeometry(1, 2.1, .1)); g.visible = false; g.position.set(t.x, 1.05, t.z); g.rotation.y = { N: 0, S: 0, W: 1, O: 1 }[t.blick] * Math.PI / 2; g.userData.aktion = { raeume: [raum], reichweite: 2.2, text: () => (t.schild ? t.schild + ': ' : '') + 'abgeschlossen', tun() {} }; welt.add(g);
}

// ---------------------------------------------------------------- Fenster
function fenster(o, welt) {
  const raum = Object.keys(RAEUME).find(n => ['N', 'S', 'W', 'O'].some(s => loecher(n, s).some(l => l.o === o)));
  const aussen = o.id.startsWith('F313') || o.id === 'FSued' ? o.bis : o.von, innen = aussen === o.von ? o.bis : o.von, ri = Math.sign(innen - aussen), tief = Math.abs(innen - aussen);
  const s = new Sammler(raum), L = o.b - o.a, H = o.y1 - o.y0;
  // u entlang der Wand, y hoch, n von außen nach innen
  const k = (m, b, h, t, u, y, n) => o.wand === 'x' ? s.kasten(m, t, h, b, aussen + ri * n, y, u) : s.kasten(m, b, h, t, u, y, aussen + ri * n);
  const mitte = (o.a + o.b) / 2, ym = (o.y0 + o.y1) / 2;
  if (!o.fassade) { k('weiss', .015, H, tief, o.a + .007, ym, tief / 2); k('weiss', .015, H, tief, o.b - .007, ym, tief / 2); k('weiss', L, .015, tief, mitte, o.y1 - .007, tief / 2); }
  if (o.y0 < .02) k('schwelle', L, .02, tief + .3, mitte, -.009, tief / 2 - .15); // Bodenanschluss der Glastür
  if (o.y0 > .5) k('marmor', L + .04, .035, tief + .06, mitte, o.y0 + .005, tief / 2 + .03);
  const f = .055, d = .08, n0 = .08; let u = o.a;
  k('anthrazit', L, f + .02, d, mitte, o.y1 - f / 2, n0); k('anthrazit', L, f, d, mitte, o.y0 + f / 2 + .02, n0);
  o.teile.forEach((a, i) => {
    const b = a * L, m = u + b / 2, fl = o.fassade ? .03 : .075;
    k('anthrazit', fl, H, d, u + fl / 2, ym, n0); k('anthrazit', fl, H, d, u + b - fl / 2, ym, n0);
    if (!o.fassade && (a < .2 || o.glastuer)) { // Flügel mit Griff
      k('anthrazit', b - .1, .05, d + .03, m, o.y0 + .1, n0); k('anthrazit', b - .1, .05, d + .03, m, o.y1 - .1, n0);
      if (o.glastuer) { if (i === 1 || i === 2) k('edelstahl', .03, 1.9, .03, i === 1 ? u + b - .14 : u + .14, 1.15, n0 + .11); }
      else { k('hellgrau', .025, .13, .02, u + .04, ym - .15, n0 + .06); k('hellgrau', .02, .02, .05, u + .04, ym - .1, n0 + .08); }
    }
    if (o.riegel) k('anthrazit', b, .045, .05, m, o.riegel, n0);
    u += b;
  });
  k('fensterglas', L - .02, H - .04, .006, mitte, ym, n0);
  if (o.fassade) { k('metall', L, .035, .035, mitte, 1.02, .3); k('betonM', .35, 3.1, .3, o.a - .18, 1.55, .15); }
  // Heizkörper unter dem Fenster
  if (o.y0 > .5) { const h = .55, n = Math.floor((L - 1) / .075); for (let i = 0; i < n; i++) k('heizung', .055, h, .1, o.a + .5 + i * .075, .42, tief + .08); k('heizung', L - 1, .03, .08, mitte, .16, tief + .08); k('heizung', L - 1, .03, .08, mitte, .68, tief + .08); }
  s.fertig(welt);
}
function glaswand(o, welt) {
  const s = new Sammler('TREPPE'), n = Math.round((o.b - o.a) / 1.35), H = o.y1;
  const k = (m, b, h, t, u, y) => o.wand === 'x' ? s.kasten(m, t, h, b, o.von, y, u) : s.kasten(m, b, h, t, u, y, o.von);
  const tuerA = o.id === 'GW' ? 10.9 : null, ende = tuerA || o.b, felder = tuerA ? 2 : n, w = (ende - o.a) / felder;
  for (let i = 0; i <= felder; i++) k('anthrazit', .07, H, .09, o.a + i * w, H / 2);
  k('anthrazit', o.b - o.a, .08, .09, (o.a + o.b) / 2, H - .02); k('anthrazit', o.b - o.a, .08, .09, (o.a + o.b) / 2, 2.2); k('anthrazit', ende - o.a, .1, .09, (o.a + ende) / 2, .05);
  k('fensterglas', ende - o.a, 2.1, .008, (o.a + ende) / 2, 1.13); k('fensterglas', o.b - o.a, .8, .008, (o.a + o.b) / 2, 2.62);
  if (tuerA) { // offener Türflügel, steht ins Treppenhaus
    k('anthrazit', .07, H, .09, o.b - .03, H / 2);
    const x = o.von, z = tuerA + .02; for (const [b, h, dx, y] of [[1.4, .09, .7, 2.1], [1.4, .1, .7, .06], [.08, 2.1, .04, 1.07], [.08, 2.1, 1.36, 1.07]]) s.kasten('anthrazit', b, h, .05, x + .05 + dx, y, z);
    s.kasten('fensterglas', 1.3, 2, .008, x + .75, 1.07, z).zyl('edelstahl', .015, .5, x + 1.3, 1.1, z + .06);
  }
  s.fertig(welt);
}

// ---------------------------------------------------------------- Aufzug
export const aufzug = { offen: 0, soll: 0, fluegel: [], uhr: 0 };
function baueAufzug(o, welt) {
  const s = new Sammler('FLUR'), m = (o.a + o.b) / 2, H = o.y1, z = o.von;
  for (const [b, h, x, y] of [[.13, H + .13, o.a - .06, (H + .13) / 2], [.13, H + .13, o.b + .06, (H + .13) / 2], [o.b - o.a + .25, .13, m, H + .065]]) s.kasten('rahmen', b, h, .3, x, y, z + .13);
  // Kabine
  const z1 = z + 1.95; s.kasten('hellgrau', 1.6, .03, 1.7, m, -.012, z + 1.12).kasten('edelstahl', .03, 2.4, 1.6, o.a - .03, 1.2, z + 1.15).kasten('edelstahl', .03, 2.4, 1.6, o.b + .03, 1.2, z + 1.15).kasten('edelstahl', 1.5, 2.4, .03, m, 1.2, z1).kasten('weiss', 1.5, .03, 1.7, m, 2.33, z + 1.12).kasten('leuchte', .9, .01, .9, m, 2.31, z + 1.1);
  s.kasten('metall', o.b - o.a + .1, .02, .32, m, -.009, z + .15);
  s.kasten('schwarz', .02, .5, .16, o.b, 1.25, z + .8).zyl('edelstahl', .018, 1.3, m, .95, z1 - .06, { rz: Math.PI / 2 });
  s.kasten('hellgrau', .09, .2, .012, o.a - .32, 1.05, z - .005); s.zyl('ledgruen', .012, .006, o.a - .32, 1.08, z - .013, { rx: Math.PI / 2 }); s.fertig(welt);
  for (const v of [-1, 1]) { const t = new Sammler('FLUR'), b = (o.b - o.a) / 2, g = new THREE.Group(); t.kasten('lifttuer', b - .004, H, .03, m + v * b / 2, H / 2, z + .2).fertig(g); welt.add(g); aufzug.fluegel.push([g, v * (b - .02)]); }
  const g = new THREE.Mesh(new THREE.BoxGeometry(o.b - o.a + .8, H, .2)); g.visible = false; g.position.set(m - .1, H / 2, z + .1); g.userData.aktion = { raeume: ['FLUR', 'GANGO'], reichweite: 3, text: () => aufzug.soll ? 'Aufzug schließen' : 'Aufzug rufen', tun() { aufzug.soll = aufzug.soll ? 0 : 1; } }; welt.add(g);
}

// ---------------------------------------------------------------- Treppe
function treppe(welt) {
  const s = new Sammler('TREPPE'), t = TREPPENLOCH, n = 18, h = 3.3 / n, l = .3;
  s.kasten('rotwand', t.x1 - t.x0, 3.39, .1, (t.x0 + t.x1) / 2, -1.703, t.z1 + .05).kasten('betonM', t.x1 - t.x0, 3.4, .1, (t.x0 + t.x1) / 2, -1.7, t.z0 - .05).kasten('betonM', .1, 3.4, t.z1 - t.z0, t.x0 - .05, -1.7, (t.z0 + t.z1) / 2).kasten('betonM', .1, 3.4, t.z1 - t.z0, t.x1 + .05, -1.7, (t.z0 + t.z1) / 2);
  s.kasten('dunkelholz', t.x1 - t.x0, .1, t.z1 - t.z0, (t.x0 + t.x1) / 2, -3.4, (t.z0 + t.z1) / 2);
  for (let i = 0; i < n; i++) s.kasten('schwarz', l + .02, h, t.z1 - t.z0, t.x1 - .2 - i * l, -(i + .5) * h, (t.z0 + t.z1) / 2);
  const gel = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), k = Math.round(L / .11), w = Math.atan2(-(z1 - z0), x1 - x0); s.kasten('holz', L, .05, .07, (x0 + x1) / 2, .98, (z0 + z1) / 2, 0, w, 0).kasten('anthrazit', L, .03, .03, (x0 + x1) / 2, .06, (z0 + z1) / 2, 0, w, 0); for (let i = 0; i <= k; i++) s.kasten('anthrazit', .012, .9, .012, x0 + (x1 - x0) * i / k, .5, z0 + (z1 - z0) * i / k); };
  gel(t.x0, t.z0, t.x1, t.z0); gel(t.x0, t.z0, t.x0, t.z1 - .06); s.fertig(welt);
}

// ---------------------------------------------------------------- draußen
function aussen(welt) {
  const pano = bild('assets/bilder/panorama.webp'); pano.wrapS = THREE.MirroredRepeatWrapping; pano.colorSpace = THREE.SRGBColorSpace;
  // Das Panorama deckt 125,4 Grad um die Westrichtung, danach spiegelt es sich.
  const R = 220, grad = 125.4, o = 34, u = -30, N = 96, M = 16, p = [], uv = [], ix = [];
  for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) { const az = i / N * 360 - 180, el = o + (u - o) * j / M, a = az * Math.PI / 180, w = el * Math.PI / 180; p.push(-R * Math.cos(a), R * Math.tan(w), -R * Math.sin(a)); uv.push(az / grad + .5, 1 - j / M); }
  for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + N + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: pano, side: THREE.DoubleSide, toneMapped: false, fog: false })); m.position.set(4, 1.6, 13); m.name = 'Panorama'; welt.add(m);
  const matt = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
  const s = new Sammler('TREPPE');
  // Lichthof (nördlich des Treppenhauses, östlich von A313): Dachfläche, Brüstung, Nachbarflügel, Wendeltreppe
  s.kasten('a', 20, .1, 9, 25.8, -3.4, 3.4).kasten('b', 20, .12, .12, 25.8, .95, -1);
  for (let i = 0; i < 7; i++) s.kasten('b', 20, .22, .05, 25.8, -2.9 + i * .55, -1); for (let i = 0; i < 7; i++) s.kasten('c', .08, 4.2, .08, 16.6 + i * 3.1, -1.2, -.9);
  s.kasten('b', .3, 9, 9.2, 35.4, 1, 3.3); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { s.kasten('c', .06, 1.7, 2.1, 35.23, 1.75 - j * 3.4, 1 + i * 2.7).kasten('d', .06, 1.55, .9, 35.2, 1.75 - j * 3.4, .5 + i * 2.7).kasten('d', .06, 1.55, .9, 35.2, 1.75 - j * 3.4, 1.5 + i * 2.7); }
  const cx = 20.6, cz = 3.2, n = 46, hs = .19, r = .95; s.zyl('c', .07, 11, cx, 1.9, cz);
  for (let i = 0; i < n; i++) { const w = i * .42, y = -3.3 + i * hs; s.kasten('c', r, .03, .3, cx + Math.cos(w) * r / 2, y, cz - Math.sin(w) * r / 2, 0, w, 0); s.kasten('c', .02, 1.05, .02, cx + Math.cos(w) * r, y + .5, cz - Math.sin(w) * r); s.kasten('c', .02, 1.05, .02, cx + Math.cos(w + .21) * r, y + .6, cz - Math.sin(w + .21) * r); }
  s.rohr('c', Array.from({ length: n * 2 }, (_, i) => [cx + Math.cos(i * .21) * r, -3.3 + i * hs / 2 + 1.05, cz - Math.sin(i * .21) * r]), .025, 5);
  // Außenwand von A313, nur von draußen sichtbar
  { const f = (c, b, h, z, y, dx) => { const n = new THREE.Mesh(new THREE.PlaneGeometry(b, h), matt(c)); n.rotation.y = Math.PI / 2; n.position.set(15.97 + dx, y, z); welt.add(n); }; f('#d3d6d5', 8, 7, 3.8, 0, 0); f('#33424c', 2.85, 1.85, 2.17, 1.87, .01); f('#33424c', 2.05, 1.85, 4.87, 1.87, .01); }
  // Durchgang nach Süden (Glasbrücke hinter der Flurtür)
  s.ort(0, 0, RAEUME.GANGS.z1 - 26.1).kasten('a', 3, .1, 9, 10.25, -.06, 30.9).kasten('b', 3, .1, 9, 10.25, 2.9, 30.9); for (const x of [8.8, 11.7]) { s.kasten('c', .06, .06, 9, x, 1, 30.9).kasten('b', .08, .35, 9, x, .15, 30.9); for (let i = 0; i < 7; i++) s.kasten('c', .07, 2.9, .07, x, 1.4, 26.8 + i * 1.4); }
  s.kasten('b', 3.2, 3, .1, 10.25, 1.45, 35.4).kasten('c', 1.9, 2.2, .06, 10.25, 1.1, 35.33).kasten('d', .82, 2, .06, 9.8, 1.1, 35.3).kasten('d', .82, 2, .06, 10.7, 1.1, 35.3);
  const F = { a: matt('#a9aaa6'), b: matt('#dfe2e2'), c: matt('#4c5054'), d: matt('#8496a2') }; const g2 = new THREE.Group(); g2.name = 'draussen'; s.fertig(g2, n => F[n]); welt.add(g2);
}

// ---------------------------------------------------------------- Leuchten
function leuchten(welt) {
  for (const l of LEUCHTEN) {
    const s = new Sammler(l.raum), h = RAEUME[l.raum].h; s.ort(l.x, l.y, l.z, l.art === 'pendel' && l.quer ? 90 : 0);
    if (l.art === 'pendel') {
      for (const v of [-1, 1]) s.kasten('lampe', .062, .05, l.l, v * .087, 0, 0).kasten('metall', .003, .04, l.l - .02, v * .054, 0, 0);
      s.kasten('lampe', .236, .05, .02, 0, 0, l.l / 2).kasten('lampe', .236, .05, .02, 0, 0, -l.l / 2).kasten('leuchte:' + l.kanal, .1, .006, l.l - .04, 0, .008, 0).kasten('leuchte:' + l.kanal, .1, .006, l.l - .04, 0, .02, 0);
      const n = Math.round(l.l / .075); for (let i = 1; i < n; i++) s.kasten('alu', .106, .03, .005, 0, -.011, -l.l / 2 + i * l.l / n);
      for (const z of [-l.l * .38, 0, l.l * .38]) s.zyl('hellgrau', .003, h - l.y, 0, (h - l.y) / 2, z, { n: 4 }).kasten('hellgrau', .09, .025, .09, 0, h - l.y - .012, z);
    } else { s.zyl('weiss', .24, .09, 0, h - l.y - .045, 0, { n: 32 }).zyl('leuchte', .215, .02, 0, h - l.y - .092, 0, { n: 32 }); }
    s.fertig(welt);
  }
  const o = OBERLICHT, m = new THREE.Mesh(new THREE.BoxGeometry(o.x1 - o.x0, .02, o.z1 - o.z0), new THREE.MeshBasicMaterial({ color: '#f6fbff' })); m.position.set((o.x0 + o.x1) / 2, 3.5, (o.z0 + o.z1) / 2); gruppe(welt, 'TREPPE').add(m);
  const s = new Sammler('TREPPE'), xm = (o.x0 + o.x1) / 2, zm = (o.z0 + o.z1) / 2; s.kasten('weiss', .02, .42, o.z1 - o.z0, o.x0, 3.3, zm).kasten('weiss', .02, .42, o.z1 - o.z0, o.x1, 3.3, zm).kasten('weiss', o.x1 - o.x0, .42, .02, xm, 3.3, o.z0).kasten('weiss', o.x1 - o.x0, .42, .02, xm, 3.3, o.z1).fertig(welt);
}

// ---------------------------------------------------------------- Wandschmuck
// blick: Richtung, in die das Bild zeigt; (u, y) Mittelpunkt auf der Wand
export function haengen(welt, raum, m, u, y, wand, lage, b, h, tief = .006) {
  const n = new THREE.Mesh(new THREE.BoxGeometry(b, h, tief), m); n.position.set(wand === 'W' ? lage + tief / 2 : wand === 'O' ? lage - tief / 2 : u, y, wand === 'N' ? lage + tief / 2 : wand === 'S' ? lage - tief / 2 : u);
  n.rotation.y = { N: 0, S: Math.PI, W: Math.PI / 2, O: -Math.PI / 2 }[wand]; gruppe(welt, raum).add(n); return n;
}
function wandschmuck(welt) {
  const B = 'assets/bilder/', p = (raum, name, u, y, wand, lage, b, h, t) => haengen(welt, raum, bildmat(B + name + '.webp', raum), u, y, wand, lage, b, h, t);
  p('FLUR', 'spass', 11.24, 1.95, 'N', 8, .5, .71); p('FLUR', 'sport', 12.33, 1.95, 'N', 8, .5, .71);
  p('FLUR', 'fluchtplan', 13.5, 2.05, 'N', 8, .46, .33, .012); p('FLUR', 'nische', 13.48, 1.15, 'N', 8, .4, 1.09, .004); p('FLUR', 'feuer', 13.52, 2.85, 'N', 8, .16, .16);
  p('FLUR', 'entdecke', 9.9, 1.6, 'W', 8.75, .59, .84); p('GANGS', 'entdecke', 20.85, 1.6, 'W', 8.75, .59, .84);
  p('GANGS', 'nische', 23.6, 1.15, 'W', 8.75, .4, 1.09, .004); p('GANGS', 'fluchtplan', 23.6, 1.95, 'W', 8.75, .46, .33, .012);
  p('A314', 'bild314', 7.35, 1.65, 'O', 8.5, 1.0, .69, .02); p('A314', 'feuer', 8.05, 1.95, 'O', 8.5, .15, .15); p('A316', 'feuer', 22.8, 1.95, 'O', 8.5, .15, .15); p('A315', 'feuer', 11.495, 2.08, 'O', 8.5, .16, .16);
  // Türschilder aus Glas
  const schild = (raum, text, z2, u, wand, lage) => haengen(welt, raum, texturMat(schildbild(text, z2), raum, { roughness: .2 }), u, 1.55, wand, lage, .15, .15, .012);
  schild('FLUR', 'A314', 'Physik', 9.48, 'W', 8.75); schild('FLUR', 'A315', 'Vorbereitung', 11.57, 'W', 8.75); schild('GANGS', 'A316', 'Physik', 21.32, 'W', 8.75); schild('FLUR', 'A313', 'Sammlung', 14.02, 'N', 8);
  // Unterzüge an den Übergängen der Flure, Lautsprecher, stehender Heizkörper am Südende
  { const q = new Sammler('FLUR'); q.kasten('weiss', 3, .1, .34, 10.25, 3.05, 16.4).kasten('weiss', .34, .1, 3.6, 15.65, 3.05, 14.6).kasten('weiss', .13, .27, .19, 8.82, 2.66, 11.51).kasten('hellgrau', .01, .23, .15, 8.89, 2.66, 11.51).kasten('schwarz', .02, .06, .06, 8.76, 2.42, 9.46).kasten('hellgrau', .03, .03, .9, 8.77, 3.06, 10.5).fertig(welt);
    const h = new Sammler('GANGS'); h.kasten('weiss', 2.99, .53, .5, 10.25, 2.83, 24.24); for (const x of [9.65, 10.85]) h.kasten('alu', .34, .06, .06, x, 2.5, 24.46); for (let i = 0; i < 13; i++) for (const d of [.05, .11]) h.zyl('taupe', .016, 1.9, 11.75 - d, 1.15, 23.42 + i * .06, { n: 8 }); for (const y of [.22, 2.08]) h.kasten('taupe', .1, .05, .8, 11.67, y, 23.78); h.fertig(welt); }
  // Oberblenden über den Flurtüren
  const s = new Sammler('FLUR'), blende = (x, z, quer) => { s.ort(x, 0, z, quer ? 90 : 0); s.kasten('zarge', 1, .96, .02, 0, 2.61, .005).kasten('holz', .91, .86, .03, 0, 2.6, .008); };
  blende(8.75, 8.8, true); blende(8.75, 12.25, true); blende(8.75, 22, true); blende(14.7, 8, false);
  // Betonpfeiler an der Ecke der Glaswand, Fluchtwegschild
  s.ort(0, 0, 0).kasten('betonM', .3, 3.1, .3, 15.65, 1.55, 12.78); s.fertig(welt);
  const flucht = leinwand(256, 128, (g, b, h) => { g.fillStyle = '#0d8f4a'; g.fillRect(0, 0, b, h); g.strokeStyle = g.fillStyle = '#fff'; g.lineWidth = 13; g.lineCap = 'round'; g.beginPath(); g.moveTo(110, 64); g.lineTo(30, 64); g.moveTo(58, 36); g.lineTo(30, 64); g.lineTo(58, 92); g.stroke(); g.fillRect(200, 18, 40, 92); g.beginPath(); g.arc(165, 30, 11, 0, 7); g.fill(); g.lineWidth = 11; g.beginPath(); g.moveTo(163, 48); g.lineTo(156, 74); g.lineTo(172, 88); g.lineTo(162, 108); g.moveTo(156, 74); g.lineTo(138, 92); g.moveTo(140, 58); g.lineTo(163, 50); g.lineTo(182, 62); g.stroke(); });
  const fmL = {}, fm = r => fmL[r] ||= texturMat(flucht, r, { emissive: '#ffffff', emissiveMap: flucht, emissiveIntensity: .7 });
  haengen(welt, 'A314', fm('A314'), 8.8, 2.3, 'O', 8.5, .3, .15, .04); haengen(welt, 'A316', fm('A316'), 22, 2.3, 'O', 8.5, .3, .15, .04); haengen(welt, 'A315', fm('A315'), 12.25, 2.3, 'O', 8.5, .3, .15, .04); haengen(welt, 'A313', fm('A313'), 14.7, 2.3, 'S', 7.75, .3, .15, .04); haengen(welt, 'TREPPE', fm('TREPPE'), 11.6, 2.75, 'W', 15.72, .36, .18, .04);
  for (const [raum, x, z, y, h] of [['GANGS', 10.25, 17.9, 2.78, 3.1], ['FLUR', 14.7, 10.9, 2.78, 3.1]]) { const n = new THREE.Mesh(new THREE.BoxGeometry(.32, .16, .03), fm(raum)); n.position.set(x, y, z); const q = new Sammler(raum); q.kasten('hellgrau', .34, .03, .05, x, y + .095, z); for (const d of [-.12, .12]) q.zyl('hellgrau', .005, h - y - .1, x + d, (h + y + .1) / 2, z, { n: 6 }); q.fertig(welt); gruppe(welt, raum).add(n); }
  // Leitlinien der Schule: an der Wand in A314 (zwei Plakate) und A316, an den Türen von A313 und A315 nach A314
  p('A314', 'leitlinien_314', 5.53, 1.7, 'O', 8.5, .84, .594, .003); p('A316', 'leitlinien', 19.75, 1.56, 'O', 8.5, .594, .84, .003);
  const anTuer = (id, raum, name, b, h, u, y) => { // u = Abstand von den Türbändern
    const t = tueren.find(t => t.id === id), r = RAEUME[raum], v = t.wand === 'x' ? ((r.x0 + r.x1) / 2 > t.bis ? 1 : -1) * Math.sin(t.zu) : ((r.z0 + r.z1) / 2 > t.bis ? 1 : -1) * Math.cos(t.zu), n = new THREE.Mesh(new THREE.PlaneGeometry(b, h), bildmat(B + name + '.webp', raum));
    n.position.set(u, y, Math.sign(v) * .0235); n.rotation.y = v < 0 ? Math.PI : 0; t.blatt.add(n);
  };
  anTuer('A313-A314', 'A313', 'leitlinien', .5, .707, .5, 1.52); anTuer('A314-A315', 'A315', 'leitlinien', .42, .594, .47, 1.5);
  // A313: Aushang auf dem Türblatt, Notleuchte, Taster und Schalterleiste neben der Tür (Foto 122009)
  { anTuer('A313-Flur', 'A313', 'messsysteme', .87, .6, .45, 1.52);
    const q = new Sammler('A313'); q.zyl('geraet', .06, .3, 13.45, 3.05, 7.62, { n: 24 }).zyl('papier', .055, .07, 13.45, 2.87, 7.62, { n: 24 }).kasten('gelb', .08, .08, .03, 13.5, 1.56, 7.735).zyl('rot', .02, .02, 13.5, 1.56, 7.712, { rx: Math.PI / 2 }).kasten('weiss', .08, .13, .025, 13.5, 1.3, 7.737).kasten('schwarz', .04, .02, .002, 13.5, 1.33, 7.723).fertig(welt); }
  // Uhren (gehen richtig)
  const uhr = (raum, u, y, wand, lage) => {
    const c = document.createElement('canvas'); c.width = c.height = 256; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const mal = () => { const g = c.getContext('2d'), d = new Date(); g.fillStyle = '#222'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#f7f6f1'; g.beginPath(); g.arc(128, 128, 116, 0, 7); g.fill(); g.strokeStyle = '#111'; for (let i = 0; i < 60; i++) { const w = i * Math.PI / 30, k = i % 5 ? 106 : 92; g.lineWidth = i % 5 ? 2 : 7; g.beginPath(); g.moveTo(128 + Math.sin(w) * k, 128 - Math.cos(w) * k); g.lineTo(128 + Math.sin(w) * 112, 128 - Math.cos(w) * 112); g.stroke(); } const z = (w, l, b) => { g.lineWidth = b; g.beginPath(); g.moveTo(128 - Math.sin(w) * 18, 128 + Math.cos(w) * 18); g.lineTo(128 + Math.sin(w) * l, 128 - Math.cos(w) * l); g.stroke(); }; const m = d.getMinutes(); z((d.getHours() % 12 + m / 60) * Math.PI / 6, 62, 11); z(m * Math.PI / 30, 94, 7); t.needsUpdate = true; };
    mal(); setInterval(mal, 20000); const n = new THREE.Mesh(new THREE.CylinderGeometry(.15, .15, .04, 36), [mat('schwarz', raum), texturMat(t, raum), mat('schwarz', raum)]); n.rotation.set(Math.PI / 2, 0, 0); n.rotation.order = 'YXZ'; n.rotation.y = { N: 0, S: Math.PI, O: -Math.PI / 2 }[wand]; n.position.set(wand === 'O' ? lage - .02 : u, y, wand === 'N' ? lage + .02 : wand === 'S' ? lage - .02 : u); n.geometry.rotateY(Math.PI / 2); gruppe(welt, raum).add(n);
  };
  uhr('A314', 7.7, 2.45, 'S', 9.7); uhr('A316', 7.7, 2.45, 'N', RAEUME.A316.z0); uhr('A313', 9.35, 2.5, 'S', 7.75);
  // Whiteboards, Lichtschalter im Flur
  const w = (raum, u, y, wand, lage, b = .6, h = .8) => { const q = new Sammler(raum); q.ort(wand === 'O' ? lage : u, y, wand === 'O' ? u : lage, { N: 0, S: 180, O: -90, W: 90 }[wand]); q.kasten('alu', b, h, .015, 0, 0, .008).kasten('papier', b - .04, h - .04, .006, 0, 0, .016).fertig(welt); };
  w('A314', 6.75, 1.65, 'S', 9.7); w('A316', 20.8, 1.65, 'O', 8.5); w('A313', 6.75, 1.6, 'O', 15.65, .55, .7);
  { const q = new Sammler('FLUR'); q.ort(8.75, 1.1, 11.6, 90).kasten('weiss', .08, .16, .012, 0, 0, .006).kasten('hellgrau', .055, .055, .006, 0, .035, .014).kasten('hellgrau', .055, .055, .006, 0, -.035, .014).fertig(welt); } // die übrigen Schalter: licht.js
}
function sockelleisten(welt) {
  for (const n in RAEUME) {
    const r = RAEUME[n], s = new Sammler(n);
    for (const w of ['N', 'S', 'W', 'O']) {
      const quer = w === 'W' || w === 'O'; let u = quer ? r.z0 : r.x0; const ende = quer ? r.z1 : r.x1, lage = { W: r.x0 + .008, O: r.x1 - .008, N: r.z0 + .008, S: r.z1 - .008 }[w];
      const sperren = [...loecher(n, w).filter(l => l.y0 < .1), ...BLINDTUEREN.filter(t => (quer ? t.x : t.z) === (quer ? (w === 'W' ? r.x0 : r.x1) : (w === 'N' ? r.z0 : r.z1))).map(t => { const m = quer ? t.z : t.x; return { a: m - .5, b: m + .5 }; }).filter(l => l.b > u && l.a < ende)].sort((a, b) => a.a - b.a);
      const st = (a, b) => { if (b - a > .02) quer ? s.kasten('leiste', .016, .06, b - a, lage, .03, (a + b) / 2) : s.kasten('leiste', b - a, .06, .016, (a + b) / 2, .03, lage); };
      for (const l of sperren) { st(u, l.a); u = l.b; } st(u, ende);
      // Schürze: Verlängerung der Wand unter den Boden, nur für die Bodenspiegelung (spiegel.js)
      if (!(n === 'TREPPE' && w === 'S' || n === 'GANGO' && w === 'N')) { let c = quer ? r.z0 : r.x0; const sch = (a, b) => { if (b - a > .02) quer ? s.kasten('leiste', .016, .55, b - a, lage, -.285, (a + b) / 2) : s.kasten('leiste', b - a, .55, .016, (a + b) / 2, -.285, lage); }; for (const l of loecher(n, w).filter(l => l.y0 < .02)) { sch(c, l.a); c = l.b; } sch(c, ende); }
      // Schattenfuge zwischen Wand und Decke
      let f = quer ? r.z0 : r.x0; const fuge = (a, b) => { if (b - a > .02) quer ? s.kasten('schwarz', .012, .016, b - a, lage, r.h - .008, (a + b) / 2) : s.kasten('schwarz', b - a, .016, .012, (a + b) / 2, r.h - .008, lage); };
      for (const l of loecher(n, w).filter(l => l.y1 > r.h - .1)) { fuge(f, l.a); f = l.b; } fuge(f, ende);
    }
    s.fertig(welt);
  }
}

export function baueGebaeude(welt) {
  for (const n in RAEUME) for (const s of ['boden', 'decke', 'N', 'S', 'W', 'O']) for (const m of raumflaeche(n, s)) gruppe(welt, n).add(m);
  for (const o of OEFFNUNGEN) ({ tuer, fenster, glaswand, aufzug: baueAufzug, offen: o.laibung ? laibung : () => {} })[o.typ](o, welt);
  BLINDTUEREN.forEach(t => blindtuer(t, welt));
  treppe(welt); aussen(welt); baueSonnensystem(welt); leuchten(welt); wandschmuck(welt); sockelleisten(welt);
}
function laibung(o, welt) {
  const s = new Sammler('GANGS'), m = (o.von + o.bis) / 2, d = o.bis - o.von;
  s.kasten('betonM', d, o.y1, .01, m, o.y1 / 2, o.a).kasten('betonM', d, o.y1, .01, m, o.y1 / 2, o.b).kasten('betonM', d, .01, o.b - o.a, m, o.y1, (o.a + o.b) / 2).kasten('dunkelholz', d, .004, o.b - o.a, m, 0, (o.a + o.b) / 2).fertig(welt);
}
