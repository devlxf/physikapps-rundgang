// A316-4. x und y in Metern auf dem linken Tafelfeld.
const wasser=total=>S=>{
  S.l([[.04,.28],[1.15,.28]],'blau').d(.53,.04,.53,.58)
    .p(total?.07:.31,.56,.53,.28,'gelb').p(.53,.28,total?.99:.75,.56,'gruen')
    .t(.15,.16,'Luft').t(.15,.38,'Wasser').t(.46,.45,'α').t(.6,.45,'α');
  if(!total)S.p(.53,.28,.92,.05,'rot').t(.63,.18,'β');
};
const farben=(S,y=.29)=>{for(const [i,c] of ['rot','gelb','gruen','blau'].entries())S.p(.64,y,1.13,.14+.115*i,c);};
const prisma=S=>S.l([[.32,.52],[.56,.105],[.8,.52],[.32,.52]],'blau');
const linse=S=>S.d(.025,.324,1.19,.324).b(.04,.324,.53,-31,31,'blau').b(.96,.324,.53,149,211,'blau');
const bild=(S,x,h,c)=>S.p(x,.324,x,h,c);
export const FACHBILD={
  strahlenwanne:{s:wasser(false),f:['n1 sin α = n2 sin β'],l:['gelb|Einfallsstrahl','gruen|Reflexion','rot|Brechung'],
    m:'Vom Wasser in die Luft wird der Strahl vom Lot weg gebrochen.',tab:['α','β','sin α','sin β'],ax:['sin α','sin β']},
  grenzwinkel:{s:wasser(true),f:['sin αG = 1 / n'],l:['blau|Wasseroberfläche','gruen|Totalreflexion'],
    m:'Über dem Grenzwinkel bleibt das Licht im optisch dichteren Medium.',tab:['Stoff','n','αG']},
  planspiegel4:{s:S=>S.l([[.08,.54],[1.1,.54]],'blau').d(.59,.02,.59,.56).p(.29,.08,.59,.54,'gelb').p(.59,.54,.89,.08,'gruen')
    .t(.49,.26,'α').t(.69,.26,'α').t(.86,.59,'Spiegel'),f:['αEin = αRef'],l:['gelb|Einfallsstrahl','gruen|Reflexionsstrahl'],
    m:'Bei festem Einfallsstrahl bewirkt eine Spiegeldrehung die doppelte Strahldrehung.',tab:['Spiegeldrehung','Strahldrehung']},
  winkelbilder:{s:S=>{S.l([[.32,.55],[.58,.29],[.84,.55]],'blau').k(.58,.29,.232);
    for(const a of [0,1,2,3])S.k(.58+.232*Math.sin(a*Math.PI/2),.29+.232*Math.cos(a*Math.PI/2),.023,a?'gruen':'gelb');},
    f:['N + 1 = 360° / φ'],l:['gelb|Lichtquelle','gruen|Spiegelbilder'],m:'Bei 90° siehst du die mittige Quelle und drei Spiegelbilder.',tab:['φ','N','N + 1']},
  schminkspiegel:{s:S=>{S.d(.05,.324,1.1,.324).b(.19,.324,.78,-21,21,'blau');bild(S,.2,.11,'gelb');bild(S,.62,.433,'gruen');
    S.l([[.2,.11],[.94,.11],[.62,.433]],'gelb').l([[.2,.11],[.968,.324],[.62,.433]],'gruen');},
    f:['1 / f = 1 / g + 1 / b'],l:['blau|Hohlspiegel'],m:'Innerhalb der Brennweite entsteht ein aufrechtes virtuelles Bild.',tab:['g','b','Maßstab']},
  leuchtbild:{s:S=>{linse(S);bild(S,.126,.154,'gelb');bild(S,.89,.5,'gruen');S.l([[.126,.154],[.5,.154],[.89,.5]],'gelb').l([[.126,.154],[.89,.5]],'gruen').t(.31,.38,'g').t(.67,.38,'b');},
    f:['1 / f = 1 / g + 1 / b','B / G = b / g'],l:['gelb|Gegenstand','gruen|Bild'],m:'Bei doppelter Brennweite ist das scharfe Bild gleich groß und umgekehrt.',tab:['f','g','b','B / G']},
  kugelabweichung:{s:S=>{linse(S);for(const v of [-1,1])for(const i of [0,1]){
    const y=.324+v*(i?.19:.06);S.l([[.06,y],[.5,y],[i?.835:1.04,.324]],i?'rot':'gelb');}},
    f:['fRand < fMitte'],l:['rot|Randstrahlen','gelb|Achsennahe Strahlen'],m:'Bei der untersuchten Linse schneiden die Randstrahlen die Achse früher.',tab:['Blende','Abstand in mm']},
  geradsicht:{s:S=>{S.box(.31,.17,.35,.27).l([[.31,.17],[.481,.44],[.66,.17]],'blau').p(.03,.29,.31,.29);farben(S);},
    f:['δ = 0° bei λD'],l:['blau|Flintglas zwischen Kronglas'],m:'Die gelbe Bezugslinie bleibt gerade, andere Farben werden getrennt.',tab:['Lichtquelle','Linien','Farbe']},
  hohldispersion:{s:S=>{prisma(S);S.p(.04,.12,.43,.33,'gelb').l([[.43,.33],[.68,.33]]).p(.68,.33,1.13,.49,'rot').p(.68,.33,1.08,.58,'blau').t(.56,.23,'60°');},
    f:['n = 2 sin((60° + δ) / 2)'],l:['gelb|Kleinste Ablenkung'],m:'Die Dispersion hängt von der Füllung des Prismas ab.',tab:['Stoff','λ','δ']},
  prismenfarben:{s:S=>{for(const [i,c] of ['rot','gelb','gruen','blau'].entries())S.l([[.04,.29],[.52,.1+i*.11],[1.09,i===2?.57:.19]],c);
    S.box(.48,.28,.075,.09).t(.51,.523,'Prisma');},l:['gruen|Abgelenktes Licht','weiss|Rest ergibt die Gegenfarbe'],
    m:'Die beiden Teilbündel ergeben zusammen wieder weißes Licht.',tab:['Auswahl','Restlicht','Summe']},
  prismenumkehr:{s:S=>S.l([[.31,.54],[.31,.076],[.78,.54],[.31,.54]],'blau').p(.05,.295,.53,.295,'gelb').p(.53,.295,.53,.606,'gelb')
    .d(.432,.394,.69,.14).t(.745,.215,'45°'),f:['sin αG = 1 / n'],l:['blau|BK7 mit n = 1,516'],m:'45° sind größer als der Grenzwinkel an der Glasoberfläche.',tab:['Reflexionen','Umlenkung']},
  grossprisma:{s:S=>{prisma(S);S.p(.024,.31,.46,.278).t(.56,.206,'60°');
    for(const [i,c] of ['rot','gelb','gruen','blau'].entries())S.l([[.46,.278],[.675+i*.001,.305+i*.002],[.96,.506+i*.03]],c);
    S.wand(.96,.465,.615);},f:['sin α = n sin β'],l:['rot|Rot wird schwächer abgelenkt','blau|Violett wird stärker abgelenkt'],
    m:'Bei normaler Dispersion steigt die Brechzahl mit abnehmender Wellenlänge.',tab:['α','δ rot','δ violett','Breite in mm']},
  minimalablenkung:{s:S=>{prisma(S);S.p(.061,.464,.43,.33,'gelb').l([[.43,.33],[.69,.33]],'gelb').p(.69,.33,1.08,.47,'gelb')
    .d(.31,.26,.56,.405).d(.55,.41,.81,.26).t(.56,.24,'60°').t(.31,.372,'α').t(.81,.37,'α');},
    f:['n = 2 sin((60° + δmin) / 2)'],l:['gelb|Symmetrischer Weg im Prisma'],
    m:'Bei kleinster Ablenkung sind Einfallswinkel und Austrittswinkel gleich groß.',tab:['λ in nm','α','δmin','n'],ax:['α','δ']},
  prismagrenze:{s:S=>{prisma(S);S.p(.04,.219,.46,.278,'gelb').l([[.46,.278],[.699,.345],[.655,.52]],'gelb')
    .p(.655,.52,.619,.61,'gelb').d(.554,.429,.87,.246).t(.85,.191,'Lot');},
    f:['sin αG = 1 / n'],l:['gelb|Austritt durch die Grundseite'],
    m:'Über dem Grenzwinkel reflektiert die zweite Fläche den Strahl vollständig.',tab:['λ in nm','α','Winkel innen','Schirm']},
  spiegelanalyse:{s:S=>{S.box(.36,.065,.492,.492);for(const v of [-1,1])S.l([[.36,.311+v*.246],[.852,.311-v*.246]])
    .p(.606,.311,.606,.311+.21*v,'gelb').p(.606,.311,.606+.21*v,.311,'gruen');},
    f:['I1 / I = cos^{2} α','I2 / I = sin^{2} α'],l:['gelb|Oben und unten','gruen|Links und rechts'],m:'Gegenüberliegende Flächen leuchten gleich hell.',tab:['α','I1 / I','I2 / I']},
  farbfolgen:{s:S=>S.p(.05,.31,.31,.31).box(.31,.12,.08,.38,'gelb').p(.39,.31,.69,.31,'gelb')
    .box(.69,.12,.08,.38,'blau').p(.77,.31,1.12,.31,'gruen').t(.35,.566,'Gelb').t(.73,.566,'Cyan'),
    f:['T = T1 T2'],l:['gruen|Gemeinsamer Durchlass'],m:'Die Durchlassgrade multiplizieren sich für jede Farbe.',tab:['Filter 1','Filter 2','Farbe']},
  blitzfolge:{s:S=>{for(const i of [0,1,2]){const x=.202+i*.404;S.k(x,.297,.163).p(x,.297,x+.137*Math.sin(i*.22),.297-.137*Math.cos(i*.22),'gelb').t(x,.542,String(i+1));}},
    f:['f = n / 60','T = 1 / f'],l:['gelb|Marke bei drei Blitzen','weiss|n in Umdrehungen pro Minute'],m:'Nach ganzen Umdrehungen erscheint die Marke beim nächsten Blitz am selben Ort.',tab:['U/min','Blitze/min','Bewegung']}
};
