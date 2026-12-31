// Bedienfeld und Tischraster zum freien Experimentieren mit dem Elektronikkoffer. Bild und Tisch bedienen dieselben Felder.
import * as THREE from 'three';
import { leinwand, texturMat } from './material.js';
import { schrift } from './nachbau.js';
import { P, ORT, symbol, baueFeld, buchsenort } from './bausteine.js';
import { knopf, tasten } from './messgeraete.js';
import { zahl, klemm, werkbank } from './versuchsaufbau.js';
import { stellePoti, stelleUm, setzeZusammen } from './elektrikversuche.js';
import { GERAEUSCH as Ton } from './ton.js';
import { SPALTEN, REIHEN, ZAHL, ALLE, baustein, ist, name, seiten, steckt, buchse, STECKER, besteDrehung, zelleVon, BEISPIELE, SICHERUNG, sicherungVon, lage } from './kofferfrei.js';

const LICHT = { licht: .54 }, F = { feld: '#182331', leer: '#263c55', rand: '#5b7a99', blau: '#4455a8', wahl: '#ffcf6a', text: '#e0ebf3', rot: '#e0525c', kabel: '#4aa3ec' }, KURZ = { Qp: '+', Qm: '−', '0p': 'L', '0m': 'L', '1p': 'R', '1m': 'R' };
const MESSEN = [['aus', 'Aus'], ['V', 'V'], ['mA', 'mA'], ['A', 'A'], ['ohm', 'Ω']];
const alsBild = (q, n = 0) => { const b = baustein(q.k); return b.leitung ? { leitung: seiten(q), buchse: b.buchse } : { teil: { ...b.teil(LICHT), text: '' }, w: q.w, n }; };
function stein(g, x, y, m, q) { // runder blauer Baustein mit Zeichen und Buchsen, Durchmesser m
  g.save(); g.translate(x, y); g.fillStyle = F.blau; g.beginPath(); g.arc(0, 0, m / 2 - .5, 0, 7); g.fill(); g.clip(); g.scale(m / 256, m / 256); const b = alsBild(q); symbol(g, b);
  if (b.buchse) for (const [u, v] of b.buchse === '#' ? [...b.leitung].map(s => ({ l: [-50, 0], r: [50, 0], o: [0, -50], u: [0, 50] })[s]) : [[0, 0]]) { g.fillStyle = '#fff'; g.beginPath(); g.arc(u, v, 26, 0, 7); g.fill(); g.fillStyle = '#1b2430'; g.beginPath(); g.arc(u, v, 13, 0, 7); g.fill(); } g.restore();
}

// ---------------------------------------------------------------- Regeln beim Stecken
const zahlA = I => zahl(I, I < 1 ? 2 : 1) + ' A', SEITE = ['links', 'rechts'];
export function steckbrett(G) { // G: Elektrikplatz; hält Auswahl und Verlauf, geändert wird immer G.o
  // werk: gewählter Stecker, wahl: Feld des gewählten Bausteins, nenne: angetippter Baustein im Koffer (nur sein Name erscheint), zug: was gerade an der Maus hängt
  const f = G.brett ||= { werk: null, wahl: null, nenne: null, info: '', verlauf: [], zug: null };
  const merke = q => { f.verlauf.push(q); if (f.verlauf.length > 80) f.verlauf.shift(); };
  const setze = (neu, info = '', vorher = { feld: G.o.feld, stecker: G.o.stecker }) => { merke(vorher); Object.assign(G.o, neu); f.info = info; Ton.rad(); G.baueUm(true); };
  const stecke = (k, ort, vorher) => { f.werk = k.endsWith('p') && !G.o.stecker[k[0] + 'm'] ? k[0] + 'm' : null; setze({ stecker: { ...G.o.stecker, [k]: ort } }, '', vorher); };
  f.klick = (n, zweite = null) => {
    const o = G.o, q = o.feld[n]; f.info = ''; f.nenne = null;
    if (f.werk) { const ort = buchse(o, n, f.werk, zweite); if (ort) stecke(f.werk, ort); else f.info = q ? 'Dieser Baustein hat keine Buchse.' : 'Stecker brauchen einen Baustein mit Buchse.'; return; }
    if (!q) { f.wahl = null; f.info = 'Ziehe einen Baustein aus dem Koffer hierher.'; } else if (f.wahl === n) f.drehe(); else f.wahl = n; G.app.unruhe(300); G.zeigeWahl?.();
  };
  f.nimmStecker = k => { f.werk = f.werk === k ? null : k; f.wahl = f.nenne = null; f.info = ''; G.zeigeWahl?.(); G.app.unruhe(300); };
  f.drehe = () => {
    if (f.zug?.k) { f.zug.w = ((f.zug.dreh ?? f.zug.w) + 1) % 4; f.zug.fest = true; zeigeZug(); return; }
    const q = G.o.feld[f.wahl]; if (!q) return; const feld = G.o.feld.slice(); let w = (q.w + 1) % 4; if (seiten({ k: q.k, w }) === seiten(q) && baustein(q.k).leitung) w = (w + 1) % 4; feld[f.wahl] = { ...q, w }; setze({ feld });
  };
  f.weg = () => { const n = f.wahl; if (!G.o.feld[n]) return; const feld = G.o.feld.slice(), stecker = { ...G.o.stecker }; feld[n] = null; for (const k of steckt(stecker, n)) stecker[k] = null; f.wahl = null; setze({ feld, stecker }); };
  f.zieheAb = () => { const k = f.werk; if (k && G.o.stecker[k]) { f.werk = null; setze({ stecker: { ...G.o.stecker, [k]: null } }); } };
  f.zurueck = () => { const a = f.verlauf.pop(); if (!a) return; Object.assign(G.o, a); f.wahl = f.werk = null; f.info = ''; Ton.rad(); G.baueUm(true); };
  f.leere = () => { f.wahl = f.werk = null; setze({ feld: Array(ZAHL).fill(null), stecker: Object.fromEntries(Object.keys(STECKER).map(k => [k, null])) }); };
  f.beispiel = B => { f.wahl = f.werk = f.nenne = null; const neu = B.start(); for (const k in G.o) if (/^pX/.test(k)) delete G.o[k]; G.K = null; setze({ ac: 0, ...neu }); };

  // ------------------------------------------------------------ Ziehen: aus dem Koffer, auf dem Plan oder direkt auf dem Tisch
  // was: { k, w, von } für einen Baustein (von: sein Feld, sonst null) oder { kabel } für einen Stecker. Der Aufbau ändert sich erst, wenn sich die Hand bewegt
  f.fasse = was => ({ zieh(p, finger) { if (!f.zug) hebe({ ...was }); ruecke(p, finger); }, lass: () => lasse(), brich: () => f.brich() });
  function hebe(z) {
    const o = G.o; Object.assign(f, { zug: z, werk: null, wahl: null, nenne: null, info: '' }); z.vorher = { feld: o.feld, stecker: o.stecker }; z.poti = o['p' + name(z.von)]; z.alt = z.von === null ? null : G.K?.nach[name(z.von)];
    if (z.kabel) { if (o.stecker[z.kabel]) { o.stecker = { ...o.stecker, [z.kabel]: null }; G.baueUm(true, true); } }
    else if (z.von !== null) { z.mit = steckt(o.stecker, z.von).map(k => [k, o.stecker[k].split(',')[2]]); o.feld = o.feld.slice(); o.feld[z.von] = null; o.stecker = { ...o.stecker }; for (const [k] of z.mit) o.stecker[k] = null; G.baueUm(true, true); }
    z.bild = document.createElement('canvas'); z.bild.id = 'amfinger'; z.bild.width = z.bild.height = 128; z.bild.style.width = z.bild.style.height = '64px'; document.body.append(z.bild); G.hebeAufTisch?.(z); rolle(); G.app.flaeche.style.cursor = 'grabbing';
  }
  function rolle() { // am oberen und unteren Rand des Bedienfelds rollt es weiter
    const z = f.zug; if (!z) return; requestAnimationFrame(rolle); const P = document.getElementById('geraet'), r = P.getBoundingClientRect(); if (!z.p || !(z.p[0] > r.left && z.p[0] < r.right && z.p[1] > r.top && z.p[1] < r.bottom)) return;
    const oben = r.top + 46 - z.p[1], unten = z.p[1] - r.bottom + 46, alt = P.scrollTop; P.scrollTop += oben > 0 ? -oben / 5 : unten > 0 ? unten / 5 : 0; if (P.scrollTop !== alt) ruecke(z.p, z.finger, true);
  }
  function ruecke(p, finger = false, gleich = false) {
    const z = f.zug; z.p = p; z.finger = finger; const [x, y] = [p[0], p[1] - (finger ? 34 : 0)]; z.x = x; z.y = y; z.ziel = null; z.wo = ''; // Unter dem Finger wäre nichts zu sehen, also hängt alles etwas höher
    const innen = r => r && x > r.left && x < r.right && y > r.top && y < r.bottom, plan = f.plan?.getBoundingClientRect(), feld = document.getElementById('geraet').getBoundingClientRect();
    if (innen(feld)) { if (innen(plan)) { const s = ((x - plan.left) / plan.width * 340 - X0) / Z, v = ((y - plan.top) / plan.height * HOCH - Y0) / Z; z.wo = 'plan'; z.ziel = treffe(s, v); } else z.wo = 'rand'; }
    else { const q = G.tischpunkt?.(x, y); if (q) { z.wo = 'tisch'; z.punkt = q; z.ziel = treffe(q[0] / P + SPALTEN / 2, q[1] / P + REIHEN / 2); } }
    zeigeZug();
  }
  const treffe = (s, v) => { if (s < -.4 || v < -.4 || s > SPALTEN + .4 || v > REIHEN + .4) return null; s = klemm(s, 0, SPALTEN - .001); v = klemm(v, 0, REIHEN - .001); const n = Math.floor(v) * SPALTEN + Math.floor(s), q = G.o.feld[n]; return { n, zweite: q && baustein(q.k).buchse === '#' ? seiten(q) === 'lr' ? s % 1 > .5 : v % 1 > .5 : null }; };
  function zeigeZug() {
    const z = f.zug; if (!z) return; z.dreh = z.kabel ? 0 : z.von !== null || z.fest || !z.ziel ? z.w : besteDrehung(G.o.feld, z.k, z.ziel.n); z.passt = !!z.ziel && (!z.kabel || !!buchse(G.o, z.ziel.n, z.kabel, z.ziel.zweite));
    const c = z.bild, g = c.getContext('2d'); c.hidden = z.wo === 'tisch' && !!G.hebeAufTisch; c.style.transform = `translate(${z.x - 32}px, ${z.y - 32}px)`; g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, 64, 64); if (z.kabel) steckerbild(g, z.kabel, 32, 32, 11); else stein(g, 32, 32, 48, { k: z.k, w: z.dreh });
    G.zeigeZug?.(z); G.app.unruhe(400);
  }
  const endeZug = () => { const z = f.zug; f.zug = null; z.bild.remove(); G.app.flaeche.style.cursor = ''; G.legeAb?.(); return z; };
  f.brich = () => { if (!f.zug) return; const z = endeZug(); Object.assign(G.o, z.vorher); G.baueUm(true); wieVorher(z, z.von); };
  const wieVorher = (z, n) => { const e = n !== null && n !== undefined && G.K?.nach[name(n)], a = z.alt; if (!e || !a) return; if (a.art === 'schalter') e.zu = a.zu; if (a.seite) stelleUm(e, a.seite); if (a.art === 'lampe') e.kaputt = a.kaputt; if (a.art === 'C') e.uC = a.uC; }; // Schalterstellung und Ladung ziehen mit um
  function lasse() {
    if (!f.zug) return; const z = endeZug(), o = G.o, n = z.ziel?.n; if (z.kabel) {
      const ort = z.ziel && buchse(o, n, z.kabel, z.ziel.zweite); if (ort) { stecke(z.kabel, ort, z.vorher); return; }
      if (z.ziel) { Object.assign(o, z.vorher); f.info = o.feld[n] ? 'Dieser Baustein hat keine Buchse.' : 'Stecker brauchen einen Baustein mit Buchse.'; G.baueUm(true); return; }
      if (z.vorher.stecker[z.kabel]) setze({}, 'Kabel abgezogen.', z.vorher); return;
    }
    if (!z.ziel) { if (z.von !== null) { delete o['p' + name(z.von)]; setze({}, 'Zurück in den Koffer gelegt.', z.vorher); } return; }
    if (n === z.von && !z.fest) { Object.assign(o, z.vorher); f.wahl = n; G.baueUm(true); wieVorher(z, n); return; }
    const feld = o.feld.slice(), stecker = { ...o.stecker }, dort = feld[n], ziehtUm = (k, m) => { const i = stecker[k]?.split(',')[2]; stecker[k] = null; const s = buchse({ feld, stecker }, m, k, i ? i === '2' : null); if (s) stecker[k] = s; }, dran = steckt(stecker, n);
    feld[n] = { k: z.k, w: z.dreh }; const pn = o['p' + name(n)]; delete o['p' + name(n)]; if (z.von !== null) { delete o['p' + name(z.von)]; if (dort) { feld[z.von] = dort; if (pn !== undefined) o['p' + name(z.von)] = pn; } if (z.poti !== undefined) o['p' + name(n)] = z.poti; } // Liegt dort schon einer, tauschen beide den Platz
    for (const k of dran) { if (dort && z.von !== null) ziehtUm(k, z.von); else ziehtUm(k, n); } for (const [k, i] of z.mit || []) { const s = buchse({ feld, stecker }, n, k, i ? i === '2' : null); if (s) stecker[k] = s; }
    f.wahl = n; setze({ feld, stecker }, '', z.vorher); wieVorher(z, n);
  }

  // ------------------------------------------------------------ Durchgebrannte Sicherung
  f.kaputt = () => { const D = G.o.durch || {}; for (const i of [0, 1]) for (const b of ['mA', 'A']) if (D[i + b]) return { i, b, ...D[i + b] }; return null; };
  f.brenntDurch = (i, art, e) => {
    e.R = 1; const L = lage(G.K, e), b = sicherungVon(art), S = L.schuld === undefined ? null : { i: L.schuld, art: G.K.messer[L.schuld].art, ...lage(G.K, G.K.messer[L.schuld].e) }, q = (S || L).neben, teil = q ? baustein(G.o.feld[+q.slice(1)].k).n : ''; e.R = 1e11; G.o.durch = { ...G.o.durch, [i + b]: { strom: e.strom, art, ...L, teil, anderes: S } }; f.zahl = (f.zahl || 0) + 1; G.knall?.(i); Ton.funke(); G.app.melde?.(`Die Sicherung im Multimeter ${SEITE[i]} ist durchgebrannt.`, 5000); G.app.unruhe(1500);
  };
  f.tausche = () => { // Zum Tauschen muss das Gerät spannungsfrei sein, also geht das Netzgerät aus
    const d = f.kaputt(); if (!d || f.neu) return; const netz = G.an && G.o.stecker.Qp && G.o.stecker.Qm; if (netz) { G.an = false; G.regleQuelle(); } f.neu = { ...d, t0: performance.now() }; Ton.riegel(); G.app.unruhe(1800);
    setTimeout(() => { f.neu = null; const durch = { ...G.o.durch }; delete durch[d.i + d.b]; G.o.durch = durch; f.info = ''; Ton.riegel(); if (G.v.bauen) G.baueUm(true); G.app.melde?.(netz ? 'Neue Sicherung eingesetzt. Stecke erst um, dann schalte das Netzgerät wieder ein.' : 'Neue Sicherung eingesetzt.', 5000); }, 1500);
  };
  return f;
}
const grund = d => { // Was war falsch, und wie geht es richtig?
  const auf = d.art === 'A' ? 'A' : 'mA', max = zahlA(SICHERUNG[d.art]), S = d.anderes;
  if (S) return `Schuld ist das Multimeter ${SEITE[S.i]}: Es steht auf ${S.art} und liegt ${S.neben ? `parallel zum Baustein „${d.teil}“` : 'direkt an beiden Polen der Quelle'}. Zum Strommessen hat es fast keinen Widerstand, also flossen ${zahlA(d.strom)} durch beide Geräte. Diese Sicherung hält nur ${max} aus. Stelle das andere Multimeter auf V oder stecke es in Reihe.`;
  return (d.neben ? `Das Multimeter stand auf ${auf} und lag parallel zum Baustein „${d.teil}“, wie beim Messen einer Spannung.` : d.quelle ? `Das Multimeter stand auf ${auf} und verband die beiden Pole der Quelle direkt.` : d.parallel ? `Das Multimeter stand auf ${auf} und hat einen Teil der Schaltung überbrückt.` : `Der Strom war für den Bereich ${auf} zu groß.`)
    + (d.neben || d.quelle || d.parallel ? ` Zum Strommessen hat es fast keinen Widerstand: ein Kurzschluss mit ${zahlA(d.strom)}. Die Sicherung hält nur ${max} aus. Stromstärke misst man in Reihe, an der unterbrochenen Leitung mit zwei Buchsen. Für die Spannung stelle auf V.` : ` Es flossen ${zahlA(d.strom)}, die Sicherung hält nur ${max} aus. Nimm den Bereich A oder baue einen größeren Widerstand ein.`);
};
export function malSicherung(g, b, h, t) { // Glasröhrchen mit Metallkappen. t: Zeit seit Beginn des Tauschs in s, sonst null
  g.clearRect(0, 0, b, h); const eine = (dx, kaputt) => {
    g.save(); g.translate(b / 2 + dx, h / 2); g.fillStyle = kaputt ? 'rgba(70,58,50,.75)' : 'rgba(205,228,240,.35)'; g.strokeStyle = '#d8e6ee'; g.lineWidth = 1.2; g.beginPath(); g.roundRect(-34, -9, 68, 18, 4); g.fill(); g.stroke(); g.strokeStyle = kaputt ? '#e9b48a' : '#f3f6f8'; g.lineWidth = 1.6; g.beginPath();
    if (kaputt) { g.moveTo(-28, 0); g.quadraticCurveTo(-14, 1, -9, 5); g.moveTo(28, 0); g.quadraticCurveTo(13, -1, 9, 4); } else { g.moveTo(-28, 0); g.lineTo(28, 0); } g.stroke(); if (kaputt) { g.fillStyle = '#ffcf6a'; for (const [x, y] of [[-8, 5.4], [8, 4.4]]) { g.beginPath(); g.arc(x, y, 1.8, 0, 7); g.fill(); } }
    for (const v of [-1, 1]) { const l = g.createLinearGradient(0, -10, 0, 10); l.addColorStop(0, '#8d979f'); l.addColorStop(.35, '#f4f7f9'); l.addColorStop(1, '#7c868e'); g.fillStyle = l; g.fillRect(v * 34 - 7, -10.5, 14, 21); } g.restore(); };
  if (t === null) { eine(0, true); return; } const q = klemm(t / .65, 0, 1), r = klemm((t - .65) / .65, 0, 1), w = x => x * x * (3 - 2 * x); if (q < 1) eine(-w(q) * b, true); else eine((1 - w(r)) * b, false);
}

// ---------------------------------------------------------------- Bilder im Bedienfeld
const S = 340 / 9, KOFFER = 4 * 42 + 6, imKoffer = (x, y) => ALLE()[Math.floor(y / 42) * 9 + Math.floor(x / S)];
function malKoffer(g, f) {
  g.fillStyle = '#1f6fae'; g.fillRect(0, 0, 340, KOFFER); g.fillStyle = '#17588c'; ALLE().forEach((k, i) => { const x = (i % 9 + .5) * S, y = Math.floor(i / 9) * 42 + 18; if (k === f.nenne || k === f.zug?.k && f.zug.von === null) { g.fillStyle = F.wahl; g.beginPath(); g.arc(x, y, 18.4, 0, 7); g.fill(); } stein(g, x, y, 33, { k, w: baustein(k).w || 0 }); const t = baustein(k).kurz; if (t) schrift(g, t, x, y + 21, 9.5, '#fff', 700); });
}
function steckerbild(g, k, x, y, r, dick = false) { g.fillStyle = STECKER[k][1] === 'rot' ? F.rot : F.kabel; g.strokeStyle = '#fff'; g.lineWidth = dick ? 2.4 : 1; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); schrift(g, KURZ[k], x, y + .5, r * 1.38, '#fff', 800); }
const Z = 46, X0 = (340 - SPALTEN * Z) / 2, Y0 = 26, HOCH = Y0 + REIHEN * Z + 6;
function malPlan(g, G, f) {
  const o = G.o, N = G.K?.nach || {}; f.plan = g.canvas; const z = f.zug; g.fillStyle = F.feld; g.fillRect(0, 0, 340, HOCH); const q0 = o.feld[f.wahl];
  schrift(g, z ? z.kabel ? `${STECKER[z.kabel][0]}: auf eine Buchse ziehen` : baustein(z.k).n + (z.ziel ? '' : z.von === null ? ': auf ein Feld ziehen' : ': zurück in den Koffer') : f.info || (f.werk ? `${STECKER[f.werk][0]}: Buchse antippen` : q0 ? `${baustein(q0.k).n} · noch einmal antippen: drehen` : f.nenne ? `${baustein(f.nenne).n}: auf ein Feld ziehen` : 'Baustein aus dem Koffer auf ein Feld ziehen'), 170, 13, 11.5, f.info ? F.wahl : F.text, 600);
  for (let n = 0; n < ZAHL; n++) {
    const x = X0 + (n % SPALTEN + .5) * Z, y = Y0 + (Math.floor(n / SPALTEN) + .5) * Z, q = o.feld[n], hier = z?.ziel?.n === n && !z.kabel; if (hier) { g.fillStyle = F.wahl; g.beginPath(); g.arc(x, y, Z / 2 + 1, 0, 7); g.fill(); g.save(); g.globalAlpha = .8; stein(g, x, y, Z - 3, { k: z.k, w: z.dreh }); g.restore(); continue; } if (!q) { g.fillStyle = F.leer; g.strokeStyle = F.rand; g.lineWidth = 1; g.beginPath(); g.arc(x, y, Z / 2 - 5, 0, 7); g.fill(); g.stroke(); continue; }
    const e = N[name(n)]; if (n === f.wahl) { g.fillStyle = F.wahl; g.beginPath(); g.arc(x, y, Z / 2 + 1, 0, 7); g.fill(); } stein(g, x, y, Z - 1.5, q);
    if (ist(q, 'lampe', 'led')) { const h = klemm(q.k === 'led' ? (e?.i || 0) / .015 : e?.hell || 0, 0, 1); if (h > .01) { const l = g.createRadialGradient(x, y, 1, x, y, 20); l.addColorStop(0, q.k === 'led' ? `rgba(255,70,50,${.4 + .6 * h})` : `rgba(255,214,110,${.35 + .65 * h})`); l.addColorStop(1, 'rgba(255,200,90,0)'); g.fillStyle = l; g.fillRect(x - 20, y - 20, 40, 40); } if (e?.kaputt) schrift(g, '✕', x, y, 22, F.rot, 800); }
    if (q.k === 'schalter') { g.fillStyle = e?.zu ? '#5fd38a' : '#ff9c8f'; g.beginPath(); g.arc(x, y + 13, 4, 0, 7); g.fill(); } if (q.k === 'wechsler' && e) { const s = [[-1, 0], [0, -1], [1, 0], [0, 1]][(q.w + (e.seite === 'a' ? 0 : 2)) % 4]; g.fillStyle = '#5fd38a'; g.beginPath(); g.arc(x + s[0] * 14, y + s[1] * 14, 4, 0, 7); g.fill(); }
    const t = baustein(q.k).kurz; if (t) q.w % 2 ? schrift(g, t, x + 9, y, 9, '#fff', 800, 'left') : schrift(g, t, x, y + 15, 9.5, '#fff', 800);
  }
  const da = {}; f.punkte = []; for (const k in o.stecker) { const s = o.stecker[k]; if (!s) continue; const n = zelleVon(s), [, , i] = s.split(','), q = o.feld[n]; if (!q) continue; const a = seiten(q)[i ? i - 1 : 0], v = i ? { l: [-1, 0], r: [1, 0], o: [0, -1], u: [0, 1] }[a] : [0, 0], h = da[s] = (da[s] ?? -1) + 1, x = X0 + (n % SPALTEN + .5) * Z + v[0] * 10 + h * 7, y = Y0 + (Math.floor(n / SPALTEN) + .5) * Z + v[1] * 10 - h * 9; f.punkte.push([k, x, y]); steckerbild(g, k, x, y, 8, k === f.werk); }
  if (z?.kabel && z.passt) { const s = buchse(o, z.ziel.n, z.kabel, z.ziel.zweite), [, , i] = s.split(','), n = z.ziel.n, a = seiten(o.feld[n])[i ? i - 1 : 0], v = i ? { l: [-1, 0], r: [1, 0], o: [0, -1], u: [0, 1] }[a] : [0, 0]; g.strokeStyle = F.wahl; g.lineWidth = 3; g.beginPath(); g.arc(X0 + (n % SPALTEN + .5) * Z + v[0] * 10, Y0 + (Math.floor(n / SPALTEN) + .5) * Z + v[1] * 10, 11, 0, 7); g.stroke(); }
}
const KABEL = Object.keys(STECKER);
function malKabel(g, G, f) {
  g.fillStyle = F.feld; g.fillRect(0, 0, 340, 40); KABEL.forEach((k, i) => { const x = i * 340 / 6 + 2, b = 340 / 6 - 4, an = !!G.o.stecker[k]; g.fillStyle = f.werk === k || f.zug?.kabel === k ? F.wahl : F.leer; g.beginPath(); g.roundRect(x, 2, b, 36, 6); g.fill(); g.fillStyle = STECKER[k][1] === 'rot' ? F.rot : F.kabel; g.beginPath(); g.arc(x + b / 2, 13, 7, 0, 7); g.globalAlpha = an ? 1 : .45; g.fill(); g.globalAlpha = 1; schrift(g, KURZ[k], x + b / 2, 13.5, 10, '#fff', 800); schrift(g, ['Netz +', 'Netz −', 'links rot', 'links blau', 'rechts rot', 'rechts blau'][i], x + b / 2, 29, 9.5, f.werk === k ? '#3b2a08' : F.text, 600); });
}

// ---------------------------------------------------------------- Bedienfeld
export function freiFelder(G, versuchswahl) {
  const f = steckbrett(G), o = G.o, K = G.K, liste = [versuchswahl], stand = () => G.werke?.map(w => w.z) || [], zeig = i => { const z = stand()[i], a = G.o.messen[i]; if (a === 'aus') return 'aus'; if (!z?.text) return '–'; return z.text === 'OL' ? 'OL' : z.text.replace('.', ',').replace('-', '−') + ' ' + z.einheit; };
  const zelle = (x, y) => { const s = (x - X0) / Z, z = (y - Y0) / Z; if (s < 0 || z < 0 || s >= SPALTEN || z >= REIHEN) return null; const n = Math.floor(z) * SPALTEN + Math.floor(s), q = G.o.feld[n]; return { n, q, zweite: q && baustein(q.k).buchse === '#' ? seiten(q) === 'lr' ? s % 1 > .5 : z % 1 > .5 : null }; }, punkt = (x, y) => [...f.punkte || []].reverse().find(p => Math.hypot(p[1] - x, p[2] - y) < 10)?.[0];
  liste.push({ art: 'hinweis', b: 96, h: 40, zeichne: (g, b, h) => malSicherung(g, b, h, f.neu ? (performance.now() - f.neu.t0) / 1000 : null), titel: () => f.neu ? 'Die neue Sicherung kommt hinein.' : f.kaputt() ? `Sicherung im Multimeter ${SEITE[f.kaputt().i]} durchgebrannt` : '', text: () => f.kaputt() ? grund(f.kaputt()) : '', wenn: () => !!f.kaputt(), knopf: { text: () => 'Sicherung tauschen', tun: f.tausche, fest: () => !!f.neu } });
  liste.push({ art: 'bild', name: 'Bausteine im Koffer: auf den Plan oder auf den Tisch ziehen', b: 340, h: KOFFER, zeichne: g => malKoffer(g, f), titel: (x, y) => { const k = imKoffer(x, y); return k ? baustein(k).n : ''; }, klick: (x, y) => { const k = imKoffer(x, y); if (k) { f.nenne = k; f.wahl = f.werk = null; f.info = ''; G.zeigeWahl?.(); G.app.unruhe(300); } }, fasse: (x, y) => { const k = imKoffer(x, y); return k ? f.fasse({ k, w: baustein(k).w || 0, von: null }) : null; } });
  liste.push({ art: 'bild', name: 'Raster auf dem Tisch', b: 340, h: HOCH, zeichne: g => malPlan(g, G, f), titel: (x, y) => { const k = punkt(x, y), c = zelle(x, y); return k ? STECKER[k][0] : c?.q ? baustein(c.q.k).n : ''; }, klick: (x, y) => { const k = !f.werk && punkt(x, y), c = zelle(x, y); if (k) f.nimmStecker(k); else if (c) f.klick(c.n, c.zweite); }, fasse: (x, y) => { const k = punkt(x, y), c = zelle(x, y); return k ? f.fasse({ kabel: k, von: null }) : c?.q ? f.fasse({ k: c.q.k, w: c.q.w, von: c.n }) : null; } });
  const kabelBei = x => KABEL[klemm(Math.floor(x / 340 * 6), 0, 5)];
  liste.push({ art: 'bild', name: 'Kabel: auf eine Buchse ziehen oder erst das Kabel, dann die Buchse antippen', b: 340, h: 40, zeichne: g => malKabel(g, G, f), titel: x => STECKER[kabelBei(x)][0], klick: x => f.nimmStecker(kabelBei(x)), fasse: x => f.fasse({ kabel: kabelBei(x), von: null }) }, { art: 'knoepfe', liste: [knopf('Dieses Kabel abziehen', f.zieheAb)], wenn: () => !!f.werk && !!G.o.stecker[f.werk] });
  liste.push(tasten(knopf('Drehen', f.drehe, false, () => !G.o.feld[f.wahl]), knopf('Entfernen', f.weg, false, () => !G.o.feld[f.wahl]), knopf('Rückgängig', f.zurueck, false, () => !f.verlauf.length), knopf('Leeren', f.leere, false, () => G.o.feld.every(q => !q))));
  liste.push({ art: 'liste', name: 'Beispiel laden', gruppen: [['Beispiele', [['', 'zum Weiterbauen …'], ...BEISPIELE.map((b, i) => [String(i), b.titel])]]], lies: () => '', stelle: i => { if (i !== '') f.beispiel(BEISPIELE[+i]); } });
  const B = []; G.schalter.forEach((n, i) => B.push({ haupt: !i, text: () => `Schalter ${G.schalter.length > 1 ? i + 1 + ' ' : ''}${G.K.nach[n]?.zu ? 'öffnen' : 'schließen'}`, tun: () => G.lege(n) })); G.umschalter.forEach((n, i) => B.push({ haupt: !i && !G.schalter.length, text: () => `Umschalter ${G.umschalter.length > 1 ? i + 1 + ' ' : ''}umlegen`, tun: () => G.lege(n) }));
  const lampen = () => Object.values(G.K?.nach || {}).filter(e => e.art === 'lampe' && e.kaputt); B.push({ text: () => 'Neue Lampe einschrauben', tun: () => { for (const e of lampen()) Object.assign(e, { kaputt: false, T: 293 }); Ton.rad(); }, fest: () => !lampen().length }); liste.push({ art: 'knoepfe', liste: B });
  ['Multimeter links', 'Multimeter rechts'].forEach((n, i) => liste.push({ art: 'wahl', name: n, werte: MESSEN.map(m => m[1]), lies: () => MESSEN.findIndex(m => m[0] === G.o.messen[i]), stelle: j => { const messen = [...G.o.messen]; messen[i] = MESSEN[j][0]; if (messen[i] === G.o.messen[i]) return; G.o.messen = messen; Ton.rad(); G.baueUm(true); } }));
  liste.push({ art: 'werte', liste: [['Multimeter links', () => zeig(0)], ['Multimeter rechts', () => zeig(1)]] });
  liste.push(tasten(knopf(() => G.an ? 'Netzgerät ausschalten' : 'Netzgerät einschalten', () => { G.an = !G.an; Ton.rad(); })), { art: 'wahl', name: 'Netzgerät', werte: ['Gleichspannung', '6 V ~', '12 V ~'], lies: () => [0, 6, 12].indexOf(G.o.ac), stelle: i => G.stelle('ac', [0, 6, 12][i]) }, { art: 'regler', name: 'Netzspannung', min: 0, max: 12, stufe: .1, lies: () => G.o.U, stelle: U => { G.o.U = U; G.regleQuelle(); G.app.unruhe(500); }, text: U => zahl(U, 1) + ' V', wenn: () => !G.o.ac });
  o.feld.forEach((q, n) => { if (!ist(q, 'p250', 'p10k')) return; const k = name(n); liste.push({ art: 'regler', name: 'Drehknopf ' + (q.k === 'p250' ? '250 Ω' : '10 kΩ'), min: 0, max: 1, stufe: .005, sprung: .01, lies: () => G.o['p' + k] ?? .5, stelle: s => { G.o['p' + k] = s; if (G.K.nach[k]?.zwei) stellePoti(G.K.nach[k], s); G.app.unruhe(500); }, text: s => zahl(s * 100) + ' %' }); });
  if (o.feld.some(q => ist(q, 'ldr', 'fotodiode'))) liste.push({ art: 'regler', name: 'Beleuchtung', min: 0, max: 1, stufe: .02, lies: () => G.o.licht, stelle: x => { G.o.licht = x; for (const [n, q] of G.o.feld.entries()) { const e = G.K.nach[name(n)], neu = ist(q, 'ldr', 'fotodiode') && baustein(q.k).teil(G.o); if (neu && e) Object.assign(e, neu.iz ? { iz: neu.iz } : { R: neu.R }); } G.app.unruhe(500); }, text: x => x < .1 ? 'abgedeckt' : x < .4 ? 'schwach' : x < .66 ? 'Raumlicht' : x < .92 ? 'hell' : 'Taschenlampe' });
  if (o.feld.some(q => ist(q, 'ntc', 'ptc'))) { const H = () => G.o.feld.map((q, n) => ist(q, 'ntc', 'ptc') && G.K.nach[name(n)]).filter(Boolean); liste.push({ art: 'knoepfe', liste: [knopf(() => H()[0]?.finger ? 'Finger wegnehmen' : 'Mit dem Finger wärmen', () => { const an = !H()[0]?.finger; for (const e of H()) e.finger = an ? .03 : 0; G.app.unruhe(800); })] }); }
  
  liste.push({ art: 'knoepfe', liste: [{ text: () => 'Messwerte notieren', titel: 'M', tun: () => G.notiere() }, { text: () => 'Notizen löschen', tun: () => { G.liste[G.v.id] = []; }, fest: () => !G.meine.length }] }, { art: 'bild', name: 'Notierte Messwerte', b: 340, h: 176, zeichne: (g, b, h) => G.tabelle(g, b, h), wenn: () => G.meine.length > 0 });
  G.tasten = { KeyM: () => G.notiere(), KeyR: f.drehe, Delete: f.weg }; return liste;
}

// Hinweis unter dem Bedienfeld
export function freiTipp(G) {
  const o = G.o, N = Object.values(G.K.nach), S = o.stecker, da = o.feld.some(Boolean), zelle = o.feld.some(q => ist(q, 'zelle')), netz = S.Qp && S.Qm; const f = steckbrett(G), kurz = G.werke?.find(w => SICHERUNG[w.m.art] && !w.m.e.durch && S[w.m.i + 'p'] && S[w.m.i + 'm'] && (q => q.neben || q.quelle)(lage(G.K, w.m.e)));
  if (f.kaputt()) return `Im Multimeter ${SEITE[f.kaputt().i]} ist die Sicherung durchgebrannt. Oben im Bedienfeld steht, warum.`; if (kurz && (f.zahl || G.K.nach.Q?.begrenzt)) return `Vorsicht, Kurzschluss: Das Multimeter ${SEITE[kurz.m.i]} steht auf ${kurz.m.art} und liegt parallel. Stecke es in Reihe oder stelle es auf V.`;
  if (!da) return 'Ziehe einen Baustein aus dem Koffer auf ein Feld, im Plan oder gleich auf dem Tisch. Oder starte mit einem Beispiel.';
  if (o.messen.includes('ohm') && G.laeuft && netz && (o.U > 0 || o.ac)) return 'Zum Messen eines Widerstands muss das Netzgerät ab oder aus sein. Sonst stimmt die Anzeige nicht.'; if (o.messen.some((a, i) => a !== 'aus' && !(S[i + 'p'] && S[i + 'm']))) return 'An einem Multimeter fehlt noch ein Kabel.'; if (!netz && !zelle && !o.messen.includes('ohm')) return 'Es fehlt eine Quelle: Stecke beide Kabel des Netzgeräts oder setze eine Batterie ein.';
  const offen = N.filter(e => e.art === 'schalter' && !e.zu); if (offen.length) return 'Schalter schließen: im Bedienfeld, mit der Leertaste oder direkt am Baustein.'; if (netz && !G.laeuft) return G.an && G.anschluss && G.steck < 1 ? 'Das Terminal kommt gerade herunter.' : G.an ? 'Am Terminal liegt keine Spannung. Schalte die Tische am Lehrerplatz ein.' : 'Das Netzgerät ist aus.'; if (o.feld.some((q, n) => q?.k === 'kontakt') && N.some(e => e.spule === 'ohne')) return 'Der Relaiskontakt schaltet nur, wenn er direkt neben der Relaisspule sitzt.'; return G.v.schritte[G.meine.length ? 2 : 1];
}

// ---------------------------------------------------------------- Raster auf dem Tisch
export function rasterAufbau(G, W, feld, raum) {
  const ort = ORT(SPALTEN, REIHEN), f = steckbrett(G), b = SPALTEN * P + .012, t = REIHEN * P + .012, bild = leinwand(780, Math.round(780 * t / b), (g, B, H) => { g.fillStyle = '#eef1f2'; g.fillRect(0, 0, B, H); const m = B / b; g.strokeStyle = '#a9bccb'; g.lineWidth = 2.5; for (let n = 0; n < ZAHL; n++) { const [x, z] = ort(n % SPALTEN, Math.floor(n / SPALTEN)), X = B / 2 + x * m, Y = H / 2 + z * m; g.setLineDash([9, 7]); g.beginPath(); g.arc(X, Y, P * .46 * m, 0, 7); g.stroke(); g.setLineDash([]); g.beginPath(); g.moveTo(X - 9, Y); g.lineTo(X + 9, Y); g.moveTo(X, Y - 9); g.lineTo(X, Y + 9); g.stroke(); } });
  const blatt = new THREE.Mesh(new THREE.PlaneGeometry(b, t).rotateX(-Math.PI / 2), texturMat(bild, raum, { roughness: .8 })); blatt.position.y = .0008; blatt.receiveShadow = true; blatt.userData.bild = bild; blatt.raycast = () => {}; feld.add(blatt);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(P * .47, .0012, 8, 48).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffcf6a', toneMapped: false })); ring.raycast = () => {}; feld.add(ring); G.zeigeWahl = () => { const n = f.wahl; ring.visible = n !== null && !!G.o.feld[n]; if (ring.visible) { const [x, z] = ort(n % SPALTEN, Math.floor(n / SPALTEN)); ring.position.set(x, .0298, z); } }; G.zeigeWahl();
  const mitte = n => ort(n % SPALTEN, Math.floor(n / SPALTEN)); G.fasseZelle = n => () => { const q = G.o.feld[n]; return q ? zieher(f.fasse({ k: q.k, w: q.w, von: n })) : null; };
  const zieher = h => ({ zieh: (_, p, finger) => h.zieh(p, finger), lass: h.lass, brich: h.brich });
  for (let n = 0; n < ZAHL; n++) if (G.o.feld[n]) { const [x, z] = mitte(n), m = G.griff(feld, [P * .96, .03, P * .96], [x, .015, z], () => f.werk ? STECKER[f.werk][0] + ' hier einstecken' : baustein(G.o.feld[n].k).n + (f.wahl === n ? ': drehen' : ': auswählen oder ziehen'), () => f.klick(n)); m.userData.aktion.fasse = G.fasseZelle(n); }
  const hoch = {}; for (const k in G.o.stecker) { const s = G.o.stecker[k], q = s && G.K.plan.zellen.find(q => `${q.s},${q.z}` === s.split(',').slice(0, 2).join()); if (!q) continue; const [x, y, z] = buchsenort(q, SPALTEN, REIHEN, +(s.split(',')[2] || 1)), h = hoch[s] = (hoch[s] ?? -1) + 1, m = G.griff(feld, [.014, .013, .014], [x, y + .008 + h * .0128, z], () => STECKER[k][0] + ': umstecken', () => f.nimmStecker(k)); m.userData.aktion.fasse = () => zieher(f.fasse({ kabel: k, von: null })); }

  // Was an der Maus hängt, schwebt als echter Baustein über dem Tisch und rastet über einem Feld ein
  const E = new THREE.Vector3(), R = new THREE.Vector3(); G.tischpunkt = (x, y) => { const s = G.app.geraeteplatz.strahl(x, y); feld.updateWorldMatrix(true, false); feld.worldToLocal(E.copy(s.origin)); feld.worldToLocal(R.copy(s.origin).add(s.direction)).sub(E); if (R.y > -1e-4) return null; const t = (.028 - E.y) / R.y; return [E.x + R.x * t, E.z + R.z * t]; };
  let last = null; G.legeAb = () => { if (!last) return; last.g.traverse(n => { if (n.isMesh) { n.geometry.dispose(); if (n.userData.bild) { n.userData.bild.dispose(); n.material.dispose(); } } }); last.g.removeFromParent(); last = null; ring.material.color.set('#ffcf6a'); G.zeigeWahl?.(); };
  G.hebeAufTisch = z => {
    G.legeAb(); const g = new THREE.Group(), W2 = werkbank(g, { userData: { netze: [] } }, raum); if (z.kabel) W2.gruppe(s => s.zyl(STECKER[z.kabel][1] === 'rot' ? 'leitrot' : 'leitblau', .0052, .014, 0, .012, 0, { n: 24 }).zyl('metall', .002, .01, 0, .001, 0, { n: 14 }));
    else { const n = Math.floor(ZAHL / 2), eins = Array(ZAHL).fill(null); eins[n] = { k: z.k, w: z.w }; const K = setzeZusammen(G.v, { ...G.o, feld: eins, stecker: {}, ['p' + name(n)]: z.poti ?? .5 }); for (const q of baueFeld(W2, K.plan.zellen, SPALTEN, REIHEN, raum).los) if (K.nach[q.q.name]) q.zeige(z.alt || K.nach[q.q.name], 0); }
    last = { g, w: z.w }; g.visible = false; G.feld.add(g);
  };
  G.zeigeZug = z => {
    if (!last) return; const da = z.wo === 'tisch'; last.g.visible = da; ring.visible = !!z.ziel && z.passt; if (z.ziel) { const [x, v] = mitte(z.ziel.n); ring.position.set(x, G.o.feld[z.ziel.n] ? .0298 : .003, v); ring.material.color.set(z.kabel || !G.o.feld[z.ziel.n] ? '#5fd38a' : '#ffcf6a'); }
    if (!da) return; last.g.rotation.y = -(z.dreh - last.w) * Math.PI / 2; const sitzt = z.ziel && z.passt; let [x, v] = z.punkt, y = z.kabel ? .05 : .03; if (sitzt && !z.kabel) { [x, v] = mitte(z.ziel.n); y = G.o.feld[z.ziel.n] ? .034 : .012; } else if (sitzt) { const s = buchse(G.o, z.ziel.n, z.kabel, z.ziel.zweite), q = G.K.plan.zellen.find(q => q.s === z.ziel.n % SPALTEN && q.z === Math.floor(z.ziel.n / SPALTEN)); [x, y, v] = buchsenort(q, SPALTEN, REIHEN, +(s.split(',')[2] || 1)); y += .012; } last.g.position.set(x, y, v);
  };
  G.feld = feld; if (f.zug) G.hebeAufTisch(f.zug);
}
