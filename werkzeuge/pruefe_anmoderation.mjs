// Prüft die Einführungen zu den Versuchen: daten/sprecher.json, assets/ton/versuche, js/anmoderation.js.
// Aufruf: node werkzeuge/pruefe_anmoderation.mjs
import { registerHooks } from 'node:module';
import { readFileSync, existsSync, statSync, readdirSync } from 'node:fs';
const ort=d=>new URL('../'+d,import.meta.url),lies=d=>readFileSync(ort(d),'utf8'),D=JSON.parse(lies('daten/sprecher.json'));
// Kennungen der Versuche: Jeder hat ein Tafelbild (pruefe_tafelbilder.mjs), nur der Feuerlöscher nicht
const ORT=new URL('../',import.meta.url),drei=lies('index.html').match(/"three":\s*"([^"]+)"/)[1];
registerHooks({ resolve: (s, c, n) => s === 'three' ? { url: new URL(drei, ORT).href, shortCircuit: true } : n(s, c) });
const nichts = () => new Proxy(function () {}, { get: (_, k) => k === Symbol.toPrimitive ? () => 0 : k === Symbol.iterator ? function* () {} : k === 'data' ? [] : nichts(), apply: () => nichts(), construct: () => nichts(), set: () => true });
globalThis.document ??= { createElement: nichts, createElementNS: nichts, querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: nichts(), documentElement: nichts() }; globalThis.window ??= globalThis; globalThis.addEventListener ??= () => {}; globalThis.location ??= { hash: '', search: '', href: 'http://localhost/' }; globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {} }); globalThis.innerWidth ??= 1280; globalThis.innerHeight ??= 768; globalThis.localStorage ??= { getItem: () => null, setItem() {} };
const warne=console.warn;console.warn=()=>{};const A=[...Object.keys((await import('../js/tafelversuche.js')).TAFELN),'feuerloescher'];console.warn=warne;
// Texte für den Escape-Room: Beginn, Not-Aus, zwölf Rätsel, falsche Zahl, Truhe, Tür und Notausgang (escape.js)
const ROOM=[...['start','notaus','falsch','truhe','frei','ganz','ausgang'],...['314','313','315','316'].flatMap(r=>[1,2,3].map(l=>r+l))].map(k=>'raetsel'+k);
let fehler=0;const pruefe=(n,ist)=>{if(ist.length)fehler++;console.log((ist.length?'FEHLER ':'ok     ')+n,ist.slice(0,12).join(', '));};
const id=Object.keys(D.texte);
pruefe('Zu jedem Versuch gibt es einen Text',A.filter(k=>!D.texte[k]));pruefe('Kein Text ohne Versuch',id.filter(k=>!A.includes(k)&&!ROOM.includes(k)));pruefe('Alle Texte für den Escape-Room',ROOM.filter(k=>!D.texte[k]));
const quelle=lies('js/escape.js');pruefe('Alle Texte für den Escape-Room werden gesprochen',ROOM.filter(k=>/\D$/.test(k)&&!quelle.includes("'"+k+"'")));
pruefe('Zu jedem Text gibt es eine Aufnahme',id.filter(k=>!D.ton[k]||!existsSync(ort('assets/ton/versuche/'+D.ton[k]))||statSync(ort('assets/ton/versuche/'+D.ton[k])).size<6000));
pruefe('Keine überzähligen Aufnahmen',readdirSync(ort('assets/ton/versuche')).filter(f=>!Object.values(D.ton).includes(f)));
pruefe('Aussprache nur zu vorhandenen Texten',Object.keys(D.sprich).filter(k=>!D.texte[k]));
pruefe('Kurz: höchstens 200 Zeichen',id.filter(k=>D.texte[k].length>200));
pruefe('Nichts, was man nicht vorlesen kann',id.filter(k=>/[<>=·→²³%°/;—–()]|\d,\d/.test(D.sprich[k]||D.texte[k])));
pruefe('Ganze Sätze',id.filter(k=>!/^[A-ZÄÖÜ„]/.test(D.texte[k])||!/[.!?]$/.test(D.texte[k])));
pruefe('Länge der Aufnahme passt zum Text (0,04 bis 0,105 s je Zeichen)',id.filter(k=>{if(!D.ton[k])return false;const s=statSync(ort('assets/ton/versuche/'+D.ton[k])).size*8/56000/(D.sprich[k]||D.texte[k]).length;return s<.04||s>.105;}));
const doppelt=id.filter((k,i)=>id.some((q,j)=>j<i&&D.texte[q]===D.texte[k]));pruefe('Keine doppelten Texte',doppelt);
console.log(fehler?fehler+' Abweichungen':id.length+' Einführungen in Ordnung');process.exit(fehler?1:0);
