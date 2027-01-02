// Tafeln: In A314 und A316 hängen je zwei Blätter hintereinander, die sich
// einzeln hoch- und herunterschieben lassen (Fotos 121448, 115959). In der Ablage
// liegen Kreide und Schwamm. Zum Malen tritt man vor die Tafel (Tafelplatz).
// Die kleinen Whiteboards in A313, A314 und A316 funktionieren genauso, mit Stiften statt Kreide.
import * as THREE from 'three';
import { hand } from './lehrmittel.js';
import { MOEBEL, RAEUME } from './plan.js';
import { Sammler, gruppe } from './bau.js';
import { leinwand, texturMat, tafelgrund, neueMaterialien, mat, zufall } from './material.js';
import { rundkasten } from './moebel.js';

const $ = s => document.querySelector(s), klemm = (x, a, b) => Math.min(b, Math.max(a, x)), grob = matchMedia('(pointer: coarse)').matches;
export const KREIDE = { weiss: ['Weiße Kreide', '#ffffff'], gelb: ['Gelbe Kreide', '#ffe964'], rot: ['Rote Kreide', '#ff7d78'], blau: ['Blaue Kreide', '#82c4ff'], gruen: ['Grüne Kreide', '#93f58a'] };
export const STIFTE = { schwarz: ['Schwarzer Stift', '#1d2126'], rot: ['Roter Stift', '#d2312c'], blau: ['Blauer Stift', '#2350b8'] };
const OBEN = 3.0, UNTEN = .3, SCHWAMM = [.155, .072, .055]; // Meter
export const STRICH = .009;
const TINTE = .0042, WISCHER = [.105, .05, .03], STIFTLANG = .124; // Strichbreite, Schwamm und Stifte am Whiteboard
neueMaterialien({ ...Object.fromEntries(Object.entries(KREIDE).map(([k, [, f]]) => ['kreide_' + k, { color: f, roughness: .95 }])), ...Object.fromEntries(Object.entries(STIFTE).map(([k, [, f]]) => ['stift_' + k, { color: f, roughness: .4 }])), stiftweiss: { color: '#f1f2f0', roughness: .35 }, wischfilz: { color: '#5b6066', roughness: 1 }, weisstafel: { map: () => leinwand(512, 704, g => g.drawImage(weissgrund(), 0, 0)), roughness: .28 } });
export const tafeln = [], weisstafeln = [];
let weisserGrund = null; const weissgrund = () => weisserGrund ||= (() => { const c = document.createElement('canvas'), z = zufall(12); c.width = 512; c.height = 704; const g = c.getContext('2d'); g.fillStyle = '#f4f5f4'; g.fillRect(0, 0, 512, 704); for (let i = 0; i < 26; i++) { g.strokeStyle = `rgba(120,130,150,${.012 + z() * .02})`; g.lineWidth = 18 + z() * 40; const x = z() * 512, y = z() * 704; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + z() * 200, y - 60 + z() * 120, x + 120 + z() * 260, y + z() * 60); g.stroke(); } return c; })(); // Schlieren vom letzten Wischen
let app = null;

// ---------------------------------------------------------------- Aufbau
class Blatt {
  constructor(T, { b, h, y, z, vorn, fest }) {
    Object.assign(this, { T, b, h, y, z, vorn, fest, ziel: y, heim: y, flaeche: [b - .05, h - .05], beschrieben: false }); const r = T.raum, s = new Sammler(r), g = this.g = new THREE.Group();
    s.kasten('hellgrau', b - .03, h - .03, .016, 0, h / 2, .008); for (const [B, H, x, Y] of [[b, .03, 0, h - .015], [b, .03, 0, .015], [.03, h, -b / 2 + .015, h / 2], [.03, h, b / 2 - .015, h / 2]]) s.kasten('alu', B, H, .04, x, Y, 0);
    if (vorn) { // Ablagen an beiden Enden der Unterkante
      s.kasten('alu', b, .008, .03, 0, .004, -.03); for (const v of [-1, 1]) { const x = v * (b / 2 - .28); s.kasten('hellgrau', .5, .006, .08, x, -.012, -.06).kasten('hellgrau', .5, .03, .005, x, 0, -.0985).kasten('hellgrau', .5, .024, .005, x, -.002, -.0215); for (const e of [-1, 1]) s.kasten('grau', .006, .034, .084, x + e * .25, 0, -.06); }
    }
    s.fertig(g); this.bild = new THREE.Mesh(new THREE.PlaneGeometry(...this.flaeche).rotateY(Math.PI), texturMat(tafelgrund(fest), r, { roughness: .6 })); this.bild.position.set(0, h / 2, -.016); g.add(this.bild);
    g.position.set(0, y, z); T.g.add(g); T.griff(g, [b, h, .05], [0, h / 2, 0], { text: () => fest || app.vr ? 'an die Tafel schreiben' : (vorn ? 'vordere' : 'hintere') + ' Tafel verschieben', tun: () => fest || app.vr ? tafelplatz.oeffne(T) : greife(this), schieben: fest ? null : () => greife(this), tafel: T });
  }
  // Eigene Leinwand erst, wenn jemand malt: spart Speicher
  get stift() {
    if (this.g2) return this.g2; const [b, h] = this.flaeche, W = grob ? 1536 : 2048; this.k = W / b; this.grund = tafelgrund(this.fest).image;
    const t = leinwand(W, Math.round(h * this.k), (g, B, H) => { g.drawImage(this.grund, 0, 0, B, H); this.g2 = g; }); this.tex = this.bild.material.map = t; return this.g2;
  }
  schiebe(y) { if (!this.fest) this.ziel = klemm(y, UNTEN, OBEN - this.h); }
  wische() { if (!this.g2) return; this.g2.drawImage(this.grund, 0, 0, this.g2.canvas.width, this.g2.canvas.height); this.tex.needsUpdate = true; this.beschrieben = false; }
}
// Was Tafel und Whiteboard gemeinsam haben
class Brett {
  stifte = KREIDE; schwamm = SCHWAMM; strich = STRICH; halb = .04;
  griff(ziel, mass, ort, aktion) { const k = new THREE.Mesh(new THREE.BoxGeometry(...mass)); k.visible = false; k.position.set(...ort); k.userData.aktion = { raeume: [this.raum], reichweite: 3.2, ...aktion }; ziel.add(k); }
  zurueck(name) { const d = this.dinge[name]; if (!d) return; this.blaetter[0].g.add(d.netz); d.netz.position.copy(d.p); d.netz.quaternion.copy(d.q); d.netz.visible = true; }
  // Wo trifft der Strahl die Tafel? In Metern der Tafelgruppe, dazu das Blatt und die Stelle auf seiner Leinwand
  treffer(strahl, nur) {
    const o = this.g.worldToLocal(O.copy(strahl.origin)), d = D.copy(strahl.direction).applyQuaternion(Q.copy(this.g.quaternion).invert()); if (d.z < .05) return null; let ort = null;
    for (const B of nur ? [nur] : this.blaetter) { const t = (B.z - .016 - o.z) / d.z, x = o.x + d.x * t, y = o.y + d.y * t; ort ||= { x, y, z: B.z - .016 }; if (nur || Math.abs(x) < B.b / 2 && y > B.y && y < B.y + B.h) return { blatt: B, x, y, z: B.z - .016 }; } return ort;
  }
}
// Whiteboard an der Wand: Alurahmen, weiße Fläche, unten eine Ablage mit drei Stiften und einem Schwamm. x, y: Mitte; w: Drehung um die Hochachse
class Weisstafel extends Brett {
  weiss = true; stifte = STIFTE; schwamm = WISCHER; strich = TINTE; halb = STIFTLANG / 2;
  constructor(welt, { raum, x, y, z, w, b, h }) {
    super(); this.raum = raum; this.b = b; const g = this.g = new THREE.Group(), s = new Sammler(raum), aktion = { text: () => 'ans Whiteboard schreiben', tun: () => tafelplatz.oeffne(this), tafel: this }; g.position.set(x, 0, z); g.rotation.y = w; gruppe(welt, raum).add(g);
    const B = { T: this, b, h, y: y - h / 2, z: 0, vorn: true, fest: true, beschrieben: false, flaeche: [b - .04, h - .04], g: new THREE.Group() }; B.ziel = B.heim = B.y; B.g.position.y = B.y; g.add(B.g); this.blaetter = [B];
    s.kasten('hellgrau', b - .02, h - .02, .01, 0, h / 2, -.006); for (const v of [-1, 1]) s.kasten('alu', b, .02, .018, 0, h / 2 + v * (h / 2 - .01), -.0095).kasten('alu', .02, h - .04, .018, v * (b / 2 - .01), h / 2, -.0095); for (const u of [-1, 1]) for (const v of [-1, 1]) s.kasten('grau', .032, .032, .0195, u * (b / 2 - .013), h / 2 + v * (h / 2 - .013), -.0098);
    s.kasten('alu', b - .05, .003, .05, 0, -.0225, -.027).kasten('alu', b - .05, .014, .002, 0, -.017, -.052).kasten('alu', b - .05, .024, .002, 0, -.012, -.003).fertig(B.g);
    B.bild = new THREE.Mesh(new THREE.PlaneGeometry(...B.flaeche).rotateY(Math.PI), mat('weisstafel', raum)); B.bild.position.set(0, h / 2, -.0125); B.g.add(B.bild);
    Object.defineProperty(B, 'stift', { get() { if (B.g2) return B.g2; B.k = 1100 / B.flaeche[0]; B.grund = weissgrund(); B.tex = leinwand(1100, Math.round(B.flaeche[1] * B.k), (q, W, H) => { q.drawImage(B.grund, 0, 0, W, H); B.g2 = q; }); B.bild.material = texturMat(B.tex, raum, { roughness: .28 }); return B.g2; } }); B.wische = () => { if (!B.g2) return; B.g2.drawImage(B.grund, 0, 0, B.g2.canvas.width, B.g2.canvas.height); B.tex.needsUpdate = true; B.beschrieben = false; }; B.schiebe = () => {};
    this.griff(B.g, [b, h, .03], [0, h / 2, -.005], aktion); this.dinge = {}; const L = STIFTLANG, lege = (name, netz, x, quer, text) => { netz.position.set(x, -.0125, -.029); netz.rotation.set(...quer); B.g.add(netz); this.dinge[name] = { netz, p: netz.position.clone(), q: netz.quaternion.clone() }; this.griff(B.g, [name === 'schwamm' ? .12 : L + .008, .05, .06], [x, -.006, -.032], { ...aktion, text: () => text, tun: () => tafelplatz.oeffne(this, name) }); };
    Object.entries(STIFTE).forEach(([k, [text]], i) => { const n = new THREE.Group(), q = new Sammler(raum), f = 'stift_' + k; q.zyl('stiftweiss', .0076, .068, 0, -.004, 0, { n: 24 }).zyl(f, .0082, .043, 0, .0405, 0, { n: 24 }).zyl(f, .0077, .006, 0, -.032, 0, { n: 24 }).zyl(f, .0076, .012, 0, -.044, 0, { r2: .0076, n: 24 }).zyl('stiftweiss', .0036, .008, 0, -.053, 0, { r2: .005, n: 16 }).zyl(f, .0018, .0065, 0, -.0587, 0, { r2: .0026, n: 12 }).fertig(n); lege(k, n, -b / 2 + .09 + i * (L + .008), [.4 * i, 0, Math.PI / 2], text + ' nehmen'); });
    { const n = new THREE.Group(), q = new Sammler(raum), [B1, H1, T1] = WISCHER; q.kasten('stift_blau', B1, H1, T1 * .6, 0, 0, -T1 * .2).kasten('wischfilz', B1 - .002, H1 - .002, T1 * .4, 0, 0, T1 * .3).fertig(n); lege('schwamm', n, b / 2 - .085, [Math.PI / 2, 0, 0], 'Schwamm nehmen'); this.dinge.schwamm.p.y = n.position.y = -.0062; } weisstafeln.push(this);
  }
}
class Tafel extends Brett {
  constructor(m, welt) {
    super(); const r = this.raum = m.raum, g = this.g = new THREE.Group(), b = this.b = m.b, fest = !!m.hoch, h = m.h; g.position.set(m.x, 0, m.z); g.rotation.y = m.dreh * Math.PI / 180; gruppe(welt, r).add(g);
    const s = new Sammler(r); if (!fest) for (const v of [-1, 1]) s.kasten('alu', .11, OBEN + .02, .1, v * (b / 2 + .06), OBEN / 2 + .01, -.05).kasten('hellgrau', .02, OBEN - .02, .012, v * (b / 2 + .06), OBEN / 2, -.105); s.fertig(g);
    this.blaetter = fest ? [new Blatt(this, { b, h, y: m.hoch, z: -.05, vorn: true, fest })] : [new Blatt(this, { b, h, y: m.vorn, z: -.135, vorn: true }), new Blatt(this, { b, h, y: m.hinten, z: -.085 })]; // vorderes zuerst
    // Kreide und Schwamm liegen am vorderen Blatt: Kreide vom Betrachter aus rechts, Schwamm links
    const V = this.blaetter[0]; this.dinge = {}; let i = 0; const stab = new THREE.CylinderGeometry(.0055, .005, .08, 12);
    const lege = (name, netz, x, y, quer, text) => { netz.position.set(x, y, -.06); netz.rotation.set(...quer); V.g.add(netz); this.dinge[name] = { netz, p: netz.position.clone(), q: netz.quaternion.clone() }; T1.griff(V.g, name === 'schwamm' ? [.2, .1, .1] : [.088, .06, .09], [x, .012, -.06], { text: () => text, tun: () => tafelplatz.oeffne(this, name), tafel: this }); }, T1 = this;
    for (const [k, [text]] of Object.entries(KREIDE)) lege(k, new THREE.Mesh(stab, mat('kreide_' + k, r)), -b / 2 + .47 - i * .093, -.0035, [.3 * i, 0, Math.PI / 2 + (i++ % 2 ? .05 : -.03)], text + ' nehmen');
    lege('schwamm', new THREE.Mesh(rundkasten(...SCHWAMM, .012), mat(r === 'A314' ? 'schwammbraun' : 'schwammorange', r)), b / 2 - .3, .019, /* derselbe Schwamm wie am Waschbecken (moebel.js) */ [Math.PI / 2, 0, .015], 'Schwamm nehmen'); tafeln.push(this);
  }
}
const O = new THREE.Vector3(), D = new THREE.Vector3(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), M = new THREE.Matrix4(), HOCH = new THREE.Vector3(0, 1, 0), strahl = new THREE.Raycaster();
const richte = (x, y) => { strahl.setFromCamera(new THREE.Vector2(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), app.kamera); return strahl.ray; };

// ---------------------------------------------------------------- Schieben im Rundgang: das Blatt folgt dem Fadenkreuz
let griff = null;
function greife(B) { const t = B.T.treffer(richte(innerWidth / 2, innerHeight / 2), B); if (t) griff = { B, versatz: t.y - B.y }; }
export const tafelLos = { text: () => 'Tafel loslassen', tun: () => { griff = null; } };
export const tafelGriff = () => griff;
export function tafelSchritt(dt) {
  if (griff) { const { B, versatz } = griff, s = app.steuerung, t = B.T.treffer(richte(innerWidth / 2, innerHeight / 2), B); if (!t || Math.hypot(B.T.g.position.x - s.x, B.T.g.position.z - s.z) > 4 || Math.abs(t.x) > B.b / 2 + .6) griff = null; else B.schiebe(t.y - versatz); }
  let bewegt = false; for (const T of tafeln) for (const B of T.blaetter) if (B.y !== B.ziel) { const d = B.ziel - B.y; B.y = Math.abs(d) < .0006 ? B.ziel : B.y + klemm(d * (1 - Math.exp(-dt * 13)), -dt * 2.2, dt * 2.2); B.g.position.y = B.y; bewegt = true; } return bewegt;
}

// ---------------------------------------------------------------- Kreide und Schwamm
const muster = {};
export function kreide(name, g) { // Körnung: Kreide bleibt nur auf den Spitzen der rauen Tafel hängen
  if (!muster[name]) { const c = document.createElement('canvas'), n = c.width = c.height = 256, k = c.getContext('2d'), d = k.createImageData(n, n), z = zufall(23), f = new THREE.Color(KREIDE[name][1]).getRGB({}, THREE.SRGBColorSpace); for (let i = 0; i < n * n; i++) { const a = z(); d.data.set([f.r * 255, f.g * 255, f.b * 255, a < .14 ? 60 : a < .34 ? 160 + z() * 60 : 225 + z() * 30], i * 4); } k.putImageData(d, 0, 0); muster[name] = c; }
  return g.createPattern(muster[name], 'repeat');
}
const tinte = (B, name, g) => B.T.weiss ? B.T.stifte[name][1] : kreide(name, g);
const punkt = t => { const B = t.blatt, [b, h] = B.flaeche; B.stift; return [(b / 2 - t.x) * B.k, (h / 2 + B.h / 2 - (t.y - B.y)) * B.k]; }; // Pixel auf der Leinwand
let zug = null; // laufender Strich: { B, name, p: letzter Punkt, m: letzte Mitte }
function setzeAn(t, name) { const B = t.blatt; if (!B) { zug = null; return; } const p = punkt(t); zug = { B, name, p, m: p }; if (name === 'schwamm') wischeHier(B, p, p); else male(B, name, [p, p, p], 1); }
function ziehe(t, druck = 1) {
  if (!t.blatt) { zug = null; return; } if (!zug || zug.B !== t.blatt) { setzeAn(t, wahl); return; } const p = punkt(t), a = zug.p, m = [(a[0] + p[0]) / 2, (a[1] + p[1]) / 2]; if (Math.hypot(p[0] - a[0], p[1] - a[1]) < .8) return;
  if (zug.name === 'schwamm') wischeHier(zug.B, a, p); else male(zug.B, zug.name, [zug.m, a, m], druck); zug.p = p; zug.m = m;
}
function setzeAb() { if (zug && zug.name !== 'schwamm') male(zug.B, zug.name, [zug.m, zug.m, zug.p], 1); zug = null; }
function male(B, name, [a, b, c], druck) { const g = B.stift; g.globalAlpha = 1; g.lineCap = g.lineJoin = 'round'; g.lineWidth = B.T.strich * B.k * druck; g.strokeStyle = tinte(B, name, g); g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(...b, c[0] + .01, c[1]); g.stroke(); B.beschrieben = B.hand = B.tex.needsUpdate = true; }
function wischeHier(B, a, b) { // nasser Schwamm: ein Hauch bleibt beim ersten Mal stehen
  const g = B.stift, { width: W, height: H } = g.canvas, bild = B.grund, w = B.T.schwamm[0] * B.k, h = B.T.schwamm[1] * B.k, n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (h * .2))); g.globalAlpha = .5;
  for (let i = 1; i <= n; i++) { const x = Math.max(0, a[0] + (b[0] - a[0]) * i / n - w / 2), y = Math.max(0, a[1] + (b[1] - a[1]) * i / n - h / 2), X = Math.min(W, x + w), Y = Math.min(H, y + h); if (X > x && Y > y) g.drawImage(bild, x / W * bild.width, y / H * bild.height, (X - x) / W * bild.width, (Y - y) / H * bild.height, x, y, X - x, Y - y); } g.globalAlpha = 1; B.tex.needsUpdate = true;
}

// ---------------------------------------------------------------- Tafelplatz: frontal davor, freier Zeiger
let T = null, wahl = 'weiss', k = 0, zieht = null, mitStift = false, sicher = 0; const finger = new Map(), sicht = { x: 0, y: 1.5, d: 2, weit: 2 }; let gleite = null; const letzt = { p: new THREE.Vector3(), q: new THREE.Quaternion(), u: 0, o: 0 };
export const tafelplatz = { get offen() { return !!T; }, get tafel() { return T; }, oeffne, schliesse, kamera };
const leiste = () => $('#tafelleiste').offsetHeight + 12;
function passe() { // beide Blätter ganz im Bild
  const h = Math.tan(app.kamera.fov * Math.PI / 360), u = letzt.u = leiste(), unten = Math.min(...T.blaetter.map(B => B.ziel)) - .1 * (T.weiss ? .8 : 1), oben = Math.max(...T.blaetter.map(B => B.ziel + B.h)) + .06; sicht.weit = Math.max((T.b / 2 + .16) / (h * app.kamera.aspect), (oben - unten) / 2 / (h * (innerHeight - u) / innerHeight)); Object.assign(sicht, { x: 0, y: (oben + unten) / 2, d: sicht.weit });
}
// Lineal, Geodreieck und Zirkel aus dem Raum. Vorschau ohne Kreidespur,
// beim Loslassen in den Koordinaten des gewählten Tafelblatts zeichnen.
let form = null;
const leereVorschau = () => { $('#vorschau').hidden=true; app.vr?.vorschau(null); };
const hilfe = { Lineal:'Strecke ziehen', Geodreieck:'Vom Scheitel ziehen · Umschalt für 15°', Zirkel:'Vom Mittelpunkt ziehen' };
function benutze(an) {
  const b = $('#geometrie');
  form = an && hand?.extra?.werkzeug || null;
  b.hidden = !hand?.extra?.werkzeug;
  if (!b.hidden) {
    b.textContent = hand.n; b.title = hilfe[hand.n]; b.setAttribute('aria-pressed', !!form);
    if (form && !T.stifte[wahl]) waehle(Object.keys(T.stifte)[0]);
  }
}
function konstruktion(e, fertig = false) {
  const {B, x, y, start, art, farbe} = zieht, t = T.treffer(richte(e.clientX,e.clientY), B);
  if (!t) return;
  const [u,v] = punkt(start), [U,V] = punkt(t), r = Math.hypot(U-u,V-v);
  const a = Math.atan2(V-v,U-u), stufe = e.shiftKey ? 15 : 1;
  const winkel = Math.round(a*180/Math.PI/stufe)*stufe, w = winkel*Math.PI/180;
  const text = art==='Geodreieck' ? Math.abs(winkel)+'°' : (art==='Zirkel'?'r = ':'')+(100*r/B.k).toFixed(1).replace('.',',')+' cm';
  const pfad = (g,x,y,r) => {
    g.beginPath();
    if (art==='Zirkel') g.arc(x,y,r,0,Math.PI*2);
    else if (art==='Lineal') {g.moveTo(x,y);g.lineTo(x+r*Math.cos(a),y+r*Math.sin(a));}
    else {g.moveTo(x+r,y);g.lineTo(x,y);g.lineTo(x+r*Math.cos(w),y+r*Math.sin(w));}
    g.stroke();
  };
  if (fertig) {
    if (r<1) return;
    const g=B.stift; g.save(); g.globalAlpha=1; g.lineCap=g.lineJoin='round';
    g.lineWidth=B.k*B.T.strich; g.strokeStyle=tinte(B,farbe,g);
    pfad(g,u,v,r);g.restore();B.beschrieben=B.tex.needsUpdate=true;
    return;
  }
  if (app.vr) { const d=[t.x-start.x,t.y-start.y], R=Math.hypot(...d)||1e-6, kreis=(von,bis)=>Array.from({length:49},(_,i)=>{const q=von+(bis-von)*i/48;return [start.x-R*Math.cos(q),start.y-R*Math.sin(q)];}); app.vr.vorschau(T, (art==='Zirkel'?kreis(0,2*Math.PI):art==='Lineal'?[[start.x,start.y],[t.x,t.y]]:[[start.x-R,start.y],[start.x,start.y],kreis(w,w)[0]]).map(([x,y])=>[x,y,start.z-.004]), B.T.stifte[farbe][1], text); return; }
  const c=$('#vorschau'), g=c.getContext('2d');
  if (c.width!==innerWidth || c.height!==innerHeight) {c.width=innerWidth;c.height=innerHeight;}
  g.clearRect(0,0,c.width,c.height);c.hidden=false;
  const R=Math.hypot(e.clientX-x,e.clientY-y);
  g.lineWidth=2;g.strokeStyle=B.T.stifte[farbe][1];pfad(g,x,y,R);
  g.strokeStyle='#fdc300';g.lineWidth=1.5;
  if (art==='Zirkel') {
    g.beginPath(); g.moveTo(x,y);g.lineTo(e.clientX,e.clientY);g.stroke();
    g.beginPath();g.arc(x,y,4,0,Math.PI*2);g.stroke();
  } else if (art==='Geodreieck') {
    g.beginPath();g.arc(x,y,Math.min(R,62),0,w,w<0);g.stroke();
  } else {
    g.save();g.translate(x,y);g.rotate(a);
    const cm=R*B.k/(100*r);
    for(let i=0;i<r*100/B.k;i++){g.beginPath();g.moveTo(i*cm,0);g.lineTo(i*cm,i%10?6:14);g.stroke();}
    g.restore();
  }
  g.font='600 16px Arial, Helvetica, sans-serif';const b=g.measureText(text).width+24;
  const links=klemm(e.clientX+16,4,c.width-b-4), oben=klemm(e.clientY-45,4,c.height-40);
  g.fillStyle='#17203af2';g.fillRect(links,oben,b,34);g.fillStyle='#fdc300';g.fillText(text,links+12,oben+23);
}
function waehle(name) { if (!T.stifte[name] && form) benutze(false); T.zurueck(wahl); wahl = name; for (const b of document.querySelectorAll('#tafelleiste [data-w]')) b.setAttribute('aria-pressed', b.dataset.w === name); app.flaeche.style.cursor = name === 'hand' ? 'grab' : ''; app.unruhe(); }
function oeffne(t, name) {
  if (T) return; griff = null; T = t; const s = app.steuerung; s.aktiv = false; s.taste = {}; s.knueppel = null; document.exitPointerLock?.(); $('#tafelleiste').hidden = false; document.body.classList.add('malt'); $('#tafelleiste [data-w=hand]').hidden = t.blaetter[0].fest; if (!t.stifte[wahl] && (wahl !== 'schwamm' && (wahl !== 'hand' || t.blaetter[0].fest))) wahl = Object.keys(t.stifte)[0];
  $('#tafelleiste').setAttribute('aria-label', t.weiss ? 'Whiteboard' : 'Tafel'); Object.entries({ ...KREIDE, ...STIFTE }).forEach(([k]) => { const b = $(`#tafelleiste [data-w=${k}]`), f = t.stifte[k]; b.hidden = !f; if (f) { b.style.setProperty('--farbe', f[1]); b.ariaLabel = f[0]; b.title = `${f[0]} (${Object.keys(t.stifte).indexOf(k) + 1})`; } }); $('#tafelleiste [data-w=schwamm]').title = `Schwamm (${Object.keys(t.stifte).length + 1})`; waehle(name || wahl); benutze(true);
  if (form) { hand.koerper.visible=false; app.melde(hilfe[form]); }
  passe(); app.unruhe(1200);
}
function schliesse() { if (!T) return; leereVorschau(); benutze(false); if (hand) hand.koerper.visible=true; setzeAb(); T.zurueck(wahl); T = null; zieht = null; finger.clear(); $('#tafelleiste').hidden = true; document.body.classList.remove('malt'); app.flaeche.style.cursor = ''; app.unruhe(1200); app.weiter(); }
function kamera(dt) {
  if (!T && k <= 0) return; const K = app.kamera; k = klemm(k + (T ? dt : -dt) / .55, 0, 1); const e = k * k * (3 - 2 * k);
  if (gleite) { gleite.t = Math.min(1, gleite.t + dt / .4); const w = gleite.t * gleite.t * (3 - 2 * gleite.t); for (const n of ['x', 'y', 'd']) sicht[n] = gleite.von[n] + (gleite.nach[n] - gleite.von[n]) * w; if (gleite.t === 1) gleite = null; app.unruhe(); }
  if (T) { const R = RAEUME[T.raum], z = T.blaetter[0].z - .016; let d = sicht.d; for (let i = 0; i < 20; i++, d *= .95) { T.g.localToWorld(letzt.p.set(sicht.x, sicht.y, z - d)); if (letzt.p.x > R.x0 + .1 && letzt.p.x < R.x1 - .1 && letzt.p.z > R.z0 + .1 && letzt.p.z < R.z1 - .1) break; } T.g.localToWorld(P.set(sicht.x, sicht.y, z));
    // Aus der Ferne (schmales Handy) hinge der Beamer vor der oberen Zeile: Er hängt 2 m vor der Doppeltafel, 2,2 m hoch. Also tiefer stehen und das Bild wieder zurechtrücken
    const hoch = T.blaetter.length > 1 && d > 2 ? 1.1 * d - Math.max(...T.blaetter.map(B => B.y + B.h)) * (d - 2) / 2 - .06 : 9, tief = Math.max(0, sicht.y - Math.max(.7, hoch)); letzt.p.y -= tief; P.y -= tief; letzt.o = tief * innerHeight / (2 * d * Math.tan(K.fov * Math.PI / 360)); letzt.q.setFromRotationMatrix(M.lookAt(letzt.p, P, HOCH)); }
  K.position.lerp(letzt.p, e); K.quaternion.slerp(letzt.q, e); if (k > 0) K.setViewOffset(innerWidth, innerHeight, 0, (letzt.u / 2 - letzt.o) * e, innerWidth, innerHeight); else K.clearViewOffset(); K.updateMatrixWorld(); if (k < 1) app.unruhe(200);
}
function begrenze() { sicht.d = klemm(sicht.d, .45, sicht.weit * 1.15); const l = 1 - sicht.d / (sicht.weit * 1.15); sicht.x = klemm(sicht.x, -T.b / 2 * l - .02, T.b / 2 * l + .02); sicht.y = klemm(sicht.y, .5, 2.8); app.unruhe(); }
const meter = () => 2 * sicht.d * Math.tan(app.kamera.fov * Math.PI / 360) / innerHeight; // je Bildpunkt
function zoome(f, x, y) { gleite = null; const a = T.treffer(richte(x, y)), alt = sicht.d; sicht.d = klemm(alt * f, .45, sicht.weit * 1.15); const l = 1 - sicht.d / alt; if (a) { sicht.x += (a.x - sicht.x) * l; sicht.y += (a.y - sicht.y) * l; } begrenze(); }
function zeige(t, an) { // Kreide oder Schwamm am Zeiger
  const d = T.dinge[wahl]; if (!d) return; if (!t) { T.zurueck(wahl); if (!an) d.netz.visible = false; return; } const n = d.netz; T.g.add(n); n.visible = true; if (wahl === 'schwamm') { n.position.set(t.x, t.y, t.z - T.schwamm[2] / 2 - (an ? .001 : .02)); n.rotation.set(0, 0, 0); return; }
  P.set(-.5, -.55, -1).normalize(); n.quaternion.setFromUnitVectors(HOCH, P); n.position.set(t.x, t.y, t.z - (an ? .001 : .012)).addScaledVector(P, T.halb + .002);
}
export function richteTafelEin(a) {
  app = a; app.tafelplatz = tafelplatz; app.tafeln = tafeln; const F = app.flaeche;
  for (const b of document.querySelectorAll('#tafelleiste [data-w]')) b.onclick = () => waehle(b.dataset.w);
  $('#geometrie').onclick=()=>{benutze(!form);if (form) app.melde(hilfe[form]);};
  const wisch = $('#wischen'), ruhig = () => { sicher = 0; wisch.textContent = 'Alles wischen'; }; wisch.onclick = () => { if (!T.blaetter.some(B => B.beschrieben)) return; if (!sicher) { wisch.textContent = 'Wirklich?'; sicher = setTimeout(ruhig, 2500); return; } clearTimeout(sicher); ruhig(); for (const B of T.blaetter) B.wische(); app.unruhe(); }; $('#tafelfertig').onclick = schliesse;
  const malt = () => wahl !== 'hand', schieben = e => e.button === 1 || e.button === 2 || (e.pointerType === 'touch' && mitStift);
  F.addEventListener('contextmenu', e => { if (T) e.preventDefault(); });
  F.addEventListener('pointerdown', e => {
    if (!T) return; try { F.setPointerCapture(e.pointerId); } catch { /* Zeiger schon wieder weg */ } if (e.pointerType === 'pen') mitStift = true; finger.set(e.pointerId, [e.clientX, e.clientY]); if (finger.size > 1 && e.pointerType === 'touch') { setzeAb(); leereVorschau(); zieht = null; return; }
    const t = T.treffer(richte(e.clientX, e.clientY)); gleite = null; zieht = { id: e.pointerId, x: e.clientX, y: e.clientY, art: 'bild' }; if (schieben(e)) return; if (!malt()) { if (t?.blatt && !t.blatt.fest) { Object.assign(zieht, { art: 'blatt', B: t.blatt, versatz: t.y - t.blatt.ziel }); F.style.cursor = 'grabbing'; } return; }
    if (form && t?.blatt) {
      Object.assign(zieht,{art:form,B:t.blatt,start:t,farbe:wahl}); T.zurueck(wahl);
      F.style.cursor='crosshair'; return;
    }
    if (!t) return; zieht.art = 'malen'; if (e.pointerType === 'touch') zieht.wartet = t; else { setzeAn(t, wahl); zeige(t, true); } app.unruhe(); // Finger: erst abwarten, ob ein zweiter zum Zoomen kommt
  });
  F.addEventListener('pointermove', e => {
    if (!T) return; const alt = finger.get(e.pointerId); if (!alt) { if (form) { F.style.cursor='crosshair'; return; } if (e.pointerType !== 'touch' && malt()) { const t = T.treffer(richte(e.clientX, e.clientY)); zeige(t?.blatt ? t : null, false); F.style.cursor = t?.blatt ? 'none' : ''; app.unruhe(); } return; }
    if (finger.size > 1 && !zieht) { const mitte = () => { const [p, q] = [...finger.values()]; return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, Math.hypot(p[0] - q[0], p[1] - q[1])]; }, a = mitte(); finger.set(e.pointerId, [e.clientX, e.clientY]); const b = mitte(); sicht.x += (b[0] - a[0]) * meter(); sicht.y += (b[1] - a[1]) * meter(); if (a[2] > 5 && b[2] > 5) zoome(a[2] / b[2], b[0], b[1]); else begrenze(); return; }
    finger.set(e.pointerId, [e.clientX, e.clientY]); if (zieht?.id !== e.pointerId) return; const dx = e.clientX - zieht.x, dy = e.clientY - zieht.y;
    if (zieht.start) { konstruktion(e); return; }
    if (zieht.art === 'malen') { if (zieht.wartet) { if (Math.hypot(dx, dy) < 5) return; setzeAn(zieht.wartet, wahl); zieht.wartet = null; } let t = null; for (const q of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) { t = T.treffer(richte(q.clientX, q.clientY)); if (t) ziehe(t, q.pointerType === 'pen' && q.pressure ? .6 + .8 * q.pressure : 1); } zeige(t?.blatt ? t : null, true); app.unruhe(); return; }
    zieht.x = e.clientX; zieht.y = e.clientY; if (zieht.art === 'bild') { sicht.x += dx * meter(); sicht.y += dy * meter(); begrenze(); } else { const t = T.treffer(richte(e.clientX, e.clientY), zieht.B); if (t) zieht.B.schiebe(t.y - zieht.versatz); app.unruhe(); }
  });
  const ende = e => { finger.delete(e.pointerId); if (!T || zieht?.id !== e.pointerId) return; if (zieht.start) { if(e.type==='pointerup') konstruktion(e,true); leereVorschau(); zieht=null;app.unruhe();return; } if (zieht.wartet && e.type === 'pointerup') setzeAn(zieht.wartet, wahl); if (zieht.art === 'malen') { setzeAb(); if (e.pointerType === 'touch') T.zurueck(wahl); } else if (!malt()) { F.style.cursor = 'grab'; if (zieht.art === 'blatt' && sicht.d > sicht.weit * .85) { const { x, y, d } = sicht; passe(); gleite = { t: 0, von: { x, y, d }, nach: { x: sicht.x, y: sicht.y, d: sicht.d } }; Object.assign(sicht, { x, y, d }); } } zieht = null; app.unruhe(); }; F.addEventListener('pointerup', ende); F.addEventListener('pointercancel', ende);
  F.addEventListener('wheel', e => { if (T && !zieht?.start) zoome(Math.exp(klemm(e.deltaY, -120, 120) * .0014), e.clientX, e.clientY); }, { passive: true }); addEventListener('resize', () => { if (T) setTimeout(() => T && passe()); });
  addEventListener('keydown', e => { if (!T || e.ctrlKey || e.metaKey || e.altKey || e.repeat || document.querySelector('dialog[open]')) return; const n = [...Object.keys(T.stifte), 'schwamm'][+e.key - 1]; if (e.key === 'Escape' || e.code === 'KeyV') { e.preventDefault(); e.stopImmediatePropagation(); schliesse(); } else if (n) waehle(n); else if (e.key === '0' && !T.blaetter[0].fest) waehle('hand'); });
}
export function baueTafeln(welt) {
  for (const m of MOEBEL) if (m.art === 'tafel') new Tafel(m, welt);
  // kleine Whiteboards: neben der Tür in A313, neben der Tafel in A314 und an der Türwand in A316. Die Schreibfläche zeigt in den Raum
  for (const [raum, x, y, z, w, b, h] of [['A314', 6.75, 1.65, 9.7, 0, .6, .8], ['A316', 8.5, 1.65, 20.8, Math.PI / 2, .6, .8], ['A313', 15.65, 1.6, 6.75, Math.PI / 2, .55, .7]]) new Weisstafel(welt, { raum, x, y, z, w, b, h });
}
