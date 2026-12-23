// Beamer in A314 und A316 (Fotos 121426, 121530): Er wirft sein Bild über die
// Tafeln an die Wand. Stehen sie nicht ganz unten, liegt ein Teil des Bilds auf
// der Tafel. Eingeschaltet wird mit der Fernbedienung auf dem Pult; anfangs ist
// er aus. Das Licht selbst rechnet strahler.js.
import * as THREE from 'three';
import { Sammler, gruppe } from './bau.js';
import { leinwand, texturMat, auge, bild } from './material.js';
import { strahler } from './strahler.js';
import { pulte } from './pult.js';
import { tafeln } from './tafel.js';
import { saele } from './terminals.js';
import { raeume as licht } from './licht.js';

const HELL = 2.1, AN = 1.7, AUS = .5;             // Helligkeit gegenüber voller Raumbeleuchtung; Sekunden bis das Bild steht
export const beamer = {};
const farbtafel = (r, g, b) => { const t = new THREE.DataTexture(new Uint8Array([r, g, b, 255]), 1, 1); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; };
let logo = null, start = null; const ladeLogo = () => logo ||= bild('assets/bilder/heidtech.webp');
function willkommen() {
  return leinwand(1600, 1000, (g, b, h) => {
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, b, h); g.fillStyle = '#5bb7e0'; g.fillRect(0, 0, b, 26); g.fillRect(0, h - 26, b, 26);
    g.fillStyle = '#2b2b2b'; g.textBaseline = 'alphabetic'; g.font = '600 142px "DIN Alternate", Bahnschrift, "Segoe UI", system-ui, sans-serif'; g.textAlign = 'left'; g.fillText('Willkommen an der', 203, 352);
    const l = logo.image, B = 1190; g.drawImage(l, 205, 440, B, B * l.height / l.width);
  });
}
// mittlere Farbe des Bilds: So färbt es das Licht, das von der Wand in den Raum zurückkommt
function mittel(c) { const k = document.createElement('canvas'); k.width = k.height = 1; const g = k.getContext('2d'); g.drawImage(c, 0, 0, 1, 1); const [r, G, b] = g.getImageData(0, 0, 1, 1).data; return new THREE.Color().setRGB(r / 255, G / 255, b / 255, THREE.SRGBColorSpace); }

class Beamer {
  constructor(raum, welt) {
    const U = this.U = strahler[raum], o = U.bmOrt.value, s = this.s = Math.sign(U.bmWand.value - o.z), ziel = gruppe(welt, raum); Object.assign(this, { raum, an: false, ist: 0, w: -1, farbe: new THREE.Color(1, 1, 1), T: tafeln.find(t => t.raum === raum) });
    // leuchtendes Objektiv
    const schein = leinwand(128, 128, g => { const k = g.createRadialGradient(64, 64, 2, 64, 64, 64); k.addColorStop(0, 'rgba(255,255,255,1)'); k.addColorStop(.12, 'rgba(225,238,255,.7)'); k.addColorStop(.4, 'rgba(170,205,255,.12)'); k.addColorStop(1, 'rgba(150,190,255,0)'); g.fillStyle = k; g.fillRect(0, 0, 128, 128); });
    this.linse = new THREE.Mesh(new THREE.CircleGeometry(.021, 24), new THREE.MeshBasicMaterial({ toneMapped: false })); this.linse.position.set(o.x, o.y, o.z + .012 * s); this.linse.rotation.y = s > 0 ? 0 : Math.PI;
    this.schein = new THREE.Sprite(new THREE.SpriteMaterial({ map: schein, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false })); this.schein.position.copy(this.linse.position); this.schein.position.z += .03 * s; ziel.add(this.linse, this.schein);
    // Fernbedienung auf dem Pult
    const fern = new THREE.Group(), q = new Sammler(raum); q.kasten('weiss', .052, .02, .17, 0, .01, 0).fertig(fern); this.led = new THREE.Mesh(new THREE.CircleGeometry(.003, 12).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#5a2018', toneMapped: false })); this.led.position.set(.017, .0209, .076);
    const tasten = new THREE.Mesh(new THREE.PlaneGeometry(.05, .168).rotateX(-Math.PI / 2), texturMat(leinwand(150, 504, (g, b, h) => { g.fillStyle = '#eceae6'; g.fillRect(0, 0, b, h); const t = (x, y, r, f) => { g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }; t(40, 42, 20, '#c8402c'); g.fillStyle = '#50555b'; for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { g.beginPath(); g.roundRect(20 + j * 40, 90 + i * 32, 30, 20, 6); g.fill(); } t(75, 290, 46, '#50555b'); t(75, 290, 17, '#eceae6'); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) t(35 + j * 40, 368 + i * 34, 11, '#8d9298'); g.fillStyle = '#50555b'; g.font = '700 20px system-ui, Arial, sans-serif'; g.textAlign = 'center'; g.fillText('Beamer', 75, 484); }), raum, { roughness: .5 }));
    tasten.position.y = .0205; fern.add(tasten, this.led); { const S = raum === 'A316' ? -1 : 1; fern.position.set(S * .12, .77, .2); fern.rotation.y = S * -.25; } // in A316 liegt auf dem Pult alles seitenverkehrt
    pulte[raum].oben.add(fern);
    const griff = new THREE.Mesh(new THREE.BoxGeometry(.11, .06, .22)); griff.visible = false; griff.position.y = .02; griff.userData.aktion = { raeume: [raum], reichweite: 2.4, text: () => !this.an ? 'Beamer einschalten' + (saele[raum].ein ? '' : ' · ohne Strom') : 'Beamer ausschalten' + (this.frei ? '' : ' · die Tafel steht im Bild, ganz herunterschieben'), tun: () => this.schalte(!this.an) }; fern.add(griff);
  }
  get frei() { return this.T.blaetter.every(B => B.ziel + B.h <= this.U.bmFeld.value.y); }
  schalte(an) { if (an && !saele[this.raum].ein) return; this.an = an; }
  schritt(dt) {
    if (this.an && !saele[this.raum].ein) this.an = false; const soll = this.an ? 1 : 0, U = this.U; let bewegt = false;
    if (this.ist !== soll) { const d = soll - this.ist; this.ist = Math.abs(d) <= dt / (this.an ? AN : AUS) ? soll : this.ist + Math.sign(d) * dt / (this.an ? AN : AUS); bewegt = true; if (this.ist === soll) licht[this.raum].offen = true; /* Spiegelbilder neu aufnehmen */ }
    if (!this.ist && this.w === 0) return bewegt;
    // erst glimmt die Lampe blau, dann kommt das Bild
    const i = this.ist, da = i > .45, k = da ? .3 + .7 * (i - .45) / .55 : i * .5; if (da && !this.bild) { this.bild = willkommen(); this.mittel = mittel(this.bild.image); } start ||= farbtafel(70, 110, 255);
    U.bmBild.value = da ? this.bild : start; if (da) this.farbe.copy(this.mittel); else this.farbe.setRGB(.06, .16, 1);
    const w = i ? k * HELL * auge(this.raum) : 0; if (w !== this.w) { this.w = U.bmOrt.value.w = w; const f = w * U.bmFeld.value.w * Math.abs(U.bmFeld.value.z) * .8 / Math.PI; U.bmSchein.value.set(this.farbe.r * f, this.farbe.g * f, this.farbe.b * f); bewegt = true; }
    this.linse.visible = this.schein.visible = i > 0; this.linse.material.color.setRGB(.8 + k, .9 + k, 1.1 + k); this.schein.scale.setScalar(.1 + .3 * k); this.led.material.color.set(this.an ? '#59e07a' : '#5a2018');
    const g = this.T.g.position; U.bmBlattX.value.set(g.x - this.T.b / 2, g.x + this.T.b / 2); this.T.blaetter.forEach((B, j) => { const v = U.bmBlatt.value[j], y1 = B.y + B.h; if (v.x !== B.y || v.y !== y1) { v.set(B.y, y1, g.z + (B.z - .018) * this.s, 0); bewegt = true; } }); return bewegt;
  }
}
ladeLogo();
export function baueBeamer(welt) { for (const n in strahler) beamer[n] = new Beamer(n, welt); }
export function beamerSchritt(dt) { let b = false; for (const n in beamer) if (beamer[n].schritt(dt)) b = true; return b; }
