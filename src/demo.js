// Beispieldaten (KW 51) für den Demo-Modus ohne GitHub-Verbindung.
const DEMO_WOCHE = {
  version: 1,
  von: '2026-12-17',
  bis: '2026-12-23',
  plan: {
    '2026-12-17': 'tacos', '2026-12-18': 'lachs', '2026-12-19': 'risotto', '2026-12-20': 'raclette',
    '2026-12-21': 'bolognese', '2026-12-22': 'suppe', '2026-12-23': 'fischstaebli'
  },
  frei: {},
  mittag: {
    '2026-12-18': 'Linsen-Tacos', '2026-12-19': 'Tagliatelle mit Lachs', '2026-12-20': 'Risotto al radicchio',
    '2026-12-21': 'Feijoada mit Reis', '2026-12-22': 'Pasta mit Bolognese', '2026-12-23': 'Butternut-Suppe'
  },
  fruehstueck: { titel: 'Chia-Müesli', text: '2 EL Chia, 4 EL Haferflöckli, 150 g Magerquark, 1 dl Milchdrink, Früchte und Granola. Chia am Vorabend in der Milch quellen lassen.' },
  gerichte: {
    tacos: {
      titel: 'Linsen-Tacos', untertitel: 'Guacamole · Tomaten · Wirz · Reibkäse', zeit: '35 Min', methode: 'Herd', reste: 'doppelt → Fr Mittag',
      zutaten: [
        { name: 'Linsen grün', menge: 250, einheit: 'g', info: 'abgespült' },
        { name: 'Zwiebeln', menge: 1, einheit: 'Stk' },
        { name: 'Knoblauch', menge: 2, einheit: 'Zehen', immer: true },
        { name: 'Rüebli', menge: 1, einheit: 'Stk', info: 'fein gewürfelt' },
        { name: 'Stangensellerie', menge: 1, einheit: 'Stk', info: 'fein gewürfelt' },
        { name: 'Tomaten', menge: 500, einheit: 'g', info: '200 g für die Linsen, Rest für die Tacos' },
        { name: 'Gemüsebouillon', menge: 7, einheit: 'dl', immer: true },
        { name: 'Paprika edelsüss, Kreuzkümmel', info: '2 TL + 1 TL', immer: true },
        { name: 'Tortillas', menge: 1, einheit: 'Pck' },
        { name: 'Avocados', menge: 2, einheit: 'Stk', info: 'eine für Freitagmittag' },
        { name: 'Wirz', info: 'Rest, sehr fein gehobelt', ganz: true },
        { name: 'Joghurt nature', menge: 100, einheit: 'g' },
        { name: 'Reibkäse', menge: 80, einheit: 'g' }
      ],
      schritte: [
        'Zwiebel, Rüebli und Sellerie in 2 EL Öl 5 Min dünsten. Knoblauch, Paprika und Kreuzkümmel 1 Min mitdünsten.',
        'Linsen und Bouillon dazu, zugedeckt 20 Min leise köcheln.',
        'Die 200 g Tomaten dazu, offen 5–10 Min weiterköcheln, bis die Linsen weich sind und kaum noch Flüssigkeit da ist. Grob zerdrücken, salzen.',
        'Wirz mit Essig, Öl und Salz gut durchkneten. Restliche Tomaten würfeln.',
        'Eine Avocado mit einer Gabel zerdrücken, mit ein paar Tropfen Essig und Salz abschmecken.',
        'Tortillas in einer trockenen Bratpfanne pro Seite 30 Sekunden wärmen. Am Tisch füllen: Linsen, Guacamole, Tomaten, Wirz, Joghurt, Käse.'
      ],
      hinweise: [
        { titel: 'Für Freitag', text: 'Den Lachs heute Abend zum Auftauen in den Kühlschrank legen.' },
        { titel: 'Für Freitagmittag', text: 'Die Hälfte der Linsen und Tortillas aufheben. Linsen im Topf aufwärmen, die zweite Avocado erst dann zerdrücken.' }
      ]
    },
    lachs: {
      titel: 'Tagliatelle mit Lachs und Spinat', untertitel: 'Rahmsauce · Chicorée-Clementinen-Salat', zeit: '25 Min', methode: 'Herd', reste: 'kleiner Rest → Sa Mittag',
      zutaten: [
        { name: 'Lachs TK', menge: 250, einheit: 'g', info: 'aufgetaut, in 2-cm-Würfeln' },
        { name: 'Tagliatelle', menge: 500, einheit: 'g' },
        { name: 'Blattspinat TK', menge: 250, einheit: 'g' },
        { name: 'Halbrahm', menge: 2.5, einheit: 'dl' },
        { name: 'Zwiebeln', menge: 1, einheit: 'Stk', info: 'fein gehackt' },
        { name: 'Butter', menge: 1, einheit: 'EL', immer: true },
        { name: 'Parmesan', menge: 30, einheit: 'g' },
        { name: 'Muskat, Pfeffer', immer: true },
        { name: 'Chicorée', menge: 2, einheit: 'Stk', info: 'die älteren zuerst' },
        { name: 'Clementinen', menge: 2, einheit: 'Stk' },
        { name: 'Öl, Essig', immer: true }
      ],
      schritte: [
        'Salat: Chicorée in Streifen schneiden, Clementinen in Stücke. Mit Öl, Essig und Salz mischen.',
        'Pastawasser aufsetzen.',
        'Zwiebel in der Butter in einer weiten Bratpfanne glasig dünsten. Gefrorenen Spinat dazu und garen, bis die Flüssigkeit verdampft ist.',
        'Halbrahm dazu, 3 Min köcheln. Mit Salz, Pfeffer und Muskat würzen. Tagliatelle kochen.',
        'Lachswürfel in die Sauce legen und zugedeckt bei kleiner Hitze 4–5 Min ziehen lassen, bis sie innen nicht mehr glasig sind.',
        'Tagliatelle mit einem Schluck Pastawasser und dem Parmesan vorsichtig unter die Sauce heben.'
      ],
      hinweise: [ { titel: 'Für Samstagmittag', text: 'Rest rasch kühl stellen. In der Pfanne mit einem Schluck Milch richtig heiss aufwärmen.' } ]
    },
    risotto: {
      titel: 'Risotto al radicchio', untertitel: 'Roter Zichoriensalat · Parmesan · vegetarisch', zeit: '30 Min', methode: 'Herd', reste: 'doppelt → So Mittag',
      zutaten: [
        { name: 'Risottoreis', menge: 350, einheit: 'g' },
        { name: 'Zichoriensalat', menge: 300, einheit: 'g', info: 'in Streifen' },
        { name: 'Zwiebeln', menge: 1, einheit: 'Stk', info: 'gross, fein gehackt' },
        { name: 'Gemüsebouillon', menge: 1.3, einheit: 'l', info: 'heiss', immer: true },
        { name: 'Parmesan', menge: 80, einheit: 'g', info: 'gerieben' },
        { name: 'Butter, Olivenöl, Zucker', info: '30 g Butter, 3 EL Öl, 1 Prise Zucker', immer: true }
      ],
      schritte: [
        'Zwiebel in 2 EL Olivenöl in einem weiten Topf glasig dünsten. Reis dazu, 2 Min mitdünsten.',
        'Mit einer Kelle heisser Bouillon ablöschen. Immer wieder nachgiessen, sobald sie aufgesogen ist, und oft rühren. Das dauert etwa 18 Min.',
        'In der Zwischenzeit die Zichorie in 1 EL Olivenöl mit dem Zucker und etwas Salz 5 Min braten, bis sie zusammenfällt.',
        'Risotto vom Herd nehmen, Butter und Parmesan unterrühren, 2 Min zugedeckt ziehen lassen.',
        'Kinderportion abnehmen, dann die Zichorie unterheben. Salzen und pfeffern.'
      ],
      hinweise: [ { titel: 'Für Sonntagmittag', text: 'Die Hälfte rasch kühlen. Im Topf mit einem Schluck Bouillon aufwärmen, bis er durch und durch heiss ist.' } ]
    },
    raclette: {
      titel: 'Kleine Raclette mit Cipollata', untertitel: 'Gschwellti · Topinambur · Chicorée-Apfel-Salat', zeit: '40 Min', methode: 'Steamer + Pfanne', reste: '',
      steamer: [ ['0′', 'Kartoffeln ganz, gelocht, total 30–35 Min'], ['nach 10′', 'Topinambur ganz, gelocht, 20–25 Min'] ],
      zutaten: [
        { name: 'Raclettekäse', menge: 7, einheit: 'Scheiben' },
        { name: 'Cipollata', menge: 1, einheit: 'Pck' },
        { name: 'Kartoffeln', menge: 500, einheit: 'g' },
        { name: 'Topinambur', menge: 400, einheit: 'g', info: 'gut gebürstet' },
        { name: 'Chicorée', menge: 300, einheit: 'g', info: 'in Streifen' },
        { name: 'Äpfel', menge: 2, einheit: 'Stk', info: '1 für den Salat, 1 in Schnitzen' },
        { name: 'Joghurt, Essig, Öl', info: 'fürs Dressing', immer: true }
      ],
      schritte: [
        'Kartoffeln in den Steamer, nach 10 Min den Topinambur dazu. Beides ist gar, wenn ein Messer leicht hineingleitet.',
        'Dressing verrühren. Einen Apfel in kleine Würfel schneiden und mit dem Chicorée und dem Dressing mischen.',
        'Cipollata in der Bratpfanne bei mittlerer Hitze 8–10 Min rundum braten, bis sie durch sind.',
        'Käse im Pfännli schmelzen, bis er blubbert, und über Kartoffeln und Topinambur geben.'
      ],
      hinweise: [
        { titel: 'Für Montag', text: 'Bolognese und eine Portion Feijoada heute Abend zum Auftauen in den Kühlschrank stellen.' },
        { titel: 'Topinambur', text: 'Enthält viele Ballaststoffe und kann blähen. Beim ersten Mal lieber wenig essen.' }
      ]
    },
    bolognese: {
      titel: 'Pasta al bronzo mit Bolognese', untertitel: 'Rüebli- und Selleriestängel · Schnittlauch-Quark', zeit: '15 Min', methode: 'Herd', reste: 'Rest → Di Mittag',
      zutaten: [
        { name: 'Bolognese TK', menge: 4, einheit: 'Port.', info: 'aufgetaut', ganz: true },
        { name: 'Spaghetti', menge: 400, einheit: 'g', info: 'al bronzo' },
        { name: 'Parmesan', menge: 40, einheit: 'g' },
        { name: 'Rüebli', menge: 2, einheit: 'Stk', info: 'in Stängeln' },
        { name: 'Stangensellerie', menge: 3, einheit: 'Stk', info: 'in Stängeln' },
        { name: 'Magerquark', menge: 150, einheit: 'g' },
        { name: 'Schnittlauch TK', menge: 2, einheit: 'EL', immer: true }
      ],
      schritte: [
        'Pastawasser aufsetzen. Bolognese in einem Topf langsam erwärmen und einmal richtig aufkochen.',
        'Quark mit Milch, Schnittlauch und Salz glattrühren.',
        'Pasta nach Packung kochen. Mit der Sauce und einem Schluck Pastawasser mischen, Käse darüber.',
        'Gemüsestängel roh mit dem Quark dazu.'
      ],
      hinweise: [ { titel: 'Für Dienstagmittag', text: 'Rest in der Pfanne mit einem Schluck Wasser gut durchwärmen.' } ]
    },
    suppe: {
      titel: 'Butternut-Suppe mit gelben Linsen', untertitel: 'Brot · gekochte Eier · Parmesan · vegetarisch', zeit: '35 Min', methode: 'Steamer', reste: 'doppelt → Mi Mittag',
      steamer: [ ['gelocht', 'Kürbis, Rüebli, Sellerie und Zwiebel, 20 Min'], ['ungelocht', 'Linsen mit 6 dl heisser Bouillon, gleichzeitig 20 Min'], ['nach 8′', 'Eier gelocht dazu, 12 Min'] ],
      zutaten: [
        { name: 'Butternut', menge: 1, einheit: 'Stk', info: 'geschält, in 2-cm-Würfeln' },
        { name: 'Linsen gelb', menge: 200, einheit: 'g', info: 'abgespült' },
        { name: 'Rüebli', menge: 1, einheit: 'Stk' },
        { name: 'Stangensellerie', menge: 2, einheit: 'Stk' },
        { name: 'Zwiebeln', menge: 1, einheit: 'Stk', info: 'in Schnitzen' },
        { name: 'Gemüsebouillon', menge: 1.2, einheit: 'l', immer: true },
        { name: 'Eier', menge: 4, einheit: 'Stk' },
        { name: 'Brot', menge: 1, einheit: 'Stk' },
        { name: 'Parmesan', menge: 30, einheit: 'g' },
        { name: 'Olivenöl, Muskat', immer: true }
      ],
      schritte: [
        'Gemüse und Linsen in den Steamer, nach 8 Min die Eier dazu.',
        'Prüfen, ob die Linsen ganz weich sind, sonst 5 Min länger dämpfen. Eier kalt abschrecken.',
        'Gemüse, Linsen und die restlichen 6 dl Bouillon in einem grossen Topf fein pürieren. Ist die Suppe zu dick, etwas Wasser dazugeben.',
        'Nochmals aufkochen, mit Salz, Pfeffer und Muskat abschmecken.',
        'Mit Parmesan und einem Faden Olivenöl servieren, dazu Brot und Eier.'
      ],
      hinweise: [ { titel: 'Für Mittwochmittag', text: 'Die Hälfte kühl stellen. Zieht nach: beim Aufkochen etwas Wasser dazugeben.' } ]
    },
    fischstaebli: {
      titel: 'Fischstäbli mit Kartoffelstock', untertitel: 'Erbsli und Rüebli · Quark-Dip', zeit: '15 Min', methode: 'Steamer + Pfanne', reste: '',
      steamer: [ ['0′', 'Rüebli gelocht, total 10 Min'], ['nach 5′', 'Erbsli gelocht dazu, 5 Min'] ],
      zutaten: [
        { name: 'Fischstäbli TK', menge: 12, einheit: 'Stk' },
        { name: 'Kartoffelstock Flocken', menge: 1, einheit: 'Pck', info: 'Milch und Butter nach Packung' },
        { name: 'Erbsli TK', menge: 250, einheit: 'g' },
        { name: 'Rüebli', menge: 2, einheit: 'Stk', info: 'in kleinen Stäbchen' },
        { name: 'Magerquark', menge: 100, einheit: 'g' },
        { name: 'Schnittlauch TK', menge: 1, einheit: 'EL', immer: true }
      ],
      schritte: [
        'Rüebli in den Steamer, nach 5 Min die Erbsli dazu.',
        'Fischstäbli gefroren in wenig Öl bei mittlerer Hitze nach Packung goldbraun braten, meist 8–10 Min.',
        'Kartoffelstock nach Packung zubereiten.',
        'Quark mit Schnittlauch und Salz verrühren. Gemüse mit etwas Butter und Salz mischen.'
      ],
      hinweise: []
    }
  }
};

function demoHaushalt() {
  const t = (d) => d;
  const v = (name, ort, menge, einheit, status, seit) => ({ id: 'v' + Math.random().toString(36).slice(2, 8), name, ort, menge: menge ?? null, einheit: einheit || '', status: status || 'da', seit: seit || '2026-12-16' });
  return {
    version: 1,
    plan: null, planVon: null,
    eintraege: { '2026-12-17|tacos': { gekocht: true, sterne: 3, kind: 'teils', notiz: 'Guacamole war der Hit.' } },
    einkauf: [
      { id: 'e1', name: 'Halbrahm', menge: 2.5, einheit: 'dl', kat: 'Milch & Käse', migros: true },
      { id: 'e2', name: 'Zichoriensalat', menge: 300, einheit: 'g', kat: 'Früchte & Gemüse' },
      { id: 'e4', name: 'Magerquark', menge: 500, einheit: 'g', kat: 'Milch & Käse', migros: true },
      { id: 'e5', name: 'Bananen', menge: 1, einheit: 'kg', kat: 'Früchte & Gemüse', migros: true },
      { id: 'e6', name: 'Lachs TK', menge: 500, einheit: 'g', kat: 'Tiefkühl', migros: true },
      { id: 'e3', name: 'WC-Papier', menge: null, einheit: '', kat: 'Haushalt' }
    ],
    vorrat: [
      v('Kartoffeln', 'Früchte & Gemüse', 1000, 'g'), v('Rüebli', 'Früchte & Gemüse', 6, 'Stk'), v('Zwiebeln', 'Früchte & Gemüse', 4, 'Stk'),
      v('Stangensellerie', 'Früchte & Gemüse', 5, 'Stk', 'da', '2026-12-12'), v('Chicorée', 'Früchte & Gemüse', 3, 'Stk', 'da', '2026-12-11'),
      v('Clementinen', 'Früchte & Gemüse', null, '', 'da'), v('Äpfel', 'Früchte & Gemüse', 4, 'Stk'), v('Topinambur', 'Früchte & Gemüse', 400, 'g', 'da', '2026-12-09'),
      v('Butternut', 'Früchte & Gemüse', 1, 'Stk'), v('Wirz', 'Früchte & Gemüse', null, '', 'wenig'),
      v('Magerquark', 'Kühlschrank', 500, 'g'), v('Joghurt nature', 'Kühlschrank', null, '', 'wenig'), v('Parmesan', 'Kühlschrank', 150, 'g'),
      v('Raclettekäse', 'Kühlschrank', 7, 'Scheiben'), v('Eier', 'Kühlschrank', 6, 'Stk'), v('Cipollata', 'Kühlschrank', 1, 'Pck'),
      v('Lachs TK', 'Kühlschrank', 250, 'g'), v('Milchdrink', 'Kühlschrank', 1, 'l'),
      v('Blattspinat TK', 'Tiefkühler', 500, 'g'), v('Bolognese TK', 'Tiefkühler', 4, 'Port.'), v('Fischstäbli TK', 'Tiefkühler', 15, 'Stk'),
      v('Erbsli TK', 'Tiefkühler', 500, 'g'), v('Schnittlauch TK', 'Tiefkühler', null, '', 'da'),
      v('Tagliatelle', 'Vorratsschrank', 500, 'g'), v('Spaghetti', 'Vorratsschrank', 500, 'g'), v('Risottoreis', 'Vorratsschrank', 1000, 'g'),
      v('Linsen gelb', 'Vorratsschrank', 500, 'g'), v('Linsen grün', 'Vorratsschrank', null, '', 'leer'), v('Haferflocken', 'Vorratsschrank', null, '', 'wenig'),
      v('Kartoffelstock Flocken', 'Vorratsschrank', 2, 'Pck'), v('Tortillas', 'Vorratsschrank', 1, 'Pck')
    ],
    lernen: { 'lachs tk': { n: 'Lachs TK', k: 'Tiefkühl', c: 2, ort: 'Tiefkühler' }, milchdrink: { n: 'Milchdrink', k: 'Milch & Käse', c: 9 }, magerquark: { n: 'Magerquark', k: 'Milch & Käse', c: 7 }, halbrahm: { n: 'Halbrahm', k: 'Milch & Käse', c: 6 }, eier: { n: 'Eier', k: 'Milch & Käse', c: 5 }, bananen: { n: 'Bananen', k: 'Früchte & Gemüse', c: 5 }, 'joghurt nature': { n: 'Joghurt nature', k: 'Milch & Käse', c: 4 }, granola: { n: 'Granola', k: 'Teigwaren, Reis & Hülsenfrüchte', c: 3 }, 'wc-papier': { n: 'WC-Papier', k: 'Haushalt', c: 2 } },
    wunsch: ''
  };
}
