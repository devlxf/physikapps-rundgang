// Versuchsplatz an der Drehscheibe: feste Ansicht mit freiem Mauszeiger, daneben
// der Regler für die Spannung, Motor, Stoppuhr und die Spannungen, bei denen die
// Stopfen abgeflogen sind. Die Frequenz steht absichtlich nirgends: Man bestimmt sie
// am blauen Punkt auf der Scheibe. Das Gerät selbst steht in drehscheibe.js.
import * as THREE from 'three';
import { RAEUME } from './plan.js';
import { drehscheibe as D } from './drehscheibe.js';
import { DREHTISCH } from './nachbau.js';
import { DS } from './drehphysik.js';

const $ = s => document.querySelector(s), klemm = (x, a, b) => Math.min(b, Math.max(a, x)), zahl = (x, n) => x.toFixed(n).replace('.', ','), HOCH = new THREE.Vector3(0, 1, 0), NAMEN = ['innen', 'Mitte', 'außen'], FEIN = .1;
let uhr = 0, laeuft = false; // Stoppuhr in Sekunden, im Takt der Scheibe
let app = null, offen = false, k = 0, zeiger = null, zieht = null; const finger = new Map(), sicht = { a: 0, b: 0, d: 1.3 };
export const drehplatz = { get offen() { return offen; }, oeffne, schliesse, ziel, kamera, schritt };

// ---------------------------------------------------------------- Bedienfeld
const setze = (el, t) => { if (el.textContent !== t) el.textContent = t; };
const stufe = n => D.stelleU((Math.round(D.U / FEIN) + n) * FEIN);
function stoppuhr() { if (laeuft) laeuft = false; else if (uhr) uhr = 0; else laeuft = true; male(); app.unruhe(); } // starten, anhalten, auf null
function baueTafel() {
  const R = $('#sregler'); R.max = DS.uMax; R.step = FEIN; R.oninput = () => D.stelleU(+R.value); $('#suhr').onclick = stoppuhr;
  for (const b of document.querySelectorAll('#sspannung button')) b.onclick = () => stufe(+b.value);
  $('#smotor').onclick = () => D.schalte(); $('#saufsetzen').onclick = () => D.setzeAuf(); $('#scheibe .zu').onclick = () => schliesse();
  $('#scheibe tbody').replaceChildren(...[2, 1, 0].map(i => { const tr = document.createElement('tr'); tr.dataset.i = i; tr.append(...Array.from({ length: 3 }, () => document.createElement('td'))); return tr; }));
  $('#scheibe').addEventListener('click', e => { if (e.detail && e.target.tagName === 'BUTTON') e.target.blur(); });
}
function male() {
  const R = $('#sregler'), S = D.stopfen, fort = S.filter(s => s.art !== 'haftet' && s.art !== 'kommt').length;
  setze($('#ssoll'), zahl(D.U, 1) + ' V'); if (Math.abs(R.value - D.U) > FEIN / 2) R.value = D.U; const [a, b] = document.querySelectorAll('#sspannung button'); a.disabled = D.U <= 0; b.disabled = D.U >= DS.uMax - 1e-6;
  setze($('#smotor'), D.an ? 'Motor ausschalten' : 'Motor einschalten'); $('#saufsetzen').disabled = !D.fehlt() || D.holt; setze($('#suhr'), laeuft ? 'Stoppuhr anhalten' : uhr ? 'Stoppuhr auf null' : 'Stoppuhr starten'); setze($('#suhrzeit'), zahl(uhr, 2) + ' s');
  for (const tr of $('#scheibe tbody').children) { const s = S[tr.dataset.i], q = tr.children, U = s.bei?.U; setze(q[0], NAMEN[s.i]); setze(q[1], zahl((s.bei?.r ?? s.r0) * 100, 1)); setze(q[2], U ? zahl(U, 1) : '–'); }
  setze($('#stipp'), D.holt ? 'Die Stopfen werden wieder aufgesetzt.' : fort === 3 ? 'Alle Stopfen sind weg. Setze sie wieder auf und versuche es noch einmal.' : !D.an ? 'Stelle eine Spannung ein und schalte den Motor ein. Du kannst sie auch bei laufendem Motor ändern.' : fort ? 'Wie schnell dreht sich die Scheibe jetzt? Zähle am blauen Punkt mit. Danach die Spannung weiter erhöhen.' : 'Erhöhe die Spannung langsam: Wann rutscht der erste Stopfen weg?');
}
function schritt(dt) { if (laeuft) uhr += dt; if (offen) male(); }

// ---------------------------------------------------------------- Öffnen, schließen, Blick
const seitlich = () => innerWidth >= 760 || innerWidth > innerHeight * 1.2;
function rand() { const p = $('#scheibe').getBoundingClientRect(); return seitlich() ? [p.width, 0] : [0, p.height]; }
function passe() { const [r] = rand(), b = Math.tan(app.kamera.fov * Math.PI / 360) * app.kamera.aspect * (innerWidth - r) / innerWidth; sicht.d = klemm(.62 / b, .95, 2.4); }
function oeffne() {
  if (offen || !D || app.steuerung.raum !== D.T.raum) return; app.messplatz.offen && app.messplatz.schliesse(); app.wellenplatz.schliesse(); offen = true; const s = app.steuerung; Object.assign(sicht, { a: .22, b: .62 }); s.last?.lass(); s.aktiv = false; s.taste = {}; s.knueppel = null; document.exitPointerLock?.();
  $('#scheibe').hidden = false; $('#scheibe').scrollTop = 0; document.body.classList.add('platz'); passe(); zeiger = null; male(); app.unruhe(1200);
}
function schliesse() { if (!offen) return; offen = laeuft = false; uhr = 0; zieht = null; finger.clear(); $('#scheibe').hidden = true; document.body.classList.remove('platz'); app.flaeche.style.cursor = ''; app.unruhe(1200); app.weiter(); }
const Z = new THREE.Vector3(), Q = new THREE.Quaternion(), M = new THREE.Matrix4(), letzt = { p: new THREE.Vector3(), q: new THREE.Quaternion(), r: [0, 0] };
function kamera(dt) { // überblendet zwischen Rundgang und Versuchsplatz
  const K = app.kamera; if (!offen && k <= 0) return; k = klemm(k + (offen ? dt : -dt) / .6, 0, 1); const e = k * k * (3 - 2 * k);
  if (offen) {
    const T = D.T, R = RAEUME[T.raum], c = Math.cos(sicht.b); Z.set(DREHTISCH.x * .5, 0, .04).applyAxisAngle(HOCH, T.w).add({ x: T.x, y: .752 + DREHTISCH.hoehe * .6, z: T.z }); let d = sicht.d;
    for (let i = 0; i < 12; i++, d *= .92) { letzt.p.set(Math.sin(sicht.a) * c, Math.sin(sicht.b), Math.cos(sicht.a) * c).applyAxisAngle(HOCH, T.w).multiplyScalar(d).add(Z); if (letzt.p.x > R.x0 + .12 && letzt.p.x < R.x1 - .12 && letzt.p.z > R.z0 + .12 && letzt.p.z < R.z1 - .12 && letzt.p.y < R.h - .2) break; }
    letzt.q.setFromRotationMatrix(M.lookAt(letzt.p, Z, HOCH)); letzt.r = rand();
  }
  K.position.lerp(letzt.p, e); Q.copy(K.quaternion).slerp(letzt.q, e); K.quaternion.copy(Q); const [r, u] = letzt.r; if (k > 0) K.setViewOffset(innerWidth, innerHeight, r / 2 * e, u / 2 * e, innerWidth, innerHeight); else K.clearViewOffset(); if (k < 1) app.unruhe(200);
}
const treffer = (x, y, finger) => { const gut = z => !!z && !!(z.dreh || z.stopfen), z = finger ? app.zielUm(x, y, gut) : app.zielAt(x, y); return gut(z) ? z : null; };
function ziel() { if (!offen || !zeiger || zieht) return null; const z = treffer(...zeiger); app.flaeche.style.cursor = z ? 'pointer' : ''; return z; }
function zoome(f) { sicht.d = klemm(sicht.d * f, .5, 2.6); app.unruhe(); }

export function richteDrehplatzEin(a) {
  app = a; app.drehplatz = drehplatz; if (!D) return; baueTafel(); const F = app.flaeche;
  F.addEventListener('pointerdown', e => { if (!offen) return; F.setPointerCapture?.(e.pointerId); finger.set(e.pointerId, [e.clientX, e.clientY]); zieht = finger.size > 1 ? null : { x: e.clientX, y: e.clientY, t: performance.now(), weg: 0, z: treffer(e.clientX, e.clientY, e.pointerType === 'touch') }; });
  F.addEventListener('pointermove', e => {
    if (!offen) return; if (e.pointerType !== 'touch') zeiger = [e.clientX, e.clientY]; app.unruhe(); if (!finger.has(e.pointerId)) return; const weite = () => { const [p, q] = [...finger.values()]; return Math.hypot(p[0] - q[0], p[1] - q[1]); }, d0 = finger.size > 1 ? weite() : 0; finger.set(e.pointerId, [e.clientX, e.clientY]); if (d0) { const d1 = weite(); if (d0 > 5 && d1 > 5) zoome(d0 / d1); return; }
    if (!zieht) return; const dx = e.clientX - zieht.x, dy = e.clientY - zieht.y; zieht.x = e.clientX; zieht.y = e.clientY; zieht.weg += Math.abs(dx) + Math.abs(dy); if (zieht.weg > 6) { sicht.a -= dx * .005; sicht.b = klemm(sicht.b + dy * .005, .05, 1.5); }
  });
  const ende = e => { finger.delete(e.pointerId); if (!offen || !zieht) return; const z = zieht; zieht = null; if (e.type === 'pointerup' && z.weg < 8 && performance.now() - z.t < 500) z.z?.tun(); app.unruhe(); }; F.addEventListener('pointerup', ende); F.addEventListener('pointercancel', ende); F.addEventListener('pointerleave', () => { zeiger = null; });
  F.addEventListener('wheel', e => { if (offen) zoome(Math.exp(klemm(e.deltaY, -120, 120) * .0014)); }, { passive: true }); addEventListener('resize', () => { if (offen) passe(); });
  addEventListener('keydown', e => {
    if (!offen || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return; const feld = /^(SELECT|INPUT|BUTTON|SUMMARY)$/.test(e.target.tagName), pfeil = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
    if (pfeil && e.target.tagName !== 'INPUT') { e.preventDefault(); stufe(pfeil); } else if (e.repeat) return; else if (e.key === 'Escape' || e.code === 'KeyV') { e.preventDefault(); schliesse(); } else if (e.code === 'Space' && (!feld || e.target.tagName === 'INPUT')) { e.preventDefault(); stoppuhr(); } else if (e.code === 'KeyM') D.schalte(); else if (e.code === 'KeyR') D.setzeAuf();
  });
}
