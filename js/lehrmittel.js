// Lehrmittel einzeln in die Hand nehmen, ansehen, abstellen und zurücklegen.
// Solange ein Teil im Schrank liegt, gehört es zum Schrankfoto. Erst beim
// Herausnehmen wird daraus ein eigener Körper: Kasten, Drehkörper oder ein
// gewölbtes Relief, beklebt mit seinem Ausschnitt aus dem Foto. Im Schrankfoto
// wird die Stelle durch das leere Regal ersetzt.
// Umrisse, Lage und leere Regale berechnet werkzeuge/lehrmittel.py.
// Namen und zugehörige Geräteblätter stehen in daten/geraete.json (werkzeuge/geraete.py),
// die Texte der Blätter in daten/blaetter.json;
// für einzelne Geräte gibt es ein eigenes 3D-Modell (modelle.js).
import * as THREE from 'three';
import { RAEUME, koerper, feinteile } from './plan.js';
import { schraenke, fotomaterial, projektor, beiFoto, FRISCH } from './schrank.js';
import { gruppen } from './bau.js';
import { mat, lichtBei } from './material.js';
import { MODELLE, modell } from './modelle.js';
import { GERAEUSCH as Ton } from './ton.js';
import { moebel, beiFahrt, auskunft, rechteck, treffen, umriss, drehe as drehePunkt } from './beweglich.js';

let daten, geraete, app; export const teile = []; export let unterlagen = {}; // Geräteblätter: Kürzel -> [Titel, Gerät, Versuch, Kennung in versuchsliste.js]
export const haken = {}; // versuch.js trägt hier ein, was sich an ein Gerät anbauen lässt
export const ladeLehrmittel = async () => {
  const hole = async p => (await fetch(p, FRISCH)).json(); [daten, geraete, unterlagen] = await Promise.all([hole('daten/lehrmittel.json'), hole('daten/geraete.json'), hole('daten/blaetter.json')]);
};
const klemm = (x, a, b) => Math.min(b, Math.max(a, x));
const FLACH = /Anleitung|Aushang|Glasplatte|heft|platte|Prospekt|Tuch|Winkelskala|Papier|Etiketten|Drahtnetz|scheibe|Folie/i, KUGEL = /[Bb]all$|[Gg]lobus$|Metallkugel/, GLAS = /[Gg]las(?!platte)|[Kk]olben|zylinder|Plexiglas/;

// ---------------------------------------------------------------- Bögen: alle ausgeschnittenen Teile eines Fotos
const boegen = new Map(), weg = t => t.draussen || t.fort; // Fotonummer -> Bogen; fort: steckt gerade in einem aufgebauten Versuch
class Bogen {
  constructor(s, nr, d) {
    Object.assign(this, { s, bild: s.daten.fotos[nr].bild, breit: d.m[0], hoch: d.m[1], P: projektor(s.daten.fotos[nr]), stauch: s.daten.fotos[nr].s || 1 });
    // Name „–“: gehört nicht (mehr) in den Schrank und fehlt dort für immer, etwa ein Papierknäuel
    // n = Name, wie er angezeigt wird; form = was auf dem Foto zu sehen ist, danach richtet sich der Körper
    this.teile = d.teile.map((t, i) => { const [name, u, m] = geraete.teile[this.bild]?.[i] || []; return { ...t, form: t.n, n: name || t.n, u: (u || []).filter(k => unterlagen[k]), modell: m, stufe: 0, bogen: this, platz: i, draussen: false, fort: name === '–' }; }); teile.push(...this.teile); boegen.set(this.bild, this);
  }
  // Masken in halber Auflösung genügen, um zu erkennen, worauf man zeigt
  laden() {
    return this.bereit ||= (async () => {
      this.datei = await (await fetch(`assets/teile/${this.bild}.webp`, FRISCH)).blob(); const b = await createImageBitmap(this.datei), w = this.mb = this.breit >> 1, h = this.mh = this.hoch >> 1, c = zettel(w, h);
      c.drawImage(b, 0, this.hoch, this.breit, this.hoch, 0, 0, w, h); b.close(); const q = c.getImageData(0, 0, w, h).data, m = this.maske = new Uint8Array(w * h); for (let i = 0; i < m.length; i++) m[i] = q[i * 4];
    })().catch(f => { console.warn('Lehrmittel fehlen:', this.bild, f); this.bereit = null; });
  }
  deckt(t, u, v) { // Deckung 0…255 des Teils an der Fotostelle (u, v)
    const x = (u - t.r[0]) / t.r[2], y = (v - t.r[1]) / t.r[3]; if (x < 0 || x >= 1 || y < 0 || y >= 1) return 0;
    return this.maske[Math.min(this.mh - 1, (t.a[1] + y * t.a[3]) >> 1) * this.mb + Math.min(this.mb - 1, (t.a[0] + x * t.a[2]) >> 1)];
  }
  bei(u, v) { // Teile von Versuchen sind manchmal fast verdeckt; bei ihnen genügt das umschließende Rechteck, wenn dort sonst nichts liegt
    if (!this.maske) return null; for (let i = this.teile.length - 1; i >= 0; i--) { const t = this.teile[i]; if (!weg(t) && this.deckt(t, u, v) > 110) return t; }
    return this.teile.find(t => t.geraet && !weg(t) && u > t.r[0] && u < t.r[0] + t.r[2] && v > t.r[1] && v < t.r[1] + t.r[3]) || null;
  }
}
const zettel = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); return c.getContext('2d', { willReadFrequently: true }); };
const ueberlappt = (a, b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];

// ---------------------------------------------------------------- Schrankfoto ohne die herausgenommenen Teile
function weich(m, w, h, r) { // Umriss verbreitern und auslaufen lassen (zweimal Mittelwert über 2r+1)
  const n = 2 * r + 1, z = new Float32Array(m.length); let a = m;
  for (let k = 0; k < 2; k++) {
    for (let y = 0; y < h; y++) { let s = 0; const o = y * w; for (let x = -r; x < w; x++) { if (x + r < w) s += a[o + x + r]; if (x - r - 1 >= 0) s -= a[o + x - r - 1]; if (x >= 0) z[o + x] = s / n; } }
    const b = k ? m : new Float32Array(m.length); for (let x = 0; x < w; x++) { let s = 0; for (let y = -r; y < h; y++) { if (y + r < h) s += z[(y + r) * w + x]; if (y - r - 1 >= 0) s -= z[(y - r - 1) * w + x]; if (y >= 0) b[y * w + x] = s / n; } } a = b;
  }
  for (let i = 0; i < m.length; i++) m[i] = Math.min(1, a[i] * 3.2); return m;
}
let schlange = Promise.resolve(); // nacheinander, damit sich zwei Änderungen nicht überholen
export const erneuere = (bg, welche) => bg.stand ? (bg.zeige(), Promise.resolve()) : schlange = schlange.then(() => setzeZusammen(bg, welche)).catch(f => console.warn(f));
async function setzeZusammen(bg, welche) {
  const e = fotomaterial(bg.bild); if (!e.orig) return; const W = e.orig.width, H = e.orig.height, fehlt = bg.teile.filter(weg);
  await bg.laden(); if (!bg.maske) return; bg.leer ||= await (await fetch(`assets/teile/${bg.bild}_leer.webp`, FRISCH)).blob(); const [leer, alle] = await Promise.all([createImageBitmap(bg.leer), createImageBitmap(bg.datei)]);
  if (!e.orig) return; if (!e.blatt) { e.blatt = zettel(W, H); e.blatt.drawImage(e.orig, 0, 0); }
  const R = Math.max(3, Math.round(W * .006));
  for (const t of welche) {
    const x0 = Math.max(0, Math.floor(t.r[0] * W) - 3 * R), y0 = Math.max(0, Math.floor(t.r[1] * H) - 3 * R), w = Math.min(W, Math.ceil((t.r[0] + t.r[2]) * W) + 3 * R) - x0, h = Math.min(H, Math.ceil((t.r[1] + t.r[3]) * H) + 3 * R) - y0, feld = [x0 / W, y0 / H, w / W, h / H];
    e.blatt.drawImage(e.orig, x0, y0, w, h, x0, y0, w, h); const loch = new Float32Array(w * h); let offen = false;
    // Umriss eines Teils auf die Bildpunkte dieses Ausschnitts bringen
    const umriss = q => { const c = zettel(w, h), m = new Float32Array(w * h); c.drawImage(alle, q.a[0], bg.hoch + q.a[1], q.a[2], q.a[3], q.r[0] * W - x0, q.r[1] * H - y0, q.r[2] * W, q.r[3] * H); const d = c.getImageData(0, 0, w, h).data; for (let i = 0; i < m.length; i++) m[i] = d[i * 4] / 255; return m; };
    for (const q of fehlt) if (ueberlappt([q.r[0] - .02, q.r[1] - .02, q.r[2] + .04, q.r[3] + .04], feld)) { const m = weich(umriss(q), w, h, R); for (let i = 0; i < m.length; i++) if (m[i] > loch[i]) loch[i] = m[i]; offen = true; }
    if (!offen) continue;
    const bild = e.blatt.getImageData(x0, y0, w, h), d = bild.data, c = zettel(w, h); c.imageSmoothingQuality = 'high'; c.drawImage(leer, feld[0] * leer.width, feld[1] * leer.height, feld[2] * leer.width, feld[3] * leer.height, 0, 0, w, h); const l = c.getImageData(0, 0, w, h).data;
    for (let i = 0; i < loch.length; i++) if (loch[i] > 0) for (let k = 0; k < 3; k++) d[i * 4 + k] += (l[i * 4 + k] - d[i * 4 + k]) * loch[i];
    // was noch im Schrank liegt, von hinten nach vorn wieder darüber
    for (const q of bg.teile) if (!weg(q) && ueberlappt(q.r, feld)) { const m = umriss(q); c.clearRect(0, 0, w, h); c.drawImage(alle, q.a[0], q.a[1], q.a[2], q.a[3], q.r[0] * W - x0, q.r[1] * H - y0, q.r[2] * W, q.r[3] * H); const f = c.getImageData(0, 0, w, h).data; for (let i = 0; i < m.length; i++) { const a = m[i]; if (loch[i] > .004 && a > .01) for (let k = 0; k < 3; k++) d[i * 4 + k] += (f[i * 4 + k] - d[i * 4 + k]) * a; } }
    e.blatt.putImageData(bild, x0, y0);
  }
  leer.close(); alle.close(); let k = e.m.map; if (!e.eigen) { k?.dispose(); k = e.eigen = new THREE.CanvasTexture(e.blatt.canvas); k.flipY = false; k.colorSpace = THREE.SRGBColorSpace; k.anisotropy = 8; e.m.map = k; } k.needsUpdate = true; app.unruhe(300);
}
beiFoto.geladen = nr => { const b = boegen.get(nr); if (b?.teile.some(weg)) erneuere(b, b.teile.filter(weg)); };

// ---------------------------------------------------------------- Hervorheben, worauf man zeigt
let hell = null;
function hebeHervor(t) {
  if (t === hell) return; if (hell) fotomaterial(hell.bogen.bild).ziel.an.value = 0; hell = t; app.unruhe(); if (!t) return;
  const bg = t.bogen, z = fotomaterial(bg.bild).ziel, w = Math.max(2, t.a[2] >> 1), h = Math.max(2, t.a[3] >> 1), d = new Uint8Array(w * h), davor = bg.teile.slice(t.platz + 1).filter(q => !weg(q) && ueberlappt(q.r, t.r));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let a = bg.maske[Math.min(bg.mh - 1, (t.a[1] >> 1) + y) * bg.mb + Math.min(bg.mb - 1, (t.a[0] >> 1) + x)]; if (a) for (const q of davor) if (bg.deckt(q, t.r[0] + (x + .5) / w * t.r[2], t.r[1] + (y + .5) / h * t.r[3]) > 110) { a = 0; break; } d[y * w + x] = a; }
  z.maske.value?.dispose(); const k = z.maske.value = new THREE.DataTexture(d, w, h, THREE.RedFormat); k.unpackAlignment = 1; k.magFilter = k.minFilter = THREE.LinearFilter; k.needsUpdate = true; z.feld.value.set(...t.r); z.an.value = 1;
}

// ---------------------------------------------------------------- Vom Foto zum Körper
async function haut(t) { // Ausschnitt als Textur; Deckung im Alphakanal
  const b = await createImageBitmap(t.bogen.datei), [x, y, w, h] = t.a, c = zettel(w, h * 2); c.drawImage(b, x, y, w, h, 0, 0, w, h); c.drawImage(b, x, t.bogen.hoch + y, w, h, 0, h, w, h); b.close(); const d = c.getImageData(0, 0, w, h * 2).data, p = new Uint8Array(w * h * 4);
  for (let i = 0, n = w * h; i < n; i++) { p[i * 4] = d[i * 4]; p[i * 4 + 1] = d[i * 4 + 1]; p[i * 4 + 2] = d[i * 4 + 2]; p[i * 4 + 3] = d[(n + i) * 4]; }
  const k = new THREE.DataTexture(p, w, h, THREE.RGBAFormat); k.colorSpace = THREE.SRGBColorSpace; k.generateMipmaps = true; k.minFilter = THREE.LinearMipmapLinearFilter; k.magFilter = THREE.LinearFilter; k.anisotropy = 8; k.needsUpdate = true; t.punkte = p; return k;
}
class Netz {
  constructor(t) { Object.assign(this, { t, P: t.bogen.P, p: [], uv: [], c: [], ix: [] }); }
  // ort: Punkt des Körpers im Schrank, foto: Punkt, dessen Farbe er bekommt
  punkt(ort, foto, hell) { const [u, v] = this.P.uv(...foto), r = this.t.r; return this.punktUV(ort, (u - r[0]) / r[2], (v - r[1]) / r[3], hell); }
  punktUV(ort, u, v, hell) { this.p.push(...ort); this.uv.push(klemm(u, .004, .996), klemm(v, .004, .996)); this.c.push(hell, hell, hell); return this.p.length / 3 - 1; }
  flaeche(n, m, ort, foto, hell) { const a = this.p.length / 3; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) this.punkt(ort(i / n, j / m), foto(i / n, j / m), hell); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const c = a + i * (m + 1) + j, d = c + m + 1; this.ix.push(c, d, c + 1, d, d + 1, c + 1); } }
}
function kasten(t) {
  const N = new Netz(t), [cx, B, y0, h, z, T, g] = t.g, c = Math.cos(g), s = Math.sin(g), C = N.P.C, q = (x, y, w) => [cx + x * c - w * s, y0 + y, z - x * s - w * c];
  const sieht = (n, p) => { const d = [C[0] - p[0], C[1] - p[1], C[2] - p[2]]; return (n[0] * d[0] + n[1] * d[1] + n[2] * d[2]) / Math.hypot(...d); };
  const L = sieht([-c, 0, s], q(-B / 2, h / 2, T / 2)), R = sieht([c, 0, -s], q(B / 2, h / 2, T / 2)), O = sieht([0, 1, 0], q(0, h, T / 2)), band = Math.min(.12 * B, T), hb = Math.min(.1 * h, T);
  if (t.o) { // offener Kasten: Vorderwand bis zum Rand, dahinter der Inhalt auf einer Ebene im Kasten und an der Innenseite der Rückwand
    const [bw, bh] = [t.a[2], t.a[3]], voll = p => { const [u, v] = N.P.uv(...p), x = Math.round((u - t.r[0]) / t.r[2] * bw), y = Math.round((v - t.r[1]) / t.r[3] * bh); return x >= 0 && y >= 0 && x < bw && y < bh ? t.punkte[(y * bw + x) * 4 + 3] : 0; };
    const kanten = []; for (let i = 1; i < 10; i++) { let r = 1; while (r > .2 && voll(q((i / 10 - .5) * B, r * h, 0)) < 128) r -= .03; kanten.push(r); } kanten.sort((a, b) => a - b); const rand = kanten[2] * h, e = .72 * rand, tief = sieht([0, 1, 0], q(0, e, T / 2)) > .1;
    N.flaeche(8, 6, (u, v) => q((u - .5) * B, v * rand, 0), (u, v) => q((u - .5) * B, v * rand, 0), 1); N.flaeche(4, 6, (a, b) => q((.5 - a) * B, b * rand, T), (a, b) => q((a - .5) * B, b * rand, 0), .74); N.flaeche(2, 2, (a, b) => q((a - .5) * B, 0, (1 - b) * T), (a, b) => q((a - .5) * B, hb * b, 0), .5);
    N.flaeche(8, 6, (a, b) => q((a - .5) * B, e, b * T), (a, b) => tief ? q((a - .5) * B, e, b * T) : q((a - .5) * B, rand - b * hb, 0), tief ? 1 : .7); N.flaeche(8, 6, (a, b) => q((a - .5) * B, e + b * (h - e), T * .985), (a, b) => q((a - .5) * B, e + b * (h - e), T * .985), 1);
    for (const [v, ich, sie] of [[-1, L, R], [1, R, L]]) N.flaeche(6, 6, (a, b) => q(v * B / 2, b * h, v < 0 ? (1 - a) * T : a * T), (a, b) => { const w = v < 0 ? 1 - a : a; return ich > .1 ? q(v * B / 2, b * h, w * T) : sie > .1 ? q(-v * B / 2, b * h, w * T) : q(v * (B / 2 - w * band), b * rand, 0); }, ich > .1 ? 1 : .84);
    return { N, m: [cx - T / 2 * s, y0, z - T / 2 * c], g, offen: true, durch: true };
  }
  N.flaeche(8, 8, (u, v) => q((u - .5) * B, v * h, 0), (u, v) => q((u - .5) * B, v * h, 0), 1);
  // Seiten: aus dem Foto, sonst von der anderen Seite gespiegelt, sonst der Rand der Vorderseite
  for (const [v, ich, sie] of [[-1, L, R], [1, R, L]]) N.flaeche(6, 6, (a, b) => q(v * B / 2, b * h, v < 0 ? (1 - a) * T : a * T), (a, b) => { const w = v < 0 ? 1 - a : a; return ich > .1 ? q(v * B / 2, b * h, w * T) : sie > .1 ? q(-v * B / 2, b * h, w * T) : q(v * (B / 2 - w * band), b * h, 0); }, ich > .1 ? 1 : .84);
  N.flaeche(6, 6, (a, b) => q((a - .5) * B, h, b * T), (a, b) => O > .08 ? q((a - .5) * B, h, b * T) : q((a - .5) * B, h - b * hb, 0), O > .08 ? 1 : .97);
  N.flaeche(4, 4, (a, b) => q((.5 - a) * B, b * h, T), (a, b) => q((a - .5) * B, h - hb * b, 0), .74); N.flaeche(2, 2, (a, b) => q((a - .5) * B, 0, (1 - b) * T), (a, b) => q((a - .5) * B, hb * b, 0), .5);
  return { N, m: [cx - T / 2 * s, y0, z - T / 2 * c], g };
}
function dreher(t) {
  const N = new Netz(t), [x, z, ...pr] = t.g, C = N.P.C, d = Math.atan2(C[0] - x, C[2] - z), S = 32, n = pr.length / 2, oben = pr[2 * n - 1], a0 = N.p.length / 3;
  const zurueck = f => { let q = f - d; q = Math.atan2(Math.sin(q), Math.cos(q)); if (Math.abs(q) > Math.PI / 2) q = Math.sign(q) * (Math.PI - Math.abs(q)); return d + q * .92; }, ring = (r, y, hell, foto) => { for (let i = 0; i <= S; i++) { const f = i / S * 2 * Math.PI, e = foto === 'oben' ? f : zurueck(f); N.punkt([x + r * Math.sin(f), y, z + r * Math.cos(f)], [x + r * Math.sin(e), y, z + r * Math.cos(e)], hell); } };
  const band = k => { for (let j = 0; j < k; j++) for (let i = 0; i < S; i++) { const c = a0 + j * (S + 1) + i, e = c + S + 1; N.ix.push(c, c + 1, e, c + 1, e + 1, e); } };
  if (KUGEL.test(t.form)) { // Kugel: Vorderseite aus dem Foto, Rückseite gespiegelt
    const R = Math.max(...pr.filter((_, i) => i % 2 === 0)), m = (pr[1] + oben) / 2, v = [C[0] - x, (C[1] - m) / t.bogen.stauch, C[2] - z], l = Math.hypot(...v), V = v.map(a => a / l), h = Math.hypot(V[0], V[2]), re = [V[2] / h, 0, -V[0] / h], ob = [-V[1] * V[0] / h, h, -V[1] * V[2] / h], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    for (let j = 0; j <= 16; j++) for (let i = 0; i <= S; i++) { const b = (j / 16 - .5) * Math.PI, f = i / S * 2 * Math.PI, q = [Math.cos(b) * Math.sin(f), Math.sin(b), Math.cos(b) * Math.cos(f)]; N.punktUV([x + R * q[0], m + R * q[1] * t.bogen.stauch, z + R * q[2]], .5 + .44 * dot(q, re), .5 - .44 * dot(q, ob), 1); }
    band(16); return { N, m: [x, pr[1], z], g: 0 };
  }
  ring(.0005, pr[1], .5); for (let i = 0; i < n; i++) ring(Math.max(.001, pr[2 * i]), pr[2 * i + 1], 1); const auf = C[1] > oben + .02 && !KUGEL.test(t.form); if (auf) { ring(pr[2 * n - 2], oben, 1, 'oben'); ring(pr[2 * n - 2] * .5, oben, 1, 'oben'); ring(.0005, oben, 1, 'oben'); band(n + 3); } else { ring(.0005, oben, 1); band(n + 1); }
  return { N, m: [x, pr[1], z], g: 0 };
}
function abstand(w, h, drin) { // Entfernung zum nächsten Punkt außerhalb, in Bildpunkten
  const d = new Float32Array(w * h); for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) if (drin(x, y)) { let v = 1e4; if (x) v = Math.min(v, d[i - 1] + 1); if (y) { v = Math.min(v, d[i - w] + 1); if (x) v = Math.min(v, d[i - w - 1] + 1.414); if (x < w - 1) v = Math.min(v, d[i - w + 1] + 1.414); } d[i] = v; }
  for (let y = h - 1, i = w * h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--, i--) if (d[i]) { let v = d[i]; if (x < w - 1) v = Math.min(v, d[i + 1] + 1); if (y < h - 1) { v = Math.min(v, d[i + w] + 1); if (x < w - 1) v = Math.min(v, d[i + w + 1] + 1.414); if (x) v = Math.min(v, d[i + w - 1] + 1.414); } d[i] = v; } return d;
}
function relief(t) {
  const N = new Netz(t), [liegt, wert] = t.g, [, , w, h] = t.a, P = N.P, C = P.C, l = Math.max(w, h), nx = Math.max(6, Math.round(52 * w / l)), ny = Math.max(6, Math.round(52 * h / l)), voll = (x, y) => t.punkte[(Math.min(h - 1, Math.max(0, y)) * w + Math.min(w - 1, Math.max(0, x))) * 4 + 3];
  const ort = (i, j) => { const d = P.strahl(t.r[0] + i / nx * t.r[2], t.r[1] + j / ny * t.r[3]), a = liegt ? 1 : 2, k = klemm((wert - C[a]) / d[a], 0, 6); return [C[0] + d[0] * k, C[1] + d[1] * k, C[2] + d[2] * k]; };
  const orte = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) orte.push(ort(i, j));
  const I = (i, j) => j * (nx + 1) + i, e = (a, b) => Math.hypot(orte[a][0] - orte[b][0], orte[a][1] - orte[b][1], orte[a][2] - orte[b][2]), mm = I(nx >> 1, ny >> 1), px = (e(mm, mm + 1) * nx / w + e(mm, mm + nx + 1) * ny / h) / 2;
  // Abstand zum Umriss in Metern, innen positiv, außen negativ: je weiter innen, desto dicker
  const innen = abstand(w, h, (x, y) => voll(x, y) > 127 && x && y && x < w - 1 && y < h - 1), aussen = abstand(w, h, (x, y) => voll(x, y) <= 127), tief = innen.reduce((a, b) => Math.max(a, b), 0) * px, D = new Float32Array(orte.length);
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const k = Math.min(h - 1, Math.round(j / ny * h)) * w + Math.min(w - 1, Math.round(i / nx * w)); D[I(i, j)] = (innen[k] ? innen[k] : -aussen[k]) * px; }
  const dick = Math.min(FLACH.test(t.form) ? .0025 : .022, tief * .8) || .002, weite = dick * 1.7, th = a => { const s = Math.min(1, D[a] / weite); return .0008 + (s < 0 ? Math.max(-.01, dick * 2 * s) : dick * s * (2 - s)); }, Q = [];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { let da = false; for (let y = Math.floor(j / ny * h), y1 = Math.ceil((j + 1) / ny * h); y <= y1 && !da; y += 2) for (let x = Math.floor(i / nx * w), x1 = Math.ceil((i + 1) / nx * w); x <= x1; x += 2) if (voll(x, y) > 90) { da = true; break; } if (da) Q.push([i, j]); }
  for (const seite of [1, -1]) { const a = N.p.length / 3; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const o = orte[I(i, j)], k = th(I(i, j)); N.punktUV(liegt ? [o[0], o[1] + (seite > 0 ? 2 * k : 0), o[2]] : [o[0], o[1], o[2] + seite * k], i / nx, j / ny, seite > 0 ? 1 : liegt ? .55 : .85); }
    for (const [i, j] of Q) { const c = a + I(i, j), d = c + nx + 1; seite > 0 ? N.ix.push(c, d, c + 1, d, d + 1, c + 1) : N.ix.push(c, c + 1, d, d, c + 1, d + 1); } }
  const drin = orte.filter((_, a) => D[a] > 0), L = drin.length ? drin : orte, gr = k => [Math.min(...L.map(o => o[k])), Math.max(...L.map(o => o[k]))], [x0, x1] = gr(0), [y0] = gr(1), [z0, z1] = gr(2); return { N, m: [(x0 + x1) / 2, liegt ? wert : y0, liegt ? (z0 + z1) / 2 : wert], g: 0, offen: true };
}
export async function baue(t, nochAktuell = null) {
  if (t.bogen.stand) return baueModell(t, null, 0); // steht frei auf einem Schrank, ohne Foto (motor.js)
  const map = await haut(t);
  if (nochAktuell && !nochAktuell()) { map.dispose(); t.punkte = null; return null; }
  const { N, m, g, offen, durch } = (t.f === 'k' ? kasten : t.f === 'r' ? dreher : relief)(t); t.punkte = null; if (t.modell) { map.dispose(); return baueModell(t, m, g); }
  const geo = new THREE.BufferGeometry(), a = new THREE.Float32BufferAttribute(N.p, 3); geo.setAttribute('position', a); geo.setAttribute('uv', new THREE.Float32BufferAttribute(N.uv, 2)); geo.setAttribute('color', new THREE.Float32BufferAttribute(N.c, 3)); geo.setIndex(N.ix);
  geo.translate(-m[0], -m[1], -m[2]); geo.rotateY(-g); if (!(t.f === 'f' && t.g[0])) geo.scale(1, 1 / t.bogen.stauch, 1); geo.computeBoundingBox(); const b = geo.boundingBox; b.min.y < 0 && geo.translate(0, -b.min.y, 0); geo.computeBoundingBox(); geo.computeBoundingSphere();
  const mat = new THREE.MeshBasicMaterial({ map, vertexColors: true, toneMapped: false, transparent: true, alphaTest: offen ? .5 : 0, side: durch ? THREE.DoubleSide : THREE.FrontSide }); if (!offen) mat.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.a = opacity;'); }; if (t.f === 'r' && GLAS.test(t.form)) mat.opacity = .8; mat.customProgramCacheKey = () => 'teil' + (offen ? 1 : 0);
  const netz = new THREE.Mesh(geo, mat), k = new THREE.Group(); k.add(netz); k.userData.netze = [netz]; ausstatten(k, t, geo.boundingBox); heimweg(t, m, g); return k;
}
let geleert = -1; // Was in der Hand ist, liegt vor allem anderen: Tiefe einmal je Bild leeren
function ausstatten(k, t, kasten) { // Größe, Schatten auf der Unterlage und Griff
  t.mass = kasten.getSize(new THREE.Vector3()); if (t.hoch) t.mass.y = Math.max(t.mass.y, t.hoch); for (const n of k.userData.netze) n.onBeforeRender = r => { if (hand === t && !app.vr && geleert !== r.info.render.frame) { geleert = r.info.render.frame; r.clearDepth(); } }; t.schatten?.removeFromParent(); t.griff?.removeFromParent();
  const s = t.schatten = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: schattenbild(), transparent: true, depthWrite: false, toneMapped: false, opacity: MODELLE[t.modell]?.schatten?.[t.stufe] ?? .5, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); s.rotation.x = -Math.PI / 2; s.scale.set(t.mass.x * 1.1 + .05, t.mass.z * 1.1 + .05, 1); s.position.y = .0015; s.visible = false; k.add(s);
  // Bei großen beweglichen Aufbauten reicht das feste Grundgestell zum Greifen nicht aus.
  const [b,h,d] = t.griffmass || t.mass.toArray();
  const griff = new THREE.Mesh(new THREE.BoxGeometry(Math.max(.05,b), Math.max(.05,h), Math.max(.05,d))); griff.visible = false; griff.position.y = Math.max(.05,h) / 2; griff.userData.aktion = { raeume: [], reichweite: 2.7, teil: t, geraet: t.geraet, text: () => t.fest ? t.n : (t.inhalt ? 'auswählen · ' : 'nehmen · ') + t.n, tun: () => t.fest ? t.geraet.hole() : t.inhalt ? app.zeigeKiste(t) : nimm(t) }; k.add(griff); t.griff = griff; // fest: großer Aufbau, den niemand am Stück trägt
}
function heimweg(t, m, g, { hoch = 0, z = 0 } = {}) { // Lage im Schrank, von dort fliegt es in die Hand
  const G = t.bogen.s.drin; G.updateWorldMatrix(true, false); t.heim = { p: G.localToWorld(new THREE.Vector3(m[0], m[1] + hoch, m[2])), q: G.getWorldQuaternion(new THREE.Quaternion()).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, g, z))) };
}
// ---------------------------------------------------------------- Eigene Modelle
function baueModell(t, m, g) { const k = new THREE.Group(); k.userData.netze = []; t.koerper = k; t.stufe = 0; setzeModell(t, app.steuerung.raum || 'FLUR'); heimweg(t, m || [t.mitte[0], 0, t.mitte[1]], g, MODELLE[t.modell].heim); return k; }
function setzeModell(t, raum) {
  const k = t.koerper; for (const n of k.userData.netze) { n.removeFromParent(); n.geometry.dispose(); } const neu = modell(t.modell, t.stufe, raum, t.extra), kasten = new THREE.Box3().setFromObject(neu), [x, z] = t.mitte = [(kasten.min.x + kasten.max.x) / 2, (kasten.min.z + kasten.max.z) / 2]; for (const n of neu.children) n.geometry.translate(-x, 0, -z); k.userData.netze = [...neu.children]; k.add(...neu.children); t.licht = raum; t.dazu?.(k, raum); ausstatten(k, t, kasten);
}
const raumlicht = (t, raum) => { if (!t.modell || !raum || t.licht === raum) return; t.licht = raum; for (const n of t.koerper.userData.netze) n.material = mat(n.name + '~', raum); t.versuch?.setzeRaum(raum); }; // anderes Zimmer, anderes Licht
const zeige = (t, inHand) => { inHand &&= !app.vr; for (const n of t.koerper.userData.netze) { n.renderOrder = (inHand ? 999 : 0) + (n.userData.klar ? 2 : 0); n.layers.set(inHand ? 1 : 0); } };
export const umbau = t => { const s = t?.draussen && !t.versuch?.spiel && t.ort !== 'heim' && MODELLE[t.modell]?.stufen; return s ? s[(t.stufe + 1) % s.length] : ''; };
export function baueUm(t) {
  if (!umbau(t) || flug?.t === t) return; const s = (t.stufe + 1) % MODELLE[t.modell].stufen.length; if (t.versuch) { t.versuch.stelle('neigung', s); return; } if (!MODELLE[t.modell].gleitend || t === hand) { stelleUm(t, s); return; }
  const von = t.stufe, t0 = performance.now(); Ton.riegel(); if (t.klappt) return; t.klappt = true; // Deckel schwingt auf oder zu
  const lauf = () => { if (!t.draussen || t === hand) { t.klappt = false; if (t.draussen) stelleUm(t, s); return; } const q = Math.min(1, (performance.now() - t0) / 800); stelleUm(t, q < 1 ? von + (s - von) * q * q * (3 - 2 * q) : s); if (q < 1) requestAnimationFrame(lauf); else t.klappt = false; }; lauf();
}
export function stelleUm(t, stufe) {
  const da = t === hand; t.stufe = stufe; if (!da) ohne(t); const raeume = t.griff.userData.aktion.raeume, [x, z] = t.mitte; setzeModell(t, t.licht); zeige(t, da);
  if (!da) { const o = t.ort, [a, b] = drehePunkt(t.mitte[0] - x, t.mitte[1] - z, o.g); o.x += a; o.z += b; t.koerper.position.set(o.x, o.y, o.z); if (o.rt) [o.u, o.v] = drehePunkt(o.x - o.rt.x, o.z - o.rt.z, -o.rt.w); } // das Gerät selbst bleibt stehen, auch wenn etwas dazukommt
  t.griff.userData.aktion.raeume = raeume; if (!da) { if (!t.versuch) app.griffe.push(t.griff); t.schatten.visible = true; } app.beiHand?.(); app.unruhe(500);
}
const HOCH = new THREE.Vector3(0, 1, 0), QUER = new THREE.Vector3(1, 0, 0);
let schattenTextur; export function schattenbild() { if (schattenTextur) return schattenTextur; const c = zettel(64, 64), b = c.createImageData(64, 64); for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const a = Math.max(0, Math.abs(x - 31.5) / 32 - .55) / .45, d = Math.max(0, Math.abs(y - 31.5) / 32 - .55) / .45, v = Math.max(0, 1 - Math.hypot(a, d)); b.data[(y * 64 + x) * 4 + 3] = 255 * v * v * (3 - 2 * v); } c.putImageData(b, 0, 0); return schattenTextur = new THREE.CanvasTexture(c.canvas); }

// ---------------------------------------------------------------- Nehmen, abstellen, zurücklegen
export let hand = null; let flug = null, dreh = 0, sicht = null, beschaeftigt = false;
const ohne = t => { const i = app.griffe.indexOf(t.griff); if (i >= 0) app.griffe.splice(i, 1); };
const lande = () => { const f = flug; if (!f) return; flug = null; soll(f.t); f.t.koerper.position.copy(p); f.t.koerper.quaternion.copy(q); f.danach?.(); }; // Flug sofort zu Ende bringen
const fliege = (t, dauer, danach) => { if (flug && flug.t !== t) lande(); flug = { t, p: t.koerper.position.clone(), q: t.koerper.quaternion.clone(), zeit: 0, dauer, danach }; app.unruhe(500); };
export async function nimm(t) {
  if (hand || beschaeftigt || imAufbau.has(t)) return; beschaeftigt = true;
  try {
    lande(); if (!t.draussen) { hebeHervor(null); await t.bogen.laden(); t.koerper = await baue(t); t.koerper.position.copy(t.heim.p); t.koerper.quaternion.copy(t.heim.q); t.draussen = true; await erneuere(t.bogen, [t]); }
    else { ohne(t); t.koerper.removeFromParent(); }
    t.raum = t.ort = null; t.schatten.visible = false; zeige(t, true); app.welt.add(t.koerper); hand = t; dreh = 0; fliege(t, .35); app.beiHand?.();
  } finally { beschaeftigt = false; }
}
function stelleAb(o) {
  const t = hand; if (!t || flug || !o) return; beende(); hand = null; ring.visible = false; setzeAb(t, o, .28); app.beiHand?.();
}
function setzeAb(t, o, dauer) {
  zeige(t, false); raumlicht(t, o.raum); t.raum = o.raum; t.ort = { x: o.x, y: o.y, z: o.z, g: o.g }; if (o.rt) { const T = o.rt; [t.ort.u, t.ort.v] = drehePunkt(o.x - T.x, o.z - T.z, -T.w); t.ort.dg = t.ort.g - T.w; t.ort.h = o.y - T.y; t.ort.rt = T; }
  gruppen[o.raum].add(t.koerper); t.griff.userData.aktion.raeume = [o.raum]; app.griffe.push(t.griff); t.schatten.visible = true; fliege(t, dauer);
}
// Erst ein vollständig geladenes Modell steht im Raum. Beim Aufräumen oder
// Tourstart verliert die alte Vorbereitung ihre Reservierungen, auch wenn
// createImageBitmap noch an einem Foto arbeitet.
let imAufbau = new WeakSet();
export const vorab = { koerper: null }; // einrichten.js: Was ohne Flug hingestellt wird, kommt gleich auf die Grafikkarte
export async function stelleHin(t, o, dauer = 0, danach = null) {
  if (t.draussen || t === hand || imAufbau.has(t)) return false;
  const lauf = imAufbau, aktuell = () => lauf === imAufbau && !t.draussen;
  lauf.add(t);
  try {
    await t.bogen.laden();
    if (!aktuell()) return false;
    const k = await baue(t, aktuell);
    if (!k || !aktuell()) return false;
    lande();
    t.koerper = k;
    t.draussen = true;
    k.position.copy(t.heim.p);
    k.quaternion.copy(t.heim.q);
    erneuere(t.bogen, [t]);
    setzeAb(t, o, dauer || .01);
    if (dauer) flug.danach = danach;
    else { lande(); danach?.(); vorab.koerper?.(k); }
    app.beiHand?.();
    return true;
  } finally { lauf.delete(t); }
}
export function legeZurueck(t = hand, sofort = false) {
  if (!t?.draussen || beschaeftigt || t.ort === 'heim') return; t.versuch?.wegDamit(); /* sein Zubehör hängt am Körper, der gleich verschwindet */ beende(); if (hand === t) hand = null; else ohne(t); t.raum = null; const k = t.koerper; zeige(t, false); t.schatten.visible = false; app.welt.add(k); t.ort = 'heim'; ring.visible = false; app.beiHand?.();
  if (flug?.t === t) flug = null; // war noch auf dem Weg in die Hand
  const weit = k.position.distanceTo(t.heim.p) > 4, ende = () => { t.draussen = false; erneuere(t.bogen, [t]).then(() => { k.removeFromParent(); for (const n of k.userData.netze) { n.geometry.dispose(); if (!t.modell) { n.material.map.dispose(); n.material.dispose(); } } if (t.koerper === k) t.koerper = null; app.unruhe(); }); }; if (sofort) k.visible = false;
  weit || sofort ? ende() : fliege(t, .35, ende);
}
// Teile, die in einem aufgebauten Versuch stecken, fehlen so lange im Schrank
export function verwende(l, an, sofort = false) { for (const t of l) if (!!t.fort !== an) { if (an && t.draussen) { legeZurueck(t); if (sofort) lande(); } t.fort = an; if (!t.draussen) erneuere(t.bogen, [t]); } }
export const draussen = () => teile.filter(t => t.draussen);
// Stand das schon beim Betreten da (freiaufbau.js, grundzustand.js) und hat es noch niemand benutzt? anfang: der Ort von damals
export const vonAnfang = t => !!(t.geraet?.t === t && t.geraet.vonAnfang || t.anfang && t.anfang === t.ort);
export function alleZurueck() { imAufbau = new WeakSet(); beende(); flug = null; hand = null; ring.visible = false; const l = draussen(); for (const t of l) if (t.versuch) { t.versuch.timerteil = null; t.versuch.wegDamit(); } const jeBogen = new Map(); for (const t of l) { ohne(t); t.draussen = false; t.raum = null; t.ort = 'heim'; t.koerper.removeFromParent(); t.koerper = null; jeBogen.set(t.bogen, [...(jeBogen.get(t.bogen) || []), t]); } for (const [b, l2] of jeBogen) erneuere(b, l2); app.beiHand?.(); app.unruhe(800); }
export function drehe(w = Math.PI / 4) { if (hand) { dreh += w; if (sicht) sicht.b += w; app.unruhe(); } }

// ---------------------------------------------------------------- Wohin damit? Freie Stelle unter dem Fadenkreuz
const dinge = koerper().map(k => ({ ...k, flaeche: !k.frei && !k.schrank && !k.hohl && k.y1 < 1.1 && k.y1 > .25 })), klein = feinteile(), umrissVon = k => k.rt ? umriss(k) : rechteck((k.x0 + k.x1) / 2, (k.z0 + k.z1) / 2, k.x1 - k.x0, k.z1 - k.z0), ring = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, uniforms: { ton: { value: new THREE.Color() }, mass: { value: new THREE.Vector2(1, 1) } }, vertexShader: 'varying vec2 q; uniform vec2 mass; void main() { q = (uv - .5) * mass; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 q; uniform vec2 mass; uniform vec3 ton; void main() { vec2 d = abs(q) - mass * .5 + .03; float e = length(max(d, 0.)) + min(max(d.x, d.y), 0.) - .02; float a = 1. - smoothstep(.004, .008, abs(e + .002)); a = max(a, step(e, 0.) * .22); if (a < .01) discard; gl_FragColor = vec4(ton, a); }' })); ring.rotation.order = 'YXZ'; ring.visible = false;
// Was sonst noch Boden belegt, je Raum: [{ rt: { x, z, w }, u: 0, v: 0, b, t, y0, y1, m }], zum Beispiel die Gleise der Gartenbahn (grossbahn.js)
export const gaeste = {};
// Alles, was in einem Raum steht: Festes und Bewegliches. m = Mitte und Drehung des Quaders, b × t seine Größe
function koerperIn(raum) {
  const l = dinge.filter(k => k.raum === raum); for (const k of l) k.m ||= { x: (k.x0 + k.x1) / 2, z: (k.z0 + k.z1) / 2, w: 0, b: k.b = k.x1 - k.x0, t: k.t = k.z1 - k.z0 };
  for (const T of moebel) if (T.aktion.raeume.includes(raum)) for (const k of T.flaechen) { const [a, c] = drehePunkt(k.u, k.v, T.w); k.m = { x: T.x + a, z: T.z + c, w: T.w }; l.push(k); } if (gaeste[raum]) l.push(...gaeste[raum]); return l;
}
const S = new THREE.Vector3(), E = new THREE.Vector3();
function stelle(strahl) {
  const raum = app.steuerung.raum, r = RAEUME[raum]; if (!r || !hand || flug) return null; S.copy(strahl.origin); E.copy(strahl.direction); let t = E.y < -.01 ? -S.y / E.y : Infinity, was = null, oben = true;
  const hier = koerperIn(raum), o3 = new THREE.Vector3(), d3 = new THREE.Vector3();
  for (const k of hier) { // nächster Körper im Blick, von oben oder von der Seite getroffen, jeder in seinen eigenen Achsen
    const m = k.m; o3.y = S.y; d3.y = E.y; [o3.x, o3.z] = drehePunkt(S.x - m.x, S.z - m.z, -m.w); [d3.x, d3.z] = drehePunkt(E.x, E.z, -m.w);
    const l = k.flaeche && k.rt ? .012 : 0; let a = 1e-3, b = t, s = -1; for (const [i, u, v] of [[0, -k.b / 2 - l, k.b / 2 + l], [1, k.y0, k.y1], [2, -k.t / 2 - l, k.t / 2 + l]]) { const o = o3.getComponent(i), d = d3.getComponent(i) || 1e-9; let p = (u - o) / d, q = (v - o) / d; if (p > q) [p, q] = [q, p]; if (p > a) { a = p; s = i; } if (q < b) b = q; } if (a < b && s >= 0) { t = a; was = k; oben = s === 1 && E.y < 0; }
  }
  if (t > 3.1 || !oben || (was && !was.flaeche)) return null; const T = was?.rt, W = was ? was.m.w : 0; let g = app.steuerung.gier + dreh; if (was && MODELLE[hand.modell]?.laengs) { const quer = was.t > was.b, a = quer ? Math.PI / 2 : 0; g = W + a + Math.PI * Math.round((g - W - a) / Math.PI); } // lange Geräte legen sich längs auf den Tisch
  const gl = g - W, c = Math.abs(Math.cos(gl)), s = Math.abs(Math.sin(gl)), bx = (hand.mass.x * c + hand.mass.z * s) / 2, bz = (hand.mass.x * s + hand.mass.z * c) / 2, y = was ? was.y1 : 0; let x = S.x + E.x * t, z = S.z + E.z * t;
  if (!was && (x < r.x0 || x > r.x1 || z < r.z0 || z > r.z1)) return null; const rand = (p, a, b, h) => b - a > 2 * h ? klemm(p, a + h, b - h) : (a + b) / 2;
  if (was) { const m = was.m, [u, v] = drehePunkt(x - m.x, z - m.z, -m.w), U = [-was.b / 2, was.b / 2], V = [-was.t / 2, was.t / 2];
    if (T && MODELLE[hand.modell]?.laengs) { // Aneinandergeschobene Tische zählen zusammen
      const eben = hier.filter(k => k.flaeche && Math.abs(k.y1 - was.y1) < .012), quer = was.t > was.b, W2 = quer ? V : U; for (const f of [-1, 1]) { let e = (quer ? was.t : was.b) / 2; for (let n = 0; n < 40; n++) { const [a, b] = drehePunkt(quer ? u : f * (e + .06), quer ? f * (e + .06) : v, m.w); if (!eben.some(k => { const [p, q] = drehePunkt(m.x + a - k.m.x, m.z + b - k.m.z, -k.m.w); return Math.abs(p) < k.b / 2 && Math.abs(q) < k.t / 2; })) break; e += .05; } W2[f < 0 ? 0 : 1] = f * e; }
    }
    const [a, b] = drehePunkt(rand(u, ...U, bx), rand(v, ...V, bz), m.w); x = m.x + a; z = m.z + b; } else { x = rand(x, r.x0, r.x1, bx); z = rand(z, r.z0, r.z1, bz); }
  const ich = rechteck(x, z, hand.mass.x, hand.mass.z, g), hoch = k => k.y0 < y + hand.mass.y - .01 && k.y1 > y + .02, stoesst = k => k !== was && hoch(k) && treffen(ich, umrissVon(k), .01);
  const voll = T?.messstrecke || T?.plan.belegt && MODELLE[hand.modell]?.laengs && was.y1 > .5; // auf einem beladenen Rolltisch ist kein Platz für lange Geräte
  const frei = !voll && !hier.some(stoesst) && !klein.some(k => k.raum === raum && stoesst(k)) && !teile.some(q => q !== hand && q.raum && q.ort?.x !== undefined && hoch({ y0: q.ort.y, y1: q.ort.y + q.mass.y }) && treffen(ich, rechteck(q.ort.x, q.ort.z, q.mass.x, q.mass.z, q.ort.g), .01));
  return { raum, x, y, z, g, t, frei, rt: T, auf: was ? 'hier' : 'auf den Boden' };
}
// Freier Tisch in der Nähe, auf den das Gerät längs passt, Vorderseite zu einer Stelle, an der man stehen kann.
// Alles, woran man in einem Raum anstoßen kann, als gedrehte Quader { x, z, w, b, t, y0, y1 }
export const hindernisse = (raum, ohne = []) => [...koerperIn(raum).filter(k => !gaeste[raum]?.includes(k)).map(k => ({ x: k.m.x, z: k.m.z, w: k.m.w, b: k.b, t: k.t, y0: k.y0, y1: k.y1 })), ...klein.filter(k => k.raum === raum).map(k => ({ x: (k.x0 + k.x1) / 2, z: (k.z0 + k.z1) / 2, w: 0, b: k.x1 - k.x0, t: k.z1 - k.z0, y0: k.y0, y1: k.y1 })), ...teile.filter(t => t.raum === raum && t.ort?.x !== undefined && !ohne.includes(t)).map(t => ({ x: t.ort.x, z: t.ort.z, w: t.ort.g, b: t.mass.x, t: t.mass.z, y0: t.ort.y, y1: t.ort.y + t.mass.y }))];
// Schwenkbereich eines Bodenversuchs. Freiräume im Grundriss können durch
// verschobene Möbel oder abgestellte Lehrmittel belegt sein.
export function freierBoden(raum, stellen, radius, verwendet) {
  const hier = [...koerperIn(raum).filter(k=>!k.rt||!verwendet.includes(k.rt)), ...klein.filter(k=>k.raum===raum)];
  const andere = teile.filter(t=>t.raum===raum && t.ort?.x!==undefined && !verwendet.includes(t));
  for (const [x,z] of stellen) {
    const platz = rechteck(x,z,2*radius,2*radius);
    if (hier.some(k=>k.y0<1.6 && treffen(platz,umrissVon(k),.01))) continue;
    if (andere.some(t=>treffen(platz,rechteck(t.ort.x,t.ort.z,t.mass.x,t.mass.z,t.ort.g)))) continue;
    if (Math.hypot(x-app.steuerung.x,z-app.steuerung.z)<radius) continue;
    return {raum,x,y:.002,z,g:0};
  }
  return null;
}
// Auch die überstehende Hälfte eines langen Aufbaus belegt einen Nachbartisch.
export function tischFrei(T) {
  return !T.oben?.length && !T.messstrecke && !T.plan.belegt &&
    !teile.some(q => q.ort?.rt === T) && !auskunft.belegt(T, 0, 0, T.b, T.t);
}
// Zwei Schülertische mit bündigen Schmalseiten. Die Reihenfolge folgt
// der lokalen x-Achse, auch wenn die Tischreihe um 180° gedreht ist.
export function naechstesPaar() {
  const s = app.steuerung;
  const frei = moebel.filter(T => T.raum === s.raum && T.plan.art === 'tisch' && T.b >= 1.28 && T.t >= .62 && tischFrei(T));
  let paar = null, min = Infinity;
  for (const A of frei) for (const B of frei) {
    if (A === B || Math.cos(A.w - B.w) < .9992 || Math.abs(A.y - B.y) > .01) continue;
    const [u,v] = drehePunkt(B.x - A.x, B.z - A.z, -A.w);
    if (Math.abs(u - (A.b + B.b) / 2) > .07 || Math.abs(v) > .03) continue;
    const d = Math.hypot((A.x + B.x) / 2 - s.x, (A.z + B.z) / 2 - s.z);
    if (d < min) { min = d; paar = [A,B]; }
  }
  return paar;
}
// An den Bildschirmplätzen in A315 (Schreibtisch mit zwei Monitoren, Platte am Fenster) wird gearbeitet, nicht experimentiert
export const ARBEITSPLATZ = new Set(['schreibtisch', 'arbeitsplatte']);
export function freierPlatz(t, bei = null, naechster = false) {
  const s = app.steuerung, raum = s.raum, hier = koerperIn(raum), M = t.stellmass || t.mass; let best = null;
  for (const k of hier) {
    if (t.tischErlaubt && !t.tischErlaubt(k.rt)) continue;
    if (!k.flaeche || !k.rt || k.y1 < .6 || k.rt.plan.art === 'pult' || ARBEITSPLATZ.has(k.rt.plan.art)) continue;
    if (naechster ? !tischFrei(k.rt) : k.rt.messstrecke || k.rt.plan.belegt || k.rt.oben?.length) continue;
    const quer = k.t > k.b, L = quer ? k.t : k.b, Q = quer ? k.b : k.t; if (L < M.x || Q < M.z) continue;
    for (const e of [0, -1, 1]) for (const r of [0, Math.PI]) {
      const g = k.m.w + (quer ? Math.PI / 2 : 0) + r, a = e * (L - M.x - .04) / 2, [dx, dz] = drehePunkt(quer ? 0 : a, quer ? a : 0, k.m.w), x = k.m.x + dx, z = k.m.z + dz, y = k.y1, ich = rechteck(x, z, M.x, M.z, g), vorn = Q / 2 + .4, px = x + Math.sin(g) * vorn, pz = z + Math.cos(g) * vorn, hoch = q => q.y0 < y + M.y - .01 && q.y1 > y + .02;
      if (hier.some(q => q !== k && hoch(q) && treffen(ich, umrissVon(q), .01)) || klein.some(q => q.raum === raum && hoch(q) && treffen(ich, umrissVon(q), .01)) || teile.some(q => q !== t && q.raum && q.ort?.x !== undefined && hoch({ y0: q.ort.y, y1: q.ort.y + q.mass.y }) && treffen(ich, rechteck(q.ort.x, q.ort.z, q.mass.x, q.mass.z, q.ort.g), .01))) continue;
      // Beim Start am Schrank zählt zuerst der Abstand des Tischs zum Besucher.
      // Nur bei gleicher Entfernung entscheidet die zugängliche Bedienseite.
      const abstand = naechster ? Math.hypot(k.m.x - s.x, k.m.z - s.z) : 0;
      const wert = Math.hypot(px - s.x, pz - s.z) + Math.abs(e) * .15 + (app.begehbar(px, pz, raum) ? 0 : .8) + (t.kehrseite?.(k.rt, g) || 0) + (bei ? 3 * Math.hypot(x - bei.x, z - bei.z) + (bei.rt === k.rt ? 0 : 1) : 0); if (!best || abstand < best.abstand || (abstand === best.abstand && wert < best.wert)) best = { abstand, wert, raum, x, y, z, g, rt: k.rt };
    }
  }
  return best;
}
// ---------------------------------------------------------------- Für Versuche
export const gibGriffFrei = t => { lande(); ohne(t); }, gibGriffZurueck = t => { if (!app.griffe.includes(t.griff)) app.griffe.push(t.griff); };
export function gibAb(t) { if (hand !== t) return; beende(); if (flug?.t === t) flug = null; hand = null; zeige(t, false); t.koerper.removeFromParent(); t.raum = null; t.ort = null; ring.visible = false; app.beiHand?.(); } // steht jetzt als Teil eines Versuchs da
// Langes Gerät an der Tischkante ausrichten: Das rechte Ende (x = ueber) schließt mit der Kante ab, damit
// ein Faden frei zum Boden hängen kann. Aneinandergeschobene Tische zählen zusammen. links: Platz für den linken Fuß
export function anTischkante(t, ueber, tief) {
  const o = t.ort, raum = t.raum, T = o.rt, y = o.y, W = T ? T.w : 0, nichts = { kante: false, links: -.56 }; if (y < .3) return nichts;
  // Tischflächen gleicher Höhe, auch von Nachbartischen: Liegt der Weltpunkt auf einer davon?
  const eben = koerperIn(raum).filter(k => k.flaeche && Math.abs(k.y1 - y) < .012), auf = (x, z, l = .015) => eben.find(k => { const [a, b] = drehePunkt(x - k.m.x, z - k.m.z, -k.m.w); return Math.abs(a) < k.b / 2 + l && Math.abs(b) < k.t / 2 + l; }), unter = auf(o.x, o.z, .02); if (!unter) return nichts;
  const m = unter.m, R = RAEUME[raum], laengs = unter.b >= unter.t, wahl = (laengs ? [0, Math.PI] : [Math.PI / 2, -Math.PI / 2]).map(g => m.w + g).sort((a, b) => Math.cos(b - o.g) - Math.cos(a - o.g));
  for (const g of wahl) {
    const d = [Math.cos(g), -Math.sin(g)], n = [Math.sin(g), Math.cos(g)], weit = f => { let e = 0; while (e < 4 && auf(m.x + f * d[0] * (e + .01), m.z + f * d[1] * (e + .01))) e += .01; return e; }, kante = weit(1), hinten = weit(-1), c = [m.x + d[0] * (kante - ueber) - n[0] * tief, m.z + d[1] * (kante - ueber) - n[1] * tief];
    // Fällt der Gewichtsteller neben dem Tisch frei zum Boden?
    const fx = m.x + d[0] * (kante + .058) - n[0] * tief, fz = m.z + d[1] * (kante + .058) - n[1] * tief, teller = rechteck(fx, fz, .06, .06), leer = fx > R.x0 + .05 && fx < R.x1 - .05 && fz > R.z0 + .05 && fz < R.z1 - .05 && !koerperIn(raum).some(k => k.y0 < y && treffen(teller, umrissVon(k)));
    const [mx, mz] = drehePunkt(t.mitte[0], t.mitte[1], g), x = c[0] + mx, z = c[1] + mz, ich = rechteck(x, z, 1.5, .2, g), im = k => !eben.includes(k) && k.y0 < y + .2 && k.y1 > y + .02, stoesst = koerperIn(raum).some(k => im(k) && treffen(ich, umrissVon(k), .005)) || klein.some(k => k.raum === raum && im(k) && treffen(ich, umrissVon(k), .005)) || teile.some(q => q !== t && q !== hand && q.raum && q.ort?.x !== undefined && Math.abs(q.ort.y - y) < .05 && treffen(ich, rechteck(q.ort.x, q.ort.z, q.mass.x, q.mass.z, q.ort.g), .005)); if (!leer || stoesst) continue;
    Object.assign(o, { x, z, g }); if (T) { [o.u, o.v] = drehePunkt(x - T.x, z - T.z, -W); o.dg = g - W; } fliege(t, .28); return { kante: true, links: Math.max(-.56, ueber - kante - hinten + .04) };
  }
  return nichts;
}
// Was auf einem Rolltisch steht, fährt mit
beiFahrt.push(T => { for (const t of teile) if (t.ort?.rt === T && t.koerper) { const o = t.ort, [a, b] = drehePunkt(o.u, o.v, T.w); o.x = T.x + a; o.z = T.z + b; o.g = T.w + o.dg; const y = o.h + T.y, anders = y !== o.y; o.y = y; t.koerper.position.set(o.x, o.y, o.z); t.koerper.quaternion.setFromAxisAngle(HOCH, o.g); if (t.raum !== T.raum) { t.raum = T.raum; raumlicht(t, T.raum); gruppen[T.raum].add(t.koerper); } t.griff.userData.aktion.raeume = T.aktion.raeume; t.versuch?.raeume.splice(0, 9, ...T.aktion.raeume); if (anders) t.versuch?.lege(); } });
// Steht etwas auf diesem Stück Tisch? Und liegt etwas quer über zwei Tischen, das beim Verschieben herunterfiele?
const liegtAuf = (t, T, r, luft) => t.koerper && t.ort?.x !== undefined && Math.abs(t.ort.y - T.flaechen[0].y1) < .02 && treffen(r, rechteck(t.ort.x, t.ort.z, t.mass.x, t.mass.z, t.ort.g), luft), hatPlatte = T => T.flaechen[0].flaeche;
auskunft.belegt = (T, u, v, b, t) => { const r = umriss({ u, v, b, t }, T.x, T.z, T.w); return teile.some(k => liegtAuf(k, T, r, .005)); };
auskunft.sperrt = T => { if (T.messstrecke) return "erst Drehspiegel abbauen"; if (T.geist || !hatPlatte(T)) return ''; const r = umriss(T.flaechen[0]), k = teile.find(k => liegtAuf(k, T, r, .03) && moebel.some(q => q !== T && q.raum === T.raum && hatPlatte(q) && liegtAuf(k, q, umriss(q.flaechen[0]), .03))); return k ? 'erst abräumen: ' + k.n : ''; };
// Was tun bei Klick auf diese Stelle? treffer = bisher gefundener Griff (Tür, Schrank, abgestelltes Teil)
export function deute(strahl, treffer, weit = 2.8) {
  const s = treffer?.object.userData.drinnen, a = treffer?.object.userData.aktion;
  if (!hand) {
    if (!s || !s.soll || s.offen < .5) return a || null; if (treffer.distance > weit) return a; const h = strahl.intersectObject(s.drin, true)[0], K = s.stehend && strahl.intersectObjects(s.stehend.filter(g => g.userData.aktion.raeume.length), false)[0]; if (K && (!h || K.distance < h.distance + .02)) return K.object.userData.aktion; const t = h?.uv && s.boegen?.[h.object.userData.bild]?.bei(h.uv.x, h.uv.y); if (!t) return s.fach ||= Object.assign(Object.create(a), { fach: true }); // offenes Fach, aber kein Gerät getroffen
    return t.aktion ||= { teil: t, u: t.u, geraet: t.geraet, schrank: s, imSchrank: true, text: () => (t.inhalt ? 'auswählen · ' : 'nehmen · ') + t.n, tun: () => t.inhalt ? app.zeigeKiste(t) : nimm(t) };
  }
  if (hand.modell==='handfeger' && (a?.papier || app.kehrdienst?.aktiv)) return a?.papier ? a : null;
  if (hand.extra?.werkzeug && a?.tafel) return { tafel:a.tafel, text:()=>hand.n+' an der Tafel benutzen', tun:()=>app.tafelplatz.oeffne(a.tafel) };
  const an = a && (a.geraet?.nimmt?.(hand, treffer.point) || haken.aufsetzen?.(hand, a)); if (an) return an; if (s && (s === hand.bogen.s || s === hand.bogen.schrank) && s.soll) return zurueck; const o = stelle(strahl.ray); if (a && !a.teil && !a.rollt && (!o || treffer.distance < o.t)) return a; if (!o) return null; return { ...o, ablage: true, text: () => o.frei ? (o.auf === 'hier' ? 'hier abstellen' : 'auf den Boden stellen') : 'hier ist kein Platz', tun: () => o.frei && stelleAb(o) };
}
export const zurueck = { text: () => 'zurücklegen · ' + hand?.n, tun: () => legeZurueck() };
// Anzeige zum Ziel in der Bildmitte
export function zeigeZiel(z) {
  hebeHervor(!hand && z?.imSchrank ? z.teil : null); app.rahmen?.(z); const o = hand && z?.ablage && !sicht ? z : null;
  if (o) { ring.position.set(o.x, o.y + .004, o.z); ring.rotation.set(-Math.PI / 2, o.g, 0); const b = Math.max(.07, hand.mass.x + .03), h = Math.max(.07, hand.mass.z + .03); ring.scale.set(b, h, 1); ring.material.uniforms.mass.value.set(b, h); ring.material.uniforms.ton.value.set(o.frei ? '#ffffff' : '#d0301c'); } if (ring.visible !== !!o) { ring.visible = !!o; app.unruhe(); }
}

// ---------------------------------------------------------------- Ansehen: groß vor die Augen halten und mit Maus oder Finger drehen
const vorhang = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { a: { value: 0 } }, vertexShader: 'void main() { gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'uniform float a; void main() { gl_FragColor = vec4(.03, .035, .04, a); }' })); vorhang.frustumCulled = false; vorhang.renderOrder = 998; vorhang.layers.set(1); vorhang.visible = false;
export const siehtAn = () => !!sicht;
export function ansehen() { if (sicht) { beende(); return; } if (!hand) return; sicht = { a: MODELLE[hand.modell]?.blick ?? .35, b: dreh + (MODELLE[hand.modell]?.blickY ?? (MODELLE[hand.modell]?.gerade ? 0 : -.4)), nah: 1 }; app.steuerung.halt = true; app.steuerung.taste = {}; fliege(hand, .25); app.beiHand?.(); }
function beende() { if (!sicht) return; sicht = null; app.steuerung.halt = false; vorhang.visible = false; if (hand) fliege(hand, .25); app.beiHand?.(); }
export { beende as beendeAnsicht };

const p = new THREE.Vector3(), q = new THREE.Quaternion(), qa = new THREE.Quaternion();
function soll(t) { // Lage in der Hand bzw. am abgestellten Ort
  if (hand !== t) { if (t.ort === 'heim') { p.copy(t.heim.p); q.copy(t.heim.q); } else { p.set(t.ort.x, t.ort.y, t.ort.z); q.setFromAxisAngle(HOCH, t.ort.g); } return; }
  if (app.vr) { app.vr.inDerHand(t, p, q); return; }
  const k = app.kamera, m = t.mass, L = Math.hypot(m.x, m.y, m.z), h = Math.tan(k.fov * Math.PI / 360), schmal = Math.min(1, k.aspect); q.copy(k.quaternion);
  if (sicht) { const d = Math.max(.24, L / 2 + .08, L / (2 * h * schmal) * 1.05) * sicht.nah; q.multiply(qa.setFromAxisAngle(QUER, sicht.a)).multiply(qa.setFromAxisAngle(HOCH, sicht.b)); p.set(0, 0, -d); }
  else { const d = klemm(L * 1.5, .5, 1.5), b = h * d; q.multiply(qa.setFromAxisAngle(QUER, .3)).multiply(qa.setFromAxisAngle(HOCH, dreh - .35)); p.set(Math.min(b * k.aspect - m.x * .42, b * .62 * Math.min(1.5, k.aspect)), -b + m.y * .5 + b * (k.aspect < 1 ? .34 : .12), -d); }
  p.applyQuaternion(k.quaternion).add(k.position); p.sub(new THREE.Vector3(0, m.y / 2, 0).applyQuaternion(q));
}
// Körper mit Fotooberfläche werden mit dem Licht am Ort heller und dunkler
const belichte = t => { if (!t.modell && t.koerper) { const o = t.koerper.position; t.koerper.userData.netze[0].material.color.setScalar(lichtBei(t.raum || app.steuerung.raum || 'FLUR', o.x, o.y, o.z)); } };
export function belichteTeile() { for (const t of teile) if (t.koerper && t.draussen) belichte(t); }
export function lehrmittelSchritt(dt) {
  let bewegt = false;
  if (flug) { const f = flug, t = f.t; soll(t); f.zeit += dt; const a = Math.min(1, f.zeit / f.dauer), e = a * a * (3 - 2 * a); t.koerper.position.lerpVectors(f.p, p, e); t.koerper.quaternion.slerpQuaternions(f.q, q, e); bewegt = true; if (a >= 1) { flug = null; f.danach?.(); } }
  if (hand) raumlicht(hand, app.steuerung.raum); if (hand && flug?.t !== hand) { soll(hand); hand.koerper.position.copy(p); hand.koerper.quaternion.copy(q); }
  if (hand) belichte(hand); if (flug) belichte(flug.t);
  vorhang.visible = !!sicht; vorhang.material.uniforms.a.value = sicht ? .72 : 0; for (const s of schraenke) if (s.boegen && s.soll && s.offen > .2) for (const b in s.boegen) s.boegen[b].laden();
  return bewegt;
}
export function richteEin(a) {
  app = a; app.welt.add(ring, vorhang); app.kamera.layers.enable(1);
  for (const s of schraenke) { const d = daten[s.id]; if (geraete.titel[s.id]) s.titel += ': ' + geraete.titel[s.id]; if (!d) continue; s.boegen = {}; for (const nr in d) { const b = new Bogen(s, +nr, d[nr]); s.boegen[b.bild] = b; } }
  const f = app.flaeche; let zieht = null; f.addEventListener('pointerdown', e => { if (sicht) zieht = { id: e.pointerId, x: e.clientX, y: e.clientY, weg: 0 }; });
  f.addEventListener('pointermove', e => { if (!sicht) return; let dx = e.movementX, dy = e.movementY; if (!app.steuerung.gefangen) { if (zieht?.id !== e.pointerId) return; dx = e.clientX - zieht.x; dy = e.clientY - zieht.y; zieht.x = e.clientX; zieht.y = e.clientY; zieht.weg += Math.abs(dx) + Math.abs(dy); } sicht.b += dx * .008; sicht.a = klemm(sicht.a + dy * .008, -1.5, 1.5); app.unruhe(); });
  const auf = e => { if (zieht?.id === e.pointerId) zieht = null; }; f.addEventListener('pointerup', auf); f.addEventListener('pointercancel', auf);
  f.addEventListener('wheel', e => { if (!sicht) return; sicht.nah = klemm(sicht.nah * Math.exp(e.deltaY * .001), .45, 2); app.unruhe(); }, { passive: true });
}
