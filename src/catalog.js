// Grundsortiment für Vorschläge beim Eintippen (Schweizer Begriffe). Kategorie = Abteilung.
const KATALOG_RAW = {
  'Früchte & Gemüse': 'Äpfel|Birnen|Bananen|Orangen|Clementinen|Mandarinen|Zitronen|Limetten|Grapefruit|Kiwis|Trauben|Erdbeeren|Himbeeren|Heidelbeeren|Brombeeren|Kirschen|Aprikosen|Pfirsiche|Nektarinen|Zwetschgen|Pflaumen|Melone|Wassermelone|Ananas|Mango|Avocados|Granatapfel|Kaki|Feigen|Datteln|Rhabarber|Quitten|Rüebli|Kartoffeln|Kartoffeln festkochend|Kartoffeln mehligkochend|Süsskartoffeln|Zwiebeln|Rote Zwiebeln|Schalotten|Knoblauch|Frühlingszwiebeln|Lauch|Sellerie|Stangensellerie|Knollensellerie|Fenchel|Broccoli|Blumenkohl|Romanesco|Rosenkohl|Wirz|Weisskabis|Rotkohl|Chinakohl|Pak Choi|Kohlrabi|Spinat|Blattspinat|Mangold|Federkohl|Zucchetti|Aubergine|Peperoni|Peperoni rot|Peperoni gelb|Tomaten|Cherrytomaten|Datteltomaten|Rispentomaten|Gurke|Kürbis|Butternut|Hokkaido|Randen|Randen gekocht|Pastinaken|Topinambur|Schwarzwurzeln|Radiesli|Rettich|Champignons|Champignons braun|Pilze gemischt|Austernpilze|Steinpilze|Spargel grün|Spargel weiss|Erbsen frisch|Zuckerschoten|Bohnen grün|Mais|Ingwer|Chili|Kopfsalat|Eisbergsalat|Batavia|Lattich|Nüsslisalat|Rucola|Chicorée|Zichoriensalat|Radicchio|Endivie|Kresse|Sprossen',
  'Brot & Backwaren': 'Brot|Ruchbrot|Halbweissbrot|Vollkornbrot|Dinkelbrot|Zopf|Toastbrot|Weggli|Gipfeli|Baguette|Ciabatta|Fladenbrot|Pitabrot|Tortillas|Wraps|Knäckebrot|Zwieback|Grissini|Paniermehl|Blätterteig|Kuchenteig|Pizzateig|Dinkel-Pizzateig|Flammkuchenteig|Strudelteig',
  'Milch & Käse': 'Milchdrink|Vollmilch|Milch laktosefrei|Halbrahm|Saucenhalbrahm|Vollrahm|Kaffeerahm|Sauerrahm|Crème fraîche|Mascarpone|Butter|Bratbutter|Margarine|Joghurt nature|Griechischer Joghurt|Joghurt Früchte|Magerquark|Rahmquark|Hüttenkäse|Ricotta|Mozzarella|Burrata|Feta|Halloumi|Parmesan|Parmigiano|Grana Padano|Sbrinz|Gruyère|Emmentaler|Appenzeller|Tilsiter|Raclettekäse|Fondue-Mischung|Reibkäse|Mutschli|Tête de Moine|Brie|Camembert|Frischkäse|Eier|Milchreis|Pudding|Skyr|Kefir|Hafermilch|Sojamilch|Mandelmilch|Haferdrink',
  'Fleisch & Fisch': 'Pouletbrust|Pouletschnitzel|Pouletschenkel|Poulet ganz|Pouletgeschnetzeltes|Trutenbrust|Rindshackfleisch|Hackfleisch gemischt|Rindsentrecôte|Rindsplätzli|Rindsgeschnetzeltes|Siedfleisch|Rindsragout|Kalbsplätzli|Kalbsgeschnetzeltes|Kalbsleber|Kalbsbratwurst|Kalbsbrät|Brätkügeli|Schweinsfilet|Schweinsplätzli|Schweinshals|Schweinsgeschnetzeltes|Lammgigot|Lammkoteletts|Bratwurst|Cervelat|Wienerli|Cipollata|Luganighe|Salsiz|Speck|Speckwürfeli|Rohschinken|Schinken|Trockenfleisch|Salami|Lachs|Lachsfilet|Rauchlachs|Forelle|Dorsch|Kabeljau|Seelachs|Zander|Egli|Felchen|Thon frisch|Crevetten|Fischstäbli|Tofu|Tempeh|Seitan',
  'Tiefkühl': 'Erbsli TK|Blattspinat TK|Rahmspinat TK|Broccoli TK|Bohnen TK|Gemüsemischung TK|Beeren TK|Himbeeren TK|Mango TK|Lachs TK|Dorsch TK|Fischstäbli TK|Crevetten TK|Pizza TK|Pommes TK|Rösti TK|Kräuter TK|Schnittlauch TK|Petersilie TK|Glace|Blätterteig TK',
  'Teigwaren, Reis & Hülsenfrüchte': 'Spaghetti|Penne|Fusilli|Hörnli|Tagliatelle|Lasagneblätter|Orecchiette|Farfalle|Tortelloni|Ravioli|Gnocchi|Spätzli|Knöpfli|Nudeln Vollkorn|Reis|Basmatireis|Jasminreis|Risottoreis|Vollkornreis|Wildreis|Couscous|Bulgur|Quinoa|Polenta|Hirse|Urdinkel-Kernotto|Rollgerste|Linsen grün|Linsen braun|Linsen rot|Linsen gelb|Belugalinsen|Kichererbsen|Kidneybohnen|Weisse Bohnen|Borlottibohnen|Schwarze Bohnen|Haferflocken|Chiasamen|Leinsamen|Granola|Müesli|Cornflakes|Fertig-Rösti|Kartoffelstock Flocken',
  'Konserven & Saucen': 'Gehackte Tomaten|Pelati|Passata|Tomatenpüree|Mais Dose|Thon Dose|Sardinen|Kokosmilch|Gemüsebouillon|Hühnerbouillon|Fleischbouillon|Ajvar|Pesto|Senf|Mayonnaise|Ketchup|Sojasauce|Worcestershire|Essig|Balsamico|Apfelessig|Olivenöl|Rapsöl|Sonnenblumenöl|Sesamöl|Cornichons|Silberzwiebeln|Kapern|Oliven|Sauerkraut|Apfelmus|Meerrettich|Tahini|Erdnussbutter|Honig|Konfitüre|Ahornsirup|Nutella',
  'Gewürze & Backen': 'Salz|Meersalz|Pfeffer|Paprika edelsüss|Paprika geräuchert|Curry|Kreuzkümmel|Kurkuma|Zimt|Muskat|Oregano|Thymian|Rosmarin|Basilikum getrocknet|Lorbeer|Chiliflocken|Kräutersalz|Aromat|Mehl|Weissmehl|Dinkelmehl|Vollkornmehl|Maizena|Zucker|Rohzucker|Puderzucker|Vanillezucker|Backpulver|Hefe|Trockenhefe|Kakaopulver|Schokolade dunkel|Mandeln gemahlen|Haselnüsse gemahlen|Rosinen|Baumnüsse|Mandeln|Cashews|Pinienkerne|Sonnenblumenkerne|Kürbiskerne',
  'Getränke': 'Mineralwasser|Mineralwasser still|Orangensaft|Apfelsaft|Süssmost|Sirup|Eistee|Kaffee|Kaffeebohnen|Tee|Schwarztee|Kräutertee|Bier|Wein rot|Wein weiss|Prosecco|Rivella',
  'Snacks & Süsses': 'Schokolade|Darvida|Zwieback|Reiswaffeln|Chips|Nüsse|Trockenfrüchte|Biscuits|Guetzli|Popcorn|Fruchtriegel|Kinderguetzli',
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
