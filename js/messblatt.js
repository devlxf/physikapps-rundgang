// Messblatt für die Tafel: links die Tabelle mit den Messwerten, rechts kommt zu jedem Messwert ein Kreuz in das
// Diagramm. Gezeichnet wird in den Maßen von BLATT (tafelversuche.js), immer alles in derselben Reihenfolge. So kann
// livetafel.js stehen lassen, was schon an der Tafel steht, und nur die neuen Striche dazusetzen.
const { max, min, round, abs } = Math;
export const komma = (x, n = 2) => (abs(x) < .5 * 10 ** -n ? 0 : x).toFixed(n).replace('.', ',').replace('-', '–');
export const ZEILEN = 13;
// Runde Länge für eine Achse, auf der x Platz hat
export const achslaenge = (x, stufen = [5, 10, 15, 20, 30, 40, 60, 80, 100, 120, 150, 200]) => stufen.find(s => s >= x - 1e-9) || stufen.at(-1);
export const teilung = (laenge, n = 6) => { for (const k of [.01, .1, 1, 10, 100, 1000]) for (const s of [1, 2, 5]) if (laenge / (s * k) <= n + 1e-9) return s * k; return laenge; };

// o: { koepfe, zeilen: [[Text, …], …], t: [Größe, Ende, n], s: [Größe, Ende, n], reihen: [{ punkte: [[t, s], …], linie: [[t, s], …], farbe, name }],
//      marke: { s, text }, treffer: { t, s, nach: nach so vielen Messwerten eingetragen }, vorn: Namen am Anfang der Geraden }. Reihenfolge des Zeichnens: Gerüst, Messwerte der Reihe nach, zuletzt die Geraden
export function messblatt(K, o) {
  const n = o.koepfe.length, b = n * (n > 2 ? .29 : .33), x = .08, y = .135, h = .061;
  for (let i = 0; i <= ZEILEN; i++) K.linie([[x, y + i * h], [x + b, y + i * h + .002]], 'weiss', { dick: i ? .5 : 1.2 }); for (let i = 1; i < n; i++) K.linie([[x + b * i / n, .04], [x + b * i / n + .002, y + ZEILEN * h]], 'weiss', { dick: .6 }); o.koepfe.forEach((t, i) => K.text(x + b * (i + .5) / n, y - .034, t[0], .046, t[1] || 'weiss', 'm'));
  const X0 = x + b + .27, Y0 = .845, B = 2.36 - X0, H = .7, [tn, te, tk = 0] = o.t, [sn, se, sk = 0] = o.s, X = t => X0 + t / te * B, Y = s => Y0 - s / se * H;
  K.pfeil(X0 - .03, Y0, X0 + B + .1, Y0).pfeil(X0, Y0 + .03, X0, Y0 - H - .1); K.text(X0 + B + .1, Y0 + .1, tn, .044, 'weiss', 'r'); K.text(X0 + .03, Y0 - H - .045, sn, .044, 'weiss');
  const dt = teilung(te), ds = teilung(se); for (let t = dt; t <= te + 1e-9; t += dt) { K.linie([[X(t), Y0 - .012], [X(t), Y0 + .014]]); if (t < te - dt * .6) K.text(X(t), Y0 + .06, komma(t, max(tk, dt < 1 ? 1 : 0)), .034, 'weiss', 'm'); } for (let s = ds; s <= se + 1e-9; s += ds) { K.linie([[X0 - .014, Y(s)], [X0 + .012, Y(s)]]); K.text(X0 - .03, Y(s) + .016, komma(s, max(sk, ds < 1 ? 1 : 0)), .034, 'weiss', 'r'); }
  if (o.marke) { K.strichel(X0, Y(o.marke.s), X0 + B, Y(o.marke.s), 'blau', .016); K.text(X0 + B, Y(o.marke.s) - .014, o.marke.text, .032, 'blau', 'r'); }
  const alt = o.reihen.filter(r => r.fertig), neu = o.reihen.filter(r => !r.fertig), kreuz = ([t, s], f) => { const r = .0135, a = X(t), c = Y(s); K.linie([[a - r, c - r], [a + r, c + r]], f, { dick: 1.1 }).linie([[a - r, c + r], [a + r, c - r]], f, { dick: 1.1 }); }, gerade = r => { if (r.linie) { K.linie(r.linie.map(([t, s]) => [X(t), Y(s)]), r.farbe, { dick: 1 }); if (r.name) { const [t, s] = r.linie.at(-1); if (o.vorn) { const [a, c] = r.linie.at(-2), u = a + (t - a) * .22, w = c + (s - c) * .22; K.text(X(u) + .02, Y(w) - .04, r.name, .05, r.farbe); } else K.text(min(X(t) + .015, 2.5), Y(s) + (Y(s) < .2 ? .04 : -.012), r.name, .036, r.farbe, X(t) > 2.3 ? 'r' : 'l'); } } };
  for (const r of alt) { r.punkte.forEach(p => kreuz(p, r.farbe)); gerade(r); }
  let drin = false; const trage = i => { if (drin || !o.treffer || (o.treffer.nach ?? Infinity) > i) return; drin = true; { const { t, s } = o.treffer, a = X(t), c = Y(s), R = .026; K.linie(Array.from({ length: 17 }, (_, i) => [a + R * Math.cos(i * .41), c + R * Math.sin(i * .41)]), 'rot', { glatt: true, dick: 1.3 }); K.strichel(a, c + R, a, Y0, 'rot', .012).strichel(a - R, c, X0, c, 'rot', .012); K.text(a + .035, c - .03, 'T', .05, 'rot'); } };
  const m = max(o.zeilen.length, ...neu.map(r => r.punkte.length), 0); for (let i = 0; i < m; i++) { trage(i); o.zeilen[i]?.forEach((t, j) => K.text(x + b * (j + .5) / n, y + (i + 1) * h - .012, t, .038, o.koepfe[j][1] || 'weiss', 'm')); for (const r of neu) if (r.punkte[i]) kreuz(r.punkte[i], r.farbe); }
  trage(Infinity); neu.forEach(gerade);
}
