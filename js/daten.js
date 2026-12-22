'use strict';
// Stammdaten: Vereine, Namen, Texte. Alle Vereine und Spieler sind erfunden.
const DATEN = {
  // Stellschrauben für den Schwierigkeitsgrad
  balance: {
    saisons: 20,            // Länge einer Karriere
    startgeld: 900000,      // DM bei Start in der 2. Liga
    startfaktorLiga1: 2.4,  // Startgeld-Faktor bei Start in der 1. Liga
    leistung: .974          // Leistung der eigenen Elf im Spiel, kleiner = schwerer (1 = neutral)
  },
  // Name, Kürzel, Trikot, Hose, Spielstärke, Anhang (Tausend Zuschauer bei normaler Lage)
  liga1: [
    ['Isar München','MÜN','#d3202a','#f4f4f4',73,42],['Borsig Dortmund','DOR','#f6d80c','#16161a',71,40],
    ['Main Frankfurt','FRA','#16161a','#d3202a',69,29],['Weser Bremen','BRE','#0f8a4b','#f4f4f4',69,24],
    ['Chemie Leverkusen','LEV','#e2432c','#16161a',68,18],['Pfalz Kaiserslautern','KAI','#a3182b','#a3182b',67,30],
    ['Neckar Stuttgart','STU','#f4f4f4','#d3202a',66,27],['Elbe Hamburg','HAM','#2a62b8','#f4f4f4',65,28],
    ['Rheinpark Köln','KÖL','#f4f4f4','#d3202a',63,27],['Zeche Gelsenkirchen','GEL','#1f51b5','#f4f4f4',63,36],
    ['Niederrhein Gladbach','GLA','#f4f4f4','#0f8a4b',62,25],['Baden Karlsruhe','KAR','#3c7fd0','#3c7fd0',62,20],
    ['Noris Nürnberg','NÜR','#7a1626','#16161a',59,27],['Hafen Duisburg','DUI','#7db6ea','#f4f4f4',58,18],
    ['Elbflorenz Dresden','DRE','#f2c714','#16161a',58,16],['Breisgau Freiburg','FRE','#b3202c','#f4f4f4',58,14],
    ['Messe Leipzig','LEI','#2456a8','#f2c714',55,12],['Aue Wattenscheid','WAT','#33333c','#f4f4f4',55,9]],
  liga2: [
    ['Ruhrstadt Bochum','BOC','#2468c0','#f4f4f4',56,16],['Spree Berlin','BER','#2a62b8','#f4f4f4',55,14],
    ['Altstadt Düsseldorf','DÜS','#d3202a','#f4f4f4',55,13],['Ostsee Rostock','ROS','#58a6e0','#f4f4f4',53,10],
    ['Leine Hannover','HAN','#0f7a45','#16161a',53,13],['Kiez Hamburg','KIE','#6b4226','#f4f4f4',52,14],
    ['Saar Saarbrücken','SAA','#1b3f8b','#16161a',51,10],['Quadrate Mannheim','MAN','#2a62b8','#16161a',51,8],
    ['Okertal Braunschweig','BRA','#f2c714','#1b3f8b',50,10],['Zollverein Essen','ESS','#c9202a','#f4f4f4',49,11],
    ['Alm Bielefeld','BIE','#2468c0','#16161a',48,8],['Schwebebahn Wuppertal','WUP','#c8323c','#2a62b8',47,7],
    ['Förde Kiel','KIL','#2456a8','#f4f4f4',47,6],['Fugger Augsburg','AUG','#b3202c','#0f7a45',47,7],
    ['Leder Offenbach','OFF','#d3202a','#d3202a',46,8],['Optik Jena','JEN','#f2c714','#2468c0',46,6],
    ['Prinzipal Münster','MÜS','#0f7a45','#f4f4f4',45,6],['Domplatz Erfurt','ERF','#d3202a','#f4f4f4',45,5]],
  amateure: ['Zuckerrübe Uelzen','Deich Emden','Kohle Hamm','Spargel Schwetzingen','Heide Lüneburg','Glashütte Pirna','Kirsche Witzenhausen',
    'Marzipan Lübeck','Porta Minden','Seilbahn Oberstdorf','Klinker Oldenburg','Porzellan Meißen','Donau Passau','Hopfen Mainburg','Kurbad Homburg',
    'Rolltor Paderborn','Ziegel Meppen','Dreiflüsse Münden','Bergwerk Aue','Weinberg Heilbronn','Schloss Pforzheim','Saale Halle','Lahn Gießen',
    'Moor Vechta','Zeppelin Friedrichshafen','Stahlwerk Peine','Ems Lingen','Brocken Wernigerode'],
  vor: 'Andreas,Thomas,Michael,Stefan,Uwe,Jürgen,Klaus,Frank,Ralf,Bernd,Dirk,Matthias,Olaf,Holger,Jörg,Guido,Mario,Heiko,Markus,Lothar,Karsten,Detlef,Rüdiger,Axel,Sven,Torsten,Günter,Oliver,Christian,Marco,Maik,Ulf,Volker,Norbert,Manfred,Hans,Rainer,Carsten,Ingo,Jens'.split(','),
  nach: 'Schrader,Kowalke,Brinkmeyer,Hollerbeck,Petersmann,Dudek,Wittkamp,Ziegler,Lohmeier,Grabowski,Steinfurth,Bachhuber,Klawitter,Oelmann,Pfannstiel,Rademacher,Hinrichs,Tewes,Marquardt,Szymanek,Vollrath,Kampmann,Dressel,Buschkamp,Riedle,Haberland,Moosbauer,Eickhoff,Krawinkel,Wendland,Sonntag,Tillmann,Kaluza,Ostermeier,Bringewatt,Schürmann,Feldkirch,Nagelsmeier,Hambüchen,Rosenow,Wiesinger,Lüdecke,Stolze,Burgsmeier,Zumbrink,Gellert,Haferkamp,Kuhnert,Bodden,Reuschel,Dombrowski,Fenske,Kleinschmidt,Mertesheim,Thiele,Wacker,Jablonski,Raschke,Uhlig,Quandt,Biermann,Sauerland,Neuhaus,Pawlak,Strunk,Hegemann,Lauterjung,Mühlbauer,Kessler,Terjung,Backes,Siebert,Rohwedder,Dahlke,Ebeling,Gottschalk,Hübschmann,Immel,Jansen,Kirschbaum'.split(','),
  ausl: 'Milan Dvorsky,Pavel Hruska,Jan Koudela,Anders Lindqvist,Henrik Sandberg,Lars Thorup,Ole Kristoffersen,Tomasz Wrobel,Jacek Malinka,Zoltan Kerekes,Dragan Petkovic,Goran Vasilj,Emeka Okonta,Sunday Adebare,Paulo Tavarinho,Edson Bragal,Carlinhos Prado,Mehmet Altinel,Hakan Yildirak,Rudi Vandermolen,Kees Hoekveld,Sergej Bulatow,Igor Demtschuk,Ciriaco Bellanti,Marc Duvivier,Stephane Aubrac,Ion Balanescu,Plamen Dotschew,Steve Hartwell,Kevin McArdle,Jorge Echazu,Hannes Gruberl,Beat Zurfluh,Eyjolfur Gislason,Mika Rantanen,Anthony Boakyem'.split(','),
  sponsoren: ['Kabelfix Elektro','Brauerei Hopfengold','Videothek Flimmerkiste','Autohaus Kasupke','Wurst-Willi','Telefunkel','Möbel Rummenhöller','Disketten-Dieter','Faxgeräte Lautenschläger','Reisebüro Sonnenbrand','Jogginghosen Ballonia','Müsli Kernkraft'],
  ereignisse: [ // Text, Wirkung
    ['{s} wurde nachts um vier in der Großraumdisco gesichtet. Er sagt, er habe nur sein Fax gesucht.','form',-9],
    ['{s} hat sich eine Dauerwelle machen lassen und fühlt sich unbesiegbar.','form',9],
    ['{s} hat seinen neuen Sportwagen um eine Laterne gewickelt. Ihm geht es gut, der Laterne nicht.','form',-6],
    ['{s} ist Vater geworden und verteilt Zigarren in der Kabine.','form',8],
    ['{s} hat im Fernsehen ein Lied gesungen. Die Mannschaft lacht noch immer.','moral',6],
    ['Der Zeugwart hat alle Trikots zu heiß gewaschen. Neue müssen her.','geld',-12000],
    ['Der Mannschaftsbus wurde im Halteverbot abgeschleppt.','geld',-4000],
    ['Der Fanartikelstand verkauft überraschend 3.000 Schals.','geld',45000],
    ['Das Finanzamt hat einen Rechenfehler entdeckt. Zu Ihren Gunsten!','geld',60000],
    ['Die Bratwürste im Stadion waren schlecht. Der Vorstand liegt flach und die Fans sind sauer.','fans',-5],
    ['Autogrammstunde im Einkaufszentrum: 800 Kinder, null Verletzte.','fans',5],
    ['Ein Maulwurf hat sich im Strafraum häuslich eingerichtet.','rasen',-14],
    ['Zwei Spieler streiten um den Platz am Skattisch. Dicke Luft in der Kabine.','moral',-6],
    ['Betriebsausflug zur Kegelbahn. Der Torwart räumt alle Neune ab.','moral',7]],
  tor: {
    solo: ['{s} umkurvt den Torwart und schiebt ein!','{s} ist auf und davon. Eiskalt!','{s} lässt zwei Mann stehen und trifft ins lange Eck!'],
    flanke: ['Flanke von {v}, Kopfball {s}, drin!','{s} steigt am höchsten und köpft ein!','{v} von der Grundlinie, {s} hält den Schlappen hin!'],
    distanz: ['{s} fasst sich ein Herz. Was für ein Strahl!','{s} aus 25 Metern in den Winkel!','{s} zieht ab, abgefälscht, Tor!'],
    freistoss: ['Freistoß {s}. Über die Mauer ins Netz!','{s} schlenzt den Freistoß in den Knick!'],
    elfmeter: ['{s} verwandelt den Elfmeter sicher!','{s} verlädt den Torwart vom Punkt!']},
  fehl: {
    gehalten: ['{t} pariert gegen {s}!','{s} zieht ab, aber {t} ist zur Stelle.','{t} fischt das Ding von {s} aus der Ecke!'],
    vorbei: ['{s} schießt knapp vorbei.','{s} zielt auf die Anzeigetafel.','{s} verzieht. Der Balljunge muss laufen.','{s} semmelt den Ball auf die Tribüne.'],
    latte: ['{s} trifft nur die Latte!','{s} an den Pfosten! Das ganze Stadion stöhnt.']},
  taktik: ['Abwehrriegel','Defensiv','Vorsichtig','Kontrolliert offensiv','Offensiv','Brechstange'],
  einsatz: ['Lieb & nett','Fair','Normal','Hart','Brutal'],
  formationen: {'4-4-2':[4,4,2],'3-5-2':[3,5,2],'4-3-3':[4,3,3],'5-3-2':[5,3,2],'4-5-1':[4,5,1],'3-4-3':[3,4,3]},
  training: {
    K:['Kondition','Hebt die Kondition, macht aber müde.'],T:['Technik','Hebt die Technik, langsam aber dauerhaft.'],
    Z:['Spielzüge','Das Mittelfeld versteht sich besser.'],S:['Standards','Mehr Tore bei Freistößen und Elfmetern.'],
    R:['Regeneration','Bringt Frische und etwas Form zurück.']},
  lager: [['Sportschule im Nachbarort',60000,8,2],['Trainingslager am Bodensee',120000,14,5],['Höhentrainingslager',300000,22,10]]
};
