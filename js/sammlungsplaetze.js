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
// Glühdrahtröhre und Galton-Pfeife aus Schrank 3 in A316
import { Hoerplatz } from './gluehdrahtroehre.js';
// Leuchtröhren aus Schrank 7 in A316 und der Kartuschenbrenner
import { Flammenplatz } from './salzflamme.js';
// Kernstrahlungsmessgerät, Nebelkammer und Ablenkkammern aus Schrank 7 in A316
import { Zaehlkern } from './zaehlkern.js';
import { Nebelplatz } from './nebelversuch.js';
import { Ablenkplatz } from './ablenkversuch.js';
// Rauchkammer unter dem Mikroskop, Schrank 6 in A316
import { Rauchplatz } from './rauchversuch.js';

// Bastelboot in der Wanne (A314) und Elektrolyse mit den Glaswaren aus A313
import { Mhdplatz } from './mhdboot.js';
import { Elektrolyseplatz } from './elektrolyse.js';

export const SAMMLUNGSPLAETZE=[Druckplatz,Feldplatz,Hallplatz,Zaehlerplatz,Ladungsplatz,Kapazitaetsplatz,Induktionsplatz,Kraftplatz,Sicherheitsplatz,Magnetplatz,Potentialplatz,Projektionsplatz,Strahlungsplatz,Hoerplatz,Flammenplatz,Zaehlkern,Nebelplatz,Ablenkplatz,Rauchplatz,Mhdplatz,Elektrolyseplatz];
