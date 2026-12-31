// Gemeinsamer Unterbau der Versuche mit den Geräten aus Schrank 2 und den Oberschränken (sammlungsauftraege.js).
// Jeder Versuch ist ein Eintrag { blatt, wissen, strom, start, felder(z,p), takt(z,dt,p), zeile(z,p), bau(A,p), blick, detail }.
// z ist sein Zustand, p der Platz, A die Station auf der Labormatte. A.zeige(z,dt,p) stellt den Zustand dar.
import * as THREE from 'three';
import { Laborplatz,verbindung } from './laborplatz.js';
import { MODELLE } from './modelle.js';
import { display,knopf } from './messgeraete.js';
import { tief,seiten,bild } from './nachbau.js';
import { klemm,zahl,leitung,leiste,netzstecker,front } from './versuchsaufbau.js';
import { neueMaterialien } from './material.js';
import { teile as lehrmittel } from './lehrmittel.js';
import { zuleitung,amNetz } from './netzanschluss.js';
import { dauerton } from './ton.js';

// ---------------------------------------------------------------- Bedienfeld
export const regler=(p,name,key,min,max,stufe,einheit,n=0,tun)=>({art:'regler',name,min,max,stufe,lies:()=>p.z[key],stelle:v=>{p.z[key]=v;tun?.(v);},text:v=>zahl(v,n)+(einheit?' '+einheit:'')});
// Viele oder lange Möglichkeiten kommen in ein Klappfeld, wenige kurze nebeneinander.
export const wahl=(p,name,key,werte,tun)=>{const stelle=i=>{p.z[key]=+i;tun?.(+i);};return werte.length>4||werte.join('').length>46?{art:'liste',name,gruppen:[[name,werte.map((w,i)=>[String(i),w])]],lies:()=>String(p.z[key]),stelle}:{art:'wahl',name,werte,lies:()=>p.z[key],stelle};};
export const um=(p,key,aus,ein,tun,haupt=false,gesperrt)=>knopf(()=>p.z[key]?ein:aus,()=>{p.z[key]=!p.z[key];tun?.(p.z[key]);},haupt,gesperrt);
// Achsenkreuz im Bedienfeld. x, y: [von, bis, Teile, Nachkommastellen, Beschriftung]. Gibt die Umrechnung in Bildpunkte zurück
export function achsen(g,h,x,y,b=340){
  const X=v=>40+(b-56)*(v-x[0])/(x[1]-x[0]),Y=v=>h-26-(h-50)*(v-y[0])/(y[1]-y[0]);
  g.fillStyle='#101e30';g.fillRect(0,0,b,h);g.font='11px sans-serif';
  for(let i=0;i<=x[2];i++){const v=x[0]+(x[1]-x[0])*i/x[2];g.fillStyle='#304259';g.fillRect(X(v),24,1,h-50);g.fillStyle='#ccdae7';g.textAlign='center';g.fillText(zahl(v,x[3]||0),X(v),h-12);}
  for(let i=0;i<=y[2];i++){const v=y[0]+(y[1]-y[0])*i/y[2];g.fillStyle='#304259';g.fillRect(40,Y(v),b-56,1);g.fillStyle='#ccdae7';g.textAlign='right';g.fillText(zahl(v,y[3]||0),35,Y(v)+4);}
  g.textAlign='left';g.fillText(y[4]||'',6,14);g.textAlign='right';g.fillText(x[4]||'',b-8,14);
  return {X,Y,
    linie(f,farbe='#64e8ca',von=x[0],bis=x[1],n=220){g.strokeStyle=farbe;g.lineWidth=1.8;g.beginPath();for(let i=0;i<=n;i++){const v=von+(bis-von)*i/n;g.lineTo(X(v),klemm(Y(f(v)),20,h-24));}g.stroke();},
    zug(P,farbe='#64e8ca'){g.strokeStyle=farbe;g.lineWidth=1.8;g.beginPath();for(const [a,b2] of P)g.lineTo(X(a),klemm(Y(b2),20,h-24));g.stroke();},
    punkt(a,b2,farbe='#ffd069',r=3.8){g.fillStyle=farbe;g.beginPath();g.arc(X(a),Y(b2),r,0,7);g.fill();}};
}
// ---------------------------------------------------------------- Station auf der Matte
const kasten={roughness:.45};
neueMaterialien({
  svGrau:{color:'#d9dcda',roughness:.5},svBlau:{color:'#22405f',roughness:.45},svKunststoff:{color:'#e9e4cf',transparent:true,opacity:.82,roughness:.3},
  svMikro:front(420,60,'#22405f',[['Mikrovoltmeter  µV',210,40,30,'#fff']],null,kasten),svMilli:front(420,60,'#22405f',[['Milliamperemeter  mA',210,40,30,'#fff']],null,kasten),
  svVolt:front(420,60,'#22405f',[['Voltmeter  V',210,40,30,'#fff']],null,kasten),svVoltW:front(420,60,'#22405f',[['Voltmeter  V ~',210,40,30,'#fff']],null,kasten),
  svNano:front(420,60,'#22405f',[['Messverstärker  nA',210,40,30,'#fff']],null,kasten),svAmpere:front(420,60,'#22405f',[['Amperemeter  A',210,40,30,'#fff']],null,kasten)
});
export function station(W,p){
  const g=W.gruppe(()=>{}),eben=(geo,m,x=0,y=0,z=0,ziel=g)=>W.eben(geo,m,x,y,z,ziel);
  const A={g,W,eben,
    gruppe:(fn,x=0,y=0,z=0,ziel=g)=>W.gruppe(fn,x,y,z,ziel),
    teil(name,x=0,y=0,z=0,w=0,stufe=0){const q=W.gruppe(s=>MODELLE[name].baue(s,stufe),x,y,z,g);q.rotation.y=w;return q;},
    screen:(x,y,z,b,h,rot,rx,ziel=g)=>display({eben:(geo,m,X,Y,Z)=>W.eben(geo,m,X,Y,Z,ziel)},x,y,z,b,h,rot,rx),
    punkt:(r,farbe,x,y,z,ziel=g)=>W.punkt(r,farbe,x,y,z,ziel),
    draht:(farbe,r,ziel=g)=>verbindung(W,farbe,r,ziel),
    // Säule, deren Höhe sich einstellen lässt: Fuß bei y
    saeule(m,r,x,y,z,ziel=g){const q=W.gruppe(s=>s.zyl(m,r,1,0,.5,0,{n:16}),x,y,z,ziel);return h=>{q.visible=h>1e-5;q.scale.y=Math.max(1e-5,h);};},
    // Zeiger um eine Achse in z-Richtung
    dreh(fn,x,y,z,ziel=g){const q=W.gruppe(fn,x,y,z,ziel);return w=>{q.rotation.z=w;};},
    // Digitales Tischinstrument. Liefert die Anzeige und merkt sich die Buchsen für kabel()
    messgeraet(schild,x,z,w=0){
      const q=W.gruppe(s=>{
        s.kasten('svGrau',.15,.084,.1,0,.05,0).kasten('svBlau',.146,.08,.003,0,.05,.0505);bild(s,schild,.12,.0172,0,.078,.0523);
        s.kasten('schwarz',.116,.034,.001,0,.051,.0523);for(const a of seiten)s.zyl(a>0?'rot':'schwarz',.0055,.012,a*.045,.021,.056,{...tief,n:18});
        for(const a of seiten)for(const c of seiten)s.zyl('schwarz',.008,.008,a*.06,.004,c*.036,{n:14});
      },x,0,z,g);
      q.rotation.y=w;const zeige=display({eben:(geo,m,X,Y,Z)=>W.eben(geo,m,X,Y,Z,q)},0,.051,.0532,.108,.029,true);
      const c=Math.cos(w),s=Math.sin(w);zeige.buchse=a=>[x+a*.045*c+.063*s,.021,z-a*.045*s+.063*c];return zeige;
    },
    // Laborkabel: von, Zwischenpunkte, nach. Buchsen vorn: zuerst ein kurzes Stück heraus, dann hängen lassen
    kabel(farbe,von,weg,nach,r=.0021){return A.gruppe(s=>A.legen(s,farbe,von,weg,nach,r));},
    legen:(s,farbe,von,weg,nach,r=.0021)=>leitung(s,farbe,[von],weg,[nach],r),
    // Steckdosenleiste mit den Netzkabeln der Geräte: Liste von [x, z] an der Geräterückwand
    leiste(...geraete){A.gruppe(s=>{leiste(s,-.075,-.194,.252);geraete.forEach(([x,z,y=.022],i)=>{const u=-.075+[0,1,-1][i]*.0706;
      leitung(s,'schwarz',[[x,y,z],[x,.013,z-.028]],[[(x+u)/2+.02*Math.sign(x-u),.006,Math.min(-.236,z-.05)],[u+.022*Math.sign(x-u||1),.03,-.246]],netzstecker(s,u,-.194),.0033);});});},
    // Ziehen: entlang einer Richtung oder als Verschieben auf der Tischebene
    zieh(mass,ort,text,opt,ziel=g,klick){return p.ziehgriff(ziel,mass,ort,typeof text==='function'?text:()=>text,{...opt,wenn:()=>g.visible&&(!opt.wenn||opt.wenn())},klick);},
    klick(mass,ort,text,tun,wenn,ziel=g){return A.zieh(mass,ort,text,{entlang:[1,0,0],zieh(){},wenn},ziel,tun);},
    // auf(x, z, Anfang): Weg auf einer waagerechten Ebene. ende(): losgelassen
    schiebe(mass,ort,text,beginn,auf,wenn,ziel=g,ende=null){
      const m=A.zieh(mass,ort,text,{beginn,zieh(){},wenn},ziel);
      m.userData.aktion.fasse=strahl=>{
        const E=new THREE.Plane().setFromNormalAndCoplanarPoint(new THREE.Vector3(0,1,0),m.getWorldPosition(new THREE.Vector3()));
        const bei=s=>{const q=s.intersectPlane(E,new THREE.Vector3());return q&&g.worldToLocal(q);},a=bei(strahl);if(!a)return null;const w=beginn();
        return {zieh:s=>{const b=bei(s);if(b){auf(b.x-a.x,b.z-a.z,w);p.app.unruhe(500);}},lass:()=>{ende?.();p.app.unruhe(900);}};
      };
      return m;
    }
  };
  return A;
}
export class Sammlungsplatz extends amNetz(Laborplatz){
  // versuche: Zuordnung Kennung → Versuch, als Getter der Unterklasse, weil schon der Grundaufbau darauf zugreift
  constructor(app,key,titel,auftraege,tisch,hoehe,raum){
    const namen=auftraege.flatMap(v=>v.teile),bisher=lehrmittel.filter(t=>t.geraet&&namen.includes(t.modell)).map(t=>[t,t.geraet]);
    super(app,key,titel,tisch,auftraege.map(v=>v.teile),auftraege[0].id,hoehe,raum);
    for(const [t,g] of bisher)t.geraet=g; // Geliehenes führt in seinem Schrank weiter zum eigenen Versuch
  }
  get V(){return this.versuche[this.v.id];}
  get netz(){return !!this.V.strom;}
  felderFuer(){
    const V=this.V;this.stumm();this.t.u=[V.blatt||this.v.id];this.wissen='<li>'+V.wissen+'</li>';this.z=structuredClone(V.start);this.hinweis=null;
    return [this.sicht(V.blicke||['Aufbau','Detail']),...V.felder(this,this.z),...(V.zeile?this.notizen(this.v.spalten,()=>V.zeile(this.z,this),()=>!!V.gesperrt?.(this.z)):[])];
  }
  melde(text){this.app.melde(text,4200);}
  stumm(){dauerton(0,0,'platz');} // Dauerton eines Versuchs endet beim Wechseln, Schließen und Abbauen
  geschlossen(){super.geschlossen();this.stumm();}
  raeumeEin(){this.stumm();super.raeumeEin();}
  blick(){const V=this.V,b=this.nah?(V.details?.[this.nah-1]||V.detail):V.blick;return this.ausschnitt(...typeof b==='function'?b(this.z):b);}
  bauen(W,T){T.W=W;T.szenen=[];T.netz=zuleitung(W);}
  zeigen(T,dt){
    if(!T?.szenen)return;
    const V=this.V;if(dt>0)V.takt?.(this.z,dt,this);
    let A=T.szenen[this.art];
    if(!A){ // Aufbauten erst bauen, wenn sie gebraucht werden
      A=T.szenen[this.art]=station(T.W,this);V.bau(A,this);
      if(this.app.geraeteplatz?.geraet===this)this.meldeGriffe(true);
    }
    if(T.art!==this.art){T.art=this.art;T.szenen.forEach((s,i)=>{s.g.visible=i===this.art;});this.zieheKabel(0);}
    A.zeige?.(this.z,dt,this);
  }
}
