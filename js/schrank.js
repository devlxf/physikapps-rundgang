// Schränke zum Öffnen. Der Inhalt sind die Originalfotos: Für jedes Foto ist
// bekannt, wo die Kamera stand (daten/schraenke.json, berechnet von
// werkzeuge/schrank_kamera.py). Damit wird es wie mit einem Diaprojektor auf
// die nachgebauten Regalböden, Seitenwände und Gegenstände zurückgeworfen.
import * as THREE from 'three';
import { SCHRAENKE, DREH, schrankMass, schrankAnschlag } from './plan.js';
import { Sammler, gruppe } from './bau.js';
import { bildmat, mat, lichtBei } from './material.js';

export const schraenke = [], obenauf = { tun: null }; // obenauf: Haken für leiter.js
// Fotos, Ausschnitte und Lagedaten müssen zusammenpassen. Sie werden erst beim Öffnen eines Schranks geladen, deshalb hilft
// auch ein Neuladen der Seite nicht gegen veraltete Dateien: jedes Mal beim Server nachfragen, ob es eine neuere gibt.
export const FRISCH = { cache: 'no-cache' };
let daten; export const ladeSchrankdaten = async () => { daten = await (await fetch('daten/schraenke.json', FRISCH)).json(); };
export const einstellung = { fotoKante: 2048, merken: 16 }, beiFoto = { geladen: null }; // geladen: Haken für lehrmittel.js

// ---------------------------------------------------------------- Fotos laden
const lager = new Map(); // bild -> { m: Material, zeit }
export function fotomaterial(nr) {
  let e = lager.get(nr);
  if (!e) {
    const m = new THREE.MeshBasicMaterial({ color: '#8d8a83', toneMapped: false, vertexColors: true, side: THREE.DoubleSide }), ziel = { an: { value: 0 }, feld: { value: new THREE.Vector4() }, maske: { value: null } }; e = { m, nutzer: new Set(), zeit: 0, ziel }; lager.set(nr, e);
    // das Teil, auf das man zeigt, heller und mit Umriss
    m.onBeforeCompile = s => { Object.assign(s.uniforms, { zAn: ziel.an, zFeld: ziel.feld, zMaske: ziel.maske }); s.fragmentShader = 'uniform float zAn; uniform vec4 zFeld; uniform sampler2D zMaske;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      #ifdef USE_MAP
      if (zAn > .5) { vec2 q = (vMapUv - zFeld.xy) / zFeld.zw, o = vec2(.0022) / zFeld.zw; if (q.x > -.1 && q.x < 1.1 && q.y > -.1 && q.y < 1.1) {
        #define ZM(d) (texture2D(zMaske, q + d).r * step(0., q.x + (d).x) * step(q.x + (d).x, 1.) * step(0., q.y + (d).y) * step(q.y + (d).y, 1.))
        float a = ZM(vec2(0.)), r = max(max(max(ZM(vec2(o.x, 0.)), ZM(vec2(-o.x, 0.))), max(ZM(vec2(0., o.y)), ZM(vec2(0., -o.y)))), max(max(ZM(o * .7), ZM(-o * .7)), max(ZM(vec2(o.x, -o.y) * .7), ZM(vec2(-o.x, o.y) * .7))));
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 1.12 + .035, smoothstep(.3, .6, a)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1., .72, .28), smoothstep(.35, .6, r) * (1. - smoothstep(.35, .6, a))); } }
      #endif`); };
  }
  return e;
}
// Die Fotos sind schon belichtet. Wird es im Raum dunkler, müssen sie es auch werden.
const faerbe = e => e.m.color.set(e.m.map ? '#ffffff' : '#8d8a83').multiplyScalar(e.hell ?? 1);
export function belichteSchraenke() { for (const s of schraenke) { const w = DREH[s.plan.blick], h = lichtBei(s.plan.raum, s.mitte.x + Math.sin(w) * .35, s.mitte.y, s.mitte.z + Math.cos(w) * .35); for (const nr of s.fotos) { const e = lager.get(nr); e.hell = h; faerbe(e); } } }
async function fotoHolen(nr) {
  const e = fotomaterial(nr); e.zeit = performance.now(); if (e.laedt || e.m.map) return; e.laedt = true;
  try {
    const roh = await (await fetch(`assets/schrank/${nr}.webp`, FRISCH)).blob(); let b = await createImageBitmap(roh); const k = einstellung.fotoKante / Math.max(b.width, b.height);
    if (k < .99) { const c = await createImageBitmap(b, { resizeWidth: Math.round(b.width * k), resizeHeight: Math.round(b.height * k), resizeQuality: 'high' }); b.close(); b = c; }
    const t = new THREE.Texture(b); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true;
    e.orig = b; e.m.map = t; faerbe(e); e.m.needsUpdate = true; beiFoto.geladen?.(nr);
  } catch (f) { console.warn('Foto fehlt:', nr, f); }
  e.laedt = false; raeumeAuf();
}
function raeumeAuf() { // die am längsten nicht gebrauchten Fotos aus dem Grafikspeicher nehmen
  const da = [...lager.values()].filter(e => e.m.map), frei = da.filter(e => ![...e.nutzer].some(s => s.braucht)).sort((a, b) => a.zeit - b.zeit);
  for (let zuviel = da.length - einstellung.merken; zuviel > 0 && frei.length; zuviel--) { const e = frei.shift(); e.orig?.close(); e.m.map.dispose(); e.m.map = e.orig = e.blatt = e.eigen = null; faerbe(e); e.m.needsUpdate = true; }
}

// ---------------------------------------------------------------- Projektion
export function projektor(f) {
  const R = f.R, t = f.t; // Ergebnis: Bildkoordinaten 0…1, v von oben
  const C = [0, 1, 2].map(i => -(R[i] * t[0] + R[3 + i] * t[1] + R[6 + i] * t[2])), hoch = f.s || 1; C[1] *= hoch; // hoch: Stauchung der Höhe, siehe schrank_messpunkte.py
  const uv = (x, y, z) => { y /= hoch; const q = [0, 1, 2].map(i => R[3 * i] * x + R[3 * i + 1] * y + R[3 * i + 2] * z + t[i]), a = q[0] / q[2], b = q[1] / q[2], s = f.f * (1 + f.k * (a * a + b * b)); return [a * s / f.w + .5, b * s / f.h + .5]; };
  // umgekehrt: Blickrichtung zum Bildpunkt (u, v)
  const strahl = (u, v) => { const x = (u - .5) * f.w / f.f, y = (v - .5) * f.h / f.f, d = Math.hypot(x, y); let r = d; for (let i = 0; i < 6; i++) r -= (r * (1 + f.k * r * r) - d) / (1 + 3 * f.k * r * r); const g = d > 1e-9 ? r / d : 1, q = [x * g, y * g, 1]; return [0, 1, 2].map(i => (R[i] * q[0] + R[3 + i] * q[1] + R[6 + i] * q[2]) * (i === 1 ? hoch : 1)); };
  return { C, uv, strahl };
}
// Rechteck im Raum, fein unterteilt; quelle verschiebt den Bildpunkt (Spiegelung verdeckter Streifen)
// hell: Helligkeit in Abhängigkeit von (u, v), für Flächen, die auf dem Foto nicht zu sehen waren
function feld(netz, P, ort, quelle, n, m, hell) {
  const a = netz.p.length / 3; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const p = ort(i / n, j / m), [u, v] = P.uv(...(quelle ? quelle(p) : p)); netz.p.push(...p); netz.uv.push(u, v); const f = hell ? hell(j / m) : 1; netz.c.push(f, f, f); }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const c = a + i * (m + 1) + j, d = c + m + 1; netz.ix.push(c, d, c + 1, d, d + 1, c + 1); }
}
const BD = .02; // Dicke der Regalböden
const NEUBAU = { 'A313-2': [0, 1, 2, 3, 4], 'A313-3': [0, 1, 2, 3, 4], 'A313-4': [0, 1, 2, 3, 4], 'A315-1': [0, 1, 2, 3, 4, 5], 'A315-2': [0, 1, 2, 3, 4, 5], 'A313-N1': [0, 1, 2, 3, 4, 5, 6], 'A313-O1': [0, 1, 2], 'A313-O2': [0, 1, 2], 'A313-O3': [0, 1, 2], 'A313-O4': [0, 1, 2], 'A313-O5': [0, 1, 2], 'A315-O1': [0, 1], 'A315-O2': [0, 1], 'A315-O3': [0, 1], 'A315-O4': [0, 1], 'A313-N3': [0, 1, 2, 3, 4, 5, 6, 7], 'A313-N4': [0, 1, 2, 3, 4], 'A316-7': [0, 1, 2, 3, 4, 5], 'A316-4': [0, 1, 2, 3, 4, 5], 'A316-6': [0, 1, 2, 3, 4], 'A316-5': [0, 1, 2, 3, 4, 5, 6], 'A316-1': [0, 1, 2, 3, 4, 5, 6], 'A316-2': [0, 1, 2, 3, 4, 5], 'A314-1': [0, 1, 2, 3, 4, 5], 'A314-2': [0, 1, 2, 3, 4], 'A314-3': [0, 1, 2, 3, 4, 5, 6], 'A313-5': [0, 1, 2, 3, 4], 'A314-4': [0, 1, 2, 3, 4, 5, 6, 7], 'A314-5': [0, 1, 2, 3, 4, 5, 6, 7], 'A314-6': [0, 1, 2, 3, 4], 'A314-7': [0, 1, 2, 3, 4, 5], 'A316-3': [0, 1, 2, 3, 4, 5, 6], 'A315-3': [0, 1, 2, 3, 4, 5, 6], 'A315-4': [0, 1, 2, 3, 4, 5], 'A313-N2': [0, 1, 2, 3, 4, 5], 'A315-H1': [0, 1], 'A315-H2': [1], 'A315-R': [0, 1], 'A315-S': [0, 1] }; // Fächer ganz ohne Foto: Böden und Inhalt sind eigene Körper (regalstuecke.js, fachinhalt.js)
const MITTELWAND = .581; // Hängeschränke in A315: senkrechte Trennwand zwischen linker und rechter Hälfte
function inhalt(d, s) {
  const netze = {}, n = d.boeden.length, neu = NEUBAU[s.id] || [];
  for (let i = 0; i <= n; i++) {
    if (neu.includes(i)) continue;
    const nr = d.faecher[i], P = projektor(d.fotos[nr]), [Cx, Cy, Cz] = P.C, netz = netze[d.fotos[nr].bild] ||= { p: [], uv: [], c: [], ix: [] };
    const lo = i < n ? d.boeden[i] : 0, hi = i ? d.boeden[i - 1] - BD : d.h, H = hi - lo;
    // Tiefe der Gegenstandsebene: so weit hinten wie möglich, ohne dass zu viel
    // davon auf dem Foto vom Regalboden darüber oder darunter verdeckt war
    let zi = Math.min(.3, d.t * .7); if (Cy > hi) zi = Math.min(zi, .16 * H * Cz / (Cy - hi)); if (Cy < lo) zi = Math.min(zi, .16 * H * Cz / (lo - Cy)); zi = Math.max(.04, zi);
    const oben = Cy > hi ? hi - (Cy - hi) * zi / Cz : hi, unten = Cy < lo ? lo + (lo - Cy) * zi / Cz : lo;
    const spiegeln = ([x, y, z]) => [x, y > oben ? 2 * oben - y : y < unten ? 2 * unten - y : y, z], b = d.b;
    feld(netz, P, (u, v) => [u * b, lo + v * H, -zi], spiegeln, 12, 10);
    for (const X of [.0015, b - .0015]) if (X > .1 ? Cx < b : Cx > 0) feld(netz, P, (u, v) => [X, lo + v * H, -u * zi], ([x, y, z]) => { const o = Cy > hi ? hi - (Cy - hi) * -z / Cz : hi, q = Cy < lo ? lo + (lo - Cy) * -z / Cz : lo; return [x, y > o ? 2 * o - y : y < q ? 2 * q - y : y, z]; }, 5, 8);
    if (Cy > lo + .03) feld(netz, P, (u, v) => [u * b, lo + .001, -v * zi], null, 12, 5);
    else feld(netz, P, (u, v) => [u * b, lo + .001, -v * zi], ([x]) => [x, lo - BD * .5, 0], 12, 2, v => .86 - .26 * v); // Ton der Vorderkante, im Schatten des Schranks
    if (i < n) feld(netz, P, (u, v) => [u * b, lo - BD * v, .001], null, 12, 1);
    // Unterseite des Bodens darüber (bzw. Deckel): im Schatten
    if (i || Cy > hi) feld(netz, P, (u, v) => [u * b, hi - .001, -v * zi], ([x]) => i ? [x, hi + BD * .5, 0] : [x, oben - .02, -zi], 12, 2, v => .74 - .22 * v); else feld(netz, P, (u, v) => [u * b, hi - .001, -v * zi], null, 12, 5);
  }
  const g = new THREE.Group(); s.fotos = [];
  for (const bild in netze) {
    const q = netze[bild], geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(q.p, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(q.uv, 2)); geo.setAttribute('color', new THREE.Float32BufferAttribute(q.c, 3)); geo.setIndex(q.ix);
    const e = fotomaterial(bild); e.nutzer.add(s); s.fotos.push(bild); const m = new THREE.Mesh(geo, e.m); m.userData.bild = bild; g.add(m);
  }
  if (neu.length) { const k = new Sammler(s.plan.raum); for (const i of neu) if (i < n) k.kasten('weiss', d.b, BD, d.t - .012, d.b / 2, d.boeden[i] - BD / 2, -d.t / 2 - .004); for (const i of neu) if (i && !neu.includes(i - 1)) k.kasten('weiss', d.b, .004, d.t - .012, d.b / 2, d.boeden[i - 1] - BD - .001, -d.t / 2 - .004); /* Unterseite des Fotobodens darüber */ if (/^A315-[HR]/.test(s.id)) for (const i of neu) { const u = i < n ? d.boeden[i] : 0, o = i ? d.boeden[i - 1] - BD : d.h; k.kasten('weiss', .018, o - u, d.t - .014, MITTELWAND, (u + o) / 2, -d.t / 2 - .004); } k.fertig(g); }
  return g;
}

// ---------------------------------------------------------------- Bauteile
const INNEN = { 'A314-4': 'tuer_314_4L', 'A314-5': 'tuer_314_5L' };
function buegel(q, x, y, hoch) { hoch ? q.rohr('metall', [[x, y - .055, .02], [x, y - .055, .045], [x, y + .055, .045], [x, y + .055, .02]], .0045, 6) : q.rohr('metall', [[x - .055, y, .02], [x - .055, y, .045], [x + .055, y, .045], [x + .055, y, .02]], .0045, 6); }
function schrank(p, welt) {
  const d = daten[p.id], { h, t } = schrankMass(p), b = p.b, ziel = gruppe(welt, p.raum), g = new THREE.Group(); g.position.set(p.x, p.y, p.z); g.rotation.y = DREH[p.blick]; ziel.add(g);
  const s = { plan: p, id: p.id, daten: d, titel: (p.name || d.titel), offen: 0, soll: 0, blaetter: [], gruppe: g, braucht: false }; schraenke.push(s);
  const ix = (b - d.b) / 2, iy = p.ober ? (h - d.h) / 2 : .09, k = new Sammler(p.raum), W = p.sockel ? 'weiss' : 'schrank';
  // Korpus
  k.kasten(W, ix, h, t, ix / 2, h / 2, -t / 2).kasten(W, ix, h, t, b - ix / 2, h / 2, -t / 2).kasten(W, b, h - iy - d.h, t, b / 2, (h + iy + d.h) / 2, -t / 2).kasten(W, b, iy, t - (p.ober ? 0 : .02), b / 2, iy / 2, -t / 2 - (p.ober ? 0 : .01)).kasten('innen', d.b, d.h, .01, b / 2, iy + d.h / 2, -t + .005);
  if (p.sockel) k.kasten('schwarz', b, p.y, t - .05, b / 2, -p.y / 2, -t / 2 - .025);
  if (!p.ober && p.glas) k.zyl('weiss', .017, b, b / 2, h + .022, .045, { rz: Math.PI / 2, n: 14 }).kasten('hellgrau', .03, .03, .05, .04, h + .022, .02);
  if (p.id === 'MED-O') k.kasten('weiss', d.b, d.h, .008, b / 2, iy + d.h / 2, -t + .02);
  k.fertig(g);
  const drin = inhalt(d, s); drin.position.set(ix, iy, 0); g.add(drin); s.drin = drin;
  // Türblätter
  const einzeln = b < .7, H = h - (p.ober ? .008 : .06), Y0 = p.ober ? .004 : .055;
  for (const v of einzeln ? [1] : [-1, 1]) {
    const B = (einzeln ? b : b / 2) - .004, bl = new THREE.Group(), q = new Sammler(p.raum), mx = -v * (B / 2 + .002), innen = -v * (B - .045), D = .019; bl.position.set(v < 0 ? 0 : b, Y0, .002);
    if (p.glas) {
      const r = .085, g0 = H * .4, g1 = H * .945; q.kasten('schrank', B, g0, D, mx, g0 / 2, D / 2).kasten('schrank', B, H - g1, D, mx, (H + g1) / 2, D / 2); for (const w of [-1, 1]) q.kasten('schrank', r, g1 - g0, D, mx + w * (B - r) / 2, (g0 + g1) / 2, D / 2); q.kasten('glas', B - 2 * r, g1 - g0, .004, mx, (g0 + g1) / 2, D / 2);
      for (const w of [-1, 1]) q.kasten('weiss', .008, g1 - g0, D + .006, mx + w * (B / 2 - r), (g0 + g1) / 2, D / 2); for (const y of [g0, g1]) q.kasten('weiss', B - 2 * r, .008, D + .006, mx, y, D / 2);
    } else q.kasten(W, B, H, D, mx, H / 2, D / 2);
    if (p.sockel || p.id === 'MED-O') buegel(q, innen + v * .06, p.sockel ? H - .08 : .07, false); else if (p.strahlung) buegel(q, innen, H * .45, true);
    else { buegel(q, innen, p.ober ? H * .3 : 1.02, true); if (!p.ober) q.zyl('metall', .009, .006, innen, .9, D + .002, { rx: Math.PI / 2 }); }
    for (const y of p.ober ? [.1, H - .1] : [.15, H / 2, H - .15]) q.kasten('metall', .05, .045, .012, -v * .035, y, -.008);
    q.fertig(bl);
    const zettel = (name, w, hh, x, y) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, hh), bildmat(`assets/bilder/${name}.webp`, p.raum)); m.position.set(x, y, D + .0015); bl.add(m); };
    const i = v < 0 ? 0 : 1; if (p.plakate) zettel(p.plakate[i], .21, .297, mx, H - .3);
    const nr = 2 * (+p.id.split('-')[1] - 1) + i + 1; if (p.orbital?.[nr]) zettel(p.orbital[nr], .25, .3, mx, H - .72);
    const it = INNEN[p.id]; if (it && (it.endsWith('L') ? v < 0 : v > 0)) { const m = new THREE.Mesh(new THREE.PlaneGeometry(B - .01, 1.9), bildmat(`assets/bilder/${it}.webp`, p.raum)); m.rotation.y = Math.PI; m.position.set(mx, H / 2, -.002); bl.add(m); }
    if (p.strahlung) { const m = new THREE.Mesh(new THREE.CircleGeometry(.075, 3, Math.PI / 2), mat('gelb', p.raum)); m.position.set(mx, H * .72, D + .002); bl.add(m); const w = new Sammler(p.raum); w.zyl('schwarz', .008, .002, mx, H * .72, D + .003, { rx: Math.PI / 2 }); for (let j = 0; j < 3; j++) w.dazu('schwarz', new THREE.RingGeometry(.013, .034, 12, 1, j * 2 * Math.PI / 3 + Math.PI / 3 * 0 + Math.PI / 6 * 4, Math.PI / 3), mx, H * .72, D + .003); w.kasten('gelb', .13, .05, .001, mx, H * .5, D + .001).fertig(bl); }
    const griff = new THREE.Mesh(new THREE.BoxGeometry(B, H, .05)); griff.visible = false; griff.position.set(mx, H / 2, .01); bl.add(griff); griff.userData.aktion = aktion(s); s.blaetter.push({ g: bl, v, anschlag: schrankAnschlag(p,v) }); g.add(bl);
  }
  const tref = new THREE.Mesh(new THREE.BoxGeometry(b, h, .02)); tref.visible = false; tref.position.set(b / 2, h / 2, -.03); tref.userData.aktion = aktion(s); tref.userData.drinnen = s; g.add(tref);
  g.updateMatrixWorld(true); s.mitte = new THREE.Vector3(b / 2, h / 2, 0).applyMatrix4(g.matrixWorld);
}
const aktion = s => s.aktion ||= { raeume: [s.plan.raum], reichweite: 3.2, schrank: s, text: () => (s.soll ? 'schließen' : 'öffnen') + ' · ' + s.titel, tun: () => { if (!(s.plan.y > 1.9 && obenauf.tun?.(s))) schalte(s); } };
export function schalte(s, soll = s.soll ? 0 : 1) { if (soll && !s.soll && s.schloss && !s.schloss.auf) { s.schloss.frage(); return; } /* zahlenschloss.js */ s.soll = soll; if (soll) for (const o of schraenke) if (o !== s) o.soll = 0; /* geht einer auf, gehen alle anderen zu */ if (soll) { s.braucht = true; s.fotos.forEach(fotoHolen); s.drin.visible = true; } }
export function baueSchraenke(welt) { for (const p of SCHRAENKE) { if (!daten[p.id]) { console.warn('Schrankdaten fehlen', p.id); continue; } schrank(p, welt); } }

// je Bild: Türen bewegen, Inhalte nach Bedarf laden und ausblenden
let naechste = 0;
export function schraenkeSchritt(dt, ort, raum) {
  let bewegt = false;
  for (const s of schraenke) if (s.offen !== s.soll && !(s.soll > s.offen && s.wartet?.())) { s.offen += Math.sign(s.soll - s.offen) * Math.min(dt / .8, Math.abs(s.soll - s.offen)); const e = s.offen * s.offen * (3 - 2 * s.offen); for (const b of s.blaetter) b.g.rotation.y = b.v * e * b.anschlag; if (!s.offen) s.schloss?.zu(); bewegt = true; }
  const jetzt = performance.now(); if (jetzt < naechste) return bewegt; naechste = jetzt + 250;
  for (const s of schraenke) {
    const w = s.mitte.distanceTo(ort), hier = s.plan.raum === raum;
    s.braucht = hier && (s.soll || s.offen > 0 || s.plan.glas || w < 1.6); s.drin.visible = s.plan.glas || s.soll > 0 || s.offen > 0; if (s.braucht) s.fotos.forEach(fotoHolen);
  }
  return bewegt;
}
