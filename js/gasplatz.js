import * as THREE from 'three';
import { Laborplatz,werte,anzeige } from './laborplatz.js';
import { knopf,tasten,display } from './messgeraete.js';
import { neueMaterialien,mat } from './material.js';
import { bild,seiten,ring,tief } from './nachbau.js';
import { zahl,front,stecker,leitung,buchse } from './versuchsaufbau.js';
import { teile } from './lehrmittel.js';
import { dauerton } from './ton.js';
import { H,R,radien,kugelsatz,amplitude,Modellgas } from './modellgas.js';

const X=.105,Y=.199,K=.043, PI=Math.PI;
neueMaterialien({
  gasSkala:front(184,2100,'#f3edda',[],g=>{
    g.fillStyle='#19273b';g.font='bold 59px sans-serif';g.textAlign='left';g.textBaseline='middle';
    for(let i=0;i<=40;i++){
      const h=2050-i*50;g.fillRect(0,h,i%5?32:61,4);
      if(!(i%5))g.fillText(i,71,h);
    }
  }),
  gasWindung:front(440,160,'#191a1a',[['LEYBOLD',220,43,44,'#ffffff'],['500',220,108,58,'#fff']]),
  gasTyp:front(550,92,'#1c2125',[['LEYBOLD     376 01',275,46,43,'#f4f3e5']]),
  gasBrett:{color:'#1b3341',roughness:.8},
  gasKlar:{color:'#e4faff',roughness:.13,metalness:.22},
  gasGelb:{color:'#ffbd07',roughness:.18},gasBlau:{color:'#3678ff',roughness:.15},
  gasDraht:{color:'#bc6039',roughness:.36,metalness:.32}
});
function halter(s){
  // Sockel mit Stativ, schmaler Kontrastfläche und Maßstab hinter dem Rohr.
  s.kasten('hammergrau',.265,.019,.19,0,.017,0);
  for(const a of seiten){
    for(const b of seiten)s.zyl('schwarz',.012,.009,.106*a,.0045,.073*b);
    s.zyl('chrom',.005,.602,.107*a,.326,-.04);
    for(const y of [.054,Y-.021,Y+H+.004]){
      s.zyl('hammergrau',.011,.023,.107*a,y,-.04).zyl('schwarz',.005,.021,.107*a,y,-.023,tief);
      s.kasten('metall',.083,.011,.014,.068*a,y,-.04);
    }
  }
  s.kasten('gasBrett',.174,.429,.006,0,Y+H/2,-.051);
  bild(s,'gasSkala',.036,.42,.056,Y+H/2,-.047);
  s.zyl('vorGlas',R,H,0,Y+H/2,0,{n:56,offen:true});
  for(const a of seiten)s.zyl('samKante',.0009,H,a*.031,Y+H/2,.01);
  s.zyl('steCreme',.035,.013,0,Y+H+.0065,0,{n:48}).zyl('anthrazit',.018,.006,0,Y+H+.016,0);
  s.zyl('hammergrau',K,.037,0,Y-.0185,0,{n:40});
  ring(s,'alu',K,.002,0,Y,0,PI/2);
  bild(s,'gasTyp',.053,.009,0,Y-.012,K+.001);
  for(const a of seiten)buchse(s,a<0?'rot':'blau',a*.013,Y-.026,K);
}
function magnet(s){
  s.kasten('kerngrau',.164,.029,.054,0,.045,0);
  for(const a of seiten){
    const x=a*.055;
    s.kasten('kerngrau',.035,.105,.041,x,.098,0).kasten('kerngrau',.052,.017,.041,.046*a,.153,0);
    s.zyl('gasDraht',.04,.071,x,.099,0,{n:32});
    for(let j=0;j<20;j++)ring(s,'samKork',.04,.0007,x,.066+j*.0035,0,PI/2);
    for(const b of seiten)s.kasten('steCreme',.088,.007,.091,x,.099+b*.038,0);
    bild(s,'gasWindung',.055,.021,x,.101,.041);
    for(const b of seiten)buchse(s,'schwarz',x+b*.016,.137,.046);
  }
  s.rohr('schwarz',[[-.039,.137,.051],[-.03,.12,.064],[.03,.12,.064],[.039,.137,.051]],.0022);
  for(const a of seiten)s.rohr('schwarz',[[a*.071,.137,.051],[a*.063,.153,.061],[a*.033,.177,.034]],.0023);
}
function lautsprecher(s){
  s.zyl('anthrazit',.045,.047,0,.051,0,{n:48}).zyl('metall',.052,.009,0,.076,0,{n:48});
  s.zyl('schwarz',.033,.061,0,.111,0,{n:48,r2:.084,offen:true});
  for(let i=0;i<8;i++){
    const a=PI*i/4;
    s.rohr('hammergrau',[[.04*Math.sin(a),.071,.04*Math.cos(a)],[.086*Math.sin(a),.141,.086*Math.cos(a)]],.005,8,false);
  }
  ring(s,'alu',.085,.005,0,.14,0,PI/2);
  ring(s,'anthrazit',.075,.006,0,.141,0,PI/2);
  for(const a of seiten)s.rohr('schwarz',[[a*.016,.053,.04],[a*.053,.081,.069],[a*.063,.129,.072],[a*.046,.159,.05],[a*.03,.177,.029]],.002);
}
function kabel(s){
  // Koaxialstecker am Generator mit zwei Messleitungen zur Antriebsbuchse
  const x=-.19,z=.138;
  s.zyl('chrom',.008,.021,x,.022,.134,tief).zyl('schwarz',.007,.019,x,.022,z+.008,tief);
  for(const a of seiten){
    const m=a<0?'rot':'blau';
    leitung(s,m,[[x+a*.002,.022,z+.014],[x+a*.006,.02,z+.034]],
      [[-.15,.008,.221+a*.018],[-.061,.005,.187+a*.015],[.006+a*.023,.009,.15],[X+.031*a,.093,.106]],
      stecker(s,m,X+.013*a,Y-.026,K+.005));
  }
}
function balken(g,b,h,hist){
  g.fillStyle='#101e30';g.fillRect(0,0,b,h);
  g.font='12px sans-serif';g.fillStyle='#e2edfa';g.fillText('Höhe',8,14);g.fillText('Anteil der Kugeln',94,14);
  for(let j=0;j<10;j++){
    const y=h-14-j*15,v=hist[j]/kugelsatz.length;
    g.fillStyle='#b9ccdc';g.fillText(4*j+' – '+(4*j+4)+' cm',8,y+9);
    g.fillStyle='#243549';g.fillRect(91,y,185,10);
    g.fillStyle='#64e8ca';g.fillRect(91,y,185*v,10);
    g.fillStyle='#e2edfa';g.fillText(zahl(v*100)+' %',283,y+9);
  }
}
export class Gasplatz extends Laborplatz{
  constructor(app){
    super(app,'gasplatz','Kinetische Gastheorie im Glasrohr',[10.93,2.45],[['samGas']],'gasmodell376',.65,'A313');
    this.vorrat=this.vorrat.concat(teile.filter(t=>t.modell==='vorFunktion').slice(-1));
    this.teileJeArt[0].push('vorFunktion');this.reserviere();
  }
  get hub(){return amplitude(this.an?this.staerke:0,this.f,this.antrieb);}
  umschalten(){this.an=!this.an;this.pause=false;}
  felderFuer(){
    Object.assign(this,{gas:new Modellgas(),f:50,staerke:62,antrieb:0,pause:false,lupe:0});
    this.wissen='<li>Im Leybold-Modell 376 01 bewegen sich 100 kleine, acht gelbe und vier größere blaue Glaskugeln in einem 40 cm hohen Rohr. Beim Magnetantrieb schwingt der Boden um 50 Hz am stärksten.</li><li>Alternativ überträgt ein Lautsprecher seine Schwingung auf die Bodenplatte. Der Regler verändert die Anregung. Der Hub hängt auch von der Frequenz ab.</li><li>Die Kugeln stoßen untereinander und an die Wände. Die mittlere Bewegungsenergie veranschaulicht die Temperatur. Hier wirken auch Schwerkraft und Verluste. Die Werte sind Modellwerte, keine Temperaturmessung.</li>';
    return [tasten(knopf(()=>this.an?'Ausschalten':'Einschalten',()=>this.umschalten(),true),
      knopf(()=>this.pause?'Weiter':'Pause',()=>this.pause=!this.pause)),
      this.sicht(['Aufbau','Glasrohr','Bodenplatte']),
      this.wahl('Antrieb','antrieb',['Elektromagnet','Lautsprecher']),
      this.regler('Anregung','staerke',0,100,1,'%'),
      this.regler('Frequenz','f',20,90,1,'Hz'),
      this.wahl('Ablauf','lupe',['Echtzeit','Zeitlupe × 10']),
      werte(['Amplitude',()=>zahl(this.hub*1000,2)+' mm'],['Mittlere Höhe',()=>zahl(this.gas.hoehe*100,1)+' cm'],
        ['Bewegungsenergie je Kugel',()=>zahl(this.gas.energie*1e6,1)+' µJ']),
      anzeige('Höhenverteilung',174,(g,b,h)=>balken(g,b,h,this.gas.verteilung)),
      ...this.notizen(this.v.spalten,()=>[this.f,this.an?this.staerke:0,zahl(this.gas.hoehe*100,1),zahl(this.gas.energie*1e6,1)],()=>false),
      tasten(knopf('Kugeln zurücksetzen',()=>{this.gas=new Modellgas();this.pause=this.an=false;}))];
  }
  blick(){
    if(this.nah===1)return this.ausschnitt(X,Y+.196,0,.21,.49,0,.012,.17);
    if(this.nah===2)return this.ausschnitt(X,.168,0,.318,.288,-.32,.37,.14);
    return this.ausschnitt(-.046,.259,0,1.015,.82,-.18,.19);
  }
  bauen(W,T){
    W.teil('vorFunktion',-.28,0,0);
    T.hz=display(W,-.344,.07,.1252,.074,.022,'#d8f53a');
    W.gruppe(halter,X);T.spulen=W.gruppe(magnet,X);T.box=W.gruppe(lautsprecher,X);
    W.gruppe(kabel);
    T.platte=W.gruppe(s=>s.zyl('alu',.032,.006,0,-.003,0,{n:48}).zyl('metall',.006,.095,0,-.05,0),X,Y);
    T.membran=W.gruppe(s=>s.zyl('samDunkel',.018,.051,0,.091,0,{r2:.074,n:48}).zyl('anthrazit',.017,.015,0,.118,0),X);
    T.kugeln=['gasKlar','gasGelb','gasBlau'].map((m,i)=>{
      const mesh=new THREE.InstancedMesh(new THREE.SphereGeometry(radien[i],16,12),
        mat(m+'~',W.raum),kugelsatz.filter(art=>art===i).length);
      mesh.name=m;mesh.frustumCulled=false;mesh.raycast=()=>{};mesh.position.set(X,Y,0);
      W.g.add(mesh);this.t.koerper.userData.netze.push(mesh);return mesh;
    });
    T.matrix=new THREE.Matrix4();
    this.griff(W.g,[.247,.11,.235],[-.28,.054,0],()=>'Generator ein / aus',()=>this.umschalten());
    this.griff(W.g,[.074,.4,.074],[X,Y+.2,0],()=>'Kugeln anhalten oder weiterlaufen lassen',()=>this.pause=!this.pause);
  }
  zeigen(T,dt){
    // Nach dem Abklingen im ausgeschalteten Zustand keine weiteren Stöße berechnen.
    const bewegt=this.hub>0||this.gas.hub>1e-8||this.gas.energie>3e-9;
    if(dt&&!this.pause&&bewegt)this.gas.schritt(dt/(this.lupe?10:1),this.hub,this.f);
    T.hz(this.an?this.f+' Hz':'');
    T.spulen.visible=!this.antrieb;
    T.box.visible=T.membran.visible=!!this.antrieb;
    T.membran.position.y=this.gas.boden;T.platte.position.y=Y+this.gas.boden;
    const i=[0,0,0];
    for(const p of this.gas.kugeln)T.kugeln[p.art].setMatrixAt(i[p.art]++,T.matrix.makeTranslation(p.x,p.y,p.z));
    for(const q of T.kugeln)q.instanceMatrix.needsUpdate=true;
    const ton=this.app.geraeteplatz?.geraet===this&&this.an&&this.antrieb&&!this.pause;
    dauerton(ton?this.staerke*.00065:0,this.f,this.key);
  }
}
