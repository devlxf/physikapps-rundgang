import { Anschrieb } from './kreideschrift.js';
import { BLATT, TAFELN, vorne, hinten } from './tafelversuche.js';

// Gleiche Linien wie auf der Schultafel, mit dunkler Tinte für eine helle Folie.
const tinte={weiss:'#172839',gelb:'#ae5805',rot:'#b32b32',blau:'#0956ab',gruen:'#007d5d'};
export function folien(app){
  return app.versuchsliste.VERSUCHE.filter(v=>TAFELN[v.id]).map(v=>[v.id,v.titel]).sort((a,b)=>a[1].localeCompare(b[1],'de'));
}
export function zeichneFolie(canvas,v,rueckseite){
  const k=new Anschrieb(),g=canvas.getContext('2d'),[b,h]=BLATT;
  (rueckseite?hinten:vorne)(k,v.id,v.titel,v.frage);
  g.save();g.fillStyle='#fffcf0';g.fillRect(0,0,canvas.width,canvas.height);
  g.scale(canvas.width/b,canvas.height/h);g.lineCap=g.lineJoin='round';
  for(const s of k.s){
    g.strokeStyle=tinte[s.farbe]||tinte.weiss;g.lineWidth=.0043*s.dick;
    g.beginPath();for(const [x,y] of s.p)g.lineTo(x,y);g.stroke();
  }
  g.restore();
}
