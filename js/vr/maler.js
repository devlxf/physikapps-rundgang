// Malt ein Stück der normalen Oberfläche auf eine Leinwand, damit es in der VR-Brille als Tafel im Raum schweben kann.
// Gemalt wird, was im Dokument wirklich steht: Flächen, Ränder, Texte, Bilder, Regler. Zeichenflächen (canvas) bleiben
// frei, sie bekommen eine eigene Ebene (tafeln.js). Das Malen macht Pausen, damit kein Bild ausfällt.
const nichts = /^(rgba\(0, 0, 0, 0\)|transparent)$/, zahl = parseFloat, EBEN = { b: 0, c: '', s: 'none' };
let stile = new WeakMap(), texte = new WeakMap();
export const vergissStile = () => { stile = new WeakMap(); texte = new WeakMap(); };
const messe = document.createElement('canvas').getContext('2d'), hoehen = new Map();
// Anteil der Zeilenhöhe, der über der Grundlinie liegt
const ueberLinie = schrift => { let a = hoehen.get(schrift); if (a === undefined) { messe.font = schrift; const m = messe.measureText('Hg'); a = m.fontBoundingBoxAscent / (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent) || .8; hoehen.set(schrift, a); } return a; };

function stil(el) {
  let s = stile.get(el); if (s) return s; const c = getComputedStyle(el), r = (b, f, a) => { const w = zahl(b); return w && a !== 'none' ? { b: w, c: f, s: a } : EBEN; };
  s = { weg: c.display === 'none', unsichtbar: c.visibility !== 'visible', deckung: +c.opacity, grund: nichts.test(c.backgroundColor) ? null : c.backgroundColor, verlauf: c.backgroundImage === 'none' ? null : verlaeufe(c), radius: [c.borderTopLeftRadius, c.borderTopRightRadius, c.borderBottomRightRadius, c.borderBottomLeftRadius].map(w => w.endsWith('%') ? w : zahl(w) || 0), rand: [r(c.borderTopWidth, c.borderTopColor, c.borderTopStyle), r(c.borderRightWidth, c.borderRightColor, c.borderRightStyle), r(c.borderBottomWidth, c.borderBottomColor, c.borderBottomStyle), r(c.borderLeftWidth, c.borderLeftColor, c.borderLeftStyle)], schatten: c.boxShadow === 'none' ? null : schatten(c.boxShadow), farbe: c.color, schrift: `${c.fontStyle} ${c.fontWeight} ${c.fontSize} ${c.fontFamily}`, gross: zahl(c.fontSize), gesperrt: c.letterSpacing === 'normal' ? '0px' : c.letterSpacing, umwandeln: c.textTransform, strich: c.textDecorationLine.includes('underline'), schneidet: c.overflowX !== 'visible' || c.overflowY !== 'visible', ort: c.position, z: c.zIndex === 'auto' ? 0 : +c.zIndex, zeiger: c.pointerEvents !== 'none', punkt: c.display === 'list-item' ? c.listStyleType : 'none', polster: [zahl(c.paddingTop) || 0, zahl(c.paddingRight) || 0, zahl(c.paddingBottom) || 0, zahl(c.paddingLeft) || 0], passt: c.objectFit, betont: c.accentColor, strichfarbe: c.stroke, fuellung: c.fill, unsichtbarText: c.webkitTextSecurity };
  stile.set(el, s); return s;
}
function schatten(t) { // nur, was hier vorkommt: eine Linie am Rand oder ein innerer Strich
  return t.split(/,(?![^(]*\))/).map(q => { const f = q.match(/(rgba?\([^)]*\)|#\w+)/)?.[0] || '#000', m = q.replace(f, '').match(/-?[\d.]+px/g)?.map(zahl) || []; return { f, x: m[0] || 0, y: m[1] || 0, weich: m[2] || 0, weit: m[3] || 0, innen: q.includes('inset') }; });
}
function verlaeufe(c) { // linear-gradient mit Stützstellen; Breite und Lage für die Fortschrittsbalken
  const teile = c.backgroundImage.split(/,\s*(?=linear-gradient)/), groessen = c.backgroundSize.split(/,\s*/), l = [];
  teile.forEach((t, i) => {
    if (!t.startsWith('linear-gradient(')) return; const innen = t.slice(16, t.lastIndexOf(')')).split(/,\s*(?![^(]*\))/); let w = 180; if (/deg$/.test(innen[0])) w = zahl(innen.shift()); else if (/^to /.test(innen[0])) { const z = innen.shift(); w = { 'to right': 90, 'to left': 270, 'to top': 0 }[z] ?? 180; }
    const halte = innen.flatMap(q => { const f = q.match(/^(rgba?\([^)]*\)|color\([^)]*\)|#\w+|\w+)/)[0], p = q.slice(f.length).trim().split(/\s+/).filter(Boolean); return p.length ? p.map(x => [f, x]) : [[f, null]]; }); const g = (groessen[i % groessen.length] || 'auto').split(/\s+/); l.push({ w, halte, g });
  }); return l.length ? l : null;
}
function form(g, x, y, b, h, r) { const k = Math.min(b, h) / 2, q = r.map(w => Math.min(k, typeof w === 'string' ? zahl(w) / 100 * Math.min(b, h) : w)); g.beginPath(); q.some(Boolean) ? g.roundRect(x, y, b, h, q) : g.rect(x, y, b, h); }
function maleVerlauf(g, v, x, y, b, h) {
  for (const { w, halte, g: [gb, gh] } of [...v].reverse()) {
    const B = !gb || gb === 'auto' ? b : gb.endsWith('%') ? b * zahl(gb) / 100 : zahl(gb), H = !gh || gh === 'auto' ? (gb && gb !== 'auto' && !gh ? h : h) : gh.endsWith('%') ? h * zahl(gh) / 100 : zahl(gh); if (B <= 0 || H <= 0) continue; const a = w * Math.PI / 180, dx = Math.sin(a), dy = -Math.cos(a), l = Math.abs(B * dx) + Math.abs(H * dy), mx = x + B / 2, my = y + H / 2, k = g.createLinearGradient(mx - dx * l / 2, my - dy * l / 2, mx + dx * l / 2, my + dy * l / 2); let letzt = 0;
    halte.forEach(([f, p], i) => { const o = p === null ? i / Math.max(1, halte.length - 1) : p.endsWith('%') ? zahl(p) / 100 : zahl(p) / l || 0; letzt = Math.min(1, Math.max(letzt, o)); try { k.addColorStop(letzt, f); } catch { /* unbekannte Farbe */ } }); g.fillStyle = k; g.fillRect(x, y, B, H);
  }
}
function kasten(g, s, x, y, b, h) {
  const aussen = s.schatten?.filter(q => !q.innen && !q.weich && (q.weit || q.x || q.y)); if (aussen) for (const q of aussen) { form(g, x - q.weit + q.x, y - q.weit + q.y, b + 2 * q.weit, h + 2 * q.weit, s.radius.map(r => typeof r === 'string' ? r : r ? r + q.weit : 0)); g.fillStyle = q.f; if (s.grund || s.verlauf) g.fill(); else { g.lineWidth = Math.max(1, q.weit); g.strokeStyle = q.f; g.stroke(); } }
  if (s.grund || s.verlauf) { form(g, x, y, b, h, s.radius); if (s.grund) { g.fillStyle = s.grund; g.fill(); } if (s.verlauf) { g.save(); g.clip(); maleVerlauf(g, s.verlauf, x, y, b, h); g.restore(); } }
  const innen = s.schatten?.filter(q => q.innen); if (innen) for (const q of innen) { g.fillStyle = q.f; if (q.weit) { form(g, x + q.weit / 2, y + q.weit / 2, b - q.weit, h - q.weit, s.radius); g.lineWidth = q.weit; g.strokeStyle = q.f; g.stroke(); } else if (q.y < 0) g.fillRect(x, y + h + q.y, b, -q.y); else if (q.y > 0) g.fillRect(x, y, b, q.y); }
  const [o, r, u, l] = s.rand; if (!(o.b || r.b || u.b || l.b)) return;
  if (o.b && o.b === r.b && o.b === u.b && o.b === l.b && o.c === u.c) { form(g, x + o.b / 2, y + o.b / 2, b - o.b, h - o.b, s.radius); g.lineWidth = o.b; g.strokeStyle = o.c; g.stroke(); return; }
  if (o.b) { g.fillStyle = o.c; g.fillRect(x, y, b, o.b); } if (r.b) { g.fillStyle = r.c; g.fillRect(x + b - r.b, y, r.b, h); } if (u.b) { g.fillStyle = u.c; g.fillRect(x, y + h - u.b, b, u.b); } if (l.b) { g.fillStyle = l.c; g.fillRect(x, y, l.b, h); }
}
const strecke = document.createRange();
function zeilen(n, P) { // Zeilen eines Textes, gemessen ab der Ecke seines Elements P
  const roh = n.data; if (!roh.trim()) return []; strecke.selectNodeContents(n); const r = strecke.getClientRects(), l = [], dazu = (t, q) => l.push({ t, x: q.left - P.left, y: q.top - P.top, b: q.width, h: q.height }); if (!r.length) return l; if (r.length === 1) { dazu(roh.replace(/\s+/g, ' ').trim(), r[0]); return l; }
  let jetzt = null; const teil = (a, b) => { strecke.setStart(n, a); strecke.setEnd(n, b); const q = strecke.getClientRects(); if (q.length > 1 && b - a > 1) { for (let i = a; i < b; i++) teil(i, i + 1); return; } const w = q[0]; if (!w || !w.width) return; if (jetzt && Math.abs(jetzt.o - w.top) < 3 && w.left >= jetzt.r - 2) { jetzt.b = b; jetzt.r = w.right; } else { if (jetzt) dazu(roh.slice(jetzt.a, jetzt.b).replace(/\s+/g, ' '), jetzt.q); jetzt = { a, b, o: w.top, r: w.right, q: w }; } };
  for (const m of roh.matchAll(/\S+/g)) teil(m.index, m.index + m[0].length); if (jetzt) dazu(roh.slice(jetzt.a, jetzt.b).replace(/\s+/g, ' '), jetzt.q); return l;
}
// Gezeichnete Symbole (svg) werden einmal in ein Bild umgewandelt
const symbole = new Map();
function symbol(el, b, h, s, dichte, fertig) {
  const k = el.outerHTML + s.farbe + s.strichfarbe + s.fuellung + Math.round(b) + 'x' + Math.round(h) + [...el.querySelectorAll('*')].map(q => getComputedStyle(q).display === 'none' ? 0 : 1).join(''); let e = symbole.get(k); if (e) return e.da ? e.bild : null; e = { da: false, bild: new Image() }; symbole.set(k, e);
  const kopie = el.cloneNode(true), a = [el, ...el.querySelectorAll('*')], c = [kopie, ...kopie.querySelectorAll('*')]; a.forEach((q, i) => { const w = getComputedStyle(q), z = c[i]; for (const n of ['fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'opacity', 'display', 'color', 'font', 'text-anchor', 'stroke-dasharray']) z.style.setProperty(n, w.getPropertyValue(n)); });
  kopie.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); kopie.setAttribute('width', b * dichte); kopie.setAttribute('height', h * dichte); kopie.style.cssText += ';width:auto;height:auto;transform:none;position:static;margin:0'; if (!kopie.getAttribute('viewBox')) kopie.setAttribute('viewBox', `0 0 ${b} ${h}`);
  e.bild.onload = () => { e.da = true; fertig(); }; e.bild.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(kopie)); return null;
}
const haken = (g, x, y, k) => { g.beginPath(); g.moveTo(x + k * .22, y + k * .52); g.lineTo(x + k * .43, y + k * .73); g.lineTo(x + k * .8, y + k * .27); g.lineWidth = k * .14; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); g.lineCap = 'butt'; };
function regler(g, el, s, x, y, b, h) {
  const a = +el.min || 0, e = el.max === '' ? 100 : +el.max, q = Math.min(1, Math.max(0, (+el.value - a) / (e - a || 1))), r = 9, m = y + h / 2, farbe = nichts.test(s.betont) || s.betont === 'auto' ? '#56b7e0' : s.betont, X = x + r + (b - 2 * r) * q; g.globalAlpha *= el.disabled ? .4 : 1; form(g, x, m - 3, b, 6, [3, 3, 3, 3]); g.fillStyle = 'rgba(255,255,255,.28)'; g.fill(); form(g, x, m - 3, X - x, 6, [3, 3, 3, 3]); g.fillStyle = farbe; g.fill(); g.beginPath(); g.arc(X, m, r, 0, 7); g.fill(); g.beginPath(); g.arc(X, m, 3.4, 0, 7); g.fillStyle = '#17203a'; g.fill();
}
function zeile(g, t, s, x, y, h) { g.font = s.schrift; g.letterSpacing = s.gesperrt; g.fillStyle = s.farbe; g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.fillText(s.umwandeln === 'uppercase' ? t.toUpperCase() : t, x, y + h * ueberLinie(s.schrift)); }

// Alles malen. ergebnis.treffer: was wo liegt, oberstes zuletzt; ergebnis.leinwaende: eingebettete Zeichenflächen
export function* male(wurzel, g, dichte, ergebnis, nochmal) {
  const R = wurzel.getBoundingClientRect(), X0 = R.left, Y0 = R.top, treffer = ergebnis.treffer = [], bilder = ergebnis.leinwaende = []; g.setTransform(dichte, 0, 0, dichte, 0, 0); g.clearRect(0, 0, R.width, R.height);
  const schneide = (a, b) => ({ x: Math.max(a.x, b.x), y: Math.max(a.y, b.y), X: Math.min(a.X, b.X), Y: Math.min(a.Y, b.Y) });
  function* teil(el, feld, deckung, klickbar) {
    const s = stil(el); if (s.weg) return; const r = el.getBoundingClientRect(), x = r.left - X0, y = r.top - Y0, b = r.width, h = r.height, art = el.tagName; deckung *= s.deckung; if (deckung < .01) return; if (el.disabled && art === 'BUTTON') deckung *= 1;
    const da = b > 0 && h > 0 && x < feld.X && y < feld.Y && x + b > feld.x && y + h > feld.y, zeiger = s.zeiger && klickbar !== false; if (!da && s.schneidet) return;
    if (da && !s.unsichtbar) {
      if (s.zeiger) treffer.push({ el, x: Math.max(x, feld.x), y: Math.max(y, feld.y), X: Math.min(x + b, feld.X), Y: Math.min(y + h, feld.Y), rx: x, ry: y }); g.globalAlpha = deckung; kasten(g, s, x, y, b, h);
      if (art === 'CANVAS') { bilder.push({ el, x: x + s.rand[3].b, y: y + s.rand[0].b, b: b - s.rand[1].b - s.rand[3].b, h: h - s.rand[0].b - s.rand[2].b, feld, passt: s.passt }); return; }
      if (art === 'IMG' || art === 'VIDEO') { const W = el.naturalWidth || el.videoWidth, H = el.naturalHeight || el.videoHeight; if (W && (art === 'VIDEO' || el.complete)) { let p = x, q = y, w = b, k = h; if (s.passt === 'contain') { const f = Math.min(b / W, h / H); w = W * f; k = H * f; p += (b - w) / 2; q += (h - k) / 2; } g.save(); g.beginPath(); g.rect(feld.x, feld.y, feld.X - feld.x, feld.Y - feld.y); g.clip(); try { g.drawImage(el, p, q, w, k); } catch { /* noch nicht geladen */ } g.restore(); } else if (art === 'IMG') el.addEventListener('load', nochmal, { once: true }); return; }
      if (art === 'svg' || art === 'SVG') { const q = symbol(el, b, h, s, dichte, nochmal); if (q) g.drawImage(q, x, y, b, h); return; }
      if (art === 'METER' || art === 'PROGRESS') { const a = +el.min || 0, e = +el.max || 1, q = Math.min(1, Math.max(0, (el.value - a) / (e - a))); form(g, x, y + h * .2, b, h * .6, [3, 3, 3, 3]); g.fillStyle = 'rgba(255,255,255,.25)'; g.fill(); form(g, x, y + h * .2, b * q, h * .6, [3, 3, 3, 3]); g.fillStyle = '#48ae83'; g.fill(); return; }
      if (art === 'INPUT') {
        if (el.type === 'range') { regler(g, el, s, x, y, b, h); return; }
        if (el.type === 'checkbox' || el.type === 'radio') { const k = Math.min(b, h), X = x + (b - k) / 2, Y = y + (h - k) / 2, rund = el.type === 'radio' ? k / 2 : 3; form(g, X, Y, k, k, [rund, rund, rund, rund]); g.fillStyle = el.checked ? '#56b7e0' : 'rgba(255,255,255,.18)'; g.fill(); g.lineWidth = 1.2; g.strokeStyle = el.checked ? '#56b7e0' : 'rgba(255,255,255,.7)'; g.stroke(); if (el.checked) { g.strokeStyle = '#17203a'; haken(g, X, Y, k); } return; }
        const leer = !el.value; g.save(); g.beginPath(); g.rect(x, y, b, h); g.clip(); if (leer) g.globalAlpha *= .6; zeile(g, leer ? el.placeholder : el.value, s, x + s.polster[3] + s.rand[3].b, y + (h - s.gross * 1.15) / 2, s.gross * 1.15); g.restore(); return;
      }
      if (art === 'SELECT') { g.save(); g.beginPath(); g.rect(x, y, b - 24, h); g.clip(); zeile(g, el.selectedOptions[0]?.label || '', s, x + s.polster[3] + 2, y + (h - s.gross * 1.15) / 2, s.gross * 1.15); g.restore(); g.beginPath(); g.moveTo(x + b - 20, y + h / 2 - 3); g.lineTo(x + b - 14, y + h / 2 + 3.5); g.lineTo(x + b - 8, y + h / 2 - 3); g.lineWidth = 2; g.strokeStyle = s.farbe; g.stroke(); return; }
      if (el.classList.contains('kreide')) { // das Kreidestück kommt im Stil aus ::before
        g.save(); g.translate(x + b / 2, y + h / 2); g.rotate(-.66); form(g, -16, -5.5, 32, 11, [3, 3, 3, 3]); g.fillStyle = getComputedStyle(el).getPropertyValue('--farbe') || '#fff'; g.fill(); g.lineWidth = 1; g.strokeStyle = 'rgba(255,255,255,.55)'; g.stroke(); g.restore(); return;
      }
      if (s.punkt !== 'none') { // Aufzählung und aufklappbare Zeilen
        g.fillStyle = s.farbe; const m = s.gross * 1.2; if (art === 'SUMMARY') { const auf = el.parentElement.open, p = x + s.polster[3] + 4, q = y + h / 2; g.beginPath(); if (auf) { g.moveTo(p - 4, q - 3); g.lineTo(p + 5, q - 3); g.lineTo(p + .5, q + 4); } else { g.moveTo(p - 2, q - 5); g.lineTo(p + 5, q); g.lineTo(p - 2, q + 5); } g.fill(); } else if (s.punkt === 'decimal') { g.font = s.schrift; g.textAlign = 'right'; g.fillText([...el.parentElement.children].indexOf(el) + 1 + '.', x - 5, y + m); g.textAlign = 'left'; } else { g.beginPath(); g.arc(x - 10, y + m * .62, 2.6, 0, 7); g.fill(); }
      }
    }
    let innen = feld; if (s.schneidet && el !== wurzel || s.schneidet && el === wurzel) { innen = schneide(feld, { x: x + s.rand[3].b, y: y + s.rand[0].b, X: x + b - s.rand[1].b, Y: y + h - s.rand[2].b }); if (innen.X <= innen.x || innen.Y <= innen.y) return; g.save(); g.beginPath(); g.rect(innen.x, innen.y, innen.X - innen.x, innen.Y - innen.y); g.clip(); }
    const spaeter = []; if (yield) { /* Pause */ }
    for (const n of el.childNodes) {
      if (n.nodeType === 3) { if (s.unsichtbar) continue; let t = texte.get(n); if (!t || t.d !== n.data || Math.abs(t.b - b) > .5) { t = { d: n.data, b, l: zeilen(n, r) }; texte.set(n, t); } if (t.l.length) { g.globalAlpha = deckung; for (const q of t.l) { const Y = y + q.y; if (Y > innen.Y || Y + q.h < innen.y) continue; zeile(g, q.t, s, x + q.x, Y, q.h); if (s.strich) g.fillRect(x + q.x, Y + q.h * .88, q.b, 1); } } continue; }
      if (n.nodeType !== 1 || n.tagName === 'SCRIPT' || n.tagName === 'STYLE') continue; if (art === 'DETAILS' && !el.open && n.tagName !== 'SUMMARY') continue; const q = stil(n); if (q.ort !== 'static' && !q.weg) spaeter.push(n); else yield* teil(n, innen, deckung, zeiger);
    }
    for (const n of spaeter.sort((a, c) => stil(a).z - stil(c).z)) yield* teil(n, innen, deckung, zeiger);
    if (innen !== feld) { g.restore(); const zuviel = el.scrollHeight - el.clientHeight; if (zuviel > 3 && el.clientHeight > 60 && getComputedStyle(el).overflowY !== 'hidden') { const H = innen.Y - innen.y, l = Math.max(30, H * el.clientHeight / el.scrollHeight), o = (H - l) * el.scrollTop / zuviel; g.globalAlpha = 1; form(g, innen.X - 7, innen.y + o + 2, 5, l - 4, [2.5, 2.5, 2.5, 2.5]); g.fillStyle = 'rgba(86,183,224,.85)'; g.fill(); } }
  }
  yield* teil(wurzel, { x: 0, y: 0, X: R.width, Y: R.height }, 1, true); g.globalAlpha = 1;
}
// Nach einer Änderung im Dokument: welche Merkzettel stimmen nicht mehr? Gibt an, ob sich überhaupt etwas geändert hat
export function pruefeAenderungen(l, wurzel) {
  const neu = new Set();
  for (const m of l) { const e = m.target.nodeType === 1 ? m.target : m.target.parentElement; if (!e) continue; if (m.type === 'attributes') neu.add(e.parentElement && wurzel.contains(e.parentElement) ? e.parentElement : e); else if (m.type === 'childList') neu.add(e); for (let q = e; q && q !== wurzel.parentElement; q = q.parentElement) for (const n of q.childNodes) if (n.nodeType === 3) texte.delete(n); }
  for (const e of neu) { stile.delete(e); for (const q of e.querySelectorAll('*')) { stile.delete(q); for (const n of q.childNodes) if (n.nodeType === 3) texte.delete(n); } } return l.length > 0;
}
