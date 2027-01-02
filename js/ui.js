// Bedienoberfläche: Hinweise, Karte, Hilfe, Fotoansicht.
import { naechstes } from './escape.js';
import { RAEUME, OEFFNUNGEN, koerper, TREPPENLOCH } from './plan.js';
import { tueren } from './bau.js';
import { begehbar } from './steuerung.js';
import { moebel, hochstellen, alleHoch, stelleAlle, gestapelt, stapleAlle, unordnung, ordne, hebe, tragbar, dreheGetragenen, schubse, schubsbar, schiebt } from './beweglich.js';
import * as lehr from './lehrmittel.js';
import { versuchFuer, versucheFuer } from './zuordnung.js';
import { kannAufbauen, baueAuf } from './versuch.js';
import { richteTonknoepfeEin } from './anmoderation.js';
import { raeumeAlles, stelleVersucheBereit } from './grundzustand.js';
import { richteSchulgongEin } from './schulgong.js';
import { tipp as tippe, halte, gewaehlt } from './tippen.js';

const $ = s => document.querySelector(s), touch = matchMedia('(pointer: coarse)').matches;
const kbd = (t, text) => touch ? `„${text}“ antippen` : `<kbd>${t}</kbd>`, baue = touch ? 'Tippe am Gerät auf „Aufbauen“.' : 'Drücke am Gerät <kbd>V</kbd>.';
// Bedienung: [Taste, kurz, ausführlich]. Das Ausführliche steckt hinter dem (i)
const REGELN = touch ? [
  ['Steuerkreuz links', 'Zum Gehen einen Pfeil halten. Nahe der Mitte gehst du langsamer.'], ['Umsehen', 'Mit dem zweiten Finger im Bild wischen.'],
  ['Antippen', 'benutzen, öffnen, nehmen', 'Tippe direkt auf den Versuch, das Gerät im Schrank, die Tür oder den Schalter, egal wo im Bild. Ist es zu weit weg, gehst du von selbst hin. Halte den Finger darauf, um es nur auszuwählen: Die Knöpfe unten gelten dann dafür.'], ['Stühle', 'schieben, aufheben, anschubsen', 'Ein Tipp auf den Stuhl greift ihn zum Schieben, „Aufheben“ nimmt ihn in die Hände. Trag ihn, wohin du willst, auch auf einen Tisch. Stühle mit Rollen kannst du „Anschubsen“.'], ['Bücken', 'in die unteren Fächer sehen', 'Der Knopf erscheint am offenen Schrank. „Aufstehen“ bringt dich wieder hoch.'],
  ['In der Hand', 'Tisch oder Boden antippen: abstellen', '„Ansehen“ holt es groß heran, wischen dreht es. „Zurücklegen“ bringt es wieder in den Schrank.'],
  ['Aufbauen', 'macht aus einem Gerät einen Versuch', 'Der Knopf erscheint, sobald du auf ein Gerät schaust, mit dem sich etwas messen lässt. Welche Teile fehlen, holt der Rundgang selbst.'],
  ['Oben rechts', 'Tour, Versuche, Karte, Hilfe', '„Versuche“ zeigt alle Versuche zum Aussuchen: antippen, und alles steht fertig da. Den Escape-Room (Schloss) gibt es in A313, A314, A315 und A316 mit je drei Leveln. „Stühle hoch“ und „Stühle stapeln“ gibt es in den beiden Sälen.'],
] : [
  ['<kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd>', 'gehen', 'Mit <kbd>Umschalt</kbd> geht es schneller.'], ['Maus', 'umsehen', 'Die Pfeiltasten gehen auch. <kbd>Esc</kbd> gibt die Maus frei, ein Klick ins Bild setzt fort.'],
  ['<kbd>E</kbd> oder Klick', 'benutzen, öffnen, nehmen, abstellen', 'Türen, Schränke, Schubladen, Schalter, Terminals und Wasserhähne. Tische, Stühle und Tafeln verschieben, Pulte verstellen.'], ['<kbd>C</kbd>', 'bücken und aufstehen', 'So siehst du gut in die unteren Fächer der Schränke. Gehen kannst du dabei auch, nur langsamer.'], ['<kbd>X</kbd>', 'Stuhl aufheben und wegtragen', 'Mit <kbd>R</kbd> drehen, mit <kbd>E</kbd> abstellen, auch auf einen Tisch. Stühle mit Rollen schubst du mit <kbd>T</kbd> an, dann rollen sie ein Stück.'],
  ['<kbd>V</kbd>', 'Versuch aufbauen, an die Tafel schreiben', 'Der Hinweis erscheint, sobald du auf ein Gerät schaust, mit dem sich etwas messen lässt. Welche Teile fehlen, holt der Rundgang selbst.'], ['<kbd>L</kbd>', 'Liste aller Versuche', 'Einen Versuch auswählen, und alles steht fertig da. Vor einem Schrank zeigt <kbd>V</kbd> die Versuche, die mit seinem Inhalt gehen.'],
  ['<kbd>F</kbd>', 'genau ansehen', 'Das Lehrmittel in der Hand, sonst Fotos vom Schrankinhalt oder den Steckbrief an der Tür.'], ['<kbd>U</kbd>', 'Geräteblatt: Was kann das Gerät?'], ['<kbd>T</kbd>', 'Gerät umbauen', 'Koffer öffnen, Fahrbahn schräg stellen, iPad einschalten, einen Stuhl auf den Tisch stellen …'],
  ['<kbd>R</kbd> <kbd>Q</kbd>', 'Lehrmittel drehen, zurücklegen', 'Drehen geht auch mit dem Mausrad.'], ['<kbd>G</kbd>', 'Stühle hoch- und herunterstellen', 'Alle Stühle im Physiksaal auf einmal. Mit <kbd>Umschalt</kbd> <kbd>G</kbd> stapeln sie sich vorn neben der Tafel.'],
  ['<kbd>M</kbd> <kbd>H</kbd>', 'Karte, Hilfe', 'Auf der Karte springst du direkt in einen Raum. Oben rechts gibt es außerdem die geführte Tour und in allen vier Räumen den Escape-Room; dort <kbd>I</kbd> Tipp, <kbd>N</kbd> Notausgang.'],
];
// Was es wo gibt: aufklappbar unter der Bedienung
const ORTE = [
  ['Pumpe, Röhre und Drehstuhl (A313)', `An der Vakuumpumpe wählst du zwischen Glocke und Halbkugeln. Zum Wechseln erst ausschalten und belüften. Fahrradkreisel und Drehschemel stehen auf der Schrankreihe: Rad andrehen, Achse kippen, oder die Hanteln anziehen. ${baue}`],
  ['Elektrostatik und Schwingkreis (A313)', `Wimshurst-Maschine, Bandgenerator, Faradaybecher und die blauen Kisten. Ganz unten in Schrank 5 steht die Teslaspule, darüber Kondensator und Spule für den Schwingkreis. ${baue}`],
  ['Magnetfelder (A313 und A314)', 'Vier Arten Feldspulen liegen in Schrank 4 in A313. Die Windungen der langen Spule lassen sich mit der Maus auseinanderziehen. Induktion misst du in A314 mit CASSY, der Leiterrahmen steht am Fenster in A313 schon bereit.'],
  ['Elektronik und Optik (A314)', `Elektronikkoffer und Optikkästen stehen im Schrank. Oben im Bedienfeld wählst du unter 69 Versuchen zur Elektrik und 43 zur Optik. In der Optik verdunkelt ${touch ? 'ein Knopf' : '<kbd>L</kbd>'} den Raum. ${baue}`],
  ['Bahnen, Räder und Kugeln (A314)', `In Schrank 2 stehen Abschusswagen, Gartenbahn, Riesenrad, Darda-Bahn, ein Fahrradreifen mit Handyhalterung, die Newtonsche Wiege und das Vektormodell. ${baue}`],
  ['Werfen, Springen, Stoßen (A314)', `In Schrank 1 liegen zwei Wurfgeräte: das LEYBOLD 336 55 mit zwei Kugeln und das ältere mit Bolzen, Ring und Zielbrett. Bei beiden hörst du, dass gleichzeitig Gestartetes gleichzeitig aufschlägt. Dazu kommen drei Bälle für die Galileische Kanone und eine Holzkiste mit Spielzeugpistole und Springfröschen. Die Fallröhren an der Tür von Schrank 2 kommen an die Vakuumpumpe in A313. ${baue}`],
  ['Kräfte und Energie zum Anfassen (A314)', `Kraftmesser, Gewichte und Kugeln lassen sich ${touch ? 'mit dem Finger' : 'mit gedrückter Maustaste'} ziehen, zum Beispiel am Flaschenzug, an der Fallmaschine und am Energie-Pendel mit Rasierklinge.`],
  ['Funken am Winkelschleifer (A316)', `Der Karton steht in Schrank 1. Vorn neben der Tafel wird der Versuch vorgeführt, auf Wunsch in Zeitlupe. ${baue}`],
  ['Schwingungen und Schall (A316)', `Im obersten Fach von Schrank 2 stehen das Drehpendel nach Pohl mit Wirbelstrombremse, der Standzylinder für stehende Wellen und zwei Sätze Stimmgabeln. Schalte den Ton ein, denn Resonanz und Schwebung hörst du wirklich. Darunter liegen das Resonanzmodell mit den wackelnden Kotflügeln, der Schwingungserreger, die Leiste mit vier Pendeln und das Messmikrofon im Etui. ${baue}`],
  ['Kugel im Looping (A316)', `Die beiden Loopingbahnen stehen oben auf den Schränken. Ziehe die Kugel auf der Rampe hoch und lass sie los: Kommt sie herum, oder hebt sie ab? ${baue}`],
  ['Wärmelehre (A313)', 'In Schrank 3 stehen Heizplatte und Wasserkocher. Schrank 4 enthält Dewargefäße, Pyknometer und Dilatometer. Wähle einen Versuch, starte die Messung und vergleiche die Kurven. Die Stickstoffbehälter findest du in A314 in Schrank 7.'],
  ['Durchlichtmikroskop (A316)', 'Wähle ein Präparat und stelle mit dem Feintrieb scharf. Vergleiche bei 40×, 100× und 400× die Größe von Schuppen, Salzkristallen und Pollenkörnern mit dem eingeblendeten Maßstab.'],
  ['Kinetische Gastheorie (A313)', 'Bei der freien Begehung steht das Glasrohr mit Lautsprecher bereit. Lass die 112 Kugeln mit Elektromagnet oder Lautsprecher springen. Vergleiche bei 50 Hz die Höhenverteilung bei schwacher und starker Anregung.'],
  ['Nuklidkarte (A314)', 'Öffne die Karte neben dem Schild für den Feuerlöscher. Vergrößere einzelne Felder oder folge dem β⁻-Zerfall von Kohlenstoff-14 zu Stickstoff-14.'],
  ['Schleifdraht-Messbrücke (A313)', `Sie liegt oben auf den Schränken. Mit ihr bestimmst du unbekannte Widerstände. ${baue}`],
  ['Drehwaage nach Cavendish (A314)', 'Sie hängt fest in Schrank 4. Der Laser davor wirft seinen Punkt an die Tafel. Du wählst zwischen Beschleunigung, Endausschlag und Schwingung.'],
  ['Drehscheibe und Wellenkanal (A315)', 'Wähle die Drehscheibe unter „Versuche“. Sie ersetzt den Franck-Hertz-Aufbau auf dem Rolltisch. Erhöhe die Spannung und beobachte, welcher Stopfen zuerst wegrutscht. Der Wellenkanal liegt auf dem Hängeschrank daneben.'],
  ['Rollcontainer und iPads (A315)', 'Unter den Tischen am Fenster stehen zwei Rollcontainer. Alle Schubladen lassen sich öffnen, das Buch und die iPads kannst du herausnehmen.'],
  ['Große Pendelkugeln (A315)', 'Die silberne und die rote Kugel liegen in Schrank 3. Mit ihnen baust du das Riesenpendel in A314 auf.'],
  ['Quantenphysik (A313, A315 und A316)', 'In A315 steht der Franck-Hertz-Versuch auf dem Rolltisch gegenüber dem Messmikrofon. Das Röntgengerät steht an der Steckdosenleiste unter den Hängeschränken. Am Nachbartisch kannst du den Hallwachs-Versuch aufbauen. Hinten in A316 findest du das Fadenstrahlrohr und den LED-Versuch. In A313 stehen vorn der Millikan-Versuch und hinten die Elektronenbeugung. Mit dem Americium-Präparat aus dem Strahlenschutzschrank in A315 baust du in A313 auf dem Tisch am Fenster den Funkenzähler auf. Der Strahlenschutzschrank hat ein Zahlenschloss, den Code kennt die Lehrkraft.'],
  ['Taschenrechner (A315)', 'Im zweiten Hängeschrank liegen Taschenrechner im Stapel und in zwei Kartons. Nimm einen und drücke V, dann kannst du damit rechnen.'],
  ['Tafeln und Whiteboards', `Zu jedem Versuch erscheint ein Tafelbild. Du kannst auch selbst schreiben, malen und wischen. Schiebe in A314 und A316 beide Tafeln hoch, dann liegen darunter Lineal, Geodreieck und Zirkel. Die kleinen Whiteboards haben Stifte und einen Schwamm.`],
  ['Physiksäle (A314 und A316)', 'Stühle hochstellen oder vorn stapeln, Jacken an die fahrbare Garderobe hängen, das Handy in die Handygarage legen, Tische und Pulte verschieben.'],
  ['Fenster, Leitern und Wasser', 'Fenster lassen sich kippen und öffnen. Vor die Oberschränke stellt sich von selbst eine Leiter. Es ist immer nur ein Schrank offen. An den Becken läuft Wasser, an den Spülen steht die Karte für den Feueralarm.'],
];
const info = t => `<button type="button" class="info" aria-expanded="false" aria-label="Mehr dazu" title="Mehr dazu">i</button><p class="lang" hidden>${t}</p>`;

export function baueOberflaeche(app) {
  // Startseite: nur das Nötigste, alles Weitere hinter dem (i)
  $('#tasten').innerHTML = touch ? '<span>Steuerkreuz halten: gehen</span><span>Wischen: umsehen</span><span>Antippen: benutzen</span>' : '<span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> gehen</span><span>Maus: umsehen</span><span><kbd>E</kbd> benutzen</span>';
  $('#hilfe .tabelle').innerHTML = REGELN.map(([a, b, c]) => `<span>${a}</span><span>${b}</span>${c ? info(c) : '<i></i>'}`).join(''); $('#orte').innerHTML = '<h3>Was gibt es wo?</h3>' + ORTE.map(([a, b]) => `<details name="orte"><summary>${a}<span class="info" aria-hidden="true">i</span></summary><p>${b}</p></details>`).join('');
  for (const b of $('#hilfe .tabelle').querySelectorAll('.info')) b.onclick = () => { const p = b.nextElementSibling; p.hidden = !p.hidden; b.setAttribute('aria-expanded', !p.hidden); };
  $('#erklaere').onclick = () => $('#hilfe').showModal(); $('#escwahl').hidden = true; $('#escapestart').onclick = () => { const w = $('#escwahl'); w.hidden = !w.hidden; };
  const st = app.steuerung, offen = () => document.querySelector('dialog[open]');
  const zeige = d => { lehr.beendeAnsicht(); st.taste = {}; st.aktiv = false; st.setzePause(false); document.exitPointerLock?.(); d.showModal(); };
  for (const d of document.querySelectorAll('dialog')) { d.addEventListener('close', () => app.weiter()); d.querySelector('.zu').onclick = () => d.close(); d.addEventListener('click', e => { if (e.target === d) d.close(); }); }

  app.zeige = zeige; let meldeuhr = 0; app.melde = (t, ms = 2600, tief = false) => { const m = $('#meldung'); m.textContent = t; m.classList.toggle('tief', tief); m.hidden = false; clearTimeout(meldeuhr); meldeuhr = setTimeout(() => { m.hidden = true; }, ms); };
  // Zurück ins Bild: nach einem Fenster, dem Versuchsplatz oder der Tafel
  app.weiter = () => { if (!$('#start').inert) return; app.flaeche.focus(); app.unruhe(); if (app.messplatz?.offen || app.wellenplatz?.offen || app.drehplatz?.offen || app.geraeteplatz?.offen || app.tafelplatz?.offen || app.tour?.laeuft || offen()) return; st.aktiv = true; if (!app.ohneFang) st.fange(); }; // ohneFang: gleich geht ein Versuchsplatz auf
  st.beiPause = an => { $('#pause').hidden = !an; $('#hinweis').style.visibility = kreuz.style.visibility = an ? 'hidden' : ''; app.traege?.(); app.unruhe(); };

  // ------------------------------------------------------------ Karte
  const plan = $('#plan'), X0 = -.6, X1 = 35.6, Z0 = -.6, Z1 = RAEUME.A316.z1 + .8, umriss = koerper().filter(k => k.y0 < 1.2 && k.y1 > .3 && !k.frei);
  function male() {
    const b = plan.clientWidth, m = b / (X1 - X0), h = (Z1 - Z0) * m, d = devicePixelRatio || 1; plan.style.height = h + 'px'; plan.width = b * d; plan.height = h * d; const g = plan.getContext('2d'); g.setTransform(m * d, 0, 0, m * d, -X0 * m * d, -Z0 * m * d);
    g.fillStyle = '#17203a'; for (const n in RAEUME) { const r = RAEUME[n]; g.fillRect(r.x0 - .13, r.z0 - .13, r.x1 - r.x0 + .26, r.z1 - r.z0 + .26); }
    for (const n in RAEUME) { const r = RAEUME[n]; g.fillStyle = r.boden === 'gelb' ? '#bfe2f3' : '#e3e3e3'; g.fillRect(r.x0, r.z0, r.x1 - r.x0, r.z1 - r.z0); }
    for (const o of OEFFNUNGEN) { g.fillStyle = o.typ === 'fenster' ? '#56b7e0' : o.typ === 'glaswand' ? '#17203a' : '#e3e3e3'; const v = Math.min(o.von, o.bis) - (o.typ === 'glaswand' ? .05 : 0), t = Math.max(.1, o.bis - o.von), a = o.a, l = (o.id === 'GW' ? 10.9 : o.b) - o.a; o.wand === 'x' ? g.fillRect(v, a, t, l) : g.fillRect(a, v, l, t); }
    for (const k of umriss) { g.fillStyle = k.schrank ? '#fff' : 'rgba(255,255,255,.62)'; g.fillRect(k.x0, k.z0, k.x1 - k.x0, k.z1 - k.z0); g.strokeStyle = 'rgba(40,44,48,.55)'; g.lineWidth = .04; g.strokeRect(k.x0, k.z0, k.x1 - k.x0, k.z1 - k.z0); }
    for (const r of moebel) { if (r.auf) continue; g.save(); g.translate(r.x, r.z); g.rotate(-r.w); g.fillStyle = r.geist ? 'rgba(174,181,175,.55)' : 'rgba(255,255,255,.62)'; g.fillRect(-r.b / 2, -r.t / 2, r.b, r.t); g.strokeStyle = 'rgba(40,44,48,.55)'; g.lineWidth = .04; g.strokeRect(-r.b / 2, -r.t / 2, r.b, r.t); g.restore(); }
    const t = TREPPENLOCH; g.fillStyle = '#aeb5af'; g.fillRect(t.x0, t.z0, t.x1 - t.x0, t.z1 - t.z0); g.fillStyle = '#17203a'; g.textAlign = 'center'; g.font = '600 .85px Arial, Helvetica, sans-serif';
    for (const n in RAEUME) { const r = RAEUME[n]; if (n === 'GANGS' || n === 'WC' || n === 'GANGO') continue; g.fillText(r.titel, (r.x0 + (n === 'TREPPE' ? 20.4 : r.x1)) / 2 + (n[1] === '3' && n !== 'A313' ? 0 : 0), n === 'TREPPE' ? 12.2 : (r.z0 + r.z1) / 2 + .3); }
    g.save(); g.translate(st.x, st.z); g.rotate(-st.gier); g.fillStyle = 'rgba(233,67,98,.32)'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 2.6, -Math.PI / 2 - .5, -Math.PI / 2 + .5); g.fill(); g.fillStyle = '#e94362'; g.beginPath(); g.arc(0, 0, .38, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = .1; g.stroke(); g.restore();
  }
  plan.addEventListener('click', e => {
    const r = plan.getBoundingClientRect(), x = X0 + (e.clientX - r.left) / r.width * (X1 - X0), z = Z0 + (e.clientY - r.top) / r.height * (Z1 - Z0); let best = null;
    for (let d = 0; d < 1.8 && !best; d += .1) for (let w = 0; w < 6.28; w += .39) { const a = x + Math.cos(w) * d, b = z + Math.sin(w) * d; if (begehbar(a, b)) { best = [a, b]; break; } }
    if (best) { st.setze(best[0], best[1], Math.hypot(best[0] - x, best[1] - z) > .3 ? Math.atan2(best[0] - x, best[1] - z) : st.gier); $('#karte').close(); }
  });
  for (const n in RAEUME) if (RAEUME[n].start) { const b = document.createElement('button'); b.textContent = RAEUME[n].name; b.onclick = () => { app.springe(n); $('#karte').close(); }; $('#raeume').append(b); }
  const karte = () => { if (app.escape?.laeuft) { app.melde('Im Escape-Room gibt es keine Karte. Der Notausgang geht immer.'); return; } zeige($('#karte')); male(); }; addEventListener('resize', () => { if ($('#karte').open) male(); });

  // ------------------------------------------------------------ Fotoansicht
  let bilder = [], nr = 0; const img = $('#galerie img'), blatt = w => { nr = (nr + w + bilder.length) % bilder.length; img.src = bilder[nr]; $('#galerie figure').classList.remove('gross'); $('#galerie footer span').textContent = `${nr + 1} von ${bilder.length}`; };
  const galerie = s => { // offen: Fotos vom Inhalt, geschlossen: Steckbriefe an der Tür
    bilder = s.soll ? (s.daten.ansicht?.map(n => `assets/fotos/${n}.webp`) || [...new Set(s.daten.fotos.map(f => f.bild))].map(n => `assets/schrank/${n}.webp`)).concat((app.mehrFotos[s.id] || []).map(n => `assets/fotos/${n}.webp`)) : s.plan.plakate.map(n => `assets/bilder/${n}.webp`); nr = 0; $('#galerie h2').textContent = `${s.titel} · ${RAEUME[s.plan.raum].titel}`; img.alt = (s.soll ? 'Inhalt: ' : 'Steckbrief: ') + s.titel; $('#galerie footer').style.visibility = bilder.length > 1 ? '' : 'hidden'; blatt(0); zeige($('#galerie')); };
  app.zeigeBilder = (titel, liste) => { bilder = liste; img.alt = titel; $('#galerie h2').textContent = titel; $('#galerie footer').style.visibility = bilder.length > 1 ? '' : 'hidden'; blatt(0); zeige($('#galerie')); };
  img.onclick = () => $('#galerie figure').classList.toggle('gross'); for (const b of document.querySelectorAll('#galerie footer button')) b.onclick = () => blatt(+b.dataset.w);

  // ------------------------------------------------------------ Kisten und Geräteblätter
  app.zeigeKiste = k => {
    const d = $('#kiste'), liste = $('#kiste div');
    $('#kiste h2').textContent = k.n;
    liste.replaceChildren();
    if (k.modell === 'wekoffer' && !app.escape?.laeuft && !app.tour?.laeuft) {
      const b = document.createElement('button'); b.textContent = 'Wellenversuche auswählen';
      b.onclick = () => { d.close(); app.versuchsliste.zeige({ gruppe: 'mekruphy', titel: k.n, kasten: k }); };
      liste.append(b);
    }
    const reihen = new Map();                            // gleiche Teile stehen in einer Zeile
    for (const t of k.modell==='hspkarton'?k.inhalt:[...k.inhalt,k]) { const n = t.gruppe || t; reihen.set(n,[...(reihen.get(n) || []),t]); }
    for (const gleiche of reihen.values()) {
      const da = gleiche.filter(t => !t.fort && (t === k || !t.draussen)), t = da[0] || gleiche[0];
      const b = document.createElement('button'), q = document.createElement('small');
      b.textContent = t === k ? (k.modell === 'drahtkorb' ? 'Faradaykäfig' : k.modell === 'mechanikkasten' ? 'ganzer Kasten' : 'Kiste') : (t.gruppe || t.n) + (gleiche.length > 1 ? ` (${da.length})` : '');
      b.disabled = !da.length;
      q.textContent = da.length ? 'Nehmen' : gleiche.some(t => t.fort) ? 'im Versuch' : 'entnommen';
      b.append(q); b.onclick = () => { d.close(); lehr.nimm(t); }; liste.append(b);
    }
    const s = k.bogen.schrank; if (s && !app.escape?.laeuft && !app.tour?.laeuft && app.versuchsliste.hatVersuche({ schrank: s })) { const b = document.createElement('button'), q = document.createElement('small'); b.textContent = 'Versuche aus diesem Schrank'; q.textContent = 'Ansehen'; b.append(q); b.onclick = () => { d.close(); app.versuchsliste.zeige(s.id); }; liste.append(b); }
    zeige(d);
  };
  // Geräteblatt: ein kurzer eigener Text je Gerät und, wenn es einen gibt, der Versuch dazu
  const akte = $('#akte'), darf = () => !app.escape?.laeuft && !app.tour?.laeuft;
  const unterlagenZu = z => (z?.versuch ? z.u : lehr.hand ? lehr.hand.u : z?.teil?.u || z?.u || []).filter(k => lehr.unterlagen[k]);
  const el = (art, text, o = {}) => Object.assign(document.createElement(art), { textContent: text }, o);
  // Anleitungen der Hersteller: liegen nur auf dem eigenen Rechner (werkzeuge/anleitungen.py). Im Netz fragt niemand danach.
  let pdf = null; const eigener = /^(localhost|127\.|192\.168\.|10\.|\[::1\]$)/.test(location.hostname);
  if (eigener) fetch('unterlagen/pdf.json').then(r => r.ok ? r.json() : null).then(d => { pdf = d; }).catch(() => {});
  const zeigePdf = p => window.open(p, '_blank', 'noopener');
  const anleitungen = k => {
    const l = pdf?.[k]; if (!l?.length) return null;
    const n = document.createElement('details'); n.className = 'anleitungen'; n.open = l.length < 7;
    n.append(el('summary', l.length > 1 ? `${l.length} Anleitungen des Herstellers (PDF)` : 'Anleitung des Herstellers (PDF)'), ...l.map(([t, f]) => el('button', t, { onclick: () => zeigePdf('unterlagen/pdf/' + encodeURIComponent(f)) })), el('small', 'Nur auf diesem Rechner. '), el('button', 'Alle Anleitungen', { className: 'alle', onclick: () => zeigePdf('unterlagen/anleitungen.html') })); return n;
  };
  const oeffneAkte = (z, versuche = true) => {
    const u = unterlagenZu(z); if (!u.length) return; $('#akte h2').textContent = (!z?.versuch && lehr.hand?.n) || z?.teil?.n || 'Geräteblatt';
    const eigen = !z?.versuch && versuchFuer(lehr.hand || z?.teil); // gehört genau zu diesem Teil ein anderer Versuch als im Geräteblatt?
    $('#akte div').replaceChildren(...u.map((k, i) => {
      const [titel, geraet, versuch, blatt, original] = lehr.unterlagen[k], id = !i && eigen || blatt, a = document.createElement('article'), e = app.versuchsliste.versuchZu(id); a.append(el('h3', titel), el('p', geraet), el('p', versuch, { className: 'versucht' }));
      if (versuche && darf() && (e || id === 'liste')) a.append(el('button', e ? 'Aufbauen: ' + e.titel : 'Schülerversuche ansehen', { onclick: () => { app.ohneFang = true; akte.close(); if (e) z?.schrank ? app.versuchsliste.ausFach(id,z.teil) : app.versuchsliste.starte(id); else { app.ohneFang = false; app.versuchsliste.zeige(z?.schrank?.plan.id); } } }));
      if (!i && versuche && darf() && !z?.versuch) for (const w of versucheFuer(lehr.hand || z?.teil).slice(eigen === id ? 1 : 0)) { const f = app.versuchsliste.versuchZu(w); if (f && w !== id) a.append(el('button', 'Aufbauen: ' + f.titel, { onclick: () => { app.ohneFang = true; akte.close(); z?.schrank ? app.versuchsliste.ausFach(w, z.teil) : app.versuchsliste.starte(w); } })); } // weitere typische Versuche mit diesem Gerät
      if (original) fetch(original, { method: 'HEAD' }).then(r => r.ok && a.append(el('button', 'Original öffnen (PDF)', { onclick: () => window.open(original, '_blank', 'noopener') }))).catch(() => {}); // liegt nur auf dem eigenen Rechner, wird nicht hochgeladen
      const p = anleitungen(k); if (p) a.append(p); return a;
    })); zeige(akte); akte.scrollTop = 0;
  };
  app.oeffneAkte = oeffneAkte; $('#wblatt').onclick = () => oeffneAkte({ versuch: true, u: ['wellenkanal'], teil: { n: 'Geräteblatt' } }, false);
  app.blaetterZu = G => { const T = [...new Set([...G.t?.u || [], ...(G.einzeln || []).flatMap(t => t.u || [])])].filter(k => lehr.unterlagen[k]), schon = new Set(); return T.filter(k => { const n = lehr.unterlagen[k][0]; return !schon.has(n) && schon.add(n); }); }; // Geräteblätter zum aufgebauten Versuch

  // ------------------------------------------------------------ Hinweis und Tasten
  let ziel = null; const hinweis = $('#hinweis'), text = $('#tun span'), kreuz = $('#kreuz');
  const handversuch = () => !app.escape?.laeuft && !app.tour?.laeuft && lehr.hand?.geraet?.ausHand ? lehr.hand.geraet : null;
  // V an einem Schrank oder mit einem Gerät in der Hand: Gehört dazu ein Versuch → aufbauen, am Schrank sonst die Liste der Versuche, für die hier Material liegt
  const angebot = z => {
    if (!darf() || app.geraeteplatz.offen || app.messplatz.offen || (!lehr.hand && !z?.schrank)) return null; if (!lehr.hand && z.zweit) return z.zweit; const L = app.versuchsliste, t = lehr.hand || z.teil, id = t && [versuchFuer(t), ...unterlagenZu(z).map(k => lehr.unterlagen[k][3])].find(i => i && L.versuchZu(i));
    if (lehr.hand && (t.modell === 'dynamometer' || t.geraet?.von?.waehleTeil || t.geraet?.von === app.wellenkoffer || t.kiste?.modell==='hspkarton')) {
      const quelle = { teil:t, geraet:t.geraet };
      if (L.versuchAm(quelle)) return { text: 'Versuch aufbauen', tun: () => L.starteAm(quelle) };
    }
    const mehrere = t ? versucheFuer(t).filter(i => L.versuchZu(i)) : []; if (mehrere.length > 1) return { text: 'Versuche mit diesem Gerät', tun: () => L.zeige({ ids: mehrere, titel: 'Versuche · ' + t.n.split(' · ')[0], kasten: lehr.hand ? null : t }) };
    if (id) return { text: 'Versuch aufbauen', tun: () => lehr.hand ? L.starte(id) : L.ausFach(id,t) }; return !lehr.hand && L.hatVersuche(z) ? { text: 'Versuche aus diesem Schrank', tun: () => L.zeige(z.schrank.plan.id) } : null;
  };
  const tu = z => { if (z) { z.tun(); app.unruhe(); } }, fotos = z => { if (z?.bilder) z.tun(); else if (z?.schrank && (z.schrank.soll || z.schrank.plan.plakate)) galerie(z.schrank); }, umbau = z => { if (!lehr.hand && schubsbar(z?.rollt)) { schubse(z.rollt); return; } if (!lehr.hand && z?.stuhl && !z.stuhl.auf && !z.stuhl.stapel) { hochstellen(z.stuhl); app.unruhe(); } else lehr.baueUm(lehr.hand || z?.teil || z?.fahrbahn); }, alle = () => { stelleAlle(st.raum); app.unruhe(); }, versuch = z => { const handgeraet = handversuch(); if (handgeraet) { handgeraet.hole(); return; } if (z?.tafel && (!lehr.hand || lehr.hand.extra?.werkzeug)) { app.tafelplatz.oeffne(z.tafel); return; } if (z?.statt?.()) { z.statt().tun(); return; } if (z?.kanal && !lehr.hand) { z.kanal.steht ? app.wellenplatz.oeffne() : z.tun(); return; } if (z?.dreh && !lehr.hand) { app.drehplatz.oeffne(); return; } if (z?.geraet && !lehr.hand) { if (app.versuchsliste.starteAm(z)) return; z.geraet.hole ? z.geraet.hole() : app.geraeteplatz.oeffne(z.geraet); return; } if (lehr.hand) { angebot(z)?.tun(); return; } if (!kannAufbauen(z)) { angebot(z)?.tun(); return; } const neu = !kannAufbauen(z).versuch, v = baueAuf(z); if (neu) v.alles(); app.messplatz.oeffne(v); };
  // In die Hocke: am offenen Schrank ein Knopf, mit C überall. Wie weit ist das weg, was man ansieht?
  const buecke = () => { const z = ziel?.schrank, d = z ? Math.hypot(z.mitte.x - st.x, z.mitte.z - st.z) - .1 : 1.2; st.buecke(!st.geduckt, d); app.unruhe(900); }, trage = z => { if (!lehr.hand && z?.rollt) hebe(z.rollt); }, dreheEtwas = w => { dreheGetragenen(w) || lehr.drehe(w); };
  $('#buecken').onclick = buecke; $('#tragen').onclick = () => trage(ziel);
  app.versuchAn = versuch; $('#tun').onclick = () => tu(ziel); $('#fotos').onclick = () => fotos(ziel); $('#ansehen').onclick = lehr.ansehen; $('#akten').onclick = () => oeffneAkte(ziel); $('#umbauen').onclick = () => umbau(ziel); $('#versuch').onclick = () => versuch(ziel); $('#alle').onclick = alle; $('#drehen').onclick = () => schiebt?.getragen ? dreheGetragenen(Math.PI / 4) : lehr.drehe(); $('#zurueck').onclick = () => lehr.legeZurueck();
  // Anzeige zu dem, was man trägt
  app.beiHand = () => {
    const h = lehr.hand, s = lehr.siehtAn(), n = lehr.draussen().filter(t => t !== h && t.raum && !lehr.vonAnfang(t)).length + (app.kanal?.steht ? 1 : 0) + (app.drehscheibe?.da ? 1 : 0) + (app.vakuum?.paar ? 2 : 0), etwas = n || app.freiaufbau?.bloecke || lehr.draussen().some(t => t !== h && t.raum) || (app.rollplaetze || []).some(V => V.da), auf = $('[data-tun=aufraeumen]'); $('#traegt').hidden = !h; $('#traegt').textContent = h ? h.n + (s ? (touch ? ' · wischen dreht' : ' · Maus dreht, Mausrad vergrößert') : '') : '';
    $('#ansehen').hidden = $('#zurueck').hidden = !h; $('#drehen').hidden = !h || s; $('#ansehen span').textContent = s ? 'Fertig' : 'Ansehen'; kreuz.hidden = s; $('#knueppel').hidden = s; auf.hidden = (!etwas && !unordnung()) || !!app.escape?.laeuft; auf.querySelector('b').hidden = !n; auf.querySelector('b').textContent = n; auf.querySelector('span').textContent = etwas ? 'Aufräumen' : 'Möbel ordnen'; auf.title = etwas ? 'Alle Versuche in die Schränke, Tische in Reihen' : 'Tische und Stühle an ihren Platz stellen'; app.unruhe();
  };
  app.flaeche.addEventListener('wheel', e => { if (st.aktiv && dreheGetragenen(Math.sign(e.deltaY) * Math.PI / 12)) return; if (lehr.hand && !lehr.siehtAn() && st.aktiv) lehr.drehe(Math.sign(e.deltaY) * Math.PI / 12); }, { passive: true });
  st.beiTipp = (x, y, art) => { if (st.pause || (art !== 'touch' && !st.gefangen && !st.ohneFang)) { art === 'touch' ? st.setzePause(false) : st.fange(); return; } if (lehr.siehtAn()) { lehr.beendeAnsicht(); return; }
     st.gefangen ? tu(app.zielAt(innerWidth / 2, innerHeight / 2)) : tippe(x, y); };
  st.beiHalten = (x, y) => { if (!lehr.siehtAn()) halte(x, y); };
  const vollbild = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => {});
  const TUN = { tour: () => app.tour.starte(), escape: () => app.escape.starte(st.raum), stuehle: () => { alle(); app.weiter(); }, stapeln: () => { stapleAlle(st.raum); app.unruhe(); app.weiter(); }, aufraeumen: () => { raeumeAlles(app); app.melde('Alles ist aufgeräumt: die Versuche in den Schränken, die Tische in Reihen.', 4000); app.weiter(); }, saal: () => { stelleVersucheBereit(app); app.melde('Zum Experimentieren hergerichtet: Einige Versuche stehen in A314 und A313 bereit.', 5000); app.weiter(); }, karte, versuche: () => { if (darf()) app.versuchsliste.zeige(); else app.melde('Beende zuerst die Tour oder den Escape-Room.'); }, hilfe: () => zeige($('#hilfe')), vollbild }; for (const b of document.querySelectorAll('#leiste [data-tun]')) b.onclick = () => { TUN[b.dataset.tun](); if (b.dataset.tun === 'vollbild') app.weiter(); };
  if (!document.documentElement.requestFullscreen) $('[data-tun=vollbild]').hidden = true;
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || e.isComposing ||
        e.target.isContentEditable || e.target.matches?.('input,textarea,select')) return;
    const d = offen();
    if (d) { if (d.id === 'galerie' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) blatt(e.key === 'ArrowLeft' ? -1 : 1); else if ((e.code === 'KeyM' && d.id === 'karte') || (e.code === 'KeyF' && d.id === 'galerie') || (e.code === 'KeyU' && d === akte) || (e.code === 'KeyL' && d.id === 'versuche') || (e.code === 'KeyH' && d.id === 'hilfe')) { d.close(); e.stopImmediatePropagation(); } return; }
    if (!st.aktiv) return; if (st.pause) { if (['KeyE', 'Space', 'Enter'].includes(e.code) && e.target.tagName !== 'BUTTON') { e.preventDefault(); st.fange(); } else if (e.code === 'KeyM') karte(); else if (e.code === 'KeyL') TUN.versuche(); else if (e.code === 'KeyH') TUN.hilfe(); return; } if (e.code === 'KeyE' || (e.code === 'Space' && e.target.tagName !== 'BUTTON')) { e.preventDefault(); lehr.siehtAn() ? lehr.beendeAnsicht() : tu(ziel); } else if (e.code === 'KeyF') lehr.hand ? lehr.ansehen() : fotos(ziel); else if (e.code === 'KeyR') dreheEtwas(e.shiftKey ? -Math.PI / 4 : Math.PI / 4); else if (e.code === 'KeyC') buecke(); else if (e.code === 'KeyX') trage(ziel); else if (e.code === 'KeyQ') lehr.legeZurueck(); else if (e.code === 'KeyU') oeffneAkte(ziel); else if (e.code === 'KeyT') umbau(ziel); else if (e.code === 'KeyG') e.shiftKey ? TUN.stapeln() : alle(); else if (e.code === 'KeyV') { e.stopImmediatePropagation(); versuch(ziel); } else if (e.code === 'Escape') lehr.beendeAnsicht(); else if (e.code === 'KeyM') karte(); else if (e.code === 'KeyL') TUN.versuche(); else if (e.code === 'KeyH') TUN.hilfe();
  });
  st.steuerkreuz($('#knueppel'));
  // Einstellungen merken
  const lies = (k, v) => { try { return localStorage.getItem('rundgang.' + k) ?? v; } catch { return v; } }, merk = (k, v) => { try { localStorage.setItem('rundgang.' + k, v); } catch { /* egal */ } };
  $('#empf').value = st.empf = +lies('empf', 1); $('#empf').oninput = e => { st.empf = +e.target.value; merk('empf', st.empf); };
  richteTonknoepfeEin(lies, merk);
  richteSchulgongEin(app, lies, merk);
  const zeit = $('#tageszeit');
  zeit.value = 'auto';
  app.setzeZeit(zeit.value);
  zeit.onchange = () => app.setzeZeit(zeit.value);
  $('#guete').value = lies('guete', 'auto'); app.setzeGuete($('#guete').value); $('#guete').onchange = e => { app.setzeGuete(e.target.value); merk('guete', e.target.value); };

  let ortAlt = '';
  return {
    laden(teil, text) { $('#laden i').style.setProperty('--teil', Math.round(teil * 100) + '%'); if (text) $('#laden span').textContent = text; },
    fehler(t) { $('#laden span').textContent = t; },
    bereit() { $('#laden').hidden = true; $('#tourstart').hidden = $('#wege').hidden = $('#richten').hidden = false; $('#tourstart').focus(); },
    einrichten(teil) { const da = teil < 1; $('#richten').classList.toggle('fertig', !da); $('#richten').style.setProperty('--teil', Math.round(teil * 100) + '%'); $('#richten span').textContent = da ? 'Versuche werden aufgebaut …' : 'Alles ist aufgebaut.'; $('#restarbeit').hidden = !da; $('#restarbeit').style.setProperty('--teil', Math.round(teil * 100) + '%'); },
    los() { $('#start').classList.add('weg'); $('#start').inert = true; $('#hud').hidden = false; },
    schritt() {
      const h = lehr.hand, p = [app.wellenplatz, app.drehplatz, app.geraeteplatz].find(p => p.offen) || app.messplatz, z = p.offen ? p.ziel() : lehr.siehtAn() || app.tafelplatz.offen || app.tour.laeuft ? null : touch && gewaehlt() || app.zielAt(innerWidth / 2, innerHeight / 2); lehr.zeigeZiel(z); if (z !== ziel || z || h || st.geduckt || !$('#buecken').hidden) { const t = z ? z.text() : ''; if (text.textContent !== t) { text.textContent = t[0]?.toUpperCase() + t.slice(1); } hinweis.hidden = !z && !h && !st.geduckt; $('#tun').hidden = !z || z === lehr.zurueck; kreuz.classList.toggle('an', !!z && z.frei !== false); const s = z?.schrank; $('#fotos').hidden = !!h || !z?.bilder && !(s && (s.soll || s.plan.plakate)); $('#fotos span').textContent = s?.soll ? 'Fotos ansehen' : 'Steckbriefe lesen'; const unten = st.geduckt || !!(s?.soll && !(s.plan.y > .8)); $('#buecken').hidden = !unten; if (unten) $('#buecken span').textContent = st.geduckt ? 'Aufstehen' : 'Bücken'; $('#tragen').hidden = !!h || !tragbar(z?.rollt); if (!h) $('#drehen').hidden = !schiebt?.getragen;
        const stuhl = !h && z?.stuhl, bau = !h && schubsbar(z?.rollt) ? 'anschubsen' : stuhl && !stuhl.auf && !stuhl.fliegt ? 'hochstellen' : lehr.umbau(h || z?.teil || z?.fahrbahn), bahn = !h && kannAufbauen(z); const brett = (!h || h.extra?.werkzeug) && z?.tafel, kanal = !h && !z?.kanal?.spiel && z?.kanal; const scheibe = !h && !app.drehplatz.offen && z?.dreh, geraet = handversuch() || (!h && !app.geraeteplatz.offen && !z?.oben && !(app.escape?.laeuft && z?.geraet?.hole) && z?.geraet); const liste = !bahn && !brett && !kanal && !scheibe && !geraet && angebot(z); $('#versuch').hidden = !bahn && !brett && !kanal && !scheibe && !geraet && !liste; $('#versuch span').textContent = brett ? (z.tafel.weiss ? 'Ans Whiteboard schreiben' : 'An die Tafel schreiben') : kanal ? (kanal.steht ? 'Versuchsplatz' : 'Aufbauen') : geraet ? geraet.knopf : liste ? liste.text : scheibe || bahn?.versuch ? 'Versuchsplatz' : 'Versuch aufbauen'; $('#alle').hidden = !stuhl; if (stuhl) $('#alle span').textContent = alleHoch(st.raum) ? 'Alle hochstellen' : 'Alle herunterstellen'; $('#umbauen').hidden = !bau; $('#umbauen span').textContent = bau[0]?.toUpperCase() + bau.slice(1); $('#akten').hidden = !unterlagenZu(z).length; } else hinweis.hidden = true; ziel = z;
      const o = RAEUME[app.geraeteplatz.geraet?.kameraraum || st.raum]?.name || 'Aufzug'; if (o !== ortAlt) $('#ort').textContent = ortAlt = o; const esc = $('[data-tun=escape]'), kann = app.escape.kann(st.raum); if (esc.hidden === kann) esc.hidden = !kann; if (kann) { const t = `Escape-Room · Level ${naechstes(st.raum)}`, q = esc.querySelector('span'); if (q.textContent !== t) q.textContent = t; } const hoch = alleHoch(st.raum), k = $('[data-tun=stuehle]'); k.hidden = hoch === null; if (hoch !== null && k.value !== '' + hoch) { k.value = hoch; k.lastElementChild.textContent = hoch ? 'Stühle hoch' : 'Stühle runter'; k.title = (hoch ? 'Alle Stühle auf die Tische stellen' : 'Alle Stühle herunterstellen') + ' (G)'; } const saal = $('[data-tun=saal]'), blk = app.freiaufbau.bloecke; saal.hidden = blk || !['A313', 'A314'].includes(st.raum) || !!app.escape.laeuft || !!app.tour.laeuft; const vorn = gestapelt(st.raum), q = $('[data-tun=stapeln]'); q.hidden = vorn === null; if (vorn !== null && q.value !== '' + vorn) { q.value = vorn; q.lastElementChild.textContent = vorn ? 'Stühle verteilen' : 'Stühle stapeln'; q.title = (vorn ? 'Alle Stühle vom Stapel zurück an die Tische' : 'Alle Stühle vorn neben der Tafel stapeln, das schafft Platz') + ' (⇧ G)'; }
    },
  };
}
export const losKnopf = () => $('#los');
