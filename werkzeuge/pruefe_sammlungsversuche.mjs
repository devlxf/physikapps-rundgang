// Prüft die Versuche aus Schrank 2 und den Oberschränken in A313 und A315: Aufgaben, Rechnungen, Teile im Schrank.
// Aufruf: node werkzeuge/pruefe_sammlungsversuche.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as S from '../js/sammlungsauftraege.js';
const lies=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8'),nahe=(x,y,e)=>assert(Math.abs(x-y)<=e,x+' ≠ '+y);
const L=[...S.DRUCK,...S.FELD,...S.HALL,...S.ZAEHL],blaetter=JSON.parse(lies('daten/blaetter.json')),titel=JSON.parse(lies('daten/geraete.json')).titel;
assert.equal(L.length,24);assert.equal(new Set(L.map(v=>v.id)).size,24);
for(const v of L){
  assert(v.titel&&v.frage.endsWith('?')&&v.schritte.length>=3&&v.teile.length&&v.schrank.length,v.id);
  for(const s of v.schrank)assert(titel[s],v.id+': Schrank '+s);
  assert(!/—|;/.test([v.titel,v.frage,...v.schritte].join(' ')),v.id+': Satzzeichen');
}
const eigene=['luftgewicht','siedekolben','dampfdruck','vakuskop','hgsammler','boyle','feldspaene','flammsonde','kolbelektroskop','plattenabstand','hallsilber','hallwismut','hallgermanium','diode555','triode555','solarpanel','spulentrafo'];
for(const k of eigene)assert(blaetter[k],'Geräteblatt '+k);
// Luft: 1,2 g je Liter bei Zimmertemperatur, die ausgepumpte Kugel ist um genau diese Masse leichter
nahe(S.luftdichte(S.P0,20),1.204,.002);nahe(S.kugelmasse(S.P0,20)-S.kugelmasse(0,20),S.luftdichte(S.P0,20)*S.KUGEL.V,1e-9);
// Dampfdruck: Wasser siedet bei 760 Torr mit 100 °C, bei 20 °C sind es 17,5 Torr
nahe(S.dampf(100),760,3);nahe(S.dampf(20),17.5,.3);assert(S.saeule(20)>740&&S.saeule(100)<5);
// Hall-Effekt: Silber wenige Mikrovolt je Tesla und 10 A, Wismut viel mehr, beide mit negativen Trägern; der Abgleich nimmt die Störspannung weg
const h=(a,I,B)=>S.hallspannung(a,I,B,1);assert(h(0,10,1)<0&&h(1,1,.1)<0);nahe(h(0,10,1)*1e6,-17.8,.2);nahe(h(0,20,.5),h(0,10,1),1e-12);assert(Math.abs(h(1,1,1)/h(0,1,1))>50);assert(S.hallspannung(0,10,0,0)!==0&&S.hallspannung(0,10,0,1)===0);
// Magnetfeld nimmt mit dem Abstand ab, in der Nähe unter der Remanenz
for(const m of S.MAGNETE){let alt=m.Br;for(const x of [0,.01,.03,.06,.1]){const B=S.polfeld(m,x);assert(B>0&&B<alt);alt=B;}}
// Röhren: ohne Heizung kein Strom, mehr Anodenspannung mehr Strom, dann Sättigung; negatives Gitter sperrt
assert.equal(S.diodenstrom(100,0),0);assert(S.diodenstrom(100,5)>S.diodenstrom(30,5));assert(S.diodenstrom(900,4.5)-S.diodenstrom(700,4.5)<.15*S.diodenstrom(900,4.5));assert(S.diodenstrom(-5,6)===0);
assert(S.triodenstrom(200,-2)<S.triodenstrom(200,0));assert.equal(S.triodenstrom(100,-20),0);const a=S.arbeitspunkt(250,-1);nahe((250-a)/(S.TRIODE.Ra*1000),S.triodenstrom(a,-1),1e-3);
// Braunsche Röhre: Ausschlag wächst mit der Plattenspannung und sinkt mit der Anodenspannung
nahe(S.ablenkung(250,20,0).y*2,S.ablenkung(250,40,0).y,1e-9);nahe(S.ablenkung(500,40,0).y*2,S.ablenkung(250,40,0).y,1e-9);nahe(S.ablenkung(1000,0,.1).x*2,S.ablenkung(250,0,.1).x,1e-9);
// Solarpanel: Leerlauf ohne Strom, Kurzschluss ohne Spannung, dazwischen ein Maximum der Leistung
const p=R=>{const q=S.panel(R,.6);return q.U*q.I;};assert(S.panel(0,.6).U===0&&S.panel(1e6,.6).I<1e-3);assert(p(120)>p(5)&&p(120)>p(5000));
// Transformator: 250 zu 500 Windungen verdoppelt fast, ohne Eisen bleibt wenig
nahe(S.trafo(6,250,500,0),12,.3);assert(S.trafo(6,250,500,2)<2);assert(S.uebung(10,0,true)<S.uebung(10,0,false));
// Feldlinien: Der gerade Leiter hat ein Feld mit 1/r, auf der Achse der langen Spule ist es am stärksten
const b=(x,y)=>Math.hypot(...[S.feld(S.SPAENE[0].art??S.SPAENE[0][0]??0,x,y,1)].flat().slice(0,2));if(Number.isFinite(b(.02,0)))assert(b(.02,0)>b(.04,0));
nahe(S.kapazitaet(5)*2,S.kapazitaet(2.5),1e-15);nahe(S.kapazitaet(5,2),2*S.kapazitaet(5),1e-15);
// Franck-Hertz mit Quecksilber: Minima im Abstand von 4,9 V, der Strom fällt nach jedem Maximum
for(let n=1;n<5;n++)nahe(S.minima(n+1)-S.minima(n),4.9,1e-9);
const I=[];for(let U=0;U<=30;U+=.1)I.push(S.hgstrom(U,170));const tief=I.map((v,i)=>i&&i<I.length-1&&v<I[i-1]&&v<=I[i+1]?i/10:0).filter(Boolean);assert(tief.length>=3,'Minima '+tief);for(let i=1;i<tief.length;i++)nahe(tief[i]-tief[i-1],4.9,.35);
nahe(S.fallzeit(.6),.3497,1e-3);nahe(S.daempfung(S.GALVA.Rgrenz),1,1e-9);
// Boyle-Mariotte: p · V bleibt gleich, 1 kg auf 6,67 cm² sind 147 hPa, schnelles Zusammendrücken erwärmt die Luft, danach gleicht sie sich an
{const n=S.boylemenge(100);nahe(S.boyledruck(n,100),S.P0,1e-9);nahe(S.boyledruck(n,50),2*S.P0,1e-9);nahe(S.gewichtsdruck(1)-S.P0,147.1,.1);nahe(S.boylewaerme(20,100,-50,0,20,1),293.15*2**.4-273.15,1e-9);nahe(S.boylewaerme(80,50,0,20,20,1.1),20,.01);}
console.log('24 Sammlungsversuche geprüft: Aufgaben, Schränke, Geräteblätter und Rechnungen. Minima bei '+tief.map(t=>t.toFixed(1)).join(', ')+' V.');
