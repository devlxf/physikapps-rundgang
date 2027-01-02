// Der Rundgang in der VR-Brille. Wird erst geladen, wenn jemand „In VR ansehen“ drückt (main.js). Räume, Versuche und Bedienfelder
// bleiben dieselben, hier kommt nur dazu, was die Brille anders macht: zwei Augen, zwei Hände, springen statt gehen, schwebende Tafeln.
import * as THREE from 'three';
import { raumBei } from '../plan.js';
import { AUGE } from '../steuerung.js';
import { bodenspiegel } from '../spiegel.js';
import { abGroesse } from '../sichtfeld.js';
import { Buendel } from './buendel.js';
import { tonraum, sprachraum } from '../ton.js';
import * as lehr from '../lehrmittel.js';
import { Hand, Haende } from './eingabe.js';
import { Gang, frei, naechsteFreie, wegFrei, winkel, klemm } from './gehen.js';
import { Griff } from './griff.js';
import { Zeiger, Schiebe } from './zeiger.js';
import { Platz, verbaut } from './platz.js';
import { Tafel, maleTafeln, setzeFang, beendeBeobachtung } from './tafeln.js';
import { vergissStile } from './maler.js';
import { Durchsicht } from './durchsicht.js';

const $ = s => document.querySelector(s), P = new THREE.Vector3(), R = new THREE.Vector3(), E = new THREE.Euler(), NACHT = new THREE.Color('#141b31'), SM = new THREE.Matrix4(), HOCH = new THREE.Vector3(0, 1, 0), DREH = new THREE.Quaternion();
const STUFEN = [[1, 1.1, .6], [.92, 1, 1], [.82, .85, 1], [.72, .7, 1], [.62, .55, 1]]; // Auflösung, Sichtweite auf Kleines, gröberer Rand des Gesichtsfelds (0 bis 1)
const mach = (art, o = {}, ...kinder) => { const e = Object.assign(document.createElement(art), o); e.append(...kinder); return e; };
const REGELN = {
  controller: [['Zeigen und Auslöser', 'benutzen, öffnen, nehmen, auf Tafeln tippen'], ['Greiftaste halten', 'Geräte greifen und tragen, Tische schieben, Tafeln verrücken. Loslassen stellt ab.'], ['Daumenstick nach vorn', 'zielen, beim Loslassen springst du dorthin'], ['Daumenstick zur Seite', 'drehen, auch das Gerät in der Hand'], ['Beim Tauchgang', 'linker Stick: in Blickrichtung schwimmen, rechter Stick: hinauf und hinab'], ['A, B, X oder Y', 'Menü öffnen und schließen']],
  haende: [['Daumen und Zeigefinger', 'zusammenführen: benutzen, öffnen, nehmen'], ['Direkt am Gerät', 'zusammen lassen und tragen, öffnen stellt es ab'], ['Auf den Boden zeigen', 'Finger zusammen: dorthin springen'], ['Tafeln', 'mit dem Zeigefinger antippen'], ['Linke Hand heben', 'dort erscheinen Menü und Drehen']],
};
const regeln = bloss => mach('div', { className: 'vrregeln' }, ...REGELN[bloss ? 'haende' : 'controller'].flatMap(([a, b]) => [mach('b', { textContent: a }), mach('span', { textContent: b })]));

export async function starte(app, sitzung, haupt) {
  await new Promise((ok, nein) => { const l = mach('link', { rel: 'stylesheet', href: new URL('../../css/vr.css', import.meta.url).href, id: 'vrstil', onload: ok, onerror: () => nein(new Error('Die Gestaltung fehlt.')) }); $('#vrstil')?.remove(); document.head.append(l); });
  const V = new Brille(app, sitzung, haupt); try { await V.beginne(); } catch (f) { V.ende(); sitzung.end().catch(() => {}); throw f; } return V;
}

class Brille {
  constructor(app, sitzung, haupt) {
    Object.assign(this, { app, sitzung, haupt, renderer: app.renderer, imBild: false, pannen: 0, kopf: new THREE.Vector3(0, AUGE, 0), gier: 0, neig: 0, ort: { x: 0, z: 0 }, dt: .014, alle: [], nach: new Map(), sichtbar: [], strahl: new THREE.Ray(), reihe: [], nr: 1, gemeldet: null, tourort: null, augen: { b: 1680, h: 1760 }, messung: { bild: 0, mittel: 0 }, paddel: { vor: 0, seit: 0, hoch: 0 } });
    this.haende = { left: new Hand('left'), right: new Hand('right') }; this.bilder = new Haende(); this.gang = new Gang(this); this.griff = new Griff(this); this.zeiger = new Zeiger(this); this.schiebe = new Schiebe(this); this.platz = new Platz(this);
    this.g = new THREE.Group(); this.g.name = 'VR'; this.g.add(this.bilder.g, this.gang.g); this.auge = new THREE.PerspectiveCamera(90, 1, .05, app.kamera.far); this.sehfeld = new THREE.Frustum(); this.buendel = new Buendel(this); this.anfang = 0;
  }
  get laeuft() { return this.haupt.laeuft(); }
  get zimmer() { return !!this.haupt.zimmer; } // Die Brille kann das eigene Zimmer dahinter zeigen (durchsicht.js)
  // Ein Tauchgang ist offen: Man schwimmt selbst durch den Raum, statt davor zu stehen (schwimmt in der Simulation, takt verschiebt uns)
  get taucht() { const G = this.app.grossprojektion; return !!(G?.offen && G.B && G.def?.schwimmt && !this.app.tour.laeuft); }
  // ================================================================ Anfang und Ende
  async beginne() {
    const { renderer, app, sitzung } = this, xr = renderer.xr; sitzung.addEventListener('end', () => this.ende(), { once: true }); this.ausgabe = { tm: renderer.toneMapping };
    xr.enabled = true; xr.cameraAutoUpdate = false; xr.setReferenceSpaceType('local-floor'); xr.setFramebufferScaleFactor(1); await xr.setSession(sitzung); if (this.vorbei) return;
    try { if (sitzung.supportedFrameRates?.length) sitzung.updateTargetFrameRate?.([...sitzung.supportedFrameRates].includes(72) ? 72 : Math.min(...sitzung.supportedFrameRates))?.catch?.(() => {}); } catch { /* dann eben der Takt der Brille */ }
    this.gang.basis = xr.getReferenceSpace(); this.klinkeEin(); app.welt.add(this.g); if (this.zimmer) { this.durch = new Durchsicht(this); this.g.add(this.durch.g); } this.baueTafeln(); for (const [art, an] of [['selectstart', true], ['selectend', false]]) sitzung.addEventListener(art, e => { if (e.inputSource.hand || !e.inputSource.gamepad?.buttons?.length) this.haende[e.inputSource.handedness === 'left' ? 'left' : 'right'].zwickt = an; });
    this.gang.blende = 1; app.vr = this; xr.setAnimationLoop((t, f) => this.bild(t, f)); if (this.laeuft) { this.richteEin(); this.offeneTafel = this.gruss; if (!app.tour.laeuft && !this.platz.offen) app.weiter(); } else if (app.einrichten?.fertig !== false) this.los(); else this.wartet = true;
  }
  los() { this.wartet = false; if (this.laeuft) return; const { app, gang } = this, st = app.steuerung; gang.blende = 1; this.richteEin(); this.haupt.los(false); app.begruessung.starte(); this.gruesst = true; if (gang.raum) { gang.stelle(st.x, st.z, st.gier); this.ort = { x: st.x, z: st.z }; this.gemeldet = null; gang.neu = true; } } // aus dem Warteraum in den Flur
  richteEin() { this.anfang = performance.now(); this.gang.dunkel = 1; } // ein, zwei Sekunden dunkel, solange buendel.js den ersten Raum zusammenfasst
  // Alles, was im Browser und in den Modulen für die Brille anders sein muss. ende() macht es rückgängig
  klinkeEin() {
    const V = this, { app, renderer } = this, st = app.steuerung, zurueck = this.zurueck = []; const fehler = renderer.debug.checkShaderErrors; renderer.debug.checkShaderErrors = false; zurueck.push(() => { renderer.debug.checkShaderErrors = fehler; }); const ersetze = (o, n, w) => { const eigen = Object.getOwnPropertyDescriptor(o, n); Object.defineProperty(o, n, { configurable: true, writable: true, enumerable: true, value: w }); zurueck.push(() => eigen ? Object.defineProperty(o, n, eigen) : delete o[n]); };
    document.documentElement.classList.add('vr'); zurueck.push(() => document.documentElement.classList.remove('vr')); vergissStile();
    // Im Vollbild der Brille ruht der Bildtakt der Seite. Wer darauf wartet, kommt im Takt der Brille dran
    const raf = window.requestAnimationFrame, caf = window.cancelAnimationFrame; ersetze(window, 'requestAnimationFrame', f => { V.reihe.push([V.nr, f]); return -V.nr++; }); ersetze(window, 'cancelAnimationFrame', n => { if (n < 0) V.reihe = V.reihe.filter(q => q[0] !== -n); else caf.call(window, n); }); zurueck.push(() => { for (const [, f] of V.reihe) raf.call(window, f); V.reihe = []; });
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }); ersetze(document, 'hasFocus', () => true); zurueck.push(() => { delete document.hidden; });
    const fange = Element.prototype.setPointerCapture, lass = Element.prototype.releasePointerCapture; ersetze(Element.prototype, 'setPointerCapture', function (id) { if (id === 77) setzeFang(this); else if (id !== 78) fange.call(this, id); }); ersetze(Element.prototype, 'releasePointerCapture', function (id) { if (id !== 77 && id !== 78) lass.call(this, id); });
    const ausKamera = THREE.Raycaster.prototype.setFromCamera; ersetze(THREE.Raycaster.prototype, 'setFromCamera', function (p, k) { if (k === app.kamera) { this.ray.copy(V.strahl); this.camera = k; } else ausKamera.call(this, p, k); });
    ersetze(app, 'zielAt', () => V.zeiger.ziel); ersetze(window, 'open', () => { app.melde('Das lässt sich nur außerhalb der VR-Ansicht öffnen.', 3200); return null; });
    // Nebenher gezeichnete Bilder (Spiegelungen, Vorbereitung der Grafikkarte) gehören nicht in die Brille
    const zeichne = renderer.render; ersetze(renderer, 'render', (s, k) => { if (V.zeichnet) return zeichne.call(renderer, s, k); const an = renderer.xr.enabled; renderer.xr.enabled = false; try { zeichne.call(renderer, s, k); } finally { renderer.xr.enabled = an; } });
    const fang = st.ohneFang; ersetze(st, 'schritt', () => {}); st.ohneFang = true; document.exitPointerLock?.(); st.setzePause(false); st.taste = {}; zurueck.push(() => { st.ohneFang = fang; }); this.spiegel = bodenspiegel.an.value; bodenspiegel.an.value = 0; zurueck.push(() => { bodenspiegel.an.value = this.spiegel; });
  }
  ende() {
    if (this.vorbei) return; this.vorbei = true; const { app, renderer } = this, xr = renderer.xr; xr.setAnimationLoop(null); xr.enabled = false; xr.cameraAutoUpdate = true; if (!this.zurueck) return; const st = app.steuerung;
    if (lehr.hand) lehr.legeZurueck(); this.zeiger.schliesse(); for (const T of [...this.alle]) this.wirfWeg(T); this.waechter?.disconnect(); for (const [el, eltern, vor] of (this.umzug || []).reverse()) eltern.insertBefore(el, vor?.parentNode === eltern ? vor : null); for (const e of this.eigene || []) e.remove(); beendeBeobachtung(); this.bilder.weg(); this.gang.weg(); this.buendel.weg(); this.durch?.weg(); this.g.removeFromParent(); this.pfeil?.geometry.dispose(); this.pfeil?.material.dispose();
    for (const f of this.zurueck.reverse()) f(); $('#vrstil')?.remove(); vergissStile(); app.vr = null; st.auge = AUGE + st.stufe; if (!frei(st.x, st.z)) st.befreie(); const k = app.kamera; k.zoom = 1; k.clearViewOffset(); k.near = .06; k.updateProjectionMatrix(); this.haupt.groesse(); app.traege(); if (this.ausgesetzt) requestAnimationFrame(this.haupt.schleife); // der alte Aufruf ist schon verbraucht
    if (this.laeuft) { st.schritt(0); app.weiter(); app.beiHand?.(); } app.unruhe(1500);
  }
  // ================================================================ Jedes Bild der Brille
  bild(t, frame) { // Ein Fehler in einem Versuch darf die Brille nicht einfrieren lassen: melden und mit dem nächsten Bild weitermachen
    try { this.bild2(t, frame); this.pannen = 0; } catch (e) { if (!this.pannen) console.error(e); this.imBild = this.zeichnet = false; if (++this.pannen > 200 && !this.vorbei) { this.pannen = 0; this.sitzung.end().catch(() => {}); } }
  }
  bild2(t, frame) {
    if (this.vorbei) return; const t0 = performance.now(), G = this.gang; this.frame = frame; this.zielflaeche = this.renderer.getRenderTarget(); if (!G.lies(frame)) return;
    if (!G.raum) { const st = this.app.steuerung; if (G.roh.y < 1.3) G.sitz = AUGE - G.roh.y; this.laeuft ? G.stelle(st.x, st.z, st.gier) : G.stelle(300, 300, 0); this.ort = { x: st.x, z: st.z }; G.neu = true; }
    this.lies(); this.halteTakt(t); const l = this.reihe; this.reihe = []; for (const [, f] of l) try { f(t); } catch (e) { console.error(e); }
    this.imBild = true; try { this.haupt.schleife(t); } finally { this.imBild = false; } const d = performance.now() - t0; this.messung.bild = d; this.messung.mittel += (d - this.messung.mittel) * .05;
  }
  // Kommt die Brille nicht hinterher, wird das Bild gröber und die Sicht auf Kleinteile kürzer. Läuft es lange rund, geht es eine Stufe zurück
  halteTakt(t) {
    const d = t - (this.letztes || t), G = this.guete ||= { stufe: 0, mittel: 0, zu: 0, gut: 0, geduld: 12 }, soll = 1000 / (this.sitzung.frameRate || 72); this.letztes = t; if (!(d > 0) || d > 120 || !this.laeuft || this.anfang) return; G.mittel = G.mittel ? G.mittel + (d - G.mittel) * .04 : d;
    if (G.mittel > soll * 1.16) { G.gut = 0; G.zu += d / 1000; } else { G.zu = Math.max(0, G.zu - d / 500); G.gut += d / 1000; } if (G.zu > 1.4 && G.stufe < STUFEN.length - 1) { G.stufe++; G.zu = G.gut = 0; G.mittel = soll; } else if (G.gut > G.geduld && G.stufe) { G.stufe--; G.gut = 0; G.zu = .6; G.geduld = Math.min(240, G.geduld * 2); }
    const [fein, weit, rand] = STUFEN[G.stufe]; this.buendel.naehe = weit; for (const v of this.ansichten || []) v.requestViewportScale?.(Math.min(fein, v.recommendedViewportScale || 1)); if (this.randschaerfe !== rand) this.renderer.xr.setFoveation(this.randschaerfe = rand);
  }
  lies() { // Lage von Kopf und Händen in der Welt
    const { frame, gang } = this, v = frame.getViewerPose(gang.raum); if (!v) return; const { position: p, orientation: q } = v.transform; this.kopf.set(p.x, p.y, p.z); const K = this.app.kamera; K.position.copy(this.kopf); K.quaternion.set(q.x, q.y, q.z, q.w); E.setFromQuaternion(K.quaternion, 'YXZ'); this.gier = E.y; this.neig = E.x; K.updateMatrixWorld(); this.ansichten = v.views; gang.neu = false;
    for (const s of ['left', 'right']) this.haende[s].quelle = null; for (const s of this.sitzung.inputSources) { if (s.targetRayMode === 'screen') continue; const H = this.haende[s.handedness === 'left' ? 'left' : 'right']; if (!H.quelle || s.gamepad?.buttons?.length) H.quelle = s; } for (const s of ['left', 'right']) this.haende[s].lies(frame, gang.raum);
  }
  neueLage() { if (!this.gang.neu) return; const { kopf, frame, gang } = this, v = frame.getViewerPose(gang.raum); if (!v) return; const { position: p, orientation: q } = v.transform; kopf.set(p.x, p.y, p.z); const K = this.app.kamera; K.position.copy(kopf); K.quaternion.set(q.x, q.y, q.z, q.w); E.setFromQuaternion(K.quaternion, 'YXZ'); this.gier = E.y; this.neig = E.x; K.updateMatrixWorld(); gang.neu = false; this.ort = { x: kopf.x, z: kopf.z }; for (const s of ['left', 'right']) this.haende[s].setzeUm?.(frame, gang.raum); this.gesprungen = true; }
  // Aus der Bildschleife in main.js: statt Gehen und Platzkameras
  bewege(dt) {
    this.dt = dt; const { app, gang, kopf } = this, st = app.steuerung, m = this.gemeldet, tour = app.tour.laeuft; this.gesprungen = false;
    if (!tour) { this.tourort = null; if (m && (Math.abs(st.x - m.x) + Math.abs(st.z - m.z) > .003 || Math.abs(winkel(st.gier - m.g)) > .003)) { gang.springe(st.x, st.z, st.gier); this.platz.versetzt = true; } } else this.folgeTour(st); // die App hat uns irgendwo hingestellt
    this.tauche(); this.platz.schritt(dt); gang.schritt(dt); this.neueLage(); let wand = false;
    if (!gang.warte || gang.warte.x === undefined) { const da = raumBei(kopf.x, kopf.z); if (da && (tour || wegFrei(this.ort.x, this.ort.z, kopf.x, kopf.z))) this.ort = { x: kopf.x, z: kopf.z }; else wand = true; if (!tour) Object.assign(st, { x: this.ort.x, z: this.ort.z, gier: this.gier, neig: this.neig }); } else if (!tour) Object.assign(st, { x: gang.warte.x, z: gang.warte.z, gier: gang.warte.g ?? this.gier });
    this.gemeldet = { x: st.x, z: st.z, g: st.gier }; st.auge = AUGE + st.stufe; const zu = $('#schwarz').classList.contains('an') || wand || !!this.anfang; gang.dunkel = klemm(gang.dunkel + (zu ? dt : -dt) / .2, 0, 1);
    this.zeiger.schritt(dt); this.strahl.copy(this.zeiger.H.strahl); this.griff.schritt(); this.wache(dt); this.lege(dt);
  }
  // Augen an eine Stelle im Raum bringen, auch in der Höhe
  stelleAuge(p, g = null) { const G = this.gang; G.tauch = p.y - G.roh.y - G.hoch - G.sitz; G.springe(p.x, p.z, g); }
  tauche() {
    const G = this.gang, an = this.taucht, q = this.rahmen; Object.assign(this.paddel, { vor: 0, seit: 0, hoch: 0 }); if (an !== this.tauchte) { this.tauchte = an; this.rahmen = null; if (an) this.platz.versetzt = true; }
    if (!an) { if (G.tauch) { G.tauch = 0; if (!G.warte) { const o = naechsteFreie(this.kopf.x, this.kopf.z, 2); G.springe(...(o || [this.ort.x, this.ort.z])); } if (this.platz.offen) this.platz.versetzt = true; } return; }
    // Was vor einem schwebt, schwimmt mit, als säße man in einer Kapsel
    if (!q) { if (!G.warte) this.rahmen = { t: G.t.clone(), w: G.w }; return; } if (q.w === G.w && q.t.equals(G.t)) return;
    for (const T of this.alle) if (T.da && !T.leine && T !== this.arm) { T.g.position.sub(q.t).applyAxisAngle(HOCH, G.w - q.w).add(G.t); T.g.quaternion.premultiply(DREH.setFromAxisAngle(HOCH, G.w - q.w)); T.g.updateMatrixWorld(true); } q.t.copy(G.t); q.w = G.w;
  }
  // Die Tour läuft weiter wie immer, wir rücken in Sprüngen nach. An kleinen Dingen steht man näher, statt das Bild zu vergrößern
  folgeTour(st) {
    const { gang, app } = this, W = app.tour.halt; let x = st.x, z = st.z, g = st.gier; if (W?.blick) { const dx = W.p[0] - W.blick[0], dz = W.p[1] - W.blick[2], d = Math.hypot(dx, dz) || 1; for (let q = Math.max(.75, d / (W.nah || 1)); q <= d; q += .08) { const a = W.blick[0] + dx / d * q, b = W.blick[2] + dz / d * q; if (frei(a, b) && raumBei(a, b) === raumBei(W.p[0], W.p[1])) { x = a; z = b; break; } } g = Math.atan2(x - W.blick[0], z - W.blick[2]); }
    const o = this.tourort, d = o ? Math.hypot(x - o.x, z - o.z) : 9; if (gang.warte || d < (W ? .3 : 2)) return; gang.springe(x, z, !o || Math.abs(winkel(g - this.gier)) > .45 ? g : null); this.tourort = { x, z };
  }
  wache(dt) { this.ruhe = (this.ruhe || 0) + dt; if (this.ruhe > 15) { this.ruhe = 0; if (!this.altkopf || this.altkopf.distanceTo(this.kopf) > .01) window.dispatchEvent(new PointerEvent('pointermove', { pointerId: 79 })); this.altkopf = this.kopf.clone(); } } // Wer sich umsieht, ist noch da (escape.js)
  vorschau(T, punkte, farbe, text) { // Lineal, Geodreieck und Zirkel: die Hilfslinie, solange man zieht
    if (this.linie) { this.linie.removeFromParent(); this.linie.geometry.dispose(); this.linie.material.dispose(); this.linie = null; } if (!T) return; const k = new THREE.CatmullRomCurve3(punkte.map(q => new THREE.Vector3(...q)), false, 'catmullrom', 0); this.linie = new THREE.Mesh(new THREE.TubeGeometry(k, punkte.length > 3 ? 64 : 24, .003, 5), new THREE.MeshBasicMaterial({ color: farbe, toneMapped: false })); this.linie.frustumCulled = false; T.g.add(this.linie); if (text !== this.massText) { this.massText = text; this.app.melde(text, 1600); }
  }
  inDerHand(t, p, q) { this.griff.lage(t, p, q); }
  zielAuf(strahl, weit) { const t = this.zeiger.treffer, z = this.zeiger.aufRaum(strahl, weit); this.zeiger.treffer = t; return z; }
  ton() { tonraum() || sprachraum(); }
  augenhoehe() { return this.gang.roh.y + this.gang.hoch + this.gang.sitz + this.gang.tauch; }
  // ---------------------------------------------------------------- Bild
  vorBild() {
    if (!this.laeuft) { this.platzlos(); } const K = this.app.kamera, n = K.near; let l = 0, r = 0, o = 0, u = 0; for (const v of this.ansichten) { const m = v.projectionMatrix; l = Math.min(l, (m[8] - 1) / m[0]); r = Math.max(r, (m[8] + 1) / m[0]); o = Math.max(o, (m[9] + 1) / m[5]); u = Math.min(u, (m[9] - 1) / m[5]); }
    K.position.copy(this.kopf); K.fov = (Math.atan(o) - Math.atan(u)) * 180 / Math.PI; K.aspect = (r - l) / (o - u); K.projectionMatrix.makePerspective(l * n * 1.04, r * n * 1.04, o * n * 1.04, u * n * 1.04, n, K.far, K.coordinateSystem, K.reversedDepth); K.projectionMatrixInverse.copy(K.projectionMatrix).invert(); K.updateMatrixWorld(); this.hoch = o - u;
    const Z = this.zeiger; for (const s of ['left', 'right']) { const H = this.haende[s]; this.bilder.zeige(H, this.kopf, H === Z.H ? Z.punkt : null, H === Z.H); }
  }
  platzlos() { this.gang.schritt(.014); this.neueLage(); this.gesprungen = false; this.zeiger.schritt(.014); this.strahl.copy(this.zeiger.H.strahl); this.lege(.014); if (this.wartet) { const e = this.app.einrichten; $('#vrbalken').style.setProperty('--teil', getComputedStyle($('#richten')).getPropertyValue('--teil') || '0%'); if (e.fertig) this.los(); } } // noch im dunklen Warteraum
  zeichne() {
    const { renderer, app } = this, xr = renderer.xr; if (!this.laeuft) app.welt.background = NACHT; this.durch?.vorBild(app.steuerung.raum); maleTafeln(this.alle, performance.now(), 2.5); xr.updateCamera(this.auge); const k = xr.getCamera().cameras[0]?.viewport; if (k?.w) this.augen.h = k.w; this.sehfeld.setFromProjectionMatrix(SM.multiplyMatrices(app.kamera.projectionMatrix, app.kamera.matrixWorldInverse)); const B = this.buendel, raum = app.steuerung.raum; if (this.laeuft) { const seit = performance.now() - this.anfang; if (this.anfang && (seit > 3500 || seit > 600 && B.fertig)) this.anfang = 0; B.pruefe(raum); B.baue(this.anfang ? 14 : 2.5); } abGroesse(app.kamera, 1760, this.laeuft ? 2.6 / B.naehe : 0); bodenspiegel.an.value = 0; renderer.setRenderTarget(this.zielflaeche); const weg = this.laeuft ? [] : app.welt.children.filter(c => c !== this.g && c.visible && !c.isLight); for (const c of weg) c.visible = false; /* im Warteraum sieht man nur die Tafel */
    this.zeichnet = true; if (this.laeuft) B.vor(raum, this.kopf); try { renderer.render(app.welt, app.kamera); } finally { this.zeichnet = false; if (this.laeuft) B.nach(); for (const c of weg) c.visible = true; }
  }
  // ================================================================ Tafeln
  tafel(s) { return this.nach.get(s); }
  nimmAuf(T) { T.da = true; T.messe(); this.alle.push(T); this.g.add(T.g); return T; }
  wirfWeg(T) { const i = this.alle.indexOf(T); if (i >= 0) this.alle.splice(i, 1); this.sichtbar = this.sichtbar.filter(q => q !== T); if (this.zeiger.T === T) this.zeiger.T = null; if (this.zeiger.zug?.T === T) this.zeiger.zug = null; T.weg(); }
  merkeOrt(T) { T.fest = true; }
  baueTafeln() {
    const { app } = this, zahl = s => document.querySelector(s), dazu = (s, o, wenn) => { const T = new Tafel(zahl(s), o); T.wenn = wenn || (() => !T.el.hidden); this.nach.set(s, T); this.alle.push(T); this.g.add(T.g); return T; }; this.umzug = []; this.eigene = []; const ziehUm = (el, ziel) => { this.umzug.push([el, el.parentNode, el.nextSibling]); ziel.append(el); };
    // eigene Tafeln: Menü, Begrüßung, Knöpfe am Arm
    const knopf = (textContent, onclick, o = {}) => mach('button', { textContent, onclick, ...o }), menue = this.menueTafel = mach('section', { id: 'vrmenue', className: 'vrfenster', hidden: true }), kopf = mach('header', {}, mach('h2', { textContent: 'Menü' })), unten = mach('div', { className: 'unten' }); ziehUm(zahl('#toene'), kopf); kopf.append(knopf('✕', () => this.menue(false), { className: 'zu' })); menue.append(kopf); ziehUm(zahl('#leiste'), menue);
    this.sitzknopf = knopf('', () => { this.gang.sitz = this.gang.sitz ? 0 : Math.max(.15, AUGE - this.gang.roh.y); this.gang.springe(this.ort.x, this.ort.z); this.menue(false); }); unten.append(knopf('↺ Nach links drehen', () => this.gang.drehe(1)), knopf('↻ Nach rechts drehen', () => this.gang.drehe(-1)), this.sitzknopf, knopf('So geht es', () => { this.menue(false); this.offeneTafel = this.gruss; this.gruss.fest = false; this.gruss.lage = undefined; }), knopf('VR beenden', () => this.sitzung.end(), { id: 'vrende' })); if (this.zimmer) menue.append(this.blick()); menue.append(unten); // auf dem Bildschirm gibt es die Knöpfe nur, wenn kein Versuch offen ist. In der Brille packt man ihn vorher weg
    const leiste = menue.querySelector('#leiste'), vorWahl = e => { const b = e.target.closest('button'); if (b && this.platz.offen && !['hilfe', 'versuche', 'aufraeumen'].includes(b.dataset.tun)) this.platz.schliesse(); }, nachWahl = e => { if (e.target.closest('button')) this.menue(false); }; leiste.addEventListener('click', vorWahl, true); leiste.addEventListener('click', nachWahl); this.zurueck.push(() => { leiste.removeEventListener('click', vorWahl, true); leiste.removeEventListener('click', nachWahl); });
    this.regeln = mach('div'); const gruss = mach('section', { id: 'vrgruss', className: 'vrfenster' }, mach('header', {}, mach('h2', { textContent: 'So geht es in der Brille' })), this.regeln, this.wartezeile = mach('p', { textContent: 'Die Versuche werden noch aufgebaut. Gleich geht es los.' }), mach('div', { id: 'vrbalken' }), mach('div', { className: 'knoepfe' }, this.weiter = knopf('Los geht es', () => { if (this.wartet) this.los(); this.offeneTafel = null; }, { className: 'haupt' }))); const arm = mach('div', { id: 'vrarm', className: 'vrfenster' }, knopf('↺', () => this.gang.drehe(1)), knopf('☰', () => this.menue()), knopf('↻', () => this.gang.drehe(-1)));
    for (const e of [menue, gruss, arm]) { document.body.append(e); this.eigene.push(e); }
    const spiel = () => this.laeuft; for (const s of ['#geraet', '#platz', '#wellen', '#scheibe']) dazu(s, { art: 'feld' }); dazu('#tafelleiste', { art: 'feld' });
    const L = (s, leine, wenn, o = {}) => dazu(s, { art: 'feld', leine, ...o }, wenn && (() => spiel() && wenn())); L('#fuehrung', { g: 0, y: -.66, d: 1.1, spiel: .6 }, () => !zahl('#fuehrung').hidden); L('#auftrag', { g: .62, y: -.12, d: 1.05, spiel: .7 }, () => !zahl('#auftrag').hidden); L('#gruss', { g: 0, y: -.42, d: 1.3, spiel: .6 }, () => !!zahl('#gruss').textContent); L('#hoerweg', { g: 0, y: -.45, d: 1, spiel: .5 }, () => !zahl('#hoerweg').hidden); L('#meldung', { g: 0, y: .06, d: 1, spiel: .5 }, () => !zahl('#meldung').hidden, { art: 'still', davor: true });
    this.hinweis = dazu('#hinweis', { art: 'hinweis', davor: true }, () => this.hinweisOffen()); this.hinweis.leine = { g: 0, y: -.5, d: .85, spiel: .5 }; for (const d of document.querySelectorAll('dialog')) dazu('#' + d.id, { art: 'dialog' }, () => d.open).vorn = true; const M = dazu('#vrmenue', { art: 'menue', davor: false }); M.vorn = true; this.gruss = dazu('#vrgruss', { art: 'dialog' }, () => this.wartet || this.offeneTafel === this.gruss && !this.gruesst); this.gruss.vorn = true; this.arm = dazu('#vrarm', { art: 'menue' }, () => this.armOffen()); this.arm.hand = 'left';
    this.pfeil = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([[0, .05], [.06, 0], [0, -.05], [.022, 0]].map(q => new THREE.Vector2(...q)))), new THREE.MeshBasicMaterial({ color: '#56b7e0', transparent: true, depthTest: false, side: THREE.DoubleSide, toneMapped: false })); this.pfeil.renderOrder = 1980; this.pfeil.visible = false; this.g.add(this.pfeil);
    // Das Gesichtsfeld eines Okulars hängt sich erst beim Blick hindurch ins Dokument
    const okulare = () => { for (const T of this.alle.filter(T => T.okular && !T.el.isConnected)) this.wirfWeg(T); for (const c of document.querySelectorAll('body > canvas:not(#bild, #vorschau, #amfinger)')) if (!this.alle.some(T => T.el === c)) { c.style.setProperty('width', '680px', 'important'); c.style.setProperty('height', '680px', 'important'); const T = new Tafel(c, { art: 'feld', mass: .00085 }); T.okular = T.vorn = true; T.wenn = () => c.isConnected; this.alle.push(T); this.g.add(T.g); } }; this.waechter = new MutationObserver(okulare); this.waechter.observe(document.body, { childList: true }); okulare(); this.zeigeRegeln();
  }
  // Im Menü: wie viel vom eigenen Zimmer zu sehen ist. Anfangs 0 %
  blick() {
    const D = this.durch, zahl = mach('output'), schieb = mach('input', { type: 'range', id: 'arblick', min: 0, max: 100, step: 5, value: Math.round(D.wand * 100) }), boden = mach('button', { id: 'arboden', textContent: 'Boden auch' }), zeige = () => { zahl.textContent = schieb.value + ' %'; boden.setAttribute('aria-pressed', D.boden); };
    schieb.addEventListener('input', () => { D.setze({ wand: schieb.value / 100 }); zeige(); }); boden.onclick = () => { D.setze({ boden: !D.boden }); zeige(); }; zeige(); return mach('div', { id: 'ardurch' }, mach('label', { htmlFor: 'arblick', textContent: 'Wände und Decke durchsichtig' }), zahl, schieb, boden);
  }
  zeigeRegeln() { const b = this.haende.right.bloss || this.haende.left.bloss; if (this.mitHaenden === b) return; this.mitHaenden = b; this.regeln.replaceChildren(regeln(b)); const h = $('#hilfe .tabelle'); $('#hilfe .vrregeln')?.remove(); const n = regeln(b); h.before(n); this.eigene.push(n); }
  modal() { return this.sichtbar.find(T => T.art === 'dialog' && T.el.tagName === 'DIALOG') || null; }
  menue(an = this.menueTafel.hidden) { const d = document.querySelector('dialog[open]'); if (this.zeiger.extra.length) { this.zeiger.schliesse(); return; } if (an && d) { d.close(); return; } if (an && this.offeneTafel && !this.wartet) { this.offeneTafel = null; } if (!this.laeuft) return; this.sitzknopf.textContent = this.gang.sitz ? 'Im Stehen' : 'Im Sitzen'; this.menueTafel.hidden = !an; }
  armOffen() { const H = this.haende.left, g = H.bloss && H.da && H.gelenke.get('wrist'); if (!g?.da || !this.laeuft) return this.armda = false; P.subVectors(g.p, this.kopf); const l = P.length(), tief = Math.asin(klemm(P.y / l, -1, 1)) - this.neig, seite = winkel(Math.atan2(-P.x, -P.z) - this.gier), nah = this.armda ? 1.25 : 1; return this.armda = l < .62 * nah && Math.abs(seite) < .6 * nah && Math.abs(tief) < .5 * nah; }
  hinweisOffen() {
    const h = this.hinweis?.el || $('#hinweis'), b = document.body.classList; if (!this.laeuft || h.hidden || this.app.tour.laeuft || b.contains('malt') || b.contains('blackout') || this.modal() || this.zeiger.zug && this.zeiger.T !== this.hinweis && !this.zeiger.haelt(this.zeiger.H)) return false; const platz = b.contains('platz'), T = this.hinweis; h.classList.toggle('antafel', !!this.zeiger.ziel?.tafel); let n = 0, mehr = 0; for (const q of h.children) { if (q.hidden || q.id === 'ansehen' || q.id === 'drehen' || q.id === 'versuch' && h.classList.contains('antafel')) continue; if (platz && q.id !== 'tun') continue; n++; if (q.id !== 'tun' && q.id !== 'traegt') mehr++; } if (T) { const lang = lehr.hand || T.da && (T.lang || performance.now() - (T.seit || 0) > 550); T.lang = lang && mehr > 0; h.classList.toggle('kurz', !lang); T.mehr = T.lang; T.modus = lehr.hand ? 'hand' : 'ziel'; if (T.modus === 'ziel' && !this.zeiger.treffer && !this.zeiger.eingefroren) return false; if (T.modus === 'hand' && !mehr) return false; } return n > 0;
  }
  lege(dt) { // wo jede Tafel schwebt
    const { kopf, zeiger } = this; this.zeigeRegeln(); if (this.gruesst && this.laeuft && !this.app.begruessung.aktiv) { this.gruesst = false; if (!this.app.tour.laeuft) this.offeneTafel = this.gruss; } this.wartezeile.hidden = !this.wartet; $('#vrbalken').hidden = !this.wartet; const w = this.wartet ? 'Jetzt schon los' : 'Los geht es'; if (this.weiter.textContent !== w) this.weiter.textContent = w;
    if (zeiger.extra.some(T => T.mutter && !T.mutter.da)) zeiger.schliesse(); this.takt = (this.takt || 0) + 1; const l = []; for (const T of this.alle) {
      const an = T.art === 'extra' || T.wenn(); if (an !== T.da || an && !T.war) { T.da = T.war = an; if (an) { T.schmutz = T.eilig = true; T.messe(); if (!T.extraFest) { T.fest = T.fest && T.art === 'feld' && !T.leine; T.lage = undefined; } } else { T.g.visible = false; if (!T.leine) T.fest = false; if (zeiger.T === T) zeiger.verlasse(); } } if (!an) continue; l.push(T); if (this.takt % 12 === 0) T.pruefeMass();
      if (this.gesprungen && (T.leine || T.vorn && !this.taucht)) { T.fest = false; T.lage = undefined; } if (T === this.hinweis && T.modus === 'ziel') this.legeHinweis(T); else if (T === this.arm) { const g = this.haende.left.gelenke.get('wrist').p; T.stelle(P.set(g.x, g.y + .105, g.z), kopf); } else if (!T.fest && !T.extraFest) { if (T.leine) { T.g.scale.setScalar(1); this.folge(T, T.leine, dt); } else if (T.vorn && T.lage === undefined) this.legeVor(T); } T.g.visible = T.gemalt;
    }
    this.sichtbar = l; for (const T of l) T.nahe = T.g.position.distanceTo(kopf) - (T.davor ? 5 : 0) - (T.art === 'extra' ? 9 : 0); [...l].sort((a, b) => b.nahe - a.nahe).forEach((T, i) => T.ordne(1000 + i * 4)); const t = this.app.tour, q = t.laeuft && !t.stand.fertig && !this.app.begruessung.aktiv ? winkel(this.app.steuerung.gier - this.gier) : 0; this.pfeil.visible = Math.abs(q) > .75 && !this.gang.warte; if (this.pfeil.visible) { const s = Math.sign(q); this.pfeil.position.set(kopf.x - Math.sin(this.gier + s * .3) * .9, kopf.y - .12, kopf.z - Math.cos(this.gier + s * .3) * .9); this.pfeil.lookAt(kopf); this.pfeil.scale.set(-s, 1, 1); }
  }
  legeVor(T) { // gerade voraus, so weit weg, dass man sie ganz sieht
    const M = T.okular && this.platz.M; T.lage = M ? Math.atan2(this.kopf.x - M.x, this.kopf.z - M.z) : this.gier; const gier = T.lage; T.messe(); const b = T.b * T.mass, h = T.h * T.mass, d = T.okular ? .7 : klemm(Math.max(b * .95, h), .72, 1.15), auge = this.augenhoehe(), tief = .1 + (T.art === 'menue' ? .12 : 0), kisten = this.laeuft ? lehr.hindernisse(this.app.steuerung.raum) : []; let k = 1;
    // Steht dort etwas, kommt die Tafel näher und wird im selben Maß kleiner. So sieht sie gleich groß aus
    const y = k => Math.max(h * k / 2 + .12, auge - tief * k), steckt = k => { const s = Math.sin(gier), c = Math.cos(gier); for (const i of [-.5, 0, .5]) for (const j of [-.5, 0, .5]) if (verbaut(this.kopf.x - s * d * k + c * b * k * i, y(k) + h * k * j, this.kopf.z - c * d * k - s * b * k * i, this.app.steuerung.raum, kisten)) return true; return false; }; if (this.laeuft) while (k > .5 && steckt(k)) k -= .1;
    T.g.scale.setScalar(k); T.stelle(P.set(this.kopf.x - Math.sin(gier) * d * k, y(k), this.kopf.z - Math.cos(gier) * d * k), R.set(this.kopf.x, auge, this.kopf.z));
  }
  folge(T, L, dt) { // hängt an einer langen Leine: bleibt stehen, bis man sich deutlich wegdreht
    if (T.lage === undefined) { T.lage = this.gier; (T.mitte ||= new THREE.Vector3()).copy(this.kopf); } const ab = winkel(this.gier - T.lage), weg = Math.hypot(this.kopf.x - T.mitte.x, this.kopf.z - T.mitte.z) + Math.abs(this.kopf.y - T.mitte.y); if (Math.abs(ab) > L.spiel || weg > .22) T.zieht = true; if (T.zieht) { const k = 1 - Math.exp(-dt * 5); T.lage += ab * k; T.mitte.lerp(this.kopf, k); if (Math.abs(ab) < .05 && weg < .03) T.zieht = false; } const g = T.lage + L.g; T.stelle(P.set(T.mitte.x - Math.sin(g) * L.d, T.mitte.y + L.y, T.mitte.z - Math.cos(g) * L.d), T.mitte);
  }
  legeHinweis(T) { // über dem, worauf man zeigt: Der Strahl kommt von unten aus der Hand und läuft so nicht durch das Schild
    const Z = this.zeiger, p = Z.treffer; if (!p && T.an) return; if (!p) return; if (T.an && T.zielAlt === Z.ziel && T.an.distanceTo(p) < .4 && T.hAlt === T.h) return; if (T.zielAlt !== Z.ziel) { T.seit = performance.now(); T.lang = false; } (T.an ||= new THREE.Vector3()).copy(p); T.zielAlt = Z.ziel; T.hAlt = T.h; const d = p.distanceTo(this.kopf), s = klemm(d * .92, .5, 3.2), h = T.h * T.mass * s; T.abstandPx = 46; T.g.scale.setScalar(s); P.subVectors(this.kopf, p).multiplyScalar(.14).add(p); P.y += h / 2 + T.abstandPx * T.mass * s; T.stelle(P, this.kopf);
  }
}
