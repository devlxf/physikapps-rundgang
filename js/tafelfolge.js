// Zu jedem Versuch das passende Tafelbild: Wer in A313, A314 oder A316 etwas aufbaut, findet
// es an der Tafel dieses Raums. Es bleibt stehen, bis dort ein anderer Versuch aufgebaut
// oder im selben Bedienfeld ein anderer gewählt wird. A315 hat keine Tafel.
// Der Knopf „Tafelbild“ im Bedienfeld führt zur Tafel, danach geht es am Versuch weiter.
import { TAFELN } from './tafelversuche.js';
import { schreibeVersuch, schreibeNormal, zeigeBeideBlaetter } from './tafelbild.js';
import { beamer } from './beamer.js';
import { tafeln } from './tafel.js';
import { VERSUCHE, versuchZu, auftrag } from './versuchsliste.js';

const PLAETZE = [['geraeteplatz', '#geraet'], ['messplatz', '#platz'], ['wellenplatz', '#wellen'], ['drehplatz', '#scheibe']];
// Geräte, an denen sich mehrere Versuche einstellen lassen
const REIHE = {
  kraefte: ['hebel', 'einseitig', 'rollen', 'rollen', 'flaschenzug', 'feder', 'ebene', 'reibung', 'kraefteparallelogramm', 'fadenpendel', 'auftrieb'],
  impuls: ['kraftfrei', 'impuls', 'unelastisch', 'abstoss'], handybahn: ['handyebene', 'handystoss', 'handyfeder', 'handymagnet'],
  schiefeebene: ['kraefteebene', 'haftwinkel', 'zugkraft'], balkenwaage: ['balkenwaage', 'doppelwaegung'], atwood: ['atwood', 'rollenkraft'], energiependel: ['energiependel', 'pendelwurf'], bolzenwurf: ['wurfparabel', 'ringfall'], pohlrad: ['pohlresonanz', 'wirbelbremse'], stimmgabeln: ['gabelresonanz', 'schwebung', 'gabeldoppler'], loopingversuch: ['loopingkugel', 'loopingsteil'], resonanzmodell: ['resonanzmodell', 'resonanzstrobo'], federerreger: ['federresonanz', 'resonanzkatastrophe'], pendelstange: ['pendellaenge', 'pendelmasse'], messmikrofon: ['mikrofonton', 'mikrofonwelle', 'mikrofonabstand'], funkenzaehler: ['funkenreichweite', 'funkenschirm'],
  vakuum: ['vakuum', 'fallroehren'], galilei: ['galileikanone', 'ballstoss'], cavendish: ['cavendish', 'cavendishende', 'cavendishschwing'], kugelwagen: ['kugelwagen', 'kugelwagenschief'], gartenbahn: ['bahntempo', 'bahnkugel'], radmotor: ['radtempo', 'radkraft', 'speichenblitz'], dardabahn: ['dardabremsweg', 'dardaenergie', 'dardalooping', 'dardastoss'], magnetrollen: ['magnetwelle', 'magnetstoss', 'magnetstoss', 'magnetstoss'], wellenmaschine: ['wellenlauf', 'wellenreflexion', 'wellenstehend'], federwellen: ['federpuls', 'federpuls'], seilwellen: ['seilwellen', 'seilkraft'], wellenwanne: ['wannewelle', 'wannebeugung', 'wanneinterferenz', 'wannebrechung'], feldspulen: ['zylinderspulen', 'zylinderspulen', 'windungsdichte'],
  laborwagen: ['laborwagen', 'wagentreff'],
  kohlebogen: ['kohlebogen', 'kohlespektrum'], wilberforce: ['wilberforce', 'wilberabgleich'], nutrollenseil: ['nutrolle', 'polarisation'], traegheitsversuch: ['traegheitsstab', 'traegheitsscheibe'], hohlspiegelversuch: ['hohlspiegelwaerme', 'hohlspiegelschall'],
};
const stand = {}, gesehen = new Map(), namen = new Map(); // je Raum { id, G, neu }; je Gerät { id, art }
let zuletzt = null, app = null, wieder = null, wartet = null;

const bahnversuch = v => { const n = v.t.extra?.hub ? 0 : v.grad > .6, b = v.protokoll?.bild; return v.fahrt.faden ? { 'a-F': 'kraftbeschleunigung', 'a-m': 'massebeschleunigung' }[b] || 'geschwindigkeitzeit' : n ? b === 'v2-s' ? 'energie' : 'schiefebahn' : v.timer?.art === 'dunkel' ? 'dunkelzeit' : 'gleichfoermig'; };
function offenerPlatz() {
  for (const [p, feld] of PLAETZE) { const P = app[p]; if (P?.offen) return { P, feld, G: p === 'messplatz' ? P.versuch : p === 'wellenplatz' ? app.kanal : p === 'drehplatz' ? app.drehscheibe : P.geraet }; } return null;
}
function versuchVon(G) {
  if (G.v?.id && TAFELN[G.v.id]) return { id: G.v.id, art: G.v.id }; const n = namen.get(G), gewaehlt = auftrag(G);
  if (!n) return G.fahrt ? { id: gewaehlt || bahnversuch(G), art: gewaehlt || 'bahn' } : null; // Fahrbahn
  const art = REIHE[n] ? REIHE[n][G.art] : n; return { id: gewaehlt && TAFELN[gewaehlt] ? gewaehlt : art, art };
}
const steht = G => G === app.kanal ? G.steht : !G.t || !!G.t.draussen, tafelIn = raum => tafeln.find(t => t.raum === raum);

const projektion = new Set(['induktion','digitalspektrum','ultraeinzel','ultradoppel','lissajous','diaschau','raumbild','ballgitter']);
function richteWand(raum,id) {
  const B=beamer[raum], bild=projektion.has(id);
  if(B){
    if(bild)for(const blatt of B.T.blaetter)blatt.schiebe(0);
    // Das jeweilige Gerät setzt Quelle und Stromversorgung selbst.
    else B.schalte(false);
  }
  return !bild;
}
export function zeige(id, raum, G = null, dauer = 0) {
  if (!TAFELN[id] || !tafelIn(raum)) return; const e = versuchZu(id); stand[raum] = { id, G, neu: false };
  schreibeVersuch(raum, id, e?.titel.replace(/^\d+\.\d+ /, '') || '', e?.frage || '', { dauer, schieben: richteWand(raum,id) }); app.unruhe(1500);
}
// Beim Ausgangszustand kommt das gewohnte Tafelbild zurück, außer jemand hat selbst etwas dazugeschrieben
export function setzeZurueck() { zuletzt = wartet = wieder = null; gesehen.clear(); for (const raum in stand) { if (!tafelIn(raum).blaetter.some(B => B.hand)) schreibeNormal(raum); delete stand[raum]; } }

function zurTafel() {
  const o = offenerPlatz(), T = tafelIn(app.steuerung.raum); if (!o || !T) return; app.ohneFang = true; const { P, G } = o; P.schliesse(); wieder = { P, G, raum: T.raum }; app.tafelplatz.oeffne(T, T.blaetter[0].fest ? undefined : 'hand');
}
export function schritt() {
  if (!app || app.tour?.laeuft || app.escape?.laeuft) { wieder = null; return; }
  if (wieder && !app.tafelplatz.offen) { const { P, G, raum } = wieder; wieder = null; app.ohneFang = false; if (app.steuerung.raum === raum && steht(G) && !document.querySelector('dialog[open]')) P.oeffne(G); }
  for (const [G] of gesehen) if (!steht(G)) { gesehen.delete(G); for (const r in stand) if (stand[r].G === G) stand[r].neu = true; }
  const o = offenerPlatz(); if (!o?.G) { zuletzt = wartet = null; return; } const { G } = o, raum = app.steuerung.raum, v = versuchVon(G), alt = gesehen.get(G), knopf = o.feld + ' .zurtafel', da = !!v && !!tafelIn(raum); for (const k of document.querySelectorAll(knopf)) if (k.hidden === da) k.hidden = !da;
  if (!v || !da) { zuletzt = wartet = null; return; }
  // Nur beim Wechsel schalten, damit die Fernbedienung im Versuch benutzbar bleibt.
  if(zuletzt?.G!==G || zuletzt.id!==v.id || zuletzt.raum!==raum){
    if (richteWand(raum,v.id) && stand[raum]?.id === v.id) zeigeBeideBlaetter(raum);
    zuletzt={G,id:v.id,raum};
  }
  // Beim Zurückkehren an einen aufgebauten Tisch kann ein anderer Versuch an der Tafel stehen.
  const gleicheAufgabe = alt && alt.art === v.art && alt.id === v.id;
  if (gleicheAufgabe && stand[raum]?.id === v.id && !stand[raum].neu) return;
  if (alt && alt.art === v.art && !G.v?.id && !auftrag(G) && stand[raum]?.G === G) return;
  if (wartet?.G !== G || wartet.id !== v.id) { wartet = { G, id: v.id, t: performance.now() }; return; } if (performance.now() - wartet.t < 350) return; // nicht mitten in den Kameraflug
  wartet = null; gesehen.set(G, v); const s = stand[raum]; if (s && s.id === v.id && !s.neu) { s.G = G; return; } zeige(v.id, raum, G);
}
export function richteTafelfolgeEin(a) {
  app = a; for (const { id } of VERSUCHE) if (app[id]) namen.set(app[id], id); for (const n in REIHE) if (app[n]) namen.set(app[n], n); namen.set(app.induktion316, 'induktion'); namen.set(app.metallreifen, 'abplattung'); namen.set(app.rotorversuch, 'rotor');
  for (const [, feld] of PLAETZE) { const zu = document.querySelector(feld + ' header .zu'); if (zu) zu.before(Object.assign(document.createElement('button'), { className: 'zurtafel', textContent: 'Tafelbild', title: 'Tafelbild zum Versuch ansehen', hidden: true, onclick: zurTafel })); }
  app.tafelfolge = { schritt, zeige, setzeZurueck, stand, bleib() { wieder = null; } }; // bleib: nach der Tafel nicht zum alten Versuch zurückkehren
}
