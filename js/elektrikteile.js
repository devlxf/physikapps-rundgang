// Kurzschreibweisen für die Bauteile des Elektronikkoffers, benutzt von elektrikversuche.js und elektrikversuche2.js
import { LAMPEN } from './schaltung.js';
export const ohm = w => w >= 1e3 ? String(w / 1e3).replace('.', ',') + ' kΩ' : w + ' Ω';
export const W = (R, name) => ({ art: 'R', R, text: ohm(R), name }), L = (k, name) => ({ art: 'lampe', Un: LAMPEN[k][0], In: LAMPEN[k][1], text: k.split(' / ')[0], name }), S = (name, zu = false) => ({ art: 'schalter', zu, name }), U = (name, seite = 'a') => ({ art: 'um', bau: 'um', seite, name });
export const li = (...t) => t.map(q => { const [a, ...r] = q.split('|'); return `<li><b>${a}</b> · ${r.join('|')}</li>`; }).join('');
