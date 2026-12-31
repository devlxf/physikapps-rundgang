// Im lokalen Rundgang auf einer frischen Seite in A316 im Browser ausführen mit
// await import('./werkzeuge/pruefe_a316_browser.mjs').then(m => m.pruefe())
// Der Test räumt zuerst die vorbereiteten Versuche ab und prüft dann den Bestand.
import { raeumeAlles } from '../js/grundzustand.js';
import * as lehr from '../js/lehrmittel.js';

function pruefeWert(ok,fehler){
  if(!ok)throw new Error(fehler);
}
async function warteBis(test){
  const ende=performance.now()+12000;
  while(!test()){
    pruefeWert(performance.now()<ende,'Der Gerätewechsel dauerte zu lange.');
    await new Promise(resolve=>setTimeout(resolve,80));
  }
}
export async function pruefe(){
  const {versuchsliste:L,geraeteplatz:P,messmikrofon:M,handspektroskop:H,taschenspektroskop:T,steuerung}=window.rundgang;
  pruefeWert(steuerung.raum==='A316'&&!lehr.hand&&!P.offen,'In A316 mit leeren Händen starten.');
  for(let i=0;i<4&&!window.rundgang.einrichten.fertig;i++)await warteBis(()=>window.rundgang.einrichten.fertig).catch(()=>{}); // sonst stellt freiaufbau.js währenddessen Geräte hin
  const etui=M.einzeln.find(t=>t.modell==='mikrofonetui'), karton=H.karton;
  const anzahl=()=>karton.inhalt.filter(t=>!t.draussen&&!t.fort).length;
  if (M.vonAnfang||H.vonAnfang){
    raeumeAlles(window.rundgang);
    await warteBis(()=>!etui.fort&&!etui.draussen&&anzahl()===20);
  }
  pruefeWert(!etui.draussen&&!etui.fort&&anzahl()===20,'Etui und alle Bausätze müssen im Schrank liegen.');
  await lehr.nimm(etui);
  const koerper=etui.koerper;
  await L.starte('mikrofonton');
  for(let i=0;i<3;i++){
    if(i)await L.starte('mikrofonton');
    pruefeWert(P.geraet===M&&M.steht,'Aufbau des Messmikrofons Nr. '+(i+1)+' fehlgeschlagen.');
    pruefeWert(!lehr.hand&&etui.fort&&!etui.draussen&&!koerper.parent,'Das Etui ist noch sichtbar.');
    M.abbauen();
    if(i===1)await warteBis(()=>!M.t.draussen);
  }
  pruefeWert(!etui.fort,'Das Mikrofon fehlt nach dem Abbau.');
  const bogen=karton.inhalt[12];
  await lehr.nimm(bogen);
  await L.starteAm({teil:bogen,geraet:bogen.geraet});
  pruefeWert(P.geraet===H&&bogen.fort&&!karton.fort&&anzahl()===19,'Falscher Bestand während des Baus.');
  for(let i=0;i<8;i++)H.weiter();
  H.winkel=0;H.weiter();H.weiter();
  for(const g of [H,T]){
    if(g===T)await L.starte('taschenspektroskop');
    pruefeWert(P.geraet===g&&!g.feld?.isConnected,'Spektrum vor dem Blick durchs Okular.');
    for(const i of [0,1]){
      g.auswaehlen(i);g.schraube();
      await warteBis(()=>g.montiert&&!g.drehung);
      g.blicke();await warteBis(()=>g.feld?.isConnected);
      pruefeWert(g.quelle===i,'Falsche Lampe.');
      const r=g.feld.getBoundingClientRect();
      g.feld.dispatchEvent(new WheelEvent('wheel',{clientX:r.left+r.width*.55,clientY:r.top+r.height*.5,deltaY:-150,cancelable:true}));
      pruefeWert(g.zoom>1 && g.panX<0,'Die Spektrallinie bleibt beim Zoomen nicht unter dem Mauszeiger.');
      g.vergroessere(6);
      pruefeWert(g.zoom===5,'Okularzoom überschreitet die Obergrenze.');
      g.feld.click();await warteBis(()=>!g.feld.isConnected);
      pruefeWert(g.zoom===1 && !g.panX && !g.panY,'Nach dem Absetzen ist das Okular noch vergrößert.');
      g.schraube();await warteBis(()=>!g.montiert&&!g.drehung);
    }
    g.abbauen();
    pruefeWert(anzahl()===20,'Der Bausatz fehlt nach dem Abbau.');
  }
  return 'Etui, drei Aufbauten, Bestand 20–19–20 und beide Okulare mit Lampenwechsel geprüft.';
}

// Separat mit m.pruefeLaser(). Am selben Ort muss beim Wechsel von d = 0,50
// auf 0,75 mm die erste dunkle Stelle erscheinen, auch in der Bankansicht.
export async function pruefeLaser(){
  const {versuchsliste:L,geraeteplatz:P,laserbank:G}=window.rundgang;
  await L.starte('laserdoppelspalt');
  pruefeWert(P.geraet===G && !G.nah,'Bankansicht fehlt.');
  try{
    const flaeche=G.T.schirm.children.find(m=>m.material?.map===G.muster);
    pruefeWert(flaeche && Math.abs(flaeche.rotation.y+Math.PI/2)<1e-6 && !flaeche.rotation.z,
      'Die Textur muss waagerecht auf der dem Laser zugewandten Fläche liegen.');
    const tafel=document.querySelector('#gfelder canvas.gbild');
    const minimum=G.L*Math.tan(Math.asin(532e-6/(2*.75)));
    const lese=(c,y)=>c.getContext('2d').getImageData(Math.floor(c.width*(.5+minimum/G.breite)),y,1,1).data[1];
    const bilder=()=>[lese(flaeche.material.map.image,542),lese(tafel,Math.round((542-208)*tafel.height/896))];
    await warteBis(()=>bilder().every(w=>w>160));
    const gruppe=G.T.faecher.gruppe;
    const feld=name=>G.felder.find(f=>f.name===name);
    const schalte=()=>G.felder.find(f=>f.art==='knoepfe').liste[0].tun();
    const treffer=()=>{
      G.aktualisiere();
      const {width,height}=flaeche.geometry.parameters;
      const strahlen=gruppe.children.filter(m=>m.visible&&m.geometry.type==='CylinderGeometry');
      const {spitzen}=G.T.profil;
      pruefeWert(gruppe.visible&&strahlen.length===spitzen.length&&strahlen.length>1,'Lichtfächer unvollständig.');
      for(const [j,s] of strahlen.entries()){
        const ende=s.localToWorld(s.position.clone().set(0,.5,0));
        const ziel=flaeche.localToWorld(flaeche.position.clone().set(width*spitzen[j].u,height*(.5-542/1280),0));
        pruefeWert(ende.distanceTo(ziel)<1e-6,'Die Strahlen treffen nicht die Maxima auf dem Schirm.');
      }
      return strahlen.length;
    };
    pruefeWert(!gruppe.visible,'Der Strahlengang muss anfangs ausgeblendet sein.');
    schalte();
    const anzahl=[treffer()];
    const vorher=bilder(),version=G.muster.version;
    G.felder.find(f=>f.name?.startsWith('Spaltzahl')).stelle(1);
    await warteBis(()=>G.muster.version>version && bilder().every(w=>w<90));
    pruefeWert(G.blende[1]===.75 && G.T.einsatz[4].visible,'Falsche Blende.');
    const nachher=bilder();
    anzahl.push(treffer());
    for(const art of [1,2]){
      feld('Blende').stelle(art);
      feld('Schirmweite L').stelle(890);
      feld('Ausschnitt auf dem Schirm').stelle(0);
      anzahl.push(treffer());
    }
    G.schalter.tun();G.aktualisiere();
    pruefeWert(!gruppe.visible,'Strahlen bei ausgeschaltetem Laser.');
    G.schalter.tun();feld('Blick').stelle(1);G.aktualisiere();
    pruefeWert(!gruppe.visible,'Strahlen verdecken die Messansicht.');
    feld('Blick').stelle(3);treffer();
    schalte();G.aktualisiere();
    pruefeWert(!gruppe.visible,'Strahlen lassen sich nicht ausblenden.');
    return {vorher,nachher,anzahl};
  }finally{G.abbauen();}
}

export async function pruefePrisma(){
  const {versuchsliste:L,geraeteplatz:P}=window.rundgang;
  await L.starte('grossprisma');
  const G=P.geraet;
  pruefeWert(G?.key==='prismenplatz','Das große Prisma fehlt.');
  const stelle=(name,x)=>G.felder.find(f=>f.name===name).stelle(x);
  try{
    const breite=G.spektrumbreite;
    stelle('Blick',3);
    G.aktualisiere();
    const winkel=G.T.winkel, textur=winkel.material.map, stand=textur.version;
    pruefeWert(winkel.visible,'Winkel im Glas fehlen.');
    stelle('Einfallswinkel α',50);
    G.aktualisiere();
    pruefeWert(textur.version>stand,'Winkelbild bleibt beim Drehen stehen.');
    stelle('Blick',0);
    G.aktualisiere();
    pruefeWert(!winkel.visible,'Winkel lassen sich nicht ausblenden.');
    pruefeWert(breite>G.spektrumbreite&&G.spektrumbreite>0,'Falsche Dispersion.');
    await L.starte('minimalablenkung');
    stelle('Einfallswinkel α',49.5);
    pruefeWert(G.art===1&&Math.abs(G.messungGlas.aus-G.alpha)<.1,'Kein symmetrischer Lichtweg am Minimum.');
    await L.starte('prismagrenze');
    stelle('Einfallswinkel α',30);
    stelle('Blick',2);
    for(const [nm,nr] of [[405,1],[650,0]]){
      stelle('Wellenlänge',nm);
      await warteBis(()=>G.T.ziel===nr);
      pruefeWert(G.art===2&&G.messungGlas.nr===nr&&G.T.schirme[nr].visible,'Falscher Schirm bei '+nm+' nm.');
    }
    return 'Dispersion, Minimum und Schirmwechsel bei 30° geprüft.';
  }finally{G.abbauen();}
}

export async function pruefeHoerweg(){
  const {versuchsliste:L,geraeteplatz:P,steuerung:st,hoerweg:H}=window.rundgang;
  await L.starte('hoerweg');
  try{
    pruefeWert(P.geraet===H&&H.einzeln.some(t=>t.modell==='s12'),'Leybold S 12 fehlt.');
    pruefeWert(H.einzeln.some(t=>t.modell==='lautsprecherbrett'&&t.fort),'Brett ist noch im Fach.');
    H.starte();
    pruefeWert(H.gang&&!P.offen&&st.aktiv,'Hörgang ist nicht begehbar.');
    const {x,z,gier,neig}=st, mitte=H.meter.value;
    const gehe=dx=>{
      st.setze(x+dx,z,gier,neig);
      pruefeWert(Math.hypot(st.x-x-dx,st.z-z)<.02,'Gehweg ist versperrt.');
      H.schritt(0);
      return H.meter.value;
    };
    const links=gehe(-.55), rechts=gehe(.55);
    pruefeWert(mitte>.1&&Math.max(links,rechts)<mitte*.15,'Erstes Minimum beiderseits der Mitte fehlt.');
    pruefeWert(gehe(1.2)>mitte*.7,'Nächstes Maximum fehlt.');
    H.zurueckZumTisch();
    pruefeWert(!H.gang&&H.anzeige.hidden&&P.geraet===H,'Rückkehr zum Generator fehlgeschlagen.');
    H.felder.find(f=>f.name==='Polung der Lautsprecher').stelle(1);
    H.starte();
    pruefeWert(H.meter.value<.001,'Nach Umpolen kein Minimum in der Mitte.');
    return {mitte,links,rechts};
  }finally{H.abbauen();}
}
