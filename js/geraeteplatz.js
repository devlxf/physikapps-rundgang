// Versuchsplatz für einzelne Geräte (Vakuumpumpe, Elektronenstrahlröhre, Motor
// mit Handkurbel): feste Ansicht mit freiem Mauszeiger, daneben ein Bedienfeld,
// das sich aus der Beschreibung des Geräts aufbaut.
//
// Ein Gerät G beschreibt sich so:
//   titel, knopf      Überschrift; Text des Knopfs V im Rundgang
//   raum              Name des Raums, in dem es gerade steht
//   blick(abstand)    { mitte: Vector3, w: Drehung, a, b: Blickwinkel, breite: Meter im Bild, von, bis: Abstand };
//                     mit auge: Vector3 steht die Kamera dort und schaut sich nur um
//                     raum: Die Kamera ist in diesem Raum statt in G.raum; deckel(Ort): höher darf sie dort nicht stehen
//   felder            Liste aus regler, knoepfe, wahl, liste, werte, bild (siehe baue)
//   tipp()            ein Satz, was als Nächstes dran ist
//   wissen            HTML-Listenpunkte „Was sich untersuchen lässt“
//   tasten            { KeyM: { tun, text } }; leer(an): Leertaste gedrückt oder losgelassen
//   taste(code, an)   Taste gedrückt oder losgelassen; true: war gemeint, sonst gilt die übliche Belegung ('' beim Verlassen)
//   greift(strahl)    beginnt das Ziehen an einem Teil: gibt { zieh(strahl), lass() } zurück
//                     Einzelne Griffe bringen das als aktion.fasse(strahl) selbst mit (ziehgriff in versuchsaufbau.js); ein kurzer Klick tut dort das Übliche
//   geoeffnet(), geschlossen()   beim Betreten und Verlassen
// Griffe am Gerät tragen userData.aktion.geraet = G.
import * as THREE from 'three';
import { bedieneOkular } from './okular.js';
import { RAEUME } from './plan.js';
import * as lehr from './lehrmittel.js';

const $ = s => document.querySelector(s), klemm = (x, a, b) => Math.min(b, Math.max(a, x)), HOCH = new THREE.Vector3(0, 1, 0);
let app = null, G = null, offen = false, k = 0, zeiger = null, zieht = null, griff = null, male = [], letzter = null; const finger = new Map(), sicht = { a: 0, b: 0, d: 1.3 };
export const geraeteplatz = { get offen() { return offen; }, get geraet() { return offen ? G : null; }, oeffne, schliesse, ziel, kamera, schritt, passe, neu, strahl: (x, y) => strahlBei(x, y) }; // passe: Abstand neu wählen, wenn sich blick() geändert hat; mit true auch die Blickrichtung; neu: Bedienfeld neu aufbauen, weil sich die Felder geändert haben

// ---------------------------------------------------------------- Bedienfeld
const el = (art, o = {}, ...kinder) => { const n = Object.assign(document.createElement(art), o); n.append(...kinder); return n; }, setze = (n, t) => { if (n.textContent !== t) n.textContent = t; };
const FELD = {
  // { name, min, max, stufe, lies(), stelle(v), text(v), fest() }
  regler(f, i) {
    const id = 'gr' + i, r = el('input', { type: 'range', id, min: f.min, max: f.max, step: f.stufe }), a = el('output'), um = n => f.stelle(klemm(Math.round((f.lies() + n * (f.sprung || f.stufe)) / f.stufe) * f.stufe, f.min, f.max)), n0 = f.name.replace('_', ' '), m = el('button', { textContent: '−', ariaLabel: n0 + ' verringern' }), p = el('button', { textContent: '+', ariaLabel: n0 + ' erhöhen' }), l = el('label', { htmlFor: id, innerHTML: f.name.replace(/_(\w)/, '<sub>$1</sub>') });
    a.htmlFor = id; const da = () => { letzter = f; }; r.oninput = () => { da(); f.stelle(+r.value); }; m.onclick = () => { da(); um(-1); }; p.onclick = () => { da(); um(1); }; f.um = um; letzter ||= f; const n = el('div', { className: 'gregler' }, l, a, m, r, p);
    male.push(() => { const v = f.lies(), fest = !!f.fest?.(); setze(a, f.text(v)); if (Math.abs(r.value - v) > f.stufe / 2) r.value = v; r.disabled = fest; m.disabled = fest || v <= f.min + 1e-9; p.disabled = fest || v >= f.max - 1e-9; n.classList.toggle('aus', fest); }); return n;
  },
  // { liste: [{ text(), tun(), haupt, fest(), halten(an), titel }] }; halten: solange gedrückt
  knoepfe(f) {
    return el('div', { className: 'takt' }, ...f.liste.map(b => { const n = el('button', { className: b.haupt ? 'haupt' : '', title: b.titel || '' }); if (b.halten) { const aus = () => b.halten(false); n.onpointerdown = e => { n.setPointerCapture?.(e.pointerId); b.halten(true); }; n.onpointerup = n.onpointercancel = n.onlostpointercapture = aus; n.oncontextmenu = () => false; n.style.touchAction = 'none'; } else n.onclick = () => b.tun(); male.push(() => { setze(n, b.text()); n.disabled = !!b.fest?.(); }); return n; }));
  },
  // { name, gruppen: [[Titel, [[Kennung, Text], …]], …], lies(): Kennung, stelle(Kennung) }: Auswahl aus vielen Einträgen
  liste(f, i) { const id = 'gl' + i, w = el('select', { id, onchange: () => { const k = w.value; w.blur(); f.stelle(k); } }, ...f.gruppen.map(([t, l]) => el('optgroup', { label: t }, ...l.map(([k, n]) => el('option', { value: k, textContent: n }))))); male.push(() => { const v = f.lies(); if (w.value !== v) w.value = v; }); return el('div', { className: 'gliste' }, el('label', { htmlFor: id, textContent: f.name }), w); },
  // { name, werte: [Text], lies(): Nummer, stelle(i), fest() }
  wahl(f) {
    const b = f.werte.map((t, i) => el('button', { textContent: t, onclick: () => f.stelle(i) })), g = el('div', { className: 'gwahl' + (f.werte.length > 7 ? ' viele' : ''), role: 'group', ariaLabel: f.name }, el('span', { textContent: f.name }), el('div', {}, ...b)); male.push(() => { const v = f.lies(); b.forEach((n, i) => { const p = '' + (i === v); if (n.getAttribute('aria-pressed') !== p) n.setAttribute('aria-pressed', p); n.disabled = !!f.fest?.(i); }); }); return g;
  },
  // { liste: [[Name oder Funktion, lies()]] }
  werte(f) { return el('dl', { className: 'gwerte' }, ...f.liste.flatMap(([name, lies]) => { const d = el('dd'), t = el('dt', { textContent: name }); male.push(() => { setze(d, lies()); if (typeof name === 'function') setze(t, name()); }); return [t, d]; })); },
  // { b, h, zeichne(g, b, h), klick(x, y), fasse(x, y), titel(x, y) }: wird bei jedem Bild neu gezeichnet. fasse liefert null oder
  // { zieh([Bildschirm-x, y], Finger), lass(), brich() } und ändert selbst noch nichts; ohne Bewegung bleibt es beim klick
  bild(f) { const c = el('canvas', { width: f.b * 2, height: f.h * 2, className: 'gbild', ariaLabel: f.name, role: 'img' }), g = c.getContext('2d'); if (f.klick) {
      const bei = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * f.b, (e.clientY - r.top) / r.height * f.h]; }; c.style.cursor = 'pointer'; c.style.touchAction = 'manipulation';
      c.onpointerdown = e => { const p = bei(e), h = e.button ? null : f.fasse?.(...p); if (h) zieheAus(c, e, h, () => f.klick(...p)); else if (!e.button) f.klick(...p); };
      if (f.fasse) { c.addEventListener('touchstart', e => { if (e.touches.length === 1 && f.fasse(...bei(e.touches[0]))) e.preventDefault(); }, { passive: false }); c.onpointermove = e => { if (e.buttons) return; const p = bei(e), t = f.titel?.(...p) || ''; if (c.title !== t) c.title = t; c.style.cursor = f.fasse(...p) ? 'grab' : 'pointer'; }; }
    } male.push(() => { g.setTransform(2, 0, 0, 2, 0, 0); f.zeichne(g, f.b, f.h); }); return c; },
  // { b, h, zeichne(g, b, h), titel(), text(), knopf: { text(), tun(), fest() } }: auffälliger Hinweis mit kleinem Bild
  hinweis(f) {
    const c = el('canvas', { width: f.b * 2, height: f.h * 2, ariaHidden: 'true' }), g = c.getContext('2d'), t = el('strong'), p = el('p'), k = el('button', { className: 'haupt', onclick: () => f.knopf.tun() }), n = el('div', { className: 'gwarnung', role: 'alert' }, c, t, p, k);
    male.push(() => { if (f.wenn && !f.wenn()) return; setze(t, f.titel()); setze(p, f.text()); setze(k, f.knopf.text()); k.disabled = !!f.knopf.fest?.(); g.setTransform(2, 0, 0, 2, 0, 0); f.zeichne(g, f.b, f.h); }); return n;
  },
  // { name, lies(): [[x, y], [x, y]], stelle(i, x, y), text: [links, rechts] }: Fernsteuerung mit zwei Knüppeln, −1 … 1; losgelassen federn sie zurück
  knueppel(f) {
    const b = 340, h = 150, R = 48, M = [[86, 68], [254, 68]], c = el('canvas', { width: b * 2, height: h * 2, className: 'gbild', ariaLabel: f.name, role: 'img' }), g = c.getContext('2d'), hand = new Map(); c.style.cursor = 'grab'; c.style.touchAction = 'none';
    const stelle = (i, e) => { const r = c.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width * b - M[i][0]) / R, y = -((e.clientY - r.top) / r.height * h - M[i][1]) / R, l = Math.max(1, Math.hypot(x, y)); f.stelle(i, x / l, y / l); };
    c.onpointerdown = e => { const r = c.getBoundingClientRect(), i = (e.clientX - r.left) / r.width < .5 ? 0 : 1; c.setPointerCapture?.(e.pointerId); hand.set(e.pointerId, i); stelle(i, e); }; c.onpointermove = e => { if (hand.has(e.pointerId)) stelle(hand.get(e.pointerId), e); }; c.onpointerup = c.onpointercancel = c.onlostpointercapture = e => { if (!hand.has(e.pointerId)) return; f.stelle(hand.get(e.pointerId), 0, 0); hand.delete(e.pointerId); };
    male.push(() => { g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, b, h); g.fillStyle = '#15181c'; g.beginPath(); g.roundRect(6, 4, b - 12, h - 8, 34); g.fill(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '600 11.5px Arial, Helvetica, sans-serif'; f.lies().forEach(([x, y], i) => { const [X, Y] = M[i]; g.strokeStyle = '#c9ced4'; g.lineWidth = 7; g.beginPath(); g.arc(X, Y, R, 0, 2 * Math.PI); g.stroke(); g.fillStyle = '#0a0c0e'; g.beginPath(); g.arc(X, Y, R - 4, 0, 2 * Math.PI); g.fill(); const a = X + x * R * .62, d = Y - y * R * .62; g.strokeStyle = '#4a5058'; g.lineWidth = 9; g.beginPath(); g.moveTo(X, Y); g.lineTo(a, d); g.stroke(); g.fillStyle = '#dfe4e8'; g.beginPath(); g.arc(a, d, 13, 0, 2 * Math.PI); g.fill(); g.fillStyle = '#aeb9c4'; g.fillText(f.text[i], X, h - 18); }); }); return c;
  },
};
// Etwas mit gedrückter Taste oder dem Finger aus einem Bild ziehen, auch über das Bedienfeld hinaus
function zieheAus(c, e, h, klick) {
  const von = [e.clientX, e.clientY], id = e.pointerId, hoere = an => { for (const [n, f] of [['pointermove', zieh], ['pointerup', ende], ['pointercancel', ende]]) (an ? addEventListener : removeEventListener)(n, f); }; let los = false; c.setPointerCapture?.(id); e.preventDefault();
  function zieh(e) { if (e.pointerId !== id) return; if (!los && Math.hypot(e.clientX - von[0], e.clientY - von[1]) < 5) return; if (!los) c.style.cursor = 'grabbing'; los = true; h.zieh([e.clientX, e.clientY], e.pointerType === 'touch'); app.unruhe(400); }
  function ende(e) { if (e.pointerId !== id) return; hoere(false); c.style.cursor = 'pointer'; if (!los) { if (e.type === 'pointerup') klick(); } else if (e.type === 'pointerup') h.lass(); else h.brich(); app.unruhe(600); }
  hoere(true);
}
function baue() {
  male = []; letzter = null; const P = $('#geraet'), tipp = el('p', { id: 'gtipp' }); $('#geraet h2').textContent = P.ariaLabel = G.titel; const kopf = $('#geraet .extra'); kopf.hidden = !G.extra; if (G.extra) { kopf.onclick = () => G.extra.tun(); kopf.title = G.extra.titel || ''; male.push(() => setze(kopf, G.extra.text())); }
  $('#gfelder').replaceChildren(...G.felder.map((f, i) => { const n = FELD[f.art](f, i); if (f.wenn) male.push(() => { n.hidden = !f.wenn(); }); return n; }), tipp); male.push(() => setze(tipp, G.tipp())); $('#geraet ul').innerHTML = G.wissen; $('#geraet details').open = false;
  const u = app.blaetterZu?.(G) || [], B = $('#geraet .blatt'); B.hidden = !u.length; B.onclick = blatt;
}
function neu(blick = false) { if (!offen) return; const o = $('#geraet').scrollTop; baue(); $('#geraet').scrollTop = blick ? 0 : o; passe(blick); schritt(); }
function blatt() { const u = app.blaetterZu?.(G) || []; if (u.length) app.oeffneAkte({ versuch: true, u, teil: { n: u.length > 1 ? 'Geräteblätter' : 'Geräteblatt' } }, false); }
function schritt() { if (offen) for (const m of male) m(); }

// ---------------------------------------------------------------- Öffnen, schließen, Blick
const seitlich = () => innerWidth >= 760 || innerWidth > innerHeight * 1.2;
function rand() { const p = $('#geraet').getBoundingClientRect(); return seitlich() ? [p.width, 0] : [0, p.height]; }
function passe(winkel = false) { if (!offen) return; const [r, u] = rand(), B = G.blick(); if (winkel) Object.assign(sicht, { a: B.a, b: B.b }); const h = Math.tan(app.kamera.userData.winkel * Math.PI / 360), b = h * app.kamera.aspect * (innerWidth - r) / innerWidth, v = h * (innerHeight - u) / innerHeight; sicht.d = klemm(Math.max(B.breite / 2 / b, (B.hoch || B.breite * .55) / 2 / v), B.von || .6, B.weit && !seitlich() ? 9 : B.bis || 2.6); }
function oeffne(g) {
  if (offen || !g || app.escape?.laeuft && !g.raetsel || app.tour?.laeuft || app.steuerung.raum !== g.raum) return; if (g.stelleHin && g.da === false) g.stelleHin(true); /* kommt aus dem Schrank (wegstellen.js) */ for (const p of ['messplatz', 'wellenplatz', 'drehplatz']) app[p]?.offen && app[p].schliesse(); G = g; offen = true; const s = app.steuerung, B = G.blick(); Object.assign(sicht, { a: B.a, b: B.b }); s.last?.lass(); s.aktiv = false; s.taste = {}; s.knueppel = null; document.exitPointerLock?.();
  $('#geraet').hidden = false; baue(); $('#geraet').scrollTop = 0; document.body.classList.add('platz'); G.geoeffnet?.(); passe(); zeiger = null; schritt(); app.unruhe(1200);
}
function schliesse() { if (!offen) return; zeigeOkular(null); naheGrenze(app.kamera, NAH); offen = false; lass(); zieht = null; finger.clear(); G.leer?.(false); G.taste?.('', false); G.geschlossen?.(); $('#geraet').hidden = true; document.body.classList.remove('platz'); app.flaeche.style.cursor = ''; app.unruhe(1200); app.weiter(); }
const Z = new THREE.Vector3(), Q = new THREE.Quaternion(), M = new THREE.Matrix4(), letzt = { p: new THREE.Vector3(), q: new THREE.Quaternion(), r: [0, 0] };
// Das Gesichtsfeld sitzt genau vor dem Auge. Es bleibt rund, auch mit Bedienfeld unter dem Bild.
let okular;
function zeigeOkular(bild) {
  if (okular !== bild) {
    okular?.remove(); okular = bild;
    if (bild) {
      bild.style.cssText = 'position:fixed;left:0;top:0;background:#030406;object-fit:contain;cursor:zoom-out;z-index:2';
      bild.title = 'Gerät absetzen';
      if (G.vergroessere) bedieneOkular(bild, G, () => G.blicke());
      else bild.onclick = () => { G.nah = 0; passe(true); };
      document.body.append(bild);
    }
  }
  if (bild) {
    const [r,u] = rand();
    bild.style.width = innerWidth-r+'px'; bild.style.height = innerHeight-u+'px';
  }
}
// Mit dem Auge dicht am Gerät (nahgrenze im Blick) zeigt die Kamera auch, was nur wenige Zentimeter entfernt ist
const NAH = .06, naheGrenze = (K, n) => { if (K.near !== n && K.near < .9) { K.near = n; K.updateProjectionMatrix(); } };
// Steht auf dem Nachbartisch etwas unmittelbar vor der Kamera oder zwischen ihr und dem Versuch, verschwindet es, solange der Versuchsplatz offen ist
const { min } = Math, STRAHL3 = new THREE.Ray(), STELLE = new THREE.Vector3(), verdeckt = new Set(), RAUM3 = new THREE.Box3(), zuletzt = new THREE.Vector3(1e9, 0, 0);
let geprueft = 0;
function raeumeSicht() {
  if (app.vr) return; // dort steht man selbst davor und kann um alles herumsehen
  if (!offen) { for (const t of verdeckt) if (t.koerper) t.koerper.visible = true; verdeckt.clear(); /* ohne Körper: inzwischen weggeräumt, etwa beim Start des Escape-Rooms */ zuletzt.x = 1e9; return; }
  for (const t of verdeckt) if (t === G.t || t.ort?.rt && t.ort.rt === G.t?.ort?.rt) { if (t.koerper) t.koerper.visible = true; verdeckt.delete(t); } // inzwischen selbst geöffnet
  const jetzt = performance.now(); if (zuletzt.distanceToSquared(letzt.p) < 1e-4 && jetzt - geprueft < 600) return; geprueft = jetzt; /* auch ohne Bewegung: im Hintergrund kann ein Versuch dazukommen */ zuletzt.copy(letzt.p); const ich = G.t; STRAHL3.origin.copy(letzt.p); STRAHL3.direction.subVectors(Z, letzt.p).normalize();
  for (const t of lehr.draussen()) { if (!t.koerper || !t.griff || t === ich || t.ort?.rt && t.ort.rt === ich?.ort?.rt || t.raum !== (G.kameraraum || G.raum) || !t.koerper.visible && !verdeckt.has(t)) continue; RAUM3.setFromObject(t.griff); const davor = STRAHL3.intersectBox(RAUM3, STELLE), nah = RAUM3.distanceToPoint(letzt.p) < .14 || !!davor && davor.distanceTo(letzt.p) < min(1.3, letzt.p.distanceTo(Z) - .2); if (nah) verdeckt.add(t); else verdeckt.delete(t); t.koerper.visible = !nah; }
}
function kamera(dt) { // überblendet zwischen Rundgang und Versuchsplatz
  const K = app.kamera; if (verdeckt.size && !offen) raeumeSicht(); if (!offen && k <= 0) return; k = klemm(k + (offen ? dt : -dt) / .6, 0, 1); const e = k * k * (3 - 2 * k);
  if (offen) {
    const B = G.blick(sicht.d), R = RAEUME[B.raum || G.raum];
    naheGrenze(K, B.nahgrenze || NAH);
    zeigeOkular(B.okular);
    if (B.okular) { sicht.a = B.a; sicht.b = B.b; }
    const c = Math.cos(sicht.b); Z.copy(B.mitte); let d = sicht.d; const s = B.rand || .1, hoch = !seitlich(); // rand: Abstand zur Wand, im leeren Saal bleibt die Kamera vor den Rollos
    const weit = B.weit && hoch, dach = R.h - .15; // Hochformat: Zu sehen ist nur die Mitte des Blickfelds, ein größerer Bildwinkel verzerrt deshalb nicht
    for (let i = 0; i < 14; i++, d *= .92) { letzt.p.set(Math.sin(sicht.a) * c, Math.sin(sicht.b), Math.cos(sicht.a) * c).applyAxisAngle(HOCH, B.w).multiplyScalar(d).add(Z); if (letzt.p.x > R.x0 + s && letzt.p.x < R.x1 - s && letzt.p.z > R.z0 + s && letzt.p.z < R.z1 - s && d <= (B.bis || 9) && (weit || letzt.p.y < dach)) break; }
    if (weit) letzt.p.y = Math.min(letzt.p.y, B.weit + (dach - B.weit) * klemm((sicht.b - .85) / .3, 0, 1)); // unter Lampen und Ampeln hindurch
    letzt.f = weit ? klemm(sicht.d / letzt.p.distanceTo(Z), 1, 1.5) : 1;
    if (B.deckel) letzt.p.y = min(letzt.p.y, B.deckel(letzt.p)); // zum Beispiel unter einer Tischplatte
    if (B.auge) { const d = letzt.p.set(Math.sin(sicht.a) * c, Math.sin(sicht.b), Math.cos(sicht.a) * c).applyAxisAngle(HOCH, B.w); Z.copy(B.auge).sub(d); d.copy(B.auge); } // Blick aus den Augen der Figur
    letzt.q.setFromRotationMatrix(M.lookAt(letzt.p, Z, HOCH)); letzt.r = rand(); raeumeSicht();
  }
  const weite = Math.atan(Math.tan(K.userData.winkel * Math.PI / 360) * (1 + ((letzt.f || 1) - 1) * e)) * 360 / Math.PI; if (Math.abs(K.fov - weite) > .02) { K.fov = weite; K.updateProjectionMatrix(); }
  K.position.lerp(letzt.p, e); Q.copy(K.quaternion).slerp(letzt.q, e); K.quaternion.copy(Q); const [r, u] = letzt.r; if (k > 0) K.setViewOffset(innerWidth, innerHeight, r / 2 * e, u / 2 * e, innerWidth, innerHeight); else K.clearViewOffset(); if (k < 1) app.unruhe(200);
}
const treffer = (x, y, finger) => { const gut = z => z?.geraet === G, z = finger ? app.zielUm(x, y, gut) : app.zielAt(x, y); return gut(z) ? z : null; }, strahl = new THREE.Raycaster(), P2 = new THREE.Vector2();
const strahlBei = (x, y) => { P2.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2); strahl.setFromCamera(P2, app.kamera); return strahl.ray; }, lass = () => { griff?.lass?.(); griff = null; };
function ziel() { if (!offen || !zeiger || zieht) return null; const z = treffer(...zeiger); app.flaeche.style.cursor = z ? (z.zieht || z.fasse ? 'grab' : 'pointer') : ''; return z; }
function zoome(f) { const B = G.blick(sicht.d); sicht.d = klemm(sicht.d * f, Math.min(.3, B.von || .3), Math.max(2.8, B.bis || 0)); app.unruhe(); }

export function richteGeraeteplatzEin(a) {
  app = a; app.geraeteplatz = geraeteplatz; const F = app.flaeche; $('#geraet .zu').onclick = () => schliesse(); $('#geraet').addEventListener('click', e => { if (e.detail && e.target.tagName === 'BUTTON') e.target.blur(); });
  F.addEventListener('pointerdown', e => { if (!offen) return; F.setPointerCapture?.(e.pointerId); finger.set(e.pointerId, [e.clientX, e.clientY]); if (finger.size > 1) { zieht = null; lass(); return; } const z = treffer(e.clientX, e.clientY, e.pointerType === 'touch'); zieht = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, fest: e.pointerType === 'touch', t: performance.now(), weg: 0, z }; if (z?.zieht || z?.fasse) { const q = strahlBei(e.clientX, e.clientY); griff = (z.fasse ? z.fasse(q, [e.clientX, e.clientY]) : G.greift?.(q, z)) || null; if (griff) F.style.cursor = 'grabbing'; } });
  F.addEventListener('pointermove', e => {
    if (!offen) return; if (e.pointerType !== 'touch') zeiger = [e.clientX, e.clientY]; app.unruhe(); if (!finger.has(e.pointerId)) return; const weite = () => { const [p, q] = [...finger.values()]; return Math.hypot(p[0] - q[0], p[1] - q[1]); }, d0 = finger.size > 1 ? weite() : 0; finger.set(e.pointerId, [e.clientX, e.clientY]); if (d0) { const d1 = weite(); if (d0 > 5 && d1 > 5) zoome(d0 / d1); return; }
    if (!zieht) return; const dx = e.clientX - zieht.x, dy = e.clientY - zieht.y; if (griff) { if (zieht.z.fasse && !zieht.los) { if (Math.hypot(dx, dy) < 4) return; zieht.los = true; } griff.zieh(strahlBei(e.clientX, e.clientY), [e.clientX, e.clientY], e.pointerType === 'touch'); return; } zieht.x = e.clientX; zieht.y = e.clientY; if (zieht.fest) { if (Math.hypot(e.clientX - zieht.x0, e.clientY - zieht.y0) < 12) return; zieht.fest = false; zieht.weg = 99; return; } /* ein Finger zittert */ zieht.weg += Math.abs(dx) + Math.abs(dy); if (zieht.weg > 6) { sicht.a -= dx * .005; sicht.b = klemm(sicht.b + dy * .005, G.blick(sicht.d).auge ? -1.3 : .04, 1.5); }
  });
  const ende = e => { finger.delete(e.pointerId); if (!offen) return; const z = zieht, g = griff && !(zieht?.z?.fasse && !zieht.los); if (griff && !g) griff = null; zieht = null; if (g && e.type === 'pointercancel' && griff?.brich) { griff.brich(); griff = null; } lass(); if (!g && z && e.type === 'pointerup' && z.weg < 8 && performance.now() - z.t < 500) z.z?.tun(); app.unruhe(); }; F.addEventListener('pointerup', ende); F.addEventListener('pointercancel', ende); F.addEventListener('pointerleave', () => { zeiger = null; });
  F.addEventListener('wheel', e => { if (offen) zoome(Math.exp(klemm(e.deltaY, -120, 120) * .0014)); }, { passive: true }); addEventListener('resize', () => { if (offen) passe(); });
  addEventListener('keydown', e => {
    if (!offen || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return; const feld = /^(SELECT|INPUT|BUTTON|SUMMARY)$/.test(e.target.tagName), pfeil = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
    if (G.taste?.(e.code, true)) { e.preventDefault(); return; }
    if (pfeil && e.target.tagName !== 'INPUT') {
      e.preventDefault();
      // Nach einem Variantenwechsel darf kein ausgeblendeter Regler reagieren.
      if (!letzter || (letzter.wenn && !letzter.wenn())) {
        letzter = G.felder.find(f => f.art === 'regler' && (!f.wenn || f.wenn()));
      }
      if (letzter && !letzter.fest?.()) letzter.um(pfeil);
    } else if (e.code === 'Space' && G.leer && (!feld || e.target.tagName === 'INPUT')) { e.preventDefault(); if (!e.repeat) G.leer(true); } else if (e.repeat) return; else if (e.key === 'Escape' || e.code === 'KeyV') { e.preventDefault(); schliesse(); } else if (e.code === 'KeyU' && !G.tasten?.KeyU) { e.preventDefault(); e.stopImmediatePropagation(); blatt(); } else G.tasten?.[e.code]?.();
  });
  addEventListener('keyup', e => { if (!offen) return; G.taste?.(e.code, false); if (e.code === 'Space') G.leer?.(false); }); addEventListener('blur', () => { if (offen) { G.leer?.(false); G.taste?.('', false); } });
}
