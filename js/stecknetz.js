// DIN A3, ein Knoten pro Buchsenkreuz. Ein STE-Gehäuse belegt die Mitte
// zweier Nachbarkreuze. Auf den beiden oberen Buchsen kann man mit stapelbaren Steckern weiterstecken.
export const pole=['Q+','Q−','V+','V−'];
export const kabel=t=>t==='rot'||t==='blau';
export const block=t=>!kabel(t)&&!pole.includes(t);
export const xy=n=>[n%8,Math.floor(n/8)];
export const ort=n=>'ABCDEF'[n>>3]+(1+n%8);
export const nachbar=(a,b)=>Math.abs(a%8-b%8)+Math.abs((a>>3)-(b>>3))===1;
export const beruehrt=(t,n)=>t.a===n||t.b===n;
export const beispiele=[
  [{art:'Schalter',a:9,b:10,zu:true},{art:'Lampe',a:13,b:21},{art:'rot',a:10,b:13},
    {art:'blau',a:21,b:33},{art:'Q+',a:9},{art:'Q−',a:33},{art:'V+',a:13},{art:'V−',a:21}],
  [{art:1000,a:11,b:19},{art:1000,a:27,b:35},{art:'rot',a:19,b:27},
    {art:'Q+',a:11},{art:'Q−',a:35},{art:'V+',a:27},{art:'V−',a:35}],
  [{art:10000,a:10,b:11},{art:'C',a:13,b:21},{art:'rot',a:11,b:13},
    {art:'Q+',a:10},{art:'Q−',a:21},{art:'V+',a:13},{art:'V−',a:21}],
  [{art:'L',a:10,b:11},{art:100,a:13,b:21},{art:'rot',a:11,b:13},
    {art:'Q+',a:10},{art:'Q−',a:21},{art:'V+',a:13},{art:'V−',a:21}]
];
// An jedem Bausteinanschluss können zwei Leitungen übereinander stecken.
export function pruefeStecker(teile,t){
  if(block(t.art)&&!nachbar(t.a,t.b))return 'Wähle ein direkt benachbartes Kreuz.';
  for(const n of [t.a,t.b]){
    if(n==null)continue;
    const an=teile.filter(p=>beruehrt(p,n)),besetzt=an.some(p=>block(p.art));
    if(block(t.art)&&besetzt)return ort(n)+' ist schon belegt.';
    // Bereits gesteckte Leitungen sitzen nach dem Einsetzen oben am Baustein.
    if(an.length>=((besetzt||block(t.art))?3:5))return ort(n)+' hat keine freie Buchse.';
  }
  return '';
}
export function netz(teile,U,dt=0,speicher=new Map()){
  // Ideale Verbindungen zuerst zusammenfassen. Dadurch ist ein Kurzschluss
  // auch über eine ganze Kette von Leitungen und Schaltern erkennbar.
  const knoten=Array.from({length:48},(_,i)=>i);
  for(const t of teile)if(kabel(t.art)||t.art==='Leiter'||t.zu){
    const a=knoten[t.a],b=knoten[t.b];
    for(let i=0;i<48;i++)if(knoten[i]===b)knoten[i]=a;
  }
  const [p,m,v,w]=pole.map(k=>knoten[teile.find(t=>t.art===k)?.a]);
  const fehlt=p==null||m==null,kurz=!fehlt&&p===m;
  if(fehlt||kurz)return {fehlt,kurz,I:0,V:null,leistung:[]};
  // Zweigstrom von a nach b: g · (Ua − Ub − e). C und L als implizite
  // Euler-Ersatzschaltungen. Ohne Zeitschritt gilt der stationäre Fall.
  const zweige=[];
  teile.forEach((t,i)=>{
    const {art}=t;
    let g,e=0;
    if(typeof art==='number'||art==='Lampe')g=1/(art==='Lampe'?100:art);
    else if(art==='C'&&dt>0){g=.00022/dt;e=speicher.get(t)??0;}
    else if(art==='L'){
      const x=dt>0?.1/dt:0;
      g=1/(20+x);e=-x*(speicher.get(t)??0);
    }else if(art==='D')g=1e-10;
    else return;
    zweige.push({a:knoten[t.a],b:knoten[t.b],g,e,i,t});
  });
  const aktiv=new Set([p,m]);
  for(const n of aktiv)for(const {a,b} of zweige){
    if(n===a)aktiv.add(b);
    if(n===b)aktiv.add(a);
  }
  const frei=[...aktiv].slice(2),dioden=zweige.filter(z=>z.t.art==='D'&&aktiv.has(z.a));
  let pot;
  for(let schritt=0;;schritt++){
    pot=potenziale(frei,zweige,p,m,U);
    const wechsel=dioden.filter(z=>(pot[z.a]-pot[z.b]>.7)!==(z.e>0));
    if(!wechsel.length)break;
    // Bei widersprüchlichen Diodenzuständen keinen falschen Messwert zeigen.
    if(schritt>32)return {instabil:true,I:0,V:null,leistung:[]};
    for(const z of wechsel){
      const leitet=!z.e;
      z.e=leitet?.7:0;
      z.g=leitet?.2:1e-10; // Durchlasswiderstand 5 Ω
    }
  }
  let I=0;const leistung=[];
  for(const {a,b,g,e,i,t} of zweige){
    if(!aktiv.has(a))continue;
    const u=pot[a]-pot[b],strom=(u-e)*g;
    if(dt>0&&t.art==='C')speicher.set(t,u);
    if(dt>0&&t.art==='L')speicher.set(t,strom);
    leistung[i]=strom*u;
    if(a===p)I+=strom;
    if(b===p)I-=strom;
  }
  const V=aktiv.has(v)&&aktiv.has(w)?pot[v]-pot[w]:null;
  return {I:Math.abs(I)<1e-8?0:I,V,leistung,kurz,fehlt};
}

function potenziale(frei,zweige,p,m,U){
  const N=frei.length,A=frei.map(()=>new Float64Array(N+1));
  function beitrag(a,b,g,e){
    const i=frei.indexOf(a),j=frei.indexOf(b);
    if(i<0)return;
    A[i][i]+=g;
    if(j>=0)A[i][j]-=g;
    A[i][N]+=g*(e+(b===p?U:0));
  }
  for(const {a,b,g,e} of zweige){beitrag(a,b,g,e);beitrag(b,a,g,-e);}
  // Bei gegebener Diodenstellung ist die Leitwertmatrix positiv definit.
  for(let i=0;i<N;i++)for(let j=i+1;j<N;j++){
    const q=A[j][i]/A[i][i];
    for(let k=i;k<=N;k++)A[j][k]-=q*A[i][k];
  }
  const pot={[p]:U,[m]:0};
  for(let i=N-1;i>=0;i--){
    let u=A[i][N];
    for(let j=i+1;j<N;j++)u-=A[i][j]*pot[frei[j]];
    pot[frei[i]]=u/A[i][i];
  }
  return pot;
}

// Periodischer Generator, U ist der Effektivwert. Der diskrete Verlauf
// speist auch die Diode und die Energiespeicher mit wechselnder Polarität.
export function wechselnetz(teile,U,f,form=0){
  const n=256,dt=1/(n*f),zustand=new Map(),energiespeicher=teile.filter(t=>t.art==='L'||t.art==='C');
  const eingang=Array.from({length:n},(_,j)=>{
    const x=(j+.5)/n;
    return U*(form===1?Math.sqrt(3)*(1-4*Math.abs(x-.5)):form===2?(x<.5?1:-1):Math.SQRT2*Math.sin(2*Math.PI*x));
  });
  const ausgang=[],leistung=[];
  let I,V,offen;
  // Die Änderung des Anfangswerts nach einer Periode ist im linearen
  // Fall affin. Sekantenschritt für lange Zeitkonstanten (z.B. RC).
  let vorher,fehler;
  for(let k=0;k<(energiespeicher.length?12:1);k++){
    const anfang=energiespeicher.map(t=>zustand.get(t)??0);
    I=V=0;leistung.fill(0);
    for(let i=0;i<n;i++){
      const r=netz(teile,eingang[i],dt,zustand);
      if(r.kurz||r.fehlt||r.instabil)return {...r,eingang,ausgang:[]};
      I+=r.I*r.I;
      offen=r.V==null;
      V+=r.V*r.V;
      ausgang[i]=r.V;
      r.leistung.forEach((p,j)=>{if(teile[j].art==='Lampe')leistung[j]=(leistung[j]??0)+p/n;});
    }
    const diff=energiespeicher.map((t,i)=>(zustand.get(t)??0)-anfang[i]);
    if(diff.every(d=>Math.abs(d)<1e-8))break;
    if(anfang.length===1&&vorher!=null&&k<10&&Math.abs(diff[0]-fehler)>1e-12){
      const kandidat=anfang[0]-diff[0]*(anfang[0]-vorher)/(diff[0]-fehler);
      if(Math.abs(kandidat)<100*U)zustand.set(energiespeicher[0],kandidat);
    }
    vorher=anfang[0];fehler=diff[0];
  }
  return {I:Math.sqrt(I/n),V:offen?null:Math.sqrt(V/n),leistung,eingang,ausgang:offen?[]:ausgang};
}
