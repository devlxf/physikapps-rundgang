// Gehen, Umsehen, Anstoßen. Tastatur und Maus, Finger, Spielregler.
import { RAEUME, OEFFNUNGEN, TREPPENLOCH, koerper, raumBei } from './plan.js';
import { tueren, aufzug } from './bau.js';
import { moebel, schiebt, drehe, versenkt } from './beweglich.js';
import { sperren } from './terminals.js';

export const AUGE = 1.65, KOERPER = .24, TIEF = .78; // TIEF: Augenhöhe in der Hocke, um in die unteren Fächer zu sehen
const ZITTERN = 12; // Bildpunkte, die sich ein Finger beim Tippen bewegen darf
const TASTEN = { KeyW: 'v', ArrowUp: 'v', KeyS: 'r', ArrowDown: 'r', KeyA: 'l', KeyD: 'e', ArrowLeft: 'dl', ArrowRight: 'dr', ShiftLeft: 'lauf', ShiftRight: 'lauf' };
const klemm = (x, a, b) => Math.min(b, Math.max(a, x));

// ---------------------------------------------------------------- Wo darf man stehen?
const hindernisse = koerper().filter(k => !k.frei && k.y0 < 1.55 && k.y1 > .25);
hindernisse.push({ raum: 'TREPPE', x0: TREPPENLOCH.x0 - .05, x1: TREPPENLOCH.x1 + .1, z0: TREPPENLOCH.z0 - .05, z1: TREPPENLOCH.z1 }, { raum: 'TREPPE', x0: 15.7, x1: 17.1, z0: 10.89, z1: 10.95 }, { raum: 'TREPPE', x0: 15.5, x1: 15.8, z0: 12.63, z1: 12.93 }, { raum: 'FLUR', x0: 15.5, x1: 15.8, z0: 12.63, z1: 12.93 });
const drin = (r, x, z, d) => x >= r.x0 + d && x <= r.x1 - d && z >= r.z0 + d && z <= r.z1 - d;
// Temporäre Stative und Tische eines raumfüllenden Aufbaus.
export function sperreFlaechen(flaechen) {
  hindernisse.push(...flaechen);
  return () => { for (const f of flaechen) { const i = hindernisse.indexOf(f); if (i >= 0) hindernisse.splice(i, 1); } };
}
export function durchgang(o, x, z) {
  const rand = o.typ === 'tuer' ? .05 + KOERPER * .75 : KOERPER, [q, l] = o.wand === 'x' ? [x, z] : [z, x];
  return q >= o.von - .35 && q <= o.bis + .35 && l >= o.a + rand && l <= o.b - rand;
}
export function begehbar(x, z) {
  let ok = false; for (const n in RAEUME) if (drin(RAEUME[n], x, z, KOERPER)) { ok = true; break; }
  if (!ok) for (const o of OEFFNUNGEN) { if (o.typ === 'offen' && durchgang(o, x, z)) ok = true; else if (o.id === 'GW' && durchgang({ ...o, a: 10.95 }, x, z)) ok = true; else if (o.typ === 'aufzug' && x > o.a + .2 && x < o.b - .2 && z < 18.3 && z > (aufzug.offen > .7 ? 16 : 16.9)) ok = true; }
  if (!ok) ok = tueren.some(t => t.offen > .45 && durchgang(t, x, z));
  if (!ok) return false;
  const r = KOERPER * .85; for (const h of hindernisse) { const dx = x - klemm(x, h.x0, h.x1), dz = z - klemm(z, h.z0, h.z1); if (dx * dx + dz * dz < r * r) return false; }
  for (const t of moebel) if (t !== schiebt && !t.geist && !versenkt.has(t.raum) && Math.abs(t.x - x) < 2 && Math.abs(t.z - z) < 2) { const [u, v] = drehe(x - t.x, z - t.z, -t.w), dx = u - klemm(u, -t.b / 2, t.b / 2), dz = v - klemm(v, -t.t / 2, t.t / 2); if (dx * dx + dz * dz < (t.nah || r) ** 2) return false; }
  return true;
}

// Nächste Stelle, an der man stehen kann und von der aus man auch wieder wegkommt: Eine Lücke
// zwischen Tischen, die ringsum zu ist, zählt nicht. null: im Umkreis ist nichts frei
export function freieStelle(x, z, weit = 3) {
  const S = .12, n = Math.ceil(weit / S), raum = raumBei(x, z), key = (i, j) => i * 1000 + j, geht = new Map(), ok = (i, j) => { const k = key(i, j); if (!geht.has(k)) { const a = x + i * S, b = z + j * S; geht.set(k, begehbar(a, b) && (!raum || raumBei(a, b) === raum)); } return geht.get(k); };
  const orte = []; for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { const d = Math.hypot(i, j) * S; if (d <= weit) orte.push([d, i, j]); } orte.sort((a, b) => a[0] - b[0]); const eng = new Set();
  for (const [, i, j] of orte) {
    if (eng.has(key(i, j)) || !ok(i, j)) continue; const da = new Set([key(i, j)]), offen = [[i, j]]; // wie weit kommt man von hier?
    while (offen.length && da.size < 220) { const [a, b] = offen.pop(); for (const [p, q] of [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]]) if (!da.has(key(p, q)) && ok(p, q)) { da.add(key(p, q)); offen.push([p, q]); } }
    if (da.size >= 220) return [x + i * S, z + j * S]; for (const k of da) eng.add(k);
  } return null;
}

export class Steuerung {
  constructor(flaeche, kamera) {
    Object.assign(this, { flaeche, kamera, x: 0, z: 0, gier: 0, neig: 0, vx: 0, vz: 0, taste: {}, knueppel: null, empf: 1, aktiv: false, halt: false, tippen: null, last: null, weg: 0, geht: 0, auge: AUGE, stufe: 0, geduckt: false, nick: 0, gefangen: false, pause: false, ohneFang: !matchMedia('(pointer: fine)').matches || !flaeche.requestPointerLock });
    kamera.rotation.order = 'YXZ';
    addEventListener('keydown', e => { if (!this.aktiv || e.ctrlKey || e.metaKey || e.altKey) return; const t = TASTEN[e.code]; if (!t) return; e.preventDefault(); if (this.pause) { if (!e.repeat) this.fange(); return; } this.taste[t] = 1; });
    addEventListener('keyup', e => { const t = TASTEN[e.code]; if (t) this.taste[t] = 0; }); addEventListener('blur', () => { this.taste = {}; });
    // Maus: gefangen, sonst Ziehen mit gedrückter Taste. Finger: links gehen, rechts umsehen.
    const zeiger = new Map(); this.zeiger = zeiger;
    flaeche.addEventListener('pointerdown', e => {
      if (!this.aktiv) return; flaeche.setPointerCapture?.(e.pointerId); const p = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), weg: 0, art: e.pointerType };
      if (p.art === 'touch') p.uhr = setTimeout(() => { if (zeiger.get(e.pointerId) === p && !p.los && this.aktiv && !this.pause) { p.gehalten = true; this.beiHalten?.(p.x0, p.y0); } }, 480);
      zeiger.set(e.pointerId, p);
    });
    flaeche.addEventListener('pointermove', e => {
      if (!this.aktiv || this.pause) return; if (this.gefangen && e.pointerType !== 'touch') { if (performance.now() - this.seitFang > 80 && Math.abs(e.movementX) + Math.abs(e.movementY) < 500) this.schau(e.movementX, e.movementY, .0021); return; } // manche Browser melden beim Einfangen einen Riesensprung
      const p = zeiger.get(e.pointerId); if (!p) return; if (p.art === 'touch' && !p.los) { if (Math.hypot(e.clientX - p.x0, e.clientY - p.y0) < ZITTERN) return; p.los = true; p.x = e.clientX; p.y = e.clientY; return; } /* ein Finger zittert, das Bild soll dabei stehen bleiben */ const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; p.weg += Math.abs(dx) + Math.abs(dy);
      this.schau(-dx, -dy, p.art === 'touch' ? .0052 : .0034);
    });
    const ende = e => { const p = zeiger.get(e.pointerId); if (!p) return; zeiger.delete(e.pointerId); clearTimeout(p.uhr); if (e.type === 'pointerup' && (p.art === 'touch' ? !p.los && !p.gehalten : p.weg < 9 && performance.now() - p.t < 450)) this.beiTipp?.(e.clientX, e.clientY, p.art); };
    flaeche.addEventListener('pointerup', ende); flaeche.addEventListener('pointercancel', ende);
    document.addEventListener('pointerlockchange', () => { this.gefangen = document.pointerLockElement === flaeche; this.zeiger.clear(); this.taste = {}; if (this.gefangen) { this.seitFang = performance.now(); this.jeGefangen = true; this.versuch = 0; if (!this.aktiv) { document.exitPointerLock(); return; } this.setzePause(false); } else if (this.aktiv) this.setzePause(true); });
    document.addEventListener('pointerlockerror', () => this.nochmal());
  }
  // Eigene Zeiger-ID, damit man gleichzeitig gehen, schauen und antippen kann.
  steuerkreuz(k) {
    const griff = k.querySelector('i');
    let finger = null;
    const stopp = () => {
      finger = null;
      this.knueppel = null;
      griff.style.transform = '';
    };
    const lenke = e => {
      if (finger !== e.pointerId) return;
      if (!this.aktiv || this.pause || this.halt) return stopp();
      const { left, top, width } = k.getBoundingClientRect(), r = width / 2;
      const x = e.clientX - left - r, y = e.clientY - top - r, l = Math.hypot(x, y);
      const tempo = klemm((l / r - .13) / .56, 0, 1);
      this.knueppel = tempo ? [tempo * x / l, tempo * y / l] : null;
      const f = Math.min(1, .62 * r / (l || 1));
      griff.style.transform = 'translate(' + x * f + 'px,' + y * f + 'px)';
    };
    this.stoppeKreuz = stopp;
    k.addEventListener('pointerdown', e => {
      if (finger !== null || e.button !== 0) return;
      e.preventDefault();
      k.setPointerCapture(e.pointerId);
      finger = e.pointerId;
      lenke(e);
    });
    k.addEventListener('pointermove', lenke);
    for (const art of ['pointerup', 'pointercancel', 'lostpointercapture'])
      k.addEventListener(art, e => { if (finger === e.pointerId) stopp(); });
    k.addEventListener('contextmenu', e => e.preventDefault());
    for (const art of ['blur', 'resize']) addEventListener(art, stopp);
    document.addEventListener('visibilitychange', stopp);
  }
  // Maus einfangen. Direkt nach Esc weist der Browser das gut eine Sekunde lang ab: dann in kurzen
  // Abständen noch einmal versuchen. Bis es klappt, ist Pause, damit sich nichts halb bedienen lässt.
  fange() { if (this.ohneFang || this.gefangen || !this.aktiv) return; this.setzePause(true); clearTimeout(this.uhr); this.versuch = 1; this.greifeMaus(); }
  greifeMaus() { try { this.flaeche.requestPointerLock()?.catch?.(() => this.nochmal()); } catch { this.nochmal(); } }
  nochmal() { // Fehler kommen je nach Browser als Ereignis, als Versprechen oder beides
    if (!this.versuch || this.gefangen) return; clearTimeout(this.uhr);
    this.uhr = setTimeout(() => { if (this.gefangen || !this.aktiv) return; if (this.versuch++ < (this.jeGefangen ? 6 : 2)) this.greifeMaus(); else { this.versuch = 0; if (!this.jeGefangen) { this.ohneFang = true; this.setzePause(false); } } }, 300); // ging noch nie: dann eben mit Ziehen
  }
  setzePause(an) { if (this.ohneFang) an = false; if (this.pause === an) return; this.pause = an; this.taste = {}; this.knueppel = null; this.beiPause?.(an); }
  schau(dx, dy, k) { if (this.halt) return; // halt: es wird gerade ein Lehrmittel angesehen
    this.gier -= dx * k * this.empf; this.neig = klemm(this.neig - dy * k * this.empf, -1.45, 1.45); }
  get augziel() { return this.geduckt ? TIEF : AUGE + this.stufe; }
  // In die Hocke gehen und wieder aufstehen. weit: Abstand zu dem, was man ansieht. Der Blick wandert sanft mit auf die unteren
  // Fächer und beim Aufstehen dorthin zurück, wo er vorher war. Die Maus lenkt währenddessen ganz normal weiter
  buecke(an = !this.geduckt, weit = 1.2) {
    if (an === this.geduckt || (an && (this.halt || this.stufe))) return; this.geduckt = an; const jetzt = this.neig + this.nick;
    if (an) { this.vorher = { neig: jetzt, x: this.x, z: this.z }; const d = Math.max(.5, weit), hoch = klemm(AUGE + Math.tan(jetzt) * d, .2, .55); this.nick = Math.atan2(hoch - TIEF, d) - this.neig; }
    else { const v = this.vorher, da = v && Math.hypot(v.x - this.x, v.z - this.z) < .8; this.nick = klemm(da ? v.neig : jetzt - .15, -.9, .3) - this.neig; }
  }
  setze(x, z, gier = this.gier, neig = 0) { if (this.geduckt) { this.geduckt = false; this.auge = AUGE; } this.nick = 0; this.last?.lass(); Object.assign(this, { x, z, gier, neig, vx: 0, vz: 0 }); if (this.aktiv) this.befreie(); this.schritt(0); }
  // Steht jemand in einem Möbel, etwa weil gerade eins zurück an seinen Platz kam, oder in einer Lücke ohne Ausgang? Dann daneben stellen
  befreie() { const o = freieStelle(this.x, this.z); if (!o || Math.hypot(o[0] - this.x, o[1] - this.z) < .01) return false; [this.x, this.z] = o; this.vx = this.vz = 0; return true; }
  get raum() { return raumBei(this.x, this.z); }
  schritt(dt) {
    const freiGehen = this.aktiv && !this.halt && !this.pause;
    if (!freiGehen && this.knueppel) this.stoppeKreuz?.();
    const t = freiGehen ? this.taste : {}; let v = (t.v || 0) - (t.r || 0), q = (t.e || 0) - (t.l || 0); this.gier += ((t.dl || 0) - (t.dr || 0)) * dt * 1.9; if (this.knueppel && freiGehen) { q += this.knueppel[0]; v -= this.knueppel[1]; }
    if (v || q) { if (!this.last && (!this.ging || !begehbar(this.x, this.z))) this.befreie(); this.ging = true; } else this.ging = false; const l = Math.hypot(v, q); if (l > 1) { v /= l; q /= l; } if (this.geduckt && t.lauf && l > .1) this.buecke(false); const tempo = this.last ? this.last.tempo : this.geduckt ? 1 : t.lauf ? 4.2 : 2.1, s = Math.sin(this.gier), c = Math.cos(this.gier), zx = (-s * v + c * q) * tempo, zz = (-c * v - s * q) * tempo, k = 1 - Math.exp(-dt * 11);
    this.vx += (zx - this.vx) * k; this.vz += (zz - this.vz) * k; const dx = this.vx * dt, dz = this.vz * dt, n = Math.ceil(Math.hypot(dx, dz) / .05); const x0 = this.x, z0 = this.z, last = this.last, frei = (x, z) => !sperren.some(f => f(x, z)), drunter = !frei(x0, z0), geht = (x, z) => begehbar(x, z) && (drunter || frei(x, z)) && (!last || last.passt(x, z)); // last: ein Möbel wird geschoben
    for (let i = 0; i < n; i++) { const a = this.x + dx / n, b = this.z + dz / n; if (geht(a, b)) { this.x = a; this.z = b; } else if (Math.abs(dx) > Math.abs(dz) ? geht(a, this.z) : !geht(this.x, b) && geht(a, this.z)) this.x = a; else if (geht(this.x, b)) this.z = b; else { this.vx *= .5; this.vz *= .5; break; } } last?.folge(dt);
    const g = Math.hypot(this.x - x0, this.z - z0); this.weg += g; this.geht = dt ? this.geht * .9 + .1 * Math.min(1, g / dt / 2) || 0 : 0;
    if (this.nick) { const d = Math.abs(this.nick) < .002 ? this.nick : this.nick * (1 - Math.exp(-dt * 5)); this.nick -= d; if (!this.halt) this.neig = klemm(this.neig + d, -1.45, 1.45); }
    this.auge += (this.augziel - this.auge) * (dt ? 1 - Math.exp(-dt * (this.geduckt ? 5 : 4)) : 0); this.kamera.position.set(this.x, this.auge + Math.sin(this.weg * 8.4) * .011 * this.geht, this.z); this.kamera.rotation.set(this.neig, this.gier, 0);
  }
}
