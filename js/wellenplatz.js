// Versuchsplatz am Wellenkanal: feste Ansicht mit freiem Mauszeiger, daneben
// Wasser, Motor, Zeitlupe, Stoppuhr, Messmarken und Messwerte. Wie messplatz.js
// für die Fahrbahn. Das Gerät selbst steht in wellenkanal.js.
import * as THREE from 'three';
import { RAEUME } from './plan.js';
import { kanal } from './wellenkanal.js';
import { WK, frequenzBei } from './wellenphysik.js';

const $ = s => document.querySelector(s), klemm = (x, a, b) => Math.min(b, Math.max(a, x)), zahl = (x, n) => x.toFixed(n).replace('.', ','), HOCH = new THREE.Vector3(0, 1, 0), MITTE = .9;
let app = null, offen = false, k = 0, zeiger = null, zieht = null, teile = []; const finger = new Map(), sicht = { a: 0, b: .2, d: 1.7, x: 0 }, strahl = new THREE.Raycaster(), reihen = [];
export const wellenplatz = { get offen() { return offen; }, oeffne, schliesse, ziel, kamera, schritt, reihen };

// ---------------------------------------------------------------- Bedienfeld
const REGLER = [ // Name, Anzeige, [kleiner, größer], im Spiel erlaubt
  ['Motorspannung', () => `${zahl(kanal.U, 1)} V`, d => { const u = kanal.U + d * .2; return u < -.05 || u > WK.uMax + .05 ? null : () => kanal.stelleU(u); }, false],
  ['Tauchkörper', () => kanal.gegenSoll ? 'gegenphasig' : 'gleichphasig', d => (d > 0) === !!kanal.gegenSoll ? null : () => { kanal.gegenSoll = +(d > 0); }, false],
  ['Vlies vorn', () => kanal.vliesSoll ? 'eingesetzt' : 'heraus', d => (d > 0) === !!kanal.vliesSoll ? null : () => { kanal.vliesSoll = +(d > 0); }, false],
  ['Absorber am Ende', () => kanal.endeSoll ? 'eingesetzt' : 'heraus', d => (d > 0) === !!kanal.endeSoll ? null : () => { kanal.endeSoll = +(d > 0); }, false],
  ['Schwimmer', () => ['keiner', 'einer', 'zwei'][kanal.schwimmer], d => { const n = kanal.schwimmer + d; return n < 0 || n > 2 ? null : () => { kanal.schwimmer = n; kanal.bewege(); }; }, true],
  ...['Rote Marke', 'Blaue Marke'].map((n, i) => [n, () => `x = ${zahl(kanal.marken[i] * 100, 1)} cm`, d => () => kanal.setzeMarke(i, kanal.marken[i] + d * .005), true]),
];
const ZEIT = [[1, 'normal'], [.25, '¼'], [.1, '⅒'], [0, 'Standbild']];
function baueTafel() {
  teile = REGLER.map(([name, , tun]) => { const d = document.createElement('div'), n = document.createElement('span'), o = document.createElement('output'), [a, b] = [-1, 1].map(r => { const t = document.createElement('button'); t.textContent = r < 0 ? '−' : '+'; t.setAttribute('aria-label', `${name} ${r < 0 ? 'zurück' : 'weiter'}`); t.onclick = () => { tun(r)?.(); kanal.melde(); }; return t; }); n.textContent = name; d.append(n, a, o, b); $('#wregler').append(d); return { d, o, a, b }; });
  $('#wzeit').replaceChildren(...ZEIT.map(([z, n]) => { const b = document.createElement('button'); b.textContent = n; b.value = z; b.onclick = () => { kanal.zeit = z; kanal.melde(); }; return b; }));
  $('#wfuellen').onclick = () => kanal.fuelle(); $('#wfaerben').onclick = () => kanal.faerbe(); $('#wmotor').onclick = () => kanal.schalte(); $('#wuhr').onclick = () => kanal.stoppuhr(); $('#wabbau').onclick = () => { schliesse(); kanal.abbauen(); }; $('#wellen .zu').onclick = () => schliesse();
  $('#wlambda').onclick = () => trageEin({ lambda: kanal.abstand }); $('#wlauf').onclick = () => { trageEin({ s: kanal.abstand, t: kanal.uhrzeit }); kanal.uhr = null; kanal.melde(); };
  $('#wellen').addEventListener('click', e => { if (e.detail && e.target.tagName === 'BUTTON') e.target.blur(); }); kanal.haken.push(male);
}
function trageEin(z) { reihen.push({ f: frequenzBei(kanal.U), ...z }); maleReihen(); }
function maleReihen() {
  const im = !!kanal.spiel; $('#wellen .messwerte').hidden = !reihen.length; $('#wellen tbody').replaceChildren(...reihen.map((z, i) => { const tr = document.createElement('tr'), zelle = t => { const d = document.createElement('td'); d.textContent = t; tr.append(d); }; zelle(zahl(z.f, 2)); zelle(z.lambda ? zahl(z.lambda * 100, 1) : '–'); zelle(z.s ? zahl(z.s * 100, 1) : '–'); zelle(z.t ? zahl(z.t, 2) : '–'); zelle(im ? '?' : zahl(z.lambda ? z.lambda * z.f : z.s / z.t, 2)); const d = document.createElement('td'), b = document.createElement('button'); b.textContent = '✕'; b.setAttribute('aria-label', `Zeile ${i + 1} löschen`); b.onclick = () => { reihen.splice(i, 1); maleReihen(); }; d.append(b); tr.append(d); return tr; })); $('#wselbst').hidden = !im;
}
function male() {
  if (!offen) return; const K = kanal, im = !!K.spiel, laeuft = K.hSoll > 0; REGLER.forEach(([, wert, tun, frei], i) => { const z = teile[i], zu = im && !frei; z.o.textContent = wert(); z.a.disabled = zu || !tun(-1); z.b.disabled = zu || !tun(1); });
  const F = $('#wfuellen'); F.textContent = K.h !== K.hSoll ? (laeuft ? 'Wasser läuft ein …' : 'Wasser läuft ab …') : laeuft ? 'Wasser ablassen' : 'Wasser einfüllen'; F.disabled = im || (K.h !== K.hSoll); const N = $('#wfaerben'); N.textContent = K.farbig ? 'neongelb gefärbt' : 'Neongelb färben'; N.disabled = K.leer || K.farbig;
  const M = $('#wmotor'); M.textContent = K.an ? 'Motor ausschalten' : 'Motor einschalten'; M.disabled = K.leer; $('#wstand').textContent = zahl(K.an ? frequenzBei(K.U) : 0, 2) + ' Hz'; for (const b of document.querySelectorAll('#wzeit button')) b.setAttribute('aria-pressed', +b.value === K.zeit);
  $('#wuhr').textContent = K.uhr === null ? 'Stoppuhr starten' : K.uhrAus === null ? 'Stoppuhr anhalten' : 'Stoppuhr auf null'; $('#wabstand').innerHTML = `Abstand der Marken: <b>${zahl(K.abstand * 100, 1)} cm</b>`; $('#wlambda').disabled = K.leer || K.abstand < .05 || !K.an; $('#wlauf').disabled = K.leer || K.abstand < .05 || !K.uhrAus; $('#wabbau').hidden = im;
  $('#wtipp').textContent = K.leer ? (laeuft ? 'Der Kanal wird bis zur Marke gefüllt, 15 cm hoch.' : 'Der Kanal ist noch leer.') : !K.an ? 'Schalte den Motor ein: Die beiden Keile tauchen auf und ab und schicken Wellen durch den Kanal.' : K.zeit === 0 ? 'Schiebe die Marken auf zwei benachbarte Wellenberge. Ihr Abstand ist eine Wellenlänge.' : 'Verfolge einen Wellenberg von Marke zu Marke und stoppe die Zeit, oder friere die Welle mit „Standbild“ ein.'; maleUhr(); maleReihen();
}
const maleUhr = () => { const t = zahl(kanal.uhrzeit, 2) + ' s', u = $('#wuhrzeit'); if (u.textContent !== t) u.textContent = t; };
function schritt() { if (offen) { maleUhr(); if (!kanal.steht) schliesse(); } }

// ---------------------------------------------------------------- Öffnen, schließen, Blick
const seitlich = () => innerWidth >= 760 || innerWidth > innerHeight * 1.2;
function rand() { const p = $('#wellen').getBoundingClientRect(); return seitlich() ? [p.width, 0] : [0, p.height]; }
function passe() { const [r] = rand(), b = Math.tan(app.kamera.fov * Math.PI / 360) * app.kamera.aspect * (innerWidth - r) / innerWidth; sicht.d = klemm(.86 / b, .9, 3); }
function oeffne() {
  if (offen || !kanal.steht) return; app.messplatz.offen && app.messplatz.schliesse(); offen = true; const s = app.steuerung, T = kanal.T, hinten = (s.x - T.x) * Math.sin(T.w) + (s.z - T.z) * Math.cos(T.w) < 0; Object.assign(sicht, { a: hinten ? Math.PI : 0, b: .2, x: 0 }); s.last?.lass(); s.aktiv = false; s.taste = {}; s.knueppel = null; document.exitPointerLock?.(); $('#wellen').hidden = false; document.body.classList.add('platz'); passe(); zeiger = null; male(); app.unruhe(1200);
}
function schliesse() { if (!offen) return; offen = false; zieht = null; finger.clear(); if (!kanal.spiel) kanal.zeit = kanal.zeit || 1; $('#wellen').hidden = true; document.body.classList.remove('platz'); app.flaeche.style.cursor = ''; app.unruhe(1200); app.weiter(); }
const Z = new THREE.Vector3(), Q = new THREE.Quaternion(), M = new THREE.Matrix4(), letzt = { p: new THREE.Vector3(), q: new THREE.Quaternion(), r: [0, 0] };
function kamera(dt) { // überblendet zwischen Rundgang und Versuchsplatz
  const K = app.kamera; if (!offen && k <= 0) return; k = klemm(k + (offen ? dt : -dt) / .6, 0, 1); const e = k * k * (3 - 2 * k);
  if (offen) {
    const T = kanal.T, R = RAEUME[T.raum], c = Math.cos(sicht.b); Z.set(sicht.x, 0, 0).applyAxisAngle(HOCH, T.w).add(letzt.q0 ||= new THREE.Vector3()).add({ x: T.x, y: MITTE, z: T.z }); let d = sicht.d;
    for (let i = 0; i < 12; i++, d *= .92) { letzt.p.set(Math.sin(sicht.a) * c, Math.sin(sicht.b), Math.cos(sicht.a) * c).applyAxisAngle(HOCH, T.w).multiplyScalar(d).add(Z); if (letzt.p.x > R.x0 + .12 && letzt.p.x < R.x1 - .12 && letzt.p.z > R.z0 + .12 && letzt.p.z < R.z1 - .12 && letzt.p.y < R.h - .2) break; }
    letzt.q.setFromRotationMatrix(M.lookAt(letzt.p, Z, HOCH)); letzt.r = rand();
  }
  K.position.lerp(letzt.p, e); Q.copy(K.quaternion).slerp(letzt.q, e); K.quaternion.copy(Q); const [r, u] = letzt.r; if (k > 0) K.setViewOffset(innerWidth, innerHeight, r / 2 * e, u / 2 * e, innerWidth, innerHeight); else K.clearViewOffset(); if (k < 1) app.unruhe(200);
}
// Wo trifft der Zeiger die Glaswand, die zum Betrachter zeigt? Ort im Kanal: x ab der Stirnwand, y über dem Boden
function anDerWand(x, y) { strahl.setFromCamera(new THREE.Vector2(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), app.kamera); const g = kanal.K.g, o = g.worldToLocal(strahl.ray.origin.clone()), r = strahl.ray.direction.clone().applyQuaternion(g.quaternion.clone().invert()), t = ((o.z < 0 ? -.0775 : .0775) - o.z) / r.z; return t > 0 ? { x: o.x + r.x * t + .72, y: o.y + r.y * t } : null; }
function marke(x, y, weit = .022) { const p = anDerWand(x, y); if (kanal.leer || !p || p.y < -.03 || p.y > .3) return -1; const d = kanal.marken.map(m => Math.abs(m - p.x)), i = d[0] < d[1] ? 0 : 1; return d[i] < weit ? i : -1; }
const treffer = (x, y, finger) => { const gut = z => kanal.knoepfe.includes(z), z = finger ? app.zielUm(x, y, gut) : app.zielAt(x, y); return gut(z) ? z : null; };
const MARKE = [0, 1].map(i => ({ text: () => ['rote', 'blaue'][i] + ' Marke verschieben', tun() {} }));
function ziel() { if (!offen || !zeiger || zieht) { if (zieht) app.flaeche.style.cursor = zieht.marke >= 0 ? 'grabbing' : ''; return null; } const i = marke(...zeiger), z = i >= 0 ? MARKE[i] : treffer(...zeiger); app.flaeche.style.cursor = i >= 0 ? 'grab' : z ? 'pointer' : ''; return z; }
function zoome(f, x) { const alt = sicht.d; sicht.d = klemm(sicht.d * f, .45, 3); const p = anDerWand(x, innerHeight / 2); if (p && f < 1) sicht.x = klemm(sicht.x + (p.x - .72 - sicht.x) * (1 - sicht.d / alt), -.6, .6); else if (f > 1) sicht.x *= klemm(1 - (sicht.d - alt) / 1.2, 0, 1); app.unruhe(); }

export function richteWellenplatzEin(a) {
  app = a; app.wellenplatz = wellenplatz; baueTafel(); const F = app.flaeche;
  F.addEventListener('pointerdown', e => { if (!offen) return; F.setPointerCapture?.(e.pointerId); finger.set(e.pointerId, [e.clientX, e.clientY]); if (finger.size > 1) { zieht = null; return; } const i = marke(e.clientX, e.clientY, e.pointerType === 'touch' ? .045 : .022); zieht = { x: e.clientX, y: e.clientY, t: performance.now(), weg: 0, marke: i, z: i < 0 ? treffer(e.clientX, e.clientY, e.pointerType === 'touch') : null }; if (i >= 0) zieht.dx = kanal.marken[i] - anDerWand(e.clientX, e.clientY).x; });
  F.addEventListener('pointermove', e => {
    if (!offen) return; if (e.pointerType !== 'touch') zeiger = [e.clientX, e.clientY]; app.unruhe(); const alt = finger.get(e.pointerId); if (!alt) return; if (finger.size > 1) { const [p, q] = [...finger.values()], d0 = Math.hypot(p[0] - q[0], p[1] - q[1]); finger.set(e.pointerId, [e.clientX, e.clientY]); const [r, s] = [...finger.values()], d1 = Math.hypot(r[0] - s[0], r[1] - s[1]); if (d0 > 5 && d1 > 5) zoome(d0 / d1, (r[0] + s[0]) / 2); return; }
    finger.set(e.pointerId, [e.clientX, e.clientY]); if (!zieht) return; const dx = e.clientX - zieht.x, dy = e.clientY - zieht.y; zieht.x = e.clientX; zieht.y = e.clientY; zieht.weg += Math.abs(dx) + Math.abs(dy);
    if (zieht.marke >= 0) { const p = anDerWand(e.clientX, e.clientY); if (p) kanal.setzeMarke(zieht.marke, p.x + zieht.dx); } else if (zieht.weg > 6) { sicht.a -= dx * .005; sicht.b = klemm(sicht.b + dy * .005, -.12, 1.5); }
  });
  const ende = e => { finger.delete(e.pointerId); if (!offen || !zieht) return; const z = zieht; zieht = null; if (e.type === 'pointerup' && z.weg < 8 && performance.now() - z.t < 500) z.z?.tun(); app.unruhe(); }; F.addEventListener('pointerup', ende); F.addEventListener('pointercancel', ende); F.addEventListener('pointerleave', () => { zeiger = null; });
  F.addEventListener('wheel', e => { if (offen) zoome(Math.exp(klemm(e.deltaY, -120, 120) * .0014), e.clientX); }, { passive: true }); addEventListener('resize', () => { if (offen) passe(); });
  addEventListener('keydown', e => { if (!offen || e.ctrlKey || e.metaKey || e.altKey || e.repeat || document.querySelector('dialog[open]')) return; const feld = /^(SELECT|INPUT|BUTTON|SUMMARY)$/.test(e.target.tagName); if (e.key === 'Escape' || e.code === 'KeyV') { e.preventDefault(); schliesse(); } else if (e.code === 'Space' && !feld) { e.preventDefault(); kanal.stoppuhr(); } else if (e.code === 'KeyP') { kanal.zeit = kanal.zeit ? 0 : 1; kanal.melde(); } else if (e.code === 'KeyM' && !kanal.leer) kanal.schalte(); });
}
