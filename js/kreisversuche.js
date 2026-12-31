// Versuche am Experimentiermotor aus A316, Schrank 1, Teil 1: Kugelschwebe (Kugelwippe), Fliehkraftregler, Metallreifen,
// zwei Kugeln auf einer Stange und das rotierende Pendel. Motor und Gabellichtschranke: drehantrieb.js, Rechnung: rotationsphysik.js.
import * as THREE from 'three';
import { neueMaterialien, leinwand } from './material.js';
import { kugel, quer, reihe, schrift, seiten, strich } from './nachbau.js';
import { knopf, tasten } from './messgeraete.js';
import { Handuhr } from './bodenplatz.js';
import { lage } from './mechanikteile.js';
import { zahl, klemm, leuchten } from './versuchsaufbau.js';
import { GERAEUSCH as Ton } from './ton.js';
import { Drehaufbau, motorplatz } from './drehantrieb.js';
import { MO } from './drehmotor.js';
import { AN, KS, kugelrinne, FR, reglerachse, reglerarm, reglerhuelse, MR, reifachse, reifband, KR, kugelrahmen, drehkugel, RP, pendelrahmen } from './schrankdreh.js';
import { schwebe, schwebekraefte, abplattung, ellipse, FL, RV, reglerwinkel, reglerhub, ventil, KP, ausgewogen, kugelpaar, pendel } from './rotationsphysik.js';

const { PI, sin, cos, atan2, hypot, abs, min, max, round } = Math, zp = 2 * PI, teil = (...n) => t => n.includes(t.modell);
// ---------------------------------------------------------------- Kugelschwebe
const SL = [.25, AN.z, AN.y + KS.mitte - KS.R]; motorplatz('schwebeplatz', { lineal: SL });
// Pfeile im mitlaufenden Koordinatensystem der weißen Kugel. Der gemeinsame
// Maßstab hält die Pfeile auch bei 3 Hz innerhalb des Bildausschnitts.
function parallelogramm(W,T) {
  const g=new THREE.Group();T.dreh.add(g);
  function pfeil(farbe){
    const m=leuchten({color:farbe}),stiel=W.eben(new THREE.CylinderGeometry(.0011,.0011,1,8),m,0,0,0,g);
    const kopf=W.eben(new THREE.ConeGeometry(.0036,.009,12),m,0,0,0,g);
    return (x,y)=>{
      const l=hypot(x,y),spitze=min(.009,l*.45);
      stiel.visible=kopf.visible=l>.002;
      if(!stiel.visible)return;
      stiel.scale.y=l-spitze;kopf.scale.y=spitze/.009;
      for(const n of [stiel,kopf]){
        const v=n===stiel?(l-spitze)/(2*l):1-spitze/(2*l);
        n.position.set(x*v,y*v,0);n.rotation.z=-atan2(x,y);
      }
    };
  }
  const gewicht=pfeil('#ffb133'),fliehkraft=pfeil('#58d9ff'),summe=pfeil('#e959a5');
  const gestrichelt=Array.from({length:12},()=>W.eben(new THREE.BoxGeometry(1,1,.001),leuchten({color:'#fffbed'}),0,0,0,g));
  return (an,a,f)=>{
    g.visible=!!an;if(!an)return;
    const k=schwebekraefte(a,f,KS.R),s=.079/k.betrag,x=-s*k.x,y=s*k.y;
    g.position.copy(T.kugeln[1].position);g.position.z=.016;
    gewicht(0,y);fliehkraft(x,0);summe(x,y);
    gestrichelt.forEach((n,j)=>{
      const v=(j%6+.5)/6;
      n.visible=abs(x)>.002;
      n.position.set(j<6?x*v:x,j<6?y:y*v,-.0009);
      n.scale.set(j<6?abs(x)/11:.0008,j<6?.0008:abs(y)/11,1);
    });
  };
}
export class Kugelschwebe extends Drehaufbau {
  titel = 'Kugelschwebe'; fmax = 3; lineal = SL;
  wissen = '<li><b>Kräfteparallelogramm</b> · An der weißen Kugel zeigen Orange die Gewichtskraft, Hellblau die Fliehkraft im mitrotierenden System und Rosa ihre Summe. Im Gleichgewicht wirkt die Rinne genau entgegen. Wähle „Kamera dreht mit“. Die Pfeile haben einen gemeinsamen, automatisch angepassten Maßstab.</li><li><b>Warum steigen die Kugeln?</b> · Auf der Kreisbahn braucht jede Kugel eine Kraft zur Achse hin. Die Rinne kann nur senkrecht zu ihrer Oberfläche drücken. Erst wenn die Kugel schräg an der Rinne liegt, hat diese Kraft einen Anteil nach innen.</li><li><b>Gleichgewicht</b> · tan <i>α</i> = <i>ω</i>² · <i>r</i> / <i>g</i> und <i>r</i> = <i>R</i> · sin <i>α</i>. Daraus folgt cos <i>α</i> = <i>g</i> / (<i>ω</i>² · <i>R</i>).</li><li><b>Höhe</b> · <i>h</i> = <i>R</i> − <i>g</i> / <i>ω</i>². Die Masse kürzt sich heraus: Metall und Holz liegen gleich hoch.</li><li><b>Mindestfrequenz</b> · Unterhalb von <i>ω</i>² = <i>g</i> / <i>R</i> bleiben die Kugeln unten. Mit <i>R</i> = 15 cm sind das 1,29 Umdrehungen in der Sekunde.</li><li><b>Anfassen</b> · Schiebe eine Kugel mit der Maus ein Stück die Rinne hinauf und lass sie los, im Stillstand und beim Drehen. Beim Drehen hilft das Bild „Kamera dreht mit“. Wohin kehrt sie zurück?</li><li><b>Sicherheit</b> · Am echten Gerät nicht in den drehenden Ring greifen. Die Kugeln beim Abschalten im Blick behalten.</li>';
  constructor(app) {
    super(); this.richteDreh(app, { name: 'Kugelschwebe am Experimentiermotor', kurz: 'Kugelschwebe', modell: 'schwebeplatz', platz: [5.25, 22.55], teile: teil('halbring', 'schwebekugeln'), u: ['halbring'], hoch: .6 });
    this.felder = [...this.motorfelder, this.regler('Marke am Lineal', 'marke', 0, 150, 1, 'mm'), this.wahl('Bild', 'mit', ['im Raum', 'Kamera dreht mit']), this.wahl('Blick', 'nah', ['ganzer Aufbau', 'waagerecht auf die Kugeln', 'Lichtschranke'], i => { this.nah = i; this.app.geraeteplatz.passe(true); }),
      this.wahl('Kräfteparallelogramm', 'kraefte', ['aus','weiße Kugel'], i=>{this.kraefte=i;if(i){this.mit=1;this.nah=1;}this.stelleAlles();this.app.geraeteplatz.passe(true);}),
      {art:'werte',wenn:()=>this.kraefte,liste:[['Orange · Gewicht je kg',()=>'9,81 N/kg'],['Blau · Fliehkraft je kg',()=>zahl(schwebekraefte(this.q[1].a,this.f,KS.R).x,2)+' N/kg'],['Rosa · Summe je kg',()=>zahl(schwebekraefte(this.q[1].a,this.f,KS.R).betrag,2)+' N/kg']]},
      this.eintrag(() => ({ T: this.dauer, h: this.marke })), this.tafel([['T in s', 80], ['h in cm', 220]], q => [zahl(q.T, 3), zahl(q.h / 10, 1)]),
      this.bild('Höhe über dem Quadrat der Umlaufdauer', () => ({ x: [0, .65, 'T² in s²'], y: [0, 16, 'h in cm'] }), () => [{ farbe: '#ffd05a', punkte: this.liste.map(q => [q.T ** 2, q.h / 10]) }])];
  }
  beginne() { this.anfang({ kraefte: 0, q: [{ a: .03, v: 0 }, { a: .024, v: 0 }] }); }
  messbar() { return super.messbar() && this.q.every(q => q.hand == null && abs(q.v) < .05); }
  tipp() { return this.q.some(q => q.hand != null) ? 'Lass die Kugel los. Rollt sie nach unten oder zurück auf ihre Höhe?' : !this.an ? 'Schalte das Netzgerät ein. Beide Kugeln liegen unten in der Rinne, du kannst sie mit der Maus verschieben.' : this.q[0].a < .02 ? 'Drehe die Spannung langsam hoch. Ab welcher Umlaufdauer verlassen die Kugeln den tiefsten Punkt?' : this.veraltet ? 'Die Schranke zeigt noch die alte Zeit. Drücke RESET, dann misst sie neu.' : !this.nah ? 'Welche Kugel liegt höher, die aus Metall oder die aus Holz? Schau waagerecht auf das Lineal.' : this.liste.length > 3 ? 'Verlängere die Gerade im Diagramm bis T² = 0. Welche Höhe ergibt sich, und was bedeutet sie?' : 'Stelle die Marke auf die Mitte der Kugeln und trage ein. Wiederhole das bei anderen Drehzahlen.'; }
  blick() { return this.nah === 1 ? this.sicht(this.achse(.135, this.kraefte?-.035:.012), this.kraefte&&this.mit?.4:0, .02, .58, .36) : this.nah === 2 ? this.gabelsicht : this.sicht(this.achse(.05, -.13), .12, .22, .98, .52); }
  aufsatz(W, T) { W.gruppe(kugelrinne, 0, 0, 0, T.dreh); T.kugeln = ['sdrot', 'weiss'].map(m => W.gruppe(s => { kugel(s, m, .0098, 0, 0, 0, 32); s.zyl('schwarz', .0024, .0008, 0, 0, .0096, { rx: PI / 2, n: 12 }); }, 0, 0, 0, T.dreh));
    T.kraftbild=parallelogramm(W,T);
    // Beide Kugeln lassen sich in der Rinne verschieben. Dreht sich der Ring, zählt nur die Höhe des Zeigers: So stört man das Gleichgewicht und schaut, wohin die Kugel zurückkehrt
    T.kugeln.forEach((K, i) => this.ziehgriff(K, [.034, .034, .034], [0, 0, 0], () => !this.drehtSich && this.q[0].a < .15 && this.q[1].a < .15 ? 'Kugel in der Rinne verschieben' : ['rote', 'weiße'][i] + ' Kugel verschieben', { beginn: () => { const q = this.q[i]; q.hand = q.a; return q.a; }, zieh: ([x, y], [, dy], a0) => {
      const c = cos(T.dreh.rotation.y), nurHoehe = this.drehtSich || abs(c) < .35, X = x / c, j = !nurHoehe && a0 < .15 ? X < 0 ? 1 : 0 : i, w = nurHoehe ? Math.acos(klemm(cos(a0) - dy / KS.R, -.2, 1)) : atan2(j ? -X : X, max(.001, AN.y + KS.mitte - y)); // unten liegen beide nebeneinander: Die Seite entscheidet, welche mitgeht
      this.q[1 - j].hand = null; this.q[j].hand = klemm(w, .004, 1.75);
    }, lass: () => { for (const q of this.q) if (q.hand != null) { q.a = q.hand; q.v = 0; q.hand = null; } } })); }
  wirke(dt) { this.q.forEach(q => { if (q.hand != null) { q.a += (q.hand - q.a) * min(1, dt * 22); q.v = 0; } else schwebe(q, dt, this.f, KS.R); }); return this.q.some(q => q.hand != null || abs(q.v) > .002); }
  male(T) { T.kugeln.forEach((k, i) => { const v = i ? -1 : 1, a = this.q[i].a; k.position.set(v * KS.R * sin(a), KS.mitte - KS.R * cos(a), 0); k.rotation.z = -v * a * KS.R / .0098; }); T.kraftbild(this.kraefte,this.q[1].a,this.f); }
}
// ---------------------------------------------------------------- Fliehkraftregler
const RL = [.225, AN.z, AN.y + FR.oben - 2 * FR.steg - .0115]; motorplatz('reglerplatz', { lineal: RL });
const wendel = (() => { const p = []; for (let i = 0; i <= 160; i++) { const a = i / 16 * zp; p.push(new THREE.Vector3(.0078 * cos(a), i / 160, .0078 * sin(a))); } return new THREE.CatmullRomCurve3(p); })();
export class Fliehkraftregler extends Drehaufbau {
  titel = 'Fliehkraftregler'; fmax = 6; lineal = RL;
  wissen = '<li><b>So funktioniert er</b> · Je schneller sich die Achse dreht, desto weiter schwingen die Kugeln nach außen. Über zwei Gestänge heben sie die Hülse an. Eine Feder drückt dagegen.</li><li><b>Regelung</b> · Bei James Watts Dampfmaschine schloss die Hülse ein Ventil. Läuft die Maschine zu schnell, bekommt sie weniger Dampf, läuft sie zu langsam, bekommt sie mehr. Das Ergebnis wirkt auf die Ursache zurück: ein Regelkreis.</li><li><b>Mitbewegter Beobachter</b> · Er spricht von einer Fliehkraft, die die Kugeln nach außen zieht. Von außen gesehen fehlt in den tief hängenden Armen einfach die Kraft, die eine so schnelle Kreisbewegung braucht.</li><li><b>Heute</b> · Fliehkraftkupplungen in Kettensägen und Mofas arbeiten nach demselben Prinzip.</li>';
  constructor(app) {
    super(); this.richteDreh(app, { name: 'Fliehkraftregler am Experimentiermotor', kurz: 'Fliehkraftregler', modell: 'reglerplatz', platz: [6.56, 22.55], teile: teil('fliehkraftregler'), u: ['fliehkraftregler'], hoch: .5 });
    this.felder = [...this.motorfelder.slice(0, 1), { ...this.motorfelder[1], fest: () => this.ventil === 1 }, ...this.motorfelder.slice(2), this.wahl('Die Hülse', 'ventil', ['bewegt sich frei', 'steuert das Dampfventil']), this.wahl('Belastung der Maschine', 'bremse', ['ohne Last', 'mit Last']),
      { art: 'werte', liste: [['Ventil offen', () => this.ventil ? zahl(100 * ventil(this.f)) + ' %' : 'von Hand gestellt']] }, this.regler('Marke am Lineal', 'marke', 0, 90, 1, 'mm'), this.wahl('Bild', 'mit', ['im Raum', 'Kamera dreht mit']), this.wahl('Blick', 'nah', ['ganzer Aufbau', 'waagerecht auf die Hülse', 'Lichtschranke'], i => { this.nah = i; this.app.geraeteplatz.passe(true); }),
      this.eintrag(() => ({ T: this.dauer, h: this.marke, v: this.ventil, l: this.bremse })), this.tafel([['T in s', 54], ['Hub / mm', 136], ['Ventil', 214], ['Last', 292]], q => [zahl(q.T, 3), zahl(q.h), q.v ? 'Regler' : 'Hand', q.l ? 'ja' : 'nein']),
      this.bild('Hub über der Drehfrequenz', () => ({ x: [0, 6.5, 'f in Hz'], y: [0, 90, 'Hub in mm'] }), () => [{ farbe: '#ffd05a', punkte: this.liste.map(q => [1 / q.T, q.h]) }])];
  }
  get fsoll() { return this.ventil ? this.fmax * ventil(this.f) : super.fsoll; }
  get spannung() { return this.ventil ? this.fmax * ventil(this.f) / MO.jeVolt : this.stell; } // Der Regler stellt die Spannung, wie das Ventil den Dampf
  last() { return this.bremse ? 1 - RV.last : 1; }
  beginne() { this.anfang({ ventil: 0, bremse: 0, a: 0, traege: 1.3 }); }
  tipp() { return !this.an ? 'Schalte das Netzgerät ein, drehe die Spannung langsam hoch und beobachte Kugeln und Hülse.' : this.ventil ? this.liste.filter(q => q.v).length < 2 ? 'Jetzt regelt sich die Maschine selbst. Trage die Umlaufdauer ohne und mit Last ein.' : 'Vergleiche: Um wie viel Prozent sinkt die Drehfrequenz durch die Last, mit und ohne Regler?' : this.liste.length > 3 ? 'Miss die Umlaufdauer ohne und mit Last. Dann lass die Hülse das Dampfventil steuern.' : 'Stelle die Marke auf die Unterkante der Hülse und trage den Hub für mehrere Drehzahlen ein.'; }
  blick() { return this.nah === 1 ? this.sicht(this.achse(.15, .04), 0, .02, .34, .3) : this.nah === 2 ? this.gabelsicht : this.sicht(this.achse(.03, -.13), .12, .22, .98, .48); }
  aufsatz(W, T) {
    W.gruppe(reglerachse, 0, 0, 0, T.dreh); T.arme = seiten.map(v => W.gruppe(reglerarm, v * FR.r0, FR.oben, 0, T.dreh)); T.lenker = seiten.map(() => W.gruppe(s => s.kasten('chrom', .0036, FR.steg, .0022, 0, FR.steg / 2, .004).kasten('chrom', .0036, FR.steg, .0022, 0, FR.steg / 2, -.004), 0, 0, 0, T.dreh)); T.huelse = W.gruppe(s => { reglerhuelse(s); s.kasten('sdmatt', .032, .006, .01, 0, 0, 0); }, 0, 0, 0, T.dreh); T.feder = W.gruppe(s => s.dazu('metall', new THREE.TubeGeometry(wendel, 480, .0007, 5), 0, 0, 0), 0, 0, 0, T.dreh);
  }
  wirke(dt) { const z = reglerwinkel(this.f), alt = this.a; this.a += (z - this.a) * (1 - Math.exp(-dt * 6)); return abs(alt - this.a) > 1e-5; }
  male(T) { const a = this.a, y = FR.oben - 2 * FR.steg * cos(a); T.arme.forEach((n, i) => { n.rotation.z = (i ? 1 : -1) * a; }); T.lenker.forEach((n, i) => { n.position.set((i ? 1 : -1) * FR.r0, y, 0); n.rotation.z = (i ? -1 : 1) * a; }); T.huelse.position.y = y; T.feder.position.y = y + .012; T.feder.scale.y = max(.004, FR.oben - .009 - y - .012); }
}
// ---------------------------------------------------------------- Metallreifen: Abplattung der Erde
motorplatz('reifenplatz');
export class Metallreifen extends Drehaufbau {
  titel = 'Abplattung der Erde'; fmax = 8; ton = 34;
  wissen = '<li><b>Was passiert?</b> · Jedes Stück des Reifens braucht eine Kraft zur Achse hin. Am „Äquator“ ist der Kreis am größten, dort muss sich der Stahl am stärksten verformen, um diese Kraft aufzubringen. Der Reifen wird breiter und niedriger.</li><li><b>Die Erde</b> · Ihr Durchmesser beträgt am Äquator 12 756 km, von Pol zu Pol 12 714 km. Das sind nur 42 km Unterschied, etwa 1 : 300.</li><li><b>Jupiter</b> · Er dreht sich in knapp zehn Stunden einmal um sich selbst und besteht vor allem aus Gas. Seine Abplattung von 1 : 15 sieht man schon im Fernrohr.</li><li><b>Sicherheit</b> · Der Reifen dehnt sich seitlich aus. Abstand halten und erst anfassen, wenn er steht.</li>';
  constructor(app) {
    super(); this.richteDreh(app, { name: 'Metallreifen am Experimentiermotor', kurz: 'Metallreifen', modell: 'reifenplatz', platz: [6.56, 22.55], teile: teil('metallreifen', 'reifachse'), u: ['metallreifen'], hoch: .5 });
    this.felder = [...this.motorfelder, this.wahl('Bild', 'mit', ['im Raum', 'Kamera dreht mit']), this.wahl('Blick', 'nah', ['ganzer Aufbau', 'nur die Reifen', 'Lichtschranke'], i => { this.nah = i; this.app.geraeteplatz.passe(true); }),
      { art: 'bild', name: 'Foto der Reifen vor einem Zentimeterraster', b: 340, h: 280, zeichne: (g, b, h) => this.foto(g, b, h) }, this.eintrag(() => { const { a, b } = this.form; return { T: this.dauer, a: round(a * 2000) / 10, b: round(b * 2000) / 10 }; }), this.tafel([['T in s', 60], ['Breite / cm', 160], ['Höhe / cm', 270]], q => [zahl(q.T, 3), zahl(q.a, 1), zahl(q.b, 1)]),
      this.bild('Breite und Höhe über der Drehfrequenz', () => ({ x: [0, 8.5, 'f in Hz'], y: [16, 26, 'Durchmesser in cm'] }), () => [{ farbe: '#ffd05a', punkte: this.liste.map(q => [1 / q.T, q.a]) }, { farbe: '#7fc4ff', punkte: this.liste.map(q => [1 / q.T, q.b]) }])];
  }
  beginne() { this.anfang({ stell: 0 }); this.form = ellipse(0, MR.R); }
  tipp() { return !this.an ? 'In Ruhe sind die Reifen kreisrund. Schalte das Netzgerät ein.' : this.stell < 3 ? 'Drehe die Spannung langsam hoch.' : this.liste.length > 3 ? 'Berechne den Unterschied zwischen Breite und Höhe. Verdoppelt er sich, wenn sich die Drehfrequenz verdoppelt?' : 'Lies am Raster Breite und Höhe ab und trage sie ein. Wiederhole das bei anderen Drehzahlen.'; }
  blick() { return this.nah === 1 ? this.sicht(this.achse(.14), 0, .1, .4, .34) : this.nah === 2 ? this.gabelsicht : this.sicht(this.achse(.03, -.13), .12, .22, .98, .48); }
  aufsatz(W, T) { W.gruppe(reifachse, 0, 0, 0, T.dreh); T.reifen = [0, PI / 2].map(w => { const G = new THREE.Group(); G.rotation.y = w; T.dreh.add(G); return W.gruppe(reifband, 0, 0, 0, G); }); T.ringe = W.gruppe(s => s.zyl('chrom', .006, .006, 0, 0, 0, { n: 22 }), 0, 0, 0, T.dreh); }
  wirke() { const alt = this.form.b; this.form = ellipse(abplattung(this.f), MR.R); return abs(alt - this.form.b) > 1e-6; }
  male(T) { const { a, b } = this.form; T.reifen.forEach(n => { n.position.y = MR.y + b; n.scale.set(a / MR.R, b / MR.R, 1); }); T.ringe.position.y = MR.y + 2 * b; }
  foto(g, b, h) {
    const m = 9.6 * 100, X = b / 2, Y = h - 24, { a, b: c } = this.form; g.fillStyle = '#f3f1ea'; g.fillRect(0, 0, b, h); for (let i = -16; i <= 16; i++) { g.strokeStyle = i % 5 ? '#d5dbe0' : '#93a5b3'; g.lineWidth = i % 5 ? .7 : 1.2; strich(g, X + i * m / 100, 6, X + i * m / 100, Y); if (i % 5 === 0) schrift(g, String(abs(i)), X + i * m / 100, Y + 11, 11, '#3b4b58', 600); }
    for (let i = 0; i <= 25; i++) { g.strokeStyle = i % 5 ? '#d5dbe0' : '#93a5b3'; g.lineWidth = i % 5 ? .7 : 1.2; strich(g, X - 16 * m / 100, Y - i * m / 100, X + 16 * m / 100, Y - i * m / 100); if (i % 5 === 0) schrift(g, String(i), 8, Y - i * m / 100, 11, '#3b4b58', 600); }
    g.strokeStyle = '#8d9298'; g.lineWidth = 3; strich(g, X, Y + 4, X, Y - .25 * m); g.strokeStyle = '#55504a'; g.lineWidth = 5; g.beginPath(); g.ellipse(X, Y - c * m, a * m, c * m, 0, 0, 7); g.stroke(); schrift(g, 'cm', b - 14, Y + 11, 11, '#3b4b58', 600);
  }
}
// ---------------------------------------------------------------- Zwei Kugeln auf einer Stange
motorplatz('kugelpaarplatz', { zaehlt: true });
const LAGE = ['bleiben liegen', 'nach links', 'nach rechts'];
export class Kugelpaar extends Drehaufbau {
  titel = 'Zwei Kugeln auf einer Stange'; fmax = 4;
  wissen = '<li><b>Das Gerät</b> · Zwei durchbohrte Kugeln mit verschiedener Masse gleiten auf einer Stange. Ein Faden verbindet sie.</li><li><b>Gleichgewicht</b> · Der Faden zieht beide Kugeln mit derselben Kraft zur Achse. Das reicht nur dann für beide Kreisbewegungen, wenn <i>m</i>₁ · <i>r</i>₁ = <i>m</i>₂ · <i>r</i>₂ ist. Die Drehfrequenz spielt dabei keine Rolle.</li><li><b>Schwerpunkt</b> · Genau dann liegt der gemeinsame Schwerpunkt auf der Achse.</li><li><b>Labil</b> · Liegt der Schwerpunkt ein wenig daneben, wandert das Paar immer schneller nach dieser Seite, bis eine Kugel anschlägt.</li><li><b>Erde und Mond</b> · Auch sie kreisen um ihren gemeinsamen Schwerpunkt. Er liegt noch in der Erde, etwa 4700 km vom Erdmittelpunkt entfernt.</li>';
  constructor(app) {
    super(); this.richteDreh(app, { name: 'Fliehkraftrahmen mit zwei Kugeln', kurz: 'Fliehkraftrahmen', modell: 'kugelpaarplatz', platz: [5.25, 22.55], teile: teil('fliehkraftrahmen'), u: ['fliehkraftrahmen'], hoch: .4 });
    this.felder = [{ ...this.regler('Abstand der kleinen Kugel von der Achse', 'lage', 30, 100, 1, 'mm', 0, v => { this.lage = v; this.lege(); }), fest: () => this.f > 0 || !this.faden }, { art: 'werte', liste: [['Abstand der großen Kugel', () => this.faden ? zahl(110 - this.lage) + ' mm' : '–'], ['Masse der kleinen Kugel', () => this.gewogen ? '25 g' : '?'], ['Masse der großen Kugel', () => this.gewogen ? '58 g' : '?']] },
      ...this.motorfelder, tasten(knopf('Kugeln wiegen', () => { this.gewogen = true; }, false, () => this.gewogen || this.f > 0), knopf('Kugeln zurücklegen', () => this.lege(), false, () => this.f > 0 || !this.fort)), { ...this.wahl('Verbindung', 'fadenlos', ['mit Faden', 'ohne Faden'], i => { this.fadenlos = i; this.faden = !i; this.lege(); }), fest: () => this.f > 0 },
      this.wahl('Bild', 'mit', ['im Raum', 'Kamera dreht mit']), this.wahl('Blick', 'nah', ['ganzer Aufbau', 'Kugeln von oben'], i => { this.nah = i; this.app.geraeteplatz.passe(true); }), this.eintrag(() => ({ r: this.lage, e: this.ergebnis, f: this.fgross })), this.tafel([['r klein / mm', 60], ['r groß / mm', 160], ['Kugeln', 270]], q => [zahl(q.r), zahl(110 - q.r), LAGE[q.e]])];
  }
  gesperrt() { return this.fort; }
  beginne() { this.anfang({ stell: 0, lage: 55, gewogen: false, fadenlos: 0, faden: true, fgross: 0, traege: 1.6 }); this.lege(); }
  lege() { this.q = { x: this.lage / 1000, v: 0, an: false }; this.y = KP.faden - this.lage / 1000; this.vy = 0; this.fort = false; this.fgross = 0; this.stelleAlles(); }
  get ergebnis() { return !this.fort ? 0 : this.q.x > KP.faden / 2 + .02 ? 1 : 2; }
  messbar() { return this.faden && (this.fort || (this.fgross > 2.5)); }
  tipp() { return !this.faden ? 'Ohne Faden zieht nichts die Kugeln zur Achse. Was passiert schon bei langsamer Drehung?' : this.fort ? 'Eine Kugel hat die andere mitgezogen. Trage ein, schalte aus, lege die Kugeln zurück und ändere den Abstand.' : !this.an ? this.liste.length > 2 ? 'In welcher Richtung musst du suchen? Wiege die Kugeln und rechne nach.' : 'Lege die Kugeln fest und schalte ein. Drehe die Spannung langsam hoch: Bleiben sie liegen?' : this.fgross > 2.5 ? 'Sie halten auch bei schneller Drehung. Trage den Abstand ein und vergleiche m · r für beide Kugeln.' : 'Erhöhe die Spannung, bis die Schranke weniger als 0,4 s für eine Umdrehung anzeigt.'; }
  blick() { return this.nah ? this.sicht(this.achse(.03), 0, 1.2, .4, .22) : this.sicht(this.achse(-.02, -.13), .12, .34, .98, .42); }
  aufsatz(W, T) { W.gruppe(kugelrahmen, 0, 0, 0, T.dreh); T.kugeln = [0, 1].map(i => W.gruppe(s => drehkugel(s, i), 0, KR.y, 0, T.dreh)); T.faden = W.gruppe(s => s.zyl('nylon', .0006, 1, 0, 0, 0, { ...quer, n: 6 }), 0, KR.y + .0035, 0, T.dreh); }
  wirke(dt) {
    this.fgross = max(this.fgross, this.f); if (this.fort) return false; if (this.faden) { kugelpaar(this.q, dt, this.f); this.y = KP.faden - this.q.x; if (this.q.an) { this.fort = true; Ton.riegel(); } return this.q.v !== 0; }
    const w2 = (zp * this.f) ** 2; if (w2 * .03 < KP.mu * 9.81 && !this.q.v) return false; for (const [k, v, R] of [['x', 'v', KP.halb - KP.r[0]], ['y', 'vy', KP.halb - KP.r[1]]]) { const o = k === 'x' ? this.q : this; o[v] += (w2 * o[k] - KP.mu * 9.81) * dt; o[k] = min(R, o[k] + o[v] * dt); if (o[k] >= R && o[v]) { o[v] = 0; Ton.riegel(); } } if (this.q.x >= KP.halb - KP.r[0] && this.y >= KP.halb - KP.r[1]) this.fort = true; return true;
  }
  male(T) { const x = -this.q.x, y = this.y; T.kugeln[0].position.x = x; T.kugeln[1].position.x = y; T.faden.visible = this.faden; T.faden.scale.x = max(.001, y - x); T.faden.position.x = (x + y) / 2; }
}
// ---------------------------------------------------------------- Rotierendes Pendel (Foucault)
motorplatz('rotpendelplatz'); const BL = 768, SR = .094, AUF = RP.y + RP.h - .012;
export class Rotpendel extends Drehaufbau {
  titel = 'Rotierendes Pendel'; fmax = .9; ton = 22;
  wissen = '<li><b>Was sieht man?</b> · Der Bügel mit dem Teller dreht sich unter dem Pendel weg. Die Schwingungsebene selbst bleibt im Raum stehen, denn quer zu ihr wirkt keine Kraft auf die Kugel.</li><li><b>Mitbewegt</b> · Wer auf dem Teller sitzt, sieht das Gegenteil: Für ihn dreht sich die Schwingungsebene, und zwar genauso schnell wie der Teller, nur andersherum. Auf dem Papier entsteht eine Rosette.</li><li><b>Foucault 1851</b> · In Paris hängte Léon Foucault eine Kugel an ein 67 m langes Seil. Die Zuschauer sahen, wie sich die Ebene langsam drehte: der erste Nachweis der Erddrehung ohne Blick zum Himmel.</li><li><b>Auf der Erde</b> · Am Pol dauert eine volle Drehung knapp 24 Stunden, am Äquator dreht sich die Ebene gar nicht. Dazwischen gilt <i>T</i> = 24 h / sin <i>φ</i>, bei 52° nördlicher Breite sind das gut 30 Stunden.</li>';
  constructor(app) {
    super(); this.richteDreh(app, { name: 'Rotierendes Pendel am Experimentiermotor', kurz: 'Rotierendes Pendel', modell: 'rotpendelplatz', platz: [5.25, 22.55], teile: teil('rotpendel'), u: ['rotpendel'], hoch: .5 });
    this.felder = [tasten(knopf('Pendel anstoßen', () => this.stosse(), true), knopf('Neues Papier', () => this.papier())), ...this.motorfelder, this.wahl('Beobachter', 'mit', ['steht im Raum', 'dreht sich mit dem Teller']), this.wahl('Spur', 'spur', ['aus', 'aufzeichnen'], i => { this.spur = i; this.letztp = null; }), this.wahl('Blick', 'nah', ['schräg', 'von oben', 'Lichtschranke'], i => { this.nah = i; this.app.geraeteplatz.passe(true); }),
      tasten(knopf(() => this.uhr.text(), () => this.uhr.druecke())), { art: 'werte', liste: [['Stoppuhr', () => zahl(this.uhr.t, 1) + ' s']] }];
  }
  beginne() { this.anfang({ stell: 0, spur: 1, q: { x: 0, z: 0, vx: 0, vz: 0 }, letztp: null, uhr: new Handuhr() }); this.neuesPapier = true; }
  stosse() { Object.assign(this.q, { x: -.07, z: 0, vx: 0, vz: 0 }); this.letztp = null; Ton.riegel(); }
  papier() { this.neuesPapier = true; this.letztp = null; this.key = null; }
  get schwingt() { return hypot(this.q.x, this.q.z) + .14 * hypot(this.q.vx, this.q.vz) > .004; }
  tipp() { return !this.schwingt ? 'Lass das Pendel zuerst bei stehendem Teller schwingen.' : !this.an ? 'Schalte das Netzgerät ein. Schon bei gut 0,3 V dreht sich der Teller langsam. Dreht sich die Schwingungsebene mit?' : !this.mit ? 'Schau von oben. Bleibt das Pendel in seiner Ebene? Wechsle dann den Beobachter.' : 'Stoppe, wie lange die Ebene für eine volle Drehung braucht, und vergleiche mit der Umlaufdauer an der Gabellichtschranke.'; }
  blick() { return this.nah === 1 ? this.sicht(this.achse(RP.y), 0, 1.5, .36, .26) : this.nah === 2 ? this.gabelsicht : this.sicht(this.achse(.1), .15, .5, .5, .36); }
  aufsatz(W, T, g) {
    W.gruppe(pendelrahmen, 0, 0, 0, T.dreh); const tex = leinwand(BL, BL, () => {}); tex.anisotropy = 8; T.blatt = W.eben(new THREE.CircleGeometry(SR, 72), leuchten({ map: tex, toneMapped: true, transparent: false, depthWrite: true }), 0, RP.y + .0062, 0, T.dreh); T.blatt.rotation.x = -PI / 2; T.g = tex.image.getContext('2d'); T.tex = tex;
    T.raum = new THREE.Group(); T.raum.position.set(0, AN.y, AN.z); g.add(T.raum); T.pendel = W.gruppe(s => { s.zyl('nylon', .0006, RP.l, 0, -RP.l / 2, 0, { n: 6 }); kugel(s, 'sdrot', .009, 0, -RP.l, 0, 28); s.zyl('schwarz', .0015, .008, 0, -RP.l - .011, 0, { r2: .003, n: 10 }); }, 0, AUF, 0, T.raum);
  }
  wirke(dt) {
    this.uhr.schritt(dt); const T = this.T; if (this.neuesPapier && T?.g) { this.neuesPapier = false; const g = T.g, m = BL / 2; g.fillStyle = '#f6f4ec'; g.fillRect(0, 0, BL, BL); g.lineWidth = 2; for (let i = 0; i < 36; i++) { const a = i * PI / 18; g.strokeStyle = i % 9 ? '#b7bec4' : '#4c5a66'; g.beginPath(); g.moveTo(m + cos(a) * m * .9, m + sin(a) * m * .9); g.lineTo(m + cos(a) * m * .97, m + sin(a) * m * .97); g.stroke(); } g.strokeStyle = '#c9ced2'; strich(g, m - 12, m, m + 12, m); strich(g, m, m - 12, m, m + 12); T.tex.needsUpdate = true; }
    if (!this.schwingt) { if (this.q.x) Object.assign(this.q, { x: 0, z: 0, vx: 0, vz: 0 }); return this.uhr.an; } const n = max(1, Math.ceil(dt / .012)), w1 = this.w, w0 = w1 - zp * this.f * dt; for (let i = 1; i <= n; i++) { pendel(this.q, dt / n, RP.l); if (!this.spur || !T?.g) continue; const w = w0 + (w1 - w0) * i / n, c = cos(w), s = sin(w), p = [(this.q.x * c - this.q.z * s) / SR * BL / 2 + BL / 2, (this.q.x * s + this.q.z * c) / SR * BL / 2 + BL / 2]; if (this.letztp) { T.g.strokeStyle = '#1f4fa8'; T.g.lineWidth = 3.4; T.g.lineCap = 'round'; strich(T.g, ...this.letztp, ...p); T.tex.needsUpdate = true; } this.letztp = p; } return true;
  }
  male(T) { const { x, z } = this.q; T.raum.rotation.y = this.mit ? .4 - this.w : 0; T.pendel.rotation.set(-z / RP.l, 0, x / RP.l); }
}
