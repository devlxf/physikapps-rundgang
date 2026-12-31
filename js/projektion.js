// Projektionen in A316: Der Aufbau steht auf dem hinteren Tisch, das Bild entsteht vorn an der weißen Wand über der Tafel.
// Lissajous-Figuren mit zwei Lasern (Fotos im Ordner 029), Diaprojektor, Raumbilder mit zwei Projektoren und das Schattenbild
// des Tischtennisballs im Gitterkondensator. Wandkoordinaten: x nach rechts, y nach oben, z von der Wand in den Raum, in m.
import * as THREE from 'three';
import { RAEUME } from './plan.js';
import { werte, anzeige } from './laborplatz.js';
import { knopf, tasten } from './messgeraete.js';
import { seiten, reihe, quer, tief, ring } from './nachbau.js';
import { zahl as n, klemm, leuchten, schein, raeumeTisch } from './versuchsaufbau.js';
import { neueMaterialien, auge } from './material.js';
import { strahler } from './strahler.js';
import { MODELLE } from './modelle.js';
import { FG } from './generatorgeraete.js';
import { hv25, HV25 } from './laborgeraete.js';
import { netzplatte, netzstiel } from './oberschrankgeraete.js';
import { ball } from './elektroteile.js';
import { laser } from './lichtgeraete.js';
import { verdunkle } from './licht.js';
import { tafeln } from './tafel.js';
import { beamer } from './beamer.js';
import { GERAEUSCH as Ton, dauerton } from './ton.js';
import { Sammlungsplatz, regler, wahl, um } from './sammlungsplatz.js';
import { baueArt } from './moebel.js';
import { ausruesten, dreifuss, tonnenfuss, muffe, querstange, laengsstange } from './schrankplatz.js';
import { PROJEKTION, AUGE, NACHBILD, VERHAELTNIS, punkt, umlauf, vorDerWand, DIA, diabild, gegenstandsweite, unschaerfe, uebersprechen, GITTER, ballladung, ballort, schattenmass } from './projektionsauftraege.js';
import { pendelladung } from './schrankauftraege.js';
import { DIAS, dia, maleDia, KOERPER, maleAuge, drehe, DB, DH } from './projektionsbilder.js';

const { PI, sin, cos, sqrt, exp, min, max, abs, hypot, atan2, round, floor } = Math, V = (...a) => new THREE.Vector3(...a);
const MITTE = V(3.95, 2.06, RAEUME.A316.z0 + .045), PLATZ = 4.7;   // Bildmitte an der Wand, Abstand des Betrachters
neueMaterialien({
  pjBlech: { color: '#a9a893', roughness: .45, metalness: .5 }, pjMembran: { color: '#23262b', roughness: .85 }, pjMagnet: { color: '#b98f3a', roughness: .4, metalness: .6 }, pjSpiegel: { color: '#eef4f8', roughness: .04, metalness: 1, envMapIntensity: 1.5 },
  pjKeil: { color: '#7d6a4c', roughness: .7 }, pjFilterrot: { color: '#d8301f', transparent: true, opacity: .62, roughness: .2 }, pjFiltergruen: { color: '#17a84a', transparent: true, opacity: .62, roughness: .2 }, pjFilterpol: { color: '#5a6066', transparent: true, opacity: .62, roughness: .2 }, pjSilber: { color: '#b9bfc3', roughness: .42, metalness: .35 }, pjPapier: { color: '#f4f2ea', roughness: .8 },
});
// ---------------------------------------------------------------- Hilfen für Licht und Wand
const strecke = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), norm = a => { const l = hypot(...a); return a.map(v => v / l); }, minus = (a, b) => a.map((v, i) => v - b[i]), plus = (a, b, k = 1) => a.map((v, i) => v + b[i] * k);
// Lichtkegel von einem Punkt oder einer kleinen Öffnung zum Rechteck an der Wand
function kegel(A, farbe, staerke) {
  const geo = new THREE.BufferGeometry(), P = new THREE.BufferAttribute(new Float32Array(24), 3), F = new Float32Array(32); for (let i = 0; i < 8; i++) for (let k = 0; k < 4; k++) F[i * 4 + k] = k < 3 ? 1 : i < 4 ? 1 : .1;
  geo.setAttribute('position', P); geo.setAttribute('color', new THREE.BufferAttribute(F, 4)); geo.setIndex(reihe(4).flatMap(i => { const j = (i + 1) % 4; return [i, j, i + 4, j, j + 4, i + 4]; }));
  const m = A.eben(geo, schein({ color: farbe, opacity: staerke, vertexColors: true, side: THREE.DoubleSide })); m.frustumCulled = false;
  return (an, von, b, h, x = 0, y = 0, d = .012, licht) => { if (licht) m.material.color.set(licht); m.visible = !!an; if (!an) return; const W = A.wandort; [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([u, v], i) => { P.setXYZ(i, von[0] + u * d, von[1] + v * d, von[2]); P.setXYZ(i + 4, W[0] + x + u * b / 2, W[1] + y + v * h / 2, W[2]); }); P.needsUpdate = true; };
}
// Leuchtende Linie aus vielen Punkten. fuelle(i, p) schreibt den Ort nach p und gibt die Helligkeit zurück
function linie(A, ziel, farbe, anzahl) {
  const geo = new THREE.BufferGeometry(), P = new THREE.BufferAttribute(new Float32Array(anzahl * 6), 3), F = new THREE.BufferAttribute(new Float32Array(anzahl * 6), 3), ix = [], c = new THREE.Color(farbe), p = [0, 0, 0], O = new Float32Array(anzahl * 4);
  for (let i = 0; i < anzahl - 1; i++) ix.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2); geo.setAttribute('position', P); geo.setAttribute('color', F); geo.setIndex(ix);
  const m = A.eben(geo, schein({ vertexColors: true, side: THREE.DoubleSide }), 0, 0, 0, ziel); m.frustumCulled = false;
  return { m, farbe: f => c.set(f), male(breite, fuelle) {
    for (let i = 0; i < anzahl; i++) { O[i * 4 + 3] = fuelle(i, p); O[i * 4] = p[0]; O[i * 4 + 1] = p[1]; O[i * 4 + 2] = p[2]; }
    for (let i = 0; i < anzahl; i++) { const a = max(0, i - 1) * 4, b = min(anzahl - 1, i + 1) * 4, u = O[b] - O[a], v = O[b + 1] - O[a + 1], l = hypot(u, v) || 1, x = -v / l * breite / 2, y = u / l * breite / 2, h = O[i * 4 + 3]; P.setXYZ(2 * i, O[i * 4] + x, O[i * 4 + 1] + y, O[i * 4 + 2]); P.setXYZ(2 * i + 1, O[i * 4] - x, O[i * 4 + 1] - y, O[i * 4 + 2]); for (const k of [0, 1]) F.setXYZ(2 * i + k, c.r * h, c.g * h, c.b * h); }
    P.needsUpdate = F.needsUpdate = true;
  } };
}
// Die helle Wand wirft Licht in den dunklen Raum zurück. Das rechnet strahler.js, solange der Beamer aus ist. farbe: linear, flaeche in m²
let schimmert = '';
function schimmer(farbe, flaeche = 1) {
  if (beamer.A316?.ist) { schimmert = ''; return; } const f = farbe ? .26 * flaeche * auge('A316') : 0, U = strahler.A316, neu = farbe ? farbe.map(v => (v * f).toFixed(4)).join() : ''; if (neu === schimmert) return; schimmert = neu;
  U.bmOrt.value.w = farbe ? 1e-5 : 0; U.bmSchein.value.set(...(farbe || [0, 0, 0]).map(v => v * f));
}
const probe = Object.assign(document.createElement('canvas'), { width: 12, height: 8 }), probeg = probe.getContext('2d', { willReadFrequently: true });
function mittelfarbe(c) { probeg.clearRect(0, 0, 12, 8); probeg.drawImage(c, 0, 0, 12, 8); const d = probeg.getImageData(0, 0, 12, 8).data, s = [0, 0, 0]; for (let i = 0; i < d.length; i += 4) for (const k of [0, 1, 2]) s[k] += (d[i + k] / 255) ** 2.2 / 96; return s; }
// Bildfläche an der Wand mit eigener Zeichenfläche
function wandbild(A, b, h, bp, hp) {
  const c = Object.assign(document.createElement('canvas'), { width: bp, height: hp }), g = c.getContext('2d'), tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; const m = A.eben(new THREE.PlaneGeometry(b, h), schein({ map: tex }), 0, 0, 0, A.wand); return { m, g, tex, neu: () => { tex.needsUpdate = true; } };
}
// Station mit einer zweiten Gruppe, deren Nullpunkt in der Bildmitte an der Wand liegt
const vorn = A => { ausruesten(A); A.wand = A.gruppe(() => {}); A.wandort = [1.09, 1.28, -7.73]; A.wand.position.set(...A.wandort); };
const licht = p => knopf(() => p.hell ? 'Raum erhellen' : 'Raum verdunkeln', () => p.hell ? p.erhelle() : p.verdunkle());
const vorDemBild = p => d => { const D = p.D = klemm(d || PLATZ, 2.4, 7), m = MITTE.clone(); return { mitte: m, auge: V(MITTE.x, max(1.05, MITTE.y - .185 * D), MITTE.z + D), w: 0, a: 0, b: -.18, breite: 2.7, hoch: 1.8, von: 2.4, bis: 7 }; };
const vonDerSeite = () => ({ mitte: V(MITTE.x + .15, 1.7, MITTE.z + 2.6), w: 0, a: -.6, b: .17, breite: 5.6, hoch: 2.6, von: 3, bis: 6.4 });
// Brille, zwei Augen und die Sehstrahlen zu den beiden Bildern an der Wand
function brille(A, filter = ['pjFilterrot', 'pjFiltergruen']) {
  const g = A.gruppe(() => {}, 0, 0, 0, A.wand), F = filter.map((_, i) => i), rahmen = A.gruppe(s => { s.kasten('pjPapier', .15, .006, .002, 0, .02, 0).kasten('pjPapier', .15, .006, .002, 0, -.02, 0); for (const x of [-.073, 0, .073]) s.kasten('pjPapier', x ? .006 : .014, .042, .002, x, 0, 0); for (const a of seiten) s.kasten('pjPapier', .002, .012, .13, a * .075, .012, .065); }, 0, 0, 0, g);
  const glaeser = filter.map((f, i) => A.gruppe(s => s.kasten(f, .058, .036, .001, seiten[i] * .036, 0, 0), 0, 0, 0, g)), augen = seiten.map(a => A.gruppe(s => { s.dazu('pjPapier', new THREE.SphereGeometry(.012, 20, 14), a * AUGE / 2, 0, .018).dazu('schwarz', new THREE.SphereGeometry(.0055, 14, 10), a * AUGE / 2, 0, .0085); }, 0, 0, 0, g));
  const strahl = seiten.map(() => A.draht('#fff', .0022, A.wand));
  return (an, D, y, orte, farben, neigung = 0) => { g.visible = !!an; strahl.forEach((s, i) => s([seiten[i] * AUGE / 2 * cos(neigung), y + seiten[i] * AUGE / 2 * sin(-neigung), D], orte?.[i] || [0, 0, 0], an && orte, farben?.[i])); if (an) { g.position.set(0, y, D); g.rotation.z = -neigung; } };
}
const augenhoehe = D => max(1.05, MITTE.y - .185 * D) - MITTE.y;
// Draufsicht im Bedienfeld: Wand oben, Augen unten. s: Abstand rechtes minus linkes Bild in m. Breiten sind gegenüber den Längen stark vergrößert
function draufsicht(g, s, an, farben, text) {
  g.fillStyle = '#101e30'; g.fillRect(0, 0, 340, 170); const M = 170, k = 520, oben = 24, unten = 148, e = AUGE / 2 * k, L = [M - e, unten], R = [M + e, unten], l = [M - s * k / 2, oben], r = [M + s * k / 2, oben];
  g.fillStyle = '#d8d6cc'; g.fillRect(20, oben - 7, 300, 5); g.font = '11px sans-serif'; g.fillStyle = '#ccdae7'; g.textAlign = 'left'; g.fillText('Wand', 22, 12); g.textAlign = 'right'; g.fillText('von oben, Breite vergrößert', 320, 12); g.lineWidth = 1.6;
  if (an) for (const [a, b, f] of [[L, l, farben[0]], [R, r, farben[1]]]) { g.strokeStyle = f; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); }
  for (const [q, f] of [[l, farben[0]], [r, farben[1]]]) { g.fillStyle = f; g.beginPath(); g.arc(q[0], q[1], 4.5, 0, 7); g.fill(); }
  for (const q of [L, R]) { g.fillStyle = '#f4f2ea'; g.beginPath(); g.arc(q[0], q[1] + 6, 7, 0, 7); g.fill(); g.fillStyle = '#15202e'; g.beginPath(); g.arc(q[0], q[1] + 2.5, 3, 0, 7); g.fill(); }
  if (an) { const v = vorDerWand(s, 1); if (v !== null && v > -.16) { const y = oben + (unten - oben) * v; g.fillStyle = '#ffe27a'; g.beginPath(); g.arc(M, y, 5.5, 0, 7); g.fill(); } }
  g.textAlign = 'center'; g.fillStyle = '#ccdae7'; g.fillText(text, M, 167);
}

// ---------------------------------------------------------------- Lissajous-Figuren
const M1 = [.17, .3, .07], M2 = [.03, .335, -.17], LROT = [.375, .302, .096], LGRUEN = [.575, .337, .12], PUNKTE = 1500, ROT = '#ff2f1e', GRUEN = '#22e04c';
const chassis = s => { // Lautsprecher mit Spiegel, strahlt nach +z
  s.zyl('pjBlech', .067, .003, 0, 0, 0, { ...tief, n: 8 }).zyl('pjMembran', .03, .02, 0, 0, -.007, { ...tief, n: 40, r2: .054 }).zyl('pjBlech', .032, .034, 0, 0, -.034, { ...tief, n: 28, r2: .05 }).zyl('pjMagnet', .025, .026, 0, 0, -.062, { ...tief, n: 30 }).zyl('schwarz', .012, .006, 0, 0, .004, { ...tief, n: 24 }); ring(s, 'schwarz', .055, .003, 0, 0, .002);
  for (const a of seiten) s.zyl('chrom', .003, .012, a * .012, -.04, -.03, { ...quer, n: 10 }); };
const lissajous = {
  strom: true, blicke: ['Aufbau', 'Bild an der Wand', 'Spiegel und Laser', 'Von der Seite'],
  blick: [.09, .2, 0, 1.42, .8, .22, .42], details: [vorDemBild, [.24, .29, .0, .62, .42, 1.95, .2], vonDerSeite],
  wissen: 'Auf jedem Lautsprecher klebt ein kleiner Spiegel. Beide Laserstrahlen treffen erst den einen, dann den anderen Spiegel. Darum entstehen zwei gleiche Figuren, eine rote und eine grüne. Dein Auge hält jeden Lichteindruck ungefähr eine zwanzigstel Sekunde fest und sieht deshalb eine geschlossene Linie. Mit einer echten Rot-Grün-Brille kannst du das Bild auch am Bildschirm ausprobieren: rotes Glas nach links. Schau nie direkt in einen Laserstrahl.',
  start: { an: false, g1: false, g2: false, u1: 6, u2: 6, f1: 142, f2: 142, fein: .95, p1: 0, p2: .9, s: 5, brille: false, auge: 0, ablauf: 0, ton: false, uhr: -1, zeit: 0 },
  felder: (p, z) => [
    tasten(um(p, 'an', 'Laser ein', 'Laser aus', null, true), licht(p), um(p, 'ton', 'Ton an', 'Ton aus')),
    tasten(um(p, 'g1', 'Generator links ein', 'Generator links aus'), um(p, 'g2', 'Generator rechts ein', 'Generator rechts aus')),
    regler(p, 'Frequenz links', 'f1', 50, 300, 1, 'Hz'), regler(p, 'Frequenz rechts', 'f2', 50, 300, 1, 'Hz'), regler(p, 'Feinregler rechts', 'fein', -2, 2, .05, 'Hz', 2),
    { art: 'liste', name: 'Frequenzen im Verhältnis', gruppen: [['links : rechts', [['-', 'selbst eingestellt'], ...VERHAELTNIS.map(([a, b], i) => [String(i), a + ' : ' + b])]]], lies: () => { const i = VERHAELTNIS.findIndex(([a, b]) => z.f1 * b === z.f2 * a); return i < 0 ? '-' : String(i); }, stelle: i => { if (i === '-') return; const [a, b] = VERHAELTNIS[+i], k = b === 1 ? 142 : 100 / a * (a > 1 ? 1 : .9); z.f1 = round(k) * a; z.f2 = round(k) * b; } },
    regler(p, 'Spannung links', 'u1', 0, 10, .5, 'V', 1), regler(p, 'Spannung rechts', 'u2', 0, 10, .5, 'V', 1),
    wahl(p, 'Ablauf', 'ablauf', ['in Echtzeit', '200-mal langsamer']),
    tasten(um(p, 'brille', 'Brille aufsetzen', 'Brille absetzen')), { ...regler(p, 'Rot gegen Grün verschieben', 's', -8, 20, 1, 'cm') },
    { ...wahl(p, 'Offenes Auge', 'auge', ['beide', 'nur links', 'nur rechts']), wenn: () => z.brille },
    anzeige('Wo sich die Blicke kreuzen', 170, g => draufsicht(g, -z.s / 100, z.brille && !z.auge, [ROT, GRUEN], z.brille ? 'linkes Auge: Rot, rechtes Auge: Grün' : 'ohne Brille siehst du beide Bilder an der Wand')),
    tasten(knopf(() => z.uhr >= 0 ? 'Stopp ' + n(z.uhr, 1) + ' s' : 'Stoppuhr' + (z.zeit ? ' · ' + n(z.zeit, 1) + ' s' : ''), () => { if (z.uhr >= 0) { z.zeit = z.uhr; z.uhr = -1; } else z.uhr = 0; }))
  ],
  takt(z, dt, p) {
    const k = z.ablauf ? 1 / 200 : 1; z.p1 = (z.p1 + 2 * PI * z.f1 * dt * k) % (2 * PI); z.p2 = (z.p2 + 2 * PI * (z.f2 + z.fein) * dt * k) % (2 * PI); if (z.uhr >= 0) z.uhr += dt;
    dauerton(z.ton && z.g1 ? .0022 * z.u1 : 0, z.f1, 'pjlinks'); dauerton(z.ton && z.g2 ? .0022 * z.u2 : 0, z.f2 + z.fein, 'pjrechts'); if (z.an && (z.g1 || z.g2)) p.app.unruhe(200);
    p.hinweis = !z.an ? null : !p.hell ? 'Im hellen Raum ist die Figur kaum zu sehen. Verdunkle den Raum.' : p.nah !== 1 && p.nah !== 3 ? 'Wechsle oben zum Bild an der Wand.' : z.brille && -z.s / 100 >= AUGE * .97 ? 'Die Augen müssten nach außen schielen. Das Raumbild zerfällt in zwei Bilder.' : null;
  },
  zeile: z => [n(z.f1, 1), n(z.f2 + z.fein, 2), z.s, z.zeit ? n(z.zeit, 1) : '–'],
  bau(A, p) {
    vorn(A); const n2 = norm(plus(norm(minus(M1, M2)), norm([1.06, .94, -7.6]))), n1 = norm(plus(norm(minus(LROT, M1)), norm(minus(M2, M1))));
    A.teil('vorFunktion', -.44, 0, .04); A.teil('vorFunktion', -.19, 0, .04); A.teil('ofBrillenkarton', .33, 0, .18, .1); const lcd = [-.44, -.19].map(x => A.screen(x + FG.fenster[0], FG.fenster[1], .04 + FG.vorn + .0012, .052, .017, '#c8f23a'));
    A.gruppe(s => { tonnenfuss(s, .3, -.17, .56); muffe(s, .3, .43, -.17); querstange(s, -.0, .33, .43, -.17); muffe(s, .17, .43, -.17); laengsstange(s, .17, .43, -.18, .075); muffe(s, .3, .25, -.17); querstange(s, .28, .6, .25, -.17); for (const x of [.375, .575]) { muffe(s, x, .25, -.17); laengsstange(s, x, .25, -.18, .13); } s.zyl('chrom', .004, .05, .168, .405, .072, { n: 12 }).zyl('chrom', .004, .05, .012, .41, -.166, { n: 12 }); s.kasten('spGrauguss', .02, .036, .03, .375, .27, .096).kasten('spGrauguss', .02, .07, .03, .575, .287, .12); });
    const box = [[M1, n1], [M2, n2]].map(([m, r]) => { const g = A.gruppe(() => {}); g.position.set(...plus(m, r, -.012)); g.quaternion.setFromUnitVectors(V(0, 0, 1), V(...r)); A.gruppe(chassis, 0, 0, 0, g); const sp = A.gruppe(s => s.kasten('pjSpiegel', .032, .032, .002, 0, 0, 0).kasten('schwarz', .01, .01, .006, 0, 0, -.004), 0, 0, .011, g); return { g, sp }; });
    for (const [i, L] of [LROT, LGRUEN].entries()) { const g = A.gruppe(s => laser(s, !i)); const d = norm(minus(M1, L)); g.position.set(...L); g.quaternion.setFromUnitVectors(V(1, 0, 0), V(...d)); }
    A.gruppe(s => { const F = x => [x + FG.aus[0], FG.aus[1], .04 + FG.vorn + .012]; A.legen(s, 'schwarz', F(-.44), [[-.35, .006, .22], [-.05, .004, .25], [.1, .006, .2]], [.15, .25, .12], .0024); A.legen(s, 'schwarz', F(-.19), [[-.09, .008, .21], [.0, .006, .12], [.02, .1, -.02]], [-.03, .3, -.15], .0024); A.legen(s, 'schwarz', [.46, .3, .1], [[.5, .2, .06], [.4, .01, -.05]], [.1, .01, -.2], .0016); A.legen(s, 'schwarz', [.66, .33, .13], [[.64, .15, .08], [.5, .01, -.1]], [.1, .01, -.22], .0016); });
    A.leiste([-.44, -.09, .05], [-.19, -.09, .05]);
    const wege = [ROT, GRUEN].map(f => reihe(3).map(() => A.draht(f, .0011))), figur = [ROT, GRUEN].map(f => linie(A, A.wand, f, PUNKTE)), raum = linie(A, A.wand, '#ffb52e', PUNKTE), fleck = [ROT, GRUEN].map(f => A.punkt(.03, f, 0, 0, 0)), schau = brille(A);
    A.klick([.23, .1, .1], [-.44, .05, .15], () => p.z.g1 ? 'linken Generator ausschalten' : 'linken Generator einschalten', () => { p.z.g1 = !p.z.g1; }); A.klick([.23, .1, .1], [-.19, .05, .15], () => p.z.g2 ? 'rechten Generator ausschalten' : 'rechten Generator einschalten', () => { p.z.g2 = !p.z.g2; });
    A.klick([.42, .1, .1], [.47, .32, .11], () => p.z.an ? 'Laser ausschalten' : 'Laser einschalten', () => { p.z.an = !p.z.an; }); A.klick([.26, .09, .16], [.33, .05, .18], () => p.z.brille ? 'Rot-Grün-Brille absetzen' : 'Rot-Grün-Brille aufsetzen', () => { p.z.brille = !p.z.brille; });
    let uhr = 0;
    A.zeige = (z, dt) => {
      lcd[0](z.g1 ? n(z.f1, 2).replace(',', '.') : ''); lcd[1](z.g2 ? n(z.f2 + z.fein, 2).replace(',', '.') : ''); uhr += dt;
      const s = -z.s / 100, W = A.wandort, D = p.nah === 1 && p.D || PLATZ, x0 = [-s / 2, s / 2], eins = z.brille && z.auge === 0 ? vorDerWand(s, D) : null, verschmilzt = z.brille && !z.auge && eins !== null, hell = p.hell ? 1 : .3;
      const dauer = z.ablauf ? 1.15 / min(z.f1, z.f2 + z.fein) : 2.2 * NACHBILD, tau = z.ablauf ? dauer * .5 : NACHBILD, ort = (i, q) => { const t = -dauer * (1 - i / (PUNKTE - 1)), [x, y] = punkt(z, t); q[0] = x; q[1] = y; q[2] = 0; return exp(t / tau); };
      const bewegt = z.g1 && z.u1 || z.g2 && z.u2, farbe = z.ablauf ? 3.2 : .5;
      figur.forEach((f, k) => { f.m.visible = z.an && !(z.brille && z.auge === 2 - k) && !(verschmilzt && p.nah === 1); if (f.m.visible) f.male(.009, (i, q) => { const h = ort(i, q); q[0] += x0[k]; return h * farbe * hell * (bewegt ? 1 : .02); }); });
      const [ex, ey] = punkt(z, 0); fleck.forEach((f, k) => { f.visible = z.an && (!bewegt || !!z.ablauf) && figur[k].m.visible; f.position.set(W[0] + x0[k] + ex, W[1] + ey, W[2] + .004); f.scale.setScalar(.07); });
      raum.m.visible = z.an && verschmilzt; if (raum.m.visible) { const h0 = augenhoehe(D), k = (D - eins) / D; raum.male(.012 * k, (i, q) => { const h = ort(i, q); q[0] *= k; q[1] = h0 + (q[1] - h0) * k; q[2] = eins; return h * farbe * .9 * (bewegt ? 1 : .02); }); }
      schau(z.brille && p.nah === 3, D, augenhoehe(D), z.an && x0.map(x => [x, 0, 0]), [ROT, GRUEN]);
      schimmer(z.an ? [.03, .03, .004] : null); const kipp = z.ablauf ? [.12 * ex, .12 * ey] : [bewegt && z.g1 ? .004 * z.u1 * sin(uhr * 61) : 0, z.g2 ? .004 * z.u2 * sin(uhr * 67) : 0]; box[0].sp.rotation.y = kipp[0] * (z.ablauf ? 6 : 1); box[1].sp.rotation.x = -kipp[1] * (z.ablauf ? 6 : 1);
      const zeig = !z.ablauf && bewegt ? [[0, 0]] : [[ex, ey]]; wege.forEach((w, k) => { const q = [0, (k - .5) * .006, 0], a = plus(M1, q), b = plus(M2, [0, q[1], 0]), L = plus([LROT, LGRUEN][k], norm(minus(M1, [LROT, LGRUEN][k])), .094), e = zeig[0]; w[0](L, a, z.an); w[1](a, b, z.an); w[2](b, [W[0] + x0[k] + e[0], W[1] + e[1], W[2]], z.an && (!bewegt || z.ablauf)); });
      if (z.an && bewegt && !z.ablauf) fan.forEach((f, k) => f(!p.nah || p.nah === 2, M2, z.g1 ? z.u1 * .1 : .01, z.g2 ? z.u2 * .1 : .01, x0[k], 0, .002)); else fan.forEach(f => f(false));
    };
    const fan = [ROT, GRUEN].map(f => kegel(A, f, .05));
  }
};

// ---------------------------------------------------------------- Diaprojektor
// Projektor auf einem Keil, der sein Bild nach vorn oben wirft. Objektiv nach −z; gibt die Lage der Linse zurück
function projektor(A, x, gier, name = 'ofDiaprojektor') {
  const nick = .148, g = A.gruppe(() => {}, x, .004, .19); g.rotation.set(0, gier, 0); const h = A.gruppe(() => {}, 0, 0, 0, g); h.rotation.x = nick; const q = A.W.gruppe(s => MODELLE[name].baue(s, 0), 0, 0, -.17, h); q.rotation.y = PI;
  A.gruppe(s => { s.kasten('pjKeil', .15, .034, .05, 0, .015, -.23); }, 0, 0, 0, g); const l = V(.01, .125, -.17 - .226).applyEuler(new THREE.Euler(nick, 0, 0)).applyEuler(new THREE.Euler(0, gier, 0)).add(V(x, .004, .19)); return { g, h, linse: [l.x, l.y, l.z] };
}
const TITEL = ['aufrecht', 'kopfüber, Rückseite vorn', 'kopfüber, Vorderseite vorn'];
const diaschau = {
  strom: true, blicke: ['Aufbau', 'Bild an der Wand'], blick: [.02, .14, 0, 1.0, .6, .5, .36], details: [vorDemBild],
  wissen: 'Ein Kleinbilddia ist 36 mm breit und 24 mm hoch. Bis zur Wand sind es ungefähr 7,7 m. Alle zehn Dias sind für diesen Rundgang gezeichnet oder berechnet worden, es sind keine Fotos.',
  start: { an: false, nr: 0, lage: 0, f: 150, auszug: .6, erkl: false, fahrt: 0 },
  felder: (p, z) => [
    tasten(um(p, 'an', 'Lampe ein', 'Lampe aus', () => Ton.lampe?.(), true), licht(p)),
    tasten(knopf('Dia zurück', () => wechsle(z, -1)), knopf('Nächstes Dia', () => wechsle(z, 1))),
    wahl(p, 'Dia im Schlitten', 'lage', TITEL),
    regler(p, 'Objektiv herausdrehen', 'auszug', 0, 5, .05, 'mm', 2), regler(p, 'Brennweite', 'f', DIA.f[0], DIA.f[1], 5, 'mm'),
    anzeige('Dia ' + 'im Schlitten', 150, g => { g.fillStyle = '#101e30'; g.fillRect(0, 0, 340, 150); g.fillStyle = '#eceae2'; g.fillRect(80, 6, 180, 138); g.save(); g.translate(170, 75); g.scale(z.lage === 2 ? -1 : 1, z.lage ? -1 : 1); g.drawImage(dia(z.nr), -75, -50, 150, 100); g.restore(); g.fillStyle = '#4a5058'; g.font = '11px sans-serif'; g.textAlign = 'center'; g.fillText('Dia ' + (z.nr + 1) + ' von ' + DIAS.length, 170, 139); }),
    tasten(um(p, 'erkl', 'Was ist zu sehen?', 'Erklärung schließen')),
    { ...werte(['Bild', () => DIAS[z.nr].name], ['Entstehung', () => DIAS[z.nr].art]), wenn: () => z.erkl }
  ],
  takt(z, dt, p) { if (z.fahrt) p.app.unruhe(200); z.fahrt = max(0, z.fahrt - dt); p.hinweis = z.erkl ? DIAS[z.nr].was : !z.an ? null : !p.hell ? 'Verdunkle den Raum, dann wird das Bild kräftig.' : p.nah !== 1 ? 'Wechsle oben zum Bild an der Wand.' : z.lage !== 2 ? 'Das Bild steht noch nicht richtig. Drehe das Dia im Schlitten.' : null; },
  zeile: (z, p) => [z.f, n(p.weit, 1), n(diabild(z.f / 1000, p.weit).B, 2), n(z.auszug, 2)],
  bau(A, p) {
    vorn(A); const P = projektor(A, .1, -.125), bild = wandbild(A, 1, 1, DB, DH), mass = wandbild(A, 2.6, .09, 1300, 45), str = kegel(A, '#fff1cf', .045), glanz = A.punkt(.1, '#ffe9bd', ...P.linse), schlitten = A.gruppe(s => { for (const i of reihe(10)) s.kasten('pjPapier', .0022, .05, .05, -.05 + i * .008, .265, 0).kasten('schwarz', .0024, .024, .036, -.05 + i * .008, .265, 0); s.kasten('schwarz', .1, .012, .058, -.012, .24, 0); }, 0, 0, -.07, P.h);
    A.leiste([.12, .24, .03]); A.gruppe(s => { s.kasten('pjKeil', .2, .05, .13, -.33, .025, .02).kasten('schwarz', .19, .004, .12, -.33, .0505, .02); for (const i of reihe(14)) s.kasten('pjPapier', .0022, .05, .05, -.415 + i * .0125, .072, .02); });
    mass.g.fillStyle = '#fff'; mass.g.font = '600 20px Arial'; mass.g.textAlign = 'center'; for (const i of reihe(261)) { mass.g.fillRect(i * 5 - .7, 0, 1.4, i % 10 ? i % 5 ? 7 : 11 : 17); if (i % 20 === 0) mass.g.fillText(i - 130, klemm(i * 5, 22, 1278), 38); } mass.neu();
    A.klick([.2, .2, .16], [.06, .13, .14], 'Nächstes Dia', () => wechsle(p.z, 1)); A.klick([.1, .1, .1], P.linse, () => p.z.an ? 'Projektorlampe ausschalten' : 'Projektorlampe einschalten', () => { p.z.an = !p.z.an; });
    let alt = '', farbe = [0, 0, 0]; A.zeige = z => {
      const W = A.wandort, b = p.weit = hypot(W[0] - P.linse[0], W[1] - P.linse[1], W[2] - P.linse[2]), f = z.f / 1000, { B, H } = diabild(f, b), u = unschaerfe(f, b, z.auszug / 1000 - (gegenstandsweite(f, b) - f)), an = z.an && z.fahrt <= .12;
      bild.m.visible = an; mass.m.visible = z.an; mass.m.position.y = -H / 2 - .07; mass.m.material.opacity = p.hell ? .35 : .15; bild.m.scale.set(B, H, 1); bild.m.material.opacity = p.hell ? .96 : .4; glanz.visible = z.an; str(an && !p.nah, P.linse, B, H); schlitten.position.x = -.03 + z.nr * .004;
      const k = [z.nr, z.lage, round(u / B * DB * 2)].join(); if (an && k !== alt) { alt = k; maleDia(bild.g, z.nr, z.lage, u / 2 / B * DB); bild.neu(); farbe = mittelfarbe(bild.g.canvas); } schimmer(an ? farbe : null, B * H);
    };
  }
};
function wechsle(z, d) { z.nr = (z.nr + d + DIAS.length) % DIAS.length; z.fahrt = .35; Ton.tick?.(.8); }

// ---------------------------------------------------------------- Raumbilder mit zwei Projektoren
const BB = 1.85, VOR = 1.25;                                  // Breite des Bilds an der Wand, Abstand des Körpers von der Wand
const raumbild = {
  strom: true, blicke: ['Aufbau', 'Bild an der Wand', 'Von der Seite'], blick: [.0, .14, 0, 1.2, .66, .2, .4], details: [vorDemBild, vonDerSeite],
  wissen: 'Die Projektoren werfen zwei Bilder übereinander, wie sie das linke und das rechte Auge sehen würden. Bei stark geneigtem Kopf passen auch die Rot-Grün-Bilder nicht mehr zusammen: Deine Augen stehen dann schräg, der Abstand der Bilder an der Wand bleibt aber waagerecht. Mit einer echten Rot-Grün-Brille kannst du das Bild am Bildschirm ausprobieren, rotes Glas nach links.',
  start: { an: false, ding: 0, art: 0, wand: 0, brille: false, auge: 0, neig: 0, dreht: true, w: .5 },
  felder: (p, z) => [
    tasten(um(p, 'an', 'Projektoren ein', 'Projektoren aus', () => Ton.lampe?.(), true), licht(p)),
    wahl(p, 'Bild', 'ding', KOERPER.map(k => k.name)), wahl(p, 'Verfahren', 'art', ['Rot-Grün', 'Polfilter']), wahl(p, 'Leinwand', 'wand', ['weiße Wand', 'Silberleinwand']),
    tasten(um(p, 'brille', 'Brille aufsetzen', 'Brille absetzen'), um(p, 'dreht', 'Drehen', 'Anhalten')), { ...wahl(p, 'Offenes Auge', 'auge', ['beide', 'nur links', 'nur rechts']), wenn: () => z.brille }, { ...regler(p, 'Kopf neigen', 'neig', 0, 45, 5, '°'), wenn: () => z.brille },
    { ...anzeige('Was jedes Auge sieht', 142, g => { g.fillStyle = '#101e30'; g.fillRect(0, 0, 340, 142); const S = p.T?.szenen?.[p.art]; if (!S?.augen) return; g.font = '11px sans-serif'; g.fillStyle = '#ccdae7'; g.textAlign = 'center'; g.fillText('linkes Auge', 86, 136); g.fillText('rechtes Auge', 254, 136); S.augen.forEach((c, i) => g.drawImage(c, 8 + i * 168, 8, 156, 112)); }), wenn: () => z.brille && z.an }
  ],
  takt(z, dt, p) {
    if (z.dreht) z.w += dt * .35; if (z.an && z.dreht) p.app.unruhe(200); const k = uebersprechen(z.art, z.wand, z.neig);
    p.hinweis = !z.an ? null : !p.hell ? 'Verdunkle den Raum, dann wird das Bild kräftig.' : !p.nah ? 'Wechsle oben zum Bild an der Wand.' : z.brille && z.art && !z.wand ? 'Jedes Auge sieht beide Bilder. Die weiße Wand hat die Polarisation zerstört.' : z.brille && z.neig > 20 && k < .15 ? 'Jedes Auge sieht nur ein Bild, aber deine Augen stehen schräg. Das Gehirn kann die Bilder nicht mehr verbinden.' : z.brille && k > .15 ? 'Zu jedem Auge kommt auch das falsche Bild durch.' : null;
  },
  zeile: z => [z.art ? 'Pol' : 'Rot-Grün', z.wand ? 'Silber' : 'weiß', z.neig, n(uebersprechen(z.art, z.wand, z.neig) * 100, 0) + ' %'],
  bau(A, p) {
    vorn(A); const P = seiten.map(a => projektor(A, a * .3 - .02, -.14 + a * .036)), strahl = P.map(() => kegel(A, '#fff', .035)), glanz = P.map(q => A.punkt(.09, '#ffe9bd', ...q.linse)); A.leiste([-.32, .24, .03], [.28, .24, .03]);
    const filter = ['pjFilterrot', 'pjFiltergruen'].map((f, i) => [f, 'pjFilterpol'].map((m, j) => A.gruppe(s => { s.kasten(m, .1, .1, .0016, 0, 0, 0); for (const a of seiten) s.kasten('schwarz', .11, .006, .004, 0, a * .052, 0).kasten('schwarz', .006, .11, .004, a * .052, 0, 0); s.kasten('schwarz', .006, P[i].linse[1] - .05, .004, .052, -(P[i].linse[1] + .05) / 2, 0).kasten('schwarz', .06, .005, .05, .052, -P[i].linse[1] + .004, 0); if (j) for (const k of [-1, 0, 1]) s.kasten('pjPapier', .002, .07, .0006, k * .022, 0, .0014, 0, 0, i ? -PI / 4 : PI / 4); }, P[i].linse[0], P[i].linse[1], P[i].linse[2] - .035)));
    A.teil('ofBrillenkarton', .0, 0, -.12, .15);
    const silber = A.gruppe(s => { s.kasten('schwarz', 2.24, 1.5, .012, 0, 0, .002).kasten('pjSilber', 2.16, 1.42, .004, 0, 0, .008); }, 0, 0, 0, A.wand), bild = wandbild(A, BB, BB / 1.5, DB, DH), schau = brille(A), schauPol = brille(A, ['pjFilterpol', 'pjFilterpol']);
    A.augen = [0, 1].map(() => Object.assign(document.createElement('canvas'), { width: 312, height: 224 })); const roh = [0, 1].map(() => Object.assign(document.createElement('canvas'), { width: DB, height: DH }));
    // Körper im Raum, so wie ihn das Gehirn zusammensetzt: Der Schimmer hängt nicht vom Raumlicht ab
    const kugelbild = Object.assign(document.createElement('canvas'), { width: 128, height: 128 }), kg = kugelbild.getContext('2d'), v = kg.createRadialGradient(46, 42, 4, 64, 64, 66); v.addColorStop(0, '#fff'); v.addColorStop(.35, '#cfcfcf'); v.addColorStop(1, '#1a1a1e'); kg.fillStyle = v; kg.fillRect(0, 0, 128, 128); const mc = new THREE.CanvasTexture(kugelbild); mc.colorSpace = THREE.SRGBColorSpace;
    const koerper = A.gruppe(() => {}, 0, 0, 0, A.wand), netze = KOERPER.map(K => { const g = new THREE.Group(), stoff = () => new THREE.MeshMatcapMaterial({ matcap: mc, toneMapped: false }), st = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, 12), stoff(), max(1, K.stab.length)), ku = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 28, 18), stoff(), max(1, K.kugel.length)), M = new THREE.Matrix4(), q = new THREE.Quaternion(), HO = V(0, 1, 0);
      K.stab.forEach(([a, b, r, f], i) => { const d = V(...b).sub(V(...a)), l = d.length(); q.setFromUnitVectors(HO, d.normalize()); st.setMatrixAt(i, M.compose(V(...a).add(V(...b)).multiplyScalar(.5), q, V(r, l, r))); st.setColorAt(i, new THREE.Color(f)); }); K.kugel.forEach(([a, r, f], i) => { ku.setMatrixAt(i, M.compose(V(...a), q.identity(), V(r, r, r))); ku.setColorAt(i, new THREE.Color(f)); }); for (const m of [st, ku]) if (!m.instanceColor) m.setColorAt(0, new THREE.Color()); st.count = K.stab.length; ku.count = K.kugel.length; for (const m of [st, ku]) { m.raycast = () => {}; m.frustumCulled = false; m.renderOrder = 4; g.add(m); } koerper.add(g); g.farbig = [st, ku].map(m => m.instanceColor.array.slice()); g.teile = [st, ku]; return g; });
    let alt = '', altart = -1, farbe = [0, 0, 0]; A.zeige = z => {
      const k = uebersprechen(z.art, z.wand, z.neig), geht = z.brille && !z.auge && k < .15 && z.neig <= 20, W = A.wandort, D = PLATZ, Da = p.nah === 1 && p.D || D, h0 = augenhoehe(D), farben = z.art ? ['#ffffff', '#ffffff'] : [ROT, GRUEN];
      silber.visible = !!z.wand; bild.m.position.z = z.wand ? .016 : 0; filter.forEach((q, i) => q.forEach((g, j) => { g.visible = j === z.art; })); glanz.forEach((g, i) => { g.visible = z.an; g.material.color.set(farben[i]); }); strahl.forEach((s, i) => { s(z.an && !p.nah, P[i].linse, BB, BB / 1.5, 0, 0, .012, farben[i]); });
      const K = KOERPER[z.ding], schl = [z.ding, z.art, n(z.w, 2), z.brille, z.auge, z.neig, z.wand, geht && p.nah === 1].join();
      if (z.an && schl !== alt) {
        alt = schl; [0, 1].forEach(i => maleAuge(roh[i].getContext('2d'), K, z.w, seiten[i] * AUGE / 2, D, VOR, BB, z.art ? null : farben[i])); const g = bild.g; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#000'; g.fillRect(0, 0, DB, DH); g.globalCompositeOperation = 'lighter';
        [0, 1].forEach(i => { g.globalAlpha = !z.brille ? 1 : geht ? 0 : z.auge ? (z.auge - 1 === i ? 1 - k : k) : 1; if (g.globalAlpha) g.drawImage(roh[i], 0, 0); }); g.globalAlpha = 1; bild.neu(); farbe = mittelfarbe(geht ? roh[0] : g.canvas);
        A.augen.forEach((c, i) => { const a = c.getContext('2d'); a.globalCompositeOperation = 'source-over'; a.globalAlpha = 1; a.fillStyle = '#000'; a.fillRect(0, 0, 312, 224); a.globalCompositeOperation = 'lighter'; [0, 1].forEach(j => { a.globalAlpha = i === j ? 1 - k : k; a.drawImage(roh[j], 60, 0, DB - 120, DH, 0, 0, 312, 224); }); });
      }
      schimmer(z.an ? farbe.map(v => v + .01) : null, 2.3); bild.m.visible = z.an && !(geht && p.nah === 1); bild.m.material.opacity = p.hell ? .95 : .4; koerper.visible = z.an && geht; koerper.position.set(0, augenhoehe(Da) * VOR / D, VOR * Da / D); koerper.scale.z = Da / D; // Wer näher herangeht, sieht den Körper flacher
      if (z.art !== altart) { altart = z.art; for (const g of netze) g.teile.forEach((m, i) => { const a = m.instanceColor.array; for (let j = 0; j < a.length; j += 3) { const q = g.farbig[i], h = .3 * q[j] + .59 * q[j + 1] + .11 * q[j + 2]; a[j] = z.art ? q[j] : h * 1.02; a[j + 1] = z.art ? q[j + 1] : h * .86; a[j + 2] = z.art ? q[j + 2] : h * .35; } m.instanceColor.needsUpdate = true; }); }
      netze.forEach((g, i) => { g.visible = i === z.ding; g.rotation.y = z.w; }); const ecke = drehe((K.kugel[K.kugel.length - 1] || [K.stab[0][0]])[0], z.w), orte = seiten.map(a => { const f = D / (D - ecke[2] - VOR), ex = a * AUGE / 2; return [ex + (ecke[0] - ex) * f, h0 + (ecke[1] - h0) * f, 0]; }), da = z.brille && p.nah === 2;
      schau(da && !z.art, D, h0, z.an && orte, farben, z.neig * PI / 180); schauPol(da && !!z.art, D, h0, z.an && orte, ['#8fc6ff', '#ffd08f'], z.neig * PI / 180);
    };
  }
};

// ---------------------------------------------------------------- Tischtennisball im Gitterkondensator, Schatten an der Wand
// Die Lampe steht hinten im Raum auf dem Tisch, der Ball hängt nahe an der Wand von der Decke. Dadurch kommt das Licht fast parallel an, der
// Schatten ist scharf und nur ein Fünftel größer als der Ball. Alles Vordere ist von der Bildmitte an der Wand aus gemessen.
const BALLZ = GITTER.wand, TISCHY = .75 - MITTE.y, WENDEL = [0, .179, .2], WB = 1.5, FEIN = { b: .56, h: .42, px: 1120, py: 840 };   // Abstand Ball–Wand, Platte des Rolltischs, Glühwendel, Lichtkreis, feines Bild in der Mitte
const vorDemSchatten = () => ({ mitte: V(MITTE.x, MITTE.y - .01, MITTE.z), w: 0, a: 0, b: 0, breite: .56, hoch: .42, von: .4, bis: 1.05 });
const beimBall = () => ({ mitte: V(MITTE.x - .16, MITTE.y - .12, MITTE.z + .9), w: 0, a: .42, b: .06, breite: 1.0, hoch: .85, von: .9, bis: 2.6 });
const ballgitter = {
  strom: true, blicke: ['Aufbau', 'Schatten an der Wand', 'Ball und Gitter'], blick: [.12, .42, 0, 1.05, 1.1, .3, .2], details: [vorDemSchatten, beimBall],
  wissen: 'Der Ball wiegt mit seiner Grafitschicht 2,8 g, ist 4 cm dick und hängt an einem 1,32 m langen isolierenden Faden von der Decke. Beim Aufladen berührst du ihn kurz mit dem Kabel der Hochspannungsquelle. Die Ladung fließt langsam über die Luft und den Faden ab. Die Lampe ist 6,5 m vom Ball entfernt, der Ball nur 1,3 m von der Wand. Darum kommt das Licht fast parallel an: Der Schatten ist scharf, kaum vergrößert und wandert genauso wie der Ball.',
  start: { licht: false, an: false, U: 6, d: 20, pol: 0, UL: 5, q: 0, x: 0, v: 0, voll: 0, stoss: 0 },
  felder: (p, z) => [
    tasten(um(p, 'licht', 'Lampe ein', 'Lampe aus', () => Ton.lampe?.(), true), licht(p)),
    tasten(um(p, 'an', 'Hochspannung ein', 'Hochspannung aus'), knopf('Ball aufladen', () => { z.q = ballladung(z.UL); z.voll = z.UL; Ton.funke?.(0, .12); }), knopf('Ball entladen', () => { z.q = 0; z.voll = 0; })),
    regler(p, 'Spannung an den Gittern', 'U', 0, 25, .5, 'kV', 1), regler(p, 'Abstand der Gitter', 'd', 14, 32, 1, 'cm'), regler(p, 'Spannung beim Aufladen', 'UL', 1, 10, 1, 'kV'), wahl(p, 'Pluspol', 'pol', ['linkes Gitter', 'rechtes Gitter'])
  ],
  takt(z, dt, p) {
    const U = z.an ? z.U * (z.pol ? -1 : 1) : 0; z.q *= exp(-dt / GITTER.voll);
    for (let t = 0; t < dt; t += .002) { const h = min(.002, dt - t); z.v += (-9.81 / GITTER.L * z.x + z.q * U * 1000 / (z.d / 100) / GITTER.m - .9 * z.v) * h; z.x += z.v * h; const g = z.d / 200 - GITTER.R; if (abs(z.x) > g) { const a = Math.sign(z.x); z.x = a * g; if (z.v * a > 0) { if (z.v * a > .04) Ton.tick?.(.5); z.v *= -.55; } z.q = -a * pendelladung(U, z.d / 100); z.stoss = 4; } }
    z.stoss = max(0, z.stoss - dt); if (abs(z.v) > .0005) p.app.unruhe(200);
    p.hinweis = z.stoss ? 'Der Ball hat ein Gitter berührt und dessen Ladung angenommen. Verringere die Spannung und lade ihn neu auf.' : !z.licht ? null : !p.hell ? 'Verdunkle den Raum, damit du den Schatten siehst.' : !p.nah ? 'Wechsle oben zum Schatten an der Wand.' : null;
  },
  zeile: (z, p) => [z.an ? (z.pol ? '−' : '') + n(z.U, 1) : '0', z.d, n(z.x * p.mal * 1000, 0), '…'],
  bau(A, p) {
    vorn(A); const vorne = A.gruppe(() => {}, 0, 0, 0, A.wand), lage0 = () => { const W = A.wandort, t = BALLZ / (WENDEL[2] - W[2]); return [(WENDEL[0] - W[0]) * t, (WENDEL[1] - W[1]) * t]; }, [bx, by] = lage0(), hx = bx - .47, hz = BALLZ + .13;
    // Vorn: Rolltisch mit Hochspannungsquelle, zwei Netzplatten auf hohen Stativen, Ball an der Decke
    A.gruppe(s => baueArt(s, { b: .96, t: .44 }, 'A316', null, 'rolltisch'), bx - .19, -MITTE.y, BALLZ, vorne);
    A.gruppe(s => { hv25(s, hx, 0); s.rohr('schwarz', [[hx + .04, .04, -.245], [hx + .02, .012, -.3], [hx - .06, -.02, -.36], [hx - .1, -.6, -.35], [hx - .16, -.742, -.2], [-.9, -.742, .02], [-1.02, -.742, .3], [-1.05, -.5, .34], [-1.05, -.06, .34]], .0032); }, 0, TISCHY, hz, vorne);
    const mitte = A.gruppe(s => s.zyl('chrom', .016, .006, 0, GITTER.L - .001, 0, { n: 24 }).zyl('chrom', .0022, .02, 0, GITTER.L - .012, 0, { n: 10 }), bx, by, BALLZ, vorne), tief0 = TISCHY - by;
    const G = seiten.map(() => { const g = A.gruppe(s => { netzplatte(s); netzstiel(s, .15, .05); s.zyl('spWeiss', .007, .2, 0, -.29, 0, { n: 18 }); muffe(s, 0, -.385, 0); }, 0, 0, 0, mitte); g.rotation.y = PI / 2; A.gruppe(s => tonnenfuss(s, 0, 0, -tief0 - .39), 0, tief0, 0, g); return g; }), kugel = A.gruppe(s => ball(s, 0, 0, 0), 0, 0, 0, mitte), faden = A.draht('#e9e4d2', .0006, mitte);
    const schnur = farbe => { let netz = null, alt = ''; return (...q) => { const k = q.flat().map(v => v.toFixed(3)).join(); if (k === alt) return; alt = k; if (netz) A.W.entferne(netz); netz = A.gruppe(s => { s.rohr(farbe, q, .0019); s.zyl(farbe, .0046, .034, q[0][0], q[0][1], q[0][2] - .012, { ...tief, n: 14 }).zyl(farbe, .0042, .024, ...q[q.length - 1], { n: 14 }); }, 0, 0, 0, vorne); }; };
    // Hinten: Experimentierleuchte auf einem Keil, genau zur Bildmitte gerichtet
    A.gruppe(s => s.kasten('pjKeil', .15, .012, .22, 0, .006, WENDEL[2])); const lampe = A.gruppe(s => { MODELLE.lghalogen.baue(s, 0); }, ...WENDEL), W0 = A.wandort, ziel = V(W0[0] - WENDEL[0], W0[1] - WENDEL[1], W0[2] - WENDEL[2]).normalize(); lampe.rotation.set(-Math.asin(ziel.y), atan2(ziel.x, ziel.z), 0, 'YXZ'); for (const m of lampe.children) m.position.y -= .109;
    A.gruppe(s => s.kasten('pjKeil', .13, .046, .19, 0, -.132, 0), 0, 0, 0, lampe); const linse = plus(WENDEL, [ziel.x, ziel.y, ziel.z], .165);
    const lcd = A.screen(hx + HV25.anzeige[0], TISCHY + HV25.anzeige[1], hz + .0035, .046, .018, true, 0, vorne), kabel = [schnur('rot'), schnur('blau')], str = kegel(A, '#fff1cf', .035), glanz = A.punkt(.16, '#ffe9bd', ...linse), kreis = wandbild(A, WB, WB, 600, 600), bild = wandbild(A, FEIN.b, FEIN.h, FEIN.px, FEIN.py); A.leiste([0, .36, .04]);
    const auf = () => { p.z.q = ballladung(p.z.UL); p.z.voll = p.z.UL; Ton.funke?.(0, .12); };
    A.klick([.18, .2, .1], [hx, TISCHY + .11, hz], () => p.z.an ? 'Hochspannung ausschalten' : 'Hochspannung einschalten', () => { p.z.an = !p.z.an; }, null, vorne); A.klick([.07, .07, .07], [0, 0, 0], 'Ball aufladen', auf, null, kugel); A.klick([.14, .2, .26], [0, WENDEL[1] - .03, WENDEL[2]], () => p.z.licht ? 'Lampe ausschalten' : 'Lampe einschalten', () => { p.z.licht = !p.z.licht; Ton.lampe?.(); });
    seiten.forEach((a, i) => A.zieh([.05, .3, .3], [0, 0, 0], 'Abstand der Gitter ändern', { entlang: [1, 0, 0], beginn: () => p.z.d, zieh: (d, v) => { p.z.d = round(klemm(v + a * d * 200, 14, 32)); } }, G[i]));
    let alt = ''; A.zeige = z => {
      const W = A.wandort, mal = p.mal = (WENDEL[2] - W[2]) / (WENDEL[2] - W[2] - BALLZ); G.forEach((g, i) => { g.position.x = seiten[i] * z.d / 200; }); const y = GITTER.L - sqrt(GITTER.L ** 2 - z.x ** 2); kugel.position.set(z.x, y, 0); faden([0, GITTER.L - .02, 0], [z.x, y + .02, 0]);
      lcd(z.an ? n(z.U, 1) : '0,0'); const T = TISCHY, pl = [hx + HV25.plus[0], T + HV25.plus[1], hz + .036], mi = [hx + HV25.minus[0], T + HV25.minus[1], hz + .036], ende = a => [bx + a * z.d / 200, by - .2, BALLZ], zu = (a, q, k) => a < 0 ? [q, [q[0], T + .02 + k * .01, hz + .075], [bx - .3, T + .006, hz - .02 + k * .03], [bx - z.d / 200 - .1, T + .25, BALLZ + .03], ende(a)] : [q, [q[0], T + .016, hz + .08], [bx - .1, T + .006, hz + .04 + k * .02], [bx + z.d / 200 + .06, T + .04, BALLZ + .1], [bx + z.d / 200 + .1, T + .4, BALLZ + .03], ende(a)];
      kabel[0](...zu(z.pol ? 1 : -1, pl, 0)); kabel[1](...zu(z.pol ? -1 : 1, mi, 1));
      glanz.visible = bild.m.visible = kreis.m.visible = z.licht; bild.m.material.opacity = kreis.m.material.opacity = p.hell ? .9 : .35; str(z.licht && !p.nah, linse, WB * .8, WB * .8, 0, 0, .02);
      const k = [n(z.x * 1000, 1), z.d, n(mal, 2)].join(); if (z.licht && k !== alt) { alt = k; lichtkreis(kreis.g, z, mal); schatten(bild.g, z, mal, y); kreis.neu(); bild.neu(); } schimmer(z.licht ? [.72, .62, .46] : null, 1.6);
    };
  }
};
// Heller Kreis an der Wand mit den Schatten von Faden und Stativen. Die Mitte bleibt frei für den Papierbogen
function lichtkreis(g, z, mal) {
  const S = 600, k = S / WB, X = x => S / 2 + x * k, Y = y => S / 2 - y * k; g.fillStyle = '#000'; g.fillRect(0, 0, S, S); const v = g.createRadialGradient(S / 2, S / 2, .36 * k, S / 2, S / 2, S * .495); v.addColorStop(0, '#fff3d8'); v.addColorStop(.9, '#d9c9a4'); v.addColorStop(1, '#000'); g.save(); g.beginPath(); g.arc(S / 2, S / 2, S * .495, 0, 7); g.clip(); g.fillStyle = v; g.fillRect(0, 0, S, S);
  g.strokeStyle = '#1b1812'; g.lineWidth = .0128 * mal * k; for (const a of seiten) { const x = X(a * z.d / 200 * mal); g.beginPath(); g.moveTo(x, Y(-.15)); g.lineTo(x, S); g.stroke(); }
  g.strokeStyle = 'rgba(40,36,28,.75)'; g.lineWidth = 1; g.beginPath(); g.moveTo(X(z.x * mal), Y(0)); g.lineTo(X(z.x * mal * (1 - WB / 2 / (GITTER.L * mal))), 0); g.stroke(); g.restore(); g.fillStyle = '#000'; g.fillRect(X(-FEIN.b / 2), Y(FEIN.h / 2), FEIN.b * k, FEIN.h * k);
}
// Papierbogen in der Mitte des Lichtkreises: Schatten von Gittern, Faden und Ball, Skala in cm
function schatten(g, z, mal, hoch) {
  const { px: B, py: H } = FEIN, k = B / FEIN.b, X = x => B / 2 + x * k, Y = y => H / 2 - y * k; g.fillStyle = '#fffaee'; g.fillRect(0, 0, B, H); g.strokeStyle = '#cfc3a2'; g.lineWidth = 6; g.strokeRect(0, 0, B, H);
  const y0 = Y(-.075); g.fillStyle = '#1d1a14'; g.fillRect(0, y0, B, 1.5); g.textAlign = 'center'; g.font = '600 26px Arial'; for (let m = -270; m <= 270; m += 2) { g.fillRect(X(m / 1000) - .7, y0, 1.4, m % 10 ? 11 : m % 50 ? 21 : 30); if (m % 50 === 0) g.fillText(m ? String(m / 10).replace('-', '−') : '0 cm', X(m / 1000), y0 + 60); }
  const l = BALLZ / (mal - 1); g.strokeStyle = 'rgba(20,18,14,.5)'; for (const a of seiten) for (const i of reihe(15)) { const dz = -.14 + i * .02, m = (BALLZ + l) / (l + dz), x = a * z.d / 200 * m, h = sqrt(max(0, .15 ** 2 - dz * dz)) * m; g.lineWidth = i === 0 || i === 14 ? 5 : 1.6; g.beginPath(); g.moveTo(X(x), Y(h)); g.lineTo(X(x), Y(-h)); g.stroke(); }
  g.strokeStyle = '#1b1812'; g.lineWidth = .0128 * mal * k; for (const a of seiten) { const x = X(a * z.d / 200 * mal); g.beginPath(); g.moveTo(x, Y(-.15 * mal)); g.lineTo(x, H); g.stroke(); }
  const x = z.x * mal, y = hoch * mal, r = GITTER.R * mal; g.strokeStyle = 'rgba(40,36,28,.75)'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(X(x), Y(y + r)); g.lineTo(X(x * (1 - (FEIN.h / 2 - y) / (GITTER.L * mal))), 0); g.stroke();
  const h = g.createRadialGradient(X(x), Y(y), r * k * .975, X(x), Y(y), r * k * 1.025); h.addColorStop(0, 'rgba(12,11,9,1)'); h.addColorStop(1, 'rgba(12,11,9,0)'); g.fillStyle = h; g.beginPath(); g.arc(X(x), Y(y), r * k * 1.03, 0, 7); g.fill();
}

export const PROJEKTIONEN = { lissajous, diaschau, raumbild, ballgitter };
export class Projektionsplatz extends Sammlungsplatz {
  constructor(app) {
    super(app, 'projektionsplatz', 'Projektionen an die Wand', PROJEKTION, [2.86, 22.55], .5, 'A316'); this.ort = { raum: 'A316' }; this.weit = 7.7; this.mal = 17;
    this.t.tischErlaubt = T => T === this.stamm; this.t.kehrseite = (T, g) => cos(g) > .5 ? 0 : 60;   // Rückseite zur Tafel: Man steht hinten und schaut über den Aufbau nach vorn
  }
  get versuche() { return PROJEKTIONEN; }
  macheTischFrei(suche) { raeumeTisch(this.app, this.stamm, this.t); return suche(); }
  blick(d) { const B = this.V, b = this.nah ? B.details[this.nah - 1] : B.blick; return typeof b === 'function' ? b === vorDemBild ? b(this)(d) : b(this) : super.blick(); }
  verdunkle() { if (this.hell) return; this.hell = verdunkle('A316', 0); Ton.lampe(); Ton.rollo(2); this.app.unruhe(3000); }
  erhelle() { if (!this.hell) return; this.hell(0); this.hell = null; Ton.lampe(); Ton.rollo(2); this.app.unruhe(3000); }
  abbauen() { schimmer(null); super.abbauen(); }
  tonAus() { super.tonAus(); dauerton(0, 0, 'pjlinks'); dauerton(0, 0, 'pjrechts'); }
  geoeffnet() { super.geoeffnet(); this.macheWandFrei(); }
  // Die Bilder brauchen die weiße Wand über der Tafel
  macheWandFrei() { for (const B of tafeln.find(T => T.raum === 'A316')?.blaetter || []) B.schiebe(-1); if (beamer.A316?.an) beamer.A316.schalte(false); }
  zeigen(T, dt) { this.richteAus(T); super.zeigen(T, dt); }
  // Gruppe, deren Nullpunkt in der Bildmitte an der Wand liegt, unabhängig davon, wo der Tisch genau steht
  richteAus(T) { const S = T?.szenen; if (!S) return; for (const A of S) if (A?.wand) { A.g.updateWorldMatrix(true, false); const q = A.g.worldToLocal(MITTE.clone()); A.wandort[0] = q.x; A.wandort[1] = q.y; A.wandort[2] = q.z; A.wand.position.copy(q); } }
}
