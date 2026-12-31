// Ansicht wie bei der Alarmkarte. Der Brandschutzlöscher bleibt gesichert.
import * as THREE from 'three';
import { Sammler, gruppe } from './bau.js';
import { feuerloescher } from './feuerloescher.js';
import { schrift } from './nachbau.js';
import { knopf,tasten } from './messgeraete.js';
import { weich } from './versuchsaufbau.js';

const erklaerung=[
  'Im Behälter ist Löschmittel. Gasdruck befördert es durch das Steigrohr zum Ventil und durch den Schlauch.',
  'Der Schaum deckt die Oberfläche ab und trennt sie von der Luft. Das enthaltene Wasser kühlt.',
  'Diesen Feuerlöscher nur im Brandfall benutzen. Bei Feuer sofort die Lehrkraft warnen und dem Alarmplan der Schule folgen.'
];
class Brandschutz {
  titel='Wie funktioniert ein Schaumlöscher?';
  knopf='Feuerlöscher hochnehmen';
  wissen='<li>Hier siehst du einen 6-Liter-Schaumlöscher. Seine Sicherung bleibt eingesetzt.</li><li>Praktische Löschübungen gehören auf einen geeigneten Übungsplatz unter fachkundiger Anleitung.</li>';
  constructor(app,raum,z) {
    Object.assign(this,{app,raum,z,hub:0,seite:0,dreh:0});
    const ort=this.ort=new THREE.Group(), flasche=this.flasche=new THREE.Group();
    ort.position.set(8.38,.09,z);ort.rotation.y=-Math.PI/2;
    gruppe(app.welt,raum).add(ort);ort.add(flasche);
    const s=new Sammler(raum);feuerloescher(s);s.fertig(flasche);
    const griff=new THREE.Mesh(new THREE.BoxGeometry(.265,.65,.182));
    griff.visible=false;griff.position.y=.325;ort.add(griff);
    griff.userData.aktion={raeume:[raum],reichweite:2.9,geraet:this,text:()=>this.knopf,tun:()=>this.hole()};
    this.felder=[
      {art:'bild',name:'Schematischer Schnitt',b:340,h:212,zeichne:g=>this.bild(g)},
      tasten(...['Gasdruck','Schaum','Ernstfall'].map((t,i)=>knopf(t,()=>{this.seite=i;},i===2))),
      {art:'regler',name:'Löscher drehen',min:-180,max:180,stufe:5,lies:()=>this.dreh,stelle:v=>{this.dreh=v;},text:v=>v+'°'}
    ];
  }
  hole(){this.app.geraeteplatz.oeffne(this);}
  geoeffnet(){this.seite=this.dreh=0;}
  geschlossen(){this.dreh=0;}
  tipp(){return erklaerung[this.seite];}
  blick(){return {mitte:this.ort.localToWorld(new THREE.Vector3(0,.84,.29)),w:-Math.PI/2,a:.16,b:.1,breite:.62,hoch:.86,von:.7,bis:1.75};}
  bild(g){
    g.fillStyle='#f6f3eb';g.fillRect(0,0,340,212);
    const text=(s,y,c='#223344')=>schrift(g,s,151,y,14,c,600,'left');
    g.lineWidth=6;g.strokeStyle='#b7312e';g.beginPath();g.roundRect(32,34,88,157,20);g.stroke();
    g.fillStyle='#9ecedd';g.fillRect(36,87,80,89);g.fillRect(41,176,70,10);
    g.strokeStyle='#46535c';g.beginPath();g.moveTo(76,174);g.lineTo(76,23);g.lineTo(13,23);g.lineTo(13,122);g.stroke();
    g.fillStyle='#313d45';g.fillRect(65,13,51,10);
    if(this.seite===0){
      for(const x of [51,100])schrift(g,'↓',x,63,29,'#245d94',800);
      text('Gas übt Druck aus.',54);text('Das Löschmittel steigt',108);text('im Rohr zum Ventil.',131);
    }else if(this.seite===1){
      for(let i=0;i<36;i++){g.fillStyle=i%2?'#fff':'#cfe6ea';g.beginPath();g.arc(42+(i%9)*8.5,83-Math.floor(i/9)*7,5,0,7);g.fill();}
      text('Schaum deckt ab.',73);text('Wasser kühlt.',122);
    }else{
      text('Nur im Brandfall!',69,'#b7312e');text('Im Physiksaal bleibt',113);text('der Löscher gesichert.',136);
    }
  }
  schritt(dt){
    const an=this.app.geraeteplatz.geraet===this;
    if(!an&&!this.hub)return false;
    this.hub=Math.min(1,Math.max(0,this.hub+(an?1:-1)*dt*1.6));
    const u=weich(this.hub);
    this.flasche.position.set(0,.52*u,.32*u);
    this.flasche.rotation.y=this.dreh*Math.PI/180;
    return this.hub!==+an;
  }
}
export function loescherEinrichten(app){
  return app.loescher=[new Brandschutz(app,'A314',8.05),new Brandschutz(app,'A315',11.23),new Brandschutz(app,'A316',22.8)];
}
