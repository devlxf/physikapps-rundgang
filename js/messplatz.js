// Versuchsplatz: feste Ansicht auf den Aufbau mit freiem Mauszeiger, daneben
// Einstellungen, Messwerte und Auswertung. Auch ohne diese Ansicht lässt sich
// der Versuch im Rundgang bedienen; das Protokoll läuft immer mit.
import * as THREE from 'three';
import { RAEUME } from './plan.js';
import { BAHN, MASSE, STOSS, G, ausgleich } from './fahrphysik.js';
import { versuche, zahl, anzeigetext, NEIGUNG, FUSSHUB, ZUBEHOER } from './versuch.js';

const $ = s => document.querySelector(s), klemm = (x, a, b) => Math.min(b, Math.max(a, x)), mittel = l => l.reduce((a, b) => a + b, 0) / l.length;
let app = null, V = null, k = 0, zeiger = null, zieht = null; const finger = new Map(), sicht = { a: 0, b: .66, d: 1.4, z: new THREE.Vector3() }, strahl = new THREE.Raycaster();
export const platz = { get offen() { return !!V; }, get versuch() { return V; }, oeffne, schliesse, ziel, kamera, folge, greifend: () => [...versuche].find(v => v.greift !== null) };

// ---------------------------------------------------------------- Protokoll
// Eine Messreihe je Einstellung (Antrieb, Masse, Neigung, Stoß); darin eine Zeile je Weg.
// Wiederholte Messungen werden gemittelt.
function trageEin(v, lauf, s, w) {
  const P = v.protokoll ||= { reihen: new Map(), wahl: null, bild: 's-t', gerade: false }; let r = P.reihen.get(lauf.schluessel); if (!r) P.reihen.set(lauf.schluessel, r = { ...lauf, zeilen: [] }); let z = r.zeilen.find(z => Math.abs(z.s - s) < 5e-4);
  if (!z) { r.zeilen.push(z = { s, t: [], d: [], auf: lauf.mA > 0 && s > v.fahrt.fall }); r.zeilen.sort((a, b) => a.s - b.s); } z[lauf.art === 'lauf' ? 't' : 'd'].push(w); P.wahl = lauf.schluessel; if (V === v) maleProtokoll();
}
const werte = z => ({ s: z.s, t: z.t.length ? mittel(z.t) : null, d: z.d.length ? mittel(z.d) : null, v: z.d.length ? 2 * BAHN.blende / mittel(z.d) : null, auf: z.auf });
function beschleunigungAus(r) { const p = r.zeilen.map(werte).filter(z => z.t && !z.auf); return p.length && !r.stoss ? 2 * ausgleich(p.map(z => [z.t * z.t, z.s]), true).b : null; }

// ---------------------------------------------------------------- Diagramme
const BILDER = {
  's-t': { name: 's über t', x: 't in s', y: 's in cm', p: z => z.t && [z.t, z.s * 100] }, 's-t2': { name: 's über t²', x: 't² in s²', y: 's in cm', p: z => z.t && [z.t * z.t, z.s * 100] },
  'v-t': { name: 'v über t', x: 't in s (Mitte der Dunkelzeit)', y: 'v in m/s', p: z => z.t && z.v && [z.t + z.d / 2, z.v] }, 'v2-s': { name: 'v² über s', x: 's in cm', y: 'v² in m²/s²', p: z => z.v && [z.s * 100, z.v * z.v] }, 'a-F': { name: 'a über F', x: 'antreibende Kraft F in N', y: 'a in m/s²' }, 'a-m': { name: 'a über 1/m', x: '1/Gesamtmasse in 1/kg', y: 'a in m/s²' },
};
function kurve(art, r, reihe) { // Ausgleich: Funktion und was sie bedeutet
  const gut = r.filter(q => !q.auf).map(q => q.p); if (gut.length < 2) return null; const a = (x, n = 2) => zahl(x, n);
  if (V.spiel) { const c = art === 's-t' ? ausgleich(gut.map(([t, s]) => [t * t, s]), true) : ausgleich(gut, art === 's-t2' || art === 'v-t'), t = { 's-t': 'Parabel s = ½·a·t²', 's-t2': 'Ursprungsgerade: Die Steigung ist a/2', 'v-t': 'Ursprungsgerade: Die Steigung ist a', 'v2-s': 'Gerade: Die Steigung ist 2a' }[art]; return c && t ? { f: x => art === 's-t' ? c.b * x * x : (c.a || 0) + c.b * x, text: t } : null; }
  if (art === 's-t') { if (reihe.stoss) { const c = ausgleich(gut, false); return c && { f: x => c.a + c.b * x, text: `Gerade: Steigung ${a(c.b / 100)} m/s` }; } const c = ausgleich(gut.map(([t, s]) => [t * t, s]), true); return { f: x => c.b * x * x, text: `Parabel s = ½·a·t² mit a = ${a(c.b / 50)} m/s²` }; }
  if (art === 's-t2') { const c = ausgleich(gut, true); return { f: x => c.b * x, text: `Steigung ${a(c.b / 100, 3)} m/s² = a/2, also a = ${a(c.b / 50)} m/s²` }; }
  if (art === 'v-t') { const c = ausgleich(gut, !reihe.stoss); return c && { f: x => c.a + c.b * x, text: `Steigung: a = ${a(c.b)} m/s²` }; }
  if (art === 'v2-s') { const c = ausgleich(gut, false); return c && { f: x => c.a + c.b * x, text: `Steigung ${a(c.b * 100)} m/s² = 2a, also a = ${a(c.b * 50)} m/s²` }; }
  if (art === 'a-m') { const c = ausgleich(gut, true); return c && { f: x => c.b * x, text: `Ursprungsgerade: Die Steigung ist die Kraft, F = ${a(c.b, 3)} N` }; }
  const c = ausgleich(gut, false); return c && c.b > 0 && { f: x => c.a + c.b * x, text: `1/Steigung = ${a(1 / c.b, 3)} kg (beschleunigte Masse)` };
}
const teilung = (max, n) => { const r = max / n, z = 10 ** Math.floor(Math.log10(r)), s = [1, 2, 2.5, 5, 10].find(f => f * z >= r) * z; return s; };
function maleBild() {
  const P = V.protokoll, el = $('#bildflaeche'), notiz = $('#bildnotiz'); $('#platz .auswertung').hidden = !P?.reihen.size; if (!P?.reihen.size) return; const art = P.bild, B = BILDER[art], mein = P.reihen.get(P.wahl); let gruppen = [];
  if (art === 'a-F') { const l = [...P.reihen.values()].filter(r => r.mA > 0).map(r => [r, beschleunigungAus(r)]).filter(([, a]) => a !== null), g = m => l.filter(([r]) => (Math.abs(r.m - mein.m) < 1e-6 && Math.abs(r.winkel - mein.winkel) < 1e-6) === m).map(([r, a]) => ({ p: [r.mA * G, a], titel: r.titel })); gruppen = [{ punkte: g(false) }, { punkte: g(true), ich: true }]; }
  else if (art === 'a-m') gruppen = [{ ich: true, punkte: [...P.reihen.values()].filter(r => r.mA > 0 && Math.abs(r.mA - mein.mA) < 1e-6 && Math.abs(r.winkel - mein.winkel) < 1e-6).map(r => [r, beschleunigungAus(r)]).filter(([, a]) => a !== null).map(([r, a]) => ({ p: [1 / r.m, a], titel: r.titel })) }];
  else for (const r of P.reihen.values()) gruppen.push({ ich: r === mein, reihe: r, punkte: r.zeilen.map(werte).map(z => ({ p: B.p(z), auf: z.auf, titel: r.titel })).filter(q => q.p) }); gruppen.sort((a, b) => !!a.ich - !!b.ich); gruppen = gruppen.filter(g => g.punkte.length);
  const W = Math.max(260, el.clientWidth), H = 236, L = 46, R = 14, O = 12, U = 38; if (!gruppen.length) { el.innerHTML = ''; notiz.textContent = { 'v-t': 'Dafür braucht jeder Weg eine Laufzeit und eine Dunkelzeit.', 'v2-s': 'Dafür den Timer auf Dunkelzeit stellen.', 'a-F': 'Dafür die Laufzeit bei verschiedenen Massen am Faden messen.', 'a-m': 'Dafür die Laufzeit bei gleicher Masse am Faden mit 0 g, 400 g und 800 g Zusatzmasse messen.' }[art] || 'Dafür den Timer auf Laufzeit stellen.'; return; }
  const alle = gruppen.flatMap(g => g.punkte.map(q => q.p)), sx = teilung(Math.max(...alle.map(p => p[0])) * 1.06, 5), sy = teilung(Math.max(...alle.map(p => p[1])) * 1.08, 4), X1 = Math.ceil(Math.max(...alle.map(p => p[0])) * 1.03 / sx) * sx, Y1 = Math.ceil(Math.max(...alle.map(p => p[1])) * 1.03 / sy) * sy, X = x => L + x / X1 * (W - L - R), Y = y => H - U - y / Y1 * (H - U - O), nk = s => Math.max(0, -Math.floor(Math.log10(s) + 1e-9)) + (/^2.?5/.test((s / 10 ** Math.floor(Math.log10(s) + 1e-9)).toPrecision(2)) ? 1 : 0);
  let svg = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Diagramm ${B.name}">`; for (let i = 0; i * sy <= Y1 + 1e-9; i++) svg += `<path d="M${L} ${Y(i * sy)}H${W - R}" class="${i ? 'gitter' : 'achse'}"/><text x="${L - 7}" y="${Y(i * sy) + 4}" text-anchor="end">${zahl(i * sy, nk(sy))}</text>`; for (let i = 0; i * sx <= X1 + 1e-9; i++) svg += `<text x="${X(i * sx)}" y="${H - U + 17}" text-anchor="middle">${zahl(i * sx, nk(sx))}</text><path d="M${X(i * sx)} ${H - U}v4" class="achse"/>`;
  svg += `<text x="${W - R}" y="${H - 4}" text-anchor="end" class="name">${B.x}</text><text x="${L + 6}" y="${O + 8}" class="name">${B.y}</text>`; const ich = gruppen.find(g => g.ich), K = P.gerade && ich ? kurve(art, ich.punkte, mein) : null; if (K) { let d = ''; for (let i = 0; i <= 60; i++) { const x = X1 * i / 60, y = K.f(x); if (y >= 0 && y <= Y1) d += `${d ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(y).toFixed(1)}`; } svg += `<path d="${d}" class="kurve"/>`; }
  for (const g of gruppen) { for (const q of g.punkte) svg += `<circle cx="${X(q.p[0]).toFixed(1)}" cy="${Y(q.p[1]).toFixed(1)}" r="${g.ich ? 5 : 4}" class="${g.ich ? 'ich' : 'andere'}${q.auf ? ' hohl' : ''}"/>`; }
  el.innerHTML = svg + '</svg><output hidden></output>'; notiz.textContent = [K && K.text + '.', ich?.punkte.some(q => q.auf) ? 'Hohle Punkte: Der Gewichtsteller stand schon auf dem Boden, sie zählen beim Ausgleich nicht mit.' : '', gruppen.length > 1 && art !== 'a-F' ? 'Grau: andere Messreihen.' : '', P.gerade && !K && ich ? 'Für einen Ausgleich fehlen noch Punkte.' : '', art === 'v-t' && ich && ich.punkte.length < mein.zeilen.length ? 'Nur Wege mit Laufzeit und Dunkelzeit erscheinen hier.' : ''].filter(Boolean).join(' ');
  const tip = el.querySelector('output'), punkte = gruppen.flatMap(g => g.punkte.map(q => ({ ...q, x: X(q.p[0]), y: Y(q.p[1]) }))); el.onpointermove = e => { const b = el.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, n = punkte.reduce((a, q) => { const d = Math.hypot(q.x - x, q.y - y); return d < (a?.d ?? 28) ? { q, d } : a; }, null)?.q; tip.hidden = !n; if (n) { tip.innerHTML = ''; const f = document.createElement('b'); f.textContent = `${zahl(n.p[0], 3)} | ${zahl(n.p[1], 3)}`; tip.append(f, n.titel); tip.style.left = klemm(n.x - 80, 0, b.width - 170) + 'px'; tip.style.top = (n.y > 80 ? n.y - 62 : n.y + 14) + 'px'; } }; el.onpointerleave = () => { tip.hidden = true; };
}
function maleProtokoll() {
  const P = V.protokoll, n = P?.reihen.size || 0, wahl = $('#reihe'); $('#platz .messwerte').hidden = !n; $('#platz .leer').hidden = !!n; if (n) {
    if (!P.reihen.has(P.wahl)) P.wahl = [...P.reihen.keys()].at(-1); wahl.replaceChildren(...[...P.reihen].map(([key, r]) => new Option(r.titel, key, false, key === P.wahl))); const r = P.reihen.get(P.wahl);
    $('#platz tbody').replaceChildren(...r.zeilen.map(z => { const w = werte(z), tr = document.createElement('tr'), zelle = (t, m) => { const d = document.createElement('td'); d.textContent = t; if (m > 1) { const s = document.createElement('sub'); s.textContent = '×' + m; s.title = `Mittelwert aus ${m} Messungen`; d.append(s); } tr.append(d); }; zelle(zahl(z.s * 100) + (z.auf ? ' *' : '')); zelle(w.t ? zahl(w.t, 3) : '–', z.t.length); zelle(w.d ? zahl(w.d, 4) : '–', z.d.length); zelle(w.v ? zahl(w.v, 3) : '–'); const d = document.createElement('td'), b = document.createElement('button'); b.textContent = '✕'; b.title = 'Zeile löschen'; b.setAttribute('aria-label', `Zeile s = ${zahl(z.s * 100)} cm löschen`); b.onclick = () => { r.zeilen.splice(r.zeilen.indexOf(z), 1); if (!r.zeilen.length) P.reihen.delete(r.schluessel); maleProtokoll(); }; d.append(b); tr.append(d); return tr; })); $('#sternchen').hidden = !r.zeilen.some(z => z.auf);
  } maleBild();
}
function alsText() { const z = ['Messreihe\ts in cm\tt in s\tDunkelzeit in s\tv in m/s']; for (const r of V.protokoll.reihen.values()) for (const q of r.zeilen.map(werte)) z.push([r.titel, zahl(q.s * 100), q.t ? zahl(q.t, 4) : '', q.d ? zahl(q.d, 4) : '', q.v ? zahl(q.v, 4) : ''].join('\t')); return z.join('\n'); }

// ---------------------------------------------------------------- Einstellungen
const REGLER = [ // Name, Anzeige, [kleiner, größer], braucht
  ['Masse am Faden', v => v.fahrt.faden ? v.mFaden + ' g' : 'kein Antrieb', (v, d) => { const f = v.fahrt, n = (f.faden ? f.stueck : -1) + d; if (n < -1 || n > MASSE.stuecke) return null; return () => { if (n < 0) v.stelle('faden', false); else { v.stelle('faden', true); v.stelle('stueck', n); } }; }, v => v.zugMoeglich],
  ['Zusatzmasse', v => v.fahrt.klotz * 400 + ' g', (v, d) => { const n = v.fahrt.klotz + d; return n < 0 || n > 2 ? null : () => v.stelle('klotz', n); }, v => v.hat.has('last')],
  ['Neigung', v => NEIGUNG[v.t.stufe] + '°', (v, d) => { const n = v.t.stufe + d; return n < 0 || n >= NEIGUNG.length ? null : () => v.stelle('neigung', n); }, () => true],
  ['Stellschraube', v => v.t.stufe ? '–' : '+' + zahl(v.fuss, v.fuss % 1 ? 1 : 0) + ' mm', (v, d) => { const n = FUSSHUB.indexOf(v.fuss) + d; return v.t.stufe || n < 0 || n >= FUSSHUB.length ? null : () => v.stelle('fuss', FUSSHUB[n]); }, () => true],
  ['Startstoß', v => v.fahrt.stoss ? 'Stufe ' + v.fahrt.stoss : 'ohne', (v, d) => { const n = v.fahrt.stoss + d; return n < 0 || n >= STOSS.length ? null : () => v.stelle('stoss', n); }, v => v.hat.has('start')],
  ...[0, 1].map(i => ['Lichtschranke ' + (i + 1), v => 's = ' + zahl(v.weg(i) * 100) + ' cm', (v, d) => () => v.schiebe(i, v.fahrt.schranken[i] + d * .05), v => v.hat.has('schranken')]),
];
let zeilen = [];
function baueTafel() {
  const z = $('#regler'); zeilen = REGLER.map(([name, , tun]) => { const d = document.createElement('div'), n = document.createElement('span'), o = document.createElement('output'), [a, b] = [-1, 1].map(r => { const k = document.createElement('button'); k.textContent = r < 0 ? '−' : '+'; k.setAttribute('aria-label', `${name} ${r < 0 ? 'verringern' : 'erhöhen'}`); k.onclick = () => tun(V, r)?.(); return k; }); n.textContent = name; d.append(n, a, o, b); z.append(d); return { d, o, a, b }; });
  for (const b of document.querySelectorAll('#zeitart button')) b.onclick = () => V.stelle('art', b.value); $('#starte').onclick = () => V.los(); $('#nulle').onclick = () => V.nulle(); $('#platz .zu').onclick = () => schliesse(); $('#abbau').onclick = () => { const v = V; schliesse(); v.abbauen(); }; $('#holen').onclick = () => V.alles(); $('#anleitung').onclick = () => app.oeffneAkte({ teil: V.t });
  $('#reihe').onchange = e => { V.protokoll.wahl = e.target.value; maleProtokoll(); }; $('#bildwahl').replaceChildren(...Object.entries(BILDER).map(([k, b]) => new Option(b.name, k))); $('#bildwahl').onchange = e => { V.protokoll.bild = e.target.value; maleBild(); }; $('#gerade').onchange = e => { V.protokoll.gerade = e.target.checked; maleBild(); };
  $('#kopieren').onclick = async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText(alsText()); b.textContent = 'Kopiert'; } catch { b.textContent = 'Nicht möglich'; } setTimeout(() => { b.textContent = 'Kopieren'; }, 1600); }; $('#loeschen').onclick = () => { V.protokoll.reihen.delete(V.protokoll.wahl); maleProtokoll(); };
  $('#platz').addEventListener('click', e => { if (e.detail && e.target.tagName === 'BUTTON') e.target.blur(); }); // damit die Leertaste danach wieder startet
}
function maleTafel() {
  if (!V) return; const v = V, f = v.fahrt, fahrt = v.hat.has('wagen') && (f.laeuft || v.holt), fehlt = v.fehlt(); REGLER.forEach(([, wert, tun, da], i) => { const z = zeilen[i], an = da(v); z.d.classList.toggle('aus', !an); z.o.textContent = an ? wert(v) : '–'; const fest = v.spiel && i < 5; z.a.disabled = !an || fahrt || fest || !tun(v, -1); z.b.disabled = !an || fahrt || fest || !tun(v, 1); }); $('#abbau').hidden = !!v.spiel;
  const S = $('#starte'), kann = v.hat.has('wagen') && v.hat.has('start'); S.disabled = !kann || v.holt; S.textContent = v.bereit ? 'Wagen starten' : 'Wagen zurückholen'; for (const b of document.querySelectorAll('#zeitart button')) b.setAttribute('aria-pressed', b.value === v.timer.art);
  $('#fehlt').hidden = !fehlt.length; $('#fehlt span').textContent = 'Es fehlt noch: ' + fehlt.map(k => ZUBEHOER[k][0]).join(', ') + '. Alles liegt in Schrank 4 von A314.'; const text = [`Gesamtmasse ${v.mGesamt} g (Wagen${v.zugMoeglich && f.faden ? ', Gewichtsteller' : ''} und alle Gewichte).`]; if (!v.kante) text.push('Hier ist keine freie Tischkante, deshalb fehlt die Umlenkrolle.'); else if (v.zugMoeglich && f.faden) text.push(`Nach ${zahl(f.fall * 100, 0)} cm setzt der Gewichtsteller auf dem Boden auf.`); $('#lage').textContent = text.join(' ');
}
const maleUhr = () => { if (V) { $('#uhr').textContent = V.hat.has('timer') ? anzeigetext(V.timer.anzeige).replace('.', ',').replace(/^,/, '0,') + ' s' : '– s'; maleTafel(); } };

// ---------------------------------------------------------------- Öffnen, schließen, Blick
const seitlich = () => innerWidth >= 760 || innerWidth > innerHeight * 1.2;
function rand() { const p = $('#platz').getBoundingClientRect(); return seitlich() ? [p.width, 0] : [0, p.height]; }
function passe() { const [r, u] = rand(), h = Math.tan(app.kamera.fov * Math.PI / 360), b = h * app.kamera.aspect * (innerWidth - r) / innerWidth; sicht.d = klemm(.9 / b, .85, 2.7); if (u) sicht.b = .8; }
const hebe = () => { sicht.w = V.fahrt.winkel; sicht.z.y = .1 + .5 * Math.sin(sicht.w); }; // schräge Bahn: Blick etwas höher
function oeffne(v) {
  if (v?.t) v.t.anfang = null;
  if (V === v) return; if (V) schliesse(); const g = platz.greifend(); g?.lass(); V = v; Object.assign(sicht, { a: 0, b: .66 }); hebe(); sicht.z.x = .02; sicht.z.z = .06; app.steuerung.aktiv = false; app.steuerung.taste = {}; app.steuerung.knueppel = null; document.exitPointerLock?.(); $('#platz').hidden = false; document.body.classList.add('platz'); if (v.protokoll) { $('#bildwahl').value = v.protokoll.bild; $('#gerade').checked = v.protokoll.gerade; } else { $('#bildwahl').value = 's-t'; $('#gerade').checked = false; } passe(); zeiger = null; maleUhr(); maleProtokoll(); app.unruhe(1200);
}
function schliesse(v = V) { if (!V || v !== V) return; if (V.greift !== null) V.lass(); V = null; zieht = null; finger.clear(); $('#platz').hidden = true; document.body.classList.remove('platz'); app.flaeche.style.cursor = ''; app.unruhe(1200); app.weiter(); }
const P = new THREE.Vector3(), Z = new THREE.Vector3(), Q = new THREE.Quaternion(), M = new THREE.Matrix4(), HOCH = new THREE.Vector3(0, 1, 0), letzt = { p: new THREE.Vector3(), q: new THREE.Quaternion(), r: [0, 0] };
const welt = (a, z) => { const o = V.t.ort; return z.applyAxisAngle(HOCH, o.g).add(P.set(o.x, o.y, o.z)); };
function kamera(dt) { // überblendet zwischen Rundgang und Versuchsplatz
  const K = app.kamera; if (!V && k <= 0) return; k = klemm(k + (V ? dt : -dt) / .6, 0, 1); const e = k * k * (3 - 2 * k);
  if (V) {
    const R = RAEUME[V.t.raum], c = Math.cos(sicht.b); Z.copy(sicht.z); welt(0, Z); let d = sicht.d; for (let i = 0; i < 12; i++, d *= .9) { letzt.p.set(Math.sin(sicht.a) * c, Math.sin(sicht.b), Math.cos(sicht.a) * c).applyAxisAngle(HOCH, V.t.ort.g).multiplyScalar(d).add(Z); if (letzt.p.x > R.x0 + .12 && letzt.p.x < R.x1 - .12 && letzt.p.z > R.z0 + .12 && letzt.p.z < R.z1 - .12 && letzt.p.y < R.h - .2) break; }
    letzt.q.setFromRotationMatrix(M.lookAt(letzt.p, Z, HOCH)); letzt.r = rand();
  }
  K.position.lerp(letzt.p, e); Q.copy(K.quaternion).slerp(letzt.q, e); K.quaternion.copy(Q); const [r, u] = letzt.r; if (k > 0) K.setViewOffset(innerWidth, innerHeight, r / 2 * e, u / 2 * e, innerWidth, innerHeight); else K.clearViewOffset(); if (k < 1) app.unruhe(200);
}
const richte = (x, y) => { strahl.setFromCamera(new THREE.Vector2(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), app.kamera); return strahl.ray; };
const treffer = (x, y, finger) => { const gut = z => z?.versuch === V && !z.platz, z = finger ? app.zielUm(x, y, gut) : app.zielAt(x, y); return gut(z) ? z : null; };
function ziel() { const z = V && zeiger && !zieht ? treffer(...zeiger) : null; app.flaeche.style.cursor = zieht?.was !== undefined ? 'grabbing' : z ? (z.zieh === undefined ? 'pointer' : 'grab') : ''; return z; }
function folge() { // im Rundgang folgt das Gegriffene dem Fadenkreuz
  const v = platz.greifend(); if (!v || V) return; const o = v.t.ort, s = app.steuerung; if (Math.hypot(o.x - s.x, o.z - s.z) > 3.2) { v.lass(); return; } v.folge(richte(innerWidth / 2, innerHeight / 2));
}
function zoome(f, x, y) { const alt = sicht.d; sicht.d = klemm(sicht.d * f, .28, 3); const r = richte(x, y), t = (V.t.ort.y + .1 - r.origin.y) / r.direction.y; if (t > 0 && t < 4 && f < 1) { const q = r.at(t, new THREE.Vector3()).sub(P.set(V.t.ort.x, V.t.ort.y, V.t.ort.z)).applyAxisAngle(HOCH, -V.t.ort.g); sicht.z.lerp(q, 1 - sicht.d / alt); } else if (f > 1) sicht.z.lerp(P.set(.02, .1 + .5 * Math.sin(sicht.w), .06), klemm((sicht.d - alt) / 1.5, 0, 1)); sicht.z.x = klemm(sicht.z.x, -.8, .85); sicht.z.z = klemm(sicht.z.z, -.2, .3); app.unruhe(); }

export function richtePlatzEin(a) {
  app = a; app.messplatz = platz; baueTafel(); const F = app.flaeche;
  F.addEventListener('pointerdown', e => { if (!V) return; F.setPointerCapture?.(e.pointerId); finger.set(e.pointerId, [e.clientX, e.clientY]); if (finger.size > 1) { if (zieht?.was !== undefined) V.lass(); zieht = null; return; } const z = treffer(e.clientX, e.clientY, e.pointerType === 'touch'); zieht = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), z, weg: 0 }; if (z?.zieh === 0 || z?.zieh === 1) { zieht.was = z.zieh; V.greife(z.zieh); } });
  F.addEventListener('pointermove', e => {
    if (!V) return; if (e.pointerType !== 'touch') zeiger = [e.clientX, e.clientY]; app.unruhe(); const alt = finger.get(e.pointerId); if (!alt) return; if (finger.size > 1) { const [p, q] = [...finger.values()], d0 = Math.hypot(p[0] - q[0], p[1] - q[1]); finger.set(e.pointerId, [e.clientX, e.clientY]); const [r, s] = [...finger.values()], d1 = Math.hypot(r[0] - s[0], r[1] - s[1]); if (d0 > 5 && d1 > 5) zoome(d0 / d1, (r[0] + s[0]) / 2, (r[1] + s[1]) / 2); return; }
    finger.set(e.pointerId, [e.clientX, e.clientY]); if (!zieht) return; const dx = e.clientX - zieht.x, dy = e.clientY - zieht.y; zieht.x = e.clientX; zieht.y = e.clientY; zieht.weg += Math.abs(dx) + Math.abs(dy); if (zieht.z?.zieh === 'wagen' && zieht.was === undefined && zieht.weg > 7) { zieht.was = 'wagen'; V.greife('wagen'); }
    if (zieht.was !== undefined) V.folge(richte(e.clientX, e.clientY)); else if (zieht.weg > 6) { sicht.a -= dx * .005; sicht.b = klemm(sicht.b + dy * .005, .06, 1.52); }
  });
  const ende = e => { finger.delete(e.pointerId); if (!V || !zieht) return; const z = zieht; zieht = null; if (z.was !== undefined) V.lass(); else if (e.type === 'pointerup' && z.weg < 8 && performance.now() - z.t < 500) z.z?.tun(); app.unruhe(); }; F.addEventListener('pointerup', ende); F.addEventListener('pointercancel', ende); F.addEventListener('pointerleave', () => { zeiger = null; });
  F.addEventListener('wheel', e => { if (V) zoome(Math.exp(klemm(e.deltaY, -120, 120) * .0014), e.clientX, e.clientY); }, { passive: true }); addEventListener('resize', () => { if (V) { passe(); maleBild(); } });
  addEventListener('keydown', e => { if (!V || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return; const feld = /^(SELECT|INPUT|BUTTON|SUMMARY)$/.test(e.target.tagName); if (e.key === 'Escape' || (e.code === 'KeyV' && !e.repeat)) { e.preventDefault(); schliesse(); } else if (e.code === 'Space' && !feld) { e.preventDefault(); if (!e.repeat) V.los(); } else if (e.repeat || e.target.tagName === 'SELECT') return; else if (e.code === 'KeyR') V.nulle(); else if (e.code === 'KeyU') app.oeffneAkte({ teil: V.t }); else if (e.code === 'KeyT') V.stelle('neigung', (V.t.stufe + 1) % NEIGUNG.length); });
}
// Jeder neue Versuch meldet sich hier an
export function verbinde(v) { v.beiMesswert = (lauf, s, w) => trageEin(v, lauf, s, w); v.beiAenderung = () => { if (V === v) { maleTafel(); if (sicht.w !== v.fahrt.winkel) hebe(); } }; v.beiBild = () => { if (V === v) maleUhr(); }; }
