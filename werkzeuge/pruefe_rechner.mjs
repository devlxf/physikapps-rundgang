// Prüft das Rechenwerk des Schultaschenrechners (js/rechenwerk.js): Tastenfolgen und was danach in der Anzeige steht.
//   node werkzeuge/pruefe_rechner.mjs
import { readFileSync } from 'node:fs';
const { Rechner } = await import('data:text/javascript;base64,' + readFileSync(new URL('../js/rechenwerk.js', import.meta.url)).toString('base64'));
// Tasten durch Leerzeichen getrennt, ganze Zahlen werden in Ziffern zerlegt, 2nd davor schaltet um
const spiele = (folge, r = new Rechner()) => { for (const t of folge.split(' ')) for (const q of /^[0-9.]+$/.test(t) ? t : [t]) r.druecke(q); return r; }, aus = r => r.fehler ? 'Error ' + r.fehler : r.verlauf.at(-1)?.aus.text ?? '';
const FAELLE = [
  ['1 bruch 2 rechts + 1 bruch 3 enter', '5/6'], ['1 ÷ 3 enter', '0.333333333'], ['1 ÷ 3 enter wandel', '1/3'], ['0.75 enter wandel', '3/4'], ['6 ÷ 3 enter', '2'], ['2 ÷ 3 × 3 enter', '2'], ['2nd ² 8 enter', '2√2'], ['2nd ² 8 enter wandel', '2.828427125'], ['2nd ² 2 rechts × 2nd ² 8 enter', '4'],
  ['sin 30 ) enter', '1/2'], ['sin 45 enter', '√2/2'], ['cos 60 ) enter', '1/2'], ['tan 90 ) enter', 'Error Domain'], ['tan 60 enter', '√3'], ['sin 15 ) enter', '(√6-√2)/4'], ['sin 37 ) enter', '0.601815023'], ['sin sin 0.5 ) enter', '30'], ['tan tan 1 ) enter', '45'],
  ['mode 2 pi bruch 4 enter', 'π/4'], ['mode 2 sin pi bruch 6 rechts ) enter', '1/2'], ['mode 2 tan tan 1 ) enter', 'π/4'], ['(−) pi bruch 4 enter', '-π/4'], ['pi enter', 'π'], ['pi enter wandel', '3.141592654'], ['2 × pi × 3 enter', '6π'],
  ['2 pot 10 enter', '1024'], ['2 pot 10 rechts + 1 enter', '1025'], ['9 pot 1 bruch 2 enter', '3'], ['(−) 3 ² enter', '-9'], ['( (−) 3 ) ² enter', '9'], ['8 pot 1 bruch 3 enter', '2'], ['3 2nd pot 27 enter', '3'], ['10 pot (−) 2 enter', '1/100'], ['5 ² + 12 ² enter', '169'],
  ['1.5 EE 3 enter', '1500'], ['6.62606896 EE (−) 34 × 3 EE 8 enter', '1.987820688E-25'], ['12345678901 enter', '1.23456789E10'], ['2 ÷ 0 enter', 'Error Divide by 0'], ['2 + × 3 enter', 'Error Syntax'], ['( 2 + 3 ) × 4 enter', '20'], ['2 ( 3 + 4 enter', '14'], ['5 fak enter', '120'], ['49 fak fak 6 enter', '13983816'], ['5 fak fak fak 2 enter', '20'],
  ['lnlog pi pi ) enter', '1'], ['lnlog lnlog 1000 ) enter', '3'], ['exp 0 enter', '1'], ['exp exp 3 enter', '1000'], ['exp 1 enter', '2.718281828'], ['7 + 8 enter + 5 enter', '20'], ['7 sto var enter var × 2 enter', '14'], ['7 sto var var enter 2 × var var enter', '14'], ['1 bruch 3 enter × 3 enter', '1'],
  ['2nd ( 1 enter', '299792458'], ['2nd ( runter enter × 2 enter', '19.6133'], ['2 + 3 enter hoch hoch enter × 2 enter', '8'], ['2 + 3 enter hoch enter × 2 enter', '10'], ['2nd bruch 4 enter', '1/4'], ['1 + 2 bruch 3 enter', '5/3'], ['15 2nd ÷ enter', '0.15'], ['125 delete delete enter', '1'], ['12 links delete enter', '1'],
  ['math 9 4 2nd . 6 ) enter', '12'], ['100 fak enter', 'Error Overflow'], ['2nd ² (−) 4 enter', 'Error Domain'], ['1 − 0.9 enter', '0.1'], ['0.1 + 0.2 enter', '0.3'], ['1 ÷ 7 enter', '0.142857143'], ['100 ÷ 7 enter', '14.28571429'], ['0.5 ² enter', '0.25'], ['( 2 bruch 3 rechts ) ² enter', '4/9'], ['2nd ² 1 bruch 2 enter', '√2/2'], ['1 + 2nd ² 2 enter', '1+√2'],
];
let schlecht = 0; for (const [f, soll] of FAELLE) { let ist; try { ist = aus(spiele(f)); } catch (e) { ist = 'ABSTURZ ' + e.message; } if (ist !== soll) { schlecht++; console.log('FALSCH', f, '→', ist, '· erwartet', soll); } }
// Zufällige Tastenfolgen dürfen nie abstürzen
const { TASTEN } = await import('data:text/javascript;base64,' + readFileSync(new URL('../js/rechenwerk.js', import.meta.url)).toString('base64')), alle = Object.keys(TASTEN).filter(t => t !== 'on'); let q = 7; const wuerfel = n => (q = q * 16807 % 2147483647) % n; let sturz = 0;
for (let i = 0; i < 20000 && sturz < 5; i++) { const r = new Rechner(), f = []; try { for (let k = 0; k < 24; k++) { f.push(alle[wuerfel(alle.length)]); r.druecke(f.at(-1)); if (!r.an) r.druecke('on'); } } catch (e) { sturz++; console.log('ABSTURZ', e.message, f.join(' ')); } }
console.log(`${FAELLE.length - schlecht} von ${FAELLE.length} Rechnungen richtig, ${sturz ? sturz + ' Abstürze' : 'kein Absturz bei 20000 zufälligen Tastenfolgen'}`); process.exit(schlecht || sturz ? 1 : 0);
