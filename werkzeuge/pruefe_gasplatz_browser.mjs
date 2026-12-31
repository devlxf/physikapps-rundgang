// Im frisch gestarteten freien Rundgang mit import('./werkzeuge/pruefe_gasplatz_browser.mjs').then(m=>m.pruefe())
import { Vector3 } from 'three';
import { KANAL315 } from '../js/plan.js';
import { setze } from '../js/beweglich.js';
import { raeumeAlles,stelleVersucheBereit } from '../js/grundzustand.js';
const ok=(b,w)=>{if(!b)throw Error(w);};
const bild=()=>new Promise(requestAnimationFrame);
export async function pruefe(){
  const a=window.rundgang,{versuchsliste:L,geraeteplatz:P,roentgenplatz:R,franckhertz:F,drehscheibe:D}=a;
  const d=document.getElementById('nuklide');
  async function pruefeBereit(){
    const t=performance.now();
    while((!R.steht||!R.kabel||!R.steck)&&performance.now()-t<30000)await bild();
    ok(F.steht&&F.t.ort.rt===D.T&&!D.da,'Franck-Hertz auf dem Rolltisch');
    ok(a.messmikrofon.steht&&a.messmikrofon.t.ort.rt!==D.T,'Mikrofon gegenüber');
    ok(R.steht&&R.raum==='A315'&&R.steck===1,'Schulröntgengerät angeschlossen');
  }
  ok(a.tageszeit==='auto'&&document.querySelector('#tageszeit').value==='auto','Automatik beim Start');
  const icon=new Image();icon.src=document.querySelector('link[rel=icon]').href;await icon.decode();
  ok(icon.naturalWidth===64&&icon.src.endsWith('/heid-tech.png'),'HEID TECH');
  await pruefeBereit();
  try{
    const T=R.t.ort.rt,{x,z,w}=T,c=KANAL315;
    const dose=new Vector3(c.x-c.abstand+c.paar,c.y,c.z-c.front-.024);
    const stecker=()=>R.kabel.stecker.getWorldPosition(new Vector3());
    try{
      ok(stecker().distanceTo(dose)<1e-5,'Netzstecker in der Seitenleiste');
      setze(T,x,z-.1,w);R.zieheKabel();
      ok(stecker().distanceTo(dose)<1e-5,'Stecker beim Verschieben');
      R.auto=false;R.leereMessung();R.start();
      R.zeigen(R.T,.3);
      ok(R.an&&R.auto,'Messfahrt am Netz');
      const n=R.kurve.size;
      setze(T,x,z-1.6,w);R.zieheKabel();
      R.start();R.zeigen(R.T,.3);
      ok(!R.an&&!R.auto&&R.kurve.size===n,'Messfahrt stoppt ohne Strom, bisherige Messpunkte bleiben erhalten');
      ok(!R.steck&&stecker().distanceTo(dose)>1,'Außer Reichweite');
    }finally{setze(T,x,z,w);R.zieheKabel();}
    R.start();ok(R.steck===1&&R.auto,'Wieder angeschlossen und gestartet');
    a.springe('A314');a.steuerung.setze(7.46,7.35,-Math.PI/2,0);a.unruhe(2200);
    await bild();await bild();
    const ziel=a.zielAt(innerWidth/2,innerHeight/2);
    ok(ziel?.text().includes('Nuklidkarte'),'Treffer auf die Karte');
    ziel.tun();await d.querySelector('img').decode();
    ok(d.open&&d.querySelector('img').naturalWidth===4096,'Originalkarte im Lesefenster');
    const marke=d.querySelector('span');
    const springe=i=>d.querySelector('[data-ziel="'+i+'"]').click();
    springe(1);const links=marke.offsetLeft,oben=marke.offsetTop;
    ok(!marke.hidden&&d.querySelector('p').textContent.includes('5730'),'C-14');
    springe(2);
    ok(marke.offsetLeft<links&&marke.offsetTop<oben&&d.querySelector('p').textContent.includes('N-14'),'β⁻-Zerfall');
    const breite=()=>marke.getBoundingClientRect().width,alt=breite();
    d.querySelector('[data-zoom="0.625"]').click();
    ok(breite()<alt,'Verkleinern');
    springe(3);ok(marke.hidden,'Legende');d.close();await bild();
    for(const J of a.garderoben){
      a.springe(J.T.raum);J.leere(true);const index=J.naechste;
      const ende=()=>{for(let i=0;i<18;i++)J.schritt(.1);};
      try{
        for(let i=0;i<8;i++)J.griff.userData.aktion.tun();
        ende();
        ok(!J.frei()&&J.jacken.length===8&&J.jacken.every(j=>j.g.position.distanceTo(j.ort)<1e-5),'Acht Jacken');
        J.jacken[2].griff.userData.aktion.tun();ende();
        ok(J.frei()&&J.jacken.length===7,'Einzelne Jacke abnehmen');
        J.griff.userData.aktion.tun();ende();J.griff.userData.aktion.tun();ende();
        ok(!J.jacken.length,'Garderobe leeren');
      }finally{J.leere(true);J.naechste=index;}
    }
    await L.starte('gasmodell376');
    const E=P.geraet;
    ok(E?.key==='gasplatz'&&E.raum==='A313'&&E.T.kugeln.map(k=>k.count).join()==='100,8,4','Glasrohr in A313');
    const feld=name=>E.felder.find(f=>f.name===name);
    E.umschalten();E.zeigen(E.T,1.5);
    ok(E.T.spulen.visible&&!E.T.box.visible&&E.gas.hoehe>.02,'Magnetantrieb');
    feld('Antrieb').stelle(1);feld('Blick').stelle(2);E.zeigen(E.T,.4);
    ok(E.T.box.visible&&E.T.membran.visible&&!E.T.spulen.visible,'Lautsprecher');
    E.pause=true;const t=E.gas.zeit;E.zeigen(E.T,.2);ok(t===E.gas.zeit,'Pause');
    E.pause=false;feld('Ablauf').stelle(1);E.zeigen(E.T,.3);
    ok(Math.abs(E.gas.zeit-t-.03)<.001,'Zeitlupe');
    feld('Ablauf').stelle(0);E.umschalten();E.zeigen(E.T,4);
    ok(E.gas.hoehe<.01,'Ausschalten');
    P.schliesse();
    await L.starte('drehscheibe');
    ok(!F.steht&&D.da,'Rolltisch zur Drehscheibe wechseln');
  }finally{
    d.close();raeumeAlles(a);stelleVersucheBereit(a);
  }
  await pruefeBereit();
  return 'Glasrohr, Rolltische, Steckdose, Drehscheibe, Jacken, Nuklidkarte, Favicon und Tageszeit geprüft';
}
