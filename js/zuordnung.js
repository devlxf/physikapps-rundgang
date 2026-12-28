// Welcher Versuch gehört zu welchem Teil im Schrank? Taste V und der Knopf im Geräteblatt fragen zuerst hier nach. Steht ein Teil nicht
// in der Liste, gilt der Versuch, der in daten/blaetter.json beim Geräteblatt genannt ist. Rechts steht die Kennung aus versuchsliste.js.
const MODELL = {
  scheibenstapel: 'traegheitsscheibe', holzscheiben: 'traegheitsscheibe', drehstab: 'traegheitsstab', drehachse: 'traegheitsstab',
  wellenkasten: 'drahtwellen', kugelkette: 'wellenkette', arretierbuegel: 'wellenreflexion', seilwellengenerator: 'seilwellen', s12: 'seilwellen',
  loopingRot: 'dardalooping', loopingBlau: 'dardalooping', loopingzwei: 'loopingkugel', loopingeins: 'loopingsteil', resonanzrot: 'resonanzmodell', resonanzgrau: 'resonanzmodell', schwingerreger: 'federresonanz', pendelstange: 'pendellaenge', mikrofonetui: 'mikrofonton', mikrofonkabel: 'mikrofonton', hm205: 'mikrofonton', coulombkiste: 'coulomb', amglas: 'funkenreichweite', amstift: 'funkenreichweite', leidenerFlasche: 'wimshurst',
  rollenlager: 'flaschenzugpult', klammern: 'flaschenzugpult', federkiste: 'feder',
  m_feder3: 'feder', m_feder20: 'feder', m_hebel: 'hebel', m_hebelskala: 'hebel', m_reibklotz: 'reibung', m_schuelerwagen: 'ebene', m_doppelrolle: 'flaschenzug',
  m_stielgross: 'rollen', m_stielklein: 'rollen', m_losgross: 'rollen', m_losklein: 'rollen', m_kraft100: 'kraefteparallelogramm', m_kraft20: 'kraefteparallelogramm', m_kraft10: 'kraefteparallelogramm', m_kraft5: 'kraefteparallelogramm', m_kraft2: 'kraefteparallelogramm', m_kraft1: 'kraefteparallelogramm',
};
const NAME = [[/^Kasten mit Schraubenfedern/, 'feder'], [/^Kasten mit Hebeln/, 'hebel'], [/^Kasten mit Klötzen, Reibungsklotz/, 'reibung'], [/^Kasten mit Wagen für Schülerversuche/, 'ebene'], [/^Kasten mit (losen )?Rollen/, 'rollen'], [/^Kraftmesser \d+ N \(Fach/, 'kraefteparallelogramm']];
export const versuchFuer = t => t && (MODELL[t.modell] || NAME.find(([r]) => r.test(t.n))?.[1]) || null;
