// Rechnet die Großversuche der vierzehnten Liste nach: Jahreszeiten, Ohr, Schlepper, Schlittschuhe, Schlitten, elektrische Sicherheit,
// Bogenschießen und Papierscheiben (gross*.js).   node werkzeuge/pruefe_gross3.mjs
import { registerHooks } from 'node:module';
import fs from 'node:fs';
const ORT = new URL('../', import.meta.url), drei = fs.readFileSync(new URL('index.html', ORT), 'utf8').match(/"three":\s*"([^"]+)"/)[1];
registerHooks({ resolve: (s, c, n) => s === 'three' ? { url: new URL(drei, ORT).href, shortCircuit: true } : n(s, c) });
const nichts = () => new Proxy(function () {}, { get: (_, k) => k === Symbol.toPrimitive ? () => 0 : k === Symbol.iterator ? function* () {} : k === 'data' ? [] : nichts(), apply: () => nichts(), construct: () => nichts(), set: () => true });
globalThis.document ??= { createElement: nichts, createElementNS: nichts, querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: nichts(), documentElement: nichts() }; globalThis.window ??= globalThis; globalThis.addEventListener ??= () => {}; globalThis.location ??= { hash: '', search: '', href: 'http://localhost/' }; globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {} }); globalThis.innerWidth ??= 1280; globalThis.innerHeight ??= 768; globalThis.localStorage ??= { getItem: () => null, setItem() {} };
const { PI, abs, sqrt, hypot, max, min, log, sin, cos, tan } = Math, lade = n => import(`../js/${n}.js`);
let fehler = 0; const wahr = (n, ok, mehr = '') => { if (!ok) fehler++; console.log((ok ? 'ok     ' : 'FEHLER ') + n, ok ? '' : mehr); }, pruefe = (n, ist, soll, d = .01) => wahr(`${n.padEnd(64)} ${(+ist).toPrecision(4)} erwartet ${(+soll).toPrecision(4)}`, abs(ist - soll) <= abs(soll) * d + 1e-12);
await lade('moebel'); // zuerst, denn die Module laden einander im Kreis
const G = 9.81, GRAD = PI / 180;

// ---------------------------------------------------------------- Jahreszeiten
{ const J = await lade('grossjahr'), k = d => { const o = J.bahnort(d); return { ...o, d: J.dekl(o.laenge) }; }, jun = k(172.5), dez = k(355.5), B = 48.68;
  pruefe('Jahr: Deklination am 21. Juni in Grad', jun.d / GRAD, 23.44, .002); pruefe('  am 21. Dezember', dez.d / GRAD, -23.44, .002); wahr('  am 20. März fast null', abs(k(79.5).d / GRAD) < .6, k(79.5).d / GRAD); wahr('  am 23. September fast null', abs(k(266).d / GRAD) < .6, k(266).d / GRAD);
  pruefe('  Abstand am 3. Januar in Mio. km', k(3).r * J.AE, 147.1, .001); pruefe('  Anfang Juli', k(185).r * J.AE, 152.1, .001); pruefe('  Strahlung schwankt dadurch um', (k(185).r / k(3).r) ** 2 - 1, .069, .02);
  pruefe('  Heidenheim: Sonne mittags im Juni', J.mittagshoehe(B, jun.d), 64.8, .003); pruefe('    im Dezember', J.mittagshoehe(B, dez.d), 17.9, .005); pruefe('  Tageslänge im Juni in h', J.taglaenge(B, jun.d), 2 * Math.acos(-tan(B * GRAD) * tan(23.44 * GRAD)) / GRAD / 15, .001); pruefe('    im Dezember', J.taglaenge(B, dez.d), 24 - J.taglaenge(B, jun.d), .001); pruefe('  Nordkap im Juni', J.taglaenge(71.2, jun.d), 24, 1e-9); wahr('  Nordkap im Dezember: Polarnacht', J.taglaenge(71.2, dez.d) < 1e-9);
  const summe = k => { let s = 0; for (let h = 0; h < 24; h += .01) s += max(0, sin(J.sonnehoch(B, k.d, h))) * .01 * J.SOLAR / k.r ** 2 / 1000; return s; }; pruefe('  Tagesenergie im Juni gegen Aufsummieren', J.tagesenergie(B, jun.d, jun.r), summe(jun), .002); pruefe('    im Dezember', J.tagesenergie(B, dez.d, dez.r), summe(dez), .002); pruefe('  Juni : Dezember, im Text „etwa das Fünffache“', J.tagesenergie(B, jun.d, jun.r) / J.tagesenergie(B, dez.d, dez.r), 5, .04);
  for (const h of [7, 12, 15.5]) { const v = J.himmel(B, jun.d, h); pruefe(`  Himmelsrichtung um ${h} Uhr ist ein Einheitsvektor`, hypot(...v), 1, 1e-9); pruefe('    und passt zur Sonnenhöhe', v[1], sin(J.sonnehoch(B, jun.d, h)), 1e-9); } for (const d of [20, 130, 300]) pruefe(`  Tag ${d} über die Länge zurück`, J.tagZu(J.bahnort(d).laenge), d, 1e-6); wahr('  gerade Achse: überall 12 h', abs(J.taglaenge(B, J.dekl(1, 0)) - 12) < 1e-9);
}

// ---------------------------------------------------------------- Ohr
{ const O = await lade('grossohr'); pruefe('Ohr: 1 kHz liegt vom ovalen Fenster entfernt in mm', O.ortVon(1000) * 35, 21, .01); wahr('  20 kHz am Anfang, 20 Hz am Ende', O.ortVon(20000) < .01 && O.ortVon(20) > .99); for (const f of [50, 440, 4000, 12000]) pruefe(`  ${f} Hz hin und zurück`, O.tonAn(O.ortVon(f)), f, 1e-9);
  pruefe('  Druckverstärkung im Mittelohr', O.verstaerkung, 22.3); pruefe('  Schalldruck bei 94 dB in Pa', O.druck(94), 1, .01); pruefe('  Schwingweite an der Hörschwelle bei 1 kHz in m', O.ausschlag(1000, 0), 1.1e-11, .02); let b = 0, bu = 0; for (let u = 0; u < 1; u += .001) { const h = O.huelle(u, .6); if (h > b) { b = h; bu = u; } } pruefe('  Wanderwelle ist am Ort des Tons am höchsten', bu, .6, .002); }

console.log(fehler ? fehler + ' Fehler' : 'alles in Ordnung'); process.exit(fehler ? 1 : 0);
