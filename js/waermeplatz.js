import { Laborplatz,werte,anzeige,farben } from './laborplatz.js';
import { knopf,tasten } from './messgeraete.js';
import { zahl as z } from './versuchsaufbau.js';
import { WAERME,feststoffe,proben,mischung,elektrisch,abkuehlen,verdampfen,gasvolumen,kochen,kochzeit,waegung,messdichte,ausdehnung,wasser } from './thermodynamik.js';
import { aufbauten,zuleitung } from './waermeaufbau.js';
import { amNetz } from './netzanschluss.js';

const blaetter=['dewar','elektrowaerme','dewarisolierung','stickstoff','heizplatte','wasserkocher','pyknometer','dilatometer'];
const erklaerungen=[
  '150 g Wasser und das Gefäß (42 J/K) nehmen Wärme auf. Die Probe startet bei 90 °C. Der Ausgleich verläuft im Modell exponentiell.',
  'Das Netzgerät VOLTCRAFT SPS 1540PFC zeigt Spannung und Stromstärke. Zwei Heizwendeln zu je 1 Ω erwärmen Wasser und Gefäß (100 J/K). Das Modell vernachlässigt Verluste nach außen.',
  'Ein Thermoelement am Mobile-CASSY misst im Dewar, das Multimeter VC272 misst mit seinem Fühler im Glasbecher. Je 200 g Wasser, gleiche Wärmekapazität der Gefäße. Die angenommenen Wärmeleitwerte sind 0,65 W/K beim Glas und 0,085 W/K beim Dewar.',
  'Virtuelle Messung bei Normaldruck. Anfangsmasse 120 g ohne Gefäß. Der Wärmestrom ist eine Modellannahme. Gleiche Verdampfungswärme trotz verschiedener Wärmeverluste.',
  'Im Modell hat die Luft immer die Temperatur des Wasserbads. Das Gewicht des leichtgängigen Kolbens bleibt gleich. Der Druck ist konstant.',
  'Der Energiemesser in der Steckdose zeigt Stromstärke und Leistung. Die elektrische Energie ist Leistung mal Zeit. Die Simulation nimmt eine Wärmekapazität des Kochers von 240 J/K und Wärmeverluste von 3 W je Kelvin Temperaturdifferenz zum Raum an.',
  'Die Digitalwaage KERN EMB zeigt Hundertstel Gramm. Das Volumen ergibt sich aus der Wassermasse geteilt durch die Dichte des Wassers bei der gewählten Temperatur. Die Proben haben beispielhafte Dichten.',
  'Kalibrierbeispiel für 53,81 ml. Ein Millimeter entspricht 3,05 µl. Das Glas dehnt sich pro Kelvin um 27,9 Millionstel seines Volumens aus. Die Kurven beziehen sich auf 0 °C.'
];
export class Waermeplatz extends amNetz(Laborplatz) {
  constructor(app){
    super(app,'waermeplatz','Thermodynamik',[10.93,5.6],WAERME.map(v=>[...v.teile]),'dewar',.46,'A313');
  }
  waehleTeil(t){
    if(this.art===3&&this.v.teile.includes(t.modell))this.gefaess(this.v.teile.indexOf(t.modell));
    if(this.art===2&&t.modell==='samDewar'){this.dewar=t;this.reserviere();}
  }
  gefaess(j){
    this.behaelter=j;this.P=j?12:8;this.reset();this.reserviere();
  }
  reserviere(){
    if(!this.vorrat)return;
    if(this.art===3)this.teileJeArt[3]=[WAERME[3].teile[this.behaelter||0]];
    if(this.art===2){
      const alle=this.vorrat;
      this.dewar??=alle.find(t=>t.modell==='samDewar');
      this.vorrat=alle.filter(t=>t.modell!=='samDewar'||t===this.dewar);
      super.reserviere();
      this.vorrat=alle;
    }else super.reserviere();
  }
  get dauer(){
    if(this.art===5)return kochzeit(this.m,this.P);
    return [75,600,1800,600,120,0,0,this.zoom?8:25][this.art];
  }
  lese(t=this.lauf){
    switch(this.art){
      case 0:return mischung(this.m,this.probe,t);
      case 1:return elektrisch(this.U,this.m,t);
      case 2:return abkuehlen(this.raumT,t);
      case 3:return verdampfen(this.P,t);
      case 4:{const T=20+t/2;return {T,V:gasvolumen(this.V0,T)};}
      case 5:return kochen(this.m,this.P,t);
      case 6:return {...waegung(this.fuellung,this.probe,this.temp),...messdichte(this.massen,this.temp)};
      case 7:return ausdehnung(t);
    }
  }
  reset(){this.an=false;this.lauf=0;}
  felderFuer(i){
    this.t.u=[blaetter[i]];
    this.wissen='<li>'+erklaerungen[i]+'</li>';
    Object.assign(this,{lauf:0,probe:0,zoom:0,fuellung:0,massen:[],temp:20,V0:100,raumT:20,U:6,m:i===0?80:i===1?180:700,P:i===5?1800:this.behaelter?12:8});
    const a=[this.sicht(['Aufbau','Detail'])],wertefeld=(...def)=>a.push(werte(...def));
    const set=key=>v=>{this[key]=v;this.reset();};
    const r=(name,key,min,max,step,e,n=0)=>a.push(this.regler(name,key,min,max,step,e,n,set(key)));
    const lies=(label,key,n,einheit)=>[label,()=>z(this.lese()[key],n)+' '+einheit];
    const temp=lies('Temperatur','T',2,'°C');
    if(i===6){
      const eintrag=(id)=>()=>this.massen[id]==null?'–':z(this.massen[id],2)+' g';
      const ergebnis=(key,n,e)=>()=>this.lese()[key]==null?'–':z(this.lese()[key],n)+' '+e;
      a.push(this.wahl('Probe','probe',proben.map(v=>v[0]),j=>{this.probe=j;this.massen[2]=undefined;this.fuellung=2;}),
        this.regler('Temperatur','temp',10,30,1,'°C',0,t=>{this.temp=t;this.massen=[];}),
        this.wahl('Füllung','fuellung',['Leer','Wasser','Probe']),
        tasten(knopf('Wägen',()=>{this.massen[this.fuellung]=Math.round(this.lese().m*100)/100;this.notieren();},true),
          knopf('Neue Messreihe',()=>{this.massen=[];this.fuellung=0;this.liste=[];})));
      wertefeld(['Leere Flasche',eintrag(0)],['Mit Wasser',eintrag(1)],[()=> 'Mit '+proben[this.probe][0],eintrag(2)],
        ['Wasserdichte',()=>z(wasser(this.temp),5)+' g/ml'],['Volumen',ergebnis('V',2,'ml')],['Probendichte',ergebnis('rho',3,'g/ml')]);
      return [...a,...this.notizen(this.v.spalten,()=>this.zeile()).slice(1)];
    }
    switch(i){
      case 0:a.push(this.wahl('Material','probe',feststoffe.map(f=>f[0]),set('probe')));r('Masse der Probe','m',40,100,5,'g');break;
      case 1:r('Spannung','U',0,6,.5,'V',1);r('Wasser','m',100,200,10,'g');break;
      case 2:r('Raumtemperatur','raumT',5,30,1,'°C');break;
      case 3:
        this.behaelter??=0;
        a.push(this.wahl('Gefäß aus A314','behaelter',['Aluminium','Drahtkorb'],j=>this.gefaess(j)));
        r('Wärmestrom','P',2,25,1,'W');break;
      case 4:r('Volumen bei 20 °C','V0',70,120,5,'ml');break;
      case 5:r('Wasser','m',300,1500,100,'g');r('Leistung','P',1000,2200,100,'W');break;
      case 7:a.push(this.wahl('Messbereich','zoom',['0 – 25 °C','0 – 8 °C'],set('zoom')));break;
    }
    a.push(tasten(knopf(()=>this.an?'Pause':this.lauf>=this.dauer?'Erneut starten':this.lauf?'Weiter':'Start',()=>{
      if(this.lauf>=this.dauer)this.reset();this.an=!this.an;
    },true),knopf('Zurücksetzen',()=>this.reset())));
    // Normierter Regler bei variabler Siededauer oder umschaltbarem Messbereich.
    const max=i===5?100:i===7?200:this.dauer;
    a.push({art:'regler',name:i===7?'Wasserbad':'Messzeit',min:0,max,stufe:i===7?.2:1,
      lies:()=>max*this.lauf/this.dauer,
      stelle:x=>{this.an=false;this.lauf=x/max*this.dauer;},
      text:()=>this.zeitText()});
    switch(i){
      case 0:wertefeld(lies('Probe','probe',2,'°C'),lies('Wasser','T',2,'°C'));break;
      case 1:wertefeld(lies('Strom','I',2,'A'),lies('Energie','E',1,'J'),temp);break;
      case 2:wertefeld(lies('Glasbecher','glas',1,'°C'),lies('Dewar','T',1,'°C'));break;
      case 3:wertefeld(temp,lies('Restmasse','m',2,'g'),lies('Masseverlust','dm',2,'g'),lies('Energie','E',0,'J'),
        ['Q / Δm',()=>this.lauf?z(this.lese().E/this.lese().dm,1)+' J/g':'–']);break;
      case 4:wertefeld(temp,['Absolut',()=>z(this.lese().T+273.15,2)+' K'],lies('Luftvolumen','V',2,'ml'),['V / T',()=>z(this.V0/293.15,4)+' ml/K']);break;
      case 5:wertefeld(temp,['Elektrisch',()=>z(this.lese().E/1000,2)+' kJ'],['Im Wasser',()=>z(this.lese().Q/1000,2)+' kJ'],
        ['Wirkungsgrad',()=>this.lauf?z(this.lese().eta,1)+' %':'–']);break;
      case 7:wertefeld(lies('Steigrohr','h',2,'mm'),['Scheinbar',()=>z(this.lese().schein*1000,2)+' µl'],['Korrigiert',()=>z(this.lese().echt*1000,2)+' µl']);break;
    }
    a.push(anzeige('Messkurve',165,g=>this.diagramm(g)),...this.notizen(this.v.spalten,()=>this.zeile(),()=>false));
    return a;
  }
  zeitText(){return this.art===7?z(this.lauf,2)+' °C':this.art===2?z(this.lauf/60,2)+' min':z(this.lauf,1)+' s';}
  notieren(){this.liste.push(this.zeile());if(this.liste.length>8)this.liste.shift();}
  zeile(){
    const d=this.lese(),t=z(this.lauf,1);
    switch(this.art){
      case 0:return [feststoffe[this.probe][0],t,z(d.T,2),z(d.probe,2)];
      case 1:return [z(this.U,1),t,z(d.E,1),z(d.T,2)];
      case 2:return [z(this.lauf/60,2),this.raumT,z(d.glas,1),z(d.T,1)];
      case 3:return [t,this.P,z(d.E),z(d.dm,2)];
      case 4:return [t,z(d.T+273.15,2),z(d.V,2),z(d.V/(d.T+273.15),4)];
      case 5:return [this.m,t,z(d.E/1000,2),this.lauf?z(d.eta,1):'–'];
      case 6:return [d.name,this.temp,z(d.m,2),this.fuellung===2&&d.rho?z(d.rho,3):'–'];
      case 7:return [z(this.lauf,2),z(d.h,2),z(1000*d.schein,2),z(1000*d.echt,2)];
    }
  }
  diagramm(g){
    const t=this.dauer,i=this.art;
    const [min,max,...linien]=[
      [15,95,['Wasser · °C','T'],['Probe · °C','probe']],
      [20,Math.max(21,Math.ceil(elektrisch(this.U,this.m,t).T)),['Temperatur · °C','T']],
      [20,80,['Dewar · °C','T'],['Glas · °C','glas']],
      [0,Math.ceil(verdampfen(this.P,t).dm/5)*5,['Masseverlust · g','dm']],
      [this.V0-5,this.V0+30,['Luftvolumen · ml','V']],
      [20,100,['Temperatur · °C','T']],[],
      [this.zoom?-20:-40,this.zoom?4:160,['Scheinbar · µl','schein'],['Korrigiert · µl','echt']]
    ][i];
    const x=a=>39+a/t*283,y=b=>135-105*(b-min)/(max-min);
    g.fillStyle='#101e30';g.fillRect(0,0,340,165);g.font='12px sans-serif';
    for(let n=0;n<=4;n++){
      const X=x(n*t/4),Y=135-n*105/4;
      g.fillStyle='#304259';g.fillRect(X,30,1,106);g.fillRect(39,Y,284,1);
      g.fillStyle='#cadde7';g.textAlign='right';g.fillText(z(min+n*(max-min)/4,(max-min)%4?2:0),34,Y+4);
      g.textAlign='center';g.fillText(z(n*t/(i===2?240:4),i===5?1:i===2?1:t%4?2:0),X,154);
    }
    g.fillText(i===7?'°C':i===2?'min':'s',312,16);
    for(const [j,[name,k]] of linien.entries()){
      g.fillStyle=g.strokeStyle=farben[j];g.textAlign='left';g.fillText(name,12+136*j,17);
      g.lineWidth=2;g.beginPath();
      const f=a=>y(this.lese(a)[k]*(i===7?1000:1));
      const n=Math.max(1,Math.ceil(160*this.lauf/t));
      for(let m=0;m<=n;m++){const a=m*this.lauf/n;g.lineTo(x(a),f(a));}
      g.stroke();g.beginPath();g.arc(x(this.lauf),f(this.lauf),3.5,0,Math.PI*2);g.fill();
    }
  }
  blick(){
    if(this.nah)return this.ausschnitt(...this.T.szenen[this.art].detail);
    if(this.art===4)return this.ausschnitt(0,.162,0,.64,.423,-.13,.21,.12);
    return this.ausschnitt(0,this.art===3?.184:.13,0,.63,this.art===3?.46:.39,-.16,.27,.12);
  }
  bauen(W,T){T.szenen=aufbauten(W);T.netz=zuleitung(W);}
  get netz(){return [1,4,5].includes(this.art);} // Waage und Mobile-CASSY laufen mit Batterien
  zeigen(T,dt){
    if(!T?.szenen)return;
    if(this.an&&dt>0){
      this.lauf=Math.min(this.dauer,this.lauf+dt*this.dauer/18);
      if(this.lauf>=this.dauer)this.an=false;
    }
    if(T.art!==this.art){
      T.art=this.art;T.szenen.forEach((s,i)=>s.g.visible=i===this.art);this.zieheKabel();
    }
    T.szenen[this.art].zeige(this.lese(),this);
  }
}
