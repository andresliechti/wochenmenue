// Grundsortiment für Vorschläge beim Eintippen (Schweizer Begriffe). Kategorie = Abteilung.
const KATALOG_RAW = {
  'Früchte & Gemüse': 'Äpfel|Birnen|Bananen|Orangen|Clementinen|Mandarinen|Zitronen|Limetten|Grapefruit|Kiwis|Trauben|Erdbeeren|Himbeeren|Heidelbeeren|Brombeeren|Kirschen|Aprikosen|Pfirsiche|Nektarinen|Zwetschgen|Pflaumen|Melone|Wassermelone|Ananas|Mango|Avocados|Granatapfel|Kaki|Feigen|Datteln|Rhabarber|Quitten|Rüebli|Kartoffeln|Kartoffeln festkochend|Kartoffeln mehligkochend|Süsskartoffeln|Zwiebeln|Rote Zwiebeln|Schalotten|Knoblauch|Frühlingszwiebeln|Lauch|Sellerie|Stangensellerie|Knollensellerie|Fenchel|Broccoli|Blumenkohl|Romanesco|Rosenkohl|Wirz|Weisskabis|Rotkohl|Chinakohl|Pak Choi|Kohlrabi|Spinat|Blattspinat|Mangold|Federkohl|Zucchetti|Aubergine|Peperoni|Peperoni rot|Peperoni gelb|Tomaten|Cherrytomaten|Datteltomaten|Rispentomaten|Gurke|Kürbis|Butternut|Hokkaido|Randen|Randen gekocht|Pastinaken|Topinambur|Schwarzwurzeln|Radiesli|Rettich|Champignons|Champignons braun|Pilze gemischt|Austernpilze|Steinpilze|Spargel grün|Spargel weiss|Erbsen frisch|Zuckerschoten|Bohnen grün|Mais|Ingwer|Chili|Kopfsalat|Eisbergsalat|Batavia|Lattich|Nüsslisalat|Rucola|Chicorée|Zichoriensalat|Radicchio|Endivie|Kresse|Sprossen|Zitronengras',
  'Brot & Backwaren': 'Brot|Ruchbrot|Halbweissbrot|Vollkornbrot|Dinkelbrot|Zopf|Toastbrot|Weggli|Hamburgerbrötli|Gipfeli|Baguette|Ciabatta|Fladenbrot|Pitabrot|Tortillas|Wraps|Knäckebrot|Zwieback|Grissini|Paniermehl|Blätterteig|Kuchenteig|Pizzateig|Dinkel-Pizzateig|Flammkuchenteig|Strudelteig|Pastetli',
  'Milch & Käse': 'Milchdrink|Vollmilch|Milch laktosefrei|Halbrahm|Saucenhalbrahm|Vollrahm|Kaffeerahm|Sauerrahm|Crème fraîche|Mascarpone|Butter|Bratbutter|Margarine|Joghurt nature|Griechischer Joghurt|Joghurt Früchte|Magerquark|Rahmquark|Hüttenkäse|Ricotta|Mozzarella|Burrata|Feta|Halloumi|Parmesan|Parmigiano|Grana Padano|Sbrinz|Gruyère|Emmentaler|Appenzeller|Tilsiter|Raclettekäse|Fondue-Mischung|Reibkäse|Mutschli|Pecorino|Tête de Moine|Käse gemischt|Käsescheiben|Kräuterbutter|Hummus|Brie|Camembert|Frischkäse|Eier|Milchreis|Pudding|Skyr|Kefir|Hafermilch|Sojamilch|Mandelmilch|Haferdrink|Gorgonzola|Scamorza|Ziegenkäse|Cheddar|Buttermilch',
  'Fleisch & Fisch': 'Pouletbrust|Pouletschnitzel|Pouletschenkel|Poulet ganz|Pouletgeschnetzeltes|Trutenbrust|Rindshackfleisch|Hackfleisch gemischt|Rindsentrecôte|Rindsplätzli|Rindsgeschnetzeltes|Siedfleisch|Rindsragout|Kalbsplätzli|Kalbsgeschnetzeltes|Kalbsleber|Kalbsbratwurst|Kalbsbrät|Brätkügeli|Kalbsbrätkügeli|Ćevapčići|Kabiswurst|Schweinsfilet|Schweinsplätzli|Schweinshals|Schweinsgeschnetzeltes|Lammgigot|Lammkoteletts|Bratwurst|Cervelat|Wienerli|Cipollata|Luganighe|Salsiz|Speck|Speckwürfeli|Rohschinken|Schinken|Trockenfleisch|Pouletspiessli|Saucisson|Entenbrust|Miesmuscheln|Falafel|Fondue chinoise Fleisch|Salami|Lachs|Lachsfilet|Rauchlachs|Forelle|Dorsch|Kabeljau|Seelachs|Zander|Egli|Felchen|Thon frisch|Crevetten|Fischstäbli|Tofu|Tempeh|Seitan|Rindsbraten|Rindsfilet|Pouletflügel|Pancetta|Chorizo|Lammragout|Markbein|Rauchlachs heiss geräuchert',
  'Tiefkühl': 'Erbsli TK|Blattspinat TK|Rahmspinat TK|Broccoli TK|Bohnen TK|Gemüsemischung TK|Beeren TK|Himbeeren TK|Mango TK|Lachs TK|Dorsch TK|Fischstäbli TK|Crevetten TK|Jakobsmuscheln TK|Pizza TK|Pommes TK|Rösti TK|Reibkäse TK|Kräuter TK|Schnittlauch TK|Petersilie TK|Glace|Blätterteig TK|Edamame TK|Dill TK|Zwetschgen TK',
  'Teigwaren, Reis & Hülsenfrüchte': 'Pasta|Pasta al bronzo|Spaghetti|Conchiglioni|Reisnudeln|Reispapier|Linguine|Kritharaki|Mie-Nudeln|Penne|Fusilli|Hörnli|Tagliatelle|Lasagneblätter|Orecchiette|Farfalle|Tortelloni|Ravioli|Gnocchi|Spätzli|Knöpfli|Nudeln Vollkorn|Reis|Langkornreis|Basmatireis|Jasminreis|Risottoreis|Vollkornreis|Wildreis|Couscous|Bulgur|Ebly|Quinoa|Polenta|Hirse|Urdinkel-Kernotto|Rollgerste|Linsen grün|Linsen braun|Linsen rot|Linsen gelb|Belugalinsen|Kichererbsen|Kidneybohnen|Weisse Bohnen|Borlottibohnen|Schwarze Bohnen|Haferflocken|Chiasamen|Leinsamen|Granola|Müesli|Cornflakes|Fertig-Rösti|Kartoffelstock Flocken|Glasnudeln|Sushireis|Suppennudeln|Spaghettini|Cannelloni',
  'Konserven & Saucen': 'Gehackte Tomaten|Pelati|Passata|Tomatenpüree|Mais Dose|Thon Dose|Ananas Dose|Rotkraut|Bratensauce|Saucen für Fondue chinoise|Steinpilze getrocknet|Sardinen|Kokosmilch|Gemüsebouillon|Hühnerbouillon|Fleischbouillon|Ajvar|Pesto|Pesto Basilico|Senf|Mayonnaise|Ketchup|Sojasauce|Worcestershire|Essig|Balsamico|Apfelessig|Olivenöl|Rapsöl|Sonnenblumenöl|Sesamöl|Cornichons|Silberzwiebeln|Kapern|Oliven|Sauerkraut|Apfelmus|Meerrettich|Meerrettich-Creme|Tahini|Erdnussbutter|Cashewmus|Honig|Konfitüre|Ahornsirup|Nutella|Sardellenfilets|Sardellen|Misopaste|Fischsauce|Mirin|Nori|Currypaste gelb|Aprikosenkonfitüre',
  'Gewürze & Backen': 'Salz|Meersalz|Pfeffer|Paprika edelsüss|Paprika geräuchert|Curry|Kreuzkümmel|Kurkuma|Zimt|Muskat|Oregano|Thymian|Rosmarin|Basilikum getrocknet|Lorbeer|Safran|Chiliflocken|Kräutersalz|Aromat|Mehl|Weissmehl|Dinkelmehl|Vollkornmehl|Maizena|Zucker|Rohzucker|Puderzucker|Vanillezucker|Backpulver|Hefe|Trockenhefe|Kakaopulver|Schokolade dunkel|Mandeln gemahlen|Mandelblättchen|Haselnüsse gemahlen|Rosinen|Baumnüsse|Mandeln|Cashews|Pinienkerne|Sonnenblumenkerne|Kürbiskerne|Sichuanpfeffer|Haselnüsse|Sesam|Panko|Sternanis|Shiitake getrocknet|Chilischoten getrocknet|Hartweizengriess|Buchweizenmehl|Aprikosen getrocknet|Apfelringe getrocknet',
  'Getränke': 'Mineralwasser|Mineralwasser still|Orangensaft|Apfelsaft|Süssmost|Sirup|Eistee|Kaffee|Kaffeebohnen|Tee|Schwarztee|Kräutertee|Bier|Wein rot|Wein weiss|Weisswein|Prosecco|Rivella|Rotwein|Sherry|Marsala|Cognac',
  'Snacks & Süsses': 'Schokolade|Darvida|Zwieback|Reiswaffeln|Chips|Nüsse|Nussmischung|Trockenfrüchte|Biscuits|Guetzli|Popcorn|Fruchtriegel|Kinderguetzli|Tortilla-Chips|Erdnüsse|Lebkuchen',
  'Baby & Kind': 'Windeln|Feuchttücher|Babybrei|Quetschies|Babymilch|Zwieback Kinder|Wundcreme',
  'Haushalt': 'WC-Papier|Haushaltpapier|Taschentücher|Abfallsäcke|Abwaschmittel|Geschirrtabs|Spülmittel|Waschmittel|Weichspüler|Allzweckreiniger|Schwämme|Backpapier|Alufolie|Frischhaltefolie|Gefrierbeutel|Kerzen|Batterien',
  'Drogerie': 'Zahnpasta|Zahnbürste|Shampoo|Duschgel|Seife|Deo|Sonnencreme|Bodylotion|Wattestäbchen|Pflaster'
};

const KAT_ORDER = ['Früchte & Gemüse','Brot & Backwaren','Milch & Käse','Fleisch & Fisch','Tiefkühl','Teigwaren, Reis & Hülsenfrüchte','Konserven & Saucen','Gewürze & Backen','Getränke','Snacks & Süsses','Baby & Kind','Haushalt','Drogerie','Sonstiges'];

const ORTE = ['Früchte & Gemüse','Kühlschrank','Tiefkühler','Vorratsschrank','Haushalt'];
function ortFuerKat(k) {
  if (k === 'Früchte & Gemüse') return 'Früchte & Gemüse';
  if (k === 'Milch & Käse' || k === 'Fleisch & Fisch') return 'Kühlschrank';
  if (k === 'Tiefkühl') return 'Tiefkühler';
  if (k === 'Haushalt' || k === 'Drogerie' || k === 'Baby & Kind') return 'Haushalt';
  return 'Vorratsschrank';
}

const KATALOG = [];
for (const k in KATALOG_RAW) for (const n of KATALOG_RAW[k].split('|')) KATALOG.push({ n, k });

// ---------- Zutaten ersetzen ----------
// Eine Zeile = was sich beim Kochen gegenseitig ersetzen kann, Naheliegendes zuerst. «*1.6» = davon braucht es 1,6-mal so viel Gewicht.
const ERSATZ = `Risottoreis|Urdinkel-Kernotto|Rollgerste|Ebly|Reis|Quinoa|Hirse|Polenta
Reis|Langkornreis|Basmatireis|Jasminreis|Vollkornreis|Ebly|Couscous|Quinoa|Bulgur|Hirse|Polenta|Kartoffeln*3
Couscous|Bulgur|Quinoa|Hirse|Ebly|Reis
Ebly|Reis|Bulgur|Rollgerste|Quinoa|Couscous|Urdinkel-Kernotto
Quinoa|Bulgur|Couscous|Hirse|Ebly|Reis
Rollgerste|Ebly|Urdinkel-Kernotto|Risottoreis|Hirse
Urdinkel-Kernotto|Risottoreis|Rollgerste|Ebly
Polenta|Reis|Couscous|Hirse|Pasta|Kartoffeln*3|Gnocchi*2.3
Pasta|Pasta al bronzo|Penne|Fusilli|Hörnli|Spaghetti|Farfalle|Orecchiette|Conchiglioni|Tagliatelle|Linguine|Kritharaki|Nudeln Vollkorn|Gnocchi*1.7|Spätzli*1.7|Tortelloni*1.7|Ravioli*1.7
Älplermagronen|Hörnli|Penne|Fusilli|Conchiglioni|Farfalle
Lasagneblätter|Conchiglioni|Penne|Fusilli
Mie-Nudeln|Reisnudeln|Spaghetti|Linguine|Reis
Reisnudeln|Mie-Nudeln|Reis|Spaghetti
Kritharaki|Risottoreis|Hörnli|Ebly|Couscous
Gnocchi|Spätzli|Knöpfli|Tortelloni|Ravioli|Kartoffeln*1.2|Pasta*.6
Spätzli|Knöpfli|Gnocchi|Fertig-Rösti|Pasta*.6|Kartoffeln*1.2
Tortelloni|Ravioli|Gnocchi|Pasta*.6
Kartoffeln|Kartoffeln festkochend|Kartoffeln mehligkochend|Süsskartoffeln|Fertig-Rösti|Pastinaken|Knollensellerie|Gnocchi*.8|Polenta*.35|Reis*.35
Fertig-Rösti|Rösti TK|Kartoffeln|Spätzli|Pommes TK
Pommes TK|Süsskartoffeln|Kartoffeln|Fertig-Rösti
Süsskartoffeln|Kartoffeln|Butternut|Hokkaido|Pastinaken|Rüebli
Kartoffelstock Flocken|Fertig-Rösti|Polenta*.4
Butternut|Hokkaido|Kürbis|Süsskartoffeln|Rüebli|Pastinaken
Rüebli|Pastinaken|Knollensellerie|Süsskartoffeln|Butternut|Kohlrabi|Stangensellerie|Peperoni|Fenchel
Pastinaken|Rüebli|Knollensellerie|Süsskartoffeln|Topinambur|Kartoffeln
Knollensellerie|Pastinaken|Stangensellerie|Rüebli|Kohlrabi|Fenchel
Stangensellerie|Knollensellerie|Fenchel|Rüebli|Lauch
Topinambur|Pastinaken|Kartoffeln|Knollensellerie
Randen|Randen gekocht|Rüebli|Pastinaken|Rotkohl
Kohlrabi|Rettich|Rüebli|Fenchel|Broccoli
Zwiebeln|Rote Zwiebeln|Schalotten|Frühlingszwiebeln|Lauch
Knoblauch|Schalotten|Zwiebeln
Lauch|Zwiebeln|Frühlingszwiebeln|Wirz|Fenchel|Stangensellerie
Peperoni|Peperoni rot|Peperoni gelb|Zucchetti|Rüebli|Tomaten|Aubergine|Fenchel|Broccoli
Zucchetti|Aubergine|Peperoni|Broccoli|Fenchel|Champignons|Gurke
Aubergine|Zucchetti|Champignons|Peperoni|Butternut
Champignons|Champignons braun|Pilze gemischt|Steinpilze getrocknet*.1|Zucchetti|Aubergine|Lauch
Blattspinat TK|Blattspinat|Spinat|Rahmspinat TK|Mangold|Federkohl|Broccoli|Wirz
Broccoli|Broccoli TK|Blumenkohl|Romanesco|Bohnen TK|Zucchetti|Erbsli TK|Fenchel|Rosenkohl
Blumenkohl|Broccoli|Romanesco|Rosenkohl|Kohlrabi|Fenchel
Fenchel|Stangensellerie|Lauch|Kohlrabi|Zucchetti|Chicorée
Rosenkohl|Broccoli|Wirz|Bohnen TK|Blumenkohl
Wirz|Weisskabis|Chinakohl|Federkohl|Mangold|Rosenkohl|Lauch|Blattspinat TK
Weisskabis|Chinakohl|Wirz|Rotkohl|Kohlrabi|Rüebli
Rotkohl|Rotkraut|Weisskabis|Randen gekocht|Wirz
Pak Choi|Chinakohl|Broccoli|Mangold|Blattspinat TK|Wirz
Erbsli TK|Bohnen TK|Zuckerschoten|Mais Dose|Broccoli|Gemüsemischung TK
Bohnen TK|Bohnen grün|Erbsli TK|Broccoli|Zuckerschoten|Zucchetti
Zuckerschoten|Bohnen TK|Erbsli TK|Broccoli|Peperoni
Mais Dose|Mais|Erbsli TK|Kidneybohnen|Peperoni|Rüebli
Spargel grün|Broccoli|Bohnen TK|Zucchetti|Lauch
Kopfsalat|Eisbergsalat|Batavia|Lattich|Chicorée|Zichoriensalat|Nüsslisalat|Gurke|Rüebli
Zichoriensalat|Chicorée|Radicchio|Endivie|Kopfsalat|Nüsslisalat|Fenchel
Nüsslisalat|Kopfsalat|Batavia|Chicorée|Gurke
Gurke|Tomaten|Radiesli|Rüebli|Kohlrabi|Peperoni|Zucchetti
Tomaten|Cherrytomaten|Datteltomaten|Rispentomaten|Gehackte Tomaten|Peperoni|Gurke
Passata|Gehackte Tomaten|Pelati|Tomaten|Ajvar*.5|Tomatenpüree*.2
Avocados|Hummus|Gurke|Feta
Halbrahm|Saucenhalbrahm|Sauerrahm|Crème fraîche|Mascarpone|Frischkäse|Milchdrink|Magerquark|Kokosmilch|Cashewmus*.4
Kokosmilch|Halbrahm|Joghurt nature|Cashewmus*.4|Erdnussbutter*.4
Mascarpone|Frischkäse|Ricotta|Crème fraîche|Halbrahm|Magerquark
Joghurt nature|Griechischer Joghurt|Magerquark|Skyr|Sauerrahm|Crème fraîche|Hüttenkäse
Magerquark|Rahmquark|Skyr|Joghurt nature|Ricotta|Hüttenkäse|Sauerrahm
Sauerrahm|Crème fraîche|Joghurt nature|Magerquark|Halbrahm
Milchdrink|Milch laktosefrei|Haferdrink|Hafermilch|Sojamilch|Mandelmilch
Parmesan|Sbrinz|Pecorino|Reibkäse|Gruyère|Reibkäse TK
Reibkäse|Reibkäse TK|Gruyère|Emmentaler|Appenzeller|Raclettekäse|Mozzarella|Käse gemischt|Parmesan*.7
Raclettekäse|Gruyère|Emmentaler|Appenzeller|Tilsiter|Mozzarella|Reibkäse
Mozzarella|Burrata|Feta|Reibkäse|Halloumi|Ricotta|Raclettekäse
Feta|Halloumi|Mozzarella|Hüttenkäse|Ricotta|Frischkäse
Ricotta|Hüttenkäse|Magerquark|Frischkäse|Feta|Mascarpone
Pouletbrust|Pouletgeschnetzeltes|Pouletschnitzel|Trutenbrust|Pouletschenkel*1.5|Schweinsgeschnetzeltes|Tofu|Crevetten TK|Kichererbsen
Pouletschenkel|Pouletbrust*.7|Pouletschnitzel*.7|Cipollata*.8|Tofu*.7
Kalbsgeschnetzeltes|Pouletgeschnetzeltes|Schweinsgeschnetzeltes|Rindsgeschnetzeltes|Champignons|Tofu
Schweinsplätzli|Pouletschnitzel|Trutenbrust|Kalbsplätzli|Rindsplätzli|Halloumi
Rindsentrecôte|Rindsplätzli|Schweinsfilet|Lammkoteletts|Pouletbrust
Rindshackfleisch|Hackfleisch gemischt|Linsen braun*.5|Linsen grün*.5|Linsen rot*.5|Kidneybohnen|Tofu|Champignons
Rindsragout|Siedfleisch|Rindsgeschnetzeltes|Pouletschenkel*1.3|Champignons|Kichererbsen
Kalbsbrätkügeli|Brätkügeli|Kalbsbrät|Wienerli|Cipollata|Bratwurst
Bratwurst|Kalbsbratwurst|Cipollata|Luganighe|Cervelat|Wienerli|Kabiswurst|Saucisson|Ćevapčići|Falafel
Speckwürfeli|Speck|Rohschinken|Schinken|Trockenfleisch|Champignons
Schinken|Rohschinken|Speckwürfeli|Trockenfleisch|Salami|Rauchlachs
Rohschinken|Trockenfleisch|Schinken|Salami|Rauchlachs
Dorsch TK|Dorsch|Kabeljau|Seelachs|Egli|Zander|Lachs TK|Lachsfilet|Fischstäbli TK|Crevetten TK
Lachs TK|Lachs|Lachsfilet|Forelle|Dorsch TK|Rauchlachs*.6|Crevetten TK
Crevetten TK|Jakobsmuscheln TK|Dorsch TK|Lachs TK|Pouletbrust|Tofu
Rauchlachs|Rohschinken|Thon Dose|Schinken
Thon Dose|Sardinen|Rauchlachs|Weisse Bohnen|Kichererbsen
Tofu|Halloumi|Pouletbrust|Crevetten TK|Kichererbsen|Eier
Falafel|Kichererbsen|Halloumi|Tofu
Kidneybohnen|Schwarze Bohnen|Borlottibohnen|Weisse Bohnen|Kichererbsen|Linsen braun*.45|Mais Dose
Kichererbsen|Weisse Bohnen|Kidneybohnen|Linsen grün*.45|Linsen braun*.45|Tofu
Linsen grün|Linsen braun|Belugalinsen|Linsen gelb|Linsen rot|Kichererbsen*2.2|Weisse Bohnen*2.2
Linsen rot|Linsen gelb|Linsen braun|Linsen grün|Kichererbsen*2.2
Brot|Ruchbrot|Vollkornbrot|Halbweissbrot|Toastbrot|Baguette|Ciabatta|Fladenbrot|Pitabrot
Tortillas|Wraps|Pitabrot|Fladenbrot
Hamburgerbrötli|Weggli|Toastbrot|Pitabrot
Pizzateig|Dinkel-Pizzateig|Flammkuchenteig|Blätterteig|Kuchenteig
Kuchenteig|Blätterteig|Pizzateig
Cashews|Baumnüsse|Mandeln|Mandelblättchen|Pinienkerne|Kürbiskerne|Sonnenblumenkerne|Nussmischung
Mandeln gemahlen|Haselnüsse gemahlen|Paniermehl|Haferflocken
Paniermehl|Haferflocken|Mandeln gemahlen|Cornflakes|Zwieback
Äpfel|Birnen|Apfelmus|Kaki|Bananen
Birnen|Äpfel|Kaki|Trauben|Feigen
Orangen|Clementinen|Mandarinen|Grapefruit|Äpfel
Beeren TK|Himbeeren TK|Bananen|Äpfel|Birnen
Apfelmus|Äpfel|Birnen|Bananen
Aprikosen|Zwetschgen|Äpfel|Beeren TK
Bananen|Birnen|Äpfel|Beeren TK
Zitronen|Limetten|Orangen
Honig|Ahornsirup|Zucker
Erdnussbutter|Cashewmus|Tahini
Pesto Basilico|Pesto|Ajvar|Ricotta
Oliven|Kapern|Cornichons
Rosinen|Datteln|Trockenfrüchte
Schnittlauch TK|Petersilie TK|Kräuter TK|Frühlingszwiebeln
Weisswein|Apfelsaft
Ajvar|Pesto Basilico|Passata|Tomatenpüree*.5
Hummus|Avocados|Frischkäse|Hüttenkäse
Meerrettich-Creme|Meerrettich|Senf
Mayonnaise|Joghurt nature|Sauerrahm|Magerquark
Kalbsleber|Rindsleberli|Kalbsgeschnetzeltes|Pouletgeschnetzeltes
Käsescheiben|Raclettekäse|Gruyère|Emmentaler
Sauerkraut|Rotkraut|Weisskabis|Wirz
Weissmehl|Dinkelmehl|Vollkornmehl
Milchreis|Risottoreis
Ketchup|Ajvar|Passata|Tomatenpüree*.5
Ananas Dose|Ananas|Mango TK|Orangen
Spargel weiss|Spargel grün|Broccoli|Blumenkohl|Lauch
Entenbrust|Pouletbrust|Rindsentrecôte
Tomatenpüree|Passata*4|Gehackte Tomaten*4|Ajvar*2`.split('\n').map((l) => l.split('|').map((x) => { const [n, f] = x.split('*'); return { n, f: +(f || 1) }; }));
// Ungefähres Gewicht pro Stück. STUECK: im Rezept in Stück angegeben, GRAMM: in Gramm.
const gewicht = (s) => s.split('|').map((x) => { const i = x.lastIndexOf(' '); return [x.slice(0, i), +x.slice(i + 1)]; });
const STUECK = gewicht('Zwiebeln 100|Rote Zwiebeln 100|Schalotten 35|Frühlingszwiebeln 30|Rüebli 100|Peperoni 170|Peperoni rot 170|Peperoni gelb 170|Zucchetti 200|Aubergine 300|Gurke 350|Kohlrabi 250|Rettich 300|Butternut 1000|Hokkaido 1000|Stangensellerie 250|Kopfsalat 300|Eisbergsalat 400|Batavia 300|Lattich 300|Chicorée 130|Avocados 160|Äpfel 150|Birnen 160|Orangen 180|Clementinen 80|Mandarinen 80|Grapefruit 300|Kaki 180|Bananen 120|Zitronen 100|Limetten 70|Eier 55|Burrata 150|Bratwurst 130|Kalbsbratwurst 130|Luganighe 130|Cervelat 100|Wienerli 50|Cipollata 25|Kabiswurst 350|Mais Dose 280|Tortillas 60|Wraps 60|Pitabrot 80|Fladenbrot 250|Hamburgerbrötli 60|Weggli 60|Pizzateig 500|Dinkel-Pizzateig 500|Flammkuchenteig 300|Blätterteig 300|Kuchenteig 300');
const GRAMM = gewicht('Kartoffeln 120|Kartoffeln festkochend 120|Süsskartoffeln 300|Pastinaken 150|Knollensellerie 500|Fenchel 250|Lauch 200|Broccoli 400|Blumenkohl 750|Romanesco 600|Randen 150|Tomaten 100|Cherrytomaten 15|Datteltomaten 15|Wirz 800|Weisskabis 1000|Rotkohl 800|Chinakohl 700|Pak Choi 150|Mozzarella 150|Feta 200|Kidneybohnen 240|Schwarze Bohnen 240|Weisse Bohnen 240|Borlottibohnen 240|Kichererbsen 240|Gehackte Tomaten 400|Pelati 400|Passata 500|Thon Dose 150|Brot 500|Ruchbrot 500|Vollkornbrot 500|Halbweissbrot 500|Baguette 250|Ciabatta 300|Tofu 250|Pouletschenkel 250|Kalbsplätzli 100|Rindsplätzli 120|Pouletschnitzel 120|Fischstäbli TK 30|Jakobsmuscheln TK 30|Käsescheiben 25|Entenbrust 350|Rindsentrecôte 200');
const PACKUNG = gewicht('Urdinkel-Kernotto 500|Cipollata 200|Tortillas 480|Wraps 480|Pouletschenkel TK 500|Birnen 800|Kartoffelstock Flocken 500|Fertig-Rösti 500|Champignons 250|Cherrytomaten 250|Tomaten 500');
const FLUESSIG = 'Halbrahm|Saucenhalbrahm|Milchdrink|Milch laktosefrei|Haferdrink|Hafermilch|Sojamilch|Mandelmilch|Kokosmilch|Weisswein|Apfelsaft'.split('|');
