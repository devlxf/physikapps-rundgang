// Schwebende Tafeln: Jedes Bedienfeld und jedes Fenster der normalen Oberfläche bekommt ein Gegenstück im Raum.
// Das Original steht unverändert im Dokument und reagiert wie immer, hier wird es nur gemalt, und was der Zeiger
// auf der Tafel tut, geht als gewöhnliches Maus-Ereignis an das Original.
import * as THREE from 'three';
import { male, pruefeAenderungen } from './maler.js';

export const MASS = .00118; // Meter je Bildpunkt der Oberfläche
const klemm = (x, a, b) => Math.min(b, Math.max(a, x)), EINS = new THREE.PlaneGeometry(1, 1);
// Tafeln sind immer zu sehen, auch wenn ein Schrank im Weg ist. Sie schreiben aber ihre Tiefe, damit Hände und Strahl davor bleiben
const stoff = o => new THREE.MeshBasicMaterial({ transparent: true, depthFunc: THREE.AlwaysDepth, alphaTest: .02, toneMapped: false, premultipliedAlpha: true, ...o });
const bild = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.premultiplyAlpha = true; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; return t; };

// Zeichnet jemand auf eine eingebettete Leinwand? Dann muss ihre Ebene neu auf die Grafikkarte
const ZEICHNET = ['clearRect', 'fillRect', 'strokeRect', 'drawImage', 'putImageData', 'stroke', 'fill', 'fillText'], beobachtet = new Map();
function beobachte(c) { if (beobachtet.has(c)) return beobachtet.get(c); const g = c.getContext('2d'), e = { neu: true, g }; if (g) for (const n of ZEICHNET) { const f = CanvasRenderingContext2D.prototype[n]; g[n] = function (...a) { e.neu = true; return f.apply(this, a); }; } beobachtet.set(c, e); return e; }
export function beendeBeobachtung() { for (const { g } of beobachtet.values()) if (g) for (const n of ZEICHNET) delete g[n]; beobachtet.clear(); }

const INV = new THREE.Matrix4(), O = new THREE.Vector3(), D = new THREE.Vector3();
export class Tafel {
  constructor(el, { mass = MASS, dichte = 1.6, art = 'feld', davor = false, leine = null, fest = false } = {}) {
    Object.assign(this, { el, mass, dichte, art, davor, leine, festArt: fest, schmutz: true, lauf: null, b: 0, h: 0, zuletzt: 0, ergebnis: { treffer: [], leinwaende: [] }, ebenen: new Map(), da: false, gemalt: false, fest: false });
    this.g = new THREE.Group(); this.g.visible = false; this.g.name = 'Tafel'; this.blatt = new THREE.Mesh(EINS, stoff({})); this.blatt.frustumCulled = false; this.g.add(this.blatt); this.rahmen = new THREE.Mesh(EINS, stoff({ color: '#56b7e0', opacity: .26, premultipliedAlpha: false, depthWrite: false })); this.rahmen.visible = false; this.g.add(this.rahmen);
    this.waechter = new MutationObserver(l => { if (pruefeAenderungen(l, el)) this.schmutz = true; }); this.waechter.observe(el, { attributes: true, childList: true, characterData: true, subtree: true }); this.anders = () => { this.schmutz = true; }; for (const a of ['input', 'change', 'scroll', 'toggle']) el.addEventListener(a, this.anders, true); this.messer = new ResizeObserver(this.anders); this.messer.observe(el);
  }
  messe() { const r = this.el.getBoundingClientRect(); if (r.width && r.height) { this.b = Math.round(r.width); this.h = Math.round(r.height); } }
  pruefeMass() { const r = this.el.getBoundingClientRect(); if (Math.abs(r.width - this.b) > 1 || Math.abs(r.height - this.h) > 1) this.schmutz = true; } // in der Brille kommen Größenmeldungen des Browsers manchmal nicht
  *male() {
    const r = this.el.getBoundingClientRect(), b = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height)), W = Math.round(b * this.dichte), H = Math.round(h * this.dichte); const c = this.hinten && this.hinten.width >= 1 ? this.hinten : document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), e = {}; yield* male(this.el, g, this.dichte, e, this.anders);
    const t = this.blatt.material.map, gleich = t && t.image.width === W && t.image.height === H; this.hinten = t ? t.image : null; if (gleich) { t.image = c; t.needsUpdate = true; } else { t?.dispose(); this.blatt.material.map = bild(c); this.blatt.material.needsUpdate = true; }
    this.ergebnis = e; this.b = b; this.h = h; this.blatt.scale.set(b * this.mass, h * this.mass, 1); this.legeLeinwaende(); this.gemalt = true;
  }
  legeLeinwaende() {
    const da = new Set(); for (const q of this.ergebnis.leinwaende) { let { el, x, y, b, h, feld, passt } = q; if (!el.width || !el.height || b < 2 || h < 2) continue; if (passt === 'contain') { const f = Math.min(b / el.width, h / el.height), w = el.width * f, k = el.height * f; x += (b - w) / 2; y += (h - k) / 2; b = w; h = k; } const X0 = Math.max(x, feld.x), Y0 = Math.max(y, feld.y), X1 = Math.min(x + b, feld.X), Y1 = Math.min(y + h, feld.Y); if (X1 - X0 < 1 || Y1 - Y0 < 1) continue; da.add(el);
      let n = this.ebenen.get(el); if (!n) { n = { netz: new THREE.Mesh(EINS.clone(), stoff({})), stand: beobachte(el), w: 0, h: 0, zuletzt: 0 }; n.netz.frustumCulled = false; this.g.add(n.netz); this.ebenen.set(el, n); } const u = n.netz.geometry.attributes.uv, a = (X0 - x) / b, c = (X1 - x) / b, d = 1 - (Y0 - y) / h, e = 1 - (Y1 - y) / h; u.setXY(0, a, d); u.setXY(1, c, d); u.setXY(2, a, e); u.setXY(3, c, e); u.needsUpdate = true; n.netz.position.set(((X0 + X1) / 2 - this.b / 2) * this.mass, (this.h / 2 - (Y0 + Y1) / 2) * this.mass, .0006); n.netz.scale.set((X1 - X0) * this.mass, (Y1 - Y0) * this.mass, 1); }
    for (const [el, n] of this.ebenen) if (!da.has(el)) { n.netz.removeFromParent(); n.netz.material.map?.dispose(); n.netz.geometry.dispose(); n.netz.material.dispose(); this.ebenen.delete(el); }
  }
  frische(t) { // höchstens eine Zeichenfläche je Aufruf
    for (const [el, n] of this.ebenen) { const anders = el.width !== n.w || el.height !== n.h; if (!anders && (!n.stand.neu && n.stand.g || t - n.zuletzt < 66)) continue; if (!el.width || !el.height) continue; if (anders) { n.netz.material.map?.dispose(); n.netz.material.map = bild(el); n.netz.material.needsUpdate = true; n.w = el.width; n.h = el.height; } n.netz.material.map.needsUpdate = true; n.stand.neu = false; n.zuletzt = t; return true; } return false;
  }
  // ------------------------------------------------------------ Lage im Raum
  stelle(ort, auge) { this.g.position.copy(ort); this.g.lookAt(auge); this.g.updateMatrixWorld(true); }
  triff(strahl) { // { t, x, y } in Bildpunkten, auch etwas außerhalb des Randes
    if (!this.da || !this.gemalt) return null; INV.copy(this.g.matrixWorld).invert(); O.copy(strahl.origin).applyMatrix4(INV); D.copy(strahl.direction).transformDirection(INV); const f = this.g.scale.x; if (D.z > -1e-4 || O.z < 0) return null; const t = -O.z / D.z, x = (O.x + D.x * t) / this.mass + this.b / 2, y = this.h / 2 - (O.y + D.y * t) / this.mass; return { t: t * f, x, y, drin: x >= 0 && y >= 0 && x <= this.b && y <= this.h };
  }
  ort(x, y, ziel = new THREE.Vector3(), z = 0) { return this.g.localToWorld(ziel.set((x - this.b / 2) * this.mass, (this.h / 2 - y) * this.mass, z)); }
  bei(x, y) { const l = this.ergebnis.treffer; for (let i = l.length - 1; i >= 0; i--) { const q = l[i]; if (x >= q.x && x <= q.X && y >= q.y && y <= q.Y && q.el.isConnected) return q; } return null; }
  hebeHervor(q) { const r = this.rahmen; if (!q) { r.visible = false; return; } r.visible = true; r.position.set(((q.x + q.X) / 2 - this.b / 2) * this.mass, (this.h / 2 - (q.y + q.Y) / 2) * this.mass, .0009); r.scale.set((q.X - q.x) * this.mass, (q.Y - q.y) * this.mass, 1); }
  ordne(n) { this.blatt.renderOrder = n; this.rahmen.renderOrder = n + 2; for (const e of this.ebenen.values()) e.netz.renderOrder = n + 1; }
  weg() { this.waechter.disconnect(); this.messer.disconnect(); for (const a of ['input', 'change', 'scroll', 'toggle']) this.el.removeEventListener(a, this.anders, true); for (const n of this.ebenen.values()) { n.netz.material.map?.dispose(); n.netz.geometry.dispose(); n.netz.material.dispose(); } this.blatt.material.map?.dispose(); this.blatt.material.dispose(); this.rahmen.material.dispose(); this.g.removeFromParent(); }
}

// Malt, was sich geändert hat, in kleinen Stücken. ms: so viel Zeit darf es in diesem Bild kosten
export function maleTafeln(l, t, ms) {
  const ende = performance.now() + ms; const T = l.find(q => q.lauf) || l.filter(q => q.da && q.schmutz && (!q.gemalt || q.eilig || t - q.zuletzt > 110)).sort((a, b) => a.gemalt - b.gemalt || a.zuletzt - b.zuletzt)[0];
  if (T) { if (!T.lauf) { T.schmutz = T.eilig = false; T.zuletzt = t; T.lauf = T.male(); } const grenze = T.gemalt ? ende : ende + 5; while (performance.now() < grenze) if (T.lauf.next().done) { T.lauf = null; break; } if (!T.da) T.lauf = null; return; }
  for (const q of l) if (q.da && q.frische(t)) return;
}

// ---------------------------------------------------------------- Zeiger auf der Tafel: gewöhnliche Maus-Ereignisse für das Original
const INTERAKTIV = 'button,a,input,select,summary,label,canvas,th[onclick],.rad output,img,[role=button]';
export const interaktiv = el => { const e = el?.closest?.(INTERAKTIV); return e && !e.disabled ? e : null; };
let fang = null; export const setzeFang = el => { fang = el; }; // wer den Zeiger beim Drücken festhält (setPointerCapture)
function sende(art, el, T, x, y, mehr = {}) {
  const r = T.el.getBoundingClientRect(), o = { bubbles: true, cancelable: true, composed: true, view: window, clientX: r.left + x, clientY: r.top + y, button: 0, buttons: /down|move/.test(art) ? 1 : 0, detail: 1, ...mehr };
  return el.dispatchEvent(art === 'wheel' ? new WheelEvent(art, { ...o, buttons: 0 }) : art.startsWith('pointer') ? new PointerEvent(art, { ...o, pointerId: 77, pointerType: 'mouse', isPrimary: true }) : new MouseEvent(art, o));
}
const scrollbar = el => { for (let e = el; e && e !== document.body; e = e.parentElement) if (e.scrollHeight > e.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(e).overflowY)) return e; return null; };
function stelleRegler(el, q, x) { const r = 9, a = +el.min || 0, e = el.max === '' ? 100 : +el.max, s = el.step === 'any' ? 0 : +el.step || 1; let w = a + klemm((x - q.rx - r) / (q.X - q.x - 2 * r), 0, 1) * (e - a); if (s) w = a + Math.round((w - a) / s) * s; w = klemm(w, a, e); const alt = el.value; el.value = String(+w.toFixed(10)); if (el.value !== alt) el.dispatchEvent(new Event('input', { bubbles: true })); }
export class Zug { // vom Drücken bis zum Loslassen
  constructor(T, p, helfer) {
    Object.assign(this, { T, x: p.x, y: p.y, X: p.x, Y: p.y, weit: 0, helfer }); const q = this.q = T.bei(p.x, p.y); this.el = q?.el || T.el; this.knopf = interaktiv(this.el); this.regler = this.el.matches?.('input[type=range]') && !this.el.disabled ? this.el : null; fang = null;
    if (this.regler) { stelleRegler(this.regler, q, p.x); T.eilig = true; } else if (!this.el.disabled) { sende('pointerdown', this.el, T, p.x, p.y); sende('mousedown', this.el, T, p.x, p.y); } this.ziel = fang || this.el; this.eigen = !!this.el.closest?.('canvas,figure,.rad,input'); this.rolle = this.eigen ? null : scrollbar(this.el);
  }
  bewege(p) {
    const dx = p.x - this.X, dy = p.y - this.Y; if (Math.abs(dx) + Math.abs(dy) < .5) return; this.weit = Math.max(this.weit, Math.hypot(p.x - this.x, p.y - this.y)); if (!this.gleitet && this.weit < 7 && !this.regler) return; this.gleitet = true; this.X = p.x; this.Y = p.y; if (this.regler) { stelleRegler(this.regler, this.q, p.x); this.T.eilig = true; return; }
    if (this.rolle && this.weit > 14) { this.rolle.scrollTop -= dy; this.gerollt = true; this.T.eilig = this.T.schmutz = true; return; } if (!this.el.disabled) { sende('pointermove', this.ziel, this.T, p.x, p.y); sende('mousemove', this.ziel, this.T, p.x, p.y); }
  }
  los() {
    const { T, el } = this; T.eilig = T.schmutz = true; if (this.regler) { this.regler.dispatchEvent(new Event('change', { bubbles: true })); return; } if (el.disabled) return; const ende = T.bei(this.X, this.Y)?.el; sende('pointerup', this.ziel, T, this.X, this.Y); sende('mouseup', this.ziel, T, this.X, this.Y); if (this.ziel !== el || fang) this.ziel.dispatchEvent(new PointerEvent('lostpointercapture', { pointerId: 77 })); fang = null;
    if (this.gerollt || this.eigen && this.weit > 7 || this.knopf !== interaktiv(ende) || this.knopf?.disabled) return; const k = this.knopf; if (k?.tagName === 'SELECT') { this.helfer.waehle(k, T); return; } if (k?.matches?.('input[type=search],input[type=text],input[type=number],input:not([type])')) { this.helfer.schreibe(k, T); return; } if (k?.tagName === 'A' && k.href) { this.helfer.draussen(); return; }
    sende('click', el, T, this.x, this.y);
  }
  brich() { if (!this.regler) sende('pointercancel', this.ziel, this.T, this.X, this.Y); fang = null; }
}
export function schwebe(T, p) { const q = T.bei(p.x, p.y), k = q && interaktiv(q.el); if (q && k !== T.ueber) { if (T.ueberEl?.isConnected) sende('pointerleave', T.ueberEl, T, p.x, p.y, { bubbles: false, buttons: 0 }); T.ueberEl = q.el; } if (q) sende('pointermove', q.el, T, p.x, p.y, { buttons: 0 }); const neu = k !== T.ueber; T.ueber = k; const r = k && !k.matches('canvas,img') && T.ergebnis.treffer.find(z => z.el === k); T.hebeHervor(r || null); return neu && !!k; }
export function verlasse(T) { if (!T) return; if (T.ueberEl?.isConnected) sende('pointerleave', T.ueberEl, T, 0, 0, { bubbles: false, buttons: 0 }); T.ueber = T.ueberEl = null; T.hebeHervor(null); }
// Daumenstick: rollen, und wer auf das Mausrad hört, bekommt es auch (Nuklidkarte, Okular, Zahlenrädchen)
export const rollbar = (T, p) => { const q = T.bei(p.x, p.y); return !!q && !!scrollbar(q.el); };
export function rolle(T, p, dy, dt) { const q = T.bei(p.x, p.y); if (!q) return; const e = scrollbar(q.el); if (e && !q.el.closest('figure,canvas,.rad')) { e.scrollTop += dy * dt * 900; T.eilig = T.schmutz = true; return; } T.rad = (T.rad || 0) + dy * dt * 700; if (Math.abs(T.rad) > 60) { sende('wheel', q.el, T, p.x, p.y, { deltaY: Math.sign(T.rad) * 100 }); T.rad = 0; } }

// ---------------------------------------------------------------- Auswahlliste und Tastatur, die der Browser sonst selbst zeichnet
const mach = (art, o = {}, ...kinder) => { const e = Object.assign(document.createElement(art), o); e.append(...kinder); return e; };
export function auswahl(feld, zu) {
  const l = mach('div', { className: 'vrliste' }), knopf = o => { const b = mach('button', { textContent: o.label, disabled: o.disabled, onclick: () => { if (feld.value !== o.value || feld.selectedOptions[0] !== o) { o.selected = true; feld.dispatchEvent(new Event('input', { bubbles: true })); feld.dispatchEvent(new Event('change', { bubbles: true })); } zu(); } }); if (o.selected) b.setAttribute('aria-pressed', 'true'); return b; };
  for (const k of feld.children) if (k.tagName === 'OPTGROUP') l.append(mach('h3', { textContent: k.label }), ...[...k.children].map(knopf)); else if (k.tagName === 'OPTION') l.append(knopf(k));
  const s = mach('section', { className: 'vrfenster vrwahl' }, mach('header', {}, mach('h2', { textContent: feld.getAttribute('aria-label') || feld.closest('label')?.firstChild?.textContent?.trim() || 'Auswählen' }), mach('button', { className: 'zu', textContent: '✕', onclick: zu })), l); document.body.append(s); const an = l.querySelector('[aria-pressed]'); if (an) l.scrollTop = an.offsetTop - l.clientHeight / 2; return s;
}
const REIHEN = ['1234567890ß', 'qwertzuiopü', 'asdfghjklöä', 'yxcvbnm,.-'];
export function tastatur(feld, zu) {
  const melde = () => { anzeige.textContent = feld.value || feld.placeholder || ''; feld.dispatchEvent(new Event('input', { bubbles: true })); }, anzeige = mach('p', { className: 'vreingabe', textContent: feld.value || feld.placeholder || '' }), tipp = z => { feld.value += z; melde(); };
  const s = mach('section', { className: 'vrfenster vrtasten' }, anzeige, ...REIHEN.map(r => mach('div', {}, ...[...r].map(z => mach('button', { textContent: z, onclick: () => tipp(z) })))), mach('div', {}, mach('button', { textContent: 'Leeren', onclick: () => { feld.value = ''; melde(); } }), mach('button', { className: 'leertaste', textContent: 'Leertaste', onclick: () => tipp(' ') }), mach('button', { textContent: '← Löschen', onclick: () => { feld.value = feld.value.slice(0, -1); melde(); } }), mach('button', { className: 'haupt', textContent: 'Fertig', onclick: () => { feld.dispatchEvent(new Event('change', { bubbles: true })); zu(); } }))); document.body.append(s); return s;
}
