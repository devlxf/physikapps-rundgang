// Sucht in allen Modulen nach Namen, die nirgends erklärt oder eingebunden sind (vergessener Import), und nach Importen, die es im
// Zielmodul nicht gibt. Beides fällt sonst erst auf, wenn jemand genau diese Taste drückt.
//   node werkzeuge/pruefe_namen.mjs
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
if(!process.execArgv.includes('--expose-internals')){ // der Zerleger steckt in Node selbst
  process.exit(spawnSync(process.execPath,['--expose-internals','--no-warnings',import.meta.filename],{stdio:'inherit'}).status??1);
}
const {parse}=createRequire(import.meta.url)('internal/deps/acorn/acorn/dist/acorn');
const BEKANNT=new Set([...Object.getOwnPropertyNames(globalThis),...`window document navigator location history screen localStorage sessionStorage caches self clients registration skipWaiting
 requestAnimationFrame cancelAnimationFrame matchMedia getComputedStyle innerWidth innerHeight devicePixelRatio addEventListener removeEventListener dispatchEvent
 Image Audio AudioContext OfflineAudioContext OffscreenCanvas ImageData Path2D createImageBitmap ResizeObserver IntersectionObserver MutationObserver FileReader
 XMLSerializer CanvasRenderingContext2D WheelEvent XRRigidTransform HTMLElement Element Node Option KeyboardEvent MouseEvent PointerEvent CustomEvent speechSynthesis SpeechSynthesisUtterance scrollTo alert confirm undefined NaN Infinity arguments CSS isSecureContext visualViewport FontFace`.split(/\s+/)]);
const WURZEL=new URL('../js/',import.meta.url),dateien=[...fs.readdirSync(WURZEL),...fs.readdirSync(new URL('vr/',WURZEL)).map(n=>'vr/'+n)].filter(n=>n.endsWith('.js')).sort();
const baeume=new Map(dateien.map(n=>[n,parse(fs.readFileSync(new URL(n,WURZEL),'utf8'),{ecmaVersion:'latest',sourceType:'module',locations:true})]));
const muster=(p,aus=[])=>{ // Namen eines Musters: a, {a,b:c=1,...d}, [a,b]
  if(!p)return aus;
  if(p.type==='Identifier')aus.push(p.name);
  else if(p.type==='ObjectPattern')for(const q of p.properties)muster(q.value||q.argument,aus);
  else if(p.type==='ArrayPattern')for(const q of p.elements)muster(q,aus);
  else if(p.type==='AssignmentPattern')muster(p.left,aus);
  else if(p.type==='RestElement')muster(p.argument,aus);
  return aus;
};
const ausfuhr=new Map();
const namenAus=n=>{
  if(ausfuhr.has(n))return ausfuhr.get(n);
  const E=new Set();ausfuhr.set(n,E);
  for(const k of baeume.get(n)?.body||[]){
    if(k.type==='ExportDefaultDeclaration')E.add('default');
    if(k.type==='ExportNamedDeclaration'){
      for(const s of k.specifiers)E.add(s.exported.name);
      const d=k.declaration;if(d?.declarations)for(const v of d.declarations)muster(v.id).forEach(x=>E.add(x));else if(d?.id)E.add(d.id.name);
    }
    if(k.type==='ExportAllDeclaration'&&k.source.value.startsWith('./')){if(k.exported)E.add(k.exported.name);else namenAus(k.source.value.slice(2)).forEach(x=>E.add(x));}
  }
  return E;
};
let fehler=0;const melde=(n,k,t)=>{fehler++;console.log(`js/${n}:${k.loc.start.line}  ${t}`);};
for(const [n,baum] of baeume){
  for(const k of baum.body)if(/^(Import|Export(Named|All))Declaration$/.test(k.type)&&/^\.\.?\//.test(k.source?.value||'')){
    const ziel=new URL(k.source.value,new URL(n,WURZEL)).href.slice(WURZEL.href.length); // auch aus js/vr heraus
    if(!new URL(k.source.value,new URL(n,WURZEL)).href.startsWith(WURZEL.href))continue;
    if(!baeume.has(ziel)){melde(n,k,'Modul fehlt: '+ziel);continue;}
    for(const s of k.specifiers||[]){const w=s.imported?.name||(k.type==='ExportNamedDeclaration'&&s.local?.name)||(s.type==='ImportDefaultSpecifier'&&'default');if(w&&!namenAus(ziel).has(w))melde(n,k,`${ziel} hat kein „${w}“`);}
  }
  const raum=(oben,namen=[])=>({oben,namen:new Set(namen)}),kennt=(r,x)=>{for(;r;r=r.oben)if(r.namen.has(x))return true;return BEKANNT.has(x);};
  // var und Funktionen gelten in der ganzen Funktion, let, const und class im Block
  const sammleVar=(k,S)=>{if(!k||typeof k!=='object')return;if(Array.isArray(k)){for(const q of k)sammleVar(q,S);return;}if(!k.type)return;if(k.type==='VariableDeclaration'&&k.kind==='var')for(const v of k.declarations)muster(v.id).forEach(x=>S.add(x));if(/Function|Class/.test(k.type))return;for(const f in k)if(f!=='loc')sammleVar(k[f],S);};
  const sammleBlock=(l,S)=>{for(let k of l){if(/^Export(Named|Default)Declaration$/.test(k.type))k=k.declaration||k;if(k.type==='VariableDeclaration')for(const v of k.declarations)muster(v.id).forEach(x=>S.add(x));else if(/^(Function|Class)Declaration$/.test(k.type)&&k.id)S.add(k.id.name);else if(k.type==='ImportDeclaration')for(const s of k.specifiers)S.add(s.local.name);}};
  const vorgaben=(p,r)=>{if(!p)return;if(p.type==='AssignmentPattern'){vorgaben(p.left,r);geh(p.right,r);}else if(p.type==='ObjectPattern')for(const q of p.properties){if(q.computed)geh(q.key,r);vorgaben(q.value||q.argument,r);}else if(p.type==='ArrayPattern')p.elements.forEach(q=>vorgaben(q,r));else if(p.type==='RestElement')vorgaben(p.argument,r);else if(p.type==='MemberExpression')geh(p,r);};
  function geh(k,r){
    if(!k)return;if(Array.isArray(k)){for(const q of k)geh(q,r);return;}
    switch(k.type){
      case 'Identifier':if(!kennt(r,k.name))melde(n,k,'unbekannter Name: '+k.name);return;
      case 'MemberExpression':geh(k.object,r);if(k.computed)geh(k.property,r);return;
      case 'Property':case 'MethodDefinition':case 'PropertyDefinition':if(k.computed)geh(k.key,r);geh(k.value,r);return;
      case 'ImportDeclaration':case 'BreakStatement':case 'ContinueStatement':case 'MetaProperty':case 'ExportAllDeclaration':return;
      case 'LabeledStatement':geh(k.body,r);return;
      case 'ExportNamedDeclaration':if(k.source)return;if(k.declaration)geh(k.declaration,r);else for(const s of k.specifiers)geh(s.local,r);return;
      case 'VariableDeclaration':for(const v of k.declarations){vorgaben(v.id,r);geh(v.init,r);}return;
      case 'AssignmentExpression':if(/Pattern$/.test(k.left.type)){vorgaben(k.left,r);for(const x of muster(k.left))if(!kennt(r,x))melde(n,k,'unbekannter Name: '+x);}else geh(k.left,r);geh(k.right,r);return;
      case 'FunctionDeclaration':case 'FunctionExpression':case 'ArrowFunctionExpression':{const s=raum(r,k.params.flatMap(p=>muster(p)));if(k.type!=='ArrowFunctionExpression')s.namen.add('arguments');if(k.id)s.namen.add(k.id.name);sammleVar(k.body,s.namen);k.params.forEach(p=>vorgaben(p,s));geh(k.body,s);return;}
      case 'ClassDeclaration':case 'ClassExpression':{const s=raum(r,k.id?[k.id.name]:[]);geh(k.superClass,s);geh(k.body.body,s);return;}
      case 'BlockStatement':case 'StaticBlock':{const s=raum(r);sammleBlock(k.body,s.namen);geh(k.body,s);return;}
      case 'SwitchStatement':{geh(k.discriminant,r);const s=raum(r);sammleBlock(k.cases.flatMap(c=>c.consequent),s.namen);for(const c of k.cases){geh(c.test,s);geh(c.consequent,s);}return;}
      case 'ForStatement':case 'ForInStatement':case 'ForOfStatement':{const s=raum(r),a=k.init||k.left;if(a?.type==='VariableDeclaration')sammleBlock([a],s.namen);if(/Pattern$/.test(a?.type))vorgaben(a,s);else geh(a,s);geh(k.right,s);geh(k.test,s);geh(k.update,s);geh(k.body,s);return;}
      case 'CatchClause':{const s=raum(r,muster(k.param));geh(k.body,s);return;}
      default:for(const f in k)if(f!=='loc'&&k[f]&&typeof k[f]==='object'&&(Array.isArray(k[f])||k[f].type))geh(k[f],r);
    }
  }
  const haupt=raum(null);sammleBlock(baum.body,haupt.namen);sammleVar(baum.body,haupt.namen);geh(baum.body,haupt);
}
// Jeder Modellname darf nur einmal vergeben sein, sonst steht beim einen Versuch das Gerät des anderen auf dem Tisch.
// Bei Materialien stört es nur, wenn sich die Oberflächen unterscheiden. Diese Paare sind gleich oder fast gleich:
const DOPPELT=new Set(['pvcgrau','boxschwarz','blei','styropor','gummirot','acryl','plexi']),vergeben=new Map();
for(const [n,baum] of baeume){
  const merke=(art,x,k)=>{const s=art+x,alt=vergeben.get(s);if(alt&&!(art==='Material '&&DOPPELT.has(x)))melde(n,k,`${s} gibt es schon in js/${alt}`);vergeben.set(s,n);};
  const such=k=>{
    if(!k||typeof k!=='object')return;if(Array.isArray(k)){k.forEach(such);return;}if(!k.type)return;
    if(k.type==='AssignmentExpression'&&k.left.type==='MemberExpression'&&k.left.object.name==='MODELLE'&&!k.left.computed)merke('Modell ',k.left.property.name,k);
    if(k.type==='CallExpression'&&k.callee.name==='neueMaterialien'&&k.arguments[0]?.type==='ObjectExpression')for(const p of k.arguments[0].properties)if(p.key&&!p.computed)merke('Material ',p.key.name??p.key.value,p);
    for(const f in k)if(f!=='loc')such(k[f]);
  };such(baum.body);
}
console.log(fehler?fehler+' Fehler':`${baeume.size} Module: alle Namen und Importe bekannt.`);process.exit(fehler?1:0);
