// Kurze Einführung zu jedem Versuch, gesprochen beim Öffnen des Versuchsplatzes, und die beiden Stummschalter oben links.
// Texte und Aufnahmen: daten/sprecher.json, assets/ton/versuche. Der Text darf vom Infokasten „Was sich untersuchen lässt“
// abweichen. In der Führung spricht sprecher.js. Im Escape-Room bleiben die Einführungen still, damit nichts verraten wird.
// Dort ruft escape.js erzaehle() auf: eigene Texte zu Beginn, zu jedem Rätsel, an der Truhe und am Ende (Kennungen raetsel…).
import { ton, sprachraum } from './ton.js';

const $=s=>document.querySelector(s);
export const daten={texte:{},ton:{}};
let app=null,platz=null,kennung='',lauf=null,nr=0,danach='',verpasst='';const gehoert=new Set(),spulen=new Map();
export const ladeAnmoderation=()=>fetch('daten/sprecher.json').then(r=>r.ok?r.json():{}).then(d=>Object.assign(daten,d)).catch(()=>{});
const hole=(id,K)=>{ // Aufnahme erst laden, wenn der Versuch geöffnet wird; die letzten acht bleiben im Speicher
  if(!spulen.has(id)){
    spulen.set(id,fetch('assets/ton/versuche/'+daten.ton[id]).then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer();}).then(b=>K.decodeAudioData(b)).catch(()=>{spulen.delete(id);return null;}));
    if(spulen.size>8)spulen.delete(spulen.keys().next().value);
  }
  return spulen.get(id);
};
export const anmoderation={
  get spricht(){return lauf?.id||'';},get kennung(){return kennung;},
  // Text aus dem Escape-Room. anhaengen: erst den laufenden Text zu Ende sprechen
  erzaehle(id,anhaengen=false){verpasst=ton.sprache?'':id;if(anhaengen&&lauf?.fest){danach=id;return;}anmoderation.sage(id,true);},
  sage(id,fest=false){
    anmoderation.schweige();if(!daten.ton[id]||!ton.sprache)return;
    const K=sprachraum(),meins=++nr;if(!K)return;lauf={id,fest};
    hole(id,K).then(b=>{
      if(meins!==nr)return;if(!b||K.state!=='running'){lauf=null;male();return;}
      const q=K.createBufferSource(),g=K.createGain();q.buffer=b;g.gain.value=ton.sprache;q.connect(g);g.connect(K.destination);
      q.onended=()=>{if(meins!==nr)return;const weiter=danach;gehoert.add(id);anmoderation.schweige();if(weiter)anmoderation.sage(weiter,true);};
      lauf={id,q,g,K,fest};q.start(K.currentTime+.35);ton.leiser=true;male();
    });
  },
  schweige(){
    nr++;danach='';const l=lauf;lauf=null;if(!l)return;
    if(l.q){l.q.onended=null;l.g.gain.setTargetAtTime(0,l.K.currentTime,.04);try{l.q.stop(l.K.currentTime+.2);}catch{/* lief noch nicht */}ton.leiser=false;}
    male();
  }
};
// Welcher Versuch steht gerade offen? Zuerst der gewählte Auftrag, sonst der Versuch des Geräts
function offen(){
  if(app.tour?.laeuft||app.escape?.laeuft||app.begruessung?.aktiv)return [null,''];
  const L=app.versuchsliste,P=app.geraeteplatz?.offen?app.geraeteplatz.geraet:app.messplatz?.offen?app.messplatz.versuch||app.messplatz:app.wellenplatz?.offen?app.wellenplatz:app.drehplatz?.offen?app.drehplatz:null;
  if(!P)return [null,''];
  const id=L.auftrag(P);if(id)return [P,id];
  if(P===app.wellenplatz)return [P,'kanal'];if(P===app.drehplatz)return [P,'drehscheibe'];
  const w=P.v?.id;if(w&&daten.texte[w])return [P,w];
  if(P===platz&&kennung)return [P,kennung];                 // Auftrag ausgeblendet: Es bleibt derselbe Versuch
  const passend=L.VERSUCHE.filter(e=>e.start?.geraet&&app[e.start.geraet]===P);
  const eigen=L.VERSUCHE.find(e=>typeof e.start==='function'&&app[e.id]===P); // Motor, Kondensator, Röhre: ein Gerät, ein Versuch
  return [P,(passend.find(e=>{try{return e.passt?.();}catch{return false;}})||passend[0]||eigen)?.id||''];
}
export function schritt(){
  if(lauf?.fest&&app.tour?.laeuft)anmoderation.schweige();
  const [P,id]=offen();
  if(P===platz&&id===kennung)return;
  if(P!==platz)gehoert.clear();
  platz=P;kennung=id;
  if(!id){if(!lauf?.fest)anmoderation.schweige();return;}
  if(gehoert.has(id)||lauf?.id===id)return;
  anmoderation.sage(id);
}
// ---------------------------------------------------------------- Stummschalter
let male=()=>{};
export function richteTonknoepfeEin(lies,merk){
  ton.an=lies('ton','an')!=='aus';ton.stimme=lies('stimme','an')!=='aus';
  const teile=[['#sprecherknopf','#stimme','stimme','stimme','sprache','Sprecher'],['#tonknopf','#ton','an','ton','wirkt','Geräusche']];
  male=()=>{for(const [knopf,haken,,,wirkt,name] of teile){
    const n=$(knopf),an=!!ton[wirkt];n.classList.toggle('stumm',!an);n.title=name+(an?' stumm schalten':' einschalten');n.setAttribute('aria-label',name);n.setAttribute('aria-pressed',String(an));$(haken).checked=an;
  }$('#sprecherknopf').classList.toggle('redet',!!lauf?.q);};
  const stelle=(i,an)=>{
    const [,,feld,name]=teile[i],[,,anderes,anderer]=teile[1-i];
    if(an&&!ton.laut){ton[anderes]=false;merk(anderer,'aus');ton.laut=1;merk('laut',1);} // Der Regler der Führung stand auf null: Nur das Gewählte kommt zurück
    ton[feld]=an;merk(name,an?'an':'aus');
  };
  teile.forEach(([knopf,haken,,,wirkt],i)=>{$(knopf).onclick=e=>{stelle(i,!ton[wirkt]);e.currentTarget.blur();};$(haken).onchange=e=>stelle(i,e.target.checked);});
  ton.beiWechsel.push(()=>{
    if(lauf?.g)lauf.g.gain.value=ton.sprache;
    if(!ton.sprache&&lauf){if(lauf.fest)verpasst=danach||lauf.id;anmoderation.schweige();}
    else if(ton.sprache&&!lauf&&verpasst&&app?.escape?.laeuft)anmoderation.erzaehle(verpasst); // Sprecher mitten im Rätsel eingeschaltet
    else if(ton.sprache&&!lauf&&kennung&&!gehoert.has(kennung)&&app)anmoderation.sage(kennung);
    male();
  });
  male();
}
export function richteAnmoderationEin(a){
  app=a;app.anmoderation=anmoderation;
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&lauf)anmoderation.schweige();});
}
