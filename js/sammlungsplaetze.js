// Versuchsplätze mit den Geräten aus Schrank 2 und den Oberschränken in A313 und A315
import { Druckplatz } from './druckversuche.js';
import { Feldplatz } from './feldversuche.js';
import { Hallplatz } from './hallversuche.js';
import { Zaehlerplatz } from './zaehlversuche.js';
// Glasschränke 2 bis 5 in A313
import { Ladungsplatz } from './ladungsversuche.js';
import { Kapazitaetsplatz } from './kapazitaetsversuche.js';
import { Induktionsplatz } from './induktionsversuche.js';
import { Kraftplatz } from './kraftversuche.js';
import { Sicherheitsplatz } from './sicherheitsversuche.js';
// Schülerversuch in A314
import { Magnetplatz } from './magnetversuche.js';
import { Potentialplatz } from './potentialversuch.js';

// Projektionen vom hinteren Tisch in A316 an die Wand
import { Projektionsplatz } from './projektion.js';
// UV-Schirm, Zinksulfidschirm und Strahlungswürfel aus Schrank 4 in A316
import { Strahlungsplatz } from './strahlungsversuche.js';

export const SAMMLUNGSPLAETZE=[Druckplatz,Feldplatz,Hallplatz,Zaehlerplatz,Ladungsplatz,Kapazitaetsplatz,Induktionsplatz,Kraftplatz,Sicherheitsplatz,Magnetplatz,Potentialplatz,Projektionsplatz,Strahlungsplatz];
