// Prüft die Schaltungsrechnung zum Elektronikkoffer (js/schaltung.js, js/elektrikversuche.js, js/elektrikversuche2.js) gegen
// die Messwerte der Lehrerblätter von PHYWE und lässt jeden Versuch in jeder Einstellung einmal laufen.
// Aufruf: node werkzeuge/pruefe_elektrik.mjs
import { ELEKTRIK, KAPITEL, anfang, setzeZusammen, regle, spannung, stelleUm } from '../js/elektrikversuche.js';
import { Messwerk } from '../js/schaltung.js';
import { BEISPIELE, ALLE, ZAHL, seiten, besteDrehung, buchse, sicherungen, lage } from '../js/kofferfrei.js';
import { ohmwert } from '../js/elektrikversuche.js';
let fehler = 0; const ok = (n, b, w = '') => { if (!b) fehler++; console.log((b ? 'ok     ' : 'FEHLER ') + n + (w !== '' ? ' · ' + w : '')); }, zu = id => ELEKTRIK.find(v => v.id === id);
// Versuch T Sekunden laufen lassen, danach zeigen die Messgeräte ihren Mittelwert an (V, A)
function lauf(id, o = {}, T = .6, { offen = false, tun = null, z = null } = {}) {
  const v = zu(id), c = { ...anfang(v), ...o }, K = setzeZusammen(v, c), Z = z || v.z0?.(c) || {}, N = K.netz, dt = 1 / 60, k = Math.max(1, Math.round(dt / N.dt)); if (K.nach.Q) K.nach.Q.U = spannung(c);
  if (!offen) for (const n in K.nach) { const e = K.nach[n]; if (e.art === 'schalter' && !e.bild && n !== 'X') e.zu = true; }
  const M = K.messer.map(() => new Messwerk()), n = Math.round(T / dt); for (let i = 0; i < n; i++) { tun?.(K, Z, i * dt); for (const e of K.mess) e.s1 = e.s2 = 0; for (let j = 0; j < k; j++) { N.schritt(); for (const e of K.mess) { e.s1 += e.i; e.s2 += e.i * e.i; } if (i > n * .6) K.messer.forEach((m, q) => M[q].nimm(m.art === 'V' ? m.e.u : m.e.i, N.dt)); } for (const e of K.mess) { e.mi = e.s1 / k; e.mi2 = e.s2 / k; } regle(K); v.takt?.(K, c, Z, dt, i * dt); }
  return { v, K, z: Z, w: K.messer.map((m, q) => { M[q].lies(); return (c.ac && !m.gleich) || m.wechsel ? M[q].eff : M[q].mittel; }) };
}
const soll = (n, ist, s, p) => ok(n, Math.abs(ist - s) <= Math.abs(s) * p + 1e-9, `${+ist.toPrecision(3)} statt ${s}`), betrag = Math.abs;

console.log('— Lampe und Widerstände (L-Blätter 1.3, 2.1 bis 2.6)');
for (const [U, I, p] of [[2, 37, .17], [4, 53, .1], [6, 69, .05], [12, 100, .05]]) soll(`Lampe 12 V bei ${U} V`, lauf('birne', { U }, .8).w[1] * 1e3, I, p);
for (const [U, I] of [[2, .039], [6, .12], [10, .201]]) soll(`50 Ω bei ${U} V`, betrag(lauf('eb2-1', { U }).w[1]), I, .04);
for (const [U, I] of [[4, .053], [6, .069], [10, .093]]) soll(`Glühlampe bei ${U} V`, betrag(lauf('eb2-1', { U, teil: 2 }, .8).w[1]), I, .08);
soll('Konstantan 0,2 mm, 5,5 cm: Stromstärke', betrag(lauf('eb2-2', { l: 0 }).w[1]), .27, .15); { const [a, b] = [0, 1].map(l => betrag(lauf('eb2-2', { l }).w[1])); ok('doppelte Länge → etwa halbe Stromstärke', a / b > 1.6 && a / b < 2.1, (a / b).toFixed(2)); }
for (const [ort, I] of [[0, 230], [1, 155], [2, 78]]) soll(['Hauptkreis', '50 Ω', '100 Ω'][ort] + ' in der Parallelschaltung', betrag(lauf('eb2-5', { ort }).w[1]) * 1e3, I, .06);
soll('50 Ω und 100 Ω in Reihe bei 10 V', betrag(lauf('eb2-6').w[1]) * 1e3, 64, .06);

console.log('— Wechselstrom, Diode, Transistor (4.3, 5.3, 6.2, 6.5)');
{ const [a, b, c] = [0, 1, 2].map(c => lauf('eb4-3', { c }).w[0] * 1e3); soll('Kondensator 47 µF an Wechselspannung', a, 106, .25); ok('470 µF lässt mehr durch, ohne Kondensator am meisten', a < b && b <= c, [a, b, c].map(x => x.toFixed(0)).join(' < ') + ' mA'); }
{ let U70 = 0; for (let U = .3; U < 3 && !U70; U += .02) { const w = lauf('eb5-3', { U }, .2).w; if (betrag(w[1]) * 1e3 >= 19) U70 = betrag(w[0]); } soll('Siliziumdiode führt 19 mA bei', U70, .70, .06); ok('Diode sperrt', betrag(lauf('eb5-3', { U: 2, lage: 1 }).w[1]) < 1e-4); }
{ const l = [.05, .15, .3, .5, .8].map(pP => lauf('eb6-2', { pP }, .3).w), B = l.filter(w => w[0] > 5e-6).map(w => w[1] / w[0]); ok('Stromverstärkung 380 bis 510', B.length > 1 && B.every(b => b > 330 && b < 560), B.map(b => b.toFixed(0)).join(', ')); }

console.log('— Transformator und Spule (12.1, 12.2, 13.3)');
soll('400/1600: 6,1 V werden', lauf('eb12-1', { n: 1 }).w[1], 22.6, .12); soll('1600/400 primär 6 V~: sekundär', lauf('eb12-1', { n: 2 }).w[1], 1.2, .25); ok('ohne Joch bricht die Spannung ein', lauf('eb12-1', { n: 1, joch: 1 }).w[1] < .6 * lauf('eb12-1', { n: 1 }).w[1]);
for (const [last, a, b] of [[1, 13.2, 26], [2, 18.2, 50], [3, 57, 215]]) { const w = lauf('eb12-2', { last }).w.map(x => x * 1e3); soll(`belastet (${last}): Primärstrom`, w[0], a, .25); soll(`belastet (${last}): Sekundärstrom`, w[1], b, .2); }
for (const [n, I] of [[2, 4.2], [1, 6], [0, 48]]) soll(`Spule ${[400, 1600, 2000][n]} mit Joch an 6 V~`, lauf('eb13-3', { n }).w[0] * 1e3, I, .3);
for (const [U, V] of [[4, 2.5], [6, 4], [8, 4.8], [10, 4.85]]) soll(`Z-Diode hält bei ${U} V`, betrag(lauf('eb16-2', { U }).w[0]), V, .25);

console.log('— Wärme und Chemie (7.1, 7.2, 8.x)');
for (const [U, T] of [[10, 29.5], [7, 25]]) { const { z } = lauf('eb7-1', { U, raffer: 1 }, 10); soll(`Tauchsieder ${U} V, 5 min: Endtemperatur`, z.T, T, .03); }
{ const { z, K } = lauf('eb7-2', {}, 4, { tun: (K, z, t) => { if (!t) stelleUm(K.nach.V, 'b'); } }); ok('Motor hebt 800 g in knapp 2 s auf 40 cm', z.h > .39 && z.t > 1.4 && z.t < 2.6, `h = ${z.h.toFixed(2)} m, t = ${(+z.t).toFixed(1)} s`); stelleUm(K.nach.V, 'a'); let hell = 0; const v = zu('eb7-2'); for (let i = 0; i < 240; i++) { for (const e of K.mess) e.s1 = 0; for (let j = 0; j < 4; j++) { K.netz.schritt(); for (const e of K.mess) e.s1 += e.i; } for (const e of K.mess) e.mi = e.s1 / 4; v.takt(K, {}, z, 1 / 60, 0); hell = Math.max(hell, K.nach.L.hell || 0); } ok('Beim Fallen leuchtet die Lampe', hell > .01 && z.h === 0, hell.toFixed(2)); }
for (const [stoff, I] of [[0, .1], [2, 200], [3, 8], [4, 210], [5, 205]]) soll('Flüssigkeit ' + zu('eb8-1').wahl[0].werte[stoff], betrag(lauf('eb8-1', { stoff }).w[1]) * 1e3, I, .06); ok('trockenes Salz leitet nicht', betrag(lauf('eb8-1', { stoff: 1 }).w[1]) < 1e-6);
soll('Kupfersulfat 10 V', betrag(lauf('eb8-2', { U: 10 }).w[1]) * 1e3, 254, .06); soll('Kupfersulfat 4 V, halber Abstand', betrag(lauf('eb8-2', { U: 4, nah: 1 }).w[1]) * 1e3, 206, .08);
for (const [l, r, U] of [[0, 3, .96], [0, 1, .43], [0, 2, .51], [1, 3, .58], [2, 3, .5]]) soll(`Element ${zu('eb8-5').wahl[0].werte[l]}/${zu('eb8-5').wahl[0].werte[r]}`, lauf('eb8-5', { links: l, rechts: r }).w[0], U, .1);

console.log('— Magnetismus, Motor, Induktion (9 bis 11)');
{ const a = lauf('eb9-1', {}, 4).z.a, b = lauf('eb9-1', { hoehe: 5 }, 4).z.a, c = lauf('eb9-1', { pol: 1 }, 4).z.a; ok('Kompass über und unter dem Leiter: entgegengesetzt', a * b < 0 && a * c < 0, [a, b, c].map(x => (x * 57.3).toFixed(0) + '°').join(', ')); }
{ const a = d => lauf('eb9-2', d, 3).z.a; ok('Leiterschaukel: Magnet oder Strom umdrehen kehrt um, beides nicht', a({}) * a({ sued: 1 }) < 0 && a({}) * a({ pol: 1 }) < 0 && a({}) * a({ sued: 1, pol: 1 }) > 0); }
{ let n = 0; lauf('eb9-3', {}, 3, { tun: (K, z) => { if (z.schlag) n++; } }); ok('Klingel schlägt mehrmals je Sekunde', n > 15 && n < 60, (n / 3).toFixed(1) + ' je s'); let m = 0; lauf('eb9-3', { U: 1.5 }, 2, { tun: (K, z) => { if (z.schlag) m++; } }); ok('bei 1,5 V bleibt sie still', m === 0); }
{ const w = o => lauf('eb10-1', o, 3, { z: { w: 0, phi: 1.1 } }).z.w; ok('Dauermagnetmotor: Umpolen und Magnet drehen kehren den Drehsinn um', w({}) * w({ pol: 1 }) < 0 && w({}) * w({ um: 1 }) < 0 && w({}) * w({ um: 1, pol: 1 }) > 0, w({}).toFixed(0) + ' rad/s'); ok('steht der Läufer waagerecht, läuft er nicht an', lauf('eb10-1', {}, 2).z.w === 0); }
{ const w = o => lauf('eb10-2', o, 3).z.w; ok('Hauptschluss: Drehsinn hängt nicht von der Polung ab, wohl aber vom Läufer', w({}) * w({ pol: 1 }) > 0 && w({}) * w({ anker: 1 }) < 0); ok('Hauptschluss läuft mit Wechselstrom', betrag(w({ ac: 6 })) > 8, w({ ac: 6 }).toFixed(0) + ' rad/s'); const n = o => lauf('eb10-3', o, 3).z.w; ok('Nebenschluss: ebenso, aber nicht mit Wechselstrom', n({}) * n({ pol: 1 }) > 0 && n({}) * n({ anker: 1 }) < 0 && betrag(n({ ac: 6 })) < .5); }
{ const spitze = (o, weg) => { let p = 0; lauf('eb11-1', o, 2.5, { tun: (K, z, t) => { if (t > .2) z.ziel = weg; if (betrag(z.x || 0) > betrag(p)) p = z.x; } }); return p; }, a = spitze({}, .012), b = spitze({ sued: 1 }, .012), c = spitze({ schnell: 1 }, .012); ok('Induktion: Pol umgedreht → Ausschlag umgekehrt, schneller → größer', a * b < 0 && betrag(c) > 1.3 * betrag(a), [a, b, c].map(x => x.toFixed(2)).join(', ')); }
{ const s = kern => { let p = 0; lauf('eb11-2', { kern }, 1.2, { offen: true, tun: (K, z, t) => { if (t > .3) K.nach.S.zu = true; p = Math.max(p, betrag(z.x || 0)); } }); return p; }, l = [0, 1, 2].map(s); ok('Elektromagnet: mit Eisen und Joch wird der Ausschlag größer', l[0] < l[1] && l[1] < l[2], l.map(x => x.toFixed(3)).join(' < ')); }

console.log('— Sicherheit (14)');
{ const h = o => lauf('eb14-1', o, .5).z.herz; ok('beide Hände und Hand–Boden gefährlich, eine Hand allein nicht', h({ wie: 0 }) > .5 && h({ wie: 1 }) > .5 && h({ wie: 4 }) < .01 && h({ wie: 2 }) < h({ wie: 3 })); const t = wo => lauf('eb14-3', { wo }, .5).z.herz; ok('Trenntrafo: nur Phase vorn und beide Leiter hinten', t(0) > .5 && t(4) > .5 && [1, 2, 3].every(i => t(i) < .05), [0, 1, 2, 3, 4].map(i => t(i).toFixed(2)).join(' ')); }
{ const f = pe => lauf('eb14-2', { pe }, 3, { tun: (K, z, t) => { if (t > .5) K.nach.X.zu = true; } }), a = f(0), b = f(1); ok('ohne Schutzleiter fließt Strom durch den Menschen', a.z.herz > .5 && !a.K.nach.F.kaputt); ok('mit Schutzleiter schmilzt die Sicherung', b.K.nach.F.kaputt && b.z.herz < .05); }

console.log('— Frei experimentieren');
{ const bei = i => BEISPIELE[i].start(), ein = lauf('ebfrei', bei(0), 1).w, reihe = lauf('ebfrei', bei(1), 1).w, par = lauf('ebfrei', bei(2), 1).w; soll('Lampe 12 V bei 6 V', ein[1] * 1e3, 69, .06); ok('Reihe: halbe Spannung je Lampe', betrag(reihe[0] - 6) < .15, reihe[0].toFixed(2) + ' V'); soll('parallel: doppelter Strom', par[1] * 1e3, 200, .06); soll('Spannungsteiler 1 kΩ und 500 Ω an 6 V', lauf('ebfrei', bei(3)).w[0], 2, .01);
  const L = lauf('ebfrei', bei(5), .5, { offen: true }); soll('Multimeter auf Ω: 100 Ω und 500 Ω in Reihe', ohmwert(L.K.messer[0].e), 600, .01); { const o = bei(5); ok('Unterbrechung zeigt OL', ohmwert(lauf('ebfrei', { ...o, stecker: { ...o.stecker, '0m': null } }, .1).K.messer[0].e) > 6e7); }
  { const o = bei(4), K = lauf('ebfrei', o, 4.7, { tun: (K, z, t) => { if (!t) stelleUm(K.nach.X3, 'b'); } }).K; soll('Kondensator nach einer Zeitkonstanten in V', K.messer[0].e.u, 6.32, .03); const P = setzeZusammen(zu('ebfrei'), { ...anfang(zu('ebfrei')), ...o }, K); ok('Ladung bleibt beim Umstecken', betrag(P.nach.X24.uC - K.nach.X24.uC) < 1e-9); }
  { // Sicherung im Multimeter: richtig angeschlossen hält sie, parallel brennt sie durch
    const brennt = (o, t = 3) => { let wann = null; const { K } = lauf('ebfrei', o, t, { tun: (K, z, t) => { if (sicherungen(K, 1 / 60)) wann ??= t; } }); return [wann, K]; };
    ok('alle Beispiele: Sicherung hält, auch beim Einschalten kalter Lampen', BEISPIELE.every((b, i) => brennt({ ...bei(i), U: 12 })[0] === null)); { const o = bei(0); o.feld = o.feld.map(q => q?.k === 'lampe12' ? { ...q, k: 'lampe6' } : q); ok('auch bei der Lampe 6 V / 0,5 A', brennt({ ...o, U: 6 })[0] === null); }
    const falsch = { ...bei(0), messen: ['mA', 'mA'] }, [t, K] = brennt(falsch), L = lage(K, K.messer[0].e); ok('Amperemeter parallel zur Lampe: Sicherung brennt in Sekundenbruchteilen durch', t !== null && t < .5 && K.messer[0].e.strom > 2 && !K.messer[1].e.durch, `${t} s, ${K.messer[0].e.strom?.toFixed(1)} A`); ok('der Fehler wird erkannt', L.neben && K.nach[L.neben].art === 'lampe' && L.parallel, JSON.stringify(L)); { const [, K] = brennt(bei(0)), L = lage(K, K.messer[1].e); ok('richtig angeschlossen gilt nicht als Fehler', !L.neben && !L.quelle && L.schuld === undefined, JSON.stringify(L)); }
    ok('Bereich A allein: das Netzgerät begrenzt auf 3 A, die Sicherung für 10 A hält', brennt({ ...falsch, messen: ['A', 'A'] })[0] === null); { const [t, K] = brennt({ ...falsch, messen: ['A', 'mA'] }); ok('links auf A parallel: rechts brennt durch, schuld ist links', t !== null && K.messer[1].e.durch && !K.messer[0].e.durch && lage(K, Object.assign(K.messer[1].e, { R: 1 })).schuld === 0); } ok('durchgebrannt fließt nichts mehr, die Lampe leuchtet wieder', betrag(K.messer[0].e.i) < 1e-6 && betrag(K.messer[0].e.u - 6) < .3);
    ok('nach dem Umbauen bleibt sie durchgebrannt', setzeZusammen(zu('ebfrei'), { ...falsch, durch: { '0mA': { strom: 3 } } }).messer[0].e.R > 1e9); }
  const leer = { ...bei(0), feld: Array(ZAHL).fill(null), stecker: Object.fromEntries(Object.keys(bei(0).stecker).map(k => [k, null])) }; ok('leeres Raster rechnet', lauf('ebfrei', leer, .1).w.every(w => betrag(w) < 1e-6));
  { let n = 0; const schlecht = []; for (const k of ALLE()) for (const w of [0, 1, 2, 3]) for (const ac of [0, 12]) { const o = bei(0); o.feld[10] = { k, w }; const { K } = lauf('ebfrei', { ...o, U: 12, ac }, .2); n++; if (K.netz.schlecht || !K.netz.v.every(isFinite)) schlecht.push(k + w); } ok(`${ALLE().length} Bausteine an Stelle der Lampe, ${n} Fälle`, !schlecht.length, schlecht.join(' ')); }
  { const f = Array(ZAHL).fill(null); f[8] = { k: 'gerade', w: 0 }; f[16] = { k: 'gerade', w: 1 }; ok('Ecke dreht sich passend zu den Nachbarn', seiten({ k: 'ecke', w: besteDrehung(f, 'ecke', 9) }) === 'lu'); f[16] = null; ok('Lampe legt sich in die Leitung', seiten({ k: 'lampe6', w: besteDrehung(f, 'lampe6', 9) }) === 'lr'); }
  { const o = bei(0); ok('Stecker nur in Buchsen', buchse(o, 10, 'Qp') === null && buchse(o, 16, '1p') !== null && buchse(o, 1, 'Qp') === '1,0'); }
  { const o = bei(0); o.feld[10] = { k: 'relais', w: 1 }; o.feld[11] = { k: 'kontakt', w: 0 }; let an = 0; lauf('ebfrei', o, .3, { tun: K => { regle(K); an = K.nach.X11.an; } }); ok('Relais schaltet den Kontakt daneben', an === true); } }

console.log('— Jeder Versuch in jeder Einstellung');
{ let n = 0; const lose = [], schlecht = [], kaputt = []; for (const v of ELEKTRIK) { const o = anfang(v), l = [o]; for (const w of v.wahl || []) for (let i = 1; i < w.werte.length; i++) l.push({ ...o, [w.key]: i }); for (const a of v.quelle?.arten || []) l.push({ ...o, ac: a }); for (const c of l) { n++; try { const { K } = lauf(v.id, c, .25); if (K.plan.lose.length) lose.push(v.id + JSON.stringify(K.plan.lose)); if (K.netz.schlecht) schlecht.push(v.id); } catch (e) { kaputt.push(v.id + ' ' + e.message); } } }
  ok(`${ELEKTRIK.length} Versuche, ${n} Einstellungen laufen`, !kaputt.length, kaputt.join('; ')); { const gewollt = ['eb1-1', 'eb2-7', 'eb2-9', 'eb5-4', 'eb9-6', 'eb12-2', 'eb16-4', 'ebfrei'], falsch = lose.filter(t => !gewollt.includes(t.split('[')[0])); ok('offene Leitungsenden nur dort, wo ein Baustein absichtlich fehlt', !falsch.length, falsch.join(' ')); } ok('Rechnung immer eingeschwungen', !schlecht.length, schlecht.join(' ')); }
ok('Kennungen eindeutig', new Set(ELEKTRIK.map(v => v.id)).size === ELEKTRIK.length); ok('jeder Versuch hat Frage, Schritte, Hintergrund und ein Kapitel', ELEKTRIK.every(v => v.frage && v.schritte?.length > 1 && v.wissen && KAPITEL[v.kap])); ok('alle Kapitel besetzt', Object.keys(KAPITEL).every(k => ELEKTRIK.some(v => v.kap === +k)));
console.log(fehler ? fehler + ' Fehler' : 'alles in Ordnung'); process.exit(fehler ? 1 : 0);
