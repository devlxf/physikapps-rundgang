// Gezeichnete Durchlichtpräparate. Koordinaten und Abmessungen in µm.
// Jede Zeichnung ist fest im Objektraum verankert, auch bei Objektivwechsel.
const {sin,cos,PI,floor,ceil}=Math,tau=2*PI;
export const praep=[
  ['Objektmikrometer','Zehn kleine Teilstriche entsprechen 100 µm. Prüfe damit den eingeblendeten Maßstab.'],
  ['Zwiebelhaut','Suche die Zellwände und die dunklen Zellkerne. Wie viele Zellen passen längs ins Sehfeld?'],
  ['Schmetterlingsflügel','Suche den gezackten Rand einer Schuppe. Bei 400× erkennst du feine Längsrippen.'],
  ['Farbdruck','Bei kleiner Vergrößerung mischen sich die Farben. Suche bei 400× die versetzten Rasterpunkte.'],
  ['Baumwollgewebe','Verfolge einen blauen Faden. Wo läuft er über den hellen Faden und wo darunter?'],
  ['Kochsalzkristalle','Suche rechtwinklige Kanten. Miss die Seitenlänge des Kristalls in der Mitte.'],
  ['Blütenpollen','Untersuche die stachelige Außenwand und vergleiche die Durchmesser zweier Körner.']
];
function zufall(i,j){
  let s=Math.imul(i+351,92837111)^Math.imul(j+179,689287499);
  return ()=>((s=(Math.imul(1664525,s)+1013904223)|0)>>>0)/4294967296;
}
function punkt(g,x,y,r,f){
  g.fillStyle=f;g.beginPath();g.arc(x,y,r,0,tau);g.fill();
}
function linie(g,u,v,x,y,f,d){
  g.lineWidth=d;g.strokeStyle=f;g.beginPath();g.moveTo(u,v);g.lineTo(x,y);g.stroke();
}
function schuppe(g,i,j,r,detail){
  g.translate(30*(j%2)+5*r(),4*r());g.rotate(.14*r()-.07);
  const c=cos(i*.22+j*.12)+sin(.29*i-j*.13);
  const hue=c<-.6?32:184+16*c+18*r();
  const farbe=(l,a=1)=>'hsla('+hue+',65%,'+l+'%,'+a+')';
  g.beginPath();g.moveTo(-2,-50);g.bezierCurveTo(-31,-22,-32,7,-28,53);
  for(let n=0;n<6;n++){g.lineTo(-26+n*9,59+r()*7);g.lineTo(-18+n*9,52+r()*3);}
  g.bezierCurveTo(32,12,30,-21,2,-50);g.closePath();
  const l=39+18*r();
  g.fillStyle=farbe(l,.91);g.strokeStyle=farbe(21);g.lineWidth=1.6;g.fill();g.stroke();
  g.clip();
  for(let n=-11;n<=11;n+=detail?1:3){
    linie(g,n*.38,-42,n*2.85,66,farbe(19,.76),detail?.86:1.55);
    linie(g,n*.38+1,-42,n*2.85+1,66,farbe(88,.7),.67);
  }
  if(detail)for(let y=-23;y<60;y+=3.2)linie(g,-29,y,29,y+2,farbe(80,.33),.51);
}
function raster(g,i,j){
  // Vier gegeneinander versetzte Farbauszüge im Durchlicht.
  const x=i*.28,y=j*.28;
  punkt(g,-10,-14,5+12*(.5+.5*cos(x)),'#00aeef');
  punkt(g,13,10,5+11*(.5+.5*sin(x+y)),'#ed157d');
  punkt(g,-14,13,7+11*(.5+.5*cos(y)),'#fff000');
  punkt(g,14,-13,3+6*(.5+.5*sin(x-y)),'#343238');
}
function gewebe(g,i,j,r){
  for(const oben of [0,1]){
    const blau=!!((i+j+oben)&1);
    g.save();if(blau)g.rotate(PI/2);
    const licht=oben?0:-17;
    g.beginPath();g.rect(-119,-99,238,198);g.clip();
    for(let k=-13;k<=13;k++){
      const y=k*6.5,u=5*r(),f=blau?207:37,l=licht+(blau?51:83)-.12*Math.abs(y)+13*r();
      g.lineWidth=7;g.strokeStyle='hsl('+f+',48%,'+l+'%)';
      g.beginPath();g.moveTo(-118,y);g.bezierCurveTo(-60,y+u*3,40,y-u*2,118,y);g.stroke();
      linie(g,-118,y+u,118,y-u,'#ffffff77',1.45);
    }
    const a=g.createLinearGradient(-115,0,115,0);
    a.addColorStop(0,'#2d1f244f');a.addColorStop(.5,'#fff0');a.addColorStop(1,'#2d1f244f');
    g.fillStyle=a;g.fillRect(-116,-87,232,174);g.restore();
  }
}
function salz(g,i,j,r){
  const zentral=i===0&&j===0;
  if(!zentral&&r()<.21)return;
  if(!zentral)g.translate((r()-.5)*68,(r()-.5)*68);
  g.rotate(zentral?.19:r()*PI/2);
  const w=zentral?75:12+r()*60;
  g.fillStyle='#ab9a6d55';g.fillRect(4-w,6-w,w*2,w*2);
  const l=g.createLinearGradient(-w,-w,w,w);
  l.addColorStop(0,'#646057');l.addColorStop(.08,'#fffdee');l.addColorStop(.58,'#ebeedf');l.addColorStop(.91,'#b3c1b9');l.addColorStop(1,'#605e53');
  g.fillStyle=l;g.fillRect(-w,-w,2*w,2*w);g.lineWidth=2;g.strokeStyle='#524233';g.strokeRect(-w,-w,2*w,2*w);
  g.lineWidth=.85;g.strokeStyle='#877a5da6';
  for(let k=0;k<6;k++){const a=w*(.75+.21*r());g.strokeRect(-a,-a,a*2,a*2);}
  for(const a of [-1,1])for(const b of [-1,1])linie(g,a*w,b*w,.67*a*w,.67*b*w,'#776142aa',1);
  for(let n=0;n<8;n++)punkt(g,(r()-.5)*w*1.4,(r()-.5)*w*1.4,.4+1.6*r(),'#9279466b');
}
function pollen(g,i,j,r,detail){
  if((i||j)&&r()<.47)return;
  g.translate(32*r()-16,32*r()-16);g.rotate(r()*PI);
  const R=12+8*r();
  punkt(g,0,0,R,'#f1bd45');punkt(g,0,0,R-2.1,'#ffde78');
  if(!detail)return;
  g.strokeStyle='#784720';g.lineWidth=.75;g.beginPath();
  for(let k=0;k<40;k++){
    const a=tau*k/40,d=R+(k%2?0:3+r());
    g.lineTo(d*cos(a),d*sin(a));
  }
  g.closePath();g.fillStyle='#cb771f66';g.fill();g.stroke();
  for(let k=0;k<54;k++){
    const d=(R-1)*Math.sqrt(r()),a=tau*r(),x=d*cos(a),y=d*sin(a);
    punkt(g,x,y,1.22,'#ac651c');punkt(g,x-.23,y-.22,.69,'#ffe997');
  }
  for(const a of [0,2.095,4.19])punkt(g,.7*R*cos(a),.7*R*sin(a),1.9,'#803810');
}
const muster=[[60,69,schuppe],[58,58,raster],[230,230,gewebe],[275,275,salz],[86,86,pollen]];
export function zeichneProbe(g,n,x,y,zoom){
  const [b,h,male]=muster[n-2],w=715/zoom;
  g.save();
  if(n===3)g.globalCompositeOperation='multiply';
  for(let j=floor((y-w)/h)-1;j<=ceil((y+w)/h)+1;j++)
    for(let i=floor((x-w)/b)-1;i<=ceil((x+w)/b)+1;i++){
      g.save();g.translate(b*i,h*j);male(g,i,j,zufall(i,j),zoom>.5);g.restore();
    }
  g.restore();
}
export function massstab(g,obj,zoom){
  const n=[1000,500,100][obj],b=n*zoom,x=-b/2;
  g.fillStyle='#162438df';g.fillRect(x-25,360,b+50,89);
  g.fillStyle='#fff';g.fillRect(x,385,b,5);
  for(const a of [0,1])g.fillRect(x+b*a-2,374,4,27);
  g.font='bold 34px sans-serif';g.textAlign='center';g.fillText(n+' µm',0,435);
}
