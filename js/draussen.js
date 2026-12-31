// Alles, was außerhalb der Räume liegt: Aussicht, Lichthof mit Wendeltreppe,
// Glasbrücke nach Süden, Dächer der Umgebung. Man sieht davon nur, was zum Raum
// passt. Die ganze Schule von außen zeigt das Startbild (schulansicht.js).
// Grundlage: Flurfotos 123109, 123103, 123034, 123037 und ein Luftbild (nur als
// Vorlage, kein Bildteil ist übernommen).
// Hier leuchten keine Lampen: Die Schattierung steckt in den Eckfarben.
import * as THREE from 'three';
import { mergeGeometries } from './../vendor/BufferGeometryUtils.js';
import { Sammler } from './bau.js';
import { RAEUME, OEFFNUNGEN } from './plan.js';
import { bild, leinwand, zufall } from './material.js';

const PI = Math.PI, { sin, cos } = Math, reihe = n => Array.from({ length: n }, (_, i) => i), seiten = [-1, 1], klemm = (x, a, b) => Math.min(b, Math.max(a, x));
// Maße der Schule. DACH: Oberkante, UNTEN: Unterkante der Klinkerwand, GRUND: Gelände
const HAUS = { x0: -.3, x1: 53, z0: -.3, z1: 24.75 }, DACH = 4.9, UNTEN = -4.2, GRUND = -10.7, WIESE = -56;
const HOF = { x0: 15.97, x1: 35.25, z0: 0, z1: 7.78, boden: -3.4, oben: 2.6, unten: -1.96 }; // oben, unten: Öffnung in der Nordwand
const BRUECKE = { x0: 8.8, x1: 11.7, z0: RAEUME.GANGS.z1 + .17, z1: 33.8, h: 2.78 };
const FARBE = {
  stahl: '#7d8488', stahldunkel: '#5a6165', alu: '#c3c8cb', zink: '#747c80', zinkdunkel: '#50585c', anthrazit: '#33424c', scheibe: '#22303a', sturz: '#8f989c', putzweiss: '#e6e8e6', putzgrau: '#d3d6d5', beton: '#c9c8c1', betondunkel: '#8f908c',
  kies: '#8f8c83', dach: '#8b897f', blechkante: '#c9ced1', modul: '#3a4048', rasen: '#7d8468', asphalt: '#6d6e6f', weg: '#97968f', linie: '#dcdcd6', erde: '#6f6a5a', weiss: '#eff0ec', rot: '#a8442f', ziegel: '#8a4f3e', ziegeldunkel: '#5d4c47', schiefer: '#5b6066',
  creme: '#e6dcc0', gelb: '#dcbf80', haus: '#e9e8e2', fenster: '#4a5660', tor: '#4b5157', lampe: '#ffe9c0', notgruen: '#1f9d55', reifen: '#222427',
};
const DUNST = new THREE.Color('#d3d9dc'), F = new THREE.Color();
// Bedeckter Himmel: Was nach oben zeigt, ist hell; nach Süden etwas heller als nach Norden. dunst: Ferne verblasst
function toene(g, farbe, dunst = 0, streu = 0) {
  const n = g.attributes.normal, p = g.attributes.position, c = new Float32Array(p.count * 3), r = zufall(5); let s = 1;
  for (let i = 0; i < p.count; i++) {
    if (streu && i % 6 === 0) s = 1 - streu * r(); const k = (.77 + .23 * n.getY(i) + .05 * n.getZ(i) + .025 * n.getX(i)) * s, d = dunst * klemm((Math.hypot(p.getX(i) - 20, p.getZ(i) - 8) - 30) / 190, 0, 1);
    F.set(farbe).multiplyScalar(k).lerp(DUNST, d).toArray(c, i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g;
}
class Bau extends Sammler {
  constructor(dunst = 0) { super(null); this.dunst = dunst; }
  // Flächen mit Bild behalten ihr Material, alles Einfarbige wird ein einziges Netz
  stelle(ziel, bilder = {}) {
    const glatt = []; for (const m in this.teile) { const g = mergeGeometries(this.teile[m]); if (bilder[m]) { const n = new THREE.Mesh(toene(g, '#fff', this.dunst), bilder[m]); n.name = m; if (n.material.transparent) n.renderOrder = 1; ziel.add(n); } else glatt.push(toene(g, FARBE[m], this.dunst, m === 'modul' ? .12 : 0)); }
    if (glatt.length) ziel.add(new THREE.Mesh(mergeGeometries(glatt), matt({ side: THREE.DoubleSide }))); return ziel;
  }
  // Wandstück mit Bild; je: Kantenlänge des Bildes in Metern. seite: wohin es blickt
  wand(m, seite, lage, a0, a1, y0, y1, je = [1, 1]) {
    const b = a1 - a0, h = y1 - y0, g = new THREE.PlaneGeometry(b, h), v = g.attributes.uv; for (let i = 0; i < v.count; i++) v.setXY(i, (a0 + v.getX(i) * b) / je[0], (y0 + v.getY(i) * h) / je[1]);
    const a = (a0 + a1) / 2, y = (y0 + y1) / 2; return this.dazu(m, g, ...{ N: [a, y, lage, 0, PI], S: [a, y, lage, 0, 0], W: [lage, y, a, 0, -PI / 2], O: [lage, y, a, 0, PI / 2] }[seite]);
  }
  viereck(m, p, uv = [[0, 0], [1, 0], [1, 1], [0, 1]]) { // Ecken der Reihe nach gegen den Uhrzeigersinn
    const g = new THREE.BufferGeometry(), i = [0, 1, 2, 0, 2, 3]; g.setAttribute('position', new THREE.Float32BufferAttribute(i.flatMap(k => p[k]), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(i.flatMap(k => uv[k]), 2)); g.computeVertexNormals(); return this.dazu(m, g);
  }
  giebel(m, b, h, t, x, y, z, ry = 0) { const f = new THREE.Shape([new THREE.Vector2(-b / 2, 0), new THREE.Vector2(b / 2, 0), new THREE.Vector2(0, h)]); return this.dazu(m, new THREE.ExtrudeGeometry(f, { depth: t, bevelEnabled: false }).translate(0, 0, -t / 2), x, y, z, 0, ry); }
}

// ---------------------------------------------------------------- Oberflächen
const matt = (o = {}) => new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, ...o });
function wolkig(b0, h0, grund, wolken, alpha, korn = 0) {
  return leinwand(b0, h0, (g, b, h) => {
    const r = zufall(29); g.fillStyle = grund; g.fillRect(0, 0, b, h);
    for (let i = 0; i < wolken; i++) { const x = r() * b, y = r() * h, R = 14 + r() * 90, v = r() < .55 ? '70,74,74' : '250,250,248'; for (const dx of [0, b, -b]) for (const dy of [0, h, -h]) { const k = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, R); k.addColorStop(0, `rgba(${v},${alpha})`); k.addColorStop(1, `rgba(${v},0)`); g.fillStyle = k; g.fillRect(x + dx - R, y + dy - R, 2 * R, 2 * R); } }
    for (let i = 0; i < korn; i++) { g.fillStyle = `rgba(${r() < .6 ? '50,52,50' : '240,240,236'},${r() * .16})`; g.fillRect(r() * b, r() * h, 1 + r() * 2, 1 + r() * 1.5); }
  }, { wiederholen: true });
}
// Innenseite der Nordwand über dem Gitter: verwitterter Putz, unten mit dunklem Bewuchs (Foto 123109)
function wetterputz() {
  return leinwand(2048, 256, (g, b, h) => {
    const r = zufall(41), v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, '#b9bdbb'); v.addColorStop(.18, '#d3d5d2'); v.addColorStop(.75, '#c9ccc9'); v.addColorStop(1, '#a5aaa6'); g.fillStyle = v; g.fillRect(0, 0, b, h);
    for (let i = 0; i < 260; i++) { const x = r() * b, l = 30 + r() * 190; const k = g.createLinearGradient(0, 0, 0, l); k.addColorStop(0, `rgba(96,102,100,${r() * .16})`); k.addColorStop(1, 'rgba(96,102,100,0)'); g.fillStyle = k; g.fillRect(x, 0, 2 + r() * 14, l); }
    const dicht = x => .5 + .3 * sin(x * .011) * cos(x * .0037 + 1) + .2 * sin(x * .047 + 2);
    for (let i = 0; i < 900; i++) { const x = r() * b, l = (8 + r() * 58) * dicht(x), w = 6 + r() * 26, k = g.createLinearGradient(0, h, 0, h - l); k.addColorStop(0, `rgba(52,58,54,${.05 + r() * .17})`); k.addColorStop(1, 'rgba(52,58,54,0)'); g.fillStyle = k; g.fillRect(x - w / 2, h - l, w, l); }
    for (let i = 0; i < 9000; i++) { const x = r() * b, t = r() ** 3; if (r() > dicht(x)) continue; g.fillStyle = `rgba(44,50,46,${.1 + r() * .32})`; g.fillRect(x, h - 1 - t * 60 * dicht(x), .6 + r() * 1.6, .5 + r() * 1.1); }
  });
}
function blech() { // Stehfalzdeckung
  return leinwand(128, 256, (g, b, h) => { const r = zufall(8), v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, '#b4bcc2'); v.addColorStop(1, '#8b959d'); g.fillStyle = v; g.fillRect(0, 0, b, h); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,255,255,${r() * .06})`; g.fillRect(0, r() * h, b, 2 + r() * 14); } g.fillStyle = '#626c74'; g.fillRect(0, 0, 5, h); g.fillStyle = '#d5dbdf'; g.fillRect(5, 0, 4, h); }, { wiederholen: true });
}
function kahlerBaum(saat, farbe) { // im Winter: nur Äste
  return leinwand(512, 512, (g, b, h) => {
    const r = zufall(saat); g.lineCap = 'round'; g.strokeStyle = farbe;
    const ast = (x, y, w, l, d, n) => { // Stück für Stück, leicht gekrümmt, mit Seitenzweigen
      for (let i = 0; i < 5 && n < 7; i++) { const X = x + cos(w) * l / 5, Y = y - sin(w) * l / 5; g.lineWidth = Math.max(.7, d * (1 - i * .09)); g.globalAlpha = d < 1.4 ? .75 : 1; g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); g.stroke(); x = X; y = Y; w += (r() - .5) * .22 + (PI / 2 - w) * .05; if (i > (n ? 0 : 2) && d > .8) ast(x, y, w + (r() < .5 ? -1 : 1) * (.5 + r() * .45), l * (.42 + r() * .2), d * .5, n + 1); }
      if (d > .8) for (const v of seiten) ast(x, y, w + v * (.2 + r() * .3), l * (.6 + r() * .16), d * .62, n + 1);
    };
    ast(b / 2, h - 1, PI / 2, h * .3, 11, 0);
  });
}
function gangblick() { // hinter der Glastür am Ende der Brücke: ein beleuchteter Flur
  return leinwand(256, 384, (g, b, h) => { const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, '#4b4d47'); v.addColorStop(.42, '#77756a'); v.addColorStop(.55, '#6a6250'); v.addColorStop(1, '#a89a72'); g.fillStyle = v; g.fillRect(0, 0, b, h); g.fillStyle = '#3f4547'; g.fillRect(96, 132, 64, 66); for (let i = 0; i < 6; i++) { const k = .84 ** (i * 2.4), y = 150 - 128 * k; g.fillStyle = '#ffe2a6'; for (const s of seiten) { g.beginPath(); g.ellipse(b / 2 + s * 46 * k, y, 21 * k, 6.5 * k, 0, 0, 7); g.fill(); g.globalAlpha = .28; g.beginPath(); g.ellipse(b / 2 + s * 46 * k, 214 + 130 * k, 17 * k, 26 * k, 0, 0, 7); g.fill(); g.globalAlpha = 1; } } });
}

// ---------------------------------------------------------------- Aussicht
export const teile = {}; // hof, nord, sued, schule: nach Bedarf sichtbar
function aussicht(welt) {
  const pano = bild('assets/bilder/panorama.webp'); pano.wrapS = THREE.MirroredRepeatWrapping;
  // Kugelstreifen um (4 | 13). Winkel ab Westen im Uhrzeigersinn, Höhe in Grad
  const kugel = (R, a0, a1, o, u, N, M, U) => { const p = [], uv = [], ix = []; for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) { const az = a0 + (a1 - a0) * i / N, a = az * PI / 180; p.push(-R * cos(a), R * Math.tan((o + (u - o) * j / M) * PI / 180), -R * sin(a)); uv.push(U(az, i / N), 1 - j / M); } for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + N + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); return g; };
  const stelle = (g, m, name) => { const n = new THREE.Mesh(g, m); n.position.set(4, 1.6, 13); n.name = name; return n; };
  // Das Panorama deckt 125,4 Grad um die Westrichtung, danach spiegelt es sich
  const m = new THREE.MeshBasicMaterial({ map: pano, side: THREE.DoubleSide, toneMapped: false, fog: false }); welt.add(teile.pano = stelle(kugel(220, -180, 180, 34, -30, 96, 16, az => az / 125.4 + .5), m, 'Panorama'));
  // Im Norden liegt davor die Straße mit den Häusern gegenüber (werkzeuge/nordblick.py: 6 Grad westlich bis 74 Grad östlich von Nord)
  const n = new THREE.MeshBasicMaterial({ map: bild('assets/bilder/nordblick.webp'), side: THREE.DoubleSide, toneMapped: false, fog: false }); n.color = m.color; teile.nord.add(stelle(kugel(214, 84, 164, 7, -14, 40, 12, (az, t) => t), n, 'Nordblick'));
}
const baeume = (ziel, liste) => { // je zwei gekreuzte Bilder
  const arten = [kahlerBaum(3, '#6f6359'), kahlerBaum(12, '#665b52')].map(t => matt({ map: t, transparent: true, alphaTest: .12, side: THREE.DoubleSide })); arten.forEach((m, k) => { const s = new Bau(.5); liste.forEach(([x, y, z, h], i) => { if (i % 2 === k) for (const w of [.4 + i, .4 + i + PI / 2]) s.dazu('baum', new THREE.PlaneGeometry(h, h), x, y + h / 2, z, 0, w); }); if (s.teile.baum) s.stelle(ziel, { baum: m }); });
};

// ---------------------------------------------------------------- Lichthof mit Wendeltreppe
function lichthof(ziel) {
  const s = new Bau(), H = HOF, b = H.x1 - H.x0, xm = (H.x0 + H.x1) / 2, felder = 7, reihen = 6, w = b / felder, h = (H.oben - H.unten) / reihen, z = -.14;
  s.dazu('boden', new THREE.PlaneGeometry(b, H.z1).rotateX(-PI / 2), xm, H.boden, H.z1 / 2);
  // Nordwand: oben verwitterter Putz, darunter das offene Feld mit Pfosten, Riegeln und Glaslamellen
  { const g = new THREE.PlaneGeometry(b, DACH - H.oben); s.dazu('wetter', g, xm, (DACH + H.oben) / 2, H.z0); } s.wand('putz', 'S', H.z0, H.x0, H.x1, H.boden, H.unten, [3, 3]);
  s.kasten('sturz', b, .05, .34, xm, H.oben - .02, -.15).kasten('stahldunkel', b, .07, .05, xm, H.oben - .07, .0).kasten('alu', b, .06, .36, xm, H.unten + .02, -.15).kasten('blechkante', b, .06, .42, xm, DACH + .02, -.13);
  for (let i = 0; i <= felder; i++) { const x = H.x0 + i * w + (i ? i === felder ? -.06 : 0 : .06); s.kasten('stahl', .11, H.oben - H.unten, .012, x, (H.oben + H.unten) / 2, z + .07).kasten('stahl', .012, H.oben - H.unten, .14, x, (H.oben + H.unten) / 2, z).kasten('stahl', .11, H.oben - H.unten, .012, x, (H.oben + H.unten) / 2, z - .07); }
  for (let j = 1; j < reihen; j++) { const y = H.unten + j * h; s.kasten('alu', b, .03, .06, xm, y + .02, z - .09).kasten('sturz', b, .022, .04, xm, y - .018, z - .085); }
  s.wand('lamelle', 'S', z - .1, H.x0, H.x1, H.unten, H.oben, [b, h]);
  // Westwand gehört zu A313, Ostwand zum Nachbarflügel: weißer Putz, graue Stürze, anthrazitfarbene Fenster
  // In der Westwand sind die Fenster von A313 echte Öffnungen: Vom Treppenhaus aus sieht man in die Sammlung hinein
  const sammlung = OEFFNUNGEN.filter(o => o.id?.startsWith('F313')).sort((p, q) => p.a - q.a); let zuletzt = -.02;
  for (const o of sammlung) { s.wand('putz', 'O', H.x0, zuletzt, o.a, H.boden, DACH, [3, 3]).wand('putz', 'O', H.x0, o.a, o.b, H.boden, o.y0, [3, 3]).wand('putz', 'O', H.x0, o.a, o.b, o.y1, DACH, [3, 3]); zuletzt = o.b; }
  s.wand('putz', 'O', H.x0, zuletzt, H.z1, H.boden, DACH, [3, 3]).wand('putz', 'W', H.x1, -.02, H.z1, H.boden, DACH, [3, 3]);
  const fenster = (x, n, z0, z1, y0, y1, teile) => { const t = z1 - z0, m = (z0 + z1) / 2; s.kasten('scheibe', .02, y1 - y0, t, x + n * .012, (y0 + y1) / 2, m).kasten('sturz', .05, .34, t + .5, x + n * .02, y1 + .17, m).kasten('sturz', .1, .05, t + .1, x + n * .05, y0 - .02, m); for (let i = 0; i <= teile; i++) s.kasten('anthrazit', .05, y1 - y0, .07, x + n * .03, (y0 + y1) / 2, z0 + t * i / teile); for (const y of [y0 + .03, y1 - .03]) s.kasten('anthrazit', .05, .07, t, x + n * .03, y, m); };
  for (const o of sammlung) s.kasten('sturz', .05, .34, o.b - o.a + .5, H.x0 + .02, o.y1 + .17, (o.a + o.b) / 2).kasten('sturz', .1, .05, o.b - o.a + .1, H.x0 + .05, o.y0 - .02, (o.a + o.b) / 2);
  fenster(H.x1, -1, .6, 3.3, .9, 2.55, 3); fenster(H.x1, -1, 4.3, 7, .9, 2.55, 3); fenster(H.x1, -1, .6, 3.3, -2.5, -.85, 3); fenster(H.x1, -1, 4.3, 7, -2.5, -.85, 3); fenster(H.x0, 1, .75, 3.6, -2.45, -.6, 4); fenster(H.x0, 1, 3.85, 5.9, -2.45, -.6, 3);
  // Südseite: Geschossdecke und Dachkante des Treppenhauses, darunter das Glasband des Geschosses darunter
  { const S = H.z1 - .03, u = -.62; s.kasten('anthrazit', b, DACH - 3.04, .06, xm, (DACH + 3.04) / 2, S).kasten('anthrazit', b, .06 - u, .27, xm, (u + .06) / 2, S + .1).kasten('scheibe', b, u - H.boden, .04, xm, (u + H.boden) / 2, S + .01).kasten('anthrazit', b, .12, .1, xm, H.boden + .06, S); for (let i = 0; i <= 16; i++) s.kasten('anthrazit', .06, u - H.boden, .1, H.x0 + i * b / 16, (u + H.boden) / 2, S); }
  wendeltreppe(s, 20.5, 6.05, 1.35);
  const doppelt = { side: THREE.DoubleSide }; s.stelle(ziel, { boden: matt({ map: wolkig(512, 512, '#938f84', 160, .1, 9000) }), wetter: matt({ map: wetterputz() }), putz: matt({ map: wolkig(512, 512, '#e2e4e1', 90, .035, 700) }), lamelle: matt({ map: glaslamelle(), transparent: true, depthWrite: false, ...doppelt }) });
  baeume(ziel, [[27.6, H.boden, 3.1, 5.2], [31.2, H.boden, 4.4, 4.3], [24.9, H.boden, 2.2, 3.4], [33.4, H.boden, 2.4, 3.6]]);
}
function glaslamelle() { return leinwand(16, 64, (g, b, h) => { const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, 'rgba(214,226,228,.24)'); v.addColorStop(.3, 'rgba(214,226,228,.09)'); v.addColorStop(1, 'rgba(214,226,228,.05)'); g.fillStyle = v; g.fillRect(0, 0, b, h); }, { wiederholen: true }); }
// Verzinkte Spindeltreppe im Käfig aus Rundstäben; sie führt über das Dach hinaus
function wendeltreppe(s, cx, cz, r) {
  const unten = HOF.boden, rise = .19, n = Math.round((DACH - unten) / rise), je = 2 * PI / 16, w0 = 283 * PI / 180, oben = DACH + 1.35, S = 40; // von oben gesehen im Uhrzeigersinn aufwärts
  s.zyl('zink', .13, oben - unten - .3, cx, (oben + unten - .3) / 2, cz, { n: 22 }); for (let y = unten + rise; y < oben - .3; y += rise * 2) s.zyl('zinkdunkel', .1325, .007, cx, y, cz, { n: 22 });
  const f = new THREE.Shape(); f.moveTo(.1, -.045); f.lineTo(r - .09, -.27); f.absarc(0, 0, r - .06, -.21, .21); f.lineTo(.1, .045); f.closePath(); const stufe = new THREE.ExtrudeGeometry(f, { depth: .028, bevelEnabled: false, curveSegments: 4 }).rotateX(-PI / 2);
  for (let i = 0; i < n; i++) { const w = w0 - i * je, y = unten + (i + 1) * rise; s.dazu('zinkdunkel', stufe, cx, y - .028, cz, 0, w); for (const v of seiten) { const a = w + v * .125; s.kasten('zinkdunkel', r - .19, .055, .008, cx + cos(a) * (r + .06) / 2, y - .035, cz - sin(a) * (r + .06) / 2, 0, w + v * .19); } s.kasten('zinkdunkel', .012, .055, .52, cx + cos(w) * (r - .055), y - .035, cz - sin(w) * (r - .055), 0, w); }
  for (let i = 0; i < S; i++) { const a = i * 2 * PI / S; s.zyl('zink', .0165, oben - unten, cx + cos(a) * r, (oben + unten) / 2, cz - sin(a) * r, { n: 7, offen: true }); }
  for (const y of [-1.62, .8, 3.22, oben - .04]) for (const v of seiten) s.dazu('zink', new THREE.TorusGeometry(r + v * .024, .012, 6, 56).rotateX(PI / 2), cx, y, cz);
  s.rohr('zink', reihe(n * 2).map(i => { const w = w0 - i / 2 * je; return [cx + cos(w) * (r - .13), unten + (i / 2 + 1) * rise + .92, cz - sin(w) * (r - .13)]; }), .021, 7);
}

// ---------------------------------------------------------------- Glasbrücke nach Süden (Fotos 123034, 123037)
function bruecke(ziel) {
  const s = new Bau(), B = BRUECKE, xm = (B.x0 + B.x1) / 2, b = B.x1 - B.x0, l = B.z1 - B.z0, zm = (B.z0 + B.z1) / 2, pfosten = [2.2, 5.1, 8].map(d => B.z0 + d), felder = [B.z0 + .1, ...pfosten, B.z1], riegel = [.36, 1.2, 2.12, B.h];
  s.dazu('estrich', new THREE.PlaneGeometry(b, l).rotateX(-PI / 2), xm, .001, zm).dazu('platten', new THREE.PlaneGeometry(b + .3, l).rotateX(PI / 2), xm, B.h, zm); for (let z = B.z0 + 1.2; z < B.z1; z += 1.5) s.kasten('betondunkel', b, .004, .012, xm, B.h - .001, z); s.kasten('betondunkel', .012, .004, l, xm, B.h - .001, zm);
  for (const v of seiten) {
    const x = v < 0 ? B.x0 : B.x1, nach = d => x - v * d; s.kasten('beton', .2, .3, l, nach(.02), .15, zm); // Aufkantung
    for (const z of pfosten) s.kasten('stahldunkel', .012, B.h - .3, .13, nach(.13), (B.h + .3) / 2, z).kasten('stahldunkel', .13, B.h - .3, .014, nach(.07), (B.h + .3) / 2, z).kasten('stahldunkel', .012, B.h - .3, .13, nach(.01), (B.h + .3) / 2, z).kasten('sturz', .24, .02, .2, nach(.08), .31, z).kasten('sturz', .2, .02, .18, nach(.07), B.h - .02, z).kasten('stahl', .1, .02, .02, nach(.18), .92, z);
    for (const y of riegel) s.kasten('sturz', .05, .055, l, nach(-.05), y - (y === B.h ? .03 : 0), zm); s.zyl('alu', .021, l - .2, nach(.24), .95, zm, { rx: PI / 2, n: 12 });
    // Scheiben: abwechselnd klar und satiniert, mit schrägen Stößen
    const r = zufall(v < 0 ? 6 : 4); for (let i = 0; i < felder.length - 1; i++) for (let j = 0; j < 3; j++) {
      const z0 = felder[i], t = felder[i + 1] - z0, y0 = riegel[j] + .02, y1 = riegel[j + 1] - .03, X = nach(-.05 - .02 * j), links = r() < .5, a = z0 + t * (.35 + .3 * r()), e = (r() < .5 ? -1 : 1) * (.12 + .16 * r()), trueb = v > 0 && r() < .55 ? 2 : 1, f = (m, p, q) => s.viereck(m, [[X, y0, p[0]], [X, y0, q[0]], [X, y1, q[1]], [X, y1, p[1]]]);
      const L = [[z0, z0], [a - e, a + e]], R = [[a - e, a + e], [z0 + t, z0 + t]]; f(links || trueb === 2 ? 'milch' : 'klar', ...L); f(!links || trueb === 2 ? 'milch' : 'klar', ...R); s.kasten('sturz', .012, Math.hypot(y1 - y0, 2 * e), .012, X, (y0 + y1) / 2, a, Math.atan2(2 * e, y1 - y0));
    }
  }
  // Südende: weiße Wand, graue Glastür, Fluchtwegschild
  const z = B.z1; s.wand('putz', 'N', z, B.x0 - .2, B.x1 + .2, 0, B.h, [3, 3]).kasten('stahl', 1.96, B.h, .07, xm + .1, B.h / 2, z - .02).dazu('gang', new THREE.PlaneGeometry(1.8, 2.12), xm + .1, 1.12, z - .06, 0, PI).dazu('gang2', new THREE.PlaneGeometry(1.8, .42), xm + .1, 2.48, z - .06, 0, PI);
  s.kasten('anthrazit', .1, 2.2, .05, xm + .1, 1.1, z - .08).kasten('anthrazit', 1.9, .09, .05, xm + .1, 2.22, z - .08).kasten('anthrazit', 1.9, .14, .05, xm + .1, .08, z - .08); for (const v of seiten) s.kasten('anthrazit', .1, 2.2, .05, xm + .1 + v * .9, 1.1, z - .08).zyl('alu', .015, 1.5, xm + .1 + v * .12, 1.15, z - .13, { n: 10 }); s.kasten('notgruen', .32, .16, .04, xm + .1, 2.44, z - .1).kasten('weiss', .09, .09, .002, xm + .17, 2.44, z - .122).kasten('weiss', .08, .03, .002, xm + .02, 2.44, z - .122);
  const glas = (f, o) => new THREE.MeshBasicMaterial({ color: f, transparent: true, opacity: o, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }), gang = gangblick(); s.stelle(ziel, { estrich: matt({ map: wolkig(1024, 1024, '#a3a4a1', 240, .05, 7000) }), platten: matt({ map: wolkig(512, 512, '#d9d6cc', 120, .05, 500) }), putz: matt({ map: wolkig(512, 512, '#e6e8e6', 90, .035, 700) }), milch: glas('#dbe7ea', .7), klar: glas('#d6e4e8', .07), gang: matt({ map: gang }), gang2: matt({ color: '#5b5d55' }) });
}

// ---------------------------------------------------------------- Umgebung im Süden: Hallen und Sheddächer direkt hinter der Schule
function hallen(ziel) {
  const s = new Bau(.35), y0 = -2.7, y1 = -1.05, t = 4.6;
  for (let i = 0; i < 11; i++) { const z = 27.2 + i * t, x0 = -11, x1 = 8.4; s.viereck('blech', [[x0, y0, z], [x0, y1, z + 3.5], [x1, y1, z + 3.5], [x1, y0, z]].reverse(), [[(x1 - x0) / .62, 0], [(x1 - x0) / .62, 1], [0, 1], [0, 0]]).viereck('scheibe', [[x0, y0, z + t], [x1, y0, z + t], [x1, y1, z + 3.5], [x0, y1, z + 3.5]]).kasten('blechkante', x1 - x0, .07, .22, (x0 + x1) / 2, y1 + .02, z + 3.52); }
  s.kasten('putzgrau', 19.4, y0 - GRUND, 51, -1.3, (y0 + GRUND) / 2 - .05, 52.5);
  // weiße Halle östlich der Brücke: Satteldach mit Solarfeldern
  const x = 20.6, b = 13, z0 = 25.4, l = 44, trauf = 3.7, first = 4.6, w = Math.atan2(first, b / 2), d = Math.hypot(first, b / 2); s.wand('putz', 'W', x - b / 2, z0, z0 + l, GRUND, trauf, [4, 4]).wand('putz', 'O', x + b / 2, z0, z0 + l, GRUND, trauf, [4, 4]).wand('putz', 'N', z0, x - b / 2, x + b / 2, GRUND, trauf, [4, 4]).giebel('putzweiss', b, first, .1, x, trauf, z0 + .05);
  for (const v of seiten) { const a = -v * w; s.kasten('blechkante', d + .5, .16, l + .6, x + v * b / 4, trauf + first / 2 + .06, z0 + l / 2, 0, 0, a); for (let i = 0; i < 6; i++) s.kasten('modul', d * .72, .05, 5.4, x + v * (b / 4 + .1), trauf + first / 2 + .22, z0 + 5 + i * 6.4, 0, 0, a); }
  s.stelle(ziel, { blech: matt({ map: blech(), side: THREE.DoubleSide }), putz: matt({ map: wolkig(512, 512, '#e0dfd8', 120, .06, 900) }) });
}

// ---------------------------------------------------------------- Gelände im Norden
function vorplatz(ziel) { // Gelände im Norden, auch durch das Gitter des Lichthofs zu sehen
  const s = new Bau(.35), flach = (m, x0, x1, z0, z1, y) => s.dazu(m, new THREE.PlaneGeometry(x1 - x0, z1 - z0, Math.ceil((x1 - x0) / 20), 1).rotateX(-PI / 2), (x0 + x1) / 2, GRUND + y, (z0 + z1) / 2);
  flach('rasen', -90, 130, WIESE, 1, 0); flach('asphalt', 7, 37, -16.4, 6, .02); flach('weg', -90, 130, -20.4, -16.4, .03); flach('linie', -90, 130, -18.2, -18.08, .04);
  for (let i = 0; i < 17; i++) s.kasten('beton', .3, 2, .52, 6.6 + .1 * sin(i * 2.4), GRUND + 1, -1.2 - i * .86, 0, 0, .05 * sin(i * 1.7)); for (let i = 0; i < 12; i++) if (i < 8 || i > 9) s.kasten('beton', .3, 2, .52, 6.2 - i * .95, GRUND + 1, -15.6 + .1 * sin(i * 3.1), 0, 0, .06 * sin(i * 2.1)); for (let i = 0; i < 7; i++) s.kasten('beton', .3, 2, .52, 51 - i * .95, GRUND + 1, -3.4, 0, 0, .05 * sin(i * 2));
  s.kasten('beton', 6.4, .5, .35, 28, GRUND + .25, -9.4).kasten('erde', 6.2, .3, 4.4, 28, GRUND + .2, -7); for (const [x, z] of [[27.4, -15.2], [2, -21.6], [47, -21.6]]) s.zyl('stahl', .07, 6, x, GRUND + 3, z, { n: 10 }).kasten('alu', .25, .14, .7, x, GRUND + 6, z - .25);
  s.stelle(ziel); baeume(ziel, [[29.4, GRUND, -7.4, 6.6], [26.6, GRUND, -6.2, 6], [40.4, GRUND, -6.8, 10], [45.6, GRUND, -9.6, 11.5], [50.5, GRUND, -5, 12], [1.6, GRUND, -7.6, 9.4], [-4.6, GRUND, -10.8, 10.4], [-11, GRUND, -6, 10], [44, GRUND, -25, 6.4], [38.6, GRUND, -26, 6], [12, GRUND, -40, 8], [70, GRUND, -34, 9], [-24, GRUND, -36, 9]]);
}

// Das Nordbild und die Rundumsicht teilen sich die Farbe. Alle Außenteile
// behalten ihre Texturen und ihre eigene Schattierung.
const aussenfarben = new Map();
export function setzeAussicht(hell) {
  const ton = new THREE.Color(.018,.034,.084).lerp(new THREE.Color(1,1,1),hell);
  for (const [farbe,tag] of aussenfarben) farbe.copy(tag).multiply(ton);
}
export function baueDraussen(welt) {
  for (const n of ['hof', 'nord', 'sued', 'schule']) { const g = teile[n] = new THREE.Group(); g.name = 'draussen-' + n; welt.add(g); }
  aussicht(welt); lichthof(teile.hof); vorplatz(teile.nord); bruecke(teile.sued); hallen(teile.sued);
  for (const g of Object.values(teile)) g.traverse(o => {
    const f = o.material?.color;
    if (f) aussenfarben.set(f, f.clone());
  });
}
// Was draußen ist gerade zu sehen? raum: null = Startbild von außen. Das Gelände im Norden gehört nur zu Fluren und
// Sammlung: Vor den Westfenstern der Physiksäle läge es auch bei offener Tür wie ein grüner Teppich vor der Stadt
const FLURE = new Set(['FLUR', 'GANGS', 'GANGO', 'TREPPE', 'WC']);
// Für eine Rundumaufnahme aus Raum n: was dort vor den Fenstern liegt, egal, wo gerade jemand steht. Rückgabe stellt alles zurück
export function draussenFuer(n) {
  const alt = Object.entries(teile).filter(e => e[1]).map(([k, g]) => [g, g.visible]), innen = FLURE.has(n), an = { pano: true, schule: false, hof: innen || n === 'A313', nord: innen || n === 'A313', sued: innen };
  for (const k in an) if (teile[k]) teile[k].visible = an[k]; return () => { for (const [g, v] of alt) g.visible = v; };
}
export function zeigeDraussen(raum, sicht) { const innen = FLURE.has(raum); const start = raum === null; teile.schule.visible = start; teile.pano.visible = !start; teile.hof.visible = !start && sicht.has('TREPPE'); teile.nord.visible = innen || raum === 'A313'; teile.sued.visible = innen; }
