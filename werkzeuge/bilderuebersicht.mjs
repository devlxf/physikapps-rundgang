// Schlusskontrolle: baut jeden Versuch einmal auf, macht ein Bild davon und schreibt eine Seite mit Bild, Direktlink und Anmoderation.
// Ergebnis: unterlagen/versuche.html und unterlagen/versuche/<kennung>.jpg, bleibt also nur auf diesem Rechner.
//   python3 -m http.server 8317                                                     (im Projektordner)
//   google-chrome --headless=new --remote-debugging-port=9555 --user-data-dir=/tmp/uebersicht about:blank
//   node werkzeuge/bilderuebersicht.mjs 9555 http://localhost:8317/ [kennung …]    ohne Kennung: alle, dauert gut eine Stunde
//   node werkzeuge/bilderuebersicht.mjs seite                                       nur die Seite neu schreiben
import fs from 'node:fs';
import path from 'node:path';
const WURZEL=path.resolve(import.meta.dirname,'..')+'/',ZIEL=WURZEL+'unterlagen/versuche/',LISTE=ZIEL+'liste.json';
const [port,adresse='http://localhost:8317/',...nur]=process.argv.slice(2);
fs.mkdirSync(ZIEL,{recursive:true});
const daten=fs.existsSync(LISTE)?JSON.parse(fs.readFileSync(LISTE,'utf8')):{versuche:{}};
const pause=n=>new Promise(r=>setTimeout(r,n));

async function durchlauf(){
  const tab=(await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(t=>t.type==='page'),ws=new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise(r=>{ws.onopen=r;});
  let nr=1,jetzt=[];const offen=new Map();
  ws.onmessage=({data})=>{
    const {id,result,method,params,error}=JSON.parse(data);
    if(method==='Runtime.exceptionThrown')jetzt.push((params.exceptionDetails.exception?.description||params.exceptionDetails.text).slice(0,300));
    if(method==='Runtime.consoleAPICalled'&&params.type==='error')jetzt.push(params.args.map(v=>v.value||v.description).join(' ').slice(0,300));
    if(id)offen.get(id)?.(error||result);
  };
  const ruf=(method,params={})=>new Promise(r=>{const id=nr++;offen.set(id,r);ws.send(JSON.stringify({id,method,params}));});
  const rechne=async x=>{const r=await ruf('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true,userGesture:true});return r.exceptionDetails?{fehler:(r.exceptionDetails.exception?.description||r.exceptionDetails.text).slice(0,300)}:r.result?.value;};
  for(const m of ['Runtime.enable','Page.enable','Network.enable'])await ruf(m);
  await ruf('Network.setCacheDisabled',{cacheDisabled:true});
  await ruf('Emulation.setDeviceMetricsOverride',{width:1100,height:660,deviceScaleFactor:1,mobile:false});
  await ruf('Page.navigate',{url:adresse});await pause(4000);
  await rechne(`(async()=>{for(let i=0;i<400&&!document.querySelector('#los')?.onclick;i++)await new Promise(r=>setTimeout(r,500));document.querySelector('#los').click();const a=window.a=window.rundgang;a.steuerung.ohneFang=true;a.begruessung?.beende();a.setzeGuete('spar');a.zahlenschloss.erfrage=()=>Promise.resolve(true);return 1;})()`);
  const kopf=await rechne(`(async()=>{const m=await import('./js/versuchsliste.js');return {bereiche:m.BEREICHE,gruppen:m.GRUPPEN,alle:m.VERSUCHE.map(e=>({id:e.id,titel:e.titel,frage:e.frage,gruppe:e.gruppe}))};})()`);
  daten.bereiche=kopf.bereiche;daten.gruppen=kopf.gruppen;daten.folge=kopf.alle.map(e=>e.id);
  for(const e of kopf.alle)daten.versuche[e.id]={...daten.versuche[e.id],...e};
  const liste=kopf.alle.filter(e=>!nur.length||nur.includes(e.id));let i=0;
  for(const e of liste){
    jetzt=[];
    const r=await Promise.race([rechne(`(async()=>{await a.versuchsliste.starte(${JSON.stringify(e.id)});await new Promise(r=>setTimeout(r,2800));
      const G=a.geraeteplatz?.offen?a.geraeteplatz.geraet:a.messplatz?.offen?a.messplatz.versuch||a.messplatz:a.wellenplatz?.offen?a.wellenplatz:a.drehplatz?.offen?a.drehplatz:null;
      for(let i=0;i<40&&[G,G?.zweit,G?.netz,G?.zuleitung].some(k=>k?.anschluss&&k.steck!==1);i++)await new Promise(r=>setTimeout(r,500)); // bis der Stecker sitzt
      return {offen:!!G,raum:a.steuerung.raum,ansage:a.anmoderation.kennung,strom:[G,G?.zweit,G?.netz,G?.zuleitung].some(k=>k?.anschluss)?([G,G?.zweit,G?.netz,G?.zuleitung].every(k=>!k?.anschluss||k.steck===1)?'Terminal':'Kabel unterwegs'):G?.amNetz||G?.T?.netz?.steckt||typeof G?.zuleitung==='function'?'Steckdose':''};})()`),pause(90000).then(()=>({fehler:'Zeit abgelaufen'}))]);
    if(r?.fehler)jetzt.push(r.fehler);else{if(!r.offen)jetzt.push('Kein Versuchsplatz offen');if(r.ansage!==e.id)jetzt.push('Anmoderation gehört zu: '+(r.ansage||'nichts'));}
    const b=await ruf('Page.captureScreenshot',{format:'jpeg',quality:72});if(b.data)fs.writeFileSync(ZIEL+e.id+'.jpg',Buffer.from(b.data,'base64'));
    Object.assign(daten.versuche[e.id],{raum:r?.raum,strom:r?.strom,fehler:jetzt,stand:new Date().toISOString().slice(0,16)});
    fs.writeFileSync(LISTE,JSON.stringify(daten));
    console.log(++i+'/'+liste.length,e.id,r?.strom||'',jetzt.join(' | '));
  }
  ws.close();
}

const sicher=t=>String(t??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
function seite(){
  const {texte={},ton={}}=JSON.parse(fs.readFileSync(WURZEL+'daten/sprecher.json','utf8')),V=(daten.folge||[]).map(id=>daten.versuche[id]),bereich=e=>daten.gruppen[e.gruppe]?.[2]||'';
  const karte=e=>`<article data-b="${bereich(e)}" data-t="${sicher([e.id,e.titel,e.frage,e.raum,texte[e.id]].join(' ').toLowerCase())}"${e.fehler?.length?' class="achtung"':''}><a href="../index.html#/versuch/${e.id}" target="rundgang"><img loading="lazy" src="versuche/${e.id}.jpg?${encodeURIComponent(e.stand||'')}" alt=""><h3>${sicher(e.titel)}</h3></a><small>${sicher(e.raum||'')}${e.strom?' · '+sicher(e.strom):''} · ${e.id}</small>${texte[e.id]?`<p>${ton[e.id]?`<button data-ton="${ton[e.id]}" aria-label="Anmoderation anhören">▶</button> `:''}${sicher(texte[e.id])}</p>`:''}${(e.fehler||[]).map(f=>`<p class="f">${sicher(f)}</p>`).join('')}</article>`;
  const gruppen=[];for(const e of V){let g=gruppen.find(g=>g[0]===e.gruppe);if(!g)gruppen.push(g=[e.gruppe,[]]);g[1].push(e);}
  fs.writeFileSync(WURZEL+'unterlagen/versuche.html',`<!doctype html><html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Alle Versuche im Bild (nur auf diesem Rechner)</title><style>
*{box-sizing:border-box}body{font:16px/1.45 Arial,Helvetica,sans-serif;margin:0;color:#17203a;background:#f3f4f4}header{position:sticky;top:0;z-index:2;background:#17203a;color:#fff;padding:.8rem 1.2rem;display:flex;flex-wrap:wrap;gap:.5rem;align-items:center}h1{font-size:1.15rem;margin:0 1rem 0 0}header input{font:inherit;padding:.4rem .6rem;border:0;border-radius:4px;flex:1 1 14rem;max-width:26rem}header button{font:inherit;font-size:.9rem;border:0;border-radius:4px;padding:.4rem .7rem;background:#33406a;color:#fff;cursor:pointer}header button[aria-pressed=true]{background:#56B7E0;color:#17203a}
main{padding:0 1.2rem 3rem}h2{font-size:1.1rem;margin:1.6rem 0 .6rem}section>div{display:grid;gap:14px;grid-template-columns:repeat(auto-fill,minmax(300px,1fr))}article{background:#fff;border-radius:6px;overflow:hidden;padding-bottom:.6rem}article.achtung{outline:3px solid #E94362}article a{color:inherit;text-decoration:none}article a:hover h3{text-decoration:underline}img{width:100%;aspect-ratio:5/3;object-fit:cover;display:block;background:#ddd}h3{font-size:1rem;margin:.6rem .8rem .1rem}small{margin:0 .8rem;color:#5a6480}article p{margin:.4rem .8rem 0;font-size:.92rem}.f{color:#b3203c}article button{border:0;border-radius:50%;width:1.9rem;height:1.9rem;background:#3E57A3;color:#fff;cursor:pointer}article button.an{background:#48AE83}[hidden]{display:none!important}</style>
<header><h1>${V.length} Versuche</h1><input type="search" placeholder="Suchen, zum Beispiel Spule oder A313" aria-label="Suchen"><button data-b="" aria-pressed="true">alle</button>${Object.entries(daten.bereiche).map(([k,t])=>`<button data-b="${k}" aria-pressed="false">${sicher(t)}</button>`).join('')}</header><main>
${gruppen.map(([k,l])=>`<section><h2>${sicher(daten.gruppen[k]?.[0]||k)}</h2><div>${l.map(karte).join('\n')}</div></section>`).join('\n')}</main>
<script>const Q=s=>[...document.querySelectorAll(s)],feld=document.querySelector('input');let b='',ton=null;const filter=()=>{const w=feld.value.toLowerCase().split(/\\s+/).filter(Boolean);for(const s of Q('section')){let da=0;for(const a of s.querySelectorAll('article')){a.hidden=!!(b&&a.dataset.b!==b)||!w.every(x=>a.dataset.t.includes(x));da+=!a.hidden;}s.hidden=!da;}};
feld.oninput=filter;for(const k of Q('header button'))k.onclick=()=>{b=k.dataset.b;for(const n of Q('header button'))n.setAttribute('aria-pressed',n===k);filter();scrollTo(0,0);};
for(const k of Q('article button'))k.onclick=()=>{const an=k.classList.contains('an');ton?.pause();for(const n of Q('.an'))n.classList.remove('an');if(an)return;ton=new Audio('../assets/ton/versuche/'+k.dataset.ton);ton.onended=()=>k.classList.remove('an');k.classList.add('an');ton.play();};</script></html>
`);
  const f=V.filter(e=>e.fehler?.length);console.log('unterlagen/versuche.html:',V.length,'Versuche,',f.length,'mit Hinweis',f.map(e=>e.id).join(', '));
}
if(port&&port!=='seite')await durchlauf();
seite();process.exit(0);
