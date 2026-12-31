import { MODELLE } from './modelle.js';
import { Laborplatz,werte,anzeige,diagramm } from './laborplatz.js';
import { knopf,tasten } from './messgeraete.js';
import { front,zahl,drehknopf } from './versuchsaufbau.js';
import { bild,seiten,quer,tief,ring,schrift } from './nachbau.js';
import { lage } from './mechanikteile.js';
import { leinwand,neueMaterialien,zufall } from './material.js';
import { bildschirm } from './lichtbank.js';
import { filter,proben,spektrum,signal } from './fluoreszenz.js';

const {PI}=Math, schritt=2*PI/3;
neueMaterialien({
  plGuss:{color:'#e4ddc9',roughness:.43},plLack:{color:'#252831',roughness:.32,metalness:.26},
  plSchild:front(676,134,'#202229',[['Leitz   WETZLAR',338,66,65,'#efede1']]),
  plName:front(880,110,'#202229',[['P L O E M O P A K',440,55,64,'#efede1']]),
  ...Object.fromEntries(filter.map(([name,,,,,f],i)=>['plFilter'+i,front(224,116,f,[[name,112,58,66]])]))
});
// Die obere und untere Aufnahme sitzen auf derselben optischen Achse.
function illuminator(s){
  s.zyl('chrom',.042,.012,0,.006,0,{n:40})
    .kasten('plGuss',.12,.068,.142,0,.046,-.024)
    .zyl('plLack',.051,.012,0,.082,0,{n:44})
    .zyl('metall',.037,.008,0,.092,0,{n:44});
  for(const d of seiten){
    s.zyl('schwarz',.012,.024,.072*d,.047,-.053,quer)
      .zyl('chrom',.008,.01,.088*d,.047,-.053,quer);
  }
  s.zyl('plLack',.033,.09,0,.048,-.131,{...tief,n:32});
  for(const z of [-.11,-.14,-.166])s.zyl('anthrazit',.037,.008,0,.048,z,{...tief,n:36});
  s.kasten('plLack',.115,.115,.118,0,.058,-.226)
    .kasten('anthrazit',.121,.092,.121,0,.058,-.226);
  for(let i=0;i<11;i++)s.kasten('schwarz',.129,.123,.004,0,.063,-.277+.01*i);
  for(const d of seiten)s.zyl('metall',.01,.018,d*.068,.058,-.237,quer);
  bild(s,'plName',.083,.011,0,.072,.0474);
}
function revolver(s){
  s.zyl('plLack',.069,.033,0,.042,0,{n:64});
  for(let i=0;i<72;i++){
    const a=PI*i/36;
    s.zyl('anthrazit',.0021,.03,.069*Math.sin(a),.042,.069*Math.cos(a));
  }
  for(let i=0;i<3;i++)lage(s,[],[0,i*schritt],q=>{
    q.kasten('schwarz',.036,.022,.005,0,.042,.071);
    bild(q,'plFilter'+i,.034,.02,0,.042,.0737);
  });
}
MODELLE.ploemo={baue:s=>{illuminator(s);revolver(s);},blick:.58,schatten:[.4]};
function stativ(s){
  s.kasten('plGuss',.212,.037,.306,0,.022,-.051)
    .kasten('plLack',.202,.008,.30,0,.005,-.051)
    .kasten('plGuss',.09,.239,.063,0,.147,-.112)
    .kasten('plGuss',.099,.044,.176,0,.246,-.059)
    .kasten('plLack',.146,.017,.127,0,.133,-.006);
  s.zyl('plLack',.037,.093,0,.087,0,{r2:.022,n:36}).zyl('chrom',.023,.014,0,.117,0);
  s.kasten('aqGlas',.082,.003,.028,0,.144,.006);
  for(const d of seiten){
    s.kasten('chrom',.006,.002,.048,.03*d,.147,-.006)
      .zyl('anthrazit',.031,.039,.061*d,.093,-.092,{...quer,n:36})
      .zyl('schwarz',.019,.024,.088*d,.093,-.092,{...quer,n:32});
    for(let i=0;i<22;i++)s.zyl('plLack',.0024,.019,.087*d,.093+.019*Math.cos(i*PI/11),-.092+.019*Math.sin(i*PI/11),quer);
  }
  s.zyl('plLack',.061,.024,0,.215,-.029,{n:42});
  for(let i=0;i<4;i++)lage(s,[0,.215,-.029],[0,i*PI/2],q=>{
    q.zyl('chrom',.014,.042,0,-.028,.029,{n:24})
      .zyl(['blau','gelb','rot','gruen'][i],.0145,.004,0,-.034,.029)
      .zyl('schwarz',.008,.007,0,-.052,.029,{n:20,r2:.013});
  });
  lage(s,[0,.265,0],[],illuminator);
  s.zyl('plGuss',.042,.043,0,.38,0,{n:36,r2:.055});
  for(const d of seiten)lage(s,[d*.031,.399,.017],[PI*.22],q=>{
    q.zyl('plGuss',.022,.052,0,.013,0,{n:32})
      .zyl('schwarz',.016,.043,0,.055,0,{n:32}).zyl('plLack',.019,.01,0,.078,0,{n:32})
      .zyl('petrol',.011,.001,0,.083,0);
    ring(q,'schwarz',.016,.003,0,.084,0,PI/2);
  });
  bild(s,'plSchild',.078,.017,0,.023,.1025);
  s.kasten('plLack',.005,.006,.019,0,.332,.062);
}
function okular(g,i,j,an){
  const [,a,b,f]=proben[j],q=an?signal(i,j):0,rand=zufall(327);
  g.fillStyle='#0a111c';g.fillRect(0,0,340,220);
  g.save();g.translate(114,110);g.beginPath();g.arc(0,0,100,0,2*PI);g.fillStyle='#020308';g.fill();g.clip();
  g.globalCompositeOperation='lighter';
  for(let k=0;k<88;k++){
    const x=208*rand()-104,y=208*rand()-104,r=3+rand()*12;
    g.save();g.translate(x,y);g.rotate(rand()*PI);g.scale(.6+rand()*.45,1);
    const l=g.createRadialGradient(0,0,0,0,0,r);
    l.addColorStop(0,f);l.addColorStop(.52,f+'82');l.addColorStop(.78,f+'db');l.addColorStop(1,f+'00');
    g.globalAlpha=q*(rand()*.55+.85);g.fillStyle=l;g.fillRect(-r,-r,2*r,2*r);g.restore();
  }
  g.restore();
  const t=(txt,y,h=12,c='#bccade')=>schrift(g,txt,274,y,h,c);
  t('FILTER',33);t(filter[i][0],56,22,filter[i][5]);t('PROBE',94);t(proben[j][0],114,18,f);
  t('SIGNAL',158);t(an?zahl(q*100,1)+' %':'aus',182,21,'#fff');
}
export class Ploemo extends Laborplatz{
  constructor(app){super(app,'ploemoplatz','Leitz Ploemopak',[2.86,20.25],[['ploemo']],'ploemopak',.5);}
  felderFuer(){
    this.probe=1;this.filter=1;
    this.wissen='<li>Exemplarische Filterkombinationen A, I 2/3 und N 2. Die Probe enthält jeweils einen Modellfarbstoff. Der Farbteiler reflektiert das Anregungslicht zum Objektiv. Das Fluoreszenzlicht läuft durch dasselbe Objektiv zurück.</li><li>Im Diagramm steht Türkis für die Absorption und Gelb für die Emission. Der farbige Bereich zeigt das Anregungsband, die helle senkrechte Linie den Beginn des Durchlasses am Sperrfilter. Der Prozentwert bezieht sich auf vollständige Absorption und Durchlass im idealisierten Modell.</li>';
    const f=()=>filter[this.filter],p=()=>proben[this.probe];
    return [tasten(this.schalter,knopf('Revolver drehen',()=>this.drehe())),this.sicht(['Aufbau','Revolver','Okularbild']),
      this.wahl('Filter','filter',filter.map(q=>q[0])),this.wahl('Probe','probe',proben.map(q=>q[0])),
      anzeige('Fluoreszierende Partikel im Okular',220,g=>okular(g,this.filter,this.probe,this.an)),
      werte(['Anregungsfilter',()=>f()[1]+'–'+f()[2]+' nm'],['Farbteiler',()=>f()[3]+' nm'],['Sperrfilter',()=> 'ab '+f()[4]+' nm'],['Emission, Maximum',()=>p()[2]+' nm']),
      anzeige('Absorption und Emission',155,g=>{
        diagramm(g,300,700,null,1,0,'relativ','λ / nm',[l=>spektrum(l,p()[1],15),l=>spektrum(l,p()[2],18)]);
        g.fillStyle=f()[5]+'44';g.fillRect(34+(f()[1]-300)*.725,22,(f()[2]-f()[1])*.725,103);
        g.fillStyle='#fff9';g.fillRect(34+(f()[4]-300)*.725,22,1,103);
      }),...this.notizen(this.v.spalten,()=>[p()[0],f()[0],p()[2],zahl(this.hell()*100,1)])];
  }
  drehe(){this.filter=(this.filter+1)%3;}
  hell(){return this.an?signal(this.filter,this.probe):0;}
  blick(){
    if(this.nah===1)return this.ausschnitt(-.19,.288,.139,.256,.171,.09,.16);
    if(this.nah===2)return this.ausschnitt(.237,.224,.014,.407,.28,0,.06);
    return this.ausschnitt(.005,.226,.007,1.116,.69,-.38,.29);
  }
  bauen(W,T){
    W.gruppe(stativ,-.19,0,.08);
    T.rad=W.gruppe(revolver,-.19,.265,.08);
    this.griff(T.rad,[.15,.048,.15],[0,.042,0],()=>'Filterrevolver drehen',()=>this.drehe());
    T.probe=W.punkt(.048,'#fff',-.19,.149,.085);
    T.licht=W.punkt(.023,'#fff',-.19,.156,.085);
    W.gruppe(s=>{
      s.kasten('plLack',.243,.014,.145,.237,.008,-.064).kasten('alu',.045,.187,.041,.237,.103,-.057)
        .kasten('plLack',.385,.259,.041,.237,.222,-.01);
      bild(s,'plSchild',.067,.014,.237,.105,.011);
      s.kasten('plGuss',.168,.085,.134,.23,.043,.144);
      drehknopf(s,.273,.045,.211,.024);
      s.kasten('anthrazit',.039,.028,.007,.19,.042,.214).kasten('rot',.032,.021,.009,.19,.044,.216);
      s.rohr('schwarz',[[-.19,.318,-.207],[-.16,.248,-.254],[-.101,.022,-.247],[.053,.009,-.187],[.111,.008,.043],[.178,.036,.077]],.003);
    });
    this.griff(W.g,[.167,.092,.14],[.23,.045,.144],()=>'Beleuchtung ein / aus',()=>this.an=!this.an);
    T.tex=leinwand(1020,660,()=>{});T.g=T.tex.image.getContext('2d');T.g.scale(3,3);
    bildschirm(W,.354,.229,.237,.228,.011,T.tex);
  }
  zeigen(T,dt){
    const delta=-schritt*this.filter-T.rad.rotation.y;
    T.rad.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*(dt?Math.min(1,dt*12):1);
    const neu=[this.filter,this.probe,this.an].join();
    if(neu===T.alt)return;
    T.alt=neu;okular(T.g,this.filter,this.probe,this.an);T.tex.needsUpdate=true;
    T.licht.visible=this.an;T.licht.material.color.set(filter[this.filter][5]);
    T.probe.visible=this.an;T.probe.material.color.set(proben[this.probe][3]);T.probe.material.opacity=this.hell();
  }
}
