// Netzkabel der Laborplätze in A313 und A316: Hier steht, wo an welchem Gerät das Kabel sitzt. Ein einzelnes Gerät hängt direkt an
// der Dose, mehrere teilen sich eine Steckdosenleiste. Kleinspannungslampen brauchen ein Steckernetzgerät oder ein Vorschaltgerät.
import { Vector3 } from 'three';
import { Aufbau,leitung,netzstecker } from './versuchsaufbau.js';
import { saele } from './terminals.js';
import { DOSEN } from './bodenkabel.js';

// p: Buchse an der Geräterückseite, in Metern auf der Labormatte. an: Teil aus bauen(), auf das sich p bezieht (dann wandert das Kabel mit).
// n: Richtung nach außen (sonst nach hinten). klein: Lampe mit Steckernetzgerät. leiste: Mitte x, z und Länge. Eine Liste gilt je Versuch.
const g=(x,y,z,o)=>({p:[x,y,z],...o}),lampe=(x,y,z,o)=>g(x,y,z,{klein:true,...o});
const L=(x,z,l=.3)=>[x,z,l],netz=(...geraete)=>({geraete}),mit=(leiste,...geraete)=>({leiste,geraete});
const quelle=(x,h,z=0)=>mit(L(x+.02,z-.215,.2),lampe(x-.07,h-.02,z,{n:[-1,0]})),roehre=g(-.394,.045,-.178);
const hm=(x,z,o)=>g(x,.05,z-.181,o);
export const LABORNETZ={
  dezimeter:netz(g(-.174,.045,-.3)),
  mikrolabor:i=>mit(L(.02,-.264),g(-.431,.05,-.284),...i===9?[lampe(-.12,.022,-.215)]:[],g(.3,.05,-.275)),
  lautsprecherpaar:mit(L(0,-.262),g(-.421,.05,-.262),hm(.417,-.101,{an:'oszi',p:[0,.05,-.181]})),
  schalllabor:mit(L(-.02,-.27),g(.462,.05,-.004),lampe(.425,.022,-.268)),
  blitzfach:mit(L(.06,-.2),g(-.17,.05,-.157),g(.183,.04,.062)),
  gasplatz:netz(g(-.28,.04,-.123)),
  magnetenergieplatz:netz(g(.345,.045,-.297)),
  steplatz:i=>i===2?mit(L(0,-.262),g(-.421,.04,-.257),g(.421,.05,-.293)):i===3?netz(g(-.421,.04,-.257)):netz(g(-.45,.05,-.27)),
  wasserplatz:netz(g(-.221,.03,-.067)),
  linsenfach:[mit(L(-.2,-.2,.2),lampe(0,.02,-.05,{an:'obj',p:[0,.02,-.075]})),mit(L(-.2,-.2,.2),lampe(-.329,.17,-.06))],
  prismenfach:quelle(-.389,.155),
  prismenplatz:quelle(-.403,.15,.105),
  farbfach:quelle(-.395,.197),
  ringplatz:mit(L(-.2,-.2,.2),lampe(-.345,.165,0,{n:[-1,0]})),
  objektivplatz:netz(g(-.237,.04,-.147)),
  phasenplatz:mit(L(-.36,-.2),g(-.473,.048,-.034),hm(-.032,-.106)),
  woelbplatz:mit(L(.2,-.2,.2),lampe(0,.02,-.045,{an:'pfeil',p:[0,.02,-.045]})),
  hfplatz:mit(L(-.02,-.2),g(-.387,.05,-.143),g(.4,.05,-.222)),
  fotozelle7:mit(L(.4,-.258,.33),g(-.35,.05,-.287),g(-.11,.05,-.287),g(.12,.05,-.266),g(.44,.05,-.206)),
  balmerplatz:netz(g(-.463,.05,-.043)),
  gonio7:mit(L(-.28,-.2),lampe(0,.02,-.04,{an:0,p:[-.06,.02,0],n:[-1,0]}),lampe(0,.02,-.045,{an:1,p:[0,.02,-.045]})),
  roehren7:i=>i?i===2?mit(L(0,-.2),roehre,g(.35,.09,-.165)):i===4?mit(L(.05,-.262),roehre,g(.3,.05,-.12)):i>4?mit(L(.05,-.262),roehre,g(.34,.05,-.143)):netz(roehre):null,
  rotorspiegel:netz(g(-.403,.026,-.15)),
  rotorlinks:netz(g(-.403,.026,-.15)),
  paulplatz:netz(g(-.29,.05,-.063)),
  spiegelfach:[mit(L(-.33,.02,.2),lampe(0,.026,.048,{an:'box',n:[0,1]})),null,mit(L(-.2,-.2,.2),lampe(0,.02,-.02,{an:'stiel'}))],
  // Aufbauten aus dem Physiksaal mit einer Leuchte oder einem Motor (himmelsversuche.js, riesenrad.js, wellenmaschine.js, radmotor.js)
  radmotor:[netz(g(.28,.035,-.135)),mit(L(-.1,-.2),g(.28,.035,-.135),g(.06,.203,-.071,{an:'lampe'}))],
  globus:mit(L(.26,-.2,.2),lampe(.478,.2,0,{n:[1,0]})),
  riesenrad:mit(L(-.12,-.215),lampe(-.592,.235,0,{n:[-1,0]}),g(.22,.03,-.16)),
  weller:i=>i===2?netz(g(.3,.035,.025)):null,
  ploemoplatz:mit(L(.42,-.2),g(.237,.2,-.033),g(.316,.045,.1,{n:[1,0]})),
};
export const netzplan=(key,art)=>{const v=LABORNETZ[key];return (typeof v==='function'?v(art):Array.isArray(v)?v[art]:v)||null;};

const stromleiste=(s,x,z,l,plaetze)=>{
  s.kasten('schwarz',l,.034,.046,x,.018,z).kasten('anthrazit',l-.012,.003,.038,x,.0362,z).zyl('ledrot',.004,.003,x+l*.45,.0375,z,{n:12});
  for(const u of plaetze)s.zyl('schwarz',.021,.003,u,.0366,z,{n:26});
};
const steckernetz=(s,x,z)=>{s.kasten('schwarz',.046,.05,.07,x,.063,z+.004).kasten('anthrazit',.036,.0012,.05,x,.0886,z+.004);return [[x,.055,z-.03],[x,.05,z-.05]];};
export const mitLabornetz=Basis=>class extends Basis{
  get netzplan(){return netzplan(this.key,this.art);}
  get anker(){const P=this.netzplan;return P?.leiste?[P.leiste[0]-P.leiste[2]*.48,.027,P.leiste[1],-1]:P&&this.buchsen?.[0]?.anker||this.eigen||[0,.03,0];}
  set anker(v){this.eigen=v;}
  verbinde(eile=0){if(this.netzplan)Aufbau.prototype.verbinde.call(this,eile);}
  // Buchsen auf der Matte: Bewegliche Lampen nehmen ihr Kabel mit.
  sucheBuchsen(P){
    const T=this.T,G=this.innen,teil=k=>typeof k==='number'?T.lampen?.[k]:T[k];
    return P.geraete.map(q=>{
      const an=q.an===undefined?null:teil(q.an);if(an&&!sichtbar(an,G))return null;
      let p=new Vector3(...q.p),n=new Vector3(...(q.n?[q.n[0],0,q.n[1]]:[0,0,-1]));
      if(an)for(let o=an;o&&o!==G;o=o.parent){o.updateMatrix();p.applyMatrix4(o.matrix);n.transformDirection(o.matrix);}
      return {p,n,klein:q.klein,anker:[p.x,p.y+.009,p.z-.002,[n.x,n.z]]};
    }).filter(Boolean);
  }
  zieheKabel(dt){
    const P=this.netzplan;if(!this.t.ort?.rt||!this.innen||!this.T||!this.W)return false;
    if(!P){
      this.loese();this.raeumeNetz();for(const n of this.kabel?[this.kabel.netz,this.kabel.st]:[])n.visible=false;return false;
    }
    this.folgeNetz(P);
    if(this.imWeg()){this.loese();for(const n of this.kabel?[this.kabel.netz,this.kabel.st]:[])n.visible=false;return false;}
    if(!this.anschluss&&saele[this.raum])this.verbinde(1.6);
    if(this.kabel)this.kabel.netz.visible=true;
    if(this.stromAus())this.zeigen?.(this.T,0);
    return Aufbau.prototype.zieheKabel.call(this,dt);
  }
  // Steht zwischen diesem Platz und seiner Wanddose ein anderer Versuch, bleibt der Stecker so lange gezogen. Sonst läge das Kabel quer durch ihn
  imWeg(){
    const o=this.t.ort,app=this.app;if(!app.aufbauten||app.geraeteplatz?.geraet===this)return false;
    const d=DOSEN.filter(d=>d.raum===this.raum).sort((a,b)=>Math.hypot(a.x-o.x,a.z-o.z)-Math.hypot(b.x-o.x,b.z-o.z))[0];if(!d)return false;
    const a=d.x-o.x,b=d.z-o.z,l=a*a+b*b;
    return app.aufbauten.some(V=>{const q=V.t?.ort;if(V===this||!V.steht||V.raum!==this.raum||!q?.rt||Math.abs(q.y-o.y)>.2)return false;const t=((q.x-o.x)*a+(q.z-o.z)*b)/l;return t>.15&&t<1&&Math.hypot(o.x+a*t-q.x,o.z+b*t-q.z)<.55;});
  }
  // Leiste, Stecker und Gerätekabel zeichnen, sobald sich eine Lampe oder der Versuch geändert hat
  folgeNetz(P=this.netzplan){
    const B=this.buchsen=this.sucheBuchsen(P),key=[this.art,...B.flatMap(b=>[...b.p.toArray(),...b.n.toArray()].map(v=>v.toFixed(4)))].join();
    if(key!==this.netzstand||this.netzteile?.parent!==this.innen){this.raeumeNetz();this.netzstand=key;this.netzteile=this.W.gruppe(s=>this.bauNetz(s,P,B));if(this.kabel)this.kabel.key='';}
  }
  raeumeNetz(){if(this.netzteile){this.W.entferne(this.netzteile);this.netzteile=null;}this.netzstand='';}
  bauNetz(s,P,B){
    const [lx,lz,l]=P.leiste||[],N=B.length,plaetze=(N<2?[0]:N<3?[-1,1]:N<4?[-1,0,1]:[-1.5,-.5,.5,1.5]).map(v=>lx+v*(N>3?.074:l*.28));
    if(l)stromleiste(s,lx,lz,l,N>3?plaetze:[-1,0,1].map(v=>lx+v*l*.28));
    B.forEach((b,i)=>{
      const q=(u,h=0)=>[b.p.x+b.n.x*u,b.p.y+h,b.p.z+b.n.z*u],w=Math.atan2(b.n.x,b.n.z);
      if(!b.klein)s.kasten('schwarz',.026,.019,.02,...q(.009),0,w);else s.kasten('schwarz',.009,.008,.012,...q(.005),0,w);
      if(!l)return;
      const x=plaetze[i],z=lz;
      const ende=(b.klein?steckernetz:netzstecker)(s,x,z),dx=b.p.x-x,tief=Math.min(z-.034,b.p.z+b.n.z*.07);
      const mitte=b.n.z<-.7?[[b.p.x-dx*.06,.004,Math.min(b.p.z-.05,z+.02)],[b.p.x-dx*.55,.004,tief],[x+dx*.12,.012,z-.04]]:[[b.p.x+b.n.x*.075,.004,b.p.z+b.n.z*.075-.03],[b.p.x+b.n.x*.06-dx*.3,.004,(b.p.z+z)/2-.02],[x+dx*.14,.012,z-.044]];
      leitung(s,'schwarz',[q(b.klein?.01:.018),q(.03,-.004)],mitte,ende,b.klein?.0017:.0028);
    });
  }
};
const sichtbar=(t,G)=>{for(let o=t;o&&o!==G;o=o.parent)if(!o.visible)return false;return true;};
