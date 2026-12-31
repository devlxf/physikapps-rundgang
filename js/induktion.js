// Induktion durch Magnetfeldänderung mit CASSY in A314 (Fotos „Aufbaufotos 2“, Tafelbild und CASSY-Lab-Datei aus dem
// Unterricht): Das Power-CASSY schickt einen veränderlichen Strom durch die lange Feldspule (120 Windungen, 40 cm).
// Darin liegt eine von drei Induktionsspulen; ihre winzige Spannung misst das Sensor-CASSY mit der µV-Box.
// Das Programm läuft auf dem Rechner am Pult, sein Bild steht auf dem Monitor und über den Beamer an der Wand.
// Wer es lieber direkt am Aufbau hat, stellt den Laptop dazu. Strom kommt über die Leiste unter dem Rolltisch vom Lehrerterminal.
import * as THREE from 'three';
import { leinwand, neueMaterialien } from './material.js';
import { MODELLE } from './modelle.js';
import { baueArt } from './moebel.js';
import { schrift, strich, quer, ring, reihe, seiten, flaeche } from './nachbau.js';
import { knopf, tasten } from './messgeraete.js';
import { Bodenplatz } from './bodenplatz.js';
import { werkbank, zahl, klemm, leiste } from './versuchsaufbau.js';
import { stelle, rundeck, buchseOben, laptop, laptopSchirm } from './laborgeraete.js';
import { beamer } from './beamer.js';
import { schulbild } from './schulbild.js';
import { saele } from './terminals.js';
import { raeume as licht } from './licht.js';
import { tafeln } from './tafel.js';
import { GERAEUSCH as Ton } from './ton.js';

const { PI, sin, cos, abs, max, min, sqrt, random, hypot, floor, log } = Math;
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_induktion.mjs benutzt)
export const MU0 = 4e-7 * PI, FELDSPULE = { n: 120, l: .4, d: .12 };
export const SPULEN = [[100, 25e-4, 0], [200, 25e-4, 0], [300, 25e-4, 0], [300, 15e-4, 1], [300, 10e-4, 2]]; // Windungszahl, Querschnitt in m², Körper: 5 × 5, 3 × 5, 2 × 5 cm
export const FORMEN = ['Sinus', 'Dreieck', 'Rechteck', 'Sägezahn'], INTERVALL = .02, DAUER = 5; // Messintervall 20 ms, 5 s wie in der Datei
export const flussdichte = I => MU0 * FELDSPULE.n / FELDSPULE.l * I * FELDSPULE.l / hypot(FELDSPULE.l, FELDSPULE.d); // auf der Achse, Spule endlich lang
export const welle = (art, p) => { p -= Math.floor(p); return art === 0 ? Math.sin(2 * PI * p) : art === 1 ? (p < .5 ? 4 * p - 1 : 3 - 4 * p) : art === 2 ? (p < .5 ? 1 : -1) : 2 * p - 1; };
// Das CASSY mittelt über das Messintervall: Heraus kommt die Flussänderung je Intervall, auch bei einem Sprung im Strom
export const spannung = (art, f, I0, [n, A], t, dt = INTERVALL) => -n * A * (flussdichte(I0 * welle(art, f * t)) - flussdichte(I0 * welle(art, f * (t - dt)))) / dt;
export const aenderung = (art, f, I0) => art === 1 ? 4 * I0 * f : art === 3 ? 2 * I0 * f : null; // ΔI/Δt in A/s auf dem geraden Stück
export function plateau(R, art) { // mittlerer Betrag auf den geraden Stücken, ohne Ecken und Sprünge
  const w = R.map(p => abs(p[2])).sort((a, b) => a - b), m = w[w.length >> 1], g = R.filter(p => abs(abs(p[2]) - m) < max(.02e-3, .3 * m)); if (g.length < 8) return null; if (art === 3) return abs(g.reduce((a, p) => a + p[2], 0) / g.length); const P = g.filter(p => p[2] > 0), N = g.filter(p => p[2] < 0), q = L => L.reduce((a, p) => a + p[2], 0) / L.length; return P.length && N.length ? (q(P) - q(N)) / 2 : abs(q(g)); // halber Unterschied: So fällt der Nullpunktfehler heraus
}

// ---------------------------------------------------------------- Teile
const ORT = [4.4, 7.55], TISCH = [1.3, .65], TY = .752, SP = [-.24, .24, -.13], SC = [.17, .1], PC = [.29, .1], LE = [.27, .02], ABLAGE = .327, LT = [.41, -.168, -.1], KOERPER = [[.05, .05], [.03, .05], [.02, .05]]; // Mitte der Feldspule, Sensor- und Power-CASSY, Steckdosenleiste auf der unteren Ablage, Laptop, Höhe und Breite der Induktionsspulen
const FARBEN = ['#ffd98a', '#7fd4ff', '#ff9c8f', '#a8e6a1'], TINTE = ['#1f5fbf', '#c0392b', '#2e8b57', '#a0660a'], BLAU = '#8b95a1', BEREICH = [.3, 1, 3, 30];
const cassyblatt = maler => flaeche(860, 2300, '#e2e3e0', (g, b, h) => { const m = 8000, X = x => b / 2 + x * m, Y = z => h / 2 + z * m, W = '#23282e'; maler({ g, feld: (x0, z0, x1, z1) => { g.fillStyle = BLAU; g.beginPath(); g.roundRect(X(x0), Y(z0), (x1 - x0) * m, (z1 - z0) * m, 8); g.fill(); }, t: (s, x, z, px, d = 600, a = 'center') => schrift(g, s, X(x), Y(z), px, W, d, a) }); }, { roughness: .42 });
neueMaterialien({
  drahtrot: { color: '#b5271d', roughness: .32, metalness: .35 }, wickelrot: flaeche(512, 512, '#a81f27', (g, b, h) => { for (let i = 0; i < 128; i++) { g.fillStyle = i % 2 ? 'rgba(255,120,110,.16)' : 'rgba(60,0,4,.18)'; g.fillRect(i * 4, 0, 2, h); } }, { roughness: .28, metalness: .2 }), acrylblock: { color: '#eef5f7', roughness: .06, transparent: true, opacity: .42 }, schaumweiss: { color: '#f1f3f3', roughness: .95 },
  sensorcassy: cassyblatt(({ feld, t }) => { feld(-.047, -.134, .047, -.043); feld(-.047, -.037, .047, .062); feld(-.047, .068, .047, .134); t('INPUT A', -.024, -.123, 46, 700); t('INPUT B', -.024, -.026, 46, 700); for (const [s, z] of [['I', -.09], ['U', -.073], ['⏚', -.056]]) t(s, .013, z, 38); t('3 A', .0, -.0825, 24, 500); t('100 V', .0, -.0655, 24, 500); t('R', -.024, .0745, 40, 700); t('S', .03, .0745, 40, 700); t('12 V', -.036, .106, 24, 500); t('SENSOR-CASSY', .045, .1395, 32, 700, 'right'); t('524 010', -.045, .1395, 26, 500, 'left'); }),
  powercassy: cassyblatt(({ feld, t }) => { feld(-.047, -.134, .047, .076); feld(-.047, .082, .047, .134); t('OUTPUT', -.024, -.121, 46, 700); t('U', -.004, -.052, 42); t('−10 V … 10 V', -.004, -.04, 24, 500); t('I', -.004, -.012, 42); t('−1 A … 1 A', -.004, 0, 24, 500); t('U, I', .004, .046, 40); t('12 V', -.036, .106, 24, 500); t('POWER-CASSY', .045, .1395, 32, 700, 'right'); t('524 011', -.045, .1395, 26, 500, 'left'); }),
  uvbox: flaeche(400, 720, '#e9eae7', (g, b, h) => { schrift(g, 'µV-BOX', b / 2, 60, 44, '#23282e', 700); schrift(g, '524 040', b / 2, h - 40, 34, '#23282e', 500); }),
});
export const kabel = (s, m, P, r = .0021) => s.dazu(m, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map(p => new THREE.Vector3(...p)), false, 'centripetal'), P.length * 10, r, 8)); // glatte Laborleitung durch die Punkte
function modul(s, platte) { // Gehäuse beider CASSY-Module: weißer Rahmen, graublaue Felder
  s.dazu('cassyweiss', new THREE.ExtrudeGeometry(rundeck(.294, .044, .005), { depth: .108, bevelEnabled: true, bevelSize: .0004, bevelThickness: .002, bevelSegments: 2, curveSegments: 8 }).translate(0, 0, -.054), 0, .026, 0, 0, PI / 2).dazu(platte, new THREE.PlaneGeometry(.1075, .2875), 0, .0489, 0, -PI / 2); for (const v of seiten) for (const w of seiten) s.zyl('schwarz', .006, .004, v * .042, .002, w * .125, { n: 14 });
}
const ROT = [.03, .038], BL = [.03, .06]; // Ausgang des Power-CASSY
function geraete(s) {
  stelle(s, SC[0], SC[1], 0, s => { modul(s, 'sensorcassy'); const y = .0488; for (const [m, z] of [['rot', -.09], ['rot', -.073], ['blau', -.056]]) buchseOben(s, m, .031, y, z); s.kasten('metall', .012, .003, .03, .031, y + .0015, -.114).kasten('schwarz', .007, .0034, .024, .031, y + .0016, -.114); for (const x of [-.036, -.024, -.012]) buchseOben(s, 'schwarz', x, y, .088); buchseOben(s, 'rot', .02, y, .088); buchseOben(s, 'blau', .038, y, .088); s.zyl('schwarz', .005, .012, -.036, y + .006, .119, { n: 16 });
    s.kasten('cassyweiss', .05, .021, .09, .024, y + .0105, .011).dazu('uvbox', new THREE.PlaneGeometry(.049, .089), .024, y + .0212, .011, -PI / 2); }, TY);
  stelle(s, PC[0], PC[1], 0, s => { modul(s, 'powercassy'); const y = .0488; buchseOben(s, 'rot', ROT[0], y, ROT[1]); buchseOben(s, 'blau', BL[0], y, BL[1]); s.zyl('schwarz', .005, .012, -.036, y + .006, .119, { n: 16 }); for (const z of [-.026, .013]) s.zyl('ledrotglas', .0022, .0014, -.004, y + .0006, z, { n: 12 }); }, TY);
  // Steckdosenleiste unten auf der Ablage; die beiden Netzteile versorgen die CASSYs über die vordere Tischkante
  const L = ABLAGE; stelle(s, LE[0], LE[1], 0, s => leiste(s, 0, 0, .24), L); for (const [x, X] of [[LE[0] - .067, SC[0]], [LE[0] + .067, PC[0]]]) { s.kasten('schwarz', .042, .05, .034, x, L + .062, LE[1]); kabel(s, 'schwarz', [[x, L + .075, LE[1] + .017], [x, L + .07, LE[1] + .07], [x - .01, L + .09, .27], [x - .02, L + .2, .338], [X - .03, TY - .08, .336], [X - .036, TY - .02, .333], [X - .036, TY + .007, .32], [X - .036, TY + .03, .283], [X - .036, TY + .078, SC[1] + .135], [X - .036, TY + .066, SC[1] + .119]], .0022, 8); }
}
// Was vom Rolltisch wegführt, gehört nicht zum Modell: Es wird sonst mitgemessen, und der Tisch stünde neben seinem Platz
function leitungen(s,ort,terminal) {
  if(ort.raum==='A316'){
    // In A316 liegt das Pult links. Der Kopf des Lehrerterminals zeigt nach −z.
    const L=ABLAGE;
    kabel(s,'grau',[[SC[0]-.058,TY+.026,SC[1]+.1],[.06,TY+.012,.234],[-.28,TY+.004,.268],[-.621,TY+.004,.26],
      [-.664,.7,.25],[-.689,.24,.214],[-.735,.02,.224],[-.82,.008,.256],[-.87,.07,.29],[-.887,.64,.31],[-.91,.775,.318],[-1.28,.776,.27],[-1.87,.776,.28],[-2.08,.777,.231],[-2.19,.787,.212]],.0024)
      .kasten('grau',.024,.012,.02,-2.19,.787,.212,0,.2);
    s.kasten('schwarz',.02,.02,.026,LE[0]+.128,L+.018,LE[1]);
    const x=terminal.x+.045-ort.x,z=terminal.z-ort.z-.06;
    kabel(s,'schwarz',[[LE[0]+.138,L+.018,LE[1]],[.46,L+.012,-.02],[.41,L+.006,-.119],[-.31,L+.006,-.16],
      [-.61,L+.006,-.143],[-.654,.304,-.128],[-.73,.087,-.117],[-.792,.026,-.156],[-.865,.24,-.202],
      [-.88,.689,-.255],[-.912,.774,-.272],[-1.11,.777,-.263],[-1.43,.777,-.173],[-1.54,.777,.062],
      [-1.76,.779,.166],[-1.92,.88,.182],[x,1.28,.15],[x,1.51,.018],[x,1.625,z-.056],
      [x,1.66,z-.05],[x,1.663,z-.021]],.0034);
    s.zyl('schwarz',.019,.037,x,1.663,z-.018,{rx:PI/2,n:24});
    return;
  }
  const L = ABLAGE; kabel(s, 'grau', [[SC[0] - .058, TY + .026, SC[1] + .1], [SC[0] - .1, TY + .012, SC[1] + .115], [.03, TY + .004, .24], [.09, TY + .004, .285], [.18, TY + .004, .3], [.4, TY + .004, .29], [.6, TY + .004, .2], [.652, TY, .17], [.672, TY - .1, .165], [.69, TY - .4, .17], [.73, .03, .2], [.85, .006, .27], [1.2, .005, .36], [1.55, .005, .36], [1.67, .03, .333], [1.692, .3, .315], [1.7, .7, .309], [1.704, .768, .303], [1.72, .7735, .27], [1.76, .7735, .16], [1.83, .7735, .08], [1.895, .782, .035], [1.925, .789, .015]], .0024, 8).kasten('grau', .022, .008, .014, 1.922, .789, .017, 0, .3); // Datenkabel über den Boden zum kleinen Rechner auf dem Pult
  // Netzleitung der Leiste: über das Pult hinauf in die untere Steckdose am Lehrerterminal (pult.js lässt sie frei)
  s.kasten('schwarz', .02, .02, .026, LE[0] + .128, L + .018, LE[1]); kabel(s, 'schwarz', [[LE[0] + .138, L + .018, LE[1]], [LE[0] + .19, L + .012, LE[1] + .01], [.56, L + .006, .07], [.61, L + .004, .1], [.64, L - .04, .105], [.655, .1, .13], [.7, .008, .19], [.9, .006, .36], [1.3, .006, .42], [1.65, .006, .4], [1.755, .03, .333], [1.762, .3, .316], [1.764, .7, .309], [1.767, .77, .304], [1.79, .775, .275], [1.95, .7745, .262], [2.1, .776, .245], [2.2, .81, .22], [2.225, .95, .15], [2.262, 1.2, .0], [2.287, 1.42, -.145], [2.294, 1.6, -.187], [2.295, 1.655, -.17], [2.295, 1.665, -.15]], .0034, 8); s.zyl('schwarz', .019, .034, 2.295, 1.665, -.147, { rx: PI / 2, n: 22 });
}
// Der schwarze Laptop mit dem roten Zeigestift, wie er in A315 steht (arbeitsplatz.js)
const rechner = s => stelle(s, LT[0], LT[1], LT[2], s => { laptop(s, 1.92, 'notebookschwarz', 'notebookglatt'); s.zyl('rot', .0028, .002, 0, .0168, -.038, { n: 14 }).zyl('ledgruen', .0015, .0006, .145, .0158, .09, { n: 10 }); }, TY);
export function feldspule(s, mitFuss = true) { // Achse längs x, Mitte im Ursprung; Acrylrohr, 120 Windungen roter Draht, gebogener Acrylständer
  const { n, l } = FELDSPULE, r = .06; s.zyl('acryl', r, l + .03, 0, 0, 0, { ...quer, n: 56, offen: true }); for (const v of seiten) { ring(s, 'acryl', r, .0022, v * (l / 2 + .015), 0, 0, 0, PI / 2); s.kasten('metall', .008, .016, .01, v * (l / 2 + .006), -.048, .043, -.75).zyl('messing', .0045, .012, v * (l / 2 + .006), -.055, .052, { rx: PI / 2 + .75, n: 16 }); }
  const P = reihe(n * 20 + 1).map(i => { const a = i / 20 * 2 * PI; return new THREE.Vector3(-l / 2 + i / (n * 20) * l, sin(a) * (r + .0014), cos(a) * (r + .0014)); }), k = new THREE.CatmullRomCurve3(P); k.getPoint = (t, o = new THREE.Vector3()) => { const a = t * n * 2 * PI; return o.set(-l / 2 + t * l, sin(a) * (r + .0014), cos(a) * (r + .0014)); }; k.getPointAt = k.getPoint; s.dazu('drahtrot', new THREE.TubeGeometry(k, n * 20, .00115, 5), 0, 0, 0);
  if (!mitFuss) return; const h = SP[1]; s.kasten('acryl', .3, .005, .19, 0, .0025 - h, 0); for (const v of seiten) { const f = new THREE.Shape(); f.moveTo(-.075, 0); f.lineTo(.075, 0); f.lineTo(.052, h - .036); f.absarc(0, h, .0625, -.62, PI + .62, true); f.lineTo(-.052, h - .036); s.dazu('acryl', new THREE.ExtrudeGeometry(f, { depth: .005, bevelEnabled: false }), v * .147 - .0025, -h, 0, 0, PI / 2); }
}
function induktionsspule(s, i) { // Achse längs x: Acrylkörper mit roter Wicklung, Buchsen an der rechten Stirnseite
  const [h, b] = KOERPER[i]; s.kasten('acrylblock', .16, h, b, 0, 0, 0).kasten('wickelrot', .105, h + .002, b + .002, 0, 0, 0); const B = i ? [[.012, 0], [-.012, 0]] : [[.013, .012], [-.013, .012], [0, -.013]]; for (const [z, y] of B) s.zyl('schwarz', .0052, .016, .073, y, z, { ...quer, n: 20 }).zyl('metall', .0026, .0164, .073, y, z, { ...quer, n: 12 });
}
MODELLE.induktion = { baue: s => { baueArt(s, { b: TISCH[0], t: TISCH[1] }, s.raum, null, 'rolltisch'); geraete(s); stelle(s, SP[0], SP[2], 0, s => { feldspule(s); s.kasten('schaumweiss', .17, .004, .13, -.02, .007 - SP[1], .02); }, TY + SP[1]); }, schatten: [.4] };
MODELLE.spuleAcryl = { baue: s => stelle(s, 0, 0, PI / 2, s => feldspule(s), SP[1]) };

const tafellicht = raum => licht[raum].lampen.find(l => l.name === 'Tafel'); // leuchtet genau auf das Beamerbild und bleibt deshalb aus
export class Induktion extends Bodenplatz {
  titel = 'Induktion durch Magnetfeldänderung';
  wissen = '<li><b>Aufbau</b> · Feldspule: 120 Windungen auf 40 cm. Darin liegt die Induktionsspule, sie bewegt sich nicht. Nur das Magnetfeld ändert sich.</li><li><b>Dreieck</b> · Der Strom wächst gleichmäßig und fällt gleichmäßig. Was macht die Spannung dabei? Und was macht sie an den Spitzen?</li><li><b>Alle Formen</b> · Vergleiche die Spannung immer mit der Steigung der Stromkurve, nicht mit ihrer Höhe.</li><li><b>Wovon hängt U ab?</b> · Ändere nur eine Größe, miss mit Dreieckstrom und trage den Mittelwert ein. Im Auswertebild siehst du den Zusammenhang.</li><li><b>Rechnen</b> · U = n · A · ΔB/Δt mit B = µ₀ · n<sub>F</sub>/l · I. Die echte Spule ist nicht unendlich lang, deshalb misst du etwa 4 % weniger.</li><li><b>Rechteck</b> · Der Strom springt. Reicht der Messbereich für die Nadeln in der Spannung?</li>';
  ort = { raum: 'A314', pult: true, x: ORT[0], z: ORT[1], g: PI, stellen: [-.4, 0, .4].map(d => [ORT[0] + d, ORT[1]]), radius: .3, nachbarn: ['wurf', 'wasserwurf', 'wasserrakete', 'raketepult', 'riesenpendel', 'kletterseil', 'seil'], nur: 'Gemessen wird in A314, weil dort Rechner und Beamer stehen. Baue den Versuch dort auf.', voll: 'Rechts neben dem Pult steht etwas im Weg. Schiebe es weg oder drücke auf „Möbel ordnen“.' };
  constructor(app,raum='A314') {
    super();
    if(raum==='A316'){
      this.ort={raum,pult:true,x:4.19,z:16.78,g:0,stellen:[3.8,4.19,4.58].map(x=>[x,16.78]),radius:.3,nachbarn:[]};
      this.v={id:'induktion'};
    }
    this.richteEin(app, { name: 'Induktion mit CASSY auf dem Rolltisch', kurz: 'Induktionsversuch', modell: 'induktion', mass: [TISCH[0], 1.1, TISCH[1]], teile: t => raum==='A314' && t.modell === 'spuleAcryl', einzeln: t => raum==='A314' && t.modell === 'spuleAcryl', leiste: [0, 0, 0] }); this.t.u = ['induktion']; this.beginne();
    this.felder = [
      { art: 'bild', name: 'Strom und Induktionsspannung', b: 340, h: 250, zeichne: (g, b, h) => { g.fillStyle = '#14171a'; g.fillRect(0, 0, b, h); this.kurven(g, 40, 16, b - 12, h - 26, false, 11); } },
      tasten(knopf(() => this.misst ? 'Messung stoppen' : 'Messung starten', () => this.miss(), true, () => !saele[this.ort.raum].ein && !this.misst), knopf('Löschen', () => { this.reihen = []; this.misst = false; }, false, () => !this.reihen.length)),
      this.wahl('Stromform am Power-CASSY', 'art', FORMEN, v => { this.art = v; this.neueWahl(); }),
      { ...this.regler('Frequenz', 'f', .1, 2, .1, 'Hz', 1, v => { this.f = v; this.neueWahl(); }) }, { ...this.regler('Größte Stromstärke', 'I0', .1, 1, .1, 'A', 1, v => { this.I0 = v; this.neueWahl(); }) },
      this.wahl('Induktionsspule 25 cm²', 'spule', ['100 Wdg.', '200 Wdg.', '300 Wdg.'], v => this.setzeSpule(v)), { art: 'wahl', name: 'Induktionsspule mit 300 Windungen', werte: ['25 cm²', '15 cm²', '10 cm²'], lies: () => this.spule - 2, stelle: v => this.setzeSpule(v + 2) },
      this.wahl('Messbereich der µV-Box', 'bereich', ['±0,3 mV', '±1 mV', '±3 mV', '±30 mV']),
      { art: 'bild', name: 'Modell: Magnetfeld in der Feldspule', b: 340, h: 118, zeichne: (g, b, h) => this.modell(g, b, h) },
      tasten(knopf('Mittelwert eintragen', () => this.trageEin(), false, () => this.misst || !this.auswertbar), knopf('Tabelle leeren', () => { this.punkte = []; }, false, () => !this.punkte.length)),
      { ...this.wahl('Auftragen über', 'xart', ['ΔI/Δt', 'Windungszahl', 'Fläche']), wenn: () => this.punkte.length > 0 }, { art: 'bild', name: 'Auswertung', b: 340, h: 210, zeichne: (g, b, h) => { g.fillStyle = '#14171a'; g.fillRect(0, 0, b, h); this.auswertung(g, 44, 24, b - 14, h - 34, false, 11); }, wenn: () => this.punkte.length > 0 },
      this.wahl('Wo du die Messkurven siehst', 'sicht', ['Alles', 'Aufbau', 'Beamer', 'Monitor', 'Laptop'], v => { if (v === 4) this.stelleLaptop(true); this.sicht = v; app.geraeteplatz.passe(true); app.unruhe(1200); }),
      tasten(knopf(() => this.lap ? 'Laptop wegstellen' : 'Laptop dazustellen', () => { this.stelleLaptop(!this.lap); this.sicht = this.lap ? 1 : 0; app.geraeteplatz.passe(true); }), knopf(() => beamer[this.ort.raum].an ? 'Beamer ausschalten' : 'Beamer einschalten', () => this.projiziere(!beamer[this.ort.raum].an), false, () => !saele[this.ort.raum].ein)),
    ];
  }
  beginne() { Object.assign(this, { art: 1, f: .5, I0: .5, spule: 3, bereich: 0, sicht: 0, lap: false, misst: false, reihen: [], uhr: 0, I: 0, U: 0, punkte: [], xart: 0, schirmkey: '', zeit: 0, versatz: (random() - .5) * 1.2e-5, nr: 0 }); }
  get letzte() { return this.reihen.at(-1); }
  get auswertbar() { const R = this.letzte; return !!R && !R.drin && aenderung(R.art, R.f, R.I0) !== null && R.w.length > 60 && R.w.filter(p => p[3]).length < R.w.length * .15; } // abgeschnittene Kurven zählen nicht, einzelne Nadeln stören nicht
  neueWahl() { if (this.misst) this.miss(); }
  stelleLaptop(an) { if (this.lap === an) return; this.lap = an; Ton.riegel(); this.zeige(); this.app.unruhe(900); }
  // Das Tafellicht geht erst aus, wenn jemand den Versuch öffnet; beim Weggehen brennt es wieder
  geschlossen() { super.geschlossen?.(); if (this.vorher) tafellicht(this.ort.raum).soll = this.vorher.licht; }
  geoeffnet() { super.geoeffnet();
    this.zeigeAmPult();
    if (saele[this.ort.raum].ein && !this.reihen.length) this.app.melde(this.lap ? '↑ Die Messkurven erscheinen auf dem Laptop und oben im Beamerbild.' : '↑ Die Messkurven erscheinen hier oben: Der Beamer zeigt das Bild des Computers.', 7000, true); }
  setzeSpule(v) { if (v === this.spule) return; this.spule = v; this.neueWahl(); Ton.riegel(); this.app.unruhe(); }
  leer(an) { if (an) this.miss(); }
  miss() {
    if (!this.misst && !saele[this.ort.raum].ein) return; this.misst = !this.misst; if(!this.vonAnfang)Ton.rad(); if (this.misst) { if (this.reihen.length >= 4) this.reihen.shift(); this.uhr = 0; this.reihen.push({ art: this.art, f: this.f, I0: this.I0, spule: this.spule, w: [], nr: this.nr++ }); } else if ((this.letzte?.w.length || 0) < 5) this.reihen.pop(); this.app.unruhe();
  }
  trageEin() { const R = this.letzte, U = plateau(R.w, R.art); if (U === null) return; const [n, A] = SPULEN[R.spule]; R.drin = true; this.punkte.push({ n, A: A * 1e4, d: aenderung(R.art, R.f, R.I0), U: U * 1e3 }); if (this.punkte.length > 14) this.punkte.shift(); Ton.riegel(); }
  geheHin() { this.app.steuerung.setze(this.ort.x - .25, this.ort.z + 2.35*cos(this.ort.g), this.ort.g, .02); this.app.unruhe(1500); }
  projiziere(an) { const B = beamer[this.ort.raum]; if (an) for (const L of tafeln.find(t => t.raum === this.ort.raum).blaetter) L.schiebe(0); B.schalte(an); this.app.unruhe(2500); }
  tipp() {
    if (!saele[this.ort.raum].ein) return 'Die Steckdosen im Raum sind aus. Schalte sie am Bedienfeld ein, sonst bleiben Monitor und Beamer dunkel.'; if (this.misst) return this.art === 1 ? 'Wie sieht die Spannung aus, während der Strom gleichmäßig steigt?' : 'Vergleiche die Spannung mit der Steigung der Stromkurve.'; const R = this.letzte; if (!R) return 'Starte die Messung mit dem roten Knopf oder der Leertaste. Sie dauert 5 Sekunden. ' + (this.lap ? 'Die Kurven zeichnet der Laptop, dasselbe Bild steht oben an der Wand.' : beamer[this.ort.raum].an ? 'Die Kurven erscheinen oben an der Wand im Beamerbild und auf dem Monitor am Pult.' : 'Die Kurven erscheinen auf dem Monitor am Pult. Schalte den Beamer ein, dann stehen sie auch an der Wand.');
    if (R.w.some(p => p[3])) return R.art > 1 ? 'Beim Sprung des Stroms geht die Spannung über den Messbereich hinaus. Wähle einen größeren und vergleiche die Höhe der Nadeln.' : 'Die Kurve ist oben abgeschnitten. Wähle an der µV-Box einen größeren Messbereich.'; if (this.auswertbar) return 'Trage den Mittelwert ein. Ändere dann nur eine Größe und miss wieder.'; if (R.drin && this.punkte.length < 3) return 'Eingetragen. Ändere jetzt nur die Frequenz, nur die Windungszahl oder nur die Fläche.'; return R.drin ? 'Liegen die Punkte auf einer Geraden durch den Ursprung?' : 'Zum Auswerten eignet sich der Dreieckstrom am besten: Dort bleibt die Spannung abschnittsweise gleich.';
  }
  blick() {
    const w=this.ort.g, oben=w===0;
    if (this.sicht === 3) { const P = saele[this.ort.raum].schirm.m.getWorldPosition(new THREE.Vector3()); return { mitte: P, w: oben ? PI : 0, a: 0, b: .08, breite: .6, hoch: .36, von: .35, bis: 1.1 }; }
    if (this.sicht === 4) return { mitte: this.welt(LT[0] + .02, TY + .1, LT[1] - .1), w: w + LT[2], a: 0, b: .16, breite: .42, hoch: .27, von: .3, bis: 1.1 };
    if (!this.sicht) return { mitte: new THREE.Vector3(4.05, 1.42, oben ? 16.65 : 7.8), w, a: -.03, b: .07, breite: 2.7, hoch: 2.9, von: 2, bis: 4.4 }; // Rolltisch und Beamerbild zusammen
    return this.sicht === 2 ? { mitte: new THREE.Vector3(3.8, 2.05, oben ? 15.1 : 9.4), w, a: -.04, b: -.05, breite: 2.6, hoch: 1.7, von: 2, bis: 4.4 } : { mitte: this.welt(-.02, TY + .13, 0), w, a: .12, b: .5, breite: 1.3, hoch: .72, von: .6, bis: 2.2 };
  }

  // ------------------------------------------------------------ Aufbau
  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), T = this.T = {}, y = TY + SP[1]; T.drin = reihe(3).map(i => W.gruppe(s => { induktionsspule(s, i); const h = KOERPER[i][0], H = .0535 - h / 2; s.kasten('klotz', .11, H, .038, 0, -h / 2 - H / 2 - .001, 0); }, SP[0], y, SP[2])); T.liegt = reihe(3).map(i => W.gruppe(s => induktionsspule(s, i), SP[0] - .02, TY + .012 + KOERPER[i][0] / 2, SP[2] + [-.02, .03, .068][i]));
    // gelbe und grüne Leitung von der Induktionsspule durch das Rohrende zur µV-Box
    T.kabel = [0, 1, 2, 3].map(j => W.gruppe(s => { const B = [[[.013, .012], [0, -.013]], [[-.013, .012], [0, -.013]], [[.013, .012], [-.013, .012]], [[.012, 0], [-.012, 0]]][j], x0 = SP[0] + .081, x1 = SC[0], Y = TY + .0488 + .0212; [['gelb', 0], ['gruen', 1]].forEach(([m, i]) => { const [z, h] = B[i], X = x1 + .014 + i * .02, Z = SC[1] + .043; s.zyl(m, .0045, .026, x0 + .013, y + h, SP[2] + z, { ...quer, n: 16 }).zyl(m, .0046, .024, X, Y + .012, Z, { n: 16 }); kabel(s, m, [[x0 + .024, y + h, SP[2] + z], [x0 + .07, y + h - .004, SP[2] + z], [x0 + .13, y - .05, SP[2] + z + .02], [x0 + .16, TY + .09, SP[2] + .1 + i * .012], [X - .075 + i * .02, TY + .072, Z + .05 + i * .012], [X - .03, TY + .1, Z + .06 + i * .008], [X, Y + .05, Z + .015], [X, Y + .022, Z]], .0021, 8); }); }));
    W.gruppe(s => { const an = v => [SP[0] + v * (FELDSPULE.l / 2 + .006), y - .058, SP[2] + .058], Y = TY + .0488; for (const [m, v, [x, z]] of [['rot', 1, ROT], ['blau', -1, BL]]) { const [ex, ey, ez] = an(v), X = PC[0] + x, Z = PC[1] + z; s.zyl(m, .0046, .028, X, Y + .014, Z, { n: 16 }).zyl(m, .0046, .026, ex, ey - .008, ez + .012, { rx: PI / 2 + .75, n: 16 }); kabel(s, m, v > 0 ? [[X, Y + .026, Z], [X - .004, Y + .06, Z - .01], [X - .03, TY + .1, Z - .13], [.12, TY + .075, -.06], [.04, TY + .1, -.05], [ex + .02, ey - .05, ez + .05], [ex, ey - .016, ez + .022]] : [[X, Y + .026, Z], [X + .004, Y + .05, Z + .02], [X + .035, TY + .06, Z + .1], [X - .08, TY + .004, .29], [-.05, TY + .004, .2], [-.3, TY + .004, .1], [ex - .04, TY + .06, ez + .1], [ex - .01, ey - .04, ez + .05], [ex, ey - .016, ez + .022]], .0022, 8); } });
    T.laptop = W.gruppe(rechner); this.schirm ||= leinwand(1440, 840, () => {}); T.laptopbild = laptopSchirm(W, this.schirm, LT[0], LT[1], LT[2], 1.92); T.laptopbild.parent.parent.position.y = TY;
    W.gruppe(s=>leitungen(s,this.ort,this.dose.t)); T.led = [-.026, .013].map((z, i) => W.punkt(.018, '#ff4030', PC[0] - .004, TY + .0505, PC[1] + z));
    this.griff(g, [.46, .15, .16], [SP[0], y, SP[2]], () => 'Nächste Induktionsspule einsetzen', () => this.setzeSpule((this.spule + 1) % 5)); this.griff(g, [.115, .06, .3], [SC[0], TY + .04, SC[1]], () => this.misst ? 'Messung stoppen' : 'Messung starten', () => this.miss()); this.griff(g, [.115, .06, .3], [PC[0], TY + .04, PC[1]], () => 'Stromform: ' + FORMEN[this.art] + ' · weiterschalten', () => { this.art = (this.art + 1) % 4; this.neueWahl(); Ton.rad(); }); this.zeige();
  }
  get dose() { return saele[this.ort.raum].terminals.find(q => q.t.lehrer); }
  stelleAuf(...w) { // Programm auf Monitor und Beamer; alles, was dafür umgestellt wird, kommt nachher zurück
    { const q = this.dose; if (q.stecker?.position.y < 0) { q.stecker.removeFromParent(); q.stecker = null; } q.dosen.add(-.04); saele[this.ort.raum].pruefe(); } // untere Steckdose am Lehrerterminal
    this.schirm ||= leinwand(1440, 840, () => {});
    this.schirmkey = '';
    this.male();
    // Beim Direktstart über einen Versuchslink folgen die vorbereiteten Tische
    // zeitversetzt. Eine bereits geöffnete Messung behält Monitor und Wand.
    const a=this.app;
    if (!this.vonAnfang || a.steuerung.raum !== this.ort.raum ||
        !(a.geraeteplatz.offen || a.messplatz.offen || a.wellenplatz.offen || a.drehplatz.offen || a.tafelplatz.offen)) {
      this.zeigeAmPult();
    }
    return super.stelleAuf(...w);
  }
  zeigeAmPult() {
    const r=this.ort.raum, B=beamer[r], S=saele[r].schirm.m.material, L=tafellicht(r);
    this.vorher ||= { licht:L.soll, map:S.map, quelle:B.quelle, an:B.an, tafel:B.T.blaetter.map(b=>b.ziel) };
    S.map=B.quelle=this.schirm;
    L.soll=this.vonAnfang&&this.app.geraeteplatz.geraet!==this?this.vorher.licht:0;
    this.projiziere(true);
  }
  raeumeEin() {
    const V=this.vorher, r=this.ort.raum, B=beamer[r];
    if (this.steht || V) this.dose.dosen.delete(-.04);
    this.vorher=null;
    if (V && B.quelle===this.schirm) {
      tafellicht(r).soll=V.licht;
      saele[r].schirm.m.material.map=V.map || schulbild;
      B.quelle=V.quelle;
      B.schalte(V.an);
      B.T.blaetter.forEach((b,i)=>b.schiebe(V.tafel[i]));
    }
    this.misst=false;
    super.raeumeEin();
  }
  zeige() {
    const T = this.T; if (!T) return; const k = SPULEN[this.spule][2]; T.drin.forEach((n, i) => { n.visible = i === k; }); T.liegt.forEach((n, i) => { n.visible = i !== k; }); T.kabel.forEach((n, i) => { n.visible = i === min(3, this.spule); }); for (const l of T.led) l.visible = this.misst; T.laptop.visible = T.laptopbild.visible = this.lap;
  }

  // ------------------------------------------------------------ Messen
  aktualisiere(dt) {
    if (this.vonAnfang && !this.misst && saele[this.ort.raum].ein && beamer[this.ort.raum].an && beamer[this.ort.raum].quelle===this.schirm) {
      this.reihen=[];this.miss();
    }
    if (this.misst && !saele[this.ort.raum].ein) this.miss(); this.zeit += dt; if (this.misst) {
      const R = this.letzte, alt = this.uhr; this.uhr = min(DAUER, this.uhr + dt); for (let i = floor(alt / INTERVALL + 1e-6) + (R.w.length ? 1 : 0); i * INTERVALL <= this.uhr + 1e-9 && R.w.length < 251; i++) { const t = i * INTERVALL, I = R.I0 * welle(R.art, R.f * t), rausch = sqrt(-2 * log(1 - random())) * cos(2 * PI * random()), m = BEREICH[this.bereich] * 1e-3, U = spannung(R.art, R.f, R.I0, SPULEN[R.spule], t || INTERVALL * .5, t ? INTERVALL : INTERVALL * .5) + this.versatz + rausch * (4e-6 + m * .004); R.w.push([t, I + rausch * 1.5e-3, klemm(U, -m, m), abs(U) > m]); }
      const p = R.w.at(-1); if (p) [, this.I, this.U] = p; if (this.uhr >= DAUER) { this.misst = false; if(!this.vonAnfang)Ton.rad(); }
    } else { this.I = 0; this.U = this.versatz; }
    this.zeige(); const key = [this.misst ? floor(this.uhr * 8) : 'a', this.reihen.length, this.nr, this.art, this.f, this.I0, this.spule, this.bereich, this.punkte.length, this.xart].join(); if (key !== this.schirmkey) { this.schirmkey = key; this.male(); this.app.unruhe(300); } return this.misst;
  }

  // ------------------------------------------------------------ Bilder: im Bedienfeld dunkel, im Programm hell
  kurven(g, x0, y0, x1, y1, hell, px) { // oben der Strom, unten die Spannung, gemeinsame Zeitachse
    const F = hell ? TINTE : FARBEN, text = hell ? '#33383d' : '#b9bcb8', netz = hell ? 'rgba(0,0,0,.13)' : 'rgba(255,255,255,.12)', achse = hell ? 'rgba(0,0,0,.6)' : 'rgba(255,255,255,.5)', X = t => x0 + (x1 - x0) * t / DAUER, mitte = (y0 + y1) / 2, luft = px * 1.5, m = this.reihen.length ? max(...this.reihen.map(R => max(...R.w.map(p => abs(p[2] * 1e3)), 0))) : BEREICH[this.bereich], hoch = [.1, .2, .3, .5, 1, 2, 3, 5, 10, 20, 30].find(v => v >= m * 1.02) || 30;
    const teil = (oben, unten, max_, name, i, st) => { const Y = v => (oben + unten) / 2 - v / max_ * (unten - oben) / 2; g.lineWidth = px / 11; for (const v of [-1, -.5, 0, .5, 1]) { g.strokeStyle = v ? netz : achse; strich(g, x0, Y(v * max_), x1, Y(v * max_)); if (v !== .5 && v !== -.5) schrift(g, zahl(v * max_, st), x0 - px * .5, Y(v * max_), px, text, 500, 'right'); } for (let t = 0; t <= DAUER; t++) { g.strokeStyle = t ? netz : achse; strich(g, X(t), oben, X(t), unten); } schrift(g, name, x0 + px * .5, oben - px * .75, px, text, 700, 'left');
      g.save(); g.beginPath(); g.rect(x0, oben - 2, x1 - x0, unten - oben + 4); g.clip(); g.lineJoin = 'round'; this.reihen.forEach((R, j) => { const letzte = j === this.reihen.length - 1; g.globalAlpha = letzte ? 1 : .55; g.strokeStyle = F[R.nr % 4]; g.lineWidth = px * (letzte ? .2 : .13); g.beginPath(); R.w.forEach((p, q) => g[q ? 'lineTo' : 'moveTo'](X(p[0]), Y(i === 1 ? p[1] : p[2] * 1e3))); g.stroke(); }); g.restore(); };
    teil(y0 + luft, mitte - px * .3, 1, 'I in A', 1, 1); teil(mitte + luft + px * .4, y1, hoch, 'U in mV', 2, hoch < 1 ? 1 : 0); for (let t = 0; t <= DAUER; t++) schrift(g, zahl(t), X(t), y1 + px, px, text, 500); schrift(g, 't in s', hell ? x1 : x1 - px * 1.1, y1 + px + (hell ? px * 1.25 : 0), px, text, 600, 'right');
    const L = this.reihen; if (L.length > 1) L.forEach((R, j) => { const [n, A] = SPULEN[R.spule], x = x1 - (L.length - j) * px * 6.4 + px * .4; g.fillStyle = F[R.nr % 4]; g.fillRect(x, y0 + px * .1, px * .8, px * .8); schrift(g, `${n} · ${zahl(A * 1e4)} cm²`, x + px * 1.1, y0 + px * .5, px * .84, text, 600, 'left'); }); else if (!L.length) schrift(g, 'noch keine Messwerte', (x0 + x1) / 2, mitte - px * 4, px * 1.1, hell ? '#8a9096' : '#8b8f8c', 500);
  }
  auswertung(g, x0, y0, x1, y1, hell, px) { // nur Punkte, bei denen alles andere so ist wie beim letzten
    const P = this.punkte, L = P.at(-1); if (!L) return; const w = [p => p.d, p => p.n, p => p.A][this.xart], S = P.filter(p => (this.xart === 0 || p.d === L.d) && (this.xart === 1 || p.n === L.n) && (this.xart === 2 || p.A === L.A)), text = hell ? '#33383d' : '#b9bcb8', netz = hell ? 'rgba(0,0,0,.13)' : 'rgba(255,255,255,.12)', f = hell ? TINTE[1] : FARBEN[0];
    const rund = (v, l) => l.find(q => q >= v) || v, mx = [rund(max(...S.map(w)) * 1.05, [.5, 1, 2, 4, 8, 10]), 350, 30][this.xart], my = rund(max(...S.map(p => p.U)) * 1.08, [.1, .2, .3, .5, 1, 2, 3]), X = v => x0 + (x1 - x0) * v / mx, Y = v => y1 - (y1 - y0) * v / my; g.lineWidth = px / 11;
    for (let i = 0; i <= 5; i++) { g.strokeStyle = i ? netz : text; strich(g, x0, Y(my * i / 5), x1, Y(my * i / 5)); schrift(g, zahl(my * i / 5, 2), x0 - px * .5, Y(my * i / 5), px, text, 500, 'right'); } const n = [mx < 1 ? 5 : 4, 7, 6][this.xart]; for (let i = 0; i <= n; i++) { g.strokeStyle = i ? netz : text; strich(g, X(mx * i / n), y0, X(mx * i / n), y1); schrift(g, zahl(mx * i / n, this.xart || mx >= 4 ? 0 : 2), X(mx * i / n), y1 + px, px, text, 500); }
    schrift(g, 'U in mV', x0 - px * 2.6, y0 - px * 1.1, px, text, 700, 'left'); schrift(g, ['ΔI/Δt in A/s', 'Windungszahl n', 'Fläche A in cm²'][this.xart], x1, y1 + px * 2.25, px, text, 700, 'right'); schrift(g, `sonst gleich: ${[`${L.n} Wdg., ${zahl(L.A)} cm²`, `${zahl(L.A)} cm², ${zahl(L.d, 2)} A/s`, `${L.n} Wdg., ${zahl(L.d, 2)} A/s`][this.xart]}`, x1, y0 - px * 1.1, px, text, 500, 'right');
    g.fillStyle = f; for (const p of S) { g.beginPath(); g.arc(X(w(p)), Y(p.U), px * .38, 0, 7); g.fill(); }
  }
  modell(g, b, h) { // Längsschnitt: Punkte und Kreuze sind die Drähte, Pfeile das Magnetfeld
    g.fillStyle = '#132232'; g.fillRect(0, 0, b, h); const I = this.misst ? this.I : 0, m = h / 2, r = 36, x0 = 34, x1 = b - 34, a = I / 1, [n, A, k] = SPULEN[this.spule]; for (let i = 0; i < 26; i++) { const x = x0 + i / 25 * (x1 - x0); for (const v of seiten) { const y = m + v * r; g.strokeStyle = '#e06a5f'; g.lineWidth = 1.3; g.beginPath(); g.arc(x, y, 4.3, 0, 7); g.stroke(); if (abs(a) > .02) { if (v * a > 0) { g.fillStyle = '#ffd0ca'; g.beginPath(); g.arc(x, y, 1.6, 0, 7); g.fill(); } else { strich(g, x - 2.6, y - 2.6, x + 2.6, y + 2.6); strich(g, x - 2.6, y + 2.6, x + 2.6, y - 2.6); } } } }
    const hh = KOERPER[k][0] / .12 * 2 * r; g.fillStyle = 'rgba(181,39,29,.45)'; g.strokeStyle = '#ff9c8f'; g.fillRect(b / 2 - 48, m - hh / 2, 96, hh); g.strokeRect(b / 2 - 48, m - hh / 2, 96, hh); if (abs(a) > .02) { g.strokeStyle = g.fillStyle = '#7fd4ff'; g.lineWidth = 1 + 2.2 * abs(a); const l = 16 + 104 * abs(a), s = Math.sign(a); for (const y of [-22, -7.5, 7.5, 22]) { strich(g, b / 2 - s * l, m + y, b / 2 + s * l, m + y); g.beginPath(); g.moveTo(b / 2 + s * (l + 9), m + y); g.lineTo(b / 2 + s * l, m + y - 5); g.lineTo(b / 2 + s * l, m + y + 5); g.fill(); } }
    schrift(g, `${n} Windungen, ${zahl(A * 1e4)} cm²`, b / 2, 9, 11, '#ffb8ae', 600); schrift(g, abs(a) > .02 ? 'Pfeile: Magnetfeld B' : 'kein Strom, kein Feld', b / 2, h - 8, 11, '#a9dcf5', 600);
  }
  male() { // Bild des Rechners, angelehnt an CASSY Lab
    const g = this.schirm.image.getContext('2d'), b = 1440, h = 840, T = (t, x, y, px = 18, f = '#33383d', d = 500, a = 'left') => schrift(g, t, x, y, px, f, d, a); g.fillStyle = '#e9ecef'; g.fillRect(0, 0, b, h); g.fillStyle = '#ffffff'; g.fillRect(0, 0, b, 34); ['Datei', 'Messung', 'Tabelle', 'Diagramm', 'Fenster', 'Hilfe'].forEach((t, i) => T(t, 18 + i * 108, 18)); g.fillStyle = '#dde2e7'; g.fillRect(0, 34, b, 40); for (let i = 0; i < 18; i++) { g.fillStyle = ['#8fa2b4', '#c47c5a', '#7fa889'][i % 3]; g.fillRect(18 + i * 36, 44, 20, 20); }
    const feld = (y, t, w, f) => { g.fillStyle = '#ffffff'; g.fillRect(12, y, 290, 104); g.strokeStyle = '#c3c8cd'; g.lineWidth = 2; g.strokeRect(12, y, 290, 104); g.fillStyle = '#d7e3ef'; g.fillRect(13, y + 1, 288, 28); T(t, 22, y + 15, 17, '#33383d', 600); T(w, 157, y + 66, 38, f, 700, 'center'); }; feld(86, 'Stromstärke I₁', `I = ${zahl(this.misst ? this.I : 0, 3)} A`, '#16181a'); feld(202, 'Induktionsspannung U_B2', `U = ${zahl(this.U * 1e3, 3)} mV`, '#16181a');
    g.fillStyle = '#ffffff'; g.fillRect(12, 318, 290, 510); ['t in s', 'I in A', 'U in mV'].forEach((t, i) => T(t, 84 + i * 92, 336, 17, '#33383d', 600, 'right')); g.strokeStyle = '#d3d7da'; g.lineWidth = 1; strich(g, 12, 350, 302, 350); (this.letzte?.w || []).slice(-19).forEach((p, i) => [zahl(p[0], 2), zahl(p[1], 3), zahl(p[2] * 1e3, 3)].forEach((t, j) => T(t, 84 + j * 92, 366 + i * 24, 17, '#33383d', 500, 'right')));
    const zwei = this.punkte.length > 0; g.fillStyle = '#ffffff'; g.fillRect(314, 86, 832, zwei ? 440 : 742); this.kurven(g, 392, 104, 1124, zwei ? 478 : 776, true, 21); if (zwei) { g.fillStyle = '#ffffff'; g.fillRect(314, 538, 832, 290); this.auswertung(g, 392, 584, 1124, 772, true, 19); }
    g.fillStyle = '#ffffff'; g.fillRect(1158, 86, 270, 742); T('Einstellungen', 1174, 106, 19, '#33383d', 700); const [n, A] = SPULEN[this.spule]; [['Power-CASSY', 1], [`Kurvenform: ${FORMEN[this.art]}`], [`f = ${zahl(this.f, 1)} Hz`], [`I_max = ${zahl(this.I0, 1)} A`], ['Sensor-CASSY', 1], ['Eingang B: µV-Box'], [`Bereich: ±${zahl(BEREICH[this.bereich], this.bereich ? 0 : 1)} mV`], ['Messparameter', 1], ['Intervall: 20 ms'], ['Anzahl: 251'], ['Parameter', 1], [`Windungszahl N = ${n}`], [`Fläche A = ${zahl(A * 1e4)} cm²`]].forEach(([t, d], i) => T(t, d ? 1174 : 1192, 142 + i * 30, 18, '#4a4f54', d ? 700 : 500));
    if (this.misst) { g.fillStyle = '#c0392b'; g.beginPath(); g.arc(1184, 800, 9, 0, 7); g.fill(); T('Messung läuft', 1204, 801, 19, '#c0392b', 600); } this.schirm.needsUpdate = true;
  }
}
