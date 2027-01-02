// Zielen und Drücken. Eine der beiden Hände führt den Zeiger, die andere übernimmt, sobald sie etwas drückt.
// Auf einer Tafel wird daraus eine Mausbewegung auf dem Original, im Raum derselbe Klick wie auf dem Bildschirm.
import * as THREE from 'three';
import { Zug, schwebe, verlasse, rolle, rollbar, auswahl, tastatur, Tafel } from './tafeln.js';
import { schiebt, loslassen } from '../beweglich.js';
import { tafelGriff, tafelLos } from '../tafel.js';
import { loslassen as lasslos } from '../versuch.js';
import { frei, winkel } from './gehen.js';
import * as lehr from '../lehrmittel.js';

const JE = 800; // Bildpunkte je Bogenmaß: So viel bewegt sich die gedachte Maus, wenn die Hand schwenkt
const L = new THREE.Vector3(), M = new THREE.Matrix4(), richtung = d => [Math.atan2(-d.x, -d.z), Math.asin(Math.max(-1, Math.min(1, d.y)))];
export class Zeiger {
  constructor(V) { this.V = V; this.H = V.haende.right; this.zug = null; this.T = null; this.treffer = null; this.eingefroren = null; this.extra = []; }
  // ------------------------------------------------------------ Tafeln
  triffTafel(H) { const V = this.V, modal = V.modal(); let best = null; for (const T of V.sichtbar) { if (T.hand === H.seite || T.art === 'still' || T.art === 'hinweis' && !T.mehr || modal && T.art === 'feld') continue; const p = T.triff(H.strahl); if (p?.drin && p.t < 6 && (!best || (T.nahe ?? p.t) < (best.T.nahe ?? best.p.t))) best = { T, p }; } /* dieselbe Reihenfolge wie beim Zeichnen: Was oben liegt, wird getroffen */ return best; }
  beruehre(H) { // mit der Fingerspitze oder der Spitze des Controllers auf die Tafel tippen
    let n = null; if (this.zug && this.zug.H === H && !this.zug.nah) { H.nahT = null; return null; } for (const T of this.V.sichtbar) { if (T.hand === H.seite || T.art === 'still' || T.art === 'hinweis') continue; M.copy(T.g.matrixWorld).invert(); L.copy(H.spitze).applyMatrix4(M); const x = L.x / T.mass + T.b / 2, y = T.h / 2 - L.y / T.mass; if (x < -4 || y < -4 || x > T.b + 4 || y > T.h + 4 || L.z > .07 || L.z < -.06) continue; if (!n || L.z < n.z) n = { T, z: L.z, p: { x, y, t: 0, drin: true } }; }
    const war = H.nahDruck && H.nahT === n?.T; H.nahDruck = !!n && (war ? n.z < .016 : n.z < .005 && (H.nahT === n.T)); H.nahT = n?.T || null; return n;
  }
  // ------------------------------------------------------------ Je Bild
  schritt(dt) {
    const V = this.V, { left, right } = V.haende, beide = [right, left]; if (!this.H.da) this.H = beide.find(h => h.da) || this.H; const nah = new Map(); for (const h of beide) { const war = !!h.nahDruck; const n = h.da ? this.beruehre(h) : null; h.nahNeu = !!h.nahDruck && !war; h.nahLos = !h.nahDruck && war; if (n) nah.set(h, n); h.ohneStrahl = !!n; }
    if (!this.zug) for (const h of beide) if (h.da && h !== this.H && (h.neu || h.greiftNeu || h.nahNeu || nah.has(h) && !nah.has(this.H))) { this.H = h; break; }
    const H = this.H, n = nah.get(H); if (V.griff.t && V.griff.art === 'halten' && V.griff.H) V.griff.H.ohneStrahl = true; this.punkt = null;
    for (const h of beide) { if (h.menue) V.menue(); if (!this.zug || this.zug.H !== h) this.stick(h, dt, nah.get(h)); }
    if (this.zug) { this.fuehre(n); return; } if (!H.da) { this.verlasse(); this.ziel = null; return; }
    const t = n ? { T: n.T, p: n.p } : this.triffTafel(H); this.nahbei = n || null; if (t) { this.gesucht = null;
      if (this.T && this.T !== t.T) verlasse(this.T); this.T = t.T; if (schwebe(t.T, t.p)) H.stoss(.12, 8); this.punkt = { p: t.T.ort(t.p.x, t.p.y, new THREE.Vector3(), .002), n: t.T.g.quaternion, ton: '#ffffff' }; if (t.T.art !== 'hinweis') this.ziel = null; this.boden = null; V.gang.zeige(V.gang.ziel);
      if (H.greiftNeu && t.T.art !== 'hinweis') { this.zug = this.verschiebe(H, t.T, t.p); return; } if (n ? H.nahNeu : H.neu) { V.ton(); H.stoss(.35, 16); if (this.extra.length && t.T.art !== 'extra' && this.extra[0].el.matches('.vrwahl')) this.schliesse(); const z = new Zug(t.T, t.p, this.helfer); this.zug = { H, art: 'tafel', nah: !!n, T: t.T, schritt: q => { const p = q ? q.p : t.T.triff(H.strahl); if (p) { z.bewege(p); this.punkt = { p: t.T.ort(p.x, p.y, new THREE.Vector3(), .002), n: t.T.g.quaternion }; } }, los: () => z.los() }; } return;
    }
    this.verlasse(); this.zieleImRaum(H); return;
  }
  verlasse() { if (this.T) verlasse(this.T); this.T = null; }
  zieleImRaum(H) {
    const V = this.V, app = V.app, halten = V.griff.t && V.griff.art === 'halten'; if (!V.laeuft || V.modal()) { this.ziel = this.eingefroren = null; this.boden = null; V.gang.zeige(null); return; } const platz = V.platz.offen, darf = !app.tour.laeuft && !(app.steuerung.halt && !platz);
    if (halten) { this.ziel = V.griff.ziel(); this.boden = null; if (!V.gang.ziel) V.gang.zeige(null); if (H !== V.griff.H && H.neu && !V.taucht) { const b = V.gang.boden(H); if (b) V.gang.springe(b.x, b.z); } if (V.griff.H.bloss ? V.griff.H.los : V.griff.H.greiftLos) V.griff.lass(); return; }
    this.pause = !this.pause && !H.neu && !H.greiftNeu && this.gesucht === H; this.gesucht = H; /* die Suche kostet Zeit: jedes zweite Bild genügt */
    if (!platz && this.haelt(H)) this.ziel = this.eingefroren; else if (this.pause) { if (this.treffer) this.treffer = H.strahl.at(this.weit, new THREE.Vector3()); } else { this.treffer = null; this.ziel = darf ? this.zielAt(H.strahl) : null; if (platz && !this.gehoert(this.ziel)) { this.ziel = null; this.treffer = null; } this.weit = this.treffer ? this.treffer.distanceTo(H.strahl.origin) : 0; this.eingefroren = this.treffer ? this.ziel : null; this.gesehen = performance.now(); } const z = this.ziel, tafel = app.tafelplatz.offen;
    this.boden = !z && darf && !tafel && !V.gang.ziel && !V.griff.t && !V.taucht ? V.gang.boden(H) : null; if (!V.gang.ziel) V.gang.zeige(this.boden, this.boden && Math.atan2(-H.d.x, -H.d.z)); if (z) this.punkt = this.treffer ? { p: this.treffer, ton: z.frei === false ? '#e94362' : '#fdc300' } : z.ablage ? { p: new THREE.Vector3(z.x, z.y + .01, z.z), ton: z.frei ? '#ffffff' : '#e94362' } : null; else if (this.boden) this.punkt = { p: this.boden.p };
    if (z !== this.letztes && (z?.text?.() || '') !== this.letzterText) { if (z && !z.ablage) H.stoss(.1, 8); this.letzterText = z?.text?.() || ''; } this.letztes = z;
    if (platz) this.maus(H, 'pointermove', false);
    // bloße Hand: Zwicken direkt an einem Gerät greift es
    if (H.neu && H.bloss && !V.griff.t && darf) { const a = V.griff.nahe(H); if (a && !a.teil.inhalt && V.griff.nimm(H, a.teil, 'halten', true)) return; } if (H.greiftNeu && darf) { this.greife(H, z); return; } if (!H.neu) return; V.ton();
    if (platz && !(this.boden && !z)) { H.stoss(.25, 12); this.winkel0 = richtung(H.d)[0]; this.maus(H, 'pointerdown', true); const ab = richtung(H.d); let los = false; this.zug = { H, art: 'feld', schritt: () => { const r = richtung(H.d); if (!los && !tafel && Math.hypot(winkel(r[0] - ab[0]), r[1] - ab[1]) < .021) return; los = true; this.maus(H, 'pointermove', true); this.punkt = null; }, los: () => { this.maus(H, 'pointerup', true, !los); } }; return; }
    if (z) { this.tu(H, z, 'druck'); return; } if (this.boden) { H.stoss(.4, 25); V.gang.springe(this.boden.x, this.boden.z); this.boden = null; }
  }
  tu(H, z, taste) { // ausführen; was danach am Zeiger hängt (Tisch, Tafel, Lichtschranke), lässt man mit der Taste wieder los
    const app = this.V.app; H.stoss(.4, 20); taste === 'griff' && z.schieben ? z.schieben() : z.tun(); app.unruhe(); const fest = () => schiebt ? loslassen : tafelGriff() ? tafelLos : !app.messplatz.offen && app.messplatz.greifend() ? lasslos : null; if (!fest() || z === loslassen || z === tafelLos || z === lasslos) return;
    if (schiebt) this.V.schiebe.beginne(H); this.zug = { H, art: 'schieben', taste, schritt: () => { if (!fest()) { this.zug = null; return; } if (schiebt) this.V.schiebe.schritt(H); this.ziel = null; }, los: () => fest()?.tun() };
  }
  greife(H, z) { const G = this.V.griff; this.V.ton(); const a = G.nahe(H); if (a && !a.teil.inhalt) { G.nimm(H, a.teil, 'halten', true); return; } if (z?.teil && !z.teil.fest && !z.teil.inhalt && !lehr.hand && /^nehmen/.test(z.text())) { G.nimm(H, z.teil, 'halten', !!this.treffer && this.treffer.distanceTo(H.p) < .25); return; } if (z && !/^schließen ·/.test(z.text())) this.tu(H, z, 'griff'); } // knapp daneben gegriffen: Der Schrank soll dabei nicht zugehen
  fuehre(n) { const Z = this.zug, H = Z.H, los = Z.nah ? H.nahLos || !H.da : Z.taste === 'griff' ? H.greiftLos || !H.greift : H.los || !H.druck; this.ziel = Z.art === 'feld' || Z.T?.art === 'hinweis' ? this.ziel : null; if (Z.art !== 'tafel') this.verlasse(); this.boden = null; this.V.gang.zeige(this.V.gang.ziel); if (!los) { Z.schritt(Z.nah ? n && n.T === Z.T ? n : null : null); return; } this.zug = null; Z.los(); }
  // Das Hinweisschild hat mehrere Knöpfe. Auf dem Weg dorthin bleibt das Ziel, was es war
  haelt(H) { const T = this.V.hinweis; if (!this.eingefroren || !T?.da || !T.mehr || T.modus !== 'ziel') return false; const p = T.triff(H.strahl); if (!p) return false; const a = 14, w = (T.abstandPx || 40) + 30; if (p.x > -a && p.x < T.b + a && p.y > -a && p.y < T.h + a) return true; return p.x > -60 && p.x < T.b + 60 && p.y > -w && p.y < T.h + w && performance.now() - this.gesehen < 380; }
  // Ist ein Versuchsplatz offen, zählt nur, was zu ihm gehört, wie auf dem Bildschirm
  gehoert(z) { if (!z) return false; const a = this.V.app; return a.geraeteplatz.offen ? z.geraet === a.geraeteplatz.geraet : a.messplatz.offen ? z.versuch === a.messplatz.versuch && !z.platz : a.wellenplatz.offen ? a.kanal.knoepfe.includes(z) : a.drehplatz.offen ? !!(z.dreh || z.stopfen) : false; }
  // ------------------------------------------------------------ Wohin zeigt der Strahl?
  zielAt(strahl, weit = 4.2) { const app = this.V.app; if (schiebt) return loslassen; if (tafelGriff()) return tafelLos; if (!app.messplatz.offen && app.messplatz.greifend()) return lasslos; return this.aufRaum(strahl, weit); }
  aufRaum(strahl, weit) { const app = this.V.app, raum = app.steuerung.raum || 'FLUR'; R.ray.copy(strahl); R.near = 0; R.far = weit; const t = R.intersectObjects(app.griffe.filter(g => g.userData.aktion.raeume.includes(raum)), false)[0], gilt = t && t.distance <= t.object.userData.aktion.reichweite * 1.35 ? t : null, z = lehr.deute(R, gilt); this.treffer = z && !z.ablage && gilt ? gilt.point.clone() : null; return z; }
  // ------------------------------------------------------------ gedachte Maus über dem Bild: für die Versuchsplätze und die Tafel
  maus(H, art, gedrueckt, tipp = false) {
    const [g, n] = richtung(H.d), g0 = gedrueckt ? this.winkel0 : g; let x = innerWidth / 2 - winkel(g - g0) * JE, y = innerHeight / 2 - n * JE; if (art === 'pointerdown') this.ab = [x, y]; if (tipp) [x, y] = this.ab; this.V.strahl = H.strahl; this.V.app.flaeche.dispatchEvent(new PointerEvent(art, { bubbles: true, cancelable: true, view: window, pointerId: 78, pointerType: 'mouse', isPrimary: true, clientX: x, clientY: y, button: 0, buttons: gedrueckt && art !== 'pointerup' ? 1 : 0 }));
  }
  // Beim Tauchgang: links schwimmen, rechts hinauf und hinab, zur Seite drehen. Mit nur einem Controller schwimmt man mit dem, den man hat
  schwimme(h, tafel) { const V = this.V, { x, y } = h.stick, zwei = V.haende.left.da && V.haende.right.da && !V.haende.left.bloss && !V.haende.right.bloss; if (!h.da || h.bloss) return false; if (h.seite === 'left' || !zwei && !tafel) { V.paddel.vor = -y; V.paddel.seit = x; return true; } if (tafel) return false; if (Math.abs(y) > Math.abs(x)) V.paddel.hoch = -y; else V.gang.stick(h, true); return true; }
  stick(h, dt, nah) { const V = this.V, { x, y } = h.stick; if (V.griff.t && V.griff.H === h && Math.abs(x) > .6 && Math.abs(x) > Math.abs(y)) { if (!h.gedreht) { h.gedreht = true; V.griff.wende(-Math.sign(x)); } return; } if (Math.abs(x) < .3) h.gedreht = false; const t = !h.gang?.art && (x || y) && h.da ? (nah ? { T: nah.T, p: nah.p } : this.triffTafel(h)) : null; if (V.taucht && this.schwimme(h, !!t && Math.abs(y) > Math.abs(x) && rollbar(t.T, t.p))) return; if (t && t.T.art !== 'hinweis' && Math.abs(y) > Math.abs(x)) { rolle(t.T, t.p, y, dt); return; } V.gang.stick(h, !V.laeuft || V.app.tour.laeuft || V.app.steuerung.halt && !V.platz.offen || !h.da || this.zug?.art === 'schieben'); }
  verschiebe(H, T, p) { const q0 = new THREE.Quaternion().copy(H.q).invert(), v = T.g.position.clone().sub(H.o).applyQuaternion(q0), V = this.V; V.ton(); T.fest = true; H.stoss(.3, 18); return { H, art: 'tafelort', taste: 'griff', T, schritt: () => { const o = v.clone().applyQuaternion(H.q).add(H.o); if (H.stick.y) v.multiplyScalar(1 - H.stick.y * -.012); T.stelle(o, V.kopf); this.punkt = { p: T.ort(p.x, p.y, new THREE.Vector3(), .002), n: T.g.quaternion }; }, los: () => { V.merkeOrt(T); } }; }
  // ------------------------------------------------------------ Auswahllisten und Tastatur
  helfer = { waehle: (feld, T) => this.oeffne(zu => auswahl(feld, zu), T, 0), schreibe: (feld, T) => this.oeffne(zu => tastatur(feld, zu), T, 1), draussen: () => this.V.app.melde('Das lässt sich nur außerhalb der VR-Ansicht öffnen.', 3200) };
  oeffne(mach, T, unten) { this.schliesse(); const V = this.V, el = mach(() => this.schliesse()), N = new Tafel(el, { art: 'extra', davor: true }); N.ueber = null; N.mutter = T; V.nimmAuf(N); const r = el.getBoundingClientRect(), y = unten ? T.h + r.height * .5 * .62 - 60 : Math.min(T.h / 2, r.height / 2 + 40); const o = T.ort(T.b / 2, y, new THREE.Vector3(), unten ? .1 : .05); N.stelle(o, V.kopf); N.extraFest = true; this.extra.push(N); }
  schliesse() { for (const N of this.extra) { this.V.wirfWeg(N); N.el.remove(); } this.extra.length = 0; }
}
const R = new THREE.Raycaster();
// Möbel schieben: Der Tisch folgt dem Punkt am Boden, auf den die Hand zeigt, und dreht sich mit ihr
export class Schiebe {
  constructor(V) { this.V = V; }
  fuss(H) { const d = H.d, y = Math.min(d.y, -.12), t = Math.min(4, (H.o.y - .35) / -y); return [H.o.x + d.x * t, H.o.z + d.z * t]; }
  beginne(H) { const st = this.V.app.steuerung; this.a = this.fuss(H); this.s = { x: st.x, z: st.z, g: st.gier }; this.x = st.x; this.z = st.z; this.r = richtung(H.d)[0]; }
  durchMich(a, b) { const T = schiebt, m = this.V.ort; if (!T) return false; const d = Math.hypot(T.x - m.x, T.z - m.z), n = Math.hypot(T.x + a - this.x - m.x, T.z + b - this.z - m.z); return n < .72 && n < d; } // der Tisch bleibt vor einem stehen
  schritt(H) { const st = this.V.app.steuerung, l = st.last; if (!l) return; const [x, z] = this.fuss(H), zx = this.s.x + x - this.a[0], zz = this.s.z + z - this.a[1], dx = zx - this.x, dz = zz - this.z, weit = Math.min(Math.hypot(dx, dz), this.V.dt * 2.6), L2 = Math.hypot(dx, dz) || 1, n = Math.ceil(weit / .04), echt = { x: st.x, z: st.z, gier: st.gier }; for (let i = 0; i < n; i++) { const a = this.x + dx / L2 * weit / n, b = this.z + dz / L2 * weit / n; if (this.durchMich(a, b)) break; if (l.passt(a, b)) { this.x = a; this.z = b; } else if (l.passt(a, this.z)) this.x = a; else if (l.passt(this.x, b)) this.z = b; else break; } st.x = this.x; st.z = this.z; st.gier = this.s.g + winkel(richtung(H.d)[0] - this.r) * .5; l.folge(this.V.dt); Object.assign(st, echt); }
}
export { frei };
