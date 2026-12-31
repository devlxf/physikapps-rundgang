import * as THREE from 'three';
import * as lehr from './lehrmittel.js';
import { MODELLE } from './modelle.js';
import { lage } from './mechanikteile.js';
import { vc150 } from './vc150.js';
import { Messplatz, display, knopf, tasten } from './messgeraete.js';
import { werkbank, zahl, klemm, leuchten } from './versuchsaufbau.js';
import { tabelle } from './bodenplatz.js';
import { diagramm } from './diagramm.js';
import { grundplatte, zentrale, schiene, reiter, horn, kopf, dreieck, blende, blendenhalter, schaumblock } from './webauteile.js';
import { WE } from './schrankoptikversuche.js';
import { ultraschall } from './wellenoptik.js';

const { PI, sin, cos } = Math, rad = PI / 180;
const AX = -.078, ZX = .37, MX = .504, Z = .116;
const auswahl = ['ohne', 'Sender', 'Empfänger', 'beide'], stoff = ['frei', 'Block', 'Echo 50°', 'Echo 70°'];
const farben = ['#56b7e0', '#fdc300', '#48ae83', '#ff8196'];
MODELLE.weplatz = { baue(s) {
  lage(s, [AX], [], grundplatte); lage(s, [ZX, 0, Z], [], zentrale);
  lage(s, [MX, 0, Z], [], q => vc150(q, 1));
  for (const v of [-1, 1]) {
    const x = ZX + v * .02, X = MX + (v > 0 ? .018 : -.002), z = Z + (v > 0 ? .043 : .054), m = v > 0 ? 'rot' : 'blau';
    s.zyl(m, .0056, .024, x, .046, Z + .026).zyl(m, .0056, .024, X, .05, z)
      .rohr(m, [[x,.056,Z+.026],[x,.064,Z+.045],[x+.03,.008,.256+v*.025],[X-.008,.01,.253],[X,.066,z+.014],[X,.061,z]], .0021, 8);
  }
}, schatten: [.25] };

// Mit der Schiene wandert auch das Kabel. Nur bei einer Änderung wird sein Verlauf neu berechnet.
function anschluss(W, i) {
  const x = ZX + (i - 1) * .022, z = Z - .088;
  const stecker = W.gruppe(s => s.zyl('schwarz', .005, .019, x, .018, z + .009, { rx: PI / 2 }));
  const netz = W.eben(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: '#222027' }));
  return (p, an) => {
    netz.visible = stecker.visible = an; if (!an) return;
    const a = p.localToWorld(new THREE.Vector3(-.03, .163, 0)); W.g.worldToLocal(a);
    const weg = [a, new THREE.Vector3(a.x - .02, .108, a.z - .028), new THREE.Vector3(a.x, .013, -.16 - i * .028),
      new THREE.Vector3(.2 + .03 * i, .005, -.14 - .042 * i), new THREE.Vector3(x, .006, -.06), new THREE.Vector3(x, .018, z)];
    const kurve = new THREE.CatmullRomCurve3(weg), punkt = kurve.getPoint.bind(kurve);
    kurve.getPoint = (t, ziel) => { const p = punkt(t, ziel); p.y = Math.max(.002, p.y); return p; };
    netz.geometry.dispose(); netz.geometry = new THREE.TubeGeometry(kurve, 48, .00145, 6);
  };
}
export class Wellenkoffer extends Messplatz {
  titel = 'MEKRUPHY · Ultraschall';
  wissen = '<li>Die beiden Sender arbeiten synchron bei 41 kHz. Die dritte Buchse nimmt das Empfangssignal auf. Die Gleichspannung am Analogausgang folgt der Amplitude.</li><li>Stufe I ist empfindlicher. Für starke Signale dämpft Stufe II den Ausgang. Vergleiche Messungen stets bei gleicher Stufe.</li><li>Die Kennlinien sind Modellwerte. Die LEDs zeigen den Betrieb der Ausgänge und das Empfangssignal.</li>';
  constructor(app) {
    super();
    const mein = t => (t.kiste || t).modell === 'wekoffer';
    this.richteEin(app, { name: 'Wellenkoffer mit VC150', kurz: 'Wellenversuch', modell: 'weplatz',
      mass: [1.09,.22,.635], stamm: ['A316',2.86,21.4], teile: mein, einzeln: () => false });
    this.koffer = lehr.teile.filter(t => t.modell === 'wekoffer').sort((a,b) => a.extra.nr - b.extra.nr);
    this.t.u = ['we']; this.t.griffmass = [1.08,.22,.61]; this.beginne();
  }
  verbinde() {} zieheKabel() { return false; } // Batteriebetrieb
  baueAuf(q) {
    const gewaehlt = q?.kiste || q;
    if (this.frei && this.steht && gewaehlt && this.einzeln[0] !== gewaehlt) {
      // Bei einem Wechsel des Kastens den bisherigen Satz vollständig zurücklegen.
      const alt = this.einzeln.splice(0, 1 + this.einzeln[0].inhalt.length, gewaehlt, ...gewaehlt.inhalt);
      lehr.verwende(alt, false); lehr.verwende([gewaehlt, ...gewaehlt.inhalt], true);
    }
    if (!this.t.draussen) {
      this.entnimm(gewaehlt);
    }
    return super.baueAuf(q);
  }
  entnimm(gewaehlt) {
      const k = gewaehlt || this.koffer.find(t => !t.draussen && !t.fort) || this.koffer[0];
      this.einzeln = [k, ...k.inhalt];
      const meter = lehr.teile.find(t => t.modell === 'vc150' && !t.fort && !t.draussen);
      if (meter) this.einzeln.push(meter);
  }
  beginne() { this.waehle(1, false); }
  waehle(nr, neu = true) {
    const linear = [6,12,13].includes(nr), min = nr === 6 ? 155 : nr === 12 ? 22 : nr === 13 ? -15 : nr === 3 ? -80 : nr === 8 ? 0 : nr === 5 ? -15 : -80;
    const max = nr === 6 ? 245 : nr === 12 ? 66 : nr === 13 || nr === 5 ? 15 : nr === 3 ? -4 : nr === 8 ? 60 : 80;
    Object.assign(this, { nr, v: WE[nr - 1], stufe: 1, winkel: nr === 3 ? -15 : 0, alpha: 30, horn: nr === 2 ? 1 : nr === 3 || nr === 4 || nr === 5 ? 3 : [9,10,11].includes(nr) ? 1 : 0,
      pos: nr === 6 ? 215 : nr === 12 ? 25 : 0, sender: nr === 12 ? 200 : 250, schaum: 0, an: false, spiegel: true, waerme: 0, zeit: 0, nah: 0, liste: [], alt: '', seite: 0, min, max });
    this.felder = [
      { art: 'liste', name: 'Versuch', gruppen: [['MEKRUPHY', WE.map((v, i) => [i + 1, v.titel])]], lies: () => String(this.nr), stelle: i => this.waehle(+i) },
      this.wahl('Zentralgerät', 'stufe', ['Aus','I','II']),
      ...(nr === 2 ? [this.wahl('Parabolaufsatz', 'horn', auswahl, i => { this.stufe = 0; this.horn = i; })] : []),
      ...(nr === 3 ? [this.regler('Einfallswinkel', 'alpha', 10, 70, 10, '°')] : []),
      ...(nr === 4 ? [this.wahl('Schaumstoff', 'schaum', stoff)] : []),
      ...(nr === 5 ? [tasten(this.schalterLicht(), knopf(() => this.schaum ? 'Stahlplatte abheben' : 'Stahlplatte aufsetzen', () => { this.schaum ^= 1; }))] : []),
      ...(nr === 8 ? [tasten(knopf(() => this.spiegel ? 'Spiegel abnehmen' : 'Spiegel einsetzen', () => { this.spiegel = !this.spiegel; }))] : []),
      ...(nr === 4 ? [] : [this.regler(nr === 6 ? 'Sender 2' : linear ? 'Empfänger auf B' : 'Empfängerwinkel', linear ? 'pos' : 'winkel', min, max, linear ? .1 : .5, linear ? 'mm' : '°', 1)]),
      ...(nr >= 12 ? [this.regler('Sender fein', 'sender', this.sender - 6, this.sender + 6, .1, 'mm', 1)] : []),
      { art: 'werte', liste: [['VC150 · U⎓', () => this.anzeige()]] },
      tasten(knopf('Messwert eintragen', () => this.merke(), true, () => !this.stufe), knopf('Löschen', () => { this.liste = []; this.seite = 0; })),
      this.wahl('Blick', 'nah', ['Aufbau','von oben','VC150','seitlich'], i => { this.nah = i; this.app.geraeteplatz.passe(true); }),
      { art: 'bild', name: 'Empfangsspannung', b: 340, h: 175, wenn: () => this.liste.length > 1 && nr !== 4,
        zeichne: (g,b,h) => diagramm(g,b,h, { x: [min,max,linear ? 'Position in mm' : 'Winkel in °'], y: [0,Math.max(1,...this.liste.map(q => q.u)) * 1.1,'U in mV'] },
          farben.map((farbe, i) => ({ farbe, punkte: this.liste.filter(q => q.f === i).map(q => [q.x,q.u]), r: 3 }))) },
      { art: 'bild', name: 'Messwerte', b: 340, h: 193, wenn: () => this.liste.length > 0,
        zeichne: (g,b,h) => tabelle(g,b,h, [['Reihe',70],[linear ? 'x / mm' : 'α / °',179],['U / mV',259],['Stufe',314]], this.liste.slice(8*this.seite,8*this.seite+8).map(q => [q.name,nr === 4 ? '–' : zahl(q.x,1),zahl(q.u),q.stufe])) },
      { ...tasten(knopf('Zurück', () => this.seite--, false, () => !this.seite), knopf('Weiter', () => this.seite++, false, () => (this.seite+1)*8 >= this.liste.length)), wenn: () => this.liste.length > 8 }
    ];
    if (neu) { this.aktualisiere(0); this.app.geraeteplatz.neu(true); }
  }
  schalterLicht() { return knopf(() => this.an ? 'Teelichter löschen' : 'Teelichter anzünden', () => { this.an = !this.an; }); }
  get u() { return this.nr === 8 && !this.spiegel ? (this.stufe ? .35 * Math.exp(-((this.winkel / 50) ** 2)) / (this.stufe === 2 ? 3 : 1) : 0) : ultraschall(this); }
  anzeige() { return zahl(this.u, 3) + ' V'; }
  merke() {
    const n = this.nr, f = n === 2 ? this.horn : n === 4 ? this.schaum : n === 5 ? +this.an + this.schaum : n === 8 ? +this.spiegel : 0;
    const name = n === 2 ? auswahl[f] : n === 3 ? 'α = ' + this.alpha + '°' : n === 4 ? stoff[f] : n === 5 ? !this.an ? 'kalt' : this.schaum ? 'Stahl' : 'offen' : n === 8 ? f ? 'Spiegel' : 'frei' : n >= 12 ? zahl(this.sender,1) + ' mm' : 'WE ' + n;
    this.liste.push({ x: n === 6 || n >= 12 ? this.pos : this.winkel, name, f, u: Math.round(this.u * 1000), stufe: this.stufe === 1 ? 'I' : 'II' });
    this.seite = Math.floor((this.liste.length-1)/8);
  }
  tipp() { return !this.stufe ? 'Wähle am Zentralgerät Stufe I oder II.' : this.nr === 2 ? 'Blau ohne Aufsatz, Gelb am Sender, Grün am Empfänger, Rosa an beiden Köpfen.' : this.v.frage; }
  blick() {
    const w = this.t.ort.g;
    return this.nah === 3 ? { mitte:this.welt(AX,.118,0),w,a:1.04,b:.42,breite:.75,hoch:.45,von:.33 } :
      this.nah === 2 ? { mitte: this.welt(.44,.03,Z), w,a:0,b:1.42,breite:.29,hoch:.21,von:.18 } :
      { mitte: this.welt(.043,.079,0), w,a:0,b:this.nah ? 1.56 : 1.04,breite:1.12,hoch:.72,von:.43 };
  }
  baueTeile(g,k,raum) {
    const W = werkbank(g,k,raum), T = this.T = {};
    T.meter = display(W,MX,.0367,Z-.05,.055,.019,false,-PI/2);
    T.led = [-1,0,1].map(v => {
      const lampe = new THREE.Group(); g.add(lampe); lampe.position.set(ZX+v*.022,.0335,Z-.043);
      W.eben(new THREE.CircleGeometry(.0036,16),leuchten({color:'#96ff86'}),0,0,0,lampe).rotation.x=-PI/2;
      W.punkt(.029,'#37ff55',0,.001,0,lampe).renderOrder=6;
      return lampe;
    });
    T.zeiger = W.gruppe(s => s.kasten('papier', .006,.001,.001, .003,0,0), ZX,.038,Z-.008);
    this.griff(g,[.08,.05,.14],[ZX,.026,Z],() => 'Zentralgerät umschalten',() => { this.stufe = (this.stufe+1)%3; });
    T.schienen = [0,1,2].map(i => W.gruppe(s => {
      schiene(s, i === 2);
      if (i !== 2) s.zyl('rot',.007,.006,0,.008,0,{n:10}).zyl('chrom',.002,.01,0,.01,0);
    }));
    T.koepfe = [0,1,2].map(i => {
      const p = W.gruppe(s => kopf(s, i === 2)), fuss = W.gruppe(s=>reiter(s,i!==2)), trichter = W.gruppe(horn,.022,.163,0,p);
      this.ziehgriff(p,[.062,.17,.036],[0,.09,0],() => 'Messposition verschieben', {
        wenn: () => this.nr !== 4 && (this.nr === 6 ? i === 1 : i === 2),
        entlang: () => this.nr === 6 ? [-1,0,0] : this.nr >= 12 ? [1,0,0] : [-sin(this.winkel*rad),0,cos(this.winkel*rad)],
        beginn: () => this.nr === 6 || this.nr >= 12 ? this.pos : this.winkel,
        zieh: (d, v) => { const linear = this.nr === 6 || this.nr >= 12, step = linear ? .1 : .5;
          this[linear ? 'pos' : 'winkel'] = klemm(Math.round((v + d * (linear ? 1000 : 1 / (.25 * rad))) / step) * step,this.min,this.max); }
      });
      return { p,fuss,trichter,kabel:anschluss(W,i) };
    });
    T.blenden = [0,10,11].map(n => W.gruppe(s => { blendenhalter(s); lage(s,[0,.02,0],[],q => blende(q,n)); }));
    T.schaum = W.gruppe(schaumblock);
    T.adapter = W.gruppe(s=>s.zyl('metall',.005,.036,0,.018,0),AX-.15,.017,0);
    T.tisch = W.gruppe(s => dreieck(s,false,true),AX,.016,0);
    T.stahl = W.gruppe(s => dreieck(s,true,true),AX,.099,0);
    T.kerzen = W.gruppe(s => {
      for (let i=0;i<3;i++) for (let j=0;j<=i;j++) {
        const x=(j-i/2)*.041,z=.04-i*.036;
        s.zyl('alu',.019,.015,x,.008,z,{n:26}).zyl('papier',.018,.002,x,.016,z,{n:26}).zyl('schwarz',.0009,.006,x,.019,z);
      }
    },AX,.099,0);
    T.feuer = W.gruppe(s => { for(let i=0;i<3;i++) for(let j=0;j<=i;j++) s.zyl('gelb',.004,.016,(j-i/2)*.041,.029,.04-i*.036,{r2:.0003}); },AX,.099,0);
    this.alt = ''; this.aktualisiere(0);
  }
  stelle() {
    const T=this.T, n=this.nr, a=this.winkel*rad, b=this.alpha*rad, echo=n===4 && this.schaum>=2;
    const quer=[1,2,7,8].includes(n), stehend=n>=12;
    const arm=(i,x,z,w) => {
      const s=T.schienen[i]; s.visible=true; s.position.set(AX+x,.009+.005*i,z); s.rotation.y=-w;
    };
    T.schienen.forEach(s => s.visible=false); T.adapter.visible=false;
    const setze=(i,x,z,w,aufsatz) => {
      const {p,fuss,trichter,kabel}=T.koepfe[i];
      p.visible=fuss.visible=true; trichter.visible=!!aufsatz;
      const kurz = quer && i!==2, seitlich = stehend && i===2;
      p.position.set(AX+x,.022,z); p.rotation.y=-w;
      fuss.position.set(AX+x,kurz || seitlich ? .021 : .012,seitlich ? z-.022 : z);
      fuss.rotation.y=kurz ? -PI/2 : seitlich ? 0 : -w;
      if(n===6 && !i) { p.position.y+=.03; T.adapter.visible=true; }
      kabel(p,true);
    };
    const polar=(i,x,w,r,mit) => setze(i,x+r*cos(w),r*sin(w),w+PI,mit);
    const doppelt = [6,7,12].includes(n);
    if (!doppelt) { const q=T.koepfe[1]; q.p.visible=q.fuss.visible=false; q.kabel(q.p,false); }
    T.blenden.forEach(q=>q.visible=false);
    const platte=(i,x,z=0,w=0) => { const q=T.blenden[i]; q.visible=true; q.position.set(AX+x,.018,z); q.rotation.y=w; };
    if (n===3 || echo) {
      const ws=echo ? -(this.schaum===2 ? 50 : 70)*rad : b, we=echo ? -ws : a;
      arm(0,.05,0,ws); arm(1,.05,0,we); polar(0,.05,ws,.25,true); polar(2,.05,we,.25,true);
      if (n===3) platte(0,.05);
    } else if (stehend) {
      arm(0,.05,0,0); polar(0,.05,0,this.sender/1000,false);
      if(n===12) { arm(1,-.05,0,PI); polar(1,-.05,PI,.2,false); } else platte(0,-.05);
      const x=n===12 ? 0 : .15;
      arm(2,x,-.044,0); setze(2,x+this.pos/1000,-.022,PI/2,false);
    } else {
      arm(0,.05,0,a);
      polar(2,.05,a,n===9 ? .2 : n===10 || n===11 ? .15 : n===6 ? .2 : .25,this.horn & 2);
      if (quer) {
        arm(2,.018,0,PI/2); setze(0,.018,n===7 ? -.02 : n===8 ? .03 : 0,n===8 ? -.19 : 0,this.horn & 1);
        if(n===7) setze(1,.018,.02,0,false);
        if(n===8 && this.spiegel) platte(0,.084,0,PI/2);
      } else {
        arm(1,-.05,0,PI);
        setze(0,-.05-(n===6 ? .1 : n===10 || n===11 ? .18 : .25),0,0,this.horn & 1);
        if(n===6) setze(1,-.05-this.pos/1000,0,0,false);
        if(n>=9) platte(n-9,.05,n===9 ? .16 : 0);
      }
    }
    T.schaum.visible=n===4 && !!this.schaum; T.schaum.position.set(AX+(echo ? .033 : .178),.099,0);
    T.tisch.visible=n===4 || n===5; T.tisch.position.x=n===4 && this.schaum ? T.schaum.position.x : AX; T.kerzen.visible=n===5; T.stahl.visible=n===5 && !!this.schaum; T.feuer.visible=n===5 && this.an;
    T.zeiger.rotation.y=(1-this.stufe)*.55;
  }
  aktualisiere(dt) {
    if(!this.T) return false;
    const k=[this.nr,this.pos,this.winkel,this.alpha,this.horn,this.sender,this.schaum,this.spiegel,this.stufe,this.an].join(), neu=this.alt!==k;
    if(neu) { this.stelle(); this.alt=k; }
    this.zeit+=dt; this.waerme=klemm(this.waerme+dt*(this.an ? .42 : -.28),0,1);
    const u=this.u; this.T.meter(zahl(u,3));
    this.T.led.forEach((p,i)=>p.visible=!!this.stufe && (i<2 || u>.001));
    return neu || this.an || this.waerme>0;
  }
}
