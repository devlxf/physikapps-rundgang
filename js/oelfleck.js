// Ölfleckversuch (Kiste in Schrank A314-7): stark verdünnte Ölsäure tropft aus der Bürette auf Wasser mit Bärlappsporen.
// Das Leichtbenzin verdunstet, die Ölsäure bleibt als Schicht zurück, die nur ein Molekül dick ist. Daneben der
// Modellversuch: Erbsen, Nudeln oder Gummibärchen aus dem Messbecher in einer Lage ausbreiten, Dicke = Volumen durch Fläche.
import * as THREE from 'three';
import { neueMaterialien, leinwand, mat, texturMat } from './material.js';
import { MODELLE } from './modelle.js';
import { quer, tief, schrift, strich, seiten, reihe } from './nachbau.js';
import { Messplatz, knopf, tasten } from './messgeraete.js';
import { tabelle } from './bodenplatz.js';
import { doppelmuffe } from './mechanikteile.js';
import { stelle } from './laborgeraete.js';
import { rundkasten } from './moebel.js';
import { werkbank, zahl, klemm, front } from './versuchsaufbau.js';
import { GERAEUSCH as Ton } from './ton.js';
import { folge } from './schrankdrei.js';
import { STOFF, SCHALE, wasserschale, becher, saugbuerette } from './schranksieben.js';

const { PI, sin, cos, abs, max, min, sqrt, floor, round, hypot, atan2 } = Math;
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_oelfleck.mjs benutzt)
export const OEL = { tropfen: .0196e-6, dicke: 1.25e-9, breite: .4, tiefe: .3, inhalt: 10 }; // m³ je Tropfen, Dicke der Schicht (angenommen, Literatur 1 bis 2 nm), Wasserfläche, Bürette in ml
export const MISCH = [500, 1000, 2000, 5000, Infinity], MISCHUNG = ['1 : 500', '1 : 1000', '1 : 2000', '1 : 5000', 'nur Leichtbenzin'];
export const fleck = v => sqrt(v / (PI * OEL.dicke));              // Radius zu einem Ölvolumen
export const schicht = (mischung, tropfenJeMl, n, d) => { const v = n * 1e-6 / tropfenJeMl / mischung, a = PI * d * d / 4; return { v, a, dicke: a > 0 ? v / a : 0 }; }; // so rechnen die Lernenden: d in m
export const stueck = (stoff, ml, S) => round(ml * S[stoff].jeMl), lage = (stoff, ml, S) => sqrt(stueck(stoff, ml, S) * S[stoff].platz / PI); // Anzahl, Radius der einlagigen Schicht

// ---------------------------------------------------------------- Teile
const SX = -.25, SZ = .07, DX = -.01, DZ = -.2, ARM = hypot(SX - DX, SZ - DZ), W1 = atan2(SX - DX, SZ - DZ), W0 = .17, YS = .038, YB = .13, PX = .29, PZ = .06, MX = .38, MZ = -.165, MR = .036; // Schale, Stativstange, Drehwinkel über der Schale und über dem Becherglas, Wasserstand, Auslauf, Papier, Messbecher
let tafel; neueMaterialien({
  buerettefuss: { color: '#6d7378', roughness: .5 }, oelwasser: { map: () => tafel ||= leinwand(1000, 750, () => {}), roughness: .12 }, koerner: { color: '#ffffff', roughness: .42 }, benzin: { color: '#dfe7d8', roughness: .05, transparent: true, opacity: .55, depthWrite: false },
  oellineal: { map: () => leinwand(1500, 140, (g, b, h) => { g.fillStyle = '#f3e7a8'; g.fillRect(0, 0, b, h); g.fillStyle = '#1b1d20'; for (let i = 0; i <= 300; i++) g.fillRect(i * 5 - .7, 0, 1.6, i % 10 ? i % 5 ? 26 : 38 : 54); for (let i = 1; i < 30; i++) schrift(g, String(i), i * 50, 80, 30, '#1b1d20', 700); }), roughness: .4 },
});
const flaechen = { dose: [.13, -.2, 'oelsaeure'], benzin: [.195, -.21, 'leichtbenzin'], sporen: [.27, -.2, 'sporendose'] };
MODELLE.oelplatz = { baue: s => {
  stelle(s, SX, SZ, 0, wasserschale); stelle(s, DX, DZ, 0, s => { s.dazu('buerettefuss', rundkasten(.13, .014, .1, .004), 0, .007, -.02).zyl('chrom', .006, .6, 0, .31, 0, { n: 26 }); }); const [x, z] = [DX + ARM * sin(W0), DZ + ARM * cos(W0)]; stelle(s, x, z, 0, s => becher(s, .03, .075));
  s.kasten('papier', .36, .0008, .3, PX, .0004, PZ); for (const [x, z, m] of Object.values(flaechen)) stelle(s, x, z, .3, s => MODELLE[m].baue(s, 0, {})); stelle(s, MX, MZ, .3, s => becher(s, MR, .08)); }, schatten: [.45, .45] };

export class Oelfleck extends Messplatz {
  titel = 'Ölfleckversuch';
  wissen = '<li><b>Verdünnen</b> · Ein Tropfen reine Ölsäure würde ein ganzes Klassenzimmer bedecken. Deshalb mischt man 1 Teil Öl mit sehr viel Leichtbenzin.</li><li><b>Tropfen zählen</b> · Lass die Mischung zuerst ins Becherglas tropfen. Wie viele Tropfen ergeben 1 ml an der Bürette?</li><li><b>Fleck messen</b> · Streue wenig Bärlappsporen auf das Wasser und gib einen Tropfen dazu. Das Benzin verdunstet, das Öl schiebt die Sporen zur Seite. Miss den Durchmesser quer und längs.</li><li><b>Auswerten</b> · Der Fleck ist ein sehr flacher Zylinder. Seine Höhe ist Volumen durch Fläche und ungefähr so groß wie ein Molekül.</li><li><b>Modell</b> · Mit Erbsen, Nudeln oder Gummibärchen funktioniert dieselbe Rechnung. Hier kannst du die Größe eines Stücks nachmessen und vergleichen.</li><li><b>Sicherheit</b> · Leichtbenzin ist leicht entzündlich. Keine Flamme in der Nähe, gut lüften.</li>';
  constructor(app) {
    super(); this.richteEin(app, { name: 'Ölfleckversuch mit Wasserschale und Bürette', kurz: 'Ölfleckversuch', modell: 'oelplatz', mass: [.98, .62, .54], stamm: ['A314', 6.56, 3.15], teile: t => ['oelkiste', 'wasserschale'].includes(t.modell) || t.u?.includes('oelfleck'), einzeln: t => t.modell === 'wasserschale' || t.kiste?.modell === 'oelkiste', leiste: [0, 0, 0] }); this.t.u = ['oelfleck']; this.beginne();
    const oel = () => !this.teil, modell = () => !!this.teil;
    this.felder = [
      this.wahl('Versuch', 'teil', ['Ölfleck auf Wasser', 'Modell mit Erbsen & Co.'], i => { this.teil = i; this.app.geraeteplatz.passe(true); }),
      { ...this.wahl('Ölsäure zu Leichtbenzin', 'mix', MISCHUNG, i => { this.mix = i; this.aus = null; this.hahn = false; }), wenn: oel }, { ...tasten(knopf('Bürette mit dem Saugball füllen', () => { this.aus = 0; this.fuell = 0; Ton.zischt(.4, .12); }, true, () => this.aus === 0)), wenn: oel },
      { ...this.wahl('Bürette steht über', 'ueber', ['dem Becherglas', 'der Wasserschale'], i => { this.ueber = i; this.hahn = false; Ton.riegel(); }), wenn: oel }, { ...tasten(knopf('Ein Tropfen', () => this.tropfe(), false, () => !this.bereit), knopf(() => this.hahn ? 'Hahn schließen' : 'Langsam tropfen lassen', () => { this.hahn = !this.hahn; this.takt = 0; Ton.riegel(); }, false, () => !this.bereit && !this.hahn)), wenn: oel },
      { art: 'bild', name: 'Bürette, vergrößert', b: 340, h: 150, zeichne: (g, b, h) => this.maleBuerette(g, b, h), wenn: oel }, { art: 'werte', liste: [['Tropfen gezählt', () => zahl(this.zaehler)]], wenn: oel }, { ...tasten(knopf('Zähler auf null', () => { this.zaehler = 0; }, false, () => !this.zaehler)), wenn: oel },
      { ...this.wahl('Bärlappsporen', 'sporen', ['keine', 'wenig', 'viel'], i => { this.frisch(); this.sporen = i; this.neu = true; if (i) Ton.zischt(.3, .08); }), wenn: oel }, { ...tasten(knopf('Wasser wechseln', () => { this.frisch(); this.neu = true; Ton.plopp(.3); })), wenn: oel },
      { ...this.wahl('Lineal über dem Fleck', 'lineal', ['weglegen', 'quer', 'längs']), wenn: oel }, { art: 'bild', name: 'Wasserschale von oben, Lineal in cm', b: 340, h: 255, zeichne: (g, b, h) => this.maleOben(g, b, h), wenn: oel },
      { ...this.regler('Gemessener Durchmesser', 'dm', 0, 30, .1, 'cm', 1), wenn: oel }, { ...this.regler('Tropfen je Milliliter', 'jeMl', 20, 80, 1, ''), wenn: oel }, { ...this.regler('Tropfen auf dem Wasser', 'anz', 1, 5, 1, ''), wenn: oel },
      { art: 'werte', liste: [['Ölvolumen', () => this.mix > 3 ? '0' : zahl(this.rechne().v * 1e12, 2) + ' · 10⁻⁶ cm³'], ['Fläche des Flecks', () => zahl(this.rechne().a * 1e4, 1) + ' cm²'], ['Dicke der Schicht', () => this.dm && this.mix < 4 ? zahl(this.rechne().dicke * 1e9, 2) + ' nm' : '–']], wenn: () => oel() && this.dm > 0 },
      { ...tasten(knopf('Messung eintragen', () => { this.liste.push([MISCHUNG[this.mix], zahl(this.anz), zahl(this.jeMl), zahl(this.dm, 1), zahl(this.rechne().dicke * 1e9, 2)]); if (this.liste.length > 8) this.liste.shift(); Ton.riegel(); }, false, () => !this.dm || this.mix > 3), knopf('Tabelle leeren', () => { this.liste = []; }, false, () => !this.liste.length)), wenn: oel },
      { art: 'bild', name: 'Messwerttabelle Ölfleck', b: 340, h: 196, zeichne: (g, b, h) => tabelle(g, b, h, [['Mischung', 46], ['Tropfen', 114], ['je ml', 170], ['Ø / cm', 226], ['Dicke / nm', 294]], this.liste), wenn: () => oel() && this.liste.length > 0 },
      { ...this.wahl('Im Messbecher', 'stoff', STOFF.map(q => q.n), i => { this.stoff = i; this.raus = 0; this.lauf = 0; this.dk = 0; Ton.rutscht(); }), wenn: modell }, { ...this.regler('Abgemessenes Volumen', 'ml', 50, 150, 10, 'ml', 0, v => { this.ml = v; this.raus = 0; this.lauf = 0; }), wenn: modell }, { ...tasten(knopf(() => this.raus ? 'Zurück in den Messbecher' : 'Ausschütten und glatt streichen', () => { this.raus = +!this.raus; Ton.rutscht(); }, true)), wenn: modell },
      { art: 'bild', name: 'Schicht von oben, Lineal in cm', b: 340, h: 255, zeichne: (g, b, h) => this.maleSchicht(g, b, h), wenn: modell }, { art: 'bild', name: 'Ein Stück am Lineal, vergrößert', b: 340, h: 120, zeichne: (g, b, h) => this.maleStueck(g, b, h), wenn: modell },
      { ...this.regler('Durchmesser der Schicht', 'dk', 0, 30, .1, 'cm', 1), wenn: modell }, { ...this.regler('Höhe eines Stücks am Lineal', 'hoehe', 0, 20, .5, 'mm', 1), wenn: modell }, { art: 'werte', liste: [['Volumen durch Fläche', () => zahl(this.ml * 1e-6 / (PI * (this.dk / 200) ** 2) * 1000, 1) + ' mm']], wenn: () => modell() && this.dk > 0 },
      { ...tasten(knopf('Ergebnis eintragen', () => { this.liste2.push([STOFF[this.stoff].n, zahl(this.ml), zahl(this.dk, 1), zahl(this.ml * 1e-6 / (PI * (this.dk / 200) ** 2) * 1000, 1), zahl(this.hoehe, 1)]); if (this.liste2.length > 8) this.liste2.shift(); Ton.riegel(); }, false, () => !this.dk), knopf('Tabelle leeren', () => { this.liste2 = []; }, false, () => !this.liste2.length)), wenn: modell },
      { art: 'bild', name: 'Messwerttabelle Modell', b: 340, h: 196, zeichne: (g, b, h) => tabelle(g, b, h, [['Stoff', 52], ['V / ml', 126], ['Ø / cm', 180], ['V/A / mm', 238], ['Stück / mm', 302]], this.liste2), wenn: () => modell() && this.liste2.length > 0 },
    ];
  }
  verbinde() {} zieheKabel() { return false; }
  beginne() { Object.assign(this, { teil: 0, mix: 2, aus: null, fuell: 1, ueber: 0, arm: 0, hahn: false, takt: 0, tropfen: null, zaehler: 0, sporen: 0, lineal: 0, dm: 0, jeMl: 40, anz: 1, liste: [], stoff: 0, ml: 100, raus: 0, lauf: 0, dk: 0, hoehe: 0, liste2: [], neu: true, saat: 1 }); this.frisch(); }
  frisch() { this.oel = 0; this.R = 0; this.v = 0; this.benzin = 0; this.nTropf = 0; this.phase = Math.random() * 6; this.fertig = true; }
  get bereit() { return this.aus !== null && this.fuell >= 1 && this.aus < OEL.inhalt && !this.tropfen && abs(this.arm - this.ueber) < .02; }
  leer(an) { if (!an) return; if (this.teil) this.raus = +!this.raus; else if (this.aus === null) { this.aus = 0; this.fuell = 0; } else if (this.bereit) this.tropfe(); }
  rechne() { return schicht(MISCH[this.mix], this.jeMl, this.anz, this.dm / 100); }
  tropfe() { const v = OEL.tropfen * (1 + (Math.random() - .5) * .05); this.aus = min(OEL.inhalt, this.aus + v * 1e6); this.tropfen = { y: YB, v: 0, vol: v, wo: this.ueber }; this.zaehler++; }
  lande(t) { Ton.plopp(.12); if (!t.wo) return; this.nTropf++; this.oel += this.mix > 3 ? 0 : t.vol / MISCH[this.mix]; this.benzin = 1; this.fertig = false; }
  get ziel() { return fleck(this.oel) * (this.sporen === 2 ? .84 : 1); } // zu viele Sporen lassen sich nicht ganz zur Seite schieben
  tipp() {
    if (this.teil) return !this.raus ? 'Lies das Volumen am Messbecher ab und schütte ihn auf dem Papier aus.' : this.lauf < 1 ? 'Alles soll in einer einzigen Lage liegen.' : !this.dk ? 'Lies am Lineal ab, wie breit die Schicht ist.' : 'Vergleiche Volumen durch Fläche mit der Höhe eines Stücks. Warum passt es nicht genau?';
    if (this.aus === null) return 'Wähle die Mischung und fülle die Bürette.'; if (this.aus >= OEL.inhalt) return 'Die Bürette ist leer. Fülle sie nach.'; if (!this.ueber) return this.zaehler < 10 ? 'Zähle, wie viele Tropfen zusammen 1 ml ergeben. Lies dazu die Bürette ab.' : 'Wie weit ist der Flüssigkeitsstand gesunken? Teile die Tropfenzahl durch die Milliliter.';
    if (!this.sporen) return this.nTropf ? 'Da ist ein Ölfleck, aber man sieht ihn nicht. Wechsle das Wasser und streue Bärlappsporen auf.' : 'Streue Bärlappsporen auf das Wasser, sonst siehst du den Fleck nicht.'; if (!this.nTropf) return 'Gib einen Tropfen auf das Wasser.'; if (!this.fertig) return 'Das Leichtbenzin verdunstet gerade.';
    if (this.mix > 3) return 'Ohne Ölsäure schließt sich der Fleck wieder. Das Leichtbenzin bleibt also nicht zurück.'; if (this.R > .138) return 'Der Fleck stößt an den Rand der Schale. Verdünne stärker oder nimm weniger Tropfen.'; return !this.lineal ? 'Lege das Lineal über den Fleck.' : 'Miss den Durchmesser quer und längs und nimm den Mittelwert.';
  }
  blick() { return this.teil ? { mitte: this.welt(PX, .03, PZ - .04), w: this.t.ort.g, a: -.05, b: .75, breite: .46, hoch: .42, von: .3, bis: 1.6 } : { mitte: this.welt(SX + .09, .2, SZ - .08), w: this.t.ort.g, a: .1, b: .42, breite: .66, hoch: .56, von: .3, bis: 1.8 }; }

  // ------------------------------------------------------------ Bilder
  form(w) { return 1 + .03 * sin(3 * w + this.phase) + .018 * sin(5 * w + 2 * this.phase) + .035 * cos(2 * w + this.phase * .7); }
  // Aufsicht der Wasserfläche: 1000 Bildpunkte sind 40 cm. Der Fleck schiebt die Sporen nach außen, dicht am Rand liegen mehr
  maleWasser(g, B, H) {
    const f = B / OEL.breite, R = this.R, X = B / 2, Y = H / 2; g.fillStyle = '#7f8d86'; g.fillRect(0, 0, B, H); if (R > .002) { g.fillStyle = 'rgba(226,236,238,.1)'; g.beginPath(); for (let i = 0; i <= 90; i++) { const w = i * PI / 45, r = R * this.form(w) * f; g.lineTo(X + r * cos(w), Y + r * sin(w)); } g.fill(); } if (!this.sporen) return;
    const z = folge(40 + this.saat), n = this.sporen === 2 ? 9500 : 6200, a = R * 1.45, s = B / 1000 * (this.sporen === 2 ? 3.6 : 3); g.fillStyle = '#efe3a0'; for (let i = 0; i < n; i++) { let x = (z() - .5) * OEL.breite, y = (z() - .5) * OEL.tiefe; const gr = .6 + z() * .8, r = hypot(x, y), w = atan2(y, x); if (r < a && R > .001) { const q = sqrt(R * R + r * r * (1 - R * R / (a * a))) * this.form(w), k = q / max(r, 1e-6); x *= k; y *= k; } if (abs(x) < OEL.breite / 2 && abs(y) < OEL.tiefe / 2) g.fillRect(X + x * f - s * gr / 2, Y + y * f - s * gr / 2, s * gr, s * gr); }
  }
  lineal_(g, B, H, laengs, breite) { // Lineal durch die Mitte, 30 cm lang
    const f = B / breite, L = .3 * f, t = .024 * f; g.save(); g.translate(B / 2, H / 2); if (laengs) g.rotate(PI / 2); g.fillStyle = 'rgba(243,231,168,.92)'; g.fillRect(-L / 2, 0, L, t); g.fillStyle = '#1b1d20'; for (let i = 0; i <= 300; i++) { const l = i % 10 ? i % 5 ? .22 : .32 : .44; g.fillRect(-L / 2 + i * f / 1000 - .35 * B / 680, 0, .7 * B / 680, t * l); } for (let i = 5; i < 30; i += 5) schrift(g, String(i), -L / 2 + i * f / 100, t * .72, t * .52, '#1b1d20', 700); g.restore();
  }
  maleOben(g, b, h) { this.maleWasser(g, b, h); if (this.lineal) this.lineal_(g, b, h, this.lineal === 2, OEL.breite); }
  maleBuerette(g, b, h) {
    const f = b / 340; g.fillStyle = '#10212b'; g.fillRect(0, 0, b, h); if (this.aus === null) { schrift(g, 'leer', b / 2, h / 2, 14 * f, '#8fb1bf', 600); return; } const s = this.aus * this.fuell, je = 150 * f, y0 = h * .5, X = b * .5, w = 34 * f, Y = v => y0 + (v - s) * je; g.fillStyle = 'rgba(215,226,196,.55)'; g.beginPath(); g.moveTo(X - w, y0 - 5 * f); g.quadraticCurveTo(X, y0 + 5 * f, X + w, y0 - 5 * f); g.lineTo(X + w, h); g.lineTo(X - w, h); g.fill(); g.strokeStyle = '#cfe0e8'; g.lineWidth = 1.5 * f; g.beginPath(); g.moveTo(X - w, y0 - 5 * f); g.quadraticCurveTo(X, y0 + 5 * f, X + w, y0 - 5 * f); g.stroke(); strich(g, X - w, 0, X - w, h); strich(g, X + w, 0, X + w, h);
    g.lineWidth = f; g.strokeStyle = '#e9f3f7'; for (let i = max(0, floor((s - .6) * 20)); i <= min(200, (s + .6) * 20); i++) { const y = Y(i / 20), l = i % 10 ? i % 2 ? 9 : 15 : 26; strich(g, X - w, y, X - w + l * f, y); if (i % 10 === 0) schrift(g, zahl(i / 20, 1), X - w - 18 * f, y, 13 * f, '#e9f3f7', 700); else if (i % 2 === 0) schrift(g, zahl(i / 20, 1), X - w - 14 * f, y, 9 * f, '#8fb1bf', 500); } schrift(g, 'ml', X + w + 18 * f, 14 * f, 12 * f, '#8fb1bf', 600);
  }
  orte(stoff, n, R) { return reihe(n).map(i => { const r = R * sqrt((i + .5) / n), w = i * 2.39996; return [r * cos(w), r * sin(w), i * 1.7]; }); }
  maleSchicht(g, b, h) {
    const f = b / .36; g.fillStyle = '#eef0ec'; g.fillRect(0, 0, b, h); if (this.raus && this.lauf >= 1) { const q = STOFF[this.stoff], n = stueck(this.stoff, this.ml, STOFF), R = lage(this.stoff, this.ml, STOFF) - q.d / 2; this.orte(this.stoff, n, R).forEach(([x, y, w], i) => { g.save(); g.translate(b / 2 + x * f, h / 2 + y * f); g.rotate(w); g.fillStyle = q.farben[i % q.farben.length]; if (!this.stoff) { g.beginPath(); g.arc(0, 0, .0034 * f, 0, 7); g.fill(); } else if (this.stoff === 1) g.fillRect(-.0025 * f, -.0021 * f, .005 * f, .0042 * f); else { g.beginPath(); g.ellipse(0, 0, .0095 * f, .0058 * f, 0, 0, 7); g.fill(); } g.restore(); }); this.lineal_(g, b, h, false, .36); } else schrift(g, 'noch im Messbecher', b / 2, h / 2, 14 * b / 340, '#5b6a70', 600);
  }
  maleStueck(g, b, h) { // Seitenansicht, 1 mm sind 11 Bildpunkte
    const f = b / 340, m = 5 * f, q = STOFF[this.stoff], y = h - 16 * f, x = b * .56, H = q.d * 1000 * m; g.fillStyle = '#eef0ec'; g.fillRect(0, 0, b, h); g.fillStyle = '#c9c2b4'; g.fillRect(0, y, b, 16 * f); g.fillStyle = '#f3e7a8'; g.fillRect(b * .3, y - 20 * m, 30 * f, 20 * m); g.fillStyle = '#1b1d20'; for (let i = 0; i <= 20; i++) { g.fillRect(b * .3 + 30 * f - (i % 5 ? 9 : 16) * f, y - i * m - .5 * f, (i % 5 ? 9 : 16) * f, f); if (i % 5 === 0) schrift(g, String(i), b * .3 + 8 * f, y - i * m + (i ? 0 : -4 * f), 9 * f, '#1b1d20', 700); } schrift(g, 'mm', b * .3 - 14 * f, y - 19 * m, 11 * f, '#5b6a70', 600);
    g.fillStyle = q.farben[0]; const oval = (u, v, r, s) => { g.beginPath(); g.ellipse(x + u * m, y - H * v, r * m, H * s, 0, 0, 7); g.fill(); }, rund = q.d * 500; if (this.stoff < 2) oval(0, .5, rund, .5); else for (const e of [[-1, .47, 6.8, .47], [7.5, .5, 4.2, .42], [-5, .72, 3, .27], [2, .78, 2.6, .22], [9, .84, 1.4, .13]]) oval(...e); if (this.stoff === 1) { g.fillStyle = '#eef0ec'; oval(0, .5, rund * .55, .275); }
    g.strokeStyle = 'rgba(40,40,40,.5)'; g.lineWidth = f * .8; g.setLineDash([3 * f, 3 * f]); strich(g, b * .3 + 30 * f, y - H, x + H, y - H); g.setLineDash([]);
  }

  // ------------------------------------------------------------ Aufbau
  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), T = this.T = {}; this.netz = texturMat(tafel ||= leinwand(1000, 750, () => {}), raum, { roughness: .16 }); T.wasser = W.eben(new THREE.PlaneGeometry(SCHALE.b - .008, SCHALE.t - .008), this.netz, SX, YS, SZ); T.wasser.rotation.x = -PI / 2; T.wasser.renderOrder = 0;
    T.arm = W.gruppe(s => { doppelmuffe(s, 0, .4, 0); s.zyl('chrom', .005, ARM + .03, 0, .4, ARM / 2 - .005, { ...tief, n: 20 }).kasten('muffengrau', .03, .02, .02, 0, .4, ARM - .02).kasten('muffengrau', .02, .024, .03, 0, .4, ARM); }, DX, 0, DZ); T.rohr = W.gruppe(s => { const A = s.basis; s.basis = new THREE.Matrix4().makeRotationX(PI / 2).premultiply(new THREE.Matrix4().makeTranslation(0, YB + .225, ARM)); saugbuerette(s); s.basis = A; }, 0, 0, 0, T.arm);
    T.fluss = W.gruppe(s => s.zyl('benzin', .0046, 1, 0, .5, 0, { n: 20 }), 0, YB + .06, ARM, T.arm); T.tropfen = W.gruppe(s => s.dazu('benzin', new THREE.SphereGeometry(.0019, 14, 10)), 0, 0, 0); T.becher = W.gruppe(s => s.zyl('benzin', .0275, 1, 0, .5, 0, { n: 30 }), DX + ARM * sin(W0), .003, DZ + ARM * cos(W0));
    T.lineal = W.gruppe(s => s.dazu('oellineal', new THREE.PlaneGeometry(.3, .028).rotateX(-PI / 2), 0, .0012, .014).kasten('hellgrau', .3, .001, .028, 0, .0005, .014), SX, SCHALE.h + .0035, SZ); T.lineal2 = W.gruppe(s => s.dazu('oellineal', new THREE.PlaneGeometry(.3, .028).rotateX(-PI / 2), 0, .0012, 0).kasten('hellgrau', .3, .001, .028, 0, .0005, 0), PX, .001, PZ + .132);
    T.netze = STOFF.map((q, j) => { const n = stueck(j, 150, STOFF), m = new THREE.InstancedMesh(q.geo(), mat('koerner', raum), n), c = new THREE.Color(); for (let i = 0; i < n; i++) m.setColorAt(i, c.set(q.farben[(i * 7 + (i >> 2)) % q.farben.length])); m.frustumCulled = false; m.raycast = () => {}; m.castShadow = false; g.add(m); return m; }); this.gelegt = ''; this.neu = true;
    this.griff(T.arm, [.06, .1, .06], [0, YB + .06, ARM], () => this.aus === null ? 'Bürette füllen' : 'Einen Tropfen abgeben', () => this.leer(true)); this.griff(g, [.09, .09, .09], [MX, .045, MZ], () => this.raus ? 'Zurück in den Messbecher' : 'Ausschütten und glatt streichen', () => { if (!this.teil) { this.teil = 1; this.app.geraeteplatz.passe(true); } this.raus = +!this.raus; }); this.zeige();
  }
  legeKoerner() { // vom Messbecher (lauf 0) auf das Papier (lauf 1)
    const T = this.T, q = STOFF[this.stoff], n = stueck(this.stoff, this.ml, STOFF), key = [this.stoff, this.ml, this.lauf.toFixed(3)].join(); if (key === this.gelegt) return; this.gelegt = key; T.netze.forEach((m, i) => { m.visible = i === this.stoff; }); const N = T.netze[this.stoff], R = lage(this.stoff, this.ml, STOFF) - q.d / 2, ri = MR - .003 - q.d / 2, je = max(4, round(n * q.d * .8 / (this.ml * 1e-6 / (PI * MR * MR)))), hoch = this.ml * 1e-6 / (PI * MR * MR) - q.d, M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), p = new THREE.Vector3(), eins = new THREE.Vector3(1, 1, 1); N.count = n;
    for (let i = 0; i < n; i++) { const r = R * sqrt((i + .5) / n), w = i * 2.39996, e = i % je, r0 = ri * sqrt((e + .5) / je), w0 = i * 2.39996 + floor(i / je), y0 = .003 + i / n * hoch, a = klemm(this.lauf * 1.6 - (1 - i / n) * .6, 0, 1), s = a * a * (3 - 2 * a); p.set(MX + r0 * cos(w0), y0, MZ + r0 * sin(w0)).lerp(new THREE.Vector3(PX + r * cos(w), .0009, PZ + r * sin(w)), s); p.y += .1 * sin(PI * s); Q.setFromEuler(E.set((1 - s) * (i % 5 - 2) * .5, i * 1.7, (1 - s) * (i % 3 - 1) * .6)); N.setMatrixAt(i, M.compose(p, Q, eins)); } N.instanceMatrix.needsUpdate = true;
  }
  zeige() {
    const T = this.T; if (!T) return; T.arm.rotation.y = W0 + (W1 - W0) * this.arm; const voll = this.aus === null ? 0 : (1 - this.aus / OEL.inhalt) * .28 * this.fuell; T.fluss.scale.y = max(.0005, voll + .025); T.fluss.visible = this.aus !== null; T.tropfen.visible = !!this.tropfen; if (this.tropfen) { const w = T.arm.rotation.y; T.tropfen.position.set(DX + ARM * sin(w), this.tropfen.y, DZ + ARM * cos(w)); }
    T.becher.scale.y = .0004 + klemm(this.imBecher || 0, 0, 40) * 1e-6 / (PI * .0275 ** 2); T.lineal.visible = this.lineal > 0; T.lineal.rotation.y = this.lineal === 2 ? -PI / 2 : 0; T.lineal2.visible = this.raus > 0; this.legeKoerner(); if (this.neu) { this.neu = false; this.maleWasser(tafel.image.getContext('2d'), 1000, 750); tafel.needsUpdate = true; }
  }
  aktualisiere(dt) {
    let lebt = false; const zu = (k, soll, v) => { const d = klemm(soll - this[k], -v * dt, v * dt); if (d) { this[k] += d; lebt = true; } }; zu('arm', this.ueber, 1.6); zu('lauf', this.raus, .7); if (this.aus !== null) zu('fuell', 1, .8);
    if (this.tropfen) { const t = this.tropfen; t.v += 9.81 * dt; t.y -= t.v * dt; lebt = true; if (t.y < (t.wo ? YS : .01)) { this.tropfen = null; if (!t.wo) this.imBecher = (this.imBecher || 0) + t.vol * 1e6; this.lande(t); } } if (this.hahn) { lebt = true; this.takt += dt; if (this.aus >= OEL.inhalt) this.hahn = false; else if (this.takt > .34 && this.bereit) { this.takt = 0; this.tropfe(); } }
    if (!this.fertig) { lebt = true; this.benzin = max(0, this.benzin - dt / 2.6); const soll = this.ziel + (this.benzin > .02 ? .03 * this.benzin ** 1.5 : 0); this.R += (soll - this.R) * min(1, dt * (this.benzin > .75 ? 9 : 5)); if (!this.benzin && abs(soll - this.R) < 1e-4) { this.R = soll; this.fertig = true; } this.neu = true; }
    this.zeige(); return lebt;
  }
}
