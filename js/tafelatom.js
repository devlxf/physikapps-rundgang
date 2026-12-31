import { WAERME } from './thermodynamik.js';
import { gasaufgabe } from './modellgas.js';
import { magnetaufgabe } from './spulenenergie.js';
import { STE } from './stephysik.js';
import { ATOM } from './atomauftraege.js';

function skizze(S,id){
  if(id==='pyknometer'||id==='dilatometer'){
    S.k(.45,.4,.14).box(.43,.05,.04,.21).l([[.445,.13],[.445,.35]],'blau');
    if(id==='pyknometer')S.box(.4,.1,.1,.06).t(.86,.14,'Stopfen').t(.86,.4,'V = konst.');
    else S.p(.56,.26,.56,.13,'gelb').t(.72,.19,'Δh').t(.89,.43,'Wasser');
    return;
  }
  if(id==='gasdehnung'){
    S.box(.22,.15,.69,.32).box(.15,.48,.84,.065).box(.43,.04,.26,.38);
    S.box(.43,.21,.26,.025).p(.56,.18,.56,.023,'gelb').t(.56,.32,'V').t(.32,.33,'T').t(.91,.077,'p fest');
    return;
  }
  if(['mischkalorimeter','elektrowaerme','dewarisolierung','stickstoffwaerme','wasserkocher'].includes(id)){
    S.l([[.29,.125],[.29,.49],[.71,.49],[.71,.125]])
      .l([[.246,.125],[.246,.53],[.754,.53],[.754,.125]])
      .l([[.29,.234],[.71,.234]],'blau').t(.42,.34,id==='stickstoffwaerme'?'N_2':'T');
    if(id==='stickstoffwaerme')S.p(.5,.2,.5,.035,'gelb').t(.74,.055,'Δm');
    else if(id==='mischkalorimeter')S.box(.52,.3,.13,.115).p(.58,.065,.58,.274,'gelb').t(.8,.06,'m, c');
    else if(id==='dewarisolierung')S.p(.72,.3,1,.3,'gelb').t(.94,.21,'Q');
    else S.l([[.52,.04],[.52,.39],[.57,.34],[.61,.39],[.64,.34],[.64,.04]],'gelb').t(.87,.07,'U, I');
    return;
  }
  if(id==='gasmodell376'){
    S.box(.38,.035,.28,.46).box(.34,.495,.36,.055).p(.22,.4,.22,.555,'gelb')
      .t(.15,.43,'g').t(.943,.16,'Glasrohr').l([[.66,.15],[.76,.15]])
      .t(.966,.524,'Antrieb').t(.92,.378,'h').p(.81,.476,.81,.26,'blau');
    for(const [a,b] of [[.45,.14],[.5,.32],[.56,.23],[.59,.396],[.51,.44],[.435,.415],[.455,.29]])
      S.k(a,b,.017,'gelb');
    return;
  }
  if(id==='magnetenergie'){
    S.t(.12,.29,'U').l([[.12,.21],[.12,.07],[.5,.07]]).l([[.7,.07],[1,.07],[1,.21]])
      .t(.6,.07,'A').box(.94,.21,.12,.17).t(1.13,.29,'L').l([[1,.38],[1,.53],[.58,.53],[.39,.46]])
      .l([[.12,.37],[.12,.57],[.36,.57]]).l([[.36,.46],[.36,.34]],'gelb')
      .k(.36,.26,.08,'gelb').l([[.36,.18],[.36,.07]],'gelb').t(.54,.26,'Ne');return;
  }
  if(id==='stefrei'){
    S.t(.14,.3,'Q').l([[.14,.21],[.14,.1],[.3,.1]]).l([[.3,.1],[.49,.025]])
      .l([[.49,.1],[.72,.1],[.72,.2]]).box(.66,.2,.12,.17).t(.52,.28,'R')
      .l([[.72,.37],[.72,.5],[.14,.5],[.14,.39]])
      .l([[.72,.1],[1,.1],[1,.21]],'gelb').t(1,.3,'V').l([[1,.39],[1,.5],[.72,.5]],'gelb');return;
  }
  if(id==='ploemopak'){
    S.box(.51,.52,.33,.045).l([[.52,.12],[.78,.38]]).box(.56,.07,.2,.04)
      .p(.09,.24,.63,.24,'blau').p(.63,.24,.63,.51,'blau').p(.7,.5,.7,.02,'gruen')
      .t(.25,.18,'Lampe').t(.96,.24,'Teiler').t(.94,.07,'Okular').t(.32,.54,'Probe');return;
  }
  if(id==='stebruecke'||id==='steteiler'){
    const br=id==='stebruecke';
    S.l([[.15,.22],[.15,.06],[br?.94:.45,.06],[br?.94:.45,.15]]).l([[.15,.37],[.15,.55],[.94,.55],[.94,.47]])
      .t(.15,.29,'U').l([[.45,.06],[.45,.15]]).l([[.45,.24],[.45,.38]]).l([[.45,.47],[.45,.55]])
      .box(.4,.15,.1,.09).box(.4,.38,.1,.09).t(.31,.2,'R1').t(.31,.42,'R2')
      .l([[.45,.31],[.59,.31]]).l([[.79,.31],[.94,.31]]).t(.69,.31,br?'V':'');
    if(br)S.box(.89,.15,.1,.09).box(.89,.38,.1,.09).l([[.94,.24],[.94,.38]]).t(1.09,.2,'R3').t(1.09,.42,'Rx');
    else S.l([[.59,.31],[.94,.31],[.94,.38]]).box(.89,.38,.1,.09).t(1.08,.42,'RL');
    return;
  }
  if(id==='stediode'||id==='steresonanz'){
    const diode=id==='stediode';
    S.l([[.13,.24],[.13,.12],[.36,.12]]).t(.13,.31,'~').l([[.13,.39],[.13,.51],[1,.51],[1,.38]])
      .box(.94,.24,.12,.14).t(1.13,.31,'R').l([[1,.24],[1,.12],[diode?.55:.75,.12]]).box(.36,.06,.19,.12).t(.455,.12,diode?'D':'L');
    if(diode) S.l([[.72,.12],[.72,.28]]).l([[.72,.34],[.72,.51]]);
    else {S.l([[.55,.12],[.68,.12]]).l([[.68,.03],[.68,.21]]).l([[.75,.03],[.75,.21]]).t(.715,.29,'C');return;}
    S.l([[.62,.28],[.82,.28]]).l([[.62,.34],[.82,.34]]).t(.53,.31,'C');return;
  }
  if(id==='paulfalle'){
    for(const d of [-1,1]){
      S.box(.43,.285+.2*d,.34,.045).box(.56+.31*d,.22,.07,.18,'gelb');
      S.p(.6,.31+d*.135,.6,.31+d*.038,'blau');
    }
    S.t(.065,.31,'Ring').t(.936,.095,'Kappe').t(.6,.31,'+');return;
  }
  if(id==='kristallanalyse'){
    for(let i=0;i<3;i++)S.l([[.12,.32+i*.09],[1.08,.32+i*.09]]);
    for(let i=0;i<2;i++)S.p(.16,.06+i*.09,.6,.32+i*.09,'gelb').p(.6,.32+i*.09,1.04,.06+i*.09,'gelb');
    S.t(.32,.25,'θ').t(.9,.25,'θ').t(1.13,.37,'d');return;
  }
  if(id==='kaliumh'){
    S.box(.22,.16,.68,.26).p(.03,.07,.29,.26,'gelb').l([[.29,.21],[.29,.37],[.29,.54],[.84,.54],[.84,.22]])
      .p(.37,.29,.75,.29,'blau').t(.54,.22,'e^-').t(.56,.48,'-   U   +').t(.14,.07,'h f');return;
  }
  if(['rydberg','goniometer'].includes(id)){
    S.p(.07,.31,.43,.31,'gelb').l([[.44,.05],[.44,.56]]).d(.44,.31,1.08,.31).t(.27,.49,'Gitter');
    for(const a of [-1,1])S.p(.44,.31,1.02,.31+a*.24,'rot').p(.44,.31,1.02,.31+a*.16,'blau');
    S.t(.76,.25,'α').t(1.13,.31,'2l');return;
  }
  if(['ablenkkammer','nebelspur'].includes(id)){
    S.box(.07,.26,.12,.1).p(.2,.31,.98,.31,'gelb').t(1.07,.31,'γ');
    for(const [a,f,t] of [[-.12,'rot','α'],[.24,'blau','β^-']]){
      S.s(Array.from({length:36},(_,i)=>[.2+.76*i/35,.31+a*(i/35)**2]),f).t(1.07,.31+a,t);
    }return;
  }
  if(['kernrate','bleischutz','fensterrohr'].includes(id)){
    S.box(.03,.23,.14,.12).p(.18,.29,.69,.29,'gelb').box(.7,.22,.38,.14).t(.89,.15,'Zählrohr').t(.1,.17,'Q');
    if(id==='bleischutz')S.box(.36,.09,.13,.37,'blau').t(.42,.54,'Pb');
    else S.p(.18,.45,.69,.45,'blau',{doppelt:true}).t(.44,.53,'r');return;
  }
  S.box(.1,.14,.98,.31).t(.19,.08,'-').t(.99,.08,'+');
  if(id==='muellerroehre')S.p(.18,.31,.62,.31,'blau').l([[.55,.18],[.73,.42]]).p(.61,.33,.55,.62,'gelb').t(.32,.24,'e^-').t(.64,.6,'h · f');
  else if(['malteserkreuz','kreuzladung','kreuzdrehung','elektronenlinse'].includes(id)){
    if(id==='kreuzladung')S.t(.71,.18,'-').t(.71,.4,'-');
    if(id==='kreuzdrehung'||id==='elektronenlinse')S.p(.34,.08,.91,.08,'rot').t(.29,.08,'B');
    if(id==='elektronenlinse'){
      S.l([[.15,.31],[.59,.18],[1.04,.31]],'gruen').l([[.15,.31],[.59,.44],[1.04,.31]],'gruen');return;
    }
    for(const y of [.21,.31,.41])S.p(.15,.31,y===.31?.65:1.04,y,'gruen');
    S.l([[.66,.25],[.66,.37]]).l([[.6,.31],[.72,.31]]);
  }else for(let j=0;j<7;j++)S.l([[.25+.11*j,.19],[.25+.11*j,.4]],'rot',{dick:3});
}
const index={'₀':'0','₁':'1','₂':'2','₃':'3','ₘ':'m','ₗ':'L','ᵣ':'r','ₓ':'x','ₑ':'e','ₐ':'a','ₙ':'n'};
export const kreide=t=>t.replace(/[₀₁₂₃ₘₗᵣₓₑₐₙ]+/gu,s=>'_{'+[...s].map(c=>index[c]).join('')+'}')
  .replace('ᵢ','_{i}').replace('Û','\\hat{U}').replace('U₋','\\bar{U}').replace('√2','\\sqrt{2}').replace('√(L C)','\\sqrt{L C}').replace('√U_{A}','\\sqrt{U_{A}}')
  .replace(/√\(([^()]*)\)/g,'\\sqrt{$1}').replaceAll('²','^2').replaceAll('∼','proportional').replaceAll('ℓ','l').replaceAll('−','-');
export const ATOMTAFEL=Object.fromEntries([...Object.values(ATOM).flat(),...STE,...WAERME,magnetaufgabe,gasaufgabe].map(v=>[v.id,{
  s:S=>skizze(S,v.id),f:v.formeln.map(kreide),m:kreide(v.merk),tab:v.spalten.map(kreide)
}]));
