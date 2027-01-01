const S = {
  cfg: ls.get('cfg', { owner: 'andresliechti', repo: 'wochenmenue-daten', token: '' }),
  woche: null, wocheMissing: false,
  remote: ls.get('remote', null),        // {data, sha} – letzter bekannter Stand von haushalt.json
  pending: ls.get('pending', []),        // eigene Änderungen, noch nicht gespeichert
  tab: Date.now() - ls.get('tabAt', 0) < 30 * 60e3 ? ls.get('tab', 'heute') : 'heute',
  day: null, wk: null,
  sync: 'ok', syncMsg: '',
  repoOk: false,
  dirtyRender: false
};
const demo = () => !S.cfg.token;
function base() { if (!S.remote || !S.remote.data) return EMPTY(); return (S.remote.data = normHaus(S.remote.data)); }
// Daten von Claude oder alten Handys reparieren: fehlende Felder, fehlende/doppelte ids (für alle Handys gleich berechnet)
function normHaus(d) {
  if (!d || typeof d !== 'object' || Array.isArray(d)) d = {};
  const def = { einkauf: [], vorrat: [], eintraege: {}, lernen: {}, applied: [], kal: {}, pers: {}, fav: {}, weg: {}, kauft: {}, mengen: {}, mittag: {}, offen: {} };
  for (const k in def) { const v = d[k]; if (v == null || typeof v !== 'object' || Array.isArray(v) !== Array.isArray(def[k])) d[k] = def[k]; }
  for (const k of ['tag', 'rez']) d.mengen[k] = objOf(d.mengen[k]); // angepasste Mengen: tag["datum|rezept"], rez[rezept]
  if (typeof d.wunsch !== 'string') d.wunsch = d.wunsch ? String(d.wunsch) : '';
  for (const k in d.eintraege) { const e = d.eintraege[k]; if (!e || typeof e !== 'object') delete d.eintraege[k]; else if (e.sterne != null) e.sterne = Math.max(0, Math.min(3, Math.round(+e.sterne) || 0)); }
  for (const k in d.kal) { const e = d.kal[k]; if (!e || typeof e !== 'object' || !/^(r|eigen|aus|wunsch|leer)$/.test(e.t)) delete d.kal[k]; }
  for (const k in d.eintraege) if (d.eintraege[k].abzug && !Array.isArray(d.eintraege[k].abzug)) d.eintraege[k].abzug = null; else if (d.eintraege[k].abzug) d.eintraege[k].abzug = d.eintraege[k].abzug.filter((x) => x && x.itemId);
  for (const k in d.offen) if (!/^-?\d{4}-\d\d-\d\d$/.test(d.offen[k])) delete d.offen[k];
  for (const k in d.kauft) if (!d.kauft[k] || typeof d.kauft[k] !== 'object') delete d.kauft[k];
  const seen = new Set();
  for (const [arr, p] of [['einkauf', 'e-'], ['vorrat', 'v-']]) {
    d[arr] = d[arr].filter((x) => x && typeof x === 'object' && x.name);
    d[arr].forEach((x, i) => {
      x.name = String(x.name);
      if (x.menge != null) x.menge = isNaN(+x.menge) ? null : +x.menge;
      if (x.seit != null && typeof x.seit !== 'string') delete x.seit;
      if (x.am != null && (!/^\d{4}-\d\d-\d\d$/.test(x.am) || iso(pd(x.am)) !== x.am)) delete x.am;
      if (x.kat && !KAT_ORDER.includes(x.kat)) x.kat = katFor(d, x.name); // unbekannte Abteilung: App ordnet selbst ein
      if (arr === 'vorrat' && !ORTE.includes(x.ort)) x.ort = ortFuerKat(katFor(d, x.name));
      let id = x.id ? String(x.id) : p + nkey(x.name).replace(/[^a-z0-9]/g, '');
      if (seen.has(id)) id += '-' + i;
      x.id = id; seen.add(id);
    });
  }
  return d;
}
function H() { const h = clone(base()); for (const op of S.pending) applyOp(h, op); return h; }

// ---------- Namen, Synonyme, Abteilungen ----------
const SYN = { bratwurste: 'Bratwurst', 'bratwürste': 'Bratwurst', toilettenpapier: 'WC-Papier', klopapier: 'WC-Papier', karotten: 'Rüebli', karotte: 'Rüebli', mohren: 'Rüebli', 'möhren': 'Rüebli', sahne: 'Halbrahm', rahm: 'Halbrahm', quark: 'Magerquark', parmigiano: 'Parmesan', 'parmigiano reggiano': 'Parmesan', 'grana padano': 'Parmesan', zucchini: 'Zucchetti', milch: 'Milchdrink', joghurt: 'Joghurt nature', kartoffelpuree: 'Kartoffelstock Flocken', 'kartoffelpüree': 'Kartoffelstock Flocken', hack: 'Rindshackfleisch', gehacktes: 'Rindshackfleisch', ghackets: 'Rindshackfleisch', rindshack: 'Rindshackfleisch', semmel: 'Weggli', brotchen: 'Weggli', 'brötchen': 'Weggli', hackfleisch: 'Rindshackfleisch', thunfisch: 'Thon Dose', kuchenrolle: 'Haushaltpapier', 'küchenrolle': 'Haushaltpapier', spulmittel: 'Abwaschmittel', 'spülmittel': 'Abwaschmittel' };
const synonym = (name) => SYN[norm(name)] || null;
function nkey(s) { // Vergleichsschlüssel: ohne «Bio», letzte Endung weg (Zwiebel/Zwiebeln, Ei/Eier, Tomate/Tomaten)
  const w = norm(s).replace(/\bbio\b/g, ' ').replace(/\s+/g, ' ').trim().split(' ');
  const l = w.length - 1; if (l >= 0 && w[l].length >= 4) w[l] = w[l].replace(/(en|er|n|s|e)$/, '');
  return w.join(' ');
}
const same = (a, b) => nkey(a) === nkey(b);
function findByName(arr, name) { const k = nkey(name); return arr.find((x) => nkey(x.name) === k) || null; }
function katFor(h, name) {
  const k = norm(name); const l = h.lernen[k]; if (l && l.k) return l.k;
  const syn = synonym(name); if (syn && norm(syn) !== k) return katFor(h, syn);
  let c = KATALOG.find((x) => norm(x.n) === k) || KATALOG.find((x) => same(x.n, name));
  if (!c) { const words = k.split(' ').filter((w) => w.length >= 4); c = KATALOG.find((x) => words.includes(norm(x.n))); }
  if (!c && / tk$/.test(k)) return 'Tiefkühl';
  return c ? c.k : 'Sonstiges';
}
function ortFor(h, name, kat) { const l = h.lernen[norm(name)]; return (l && l.ort) || ortFuerKat(kat && kat !== 'Sonstiges' ? kat : katFor(h, name)); }

// ---------- Einheiten ----------
const BASE = { g: ['g', 1], kg: ['g', 1000], ml: ['ml', 1], dl: ['ml', 100], l: ['ml', 1000] };
function toBase(m, e) { const b = BASE[e]; return b ? [m * b[1], b[0]] : [m, e || '']; }
function fromBase(v, e) { const b = BASE[e]; return b ? v / b[1] : v; }
function sameDim(e1, e2) { return toBase(1, e1)[1] === toBase(1, e2)[1]; }
const r3 = (n) => Math.round(n * 1000) / 1000;
const STEP = { g: 50, kg: 0.5, ml: 50, dl: 1, l: 0.5 };
const UNITS = ['Stk', 'g', 'kg', 'dl', 'l', 'Pck'];

// ---------- Operationen ----------
// Jede Änderung ist eine Operation mit eigener id. Sie wird beim Speichern auf den NEUSTEN Stand angewendet,
// Mengen als Differenz (vr.delta), damit zwei Handys sich nicht überschreiben. Bereits angewendete ids
// stehen in h.applied, so wirkt nichts doppelt (z. B. wenn eine Antwort von GitHub verloren geht).
function applyDelta(it, d, e) {
  if (!it || !d) return;
  if (it.menge == null) {
    if (d > 0 && (it.status !== 'da' || !it.einheit)) { it.menge = r3(d); it.einheit = e || ''; it.status = 'da'; }
    return;
  }
  if (!sameDim(it.einheit, e)) { if (d > 0) { it.menge = null; it.einheit = ''; it.status = 'da'; } return; } // 3 Stk + 1 kg: einfach «da»
  const v = toBase(it.menge, it.einheit)[0] + toBase(d, e)[0];
  if (v <= 1e-9) { it.menge = null; it.status = 'leer'; } else { it.menge = r3(fromBase(v, it.einheit)); it.status = 'da'; }
}
function mitTag(h, a, b, ea, eb) { // Portionen und «nur dieses Mal»-Mengen wandern mit dem Gericht (Tausch, darum auch umkehrbar)
  for (const o of [h.pers, h.mittag]) { const pa = o[a], pb = o[b]; for (const [d, v] of [[a, pb], [b, pa]]) { if (v == null) delete o[d]; else o[d] = v; } }
  const T = h.mengen.tag, ka = ea && ea.r && ekey(a, ea.r), kb = eb && eb.r && ekey(b, eb.r); const ta = ka && T[ka], tb = kb && T[kb]; if (ta) delete T[ka]; if (tb) delete T[kb]; if (ta) T[ekey(b, ea.r)] = ta; if (tb) T[ekey(a, eb.r)] = tb;
}
function applyOp(h, op) { try { return applyOp1(h, op); } catch (e) { return false; } }
function applyOp1(h, op) {
  // gibt false zurück, wenn die Änderung nicht mehr passt (z. B. das andere Handy war schneller)
  if (op.t === 'swap' && !S.woche) return; // ohne Wochenplan nicht anwendbar – später nochmals
  if (op.id) { if (h.applied.includes(op.id)) return; h.applied.push(op.id); if (h.applied.length > 2000) h.applied.splice(0, h.applied.length - 2000); }
  const hat = (x, id) => x.id === id || (id && (x.auch || []).includes(id)); const vr = (id) => h.vorrat.find((x) => hat(x, id)), ek = (id) => h.einkauf.find((x) => hat(x, id));
  const merk = (x, id) => { if (id && x.id !== id) x.auch = (x.auch || []).concat(id).slice(-5); };
  const eins = (it) => { const ex = it && !it.migros && h.einkauf.find((x) => x !== it && !x.migros && same(x.name, it.name)); if (!ex) return; if (it.menge != null && ex.menge != null && sameDim(it.einheit, ex.einheit)) ex.menge = r3(fromBase(toBase(ex.menge, ex.einheit)[0] + toBase(it.menge, it.einheit)[0], ex.einheit)); else if (ex.menge == null) { ex.menge = it.menge ?? null; ex.einheit = it.einheit || ''; } merk(ex, it.id); h.einkauf = h.einkauf.filter((x) => x !== it); };
  switch (op.t) {
    case 'eintrag': h.eintraege[op.key] = Object.assign({}, h.eintraege[op.key] || {}, clone(op.patch)); break;
    case 'wunsch': h.wunsch = op.text; break;
    case 'ek.add': {
      const ex = findByName(h.einkauf.filter((x) => !!x.migros === !!op.item.migros), op.item.name); // Bestelltes und selbst zu Kaufendes bleiben getrennt
      if (ex && op.item.src && String(ex.src || '').split('\n').includes(op.item.src)) return false; // dasselbe Rezept schon vom anderen Handy auf der Liste
      if (ex) {
        if (op.item.menge != null) {
          if (ex.menge != null && sameDim(ex.einheit, op.item.einheit)) ex.menge = r3(fromBase(toBase(ex.menge, ex.einheit)[0] + toBase(op.item.menge, op.item.einheit)[0], ex.einheit));
          else { ex.menge = op.item.menge; ex.einheit = op.item.einheit; }
        }
        merk(ex, op.item.id); if (op.item.src) ex.src = ex.src ? ex.src + '\n' + op.item.src : op.item.src;
      } else h.einkauf.push(clone(op.item));
      if (!op.noLearn) { const k = norm(op.item.name); const l = Object.assign({ n: op.item.name, k: op.item.kat, c: 0 }, h.lernen[k] || {}); l.c++; l.n = op.item.name; h.lernen[k] = l; }
      break;
    }
    case 'ek.set': { const it = ek(op.itemId); if (it) { Object.assign(it, clone(op.patch)); if ('migros' in op.patch) eins(it); }
      else if (op.item && op.patch.migros) h.einkauf.push(Object.assign(clone(op.item), clone(op.patch))); break; } // bestellt ist bestellt, auch wenn das andere Handy es inzwischen im Laden gekauft hat
    case 'ek.minus': { const it = h.einkauf.find((x) => x.id === op.itemId); if (it && it.menge != null && sameDim(it.einheit, op.e)) it.menge = Math.max(0, r3(fromBase(toBase(it.menge, it.einheit)[0] - toBase(op.d, op.e)[0], it.einheit))) || null; break; }
    case 'ek.del': if (op.ref && !h.kauft[op.ref]) return false; if (op.ref && h.kauft[op.ref].bleibt) break; if (op.d !== undefined) { const it = ek(op.itemId); if (it && (it.auch || []).some((i) => !(op.eigen || []).includes(i))) { // auch das andere Handy will es: nur die eigene Menge weg
      if (op.d != null && it.menge != null && sameDim(it.einheit, op.e)) it.menge = Math.max(0, r3(fromBase(toBase(it.menge, it.einheit)[0] - toBase(op.d, op.e)[0], it.einheit))) || null; break; } } h.einkauf = h.einkauf.filter((x) => (op.ref ? !hat(x, op.itemId) : x.id !== op.itemId)); break;
    case 'ek.put': if (op.ref && !h.kauft[op.ref]) return false; if (!h.einkauf.some((x) => x.id === op.item.id) && (op.ref || op.item.migros || !findByName(h.einkauf.filter((x) => !x.migros), op.item.name))) { h.einkauf.push(clone(op.item)); eins(h.einkauf[h.einkauf.length - 1]); } break;
    case 'vr.add': { const ex = findByName(h.vorrat, op.item.name); if (ex) { merk(ex, op.item.id); applyDelta(ex, op.item.menge, op.item.einheit); if (op.item.menge == null) ex.status = 'da'; ex.seit = op.item.seit; } else h.vorrat.push(clone(op.item)); break; }
    case 'vr.set': { const it = vr(op.itemId); if (it) { Object.assign(it, clone(op.patch)); if (it.status === 'leer') it.menge = null; } break; }
    case 'vr.delta': applyDelta(vr(op.itemId), op.d, op.e); break;
    case 'vr.kauf': { // gekauft: Menge dazu – aber nur, solange der Artikel noch auf der Liste steht (sonst doppelt)
      const li = op.ekId ? ek(op.ekId) : null;
      if (op.ekId && !li && Object.values(h.kauft).some((k) => k.ekId === op.ekId && !!k.lief === !!op.migros)) return false; // anderes Handy hat es schon gekauft
      if (li && op.migros && !li.migros) return false; // anderes Handy: «nicht gekommen»
      const it = vr(op.itemId) || findByName(h.vorrat, op.name); let rec;
      if (!it) { h.vorrat.push(clone(op.neu)); rec = { neu: true, itemId: op.neu.id, m: op.neu.menge ?? null, e: op.neu.einheit || '' }; }
      else {
        rec = { itemId: it.id, vorher: { menge: it.menge ?? null, einheit: it.einheit || '', status: it.status, seit: it.seit } };
        if (op.m != null) applyDelta(it, op.m, op.e); else if (it.status !== 'da' || it.menge == null) it.status = 'da';
        rec.nach = { menge: it.menge ?? null, einheit: it.einheit || '' }; it.seit = op.seit;
      }
      rec.ekId = li ? li.id : op.ekId; if (op.migros) rec.lief = true; if (li && li.migros && !op.migros) rec.bleibt = true; // selbst gekauft, aber inzwischen auch bestellt: die Lieferung kommt trotzdem
      if (li && !op.migros && !li.migros) { rec.it = clone(li); rec.am = op.seit; } // für «Zuletzt gekauft»
      if (op.id) { h.kauft[op.id] = rec; const ks = Object.keys(h.kauft); for (const k of ks.slice(0, -20)) delete h.kauft[k].it; if (ks.length > 100) delete h.kauft[ks[0]]; }
      break;
    }
    case 'vr.unkauf': { // Kauf rückgängig: genau das zurücknehmen, was gebucht wurde
      const k = h.kauft[op.ref]; if (!k) return false; delete h.kauft[op.ref];
      const it = vr(k.itemId); if (!it) break;
      if (k.neu && k.m != null && it.menge != null && it.menge !== k.m) { applyDelta(it, -k.m, k.e); break; } if (k.neu) { h.vorrat = h.vorrat.filter((x) => x !== it); break; }
      const v = k.vorher, n = k.nach;
      if (v.menge != null && n.menge != null && it.menge != null && sameDim(v.einheit, n.einheit) && sameDim(it.einheit, n.einheit)) {
        const [vb, u] = toBase(v.menge, v.einheit); applyDelta(it, vb - toBase(n.menge, n.einheit)[0], u);
      } else Object.assign(it, { menge: v.menge, einheit: v.einheit, status: v.status });
      it.seit = v.seit; break;
    }
    case 'vr.put': { if (vr(op.item.id)) break; const ex = findByName(h.vorrat, op.item.name); if (ex) applyDelta(ex, op.item.menge, op.item.einheit); else h.vorrat.push(clone(op.item)); break; }
    case 'vr.del': h.vorrat = h.vorrat.filter((x) => x.id !== op.itemId); break;
    case 'kals': { // mehrere Tage zusammen zurücksetzen – nur wenn alle noch unverändert sind
      if (op.set.some((x) => JSON.stringify(h.kal[x.date] ?? null) !== x.nur)) return false;
      const vor = op.mit ? op.mit.map((d) => entryFor(h, d)) : null; for (const x of op.set) { if (x.e == null) delete h.kal[x.date]; else h.kal[x.date] = clone(x.e); } if (vor) mitTag(h, ...op.mit, ...vor); break;
    }
    case 'kal': { const k = entryFor(h, op.date); if (op.nur === undefined && k && k.t === 'r' && isCooked(h, op.date, k.r)) return false; // gekochte Tage bleiben
      if (op.nur !== undefined && JSON.stringify(h.kal[op.date] ?? null) !== op.nur) return false; // Rückgängig nur, solange niemand sonst geändert hat
      const vorher = op.nur === undefined ? entryFor(h, op.date) : null;
      if (op.e == null) delete h.kal[op.date]; else h.kal[op.date] = clone(op.e);
      if (vorher && vorher.t === 'r' && (entryFor(h, op.date) || {}).r !== vorher.r) h.offen[vorher.r] = iso(new Date(op.at || Date.now())); // Ersetztes bleibt zur Auswahl, auch selbst Ausgesuchtes
      break;
    }
    case 'offen': if (op.nur !== undefined && (h.offen[op.r] ?? null) !== op.nur) return false; // v: Datum = zur Auswahl seit, «-Datum» = von der Liste genommen
      if (op.v == null) delete h.offen[op.r]; else h.offen[op.r] = op.v; break;
    case 'swap': { // nur tauschen, wenn beide Tage noch so sind wie beim Antippen
      const ea = entryFor(h, op.a), eb = entryFor(h, op.b);
      if (sig(ea) !== op.ea || sig(eb) !== op.eb || [[op.a, ea], [op.b, eb]].some(([d, e]) => e && e.t === 'r' && isCooked(h, d, e.r))) return false;
      h.kal[op.b] = clone(op.na); if (op.nb.t === '_del') delete h.kal[op.a]; else h.kal[op.a] = clone(op.nb); if (op.mit) mitTag(h, op.a, op.b, ea, eb); break;
    }
    case 'pers': { if (op.rid && (entryFor(h, op.date) || {}).r !== op.rid) break; // als Differenz: zwei Handys je +1 = +2
      const basis = op.basis || 3; const n = op.d != null ? Math.max(1, Math.min(30, (+h.pers[op.date] || basis) + op.d)) : op.n;
      if (n == null || n === basis) delete h.pers[op.date]; else h.pers[op.date] = n; break;
    }
    case 'mit': { if (op.rid && (entryFor(h, op.date) || {}).r !== op.rid) break; // Portionen für den nächsten Mittag, als Differenz wie pers
      const n = op.d != null ? Math.max(0, Math.min(20, (h.mittag[op.date] != null ? +h.mittag[op.date] : op.basis) + op.d)) : op.n;
      if (n == null || n === op.basis) delete h.mittag[op.date]; else h.mittag[op.date] = n; break;
    }
    case 'menge': { // Menge einer Zutat: tag = nur dieses Mal, rez = immer. Nur, wenn sie noch so ist wie beim Antippen
      const T = h.mengen.tag, R = h.mengen.rez; const cur = [(T[op.key] || {})[op.zk] ?? null, (R[op.rid] || {})[op.zk] ?? null];
      if (JSON.stringify(cur) !== op.vor) return false;
      const put = (o, k, v) => { if (v == null) { if (o[k]) { delete o[k][op.zk]; if (!Object.keys(o[k]).length) delete o[k]; } } else (o[k] || (o[k] = {}))[op.zk] = clone(v); };
      put(T, op.key, op.tag); put(R, op.rid, op.rez);
      const e = h.eintraege[op.key]; // schon gekocht: Vorrat um die Differenz berichtigen
      if (op.nb && e && e.gekocht) for (const x of [].concat(op.nb)) { applyDelta(vr(x.itemId), x.d, x.e); e.abzug = (e.abzug || []).concat(clone(x)); }
      break;
    }
    case 'weg': for (const i of op.rids) { if (op.on) h.weg[i] = true; else delete h.weg[i]; } break; // gestrichene Rezepte: nur ausgeblendet
    case 'fav': h.fav[op.rid] = !!op.on; break;
    case 'urteil': { // Liebling / Gern wieder / Nicht mehr: ein Urteil pro Gericht; Rückgängig nur, solange es noch das eigene ist
      if (op.nur !== undefined && urteilSnap(h, op.set.map((x) => x.r), op.key) !== op.nur) return false;
      for (const x of op.set) { if (x.fav == null) delete h.fav[x.r]; else h.fav[x.r] = x.fav; if (x.weg) h.weg[x.r] = true; else delete h.weg[x.r]; }
      if (op.key) h.eintraege[op.key] = Object.assign({}, h.eintraege[op.key] || {}, { sterne: op.st ?? null }); break;
    }
    case 'ort': { const k = norm(op.name); h.lernen[k] = Object.assign({ n: op.name, c: 0 }, h.lernen[k] || {}, { ort: op.ort }); break; }
    case 'kochen': { // nur wenn noch nicht gekocht – sonst zieht ein zweites Handy nicht nochmals ab
      const e = h.eintraege[op.key] || {}; if (e.gekocht) return false;
      const abzug = clone(op.abzug);
      for (const d of abzug) { const it = vr(d.itemId); if (!it) continue; d.n = it.name; d.o = it.ort; if (d.leer) { d.vorher = { menge: it.menge, status: it.status, einheit: it.einheit }; it.menge = null; it.status = 'leer'; } else { const alt = it.menge; applyDelta(it, d.d, d.e); if (alt != null && it.menge == null && sameDim(it.einheit, d.e)) d.d = -r3(fromBase(toBase(alt, it.einheit)[0], d.e)); } }
      h.eintraege[op.key] = Object.assign({}, e, { gekocht: true, am: op.am, abzug, kid: op.id, mit: op.mit || 0 }); break;
    }
    case 'ungekocht': {
      const e = h.eintraege[op.key] || {}; if (!e.gekocht) break;
      if (op.ref && e.kid !== op.ref) return false; // Rückgängig nur fürs eigene Kochen, nie das des anderen Handys
      for (const d of e.abzug || []) {
        let it = vr(d.itemId) || (d.n && findByName(h.vorrat, d.n));
        if (!it) { if (!d.n) continue; it = { id: d.itemId, name: d.n, ort: d.o, menge: null, einheit: '', status: 'leer', seit: today() }; h.vorrat.push(it); }
        if (d.leer) { if (it.status === 'leer' && d.vorher) Object.assign(it, d.vorher); } else applyDelta(it, -d.d, d.e);
      }
      h.eintraege[op.key] = Object.assign({}, e, { gekocht: false, abzug: null }); break;
    }
  }
}
let inflight = new Set(); // gerade unterwegs zu GitHub
function commit(ops, toastMsg, undoOps, keepOnUndo) {
  const made = ops.map((op) => Object.assign({ id: uid(), at: Date.now() }, op)); S.pending.push(...made);
  savePending();
  render();
  if (toastMsg) toast(toastMsg, undoOps && undoOps.length ? () => {
    // Noch nicht gesendet? Dann einfach streichen – so trifft Rückgängig nie Änderungen des anderen Handys.
    const ids = new Set(made.map((o) => o.id));
    if (!keepOnUndo && made.every((o) => S.pending.includes(o) && !o.tx && !inflight.has(o.id))) { S.pending = S.pending.filter((o) => !ids.has(o.id)); savePending(); render(); }
    else commit(undoOps);
  } : null);
  scheduleSync();
}

// App zweimal offen (Browser + Startbildschirm): offene Änderungen beider Fenster zusammenhalten
function savePending() { ls.set('pending', S.pending); }
window.addEventListener('storage', (e) => { // zusammenführen, nicht ersetzen
  if (e.key !== 'wm.pending') return; let other = []; try { other = JSON.parse(e.newValue) || []; } catch (err) { return; }
  const ids = new Set(other.map((o) => o.id)); const old = JSON.parse(e.oldValue || '[]').map((o) => o.id);
  S.pending = other.concat(S.pending.filter((o) => !ids.has(o.id) && !old.includes(o.id))); render();
});

// ---------- Vorrat-Abgleich ----------
function matchVorrat(h, name) { name = String(name).split(':')[0]; return findByName(h.vorrat, name) || h.vorrat.find((x) => gleich(x.name, name)) || null; }
// Fürs Kochen darf es auch die andere Sorte sein: Reis aus Langkornreis, Penne aus «Pasta al bronzo». Beim Einkaufen und im Vorrat bleiben die Sorten getrennt.
const SORTE = {}; for (const [k, l] of [['reis', 'reis langkornreis basmatireis jasminreis'], ['pasta', 'pasta|pasta al bronzo|spaghetti|penne|fusilli|hornli|farfalle|linguine|orecchiette']]) for (const n of l.split(l.includes('|') ? '|' : ' ')) SORTE[nkey(n)] = k;
const kkey = (n) => { const k = nkey(synonym(n) || n); return SORTE[k] || k; };
const kochGleich = (a, b) => kkey(a) === kkey(b);
function vorratFuer(h, name) { return h.vorrat.filter((x) => x.status !== 'leer' && kochGleich(x.name, name)).sort((a, b) => same(b.name, name) - same(a.name, name)); } // genau diese Sorte zuerst
// Liste = selbst einkaufen. Bestelltes (migros: true, am: Liefertag) steht separat und zählt fürs Kochen erst ab dem Liefertag.
const gleich = (a, b) => same(synonym(a) || a, synonym(b) || b);
const aufListe = (h, name, eq = gleich) => h.einkauf.filter((x) => !x.migros && eq(x.name, name));
function onList(h, name) { return aufListe(h, name).length > 0; }
function kommt(h, name, date, eq = gleich) { return h.einkauf.filter((x) => x.migros && (!date || !x.am || x.am <= date) && eq(x.name, name)).sort((a, b) => (a.am || '').localeCompare(b.am || '')); }
const liefTag = (am) => (!am ? 'mit der Lieferung' : am === today() ? 'heute' : am < today() ? 'mit der Lieferung' : shortDate(am));
function vorher(h, z, date) { // was die geplanten Gerichte bis dahin davon noch brauchen
  let m = 0; for (let d = today(); date && d < date; d = addDays(d, 1)) {
    const r = dishFor(h, d); if (!r || isCooked(h, d, r.id)) continue;
    for (const y of zutatenFor(h, d, r)) if (!y.immer && y.menge && sameDim(y.einheit, z.einheit) && kochGleich(y.name, z.name)) m += toBase(y.menge, y.einheit)[0];
  }
  const r = z.zk && date && dishFor(h, date); // dieselbe Zutat weiter oben im gleichen Gericht (z. B. nach dem Ersetzen)
  if (r && !isCooked(h, date, r.id)) for (const y of zutatenFor(h, date, r)) { if (y.zk === z.zk) break; if (!y.immer && y.menge && sameDim(y.einheit, z.einheit) && kochGleich(y.name, z.name)) m += toBase(y.menge, y.einheit)[0]; }
  return m;
}
function fehlmenge(h, z, date) { // was nach Vorrat und Bestelltem noch fehlt; null = nicht berechenbar
  if (z.menge == null) return null; const nur = toBase(z.menge, z.einheit)[0]; let m = nur + vorher(h, z, date);
  for (const x of vorratFuer(h, z.name).concat(kommt(h, z.name, date, kochGleich), aufListe(h, z.name, kochGleich))) if (x.menge != null && sameDim(x.einheit, z.einheit)) m -= toBase(x.menge, x.einheit)[0];
  return m; // samt dem, was frühere Tage noch brauchen: ein Tipp genügt, egal in welcher Reihenfolge
}
function zStatus(h, z, date) {
  if (z.immer) return 'immer';
  if (z.menge === 0) return 'weg';
  const vs = vorratFuer(h, z.name), v = vs[0];
  let s;
  if (!v) s = 'fehlt';
  else if (z.menge != null && vs.every((x) => x.menge != null && sameDim(x.einheit, z.einheit))) s = vs.reduce((m, x) => m + toBase(x.menge, x.einheit)[0], 0) + 1e-9 < toBase(z.menge, z.einheit)[0] + vorher(h, z, date) ? 'wenig' : 'da';
  else s = vs.every((x) => x.status === 'wenig') ? 'wenig' : 'da';
  if (s !== 'da') {
    const k = kommt(h, z.name, date, kochGleich), l = aufListe(h, z.name, kochGleich), rest = fehlmenge(h, z, date);
    if ((k.length || l.length) && (rest == null || rest <= 1e-9 || k.concat(l).some((x) => x.menge == null || !sameDim(x.einheit, z.einheit)))) return l.length ? 'liste' : 'kommt';
  }
  return s;
}

// ---------- Kalender (Plan über das Datum) ----------
// woche.json (Claude): rezepte, plan{datum:{r,reste}}, frei{datum:text}, offen[ids], mittag{datum:text}
// haushalt.json (App): kal{datum:{t:'r'|'eigen'|'aus'|'wunsch'|'leer', r?, text?, reste?, moved?}}, pers{datum:n}, fav{rid:true}
const arrOf = (x) => (Array.isArray(x) ? x : x ? [x] : []);
const objOf = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
function normRezept(r, id) { // kleine Formfehler von Claude dürfen nichts zum Absturz bringen
  r = Object.assign({}, objOf(r));
  r.titel = String(r.titel || id); r.portionen = Math.max(1, Math.round(+r.portionen || 3));
  const zut = (l) => arrOf(l).filter((z) => z && z.name).map((z) => Object.assign({}, z, { name: String(z.name), menge: z.menge == null || isNaN(+z.menge) ? null : +z.menge, einheit: z.einheit ? String(z.einheit) : '' }));
  r.zutaten = zut(r.zutaten); r.tipps = arrOf(r.tipps).filter((x) => typeof x === 'string' && x);
  const gm = objOf(r.gourmet), gs = arrOf(gm.schritte).filter((x) => typeof x === 'string' && x); r.gourmet = gs.length ? { mehr: String(gm.mehr || ''), zutaten: zut(gm.zutaten), schritte: gs } : null;
  r.schritte = arrOf(r.schritte).filter((s) => typeof s === 'string' || (s && typeof s.text === 'string'));
  r.untertitel = r.untertitel ? String(r.untertitel) : ''; r.kat = arrOf(r.kat).map(String); r.art = ARTEN.includes(r.art) ? r.art : 'Weitere'; r.minuten = +r.minuten || null; r.saison = arrOf(r.saison).filter((m) => m >= 1 && m <= 12);
  r.hinweise = arrOf(r.hinweise).filter((x) => x && typeof x === 'object');
  r.steamer = arrOf(r.steamer).filter((s) => s != null).map((s) => (Array.isArray(s) ? s.map((x) => (x == null ? '' : String(x))) : ['', String(s)]));
  return r;
}
function normWoche(w) {
  if (!w || typeof w !== 'object') return null;
  if (!w.rezepte && w.gerichte) { // altes Format (nur noch Demo)
    const plan = {}; for (const [d, id] of Object.entries(objOf(w.plan))) if (id) plan[d] = { r: id, reste: (w.gerichte[id] || {}).reste || '' };
    w = { version: 2, rezepte: w.gerichte, plan, frei: w.frei, mittag: w.mittag };
  }
  const rezepte = {}; for (const [id, r] of Object.entries(objOf(w.rezepte))) if (r && typeof r === 'object') rezepte[id] = normRezept(r, id);
  const plan = {}; for (const [d, p] of Object.entries(objOf(w.plan))) if (p) plan[d] = typeof p === 'string' ? { r: p } : p;
  return Object.assign({}, w, { rezepte, plan, frei: objOf(w.frei), offen: arrOf(w.offen), mittag: objOf(w.mittag) });
}
function rez(id) { const r = S.woche && S.woche.rezepte[id]; return r ? Object.assign({ id }, r) : null; }
function claudeEntry(date) {
  if (!S.woche) return null;
  const p = (S.woche.plan || {})[date]; if (p && rez(p.r)) return { t: 'r', r: p.r, reste: p.reste || '', n: p.n, claude: true };
  const f = (S.woche.frei || {})[date]; if (f) return { t: 'aus', text: f, claude: true };
  return null;
}
function entryFor(h, date) {
  const k = h.kal && h.kal[date]; const c = claudeEntry(date);
  if (k) {
    const stale = k.t === 'wunsch' && k.hid !== undefined && (c ? (c.r || c.text) : null) !== k.hid; // Wunsch erfüllt: Claude hat den Tag geplant
    if (!stale && !(k.t === 'r' && !rez(k.r))) return k.t === 'leer' ? null : k;
  }
  return c;
}
function hidOf(date) { const c = claudeEntry(date); return c ? (c.r || c.text) : null; }
function dishFor(h, date) { const e = entryFor(h, date); return e && e.t === 'r' ? rez(e.r) : null; }
function ekey(date, rid) { return date + '|' + rid; }
// Üblich sind 3 Portionen; nur «Kerzenlicht» und «Grosse Runde» haben eigene. Beim Aussuchen Gewähltes (e.n) wandert mit dem Gericht.
function defPers(r) { return r && r.kat && (r.kat.includes('zwei') || r.kat.includes('runde')) ? r.portionen : 3; }
const fuerMittag = (e) => /Mittag/.test((e && e.reste) || ''); // älterer Hinweis «doppelt → Do Mittag»: n zählt dort beides zusammen
function planPers(h, date, r) { const e = r && entryFor(h, date); const n = e && e.r === r.id ? +e.n || 0 : 0; return n ? (fuerMittag(e) && n > defPers(r) ? defPers(r) : n) : defPers(r); }
function persFor(h, date, r) { return Math.max(1, Math.min(30, Math.round(+h.pers[date] || planPers(h, date, r)))); } // Znacht
// Für den Mittag am nächsten Tag: mittag[Kochtag] = Portionen. Ohne Angabe: Claudes Zahl (mit), sonst 1, wenn sich das Gericht aufwärmen lässt.
function defMit(r) { return r && r.rest === true && !r.kat.includes('zwei') && !r.kat.includes('runde') ? 1 : 0; }
function planMit(h, date, r) { const e = r && entryFor(h, date); if (e && e.r === r.id) { if (e.mit != null) return Math.max(0, Math.min(20, Math.round(+e.mit) || 0)); if (+e.n && fuerMittag(e)) return Math.max(0, +e.n - defPers(r)); } return defMit(r); }
function mitFor(h, date, r) {
  if (isCooked(h, date, r.id)) return Math.max(0, +(h.eintraege[ekey(date, r.id)] || {}).mit || 0); // gekocht ist gekocht
  const v = h.mittag[date]; return v != null && !isNaN(+v) ? Math.max(0, Math.min(20, Math.round(+v))) : planMit(h, date, r);
}
function gesamt(h, date, r) { return persFor(h, date, r) + mitFor(h, date, r); }
const mitLabel = (date) => (date === today() ? 'Für morgen Mittag' : 'Für ' + WT[pd(addDays(date, 1)).getDay()] + ' Mittag');
function isCooked(h, date, rid) { return !!(h.eintraege[ekey(date, rid)] || {}).gekocht; }
function niceRound(m, e, halb) { // halb: das Rezept rechnet selbst mit halben Stücken
  if (e === 'g' || e === 'ml') return m >= 100 ? Math.round(m / 10) * 10 : Math.max(5, Math.round(m / 5) * 5);
  if (e === 'kg' || e === 'l') return Math.max(0.1, Math.round(m * 10) / 10);
  if (e === 'dl') return Math.max(0.5, Math.round(m * 2) / 2);
  if (e === 'EL' || e === 'TL') return Math.max(0.5, Math.round(m * 2) / 2);
  if (halb) return Math.max(0.5, Math.ceil(m * 2 - 0.4) / 2);
  return Math.max(1, Math.ceil(m - 0.35)); // Stück, Packungen, Gläser, Scheiben, Portionen: ganze Zahlen
}
// Zutaten für diesen Tag: auf die Portionen umgerechnet, eigene Angaben der Familie gehen vor (nur dieses Mal > immer > Rezept)
// Angabe = { m: Menge, e: Einheit, p: Portionen, n?: Name }. n = ersetzt durch; Schlüssel mit «+» = zusätzliche Zutat.
function zutatenFor(h, date, r) {
  const n = gesamt(h, date, r); const T = h.mengen.tag[ekey(date, r.id)] || {}, R = h.mengen.rez[r.id] || {}; const seen = {};
  const scale = (m, p, e) => (m == null ? null : m === 0 || n === p ? m : niceRound(m * n / p, e, m % 1 !== 0));
  return r.zutaten.map((z) => {
    const k0 = nkey(z.name); seen[k0] = (seen[k0] || 0) + 1; const zk = seen[k0] > 1 ? k0 + '#' + seen[k0] : k0;
    const o = z.immer ? null : T[zk] || R[zk];
    if (o) return Object.assign({}, z, { zk, menge: scale(o.m, o.p, o.e), einheit: o.e, ganz: false, ang: T[zk] ? 'tag' : 'rez' }, o.n ? { name: String(o.n), statt: z.name, info: '' } : {});
    return Object.assign({}, z, { zk, menge: scale(z.menge, r.portionen, z.einheit) });
  }).concat([...new Set(Object.keys(R).concat(Object.keys(T)))].filter((k) => k[0] === '+').map((zk) => { const o = T[zk] || R[zk];
    return { zk, name: String(o.n || zk.slice(1)), menge: scale(o.m, o.p, o.e), einheit: o.e || '', ang: T[zk] ? 'tag' : 'rez', dazu: true, fest: !!R[zk] }; }));
}
function rezZutaten(h, r) { // beim Aussuchen: das Rezept mit dem, was «immer so» gilt, für r.portionen
  const R = h.mengen.rez[r.id]; if (!R) return r.zutaten; const seen = {}; const um = (o) => ({ menge: o.m == null ? null : r3(o.m * r.portionen / o.p), einheit: o.e || '', rund: true });
  return r.zutaten.map((z) => { const k0 = nkey(z.name); seen[k0] = (seen[k0] || 0) + 1; const o = z.immer ? null : R[seen[k0] > 1 ? k0 + '#' + seen[k0] : k0]; return o ? Object.assign({}, z, um(o), o.n ? { name: String(o.n), info: '' } : {}) : z; })
    .concat(Object.keys(R).filter((k) => k[0] === '+').map((k) => Object.assign({ name: String(R[k].n || k.slice(1)) }, um(R[k])))).filter((z) => z.menge !== 0);
}
function addDays(date, n) { const d = pd(date); d.setDate(d.getDate() + n); return iso(d); }
function weekStart(date) { const d = pd(date); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return iso(d); }
function defaultWeek() { const d = pd(today()).getDay(); return weekStart(d === 6 || d === 0 ? addDays(today(), 2) : today()); }
function weekDates(start) { return [0, 1, 2, 3, 4, 5, 6].map((i) => addDays(start, i)); }
function kwNum(date) { const d = pd(date); d.setDate(d.getDate() + 3 - ((d.getDay() + 6) % 7)); const y1 = new Date(d.getFullYear(), 0, 4); return 1 + Math.round(((d - y1) / 864e5 - 3 + ((y1.getDay() + 6) % 7)) / 7); }
function shortDate(date) { const d = pd(date); return WT[d.getDay()] + ' ' + d.getDate() + '.'; }
function stats(h) { // pro Rezept: beste Bewertung, zuletzt gekocht
  const s = {};
  for (const [k, e] of Object.entries(h.eintraege || {})) {
    const [d, rid] = k.split('|'); if (!rid) continue;
    const x = s[rid] || (s[rid] = { sterne: 0, last: '' });
    if (e.sterne) x.sterne = Math.max(x.sterne, e.sterne);
    if (e.gekocht && d > x.last) x.last = d;
  }
  return s;
}
let twinOf = null, twinMap = null;
function twins(id) { // gleiche Gerichte aus verschiedenen Wochen
  if (twinOf !== S.woche) { twinOf = S.woche; twinMap = new Map(); for (const [k, r] of Object.entries(S.woche.rezepte)) { const t = norm(r.titel); if (!twinMap.has(t)) twinMap.set(t, []); twinMap.get(t).push(k); } }
  return twinMap.get(norm(rez(id).titel)) || [id];
}
// Ein Urteil pro Gericht statt Sterne, Herz und Streichen: 'lieb' | 'gern' | 'nie' | null. Gespeichert wie bisher (fav, weg, sterne 3/2/1), damit alte Daten weiter gelten.
const URTEIL = [['lieb', '♥ Liebling', 3], ['gern', 'Gern wieder', 2], ['nie', 'Nicht mehr', 1]];
function urteil(h, rid, st) {
  const t = twins(rid); if (t.some((i) => h.weg[i])) return 'nie';
  if (t.some((i) => h.fav[i] === true)) return 'lieb'; if (t.some((i) => h.fav[i] === false)) return 'gern';
  st = st || stats(h); const s = Math.max(...t.map((i) => (st[i] || {}).sterne || 0)); return s === 3 ? 'lieb' : s === 2 ? 'gern' : null;
}
function isFav(h, rid, st) { return urteil(h, rid, st) === 'lieb'; }
function urteilSnap(h, rids, key) { return JSON.stringify([rids.map((i) => [h.fav[i] ?? null, !!h.weg[i]]), key ? (h.eintraege[key] || {}).sterne ?? null : null]); }
function urteilSeg(v, attr) { return '<div class="seg eq" role="group" aria-label="Wie wars?">' + URTEIL.map(([k, l]) => '<button ' + attr + '="urteil" data-v="' + k + '" aria-pressed="' + (v === k) + '">' + l + '</button>').join('') + '</div>'; }
function setUrteil(rid, v, key) { // nochmals antippen = Urteil weg
  const h = H(); const t = twins(rid); const neu = urteil(h, rid) === v ? null : v; const st = neu ? URTEIL.find((x) => x[0] === neu)[2] : null;
  const op = { t: 'urteil', key, st, set: t.map((r) => ({ r, fav: neu === 'lieb' ? true : neu ? false : null, weg: neu === 'nie' })) };
  const w = clone(h); applyOp(w, clone(op));
  commit([op], neu === 'nie' ? rez(rid).titel + ': wird nicht mehr vorgeschlagen' : null,
    [{ t: 'urteil', key, nur: urteilSnap(w, t, key), st: key ? (h.eintraege[key] || {}).sterne ?? null : null, set: t.map((r) => ({ r, fav: h.fav[r] ?? null, weg: !!h.weg[r] })) }]);
}
function placedOn(h, rid, skip) { for (let i = -3; i < 60; i++) { const d = addDays(today(), i); if (d === skip) continue; const e = entryFor(h, d); if (e && e.t === 'r' && e.r === rid) return true; } return false; }
function offenList(h) {
  const ids = new Set(S.woche.offen || []);
  for (const [d, p] of Object.entries(S.woche.plan || {})) if (d >= addDays(today(), -3) && p && p.r) ids.add(p.r);
  const seit = {}, alt = addDays(today(), -21), nah = addDays(today(), -3); // nah: früher gekochte Klassiker dürfen wieder auftauchen
  for (const id in h.offen) { const v = h.offen[id]; if (v[0] === '-') { if (v.slice(1) >= alt) ids.delete(id); } else if (v >= alt) { ids.add(id); seit[id] = v; } } // drei Wochen zur Auswahl
  return [...ids].filter((id) => { const from = seit[id] && seit[id] < nah ? seit[id] : nah;
    return rez(id) && !h.weg[id] && !placedOn(h, id) && !Object.keys(h.eintraege).some((k) => k.slice(0, 10) >= from && k.endsWith('|' + id) && h.eintraege[k].gekocht); }).sort((a, b) => (seit[b] || '').localeCompare(seit[a] || '')); // zuletzt Verdrängtes zuerst
}
function rawKal(h, date) { return h.kal && h.kal[date] ? clone(h.kal[date]) : null; }
function plain(e) { if (!e) return { t: 'leer' }; const x = clone(e); delete x.claude; return x; }
function setDay(date, e, msg) {
  const h = H(); let ne = e;
  if (ne) { ne = Object.assign({}, ne, { hid: hidOf(date) }); if (ne.t === 'leer' && ne.hid == null) ne = null; }
  const before = entryFor(h, date);
  if (before && before.t === 'r' && isCooked(h, date, before.r)) { toast('Schon gekocht – zuerst «Gekocht» zurücknehmen'); return; }
  const disp = before && before.t === 'r' && !(ne && ne.t === 'r' && ne.r === before.r) && !placedOn(h, before.r, date) && !h.weg[before.r];
  const alt = h.pers[date], altM = h.mittag[date]; const neu = (alt != null || altM != null) && ne && ne.t === 'r' && !(before && before.r === ne.r);
  commit([{ t: 'kal', date, e: ne }].concat(neu ? [{ t: 'pers', date, n: null, rid: ne.r }, { t: 'mit', date, n: null, rid: ne.r }] : []), msg + (disp ? ' · Bisheriges liegt unter «Noch nicht eingeplant»' : ''), [{ t: 'kal', date, e: rawKal(h, date), nur: JSON.stringify(ne ?? null) }].concat(neu ? [{ t: 'pers', date, n: alt, basis: -1 }, { t: 'mit', date, n: altM, basis: -1 }] : []));
}
function verpasst(h, d, e) { return d < today() && !!e && (e.t === 'r' ? !isCooked(h, d, e.r) : e.t === 'eigen' || e.t === 'wunsch'); } // geplant, aber nicht gekocht: lässt sich noch nachholen
function nachholen(h, from, to, a, b) { // vom vergangenen Tag auf heute oder später; nie etwas in die Vergangenheit tauschen
  if (fixedDay(h, to, b)) { toast('Gekochte und vergangene Tage bleiben, wie sie sind'); return; }
  const na = Object.assign(plain(a), { hid: hidOf(to) }); if (na.t === 'r') { na.moved = true; if (h.pers[from] != null) na.n = h.pers[from]; if (h.mittag[from] != null) na.mit = h.mittag[from]; }
  const src = claudeEntry(from), nf = src && src.t !== 'aus' ? { t: 'leer', hid: hidOf(from) } : null;
  const weg = b && !(b.claude && b.t === 'aus'), pt = h.pers[to], mt = h.mittag[to], neu = na.t === 'r' && (pt != null || mt != null);
  commit([{ t: 'kal', date: to, e: na }, { t: 'kal', date: from, e: nf }].concat(neu ? [{ t: 'pers', date: to, n: null, rid: na.r }, { t: 'mit', date: to, n: null, rid: na.r }] : []),
    'Verschoben auf ' + shortDate(to) + (weg && b.t === 'r' && b.r !== na.r ? ' · Bisheriges liegt unter «Noch nicht eingeplant»' : ''),
    [{ t: 'kal', date: to, e: rawKal(h, to), nur: JSON.stringify(na) }, { t: 'kal', date: from, e: rawKal(h, from), nur: JSON.stringify(nf) }].concat(neu ? [{ t: 'pers', date: to, n: pt ?? null, basis: -1 }, { t: 'mit', date: to, n: mt ?? null, basis: -1 }] : []));
}
function moveDay(from, to, silentSame) {
  if (from === to) return;
  const h = H(); const a = entryFor(h, from), b = entryFor(h, to);
  if (verpasst(h, from, a)) return nachholen(h, from, to, a, b);
  if (fixedDay(h, from, a) || fixedDay(h, to, b)) { toast('Gekochte und vergangene Tage bleiben, wie sie sind'); return; }
  const na = plain(a); if (na.t === 'r') na.moved = true; na.hid = hidOf(to);
  // Ein Hinweis von Claude («Ferien …») wandert nicht mit: der alte Tag wird frei bzw. zeigt wieder seinen eigenen Hinweis
  const note = b && b.claude && b.t === 'aus'; const src = claudeEntry(from);
  const nb = b && !note ? plain(b) : { t: 'leer' }; if (nb.t === 'r') nb.moved = true; nb.hid = hidOf(from);
  if (nb.t === 'leer' && (!src || src.t === 'aus')) nb.t = '_del';
  commit([{ t: 'swap', a: from, b: to, ea: sig(a), eb: sig(b), na, nb, mit: true }], 'Verschoben auf ' + shortDate(to) + (b && !note ? ' (getauscht)' : ''),
    [{ t: 'kals', mit: [from, to], set: [{ date: to, e: rawKal(h, to), nur: JSON.stringify(na) }, { date: from, e: rawKal(h, from), nur: nb.t === '_del' ? 'null' : JSON.stringify(nb) }] }]);
}
function sig(e) { return e ? (e.t + ':' + (e.r || e.text || '')) : ''; }
function entryTitle(e) {
  if (!e) return 'frei';
  if (e.t === 'r') return rez(e.r).titel;
  if (e.t === 'wunsch') return 'Wunsch: ' + (e.text || '');
  return e.text || (e.t === 'aus' ? 'Auswärts' : 'Eigenes Gericht');
}
function entryMeta(h, date, e) {
  if (!e) return '';
  if (e.t === 'r') { const r = rez(e.r); const bits = [r.zeit]; if (e.reste && !fuerMittag(e) && !e.moved) bits.push(e.reste); const m = mitFor(h, date, r); if (m) bits.push('+ ' + m + ' Mittag'); const p = persFor(h, date, r); if (p !== defPers(r) || p !== 3) bits.push(p + ' Portionen'); if (isCooked(h, date, r.id)) bits.shift(); return bits.filter(Boolean).join(' · '); }
  if (e.t === 'wunsch') return 'Claude plant das bei der nächsten Planung';
  if (e.t === 'eigen') return 'eigenes Gericht';
  if (e.claude) return '';
  return e.t === 'aus' ? 'kein Kochen' : '';
}
function mittagFor(h, date) { // {text, y}: zuerst der Rest vom Vorabend, sonst Claudes Text, solange der Vorabend noch so geplant ist
  const y = addDays(date, -1), e = entryFor(h, y), r = e && e.t === 'r' ? rez(e.r) : null, n = r ? mitFor(h, y, r) : 0;
  if (n) return { text: 'Rest ' + r.titel + ' · ' + n + (n > 1 ? ' Portionen' : ' Portion'), y };
  const m = (S.woche.mittag || {})[date]; if (m && !(r && h.mittag[y] === 0) && sig(e) === sig(claudeEntry(y)) && !(h.kal[date] && h.kal[date].t !== 'r')) return { text: m };
  return null;
}
function mittagHtml(m) { return !m ? '' : m.y ? '<button class="mittag tip" data-act="goday" data-d="' + m.y + '"><span>Mittag</span><b>' + esc(m.text) + '</b>' + ICON.right + '</button>' : '<div class="mittag">Mittag <b>' + esc(m.text) + '</b></div>'; }
function missing(h, date) {
  const r = dishFor(h, date); if (!r || isCooked(h, date, r.id) || date < today()) return false;
  return zutatenFor(h, date, r).some((z) => ['fehlt', 'wenig'].includes(zStatus(h, z, date)));
}

// ---------- Aktionen am Tag ----------
function abbuchen(work, z) { // was diese Zutat aus dem Vorrat braucht; zieht es in work gleich ab
  const abzug = []; if (z.immer || !z.menge) return abzug;
  let need = toBase(z.menge, z.einheit)[0];
  for (const v of vorratFuer(work, z.name)) {
    if (v.menge == null || need <= 1e-9 || !sameDim(v.einheit, z.einheit)) break; // Menge unbekannt: nichts abziehen
    const take = Math.min(toBase(v.menge, v.einheit)[0], need); need -= take; const e = v.einheit;
    const d = -r3(fromBase(take, e)); abzug.push({ itemId: v.id, d, e }); applyDelta(v, d, e);
  }
  return abzug;
}
let ebenGekocht = 0;
function gekocht(date, r, ohne) {
  const h = H(); const key = ekey(date, r.id); const was = h.eintraege[key] || {};
  if (was.gekocht) { // nie mit einem zweiten Tipp aus Versehen
    sheet('Doch nicht gekocht?', '<p class="muted">Die Zutaten kommen zurück in den Vorrat. Die Bewertung bleibt.</p><button class="btn line" data-x="un">Gekocht zurücknehmen</button>', (b) => {
      if (b.dataset.x !== 'un') return; closeLayer();
      commit([{ t: 'ungekocht', key }], 'Nicht gekocht – Vorrat zurückgebucht', [{ t: 'kochen', key, am: was.am || today(), abzug: was.abzug || [], mit: was.mit || 0 }]);
    }); return;
  }
  if (!ohne) { // geliefert, aber noch nicht ausgepackt: sonst wäre Aufgegessenes nachher wieder im Vorrat
    const k = zutatenFor(h, date, r).filter((z) => zStatus(h, z, date) === 'kommt').flatMap((z) => kommt(h, z.name, today(), kochGleich));
    if (k.length) { sheet('Zuerst auspacken?', '<p class="muted">' + esc([...new Set(k.map((x) => x.name))].join(', ')) + ' aus der Lieferung ' + (k.length > 1 ? 'sind' : 'ist') + ' noch nicht im Vorrat.</p><button class="btn primary" data-x="aus">Lieferung auspacken</button><button class="btn line" data-x="ohne">Trotzdem gekocht</button>', (b) => {
      if (b.dataset.x === 'aus') return openLieferung(k[0].am || '', () => gekocht(date, r)); closeLayer(); gekocht(date, r, true); }); return; }
    const l = [...new Set(zutatenFor(h, date, r).filter((z) => zStatus(h, z, date) === 'liste').flatMap((z) => aufListe(h, z.name, kochGleich)))];
    if (l.length) { sheet('Schon eingekauft?', '<p class="muted">' + esc(l.map((x) => x.name).join(', ')) + (l.length > 1 ? ' stehen' : ' steht') + ' noch auf der Einkaufsliste.</p><button class="btn primary" data-x="ja">Ja, abhaken</button><button class="btn line" data-x="ohne">Nein, bleibt auf der Liste</button>', (b) => {
      closeLayer(); if (b.dataset.x === 'ja') { const w = H(); let ops = []; for (const it of l) { const c = w.einkauf.find((x) => x.id === it.id); if (!c) continue; const [o] = kaufOps(w, c); for (const op of o) applyOp(w, op); ops = ops.concat(o); } if (ops.length) commit(ops); } gekocht(date, r, true); }); return; }
  }
  const abzug = []; const work = clone(h);
  for (const z of zutatenFor(h, date, r)) abzug.push(...abbuchen(work, z));
  const n = new Set(abzug.map((d) => d.itemId)).size;
  const kid = uid();
  commit([{ id: kid, t: 'kochen', key, am: today(), abzug, mit: mitFor(h, date, r) }], 'En Guete!' + (n ? ' · Vorrat angepasst' : ''), [{ t: 'ungekocht', key, ref: kid }]);
  ebenGekocht = Date.now(); const c = $('.rate'); if (c && S.tab === 'heute') { progScroll = Date.now(); $('#main').scrollTop += c.getBoundingClientRect().top - $('#main').getBoundingClientRect().top - 12; } // die Frage «Wie wars?» steht über der Meldung
}
// Schrittweite beim Anpassen einer Menge
function mStep(m, e, dir) {
  if (e === 'g' || e === 'ml') return m < 100 || (m === 100 && dir < 0) ? 10 : 50;
  if (e === 'kg' || e === 'l') return 0.1;
  if (e === 'dl' || e === 'EL' || e === 'TL') return 0.5;
  return m < 1 || (m === 1 && dir < 0) ? 0.5 : 1;
}
function mengeOp(h, date, r, z, m, e, immer, name = z.name) { // m = null: wieder wie im Rezept; name: ersetzen durch
  const key = ekey(date, r.id); const T = (h.mengen.tag[key] || {})[z.zk] ?? null, R = (h.mengen.rez[r.id] || {})[z.zk] ?? null;
  const v = m == null ? null : { m: r3(m), e: e || '', p: gesamt(h, date, r) }; if (v && (z.dazu || name !== (z.statt || z.name))) v.n = name;
  const op = { t: 'menge', key, rid: r.id, zk: z.zk, vor: JSON.stringify([T, R]), tag: m == null || immer ? null : v, rez: m == null ? null : immer ? v : R };
  const un = Object.assign({}, op, { vor: JSON.stringify([op.tag, op.rez]), tag: T, rez: R });
  const en = h.eintraege[key];
  const wNeu = clone(h); if (en && en.gekocht) applyOp(wNeu, clone(op)); const jetzt = en && en.gekocht ? zutatenFor(wNeu, date, r).find((x) => x.zk === z.zk) : null;
  if (en && en.gekocht && (z.neu || !jetzt || jetzt.name !== z.name)) { // nach dem Kochen ersetzt, dazugetan oder entfernt: das eine zurück, das andere abziehen
    const w = clone(h), nb = []; let rest = !z.neu && z.menge ? toBase(z.menge, z.einheit)[0] : 0;
    for (const id of new Set((en.abzug || []).map((d) => d.itemId))) { const it = w.vorrat.find((x) => x.id === id), ab = en.abzug.filter((d) => d.itemId === id && !d.leer);
      if (!it || !ab.length || rest <= 1e-9 || !kochGleich(it.name, z.name) || !ab.every((d) => sameDim(d.e, z.einheit))) continue;
      const zur = Math.min(rest, -ab.reduce((s, d) => s + toBase(d.d, d.e)[0], 0)); if (zur <= 1e-9) continue; rest -= zur;
      const d = r3(fromBase(zur, ab[0].e)); nb.push({ itemId: id, d, e: ab[0].e }); applyDelta(it, d, ab[0].e); }
    if (jetzt) nb.push(...abbuchen(w, jetzt));
    if (nb.length) { for (const x of nb) { const it = h.vorrat.find((y) => y.id === x.itemId); x.n = it.name; x.o = it.ort; } op.nb = nb; un.nb = nb.map((x) => Object.assign({}, x, { d: -x.d })).reverse(); }
  } else if (en && en.gekocht && z.menge != null && !z.ganz) { // nach dem Kochen berichtigt: Vorrat nachbuchen
    const it = h.vorrat.find((x) => kochGleich(x.name, z.name) && (en.abzug || []).some((d) => d.itemId === x.id && !d.leer)); const ab = it ? en.abzug.filter((d) => d.itemId === it.id && !d.leer) : [];
    const nz = jetzt;
    if (ab.length && nz.menge != null && sameDim(ab[0].e, nz.einheit) && sameDim(z.einheit, nz.einheit)) {
      const weg = -ab.reduce((s, d) => s + toBase(d.d, d.e)[0], 0); const alt = Math.min(weg, toBase(z.menge, z.einheit)[0]);
      let mehr = toBase(nz.menge, nz.einheit)[0] - alt; mehr = Math.min(mehr, it.menge != null ? toBase(it.menge, it.einheit)[0] : 0);
      const d = -r3(fromBase(mehr, ab[0].e)); if (d) { op.nb = { itemId: it.id, d, e: ab[0].e, n: it.name, o: it.ort }; un.nb = Object.assign({}, op.nb, { d: -d }); }
    }
  }
  return [op, un];
}
// Was eine Zutat ersetzen kann: zuerst, was im Vorrat ist, dann Passendes zum Kaufen
const ersatzGruppe = (name) => { const ohne = String(name).replace(/ TK$/, ''); const hat = (g, n) => g.find((x) => gleich(x.n, n));
  for (const n of [name, ohne, ohne + ' TK']) { const g = ERSATZ.filter((x) => gleich(x[0].n, n)).concat(ERSATZ.filter((x) => !gleich(x[0].n, n) && hat(x, n))); if (g.length) return g.map((x) => [x, hat(x, n).f]); } return []; };
function ersatzFuer(h, r, z) {
  const orig = z.statt || z.name; const out = []; const nimmt = new Set(r.zutaten.map((x) => nkey(x.name)));
  const add = (n, f) => { if (gleich(n, orig) || nimmt.has(nkey(n)) || out.some((x) => gleich(x.n, n)) || (r.vegi && katFor(h, n) === 'Fleisch & Fisch' && !/tofu|falafel|tempeh|seitan/i.test(n))) return;
    const v = h.vorrat.find((x) => x.status !== 'leer' && gleich(x.name, n)); out.push({ n: v ? v.name : n, f, v }); };
  for (const [g, f0] of ersatzGruppe(orig)) { if (out.length >= 3) break; for (const x of g) add(x.n, x.f / f0); } // weitere Gruppen nur, wenn die eigene wenig hergibt
  return out.filter((x) => x.v).concat(out.filter((x) => !x.v)).slice(0, 6);
}
const proStueck = (n) => ((STUECK.find((x) => gleich(x[0], n)) || GRAMM.find((x) => gleich(x[0], n)) || [])[1]) || 0;
function umrechnen(z, neu, f, v) { // [Menge, Einheit] von z auf die neue Zutat übertragen, soweit das geht
  if (z.menge && !v && !ESSEN.some((x) => gleich(x, neu))) return [z.menge, z.einheit || 'Stk']; // unbekannt: gleich viel
  const stk = proStueck(neu), ve = v && v.menge != null ? v.einheit : ''; const [b, dim] = toBase(z.menge ?? 0, z.einheit);
  const pck = dim === 'Pck' && PACKUNG.find((x) => gleich(x[0], z.name));
  const g = !z.menge ? 0 : dim === 'g' || dim === 'ml' ? b : pck ? b * pck[1] : /^(Stk|Pck|)$/.test(dim) ? b * proStueck(z.name) : /^(EL|TL)$/.test(dim) && f && f !== 1 ? b * (dim === 'EL' ? 15 : 5) : 0;
  if (!g) return z.menge && !/^Zehen?$/.test(z.einheit) ? [z.menge, z.einheit || 'Stk'] : [1, 'Stk'];
  const e = ve === 'Stk' && stk ? 'Stk' : /^k?g$/.test(ve) ? 'g' : /^(ml|dl|l)$/.test(ve) ? 'dl' : STUECK.some((x) => gleich(x[0], neu)) ? 'Stk' : FLUESSIG.some((x) => gleich(x, neu)) ? 'dl' : 'g';
  const m = g * (f || 1); return [niceRound(e === 'Stk' ? m / stk : e === 'dl' ? m / 100 : m, e, e === 'Stk' && m / stk < 3), e];
}
const ESSEN = KATALOG.filter((x) => !/^(Haushalt|Drogerie|Baby & Kind)$/.test(x.k)).map((x) => x.n);
function openMenge(date, r, i) { // Menge ändern, ersetzen; i = -1: Zutat hinzufügen
  const h0 = H(), neu = i < 0; const z = neu ? { neu: true, dazu: true, name: '', menge: null, einheit: '' } : zutatenFor(h0, date, r)[i]; if (!z || z.immer) return;
  const orig = z.statt || z.name; const roh = neu ? null : r.zutaten[i]; const n = gesamt(h0, date, r);
  const urM = !roh || roh.menge == null ? null : n === r.portionen ? roh.menge : niceRound(roh.menge * n / r.portionen, roh.einheit, roh.menge % 1 !== 0); // so viel wäre es im Rezept
  const basis = z.statt ? { name: orig, menge: urM, einheit: roh.einheit } : z;
  let name = z.name, m = z.menge ?? 1, e = z.einheit || 'Stk', tipp = '', eigen = false; // eigen: Menge schon selbst gewählt
  const vor = neu ? [] : ersatzFuer(h0, r, z); const vorhanden = h0.vorrat.filter((x) => x.status !== 'leer' && !/^(Haushalt|Drogerie|Baby & Kind)$/.test(katFor(h0, x.name)));
  const treffer = () => { const q = norm(tipp), l = []; if (!q) return vor; const add = (x, v) => { if (!l.some((y) => gleich(y.n, x))) l.push({ n: x, f: (vor.find((y) => gleich(y.n, x)) || {}).f, v }); };
    for (const t of [(s) => s.startsWith(q), (s) => s.includes(' ' + q)]) { for (const x of vorhanden) if (t(norm(x.name))) add(x.name, x); for (const x of ESSEN) if (t(norm(x))) add(x, vorhanden.find((y) => gleich(y.name, x))); }
    return l.sort((a, b) => !!b.v - !!a.v).slice(0, 6); };
  const setze = (x) => { name = x.n; if (eigen) return; if (gleich(name, z.name) && !neu) { m = z.menge ?? 1; e = z.einheit || 'Stk'; } else if (neu) { e = x.v && x.v.menge != null && UNITS.includes(x.v.einheit) ? x.v.einheit : STUECK.some((y) => gleich(y[0], name)) ? 'Stk' : FLUESSIG.some((y) => gleich(y, name)) ? 'dl' : 'g'; if (e === 'kg') e = 'g'; if (e === 'l') e = 'dl'; m = e === 'g' ? 100 : 1; } else [m, e] = umrechnen(basis, name, x.f, x.v); };
  const body = () => { const us = z.einheit && name === z.name ? [] : ['Stk', 'g', 'dl', 'EL', 'TL', 'Pck']; if (us.length && !us.includes(e)) us.unshift(e);
    return '<div class="stepper big"><button data-x="-" aria-label="weniger">−</button><span>' + esc(m ? fmtQty(m, e) : 'weglassen') + '</span><button data-x="+" aria-label="mehr">+</button></div>' +
      (us.length ? '<div class="seg mitte">' + us.map((u) => '<button data-x="u" data-u="' + esc(u) + '" aria-pressed="' + (e === u) + '">' + esc(u) + '</button>').join('') + '</div>' : ''); };
  const reicht = (x) => { if (x.v.menge == null || neu) return x.v.status !== 'wenig'; const [qm, qe] = umrechnen(basis, x.n, x.f, x.v); return !sameDim(qe, x.v.einheit) || toBase(x.v.menge, x.v.einheit)[0] >= toBase(qm, qe)[0] - 1e-9; };
  const chips = () => { const l = treffer(); return l.map((x) => '<button data-x="ers" data-n="' + esc(x.n) + '" aria-pressed="' + (!!name && gleich(x.n, name)) + '">' + (x.v && reicht(x) ? ICON.check : '') + '<span>' + esc(x.n) + '</span>' + (x.v && (x.v.menge != null || x.v.status === 'wenig') ? '<small>' + esc(x.v.menge != null ? fmtQty(x.v.menge, x.v.einheit) : 'wenig') + '</small>' : '') + '</button>').join(''); };
  const zeigen = () => { $('#mgBody').innerHTML = neu && !name ? '' : body(); $('#mgS').innerHTML = chips(); $('#shT').textContent = name || 'Zutat hinzufügen'; const s = $('#mgStatt'); if (s) s.textContent = !neu && name !== orig ? ' · statt ' + orig : ''; };
  const wahl = '<div class="ers"><label for="mgIn">' + (neu ? 'Was kommt dazu?' : 'Ersetzen durch') + '</label><div class="sugg" id="mgS"></div><input class="txt" id="mgIn" maxlength="60" autocomplete="off" enterkeyhint="done" placeholder="' + (neu ? 'z. B. Speckwürfeli' : 'andere Zutat …') + '"></div>';
  sheet(name || 'Zutat hinzufügen', '<p class="muted">Für ' + n + ' Portionen' + (urM != null && z.ang ? ' · im Rezept ' + esc(fmtQty(urM, roh.einheit)) : '') + '<span id="mgStatt"></span></p>' + (neu ? wahl : '') + '<div id="mgBody"></div>' + (neu ? '' : wahl) +
    '<button class="btn primary" data-x="tag">Nur dieses Mal</button><button class="btn line" data-x="immer">Immer so im Rezept</button>' + (neu || z.menge === 0 || (z.dazu && !z.fest) ? '' : '<button class="linkbtn" data-x="null">Dieses Mal weglassen</button>') +
    (z.dazu && !neu ? '<button class="linkbtn" data-x="reset">Ganz entfernen</button>' : z.ang ? '<button class="linkbtn" data-x="reset">Wieder wie im Rezept</button>' : ''), (b) => {
    const x = b.dataset.x;
    if (x === '-' || x === '+') { const dir = x === '+' ? 1 : -1; m = Math.max(0, r3(m + dir * mStep(m, e, dir))); eigen = true; return zeigen(); }
    if (x === 'u') { e = b.dataset.u; m = e === 'g' ? 100 : 1; eigen = true; return zeigen(); }
    if (x === 'ers') { const y = treffer().find((t) => t.n === b.dataset.n); if (!y) return; eigen = false; setze(!neu && !tipp && name === y.n ? { n: orig } : y); if (!neu && name === orig && z.statt) { m = urM ?? 1; e = roh.einheit || 'Stk'; } tipp = ''; $('#mgIn').value = ''; $('#mgIn').blur(); return zeigen(); }
    if (neu && !name) return $('#mgIn').focus();
    const h = H(), zs = zutatenFor(h, date, r); let cur;
    if (neu) {
      const da = zs.findIndex((y) => !y.immer && gleich(y.name, name)); if (da >= 0) { openMenge(date, r, da); return toast(zs[da].name + ' ist schon dabei – hier die Menge ändern'); }
      if (!m) return closeLayer(); let zk = '+' + nkey(name), k = 1; const frei = (y) => !zs.some((q) => q.zk === y); while (!frei(zk)) zk = '+' + nkey(name) + '#' + ++k; cur = Object.assign({}, z, { zk, name });
    } else cur = zs.find((y) => y.zk === z.zk);
    closeLayer(); if (!cur) return toast('Diese Zutat ist nicht mehr da (anderes Handy)');
    if (x === 'null') { m = 0; name = cur.name; } const weg = x === 'reset' || (z.dazu && !neu && !m && !(z.fest && x !== 'immer')); const [op, un] = mengeOp(h, date, r, cur, weg ? null : m, e, x === 'immer', name);
    const anders = !neu && !weg && name !== cur.name; const nochDrauf = anders && m && aufListe(h, cur.name).length && !kochGleich(cur.name, name) ? ' · ' + cur.name + ' steht noch auf der Einkaufsliste' : '';
    commit([op], (weg ? (z.dazu ? cur.name + ' entfernt' : orig + ' wieder wie im Rezept') : (anders ? cur.name + ' → ' + name : name) + ': ' + (m ? fmtQty(m, e) : 'weggelassen') + (x === 'immer' ? ' · immer' : '')) + nochDrauf + (op.nb ? ' · Vorrat berichtigt' : ''), [un]);
  });
  zeigen(); $('#layer .sheet').classList.add('mg');
  $('#mgIn').oninput = (ev) => { tipp = ev.target.value.trim(); if (!tipp) setze({ n: neu ? '' : z.name }); else { const q = lesen(tipp), t = q[0].trim(); const k = vorhanden.find((x) => gleich(x.name, t)), c = k ? k.name : ESSEN.find((x) => gleich(x, t)); tipp = t; const l = treffer(), eins = !c && t.length >= 3 && l.length === 1 && norm(l[0].n).startsWith(norm(t)) ? l[0] : null; // «cous» ist Couscous
    setze(eins || { n: c || t[0].toUpperCase() + t.slice(1), v: k, f: (vor.find((y) => gleich(y.n, t)) || {}).f }); if (q[1] && q[2]) { m = q[1]; e = q[2]; } } zeigen(); };
  sheetEnter = () => $('#mgIn').blur();
  const l = $('#layer'), inner = l.onclick; l.onclick = (ev) => { // daneben tippen speichert wie in den anderen Blättern, × verwirft
    if (ev.target.classList.contains('scrim') && Date.now() - layerAt > 400 && name && (eigen || name !== z.name)) { const t = $('#layer [data-x=tag]'); if (t) return t.click(); } inner(ev); };
}
const LOEFFEL = /^(EL|TL|Zehen?|Scheiben?|Prisen?|Msp\.?)$/i; // so kauft man nicht ein: nur der Name kommt auf die Liste
function bedarfOp(h, z, src, date) { // was noch fehlt (bei «wenig» nur die Differenz); src verhindert Doppeltes von zwei Handys
  const e = z.einheit || ''; const rest = fehlmenge(h, z, date); const q = rest == null || LOEFFEL.test(e) ? null : fromBase(rest, e); let m = q == null ? null : niceRound(q, e); if (m != null && m < q - 1e-9) m = r3(m + (e === 'g' || e === 'ml' ? (q >= 100 ? 10 : 5) : e === 'kg' || e === 'l' ? 0.1 : 0.5)); // aufrunden, nie zu knapp
  return { t: 'ek.add', item: { id: uid(), name: z.name, menge: m, einheit: m != null ? e : '', kat: katFor(h, z.name), src: aufListe(h, z.name).length ? src + '#' + (aufListe(h, z.name)[0].menge ?? '') : src } };
}
function wochenBedarf(h) { // was den Gerichten der nächsten 7 Tage fehlt, in der Reihenfolge der Tage gerechnet
  const w = clone(h), ops = [], undo = [], namen = new Set();
  for (let i = 0; i < 7; i++) { const d = addDays(today(), i), r = dishFor(w, d); if (!r || isCooked(w, d, r.id)) continue;
    for (const z of zutatenFor(w, d, r)) { const s = zStatus(w, z, d); if (s !== 'fehlt' && s !== 'wenig') continue;
      const op = bedarfOp(w, z, ekey(d, r.id), d); undo.unshift(addUndo(w, op.item)); ops.push(op); namen.add(nkey(z.name)); applyOp(w, clone(op)); } }
  const eigen = ops.map((o) => o.item.id); for (const u of undo) if (u.t === 'ek.del') u.eigen = eigen;
  return { ops, undo, n: namen.size };
}
function fehlendAufListe() { const { ops, undo, n } = wochenBedarf(H()); if (!ops.length) return; commit(ops, n + ' Sachen für die nächsten 7 Tage auf der Liste', undo); }
// Rückgängig fürs Dazutun: neue Zeile weg, oder bei einer bestehenden nur die dazugekommene Menge
function addUndo(h, item) { const ex = findByName(h.einkauf.filter((x) => !x.migros), item.name); if (!ex) return { t: 'ek.del', itemId: item.id, d: item.menge ?? null, e: item.einheit || '' }; return item.menge != null && ex.menge != null && sameDim(ex.einheit, item.einheit) ? { t: 'ek.minus', itemId: ex.id, d: item.menge, e: item.einheit } : { t: 'ek.set', itemId: ex.id, patch: { menge: ex.menge ?? null, einheit: ex.einheit || '' } }; }

// ---------- Heute ----------
function zahlRow(label, n, attr, id) { return '<div class="persrow"><span>' + label + '</span><div class="stepper"><button ' + attr + ' data-d="-1" aria-label="' + label + ' eine Portion weniger">−</button><span' + (id ? ' id="' + id + '"' : '') + '>' + n + '</span><button ' + attr + ' data-d="1" aria-label="' + label + ' eine Portion mehr">+</button></div></div>'; }
// Bilder: bilder/<name>.webp (gross) und bilder/k/<name>.webp (klein). BILDER (Name → Version) schreibt build.py. Ohne Bild sieht alles aus wie vorher.
const bildName = (t) => norm(t).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
function bild(r, klein) {
  const n = bildName(r.titel), v = Object.prototype.hasOwnProperty.call(BILDER, n) ? BILDER[n] : ''; if (!v) return '';
  return '<img class="bild' + (klein ? ' kl" loading="lazy" width="56" height="56"' : '" width="900" height="600"') + ' alt="" decoding="async" src="bilder/' + (klein ? 'k/' : '') + n + '.webp?v=' + v + '">';
}
document.addEventListener('error', (e) => { const t = e.target; if (t && t.classList && t.classList.contains('bild')) t.remove(); }, true); // offline noch nie geladen

function renderHeute(h) {
  if (!S.day) S.day = today();
  const date = S.day; const e = entryFor(h, date); const r = e && e.t === 'r' ? rez(e.r) : null;
  const wd = weekDates(weekStart(date)); let anyMiss = false;
  const strip = wd.map((d) => { const miss = missing(h, d); if (miss) anyMiss = true; const x = pd(d);
    return '<button data-act="goday" data-d="' + d + '" aria-current="' + (d === date ? 'date' : 'false') + '" class="' + (d === today() ? 'td' : '') + '" aria-label="' + esc(dayLabel(d)) + (miss ? ', es fehlt etwas' : '') + '"><span>' + WT[x.getDay()] + '</span><b>' + x.getDate() + '</b>' + (miss ? '<i class="miss"></i>' : '') + '</button>'; }).join('');
  let html = '<div class="pnav"><button class="iconbtn" data-act="day" data-d="-1" aria-label="Vorheriger Tag">' + ICON.left + '</button>' +
    '<div class="lbl"><b>' + esc(dayLabel(date)) + '</b><span>' + relLabel(date) + (date !== today() ? ' · <button class="linkbtn" data-act="today">zu heute</button>' : '') + '</span></div>' +
    '<button class="iconbtn" data-act="day" data-d="1" aria-label="Nächster Tag">' + ICON.right + '</button></div>' +
    '<div class="strip">' + strip + '</div>' + (anyMiss ? '<p class="legend"><i></i>fehlt noch etwas</p>' : '') + (date === today() ? [...new Set(h.einkauf.filter((x) => x.migros && x.am && x.am <= today()).map((x) => x.am))].sort().map((am) => '<div class="card lief"><div class="lh"><b>Lieferung ' + (am === today() ? 'heute' : shortDate(am) + ' schon da?') + '</b><button class="btn small primary" data-act="lieferung" data-am="' + am + '">Auspacken</button></div></div>').join('') : '');
  const mit = mittagFor(h, date);
  if (!r) {
    const t = e ? entryTitle(e) : date < today() ? 'Nichts eingetragen' : 'Noch nichts geplant';
    html += '<div class="card"><div class="eyebrow">Znacht</div><div class="dish-title">' + esc(t) + '</div>' +
      (e ? '<p class="sub">' + esc(entryMeta(h, date, e)) + '</p>' : '') +
      '<div class="row2">' + ((!e && date >= today()) || (e && e.t === 'wunsch') || (e && e.claude && e.t === 'aus' && date >= today()) ? '<button class="btn primary" data-act="pickfav" data-d="' + date + '">' + 'Rezept aussuchen</button>' : '') +
      '<button class="btn line" data-act="openday" data-d="' + date + '">Ändern</button></div></div>';
    html += mittagHtml(mit);
    $('#view').innerHTML = html; return;
  }
  const en = h.eintraege[ekey(date, r.id)] || {}; const pers = gesamt(h, date, r);
  const zs = zutatenFor(h, date, r).map((z) => ({ z, s: z.menge === 0 ? 'weg' : en.gekocht ? (z.immer ? 'immer' : 'verw') : zStatus(h, z, date) }));
  const need = zs.filter((x) => x.s !== 'immer' && x.s !== 'weg'); const ok = need.filter((x) => x.s === 'da').length;
  const fav = isFav(h, r.id); const andere = (z, s) => { const v = s === 'da' || s === 'wenig' ? vorratFuer(h, z.name)[0] : null; return v && SORTE[nkey(v.name)] && !same(v.name, z.name) ? v.name : ''; };
  html += '<div class="card">' + bild(r) + '<div class="eyebrow">Znacht</div>' +
    '<div class="dish-title">' + (fav ? '<i class="hrt" role="img" aria-label="Liebling">♥</i> ' : '') + esc(r.titel) + '</div>' + (r.untertitel ? '<p class="sub">' + esc(r.untertitel) + '</p>' : '') +
    '<div class="chips">' + [r.zeit, r.methode].filter(Boolean).map((c) => '<span class="chip">' + esc(c) + '</span>').join('') +
    (e.reste && !e.moved && !fuerMittag(e) ? '<span class="chip warm">' + esc(e.reste) + '</span>' : '') + '</div>' +
    (en.gekocht ? '' : '<div class="persbox">' + zahlRow('Znacht', persFor(h, date, r), 'data-act="pers"') + zahlRow(mitLabel(date), mitFor(h, date, r), 'data-act="mit"') + '</div>') +
    '<button class="btn ' + (en.gekocht || date < today() ? 'line' : 'primary') + '" data-act="cook">' + ICON.play + ' Kochen starten</button>' +
    '<div class="row2">' + (date <= today() ? '<button class="btn line" data-act="gekocht" aria-label="' + (en.gekocht ? 'Gekocht – antippen zum Zurücknehmen' : 'Als gekocht markieren') + '" aria-pressed="' + !!en.gekocht + '">' + (en.gekocht ? ICON.check + ' Gekocht' : 'Gekocht') + '</button>' : '') +
    '<button class="btn line" data-act="openday" data-d="' + date + '">Ändern</button></div></div>';
  html += mittagHtml(mit);
  let rate = ''; if (en.gekocht || date <= today()) {
    const seg = (field, opts, lab) => '<div class="seg eq" role="group" aria-label="' + lab + '">' + opts.map(([v, l, al]) => '<button data-act="rate" data-f="' + field + '" data-v="' + v + '" aria-pressed="' + (en[field] === v ? 'true' : 'false') + '"' + (al ? ' aria-label="' + al + '"' : '') + '>' + l + '</button>').join('') + '</div>';
    rate = '<div class="card rate"><h2 class="sec">Wie wars?</h2>' + urteilSeg(urteil(h, r.id), 'data-act') +
      '<div class="lab">Kind hat gegessen</div>' + seg('kind', [['gut', 'alles', 'Kind hat alles gegessen'], ['teils', 'teils', 'Kind hat teilweise gegessen'], ['nicht', 'nichts', 'Kind hat nichts gegessen']], 'Kind') +
      '<label class="lab" for="notiz">Notiz</label><textarea id="notiz" data-key="' + esc(ekey(date, r.id)) + '" placeholder="z. B. weniger Salz, Menge war zu viel">' + esc(en.notiz || '') + '</textarea></div>';
  }
  if (en.gekocht) html += rate; // nach dem Kochen gleich oben, sonst ganz unten
  html += '<h2 class="sec">Zutaten <small>' + (en.gekocht ? 'verwendet · ' + pers + ' Portionen' : pers + ' Portionen · ' + ok + ' von ' + need.length + ' da') + '</small></h2>' +
    '<div class="ing">' +
    zs.map(({ z, s }, i) => {
      const lab = { wenig: 'wenig', fehlt: 'fehlt', liste: 'auf Liste', kommt: 'kommt ' + liefTag((kommt(h, z.name, date)[0] || {}).am), immer: 'immer da' }[s];
      const btn = s === 'fehlt' || s === 'wenig';
      return '<div class="r">' + (z.immer ? '<div class="nm">' : '<button class="nm" data-act="menge" data-i="' + i + '" aria-label="' + esc(z.name) + ', ändern oder ersetzen">') + '<b>' + esc(z.name) + '</b>' + (z.statt ? '<span>statt ' + esc(z.statt) + '</span>' : z.dazu ? '<span>zusätzlich</span>' : '') + (z.info ? '<span>' + esc(z.info) + '</span>' : '') + (andere(z, s) ? '<span>ihr habt ' + esc(andere(z, s)) + '</span>' : '') + (z.immer ? '</div>' : '</button>') +
        (z.immer ? '<span class="qty">' + esc(fmtQty(z.menge, z.einheit)) + '</span>'
          : '<button class="qty' + (z.ang ? ' ang' : '') + '" data-act="menge" data-i="' + i + '" aria-label="' + esc(z.name) + ', Menge ändern">' + esc(z.menge === 0 ? 'weglassen' : fmtQty(z.menge, z.einheit) || 'Menge') + '</button>') +
        (btn ? '<button class="st ' + s + ' stb" data-act="zadd" data-i="' + i + '" aria-label="' + esc(z.name) + ' ' + lab + ', auf die Einkaufsliste">' + lab + ' +</button>'
          : s === 'da' ? '<span class="ok" role="img" aria-label="da">' + ICON.check + '</span>' : lab ? '<span class="st ' + s + '">' + lab + '</span>' : '') + '</div>';
    }).join('') + '<button class="r dazu" data-act="dazu">+ Zutat hinzufügen</button></div>';
  html += steamerHtml(r);
  html += '<details class="rez"' + (ls.get('rezOpen', false) ? ' open' : '') + '><summary>Rezept</summary><div>' + persNote(r, pers, zs.map((x) => x.z)) + '<ol class="steps">' + r.schritte.map((s) => '<li><span>' + esc(stepText(s)) + '</span></li>').join('') + '</ol>' +
    (r.hinweise || []).map((x) => '<div class="hint"><b>' + esc(x.titel) + '</b>' + esc(x.text) + '</div>').join('') + extraHtml(h, r, date, pers) + '</div></details>';
  if (!en.gekocht) html += rate;
  $('#view').innerHTML = html;
}
// Tipps und «Gourmet» (mehr Aufwand, freiwillig): unter den Schritten, Gourmet zugeklappt
const gourmetZk = (z) => '+g ' + nkey(z.name);
function extraHtml(h, r, date, pers) {
  const g = r.gourmet; let html = r.tipps.length ? '<div class="tipps"><b>Tipps</b><ul>' + r.tipps.map((t) => '<li>' + esc(t) + '</li>').join('') + '</ul></div>' : '';
  if (!g) return html;
  const f = pers / r.portionen; const T = (date && h.mengen.tag[ekey(date, r.id)]) || {}; const kauf = g.zutaten.filter((z) => !z.immer && z.menge); const drin = kauf.length && kauf.every((z) => T[gourmetZk(z)]);
  html += '<details class="gour"' + (S.gourOpen === r.id ? ' open' : '') + ' data-r="' + esc(r.id) + '"' + '><summary><span>Gourmet</span><small>' + esc(g.mehr.replace(/\d+(?= Min)/, (m) => m >= 60 ? Math.floor(m / 60) + ' Std ' + (m % 60 || '') : m).replace(/ +Min/, (x, o, t) => /Std $/.test(t.slice(0, o + 1)) ? '' : ' Min')) + '</small></summary><div>' +
    (g.zutaten.length ? '<p class="gz">' + g.zutaten.map((z) => esc(((z.menge ? fmtQty(f === 1 ? z.menge : niceRound(z.menge * f, z.einheit, z.menge % 1 !== 0), z.einheit) + ' ' : '') + z.name + (z.info ? ' (' + z.info + ')' : '')).trim())).join(' · ') + '</p>' : '') +
    '<ul>' + g.schritte.map((t) => '<li>' + esc(t) + '</li>').join('') + '</ul>' +
    (date && kauf.length && !isCooked(h, date, r.id) ? '<button class="btn line small" data-act="gour">' + (drin ? 'Zutaten wieder entfernen' : 'Zutaten dazunehmen') + '</button>' : '') + '</div></details>';
  return html;
}
function gourmetZutaten(date, r) { // als zusätzliche Zutaten für diesen Tag, damit Vorrat und Einkauf stimmen
  const h = H(), g = r.gourmet; if (!g || isCooked(h, date, r.id)) return; const T = h.mengen.tag[ekey(date, r.id)] || {}, n = gesamt(h, date, r);
  const kauf = g.zutaten.filter((z) => !z.immer && z.menge), drin = kauf.every((z) => T[gourmetZk(z)]); const ops = [], un = [], schon = new Set();
  for (const z of kauf) { const zk = gourmetZk(z); if (schon.has(zk) || (!drin && T[zk])) continue; schon.add(zk);
    const [o, u] = mengeOp(h, date, r, { zk, name: z.name, neu: !drin, dazu: true, menge: null, einheit: z.einheit }, drin ? null : niceRound(z.menge * n / r.portionen, z.einheit, z.menge % 1 !== 0), z.einheit, false, z.name); ops.push(o); un.unshift(u); }
  if (ops.length) commit(ops, drin ? 'Gourmet-Zutaten entfernt' : 'Gourmet-Zutaten sind dabei', un);
}
function steamerHtml(r) { return r.steamer.length ? '<div class="steamer"><div class="h">Steamer · Dämpfen 100 °C</div>' + r.steamer.map((s) => '<b>' + esc(s[0]) + '</b><span>' + esc(s[1]) + '</span>').join('') + '</div>' : ''; }
const MENGE_IM_TEXT = /\d\s*(g|kg|dl|ml|l|EL|TL|Stk)\b/;
function persNote(r, pers, zs) { if (!r.schritte.some((x) => MENGE_IM_TEXT.test(stepText(x)))) return ''; return pers !== r.portionen ? '<p class="muted small">Zahlen im Text gelten für ' + r.portionen + ' Portionen – die Zutaten oben sind umgerechnet.</p>' : zs.some((z) => z.ang) ? '<p class="muted small">Mengen angepasst – es gelten die Zahlen bei den Zutaten, nicht die im Text.</p>' : ''; }

// ---------- Woche (Montag bis Sonntag) ----------
function renderWoche(h) {
  if (!S.wk) S.wk = defaultWeek();
  const ds = weekDates(S.wk); const cur = S.wk === defaultWeek();
  S.wkSlots = ds.map((d) => entryFor(h, d)); const mk = (d) => MON[pd(d).getMonth()], zwei = mk(ds[0]) !== mk(ds[6]), kurz = (m) => (m.length > 4 ? m.slice(0, 3) + '.' : m);
  const ferien = [...new Set(ds.map((d) => (S.woche.frei || {})[d]).filter((f) => /^Ferien/.test(f || '')))].join(' · ');
  let html = '<div class="pnav"><button class="iconbtn" data-act="wk" data-d="-1" aria-label="Vorherige Woche">' + ICON.left + '</button>' +
    '<div class="lbl"><b>KW ' + kwNum(S.wk) + '</b><span>' + pd(ds[0]).getDate() + '. ' + (zwei ? kurz(mk(ds[0])) + ' ' : '') + '– ' + pd(ds[6]).getDate() + '. ' + (zwei ? kurz(mk(ds[6])) : mk(ds[6])) +
    (cur ? (S.wk === weekStart(today()) ? ' · diese Woche' : ' · nächste Woche') : ' · <button class="linkbtn" data-act="wktoday">' + (pd(today()).getDay() % 6 === 0 ? 'zu nächster Woche' : 'zu heute') + '</button>') + '</span>' + (ferien ? '<span class="fer">' + esc(ferien) + '</span>' : '') + '</div>' +
    '<button class="iconbtn" data-act="wk" data-d="1" aria-label="Nächste Woche">' + ICON.right + '</button></div>';
  html += '<div class="wk" id="wk">' + ds.map((d) => { const x = pd(d); return '<div class="d' + (d === today() ? ' today' : '') + '"><span>' + WT[x.getDay()] + '</span><b>' + x.getDate() + '</b></div>'; }).join('') +
    '<div class="cards" id="wkCards" style="grid-row: 1 / span 7">' + cardsHtml(h, S.wkSlots, ds) + '</div></div>' +
    '<button class="btn line" data-act="pickfav" data-d="">' + ICON.book + ' Rezepte stöbern</button><p class="muted center">Tippen = ändern · am Griff ziehen = verschieben</p>';
  const off = offenList(h);
  if (off.length) html += '<div class="card"><h2 class="sec">Noch nicht eingeplant</h2><div class="sugg">' + off.map((id) => '<button data-act="offen" data-r="' + esc(id) + '">' + esc(rez(id).titel) + '</button>').join('') + '</div><p class="muted">Antippen und einen Tag wählen.</p></div>';
  html += '<div class="card"><label class="sec" for="wunsch" style="font-weight:700">Allgemeine Wünsche an Claude</label><textarea id="wunsch" placeholder="z. B. mal wieder Gschwellti mit Käse">' + esc(h.wunsch || '') + '</textarea></div>';
  $('#view').innerHTML = html;
}
function cardsHtml(h, slots, ds) {
  return slots.map((e, i) => {
    const d = ds[i]; const r = e && e.t === 'r' ? rez(e.r) : null;
    const en = r ? h.eintraege[ekey(d, r.id)] || {} : {}; const done = !!en.gekocht; const past = d < today();
    const cls = !e ? ' free' : e.t === 'wunsch' ? ' wish' : e.t === 'aus' ? ' out' : e.t === 'eigen' ? ' own' : '';
    return '<div class="c' + cls + (done ? ' done' : '') + (past ? ' past' : '') + '" data-i="' + i + '"><button class="t" data-act="openday" data-d="' + d + '"><b>' + esc(entryTitle(e)) + '</b><span>' + (e || !past ? esc(entryMeta(h, d, e)) : '') + '</span></button>' +
      (done ? '<span class="tag">' + (isFav(h, r.id) ? '<i class="hrt">♥</i> ' : '') + 'gekocht' + '</span>' : '') + (e && (!fixedDay(h, d, e) || verpasst(h, d, e)) && !(e.claude && e.t === 'aus') ? '<span class="handle" data-handle="' + i + '" aria-hidden="true">' + ICON.grip + '</span>' : '<span class="handle" aria-hidden="true"></span>') + '</div>';
  }).join('');
}
let drag = null, press = null;
function fixedDay(h, d, e) { return d < today() || (e && e.t === 'r' && isCooked(h, d, e.r)); }
function startDrag(i, y, pid) {
  const box = $('#wkCards'); if (!box || !S.wkSlots) return;
  const ds = weekDates(S.wk); const h = H();
  if (S.wkSlots[i] && S.wkSlots[i].claude && S.wkSlots[i].t === 'aus') return;
  if (!S.wkSlots[i] || (fixedDay(h, ds[i], S.wkSlots[i]) && !verpasst(h, ds[i], S.wkSlots[i]))) { toast(ds[i] < today() ? 'Vergangene Tage bleiben, wie sie sind' : 'Schon gekocht'); return; }
  drag = { i, t: i, y0: y, dates: ds, id: pid };
  try { box.setPointerCapture(pid); } catch (e) { /* ok */ }
  box.children[i].classList.add('drag');
  if (navigator.vibrate) navigator.vibrate(15);
}
function wkDown(e) {
  if (!$('#wkCards') || e.button > 0) return;
  const hd = e.target.closest('[data-handle]');
  const c = e.target.closest('#wkCards .c'); if (!c) return;
  const onHandle = hd && hd.dataset.handle;
  if (onHandle && e.pointerType === 'mouse') { e.preventDefault(); startDrag(+hd.dataset.handle, e.clientY, e.pointerId); return; }
  // Finger: am Griff kurz (0,2 s), sonst lange (0,4 s) halten – wer nur scrollt, verschiebt nichts
  press = { x: e.clientX, y: e.clientY, pid: e.pointerId, t: setTimeout(() => { const p = press; press = null; if (p) { lastAct = Date.now() + 600; startDrag(+c.dataset.i, p.y, p.pid); } }, onHandle ? 200 : 400) };
}
function wkMove(e) {
  if (press && (Math.abs(e.clientX - press.x) > 8 || Math.abs(e.clientY - press.y) > 8)) { clearTimeout(press.t); press = null; }
  if (!drag || e.pointerId !== drag.id) return;
  const box = $('#wkCards'); const h = H();
  const dy = Math.max(-drag.i * 72, Math.min((6 - drag.i) * 72, e.clientY - drag.y0));
  let t = drag.i + Math.round(dy / 72);
  if (fixedDay(h, drag.dates[t], S.wkSlots[t])) t = drag.i; // auf vergangene/gekochte Tage nicht ablegen
  if (t !== drag.t) { const old = box.children[drag.t]; if (old && drag.t !== drag.i) old.classList.remove('tgt'); if (t !== drag.i) box.children[t].classList.add('tgt'); drag.t = t; }
  box.children[drag.i].style.transform = 'translateY(' + dy + 'px)';
}
function wkUp(e) {
  if (press) { clearTimeout(press.t); press = null; }
  if (!drag || e.pointerId !== drag.id) return;
  const d = drag; drag = null; lastAct = Date.now(); S.dirtyRender = false;
  if (e.type === 'pointercancel' || d.t === d.i) { render(); return; }
  moveDay(d.dates[d.i], d.dates[d.t]);
}

// ---------- Blätter für Tage ----------
let layerBack = null; // Zurück-Pfeil und Zurück-Geste: eine Ebene zurück statt ganz schliessen
let lastX = '', lastXAt = 0;
function sheet(title, body, handler, back) {
  $('#layer').innerHTML = '<div class="scrim"><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="shT"><div class="shead">' + (back ? '<button class="iconbtn" data-x="back" aria-label="Zurück">' + ICON.left + '</button>' : '') + '<h3 id="shT">' + esc(title) + '</h3><button class="iconbtn" data-x="close" aria-label="Schliessen">' + ICON.x + '</button></div>' + body + '</div></div>'; layerBack = back || null;
  focusSheet();
  setLayerHandler((ev) => {
    if (ev.target.classList.contains('scrim')) return closeLayer();
    const b = ev.target.closest('[data-x]'); if (!b) return;
    const k = Object.values(b.dataset).join('|'), nu = Date.now(); if (k === lastX && nu - lastXAt < 350 && !b.closest('.stepper, .persbox')) return; lastX = k; lastXAt = nu; // Doppeltipp hebt sich nicht selbst auf
    if (b.dataset.x === 'close') return closeLayer();
    handler(b, ev);
  });
}
function openDay(date) {
  const h = H(); const e = entryFor(h, date); const claude = claudeEntry(date);
  const done = e && e.t === 'r' && isCooked(h, date, e.r); const past = date < today();
  const view = e && e.t === 'r' && !(S.tab === 'heute' && (S.day || today()) === date); const wunsch = !past && !(e && e.t === 'r');
  // die vier naheliegendsten als Knöpfe, der Rest klein darunter
  const l = done ? [] : [['rezept', 'Rezept aussuchen'], e && (!past || verpasst(h, date, e)) && !(e.claude && e.t === 'aus') && ['move', past ? 'Nachholen' : 'Verschieben'], ['eigen', 'Eigenes Gericht'], ['aus', 'Auswärts'], ['reste', 'Reste'], wunsch && ['wunsch', 'Wunsch an Claude'], e && e.t !== 'leer' && ['leer', 'Leeren'], h.kal[date] && claude && ['reset', 'Claudes Plan']].filter(Boolean);
  if (view) l.unshift(['view', 'Ansehen']);
  const gross = l.slice(0, 4), klein = l.slice(4);
  sheet(dayLabel(date), '<p class="muted">Jetzt: <b>' + esc(entryTitle(e)) + '</b>' + (done ? ' · gekocht' : '') + '</p>' +
    (done ? '<p class="muted">Schon gekocht. Zum Ändern zuerst «Gekocht» antippen und zurücknehmen.</p>' : '') +
    '<div class="' + (gross.length > 1 ? 'grid2' : '') + '">' + gross.map(([x, t], i) => '<button class="btn ' + (i ? 'line' : 'primary') + '" data-x="' + x + '">' + t + '</button>').join('') + '</div>' +
    (klein.length ? '<div class="klein">' + klein.map(([x, t]) => '<button class="linkbtn" data-x="' + x + '">' + t + '</button>').join('') + '</div>' : ''), (b) => {
    const x = b.dataset.x;
    if (x === 'view') { closeLayer(); S.day = date; S.dayAuto = false; return goTab('heute', -1); }
    if (x === 'rezept') return openPicker(date);
    if (x === 'eigen') return openText(date, 'eigen', 'Eigenes Gericht', 'z. B. Pizza vom Italiener, Spiegeleier mit Rösti', e && e.t === 'eigen' ? e.text : '');
    if (x === 'wunsch') return openText(date, 'wunsch', 'Wunsch an Claude', 'z. B. etwas mit Kürbis, schnell, vegetarisch', e && e.t === 'wunsch' ? e.text : '');
    if (x === 'aus') { closeLayer(); return setDay(date, { t: 'aus', text: 'Auswärts' }, shortDate(date) + ': auswärts'); }
    if (x === 'reste') { closeLayer(); return setDay(date, { t: 'eigen', text: 'Reste' }, shortDate(date) + ': Reste'); }
    if (x === 'leer') { closeLayer(); return setDay(date, { t: 'leer' }, shortDate(date) + ' geleert'); }
    if (x === 'reset') { closeLayer(); return setDay(date, null, 'Claudes Plan wiederhergestellt'); }
    if (x === 'move') return openMove(date);
  });
}
// Ist für den Tag eine besondere Zahl gewählt (Ferien mit neun Leuten), gilt sie auch fürs neue Gericht. Freie Ferientage: die Zahl der übrigen Ferientage.
function tagPers(h, date) {
  const zahl = (d) => { const e = entryFor(h, d), r = e && e.t === 'r' ? rez(e.r) : null; if (!r) return 0; const n = +h.pers[d] || (+e.n && !fuerMittag(e) ? +e.n : 0); return n && n !== defPers(r) ? n : 0; };
  const eig = zahl(date); if (eig) return eig;
  const f = (S.woche.frei || {})[date]; if (!/^Ferien/.test(f || '')) return 0;
  const c = {}; for (let i = -14; i <= 14; i++) { const d = addDays(date, i); if (i && S.woche.frei[d] === f) { const n = zahl(d); if (n) c[n] = (c[n] || 0) + 1; } }
  return +(Object.keys(c).sort((a, b) => c[b] - c[a])[0] || 0);
}
function openText(date, t, title, ph, val) {
  const save = (strict) => { const v = $('#txIn').value.trim(); if (!v) { if (strict) $('#txIn').focus(); else closeLayer(); return; } closeLayer(); setDay(date, { t, text: v.slice(0, 80) }, t === 'wunsch' ? 'Wunsch eingetragen – Claude plant ihn ein' : shortDate(date) + ': ' + v.slice(0, 40)); };
  sheet(title + ' · ' + shortDate(date), '<div><label for="txIn">' + (t === 'wunsch' ? 'Was wünscht ihr euch?' : 'Was gibt es?') + '</label><input class="txt" id="txIn" maxlength="80" placeholder="' + esc(ph) + '" value="' + esc(val || '') + '"></div>' +
    '<button class="btn primary" data-x="ok">Speichern</button>', (b) => { if (b.dataset.x === 'ok') save(true); });
  sheetEnter = save; const l = $('#layer'); const inner = l.onclick; l.onclick = (ev) => { if (ev.target.classList.contains('scrim')) return save(); inner(ev); };
  setTimeout(() => { const i = $('#txIn'); if (i) i.focus(); }, 50);
}
function openMove(from, rid, neu, back) {
  const h = H(); const startD = from && from > today() ? addDays(from, -3) : today();
  const uniq = []; for (let i = 0; uniq.length < 14 && i < 30; i++) { const d = addDays(startD, i); if (d < today() || d === from) continue; const e = entryFor(h, d); if (fixedDay(h, d, e)) continue; uniq.push(d); }
  const title = rid ? rez(rid).titel : 'Verschieben', ausListe = rid && !neu && offenList(h).includes(rid);
  sheet(title, '<p class="muted">Auf welchen Tag?' + (rid ? ' Ein geplantes Gericht dort kommt zu «Noch nicht eingeplant».' : from && from < today() ? ' Ein geplantes Gericht dort kommt zu «Noch nicht eingeplant».' : ' Ist der Tag belegt, wird getauscht.') + '</p><div class="days">' + uniq.map((d) => { const e = entryFor(h, d);
    return '<button class="dayb" data-x="to" data-d="' + d + '"><b>' + shortDate(d) + (pd(d).getMonth() !== pd(today()).getMonth() ? ' ' + MON[pd(d).getMonth()].slice(0, 3) : '') + '</b><span>' + esc(e ? entryTitle(e) : 'frei') + '</span></button>'; }).join('') + '</div>' + (ausListe ? '<button class="linkbtn" data-x="raus">Von der Liste nehmen</button>' : ''), (b) => {
    if (b.dataset.x === 'back') return back();
    if (b.dataset.x === 'raus') { closeLayer(); const v = '-' + today(); return commit([{ t: 'offen', r: rid, v }], title + ' von der Liste genommen', [{ t: 'offen', r: rid, v: h.offen[rid] ?? null, nur: v }]); }
    if (b.dataset.x !== 'to') return; closeLayer();
    const tp = rid && !(neu && neu.n) ? tagPers(H(), b.dataset.d) : 0;
    if (rid) setDay(b.dataset.d, Object.assign({ t: 'r', r: rid }, neu, tp && tp !== defPers(rez(rid)) ? { n: tp } : {}), rez(rid).titel + ' am ' + shortDate(b.dataset.d));
    else moveDay(from, b.dataset.d);
  }, back);
}
// ---------- Rezepte aussuchen: Kacheln → Liste → Vorschau ----------
const KATS = [['alltag', '🍽️', 'Alle am Tisch', 'Was die ganze Familie mag'], ['italien', '🍝', 'Bella Italia', 'Pasta, Risotto, Polenta'], ['meer', '🍋', 'Sonne & Meer', 'Griechisch bis provenzalisch'], ['schweiz', '🏔️', 'Hüttenzauber', 'Schweizer Lieblinge'],
  ['asien', '🥢', 'Wok & Nudelglück', 'Asiatisch, mild'], ['fiesta', '🌮', 'Fiesta', 'Mexiko bis Peru'], ['leicht', '🥗', 'Leicht & lebendig', 'Viel Gemüse, tut gut'], ['suppe', '🍲', 'Löffelglück', 'Suppen & Eintöpfe'],
  ['zwei', '🕯️', 'Kerzenlicht', 'Zu zweit, Kinder schlafen'], ['runde', '🎉', 'Grosse Runde', '3 bis 5 Familien']];
const ARTEN = ['Pasta', 'Reis & Korn', 'Suppe & Topf', 'Kartoffeln', 'Käse', 'Gemüse & Ei', 'Fisch', 'Fleisch', 'Teig & Brot', 'Salate & Kaltes', 'Süss', 'Weitere'];
// Saison: Monate, in denen die Hauptzutat bei uns reif ist; leer = passt das ganze Jahr
const saisonText = (m) => { const s = new Set(m); const a = m.find((x) => !s.has((x + 10) % 12 + 1)), z = m.find((x) => !s.has(x % 12 + 1)); return MON[a - 1].slice(0, 3) + '–' + MON[z - 1].slice(0, 3); };
const FILTER = [['da', 'Fast alles da', (x) => x.fehlt.length <= 2], ['fast', '≤ 20 Min', (x) => x.r.minuten && x.r.minuten <= 20], ['vegi', 'Vegi', (x) => x.r.vegi], ['saison', 'Jetzt Saison', (x) => x.sais === 1]];
function openPicker(date, start) { // date = null: stöbern, Tag erst am Schluss wählen
  const h = H(); const st = stats(h); const off = new Set(offenList(h)); const vm = new Map(); // Vorrat und Bestelltes zusammengezählt
  const add = (name, v) => { const k = kkey(name), p = vm.get(k);
    vm.set(k, !p ? v : p.menge == null || v.menge == null || !sameDim(p.einheit, v.einheit) ? { menge: null } : { menge: fromBase(toBase(p.menge, p.einheit)[0] + toBase(v.menge, v.einheit)[0], p.einheit), einheit: p.einheit }); };
  for (const v of h.vorrat.filter((x) => x.status !== 'leer').concat(h.einkauf.filter((x) => x.migros && (!date || !x.am || x.am <= date)))) add(v.name, v);
  for (let d = today(); date && d < date; d = addDays(d, 1)) { const r = dishFor(h, d); if (r && !isCooked(h, d, r.id)) for (const z of zutatenFor(h, d, r)) { const p = vm.get(kkey(z.name)); if (!z.immer && z.menge && p && p.menge != null && sameDim(p.einheit, z.einheit)) add(z.name, { menge: -z.menge, einheit: z.einheit }); } } // was frühere Tage brauchen, ist nicht mehr da
  const planned = {}; for (let i = -1; i < 30; i++) { const d = addDays(today(), i); const e = entryFor(h, d); if (e && e.t === 'r' && !planned[e.r]) planned[e.r] = d; }
  const hat = (z, f) => { const v = vm.get(kkey(z.name)); return v && (v.menge == null || z.menge == null || !sameDim(v.einheit, z.einheit) || toBase(v.menge, v.einheit)[0] >= toBase(z.menge * f, z.einheit)[0] - 1e-9); };
  const monat = pd(date || today()).getMonth() + 1;
  const byT = new Map(); // gleicher Titel nur einmal: die eingeordnete, zuletzt gekochte Fassung
  for (const [id, r] of Object.entries(S.woche.rezepte)) {
    const x = { id, r, s: st[id] || {}, fav: isFav(h, id, st), weg: urteil(h, id, st) === 'nie', sais: !r.saison.length ? 0 : r.saison.includes(monat) ? 1 : -1, fehlt: rezZutaten(h, r).filter((z) => !z.immer && !hat(z, (defPers(r) + defMit(r)) / r.portionen)).map((z) => z.name) };
    const k = norm(r.titel), p = byT.get(k); const rang = (y) => (y.r.kat.length ? '1' : '0') + (y.s.last || '');
    if (p) { if ((p.s.sterne || 0) > (x.s.sterne || 0)) x.s = Object.assign({}, x.s, { sterne: p.s.sterne }); }
    if (!p || rang(x) >= rang(p)) byT.set(k, x);
  }
  const all = [...byT.values()].sort((a, b) => (b.fav - a.fav) || a.r.titel.localeCompare(b.r.titel, 'de'));
  const inKat = { fav: (x) => x.fav && !x.weg, offen: (x) => off.has(x.id), alle: (x) => !x.weg, weg: (x) => x.weg }; for (const [k] of KATS) inKat[k] = (x) => !x.weg && x.r.kat.includes(k) && (k === 'zwei' || k === 'runde' || !x.r.kat.some((y) => y === 'zwei' || y === 'runde'));
  const name = (k) => k === 'fav' ? 'Lieblinge' : k === 'offen' ? 'Noch nicht eingeplant' : k === 'alle' ? 'Alle Rezepte' : k === 'weg' ? 'Nicht mehr' : KATS.find((y) => y[0] === k)[2];
  const titel = date ? 'Was gibts am ' + shortDate(date) + '?' : 'Rezepte'; const fs = new Set(); let g = null, q = '', y = 0;
  const row = (x) => '<button class="r rowbtn" data-x="show" data-r="' + esc(x.id) + '">' + bild(x.r, 1) + '<span class="nm pl"><b>' + (x.fav ? '<i class="hrt" aria-label="Liebling">♥</i> ' : '') + esc(x.r.titel) + '</b><span>' +
    esc([x.r.zeit, x.sais === 1 ? 'jetzt Saison' : x.sais < 0 ? 'Saison ' + saisonText(x.r.saison) : '', planned[x.id] ? 'geplant ' + shortDate(planned[x.id]) : '', !x.fehlt.length ? 'alles da' : x.fehlt.length <= 2 ? 'fehlt ' + x.fehlt.join(', ') : x.r.untertitel].filter(Boolean).join(' · ')) + '</span></span></button>';
  const none = (t) => '<p class="empty">' + t + '</p>';
  const results = () => { const ws = norm(q).split(' ').filter(Boolean); const find = (v) => all.filter((x) => { if (x.weg) return false; const t = ' ' + norm(x.r.titel + ' ' + x.r.untertitel + ' ' + x.r.zutaten.map((z) => z.name).join(' ')); return ws.every((w) => t.includes(v + w)); });
    let l = find(' '); if (!l.length) l = find(''); if (!l.length) { const lax = (t) => norm(t).replace(/([gkt])h/g, '$1').replace(/(.)\1+/g, '$1'); const wl = norm(q).split(' ').filter(Boolean).map((w) => [lax(w), lax(synonym(w) || w)]); // «Spagetti», «Risoto», «Zucchini»
      l = all.filter((x) => { if (x.weg) return false; const t = lax(x.r.titel + ' ' + x.r.untertitel + ' ' + x.r.zutaten.map((z) => z.name).join(' ')); return wl.every((w) => w.some((y) => t.includes(y))); }); } const tt = (x) => ws.every((w) => (' ' + norm(x.r.titel)).includes(' ' + w)); l.sort((a, b) => tt(b) - tt(a)); // zuerst Wortanfang: «Lauch» findet nicht «Knoblauch»
    return l.length ? '<div class="list">' + l.map(row).join('') + '</div>' : none('Nichts gefunden für «' + esc(q) + '».'); };
  const tile = (k, em, l, sub) => { const n = all.filter(inKat[k]).length; return n || k === 'fav' ? '<button class="tile" data-x="g" data-g="' + k + '"><i aria-hidden="true">' + em + '</i><b>' + l + '</b><span>' + sub + '</span></button>' : ''; };
  const act = (b) => { const x = b.dataset.x;
    if (x === 'back') return home();
    if (x === 'wurf') return wurf();
    if (x === 'g') { g = b.dataset.g; fs.clear(); y = 0; return list(); }
    if (x === 'f0') { fs.clear(); return list(); }
    if (x === 'f') { const f = b.dataset.f; if (fs.has(f)) fs.delete(f); else fs.add(f); y = 0; return list(); }
    if (x === 'show') { y = $('#layer .sheet').scrollTop; return show(b.dataset.r); } };
  const gesehen = new Set(), vor = addDays(today(), -14);
  const wurf = () => { // zufällig: passt zur Saison, unter einer Stunde, nicht geplant und nicht eben erst gekocht; Lieblinge und fast Vollständiges öfter
    const pool = all.filter((x) => !x.weg && x.sais >= 0 && x.r.minuten <= 60 && x.r.art !== 'Süss' && x.r.kat.length && !x.r.kat.some((k) => k === 'zwei' || k === 'runde') && !planned[x.id] && !((x.s.last || '') >= vor));
    let l = pool.filter((x) => !gesehen.has(x.id)); if (!l.length) { gesehen.clear(); l = pool; } if (!l.length) return toast('Gerade keine Idee');
    const gew = (x) => 1 + (x.fav ? 2 : 0) + (x.fehlt.length <= 2 ? 2 : 0); let z = Math.random() * l.reduce((n, x) => n + gew(x), 0); const x = l.find((y) => (z -= gew(y)) < 0) || l[l.length - 1];
    gesehen.add(x.id); g = 'wurf'; show(x.id); };
  const home = () => {
    g = null; const tiles = () => '<div class="tiles">' + tile('fav', '❤️', 'Lieblinge', 'Eure besten Znacht') + '<button class="tile" data-x="wurf"><i aria-hidden="true">🎲</i><b>Überrasch mich</b><span>Eine Idee, bitte</span></button>' + (off.size ? tile('offen', '📌', 'Noch nicht eingeplant', 'Wartet auf einen Tag') : '') + KATS.map((k) => tile(...k)).join('') + '</div><button class="linkbtn" data-x="g" data-g="alle">Alle ' + all.filter(inKat.alle).length + ' Rezepte</button>' + (all.some(inKat.weg) ? '<button class="linkbtn" data-x="g" data-g="weg">Nicht mehr (' + all.filter(inKat.weg).length + ')</button>' : '');
    sheet(titel, '<input class="txt" id="pkQ" placeholder="Gericht oder Zutat suchen" value="' + esc(q) + '" autocomplete="off" enterkeyhint="search"><div id="pkB" class="pkb">' + (q.trim() ? results() : tiles()) + '</div>', act);
    $('#layer .sheet').classList.add('tall'); const inp = $('#pkQ'); inp.oninput = () => { q = inp.value; $('#pkB').innerHTML = q.trim() ? results() : tiles(); };
  };
  const list = () => {
    q = ''; const base = all.filter(inKat[g]); const l = base.filter((x) => FILTER.every(([k, , ok]) => !fs.has(k) || ok(x)));
    const chips = FILTER.filter(([k, , ok]) => fs.has(k) || base.some(ok)).map(([k, lab]) => '<button data-x="f" data-f="' + k + '" aria-pressed="' + fs.has(k) + '">' + lab + '</button>').join('');
    const jetzt = (x) => x.sais >= 0 || g === 'offen' || g === 'weg'; // ausserhalb der Saison: nicht versteckt, aber ganz unten
    const gr = ARTEN.map((a) => [a, l.filter((x) => x.r.art === a && jetzt(x))]).concat([['Gerade nicht Saison', l.filter((x) => !jetzt(x))]]).filter((e) => e[1].length);
    sheet(name(g), '<div class="seg">' + chips + '</div><div class="pkb">' + (gr.length ? gr.map(([a, xs]) => '<div class="grp">' + a + '</div><div class="list">' + xs.map(row).join('') + '</div>').join('')
      : none(base.length ? 'Kein Rezept passt zu allen Filtern.</p><button class="linkbtn" data-x="f0">Filter zurücksetzen</button><p hidden>' : g === 'weg' ? 'Hier ist nichts.' : 'Noch keine Lieblinge. Was ihr als «Liebling» bewertet, kommt hierher.')) + '</div>', act, home);
    const s = $('#layer .sheet'); s.classList.add('tall'); s.scrollTop = y;
  };
  const show = (id, n0, m0) => {
    const r = rez(id); const viele = r.kat.includes('runde'); let n = (date && tagPers(H(), date)) || defPers(r), mi = defMit(r); if (n0) { n = n0; mi = m0; } const back = () => (g && g !== 'wurf' ? list() : home());
    const zl = () => rezZutaten(H(), r).map((z) => { const f = (n + mi) / r.portionen; const m = z.menge == null ? null : f === 1 && !z.rund ? z.menge : niceRound(z.menge * f, z.einheit, z.menge % 1 !== 0);
      return '<div class="r"><div class="nm"><b>' + esc(z.name) + '</b>' + (z.info ? '<span>' + esc(z.info) + '</span>' : '') + '</div><span class="qty">' + esc(fmtQty(m, z.einheit)) + '</span>' + (z.immer ? '' : hat(z, f) ? '<span class="ok" role="img" aria-label="da">' + ICON.check + '</span>' : '<span class="ok"></span>') + '</div>'; }).join('');
    const pl = () => n + (viele ? ' · ' + Math.round(n / 3) + ' Familien' : '');
    sheet(r.titel, bild(r) + '<p class="muted">' + esc(r.untertitel) + '</p><div class="chips">' + [r.zeit, r.methode, r.vegi ? 'Vegi' : '', r.rest === true ? 'gut für Reste' : r.rest === false ? 'frisch am besten' : '', r.saison.length ? 'Saison ' + saisonText(r.saison) : '', r.frei ? 'freie Kombination' : ''].filter(Boolean).map((c) => '<span class="chip">' + esc(c) + '</span>').join('') + '</div>' +
      '<div class="persbox">' + zahlRow(viele ? 'Portionen' : 'Znacht', pl(), 'data-x="n"', 'pvN') + (viele ? '' : zahlRow(date ? mitLabel(date) : 'Für den Mittag danach', mi, 'data-x="mi"', 'pvM')) + '</div>' +
      '<div class="ing" id="pvZ">' + zl() + '</div>' + steamerHtml(r) + '<ol class="steps">' + r.schritte.map((s) => '<li><span>' + esc(stepText(s)) + '</span></li>').join('') + '</ol>' + extraHtml(H(), r, null, r.portionen) +
      '<div id="pvU">' + urteilSeg(urteil(H(), id), 'data-x') + '</div>' +
      '<a class="linkbtn" target="_blank" rel="noopener" href="https://www.google.com/search?q=' + encodeURIComponent(r.titel + ' Rezept') + '">Im Web vergleichen</a>' +
      '<div class="stick"><button class="btn primary" data-x="ok">' + (date ? 'Am ' + shortDate(date) + ' kochen' : 'Tag wählen') + '</button>' + (g === 'wurf' ? '<button class="btn line" data-x="wurf">🎲 Andere Idee</button>' : '') + '</div>', (b) => {
      const x = b.dataset.x;
      if (x === 'back') return back();
      if (x === 'wurf') return wurf();
      if (x === 'n') { n = Math.max(1, Math.min(30, n + +b.dataset.d * (viele ? 3 : 1))); $('#pvN').textContent = pl(); $('#pvZ').innerHTML = zl(); return; }
      if (x === 'mi') { mi = Math.max(0, Math.min(20, mi + +b.dataset.d)); $('#pvM').textContent = mi; $('#pvZ').innerHTML = zl(); return; }
      if (x === 'urteil') { setUrteil(id, b.dataset.v); const u = urteil(H(), id); const a = all.find((e) => e.id === id); if (a) { a.fav = u === 'lieb'; a.weg = u === 'nie'; } $('#pvU').innerHTML = urteilSeg(u, 'data-x'); return; }
      const e = { t: 'r', r: id }; if (n !== defPers(r)) e.n = n; if (mi !== defMit(r)) e.mit = mi;
      if (!date) return openMove(null, id, e, () => { show(id, n, mi); }); closeLayer(); setDay(date, e, r.titel + ' am ' + shortDate(date));
    }, back);
    $('#layer .sheet').classList.add('tall');
  };
  if (start) { g = start; list(); } else home();
}

// ---------- Kochmodus ----------
let wakeLock = null, cookRedraw = null, cookKey = null, wantLock = false;
async function lockScreen() { wantLock = true; try { if ('wakeLock' in navigator && !wakeLock && document.visibilityState === 'visible') { const wl = await navigator.wakeLock.request('screen'); if (!wantLock) { wl.release().catch(() => {}); return; } wakeLock = wl; wakeLock.addEventListener('release', () => { wakeLock = null; }); if (cookRedraw) cookRedraw(); } } catch (e) { wakeLock = null; } }
function unlockScreen() { wantLock = false; if (wakeLock) { wakeLock.release().catch(() => {}); wakeLock = null; } }
function stepText(s) { return (typeof s === 'string' ? s : s ? s.text : '').replace(/(\d) (Min|Std|Sek|g|kg|dl|l|cm|mm|EL|TL|°C|Stk)\b/g, '$1\u00a0$2').replace(/(\d) °C/g, '$1\u00a0°C'); }
const STEPSTOP = new Set(['best', 'packung', 'oder', 'kleine', 'kleiner', 'grosse', 'grosser', 'frische', 'gekochte', 'gehackte', 'passierte', 'neuen', 'gleich', 'einfrieren', 'servieren', 'stangen', 'scheiben', 'nature', 'migros', 'alnatura', 'optigal', 'pelican', 'longobardi', 'bronzo', 'sole', 'fein', 'braun', 'atlantisch', 'tiefkuhler', 'annas', 'anna', 'fertig', 'assortiert']);
const STEPALIAS = { knoblauchzehen: ['knoblauch'], knoblauchzehe: ['knoblauch'], zichoriensalat: ['zichorie'], butternut: ['kurbis'], dorsch: ['dorsch', 'fisch'], luganighe: ['wurst'], kabiswurst: ['wurst'], bratwurste: ['wurst', 'wurste'], raclette: ['raclette', 'kase'], lorbeerblatt: ['lorbeer'], parmesan: ['parmesan', 'parmigiano'], parmigiano: ['parmesan'], rindshackfleisch: ['hack', 'hackfleisch'], milchdrink: ['milch'], kalbsbratkugeli: ['kugeli'], bratkugeli: ['kugeli'], risottoreis: ['reis'], langkornreis: ['reis'], basmatireis: ['reis'], lachsfilets: ['lachs', 'fisch'], lachsfilet: ['lachs', 'fisch'], dorschfilets: ['dorsch', 'fisch'], pouletschnitzel: ['poulet'], pouletbrust: ['poulet'], pouletschenkel: ['poulet'], kidneybohnen: ['bohnen'], raclettekase: ['raclette', 'kase'], lasagneblatter: ['lasagne', 'blatter'], eier: ['ei', 'eier', 'spiegeleier'], pizzateig: ['teig'], halbrahm: ['rahm'], saucenhalbrahm: ['rahm'], kalbsgeschnetzeltes: ['fleisch', 'geschnetzeltes'], reibkase: ['kase'], blattspinat: ['spinat'], erbsli: ['erbsli', 'erbsen'] };
function stepZutaten(s, zs) { // Zutaten, die in diesem Schritt vorkommen
  if (s && typeof s === 'object' && Array.isArray(s.z)) return s.z.map((i) => zs[i]).filter(Boolean);
  const words = norm(stepText(s)).replace(/[^a-z0-9 ]/g, ' ').split(' ').filter(Boolean);
  const hit = (w) => [w, ...(STEPALIAS[w] || [])].some((k) => words.some((t) => k.length <= 3 ? t === k : t.startsWith(k.slice(0, Math.max(k.length >= 5 ? 5 : 4, k.length - 2))) || (t.length >= 5 && k.endsWith(t))));
  return zs.filter((z) => norm(String(z.statt || z.name).split(/[:.]/)[0]).replace(/[^a-z0-9 ]/g, ' ').split(' ').filter((w) => (w.length >= 4 || STEPALIAS[w]) && !STEPSTOP.has(w)).some(hit));
}
function openCook(date, r) {
  const pers = gesamt(H(), date, r); let zs = zutatenFor(H(), date, r), offen = null; // offen: Zutat, deren Menge gerade angepasst wird
  const steps = r.schritte, ck = ekey(date, r.id); S.cookI = S.cookI || ls.get('cookI', null); let i = S.cookI && S.cookI[0] === ck && S.cookI[1] < steps.length ? S.cookI[1] : 0, lastNav = 0; let showZ = !steps.length;
  const zrow = (z) => { const nm = '<b>' + esc(z.name) + (z.statt ? ' <small>statt ' + esc(z.statt) + '</small>' : z.dazu ? ' <small>zusätzlich</small>' : '') + (z.info ? ' <small>' + esc(z.info) + '</small>' : '') + '</b>'; const q = esc(z.menge === 0 ? 'weglassen' : fmtQty(z.menge, z.einheit) || (z.immer ? 'immer da' : ''));
    if (z.immer || z.menge == null) return '<div>' + nm + '<span>' + q + '</span></div>';
    return offen === z.zk ? '<div class="off">' + nm + '<span class="stepper"><button data-c="m" data-d="-1" aria-label="' + esc(z.name) + ' weniger">−</button><span>' + q + '</span><button data-c="m" data-d="1" aria-label="' + esc(z.name) + ' mehr">+</button><button data-c="mok" aria-label="Fertig">' + ICON.check + '</button></span></div>'
      : '<button data-c="mz" data-k="' + esc(z.zk) + '" aria-label="' + esc(z.name) + ', ' + q + ', Menge ändern">' + nm + '<span' + (z.ang ? ' class="ang"' : '') + '>' + q + '</span></button>'; };
  const draw = () => {
    zs = zutatenFor(H(), date, r); const old = $('#layer .body'); const top = old ? old.scrollTop : 0;
    const last = i >= steps.length - 1; const sz = stepZutaten(steps[i], zs.filter((z) => !z.dazu)).concat(i === 0 ? zs.filter((z) => z.dazu) : []); // Zusätzliches steht beim ersten Schritt
    $('#layer').innerHTML = '<div class="cook" role="dialog" aria-modal="true" aria-label="Kochmodus: ' + esc(r.titel) + '">' +
      '<div class="bar"><button class="iconbtn" data-c="close" aria-label="Kochmodus schliessen">' + ICON.x + '</button><div class="info">' + esc(r.titel) + '</div>' +
      (steps.length ? '<button class="btn line small" data-c="zut" aria-pressed="' + showZ + '">' + (showZ ? 'Schritte' : 'Alle Zutaten') + '</button>' : '') + '</div>' +
      '<div class="prog" aria-hidden="true">' + steps.map((_, k) => '<i class="' + (k <= i ? 'on' : '') + '"></i>').join('') + '</div>' +
      '<div class="body" aria-live="polite">' + (showZ ? '<div class="num">Alle Zutaten · ' + pers + ' Portionen</div><div class="zl">' + zs.map(zrow).join('') + '</div>' + steamerHtml(r) + extraHtml(H(), r, null, pers)
        : '<div class="num">Schritt ' + (i + 1) + ' von ' + steps.length + ' · ' + pers + ' Portionen</div>' +
          (sz.length ? '<div class="zl step-z">' + sz.map(zrow).join('') + '</div>' : '') +
          '<p class="step">' + esc(stepText(steps[i])) + '</p>' + (MENGE_IM_TEXT.test(stepText(steps[i])) ? persNote(r, pers, zs) : '') + (i === 0 ? steamerHtml(r) + extraHtml(H(), r, null, pers) : '')) + '</div>' +
      (i === 0 && !showZ ? '<div class="wl">' + ICON.sun + (wakeLock ? 'Bildschirm bleibt an · wischen zum Blättern' : 'Wischen zum Blättern') + '</div>' : '') +
      '<div class="nav"><button class="btn back" data-c="back" ' + (i === 0 ? 'disabled' : '') + '>Zurück</button>' +
      (last && !showZ ? (date <= today() && !isCooked(H(), date, r.id) ? '<button class="btn next" data-c="fertig">Fertig gekocht</button>' : '<button class="btn next" data-c="close">Schliessen</button>') : '<button class="btn next" data-c="next">Weiter</button>') + '</div></div>';
    if (top && offen) $('#layer .body').scrollTop = top;
  };
  const go = (d) => { if (Date.now() - lastNav < 250) return; lastNav = Date.now(); const ni = i + d; if (ni >= 0 && ni < steps.length) { i = ni; S.cookI = [ck, i]; ls.set('cookI', S.cookI); showZ = false; offen = null; draw(); } };
  const close = () => { closeLayer(); if (S.tab !== 'einkauf') unlockScreen(); };
  cookKey = (e) => { if (e.key === 'Escape') close(); else if (e.key === 'ArrowRight') go(1); else if (e.key === 'ArrowLeft') go(-1); };
  draw(); focusSheet(); cookRedraw = draw; lockScreen(); document.addEventListener('keydown', cookKey);
  setLayerHandler((e) => {
    const b = e.target.closest('[data-c]'); if (!b) return;
    const c = b.dataset.c;
    if (c === 'close') { if (b.classList.contains('next') && Date.now() - lastNav < 900) return; if (b.classList.contains('next')) { S.cookI = null; ls.set('cookI', null); } return close(); }
    if (c === 'zut') { showZ = !showZ; offen = null; draw(); }
    if (c === 'mz' && Date.now() - lastNav > 400) { offen = b.dataset.k; draw(); }
    if (c === 'mok') { offen = null; lastNav = Date.now(); draw(); }
    if (c === 'm') { const h = H(); const z = zutatenFor(h, date, r).find((x) => x.zk === offen); if (!z) return; const dir = +b.dataset.d; commit([mengeOp(h, date, r, z, Math.max(0, r3(z.menge + dir * mStep(z.menge, z.einheit, dir))), z.einheit)[0]]); draw(); }
    if (c === 'next') { if (showZ && steps.length) { showZ = false; offen = null; lastNav = Date.now(); draw(); return; } go(1); } // aus «Alle Zutaten» zurück zum Schritt, nicht weiter
    if (c === 'fertig' && Date.now() - lastNav >= 900) { S.cookI = null; ls.set('cookI', null); close(); $('#main').scrollTop = 0; gekocht(date, r); return; }
    if (c === 'back') go(-1);
  });
  const layer = $('#layer'); let tx = 0, ty = 0;
  layer.ontouchstart = (e) => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; };
  layer.ontouchend = (e) => { const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty; if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1); };
}

// ---------- Aktionen ----------
function addEinkauf(name, menge, einheit) {
  name = String(name).trim(); if (!name) return;
  const kn = KATALOG.find((x) => norm(x.n) === norm(name)); name = kn ? kn.n : name[0].toUpperCase() + name.slice(1);
  const h = H();
  const item = { id: uid(), name, menge: menge ?? null, einheit: einheit || '', kat: katFor(h, name) }; const ex = findByName(h.einkauf.filter((x) => !x.migros), name);
  commit([{ t: 'ek.add', item }], name + ' auf der Liste' + (menge && ex ? (ex.menge == null || sameDim(ex.einheit, einheit) ? ' · ' + fmtQty(menge, einheit) + ' dazu' : ': jetzt ' + fmtQty(menge, einheit) + ' statt ' + fmtQty(ex.menge, ex.einheit)) : ''), [addUndo(h, item)]);
}
// Die zehn meistgebrauchten Artikel unter der Liste. Sie bleiben fest, bis man den Reiter neu öffnet –
// so rutscht kein Vorschlag unter dem Finger weg; Angetipptes bekommt ein Häkchen.
let sg = null;
function sgHtml(h) {
  if (!sg) sg = Object.values(h.lernen).filter((l) => l && l.n && l.c > 0 && !UNSAUBER.test(l.n) && !onList(h, l.n) && !kommt(h, l.n).length).sort((a, b) => b.c - a.c).slice(0, 10).map((l) => l.n);
  return '<div id="sgBelow" class="sugg">' + sg.map((n) => { const on = onList(h, n);
    return '<button data-act="addsugg" data-n="' + esc(n) + '"' + (on ? ' class="on" aria-label="' + esc(n) + ' steht auf der Liste">' + ICON.check : '>') + esc(n) + '</button>'; }).join('') + '</div>';
}
// Kauf: erst in den Vorrat buchen (nur solange der Artikel noch auf der Liste ist), dann von der Liste nehmen.
// Rückgängig nimmt genau das zurück, was gebucht wurde (h.kauft).
function kaufOps(h, it, lieferung) {
  const v = matchVorrat(h, it.name); const kid = uid();
  const neu = { id: uid(), name: it.name, ort: ortFor(h, it.name, it.kat), menge: it.menge ?? null, einheit: it.einheit || '', status: 'da', seit: today() };
  return [[{ id: kid, t: 'vr.kauf', ekId: it.id, migros: !!(lieferung && it.migros), itemId: v ? v.id : null, name: it.name, m: it.menge ?? null, e: it.einheit || '', seit: today(), neu }, { t: 'ek.del', itemId: it.id, ref: kid }],
    [{ t: 'ek.put', ref: kid, item: clone(it) }, { t: 'vr.unkauf', ref: kid }]];
}
// Im Laden: Angetipptes bleibt durchgestrichen stehen und wird erst nach 3 s Ruhe gemeinsam in den Vorrat gelegt –
// so rutscht keine Zeile unter dem Finger weg.
const buying = new Set(); let buyTimer = null;
function toggleKauf(id) {
  hideToast(); // ein älteres «Rückgängig» gehört nicht zu diesem Häkchen
  if (buying.has(id)) buying.delete(id); else buying.add(id);
  ls.set('buying', [...buying]); clearTimeout(buyTimer); if (buying.size) buyTimer = setTimeout(() => flushBuying(), 3000);
  render();
}
function flushBuying(silent) {
  clearTimeout(buyTimer); if (!buying.size) return;
  const h = H(); let ops = [], undo = [], names = [];
  for (const id of buying) { const it = h.einkauf.find((x) => x.id === id); if (!it) continue; const [o, u] = kaufOps(h, it); for (const op of o) applyOp(h, op); ops = ops.concat(o); undo = u.concat(undo); names.push(it.name); }
  buying.clear(); ls.set('buying', []); if (!ops.length) { render(); return; }
  lastAct = Date.now(); lastKey = 'kaufen|';
  commit(ops, silent ? null : names.length === 1 ? 'Im Vorrat: ' + names[0] : names.length + ' Sachen im Vorrat', undo);
}
// Online selbst bestellt: Liste (oder Teile davon) als «kommt mit der Lieferung» markieren
function openBestellt() {
  flushBuying(); const off = new Set(); let am = addDays(today(), 1);
  const ids = new Set(H().einkauf.filter((x) => !x.migros).map((x) => x.id)); const ek = () => H().einkauf.filter((x) => !x.migros && ids.has(x.id)); // nur, was man hier auch gesehen hat
  const body = () => '<div class="list">' + ek().map((it) => { const o = off.has(it.id); return '<button class="r rowbtn" data-x="t" data-id="' + esc(it.id) + '" aria-pressed="' + !o + '"><span class="chk"><i class="' + (o ? '' : 'on') + '"></i></span><span class="nm"><b>' + esc(it.name) + '</b><span>' + (o ? 'kaufen wir selbst' : esc(fmtQty(it.menge, it.einheit))) + '</span></span></button>'; }).join('') + '</div>' +
    '<label>Wann kommt es?</label>' + tagSeg(am) +
    '<div class="stick"><button class="btn primary" data-x="ok"' + (ek().some((x) => !off.has(x.id)) ? '' : ' disabled') + '>' + ek().filter((x) => !off.has(x.id)).length + ' bestellt, Lieferung ' + liefTag(am) + '</button></div>';
  sheet('Online bestellt', '<p class="muted">Was ihr doch selbst kauft, antippen.</p><div id="obB" class="pkb">' + body() + '</div>', (b) => {
    const x = b.dataset.x;
    if (x === 't') { if (off.has(b.dataset.id)) off.delete(b.dataset.id); else off.add(b.dataset.id); $('#obB').innerHTML = body(); return; }
    if (x === 'd') { am = b.dataset.d; $('#obB').innerHTML = body(); return; }
    const l = ek().filter((y) => !off.has(y.id)); if (!l.length) return; closeLayer();
    commit(l.map((y) => ({ t: 'ek.set', itemId: y.id, item: y, patch: { migros: true, am } })), l.length + ' Sachen kommen ' + liefTag(am), l.map((y) => ({ t: 'ek.set', itemId: y.id, patch: { migros: false, am: y.am || null } })));
  });
}
const tagSeg = (am) => '<div class="seg">' + [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const d = addDays(today(), i); return '<button data-x="d" data-d="' + d + '" aria-pressed="' + (am === d) + '">' + (i ? shortDate(d) : 'heute') + '</button>'; }).join('') + '</div>';
function openLiefTag(am) {
  sheet('Lieferung verschoben?', '<p class="muted">Neuen Liefertag antippen.</p>' + tagSeg(am), (b) => {
    const l = H().einkauf.filter((x) => x.migros && (x.am || '') === am); const neu = b.dataset.d; closeLayer(); if (!l.length || neu === am) return;
    commit(l.map((x) => ({ t: 'ek.set', itemId: x.id, patch: { am: neu } })), 'Lieferung kommt ' + liefTag(neu), l.map((x) => ({ t: 'ek.set', itemId: x.id, patch: { am: am || null } })));
  });
}
// Bestelltes doch auf die Liste: steht der Name schon dort, wird daraus keine zweite Zeile
function selbstOps(h, it) {
  const ex = findByName(h.einkauf.filter((x) => !x.migros), it.name);
  if (!ex) return [[{ t: 'ek.set', itemId: it.id, patch: { migros: false } }], [{ t: 'ek.set', itemId: it.id, patch: { migros: true } }]];
  const p = it.menge == null ? {} : ex.menge != null && sameDim(ex.einheit, it.einheit) ? { menge: r3(fromBase(toBase(ex.menge, ex.einheit)[0] + toBase(it.menge, it.einheit)[0], ex.einheit)), einheit: ex.einheit } : { menge: it.menge, einheit: it.einheit };
  return [[{ t: 'ek.del', itemId: it.id }, { t: 'ek.set', itemId: ex.id, patch: p }], [{ t: 'ek.put', item: clone(it) }, { t: 'ek.set', itemId: ex.id, patch: { menge: ex.menge ?? null, einheit: ex.einheit || '' } }]];
}
function liefHtml(h) { // Bestelltes: eine Zeile pro Lieferung, alles Weitere im Blatt
  const g = {}; for (const x of h.einkauf) if (x.migros) g[x.am || ''] = (g[x.am || ''] || 0) + 1;
  return Object.keys(g).sort().map((am) => '<button class="liefz' + (am <= today() ? ' da' : '') + '" data-act="lieferung" data-am="' + am + '"><span><b>Lieferung ' + (!am ? '' : am === today() ? 'heute' : shortDate(am)) + '</b> · ' + g[am] + ' Artikel' + (am && am < today() ? ' · schon da?' : '') + '</span>' + ICON.right + '</button>').join('');
}
function openLieferung(am, danach) {
  const off = new Set(); let frueh = am > today();
  const draw = () => {
    const items = H().einkauf.filter((x) => x.migros && (x.am || '') === am);
    if (!items.length) { closeLayer(); return; }
    const n = items.filter((x) => !off.has(x.id)).length;
    const sh = $('#layer .sheet'), top = sh ? sh.scrollTop : 0;
    const html = '<div class="shead"><h3 id="shT">Lieferung ' + (am ? shortDate(am) + ' ' : '') + (frueh ? '' : 'auspacken') + '</h3><button class="iconbtn" data-l="cancel" aria-label="Schliessen">' + ICON.x + '</button></div>' +
      (frueh ? '' : '<p class="muted">Was nicht gekommen ist, antippen. Es kommt auf die Einkaufsliste.</p>') + (S.sync === 'busy' ? '<p class="muted small">Wird mit dem anderen Handy abgeglichen…</p>' : '') +
      '<div class="list">' + items.map((it) => { const o = off.has(it.id), nm = '<span class="nm' + (frueh ? ' pl' : '') + '"><b class="' + (o ? 'gone' : '') + '">' + esc(it.name) + '</b>' + (o ? '<span>nicht gekommen</span>' : '') + '</span>';
        return '<div class="r">' + (frueh ? nm : '<button class="hit" data-l="' + esc(it.id) + '" aria-pressed="' + !o + '"><span class="chk"><i class="' + (o ? '' : 'on') + '"></i></span>' + nm + '</button>') +
          '<button class="q" data-l="menge" data-id="' + esc(it.id) + '" aria-label="' + esc(it.name) + ' bearbeiten">' + (it.menge != null ? esc(fmtQty(it.menge, it.einheit)) : 'Menge') + '</button></div>'; }).join('') + '</div>' +
      '<button class="linkbtn" data-l="tag">Liefertag ändern</button>' +
      '<div class="stick"><button class="btn ' + (frueh ? 'line' : 'primary') + ' nowrap" data-l="ok">' + (frueh ? 'Ist schon da' : n + ' in den Vorrat') + '</button></div>';
    if (sh && lieferRedraw) { sh.innerHTML = html; sh.scrollTop = top; } else $('#layer').innerHTML = '<div class="scrim"><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="shT">' + html + '</div></div>';
  };
  lieferRedraw = null; draw(); lieferRedraw = draw; if (!demo()) syncNow(); // frisch abgleichen: hat das andere Handy schon ausgepackt?
  setLayerHandler((e) => {
    const b = e.target.closest('[data-l]');
    if (!b) { if (e.target.classList.contains('scrim')) closeLayer(); return; }
    const v = b.dataset.l;
    if (v === 'cancel') return closeLayer();
    if (v === 'tag') { closeLayer(); return openLiefTag(am); }
    if (v === 'menge') { closeLayer(); return openEdit('ek', b.dataset.id); }
    if (v === 'ok') {
      if (frueh) { frueh = false; return draw(); }
      closeLayer();
      const h = H(); let ops = [], undo = [], n = 0, k = 0;
      for (const cur of h.einkauf.filter((x) => x.migros && (x.am || '') === am)) {
        if (off.has(cur.id)) { const [o, u] = selbstOps(h, cur); ops = ops.concat(o); undo = u.concat(undo); k++; continue; }
        const [o, u] = kaufOps(h, cur, true); for (const op of o) applyOp(h, op); ops = ops.concat(o); undo = u.concat(undo); n++;
      }
      commit(ops, n + ' im Vorrat' + (k ? ', ' + k + ' auf der Liste' : ''), undo);
      if (danach) danach();
      return;
    }
    if (off.has(v)) off.delete(v); else off.add(v);
    draw();
  });
}
// ---------- Sync mit GitHub ----------
let syncTimer = null, syncing = false, wocheEtag = ls.get('wocheEtag', null), hhEtag = null;
function scheduleSync(ms = 900) { clearTimeout(syncTimer); syncTimer = setTimeout(syncNow, ms); }
function b64dec(s) { const bin = atob(s.replace(/\n/g, '')); const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0)); return new TextDecoder().decode(bytes); }
function b64enc(str) { const bytes = new TextEncoder().encode(str); let bin = ''; for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(bin); }
function gh(path, opt = {}) {
  const { owner, repo, token } = S.cfg;
  const headers = Object.assign({ Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json' }, opt.headers || {});
  const ac = new AbortController(), to = setTimeout(() => ac.abort(), 20000);
  return fetch('https://api.github.com/repos/' + encodeURIComponent(owner) + '/' + encodeURIComponent(repo) + path, Object.assign({}, opt, { headers, cache: 'no-store', signal: ac.signal })).catch(() => { throw new Error('Keine Verbindung zu GitHub – Änderungen bleiben gespeichert und gehen später raus.'); }).finally(() => clearTimeout(to));
}
function httpErr(st) { return new Error(st === 401 ? 'Der Zugangsschlüssel stimmt nicht (vielleicht abgelaufen).' : st === 403 ? 'Der Zugangsschlüssel darf das Daten-Repo nicht ändern.' : st === 404 ? 'Daten nicht gefunden – Repo prüfen oder Schlüssel ohne Zugriff.' : 'GitHub antwortet nicht richtig (' + st + ').'); }
async function getJson(path, etag, raw) { // raw: woche.json direkt (auch über 1 MB); haushalt.json mit sha zum Zurückschreiben
  const hd = raw ? { Accept: 'application/vnd.github.raw+json' } : {}; if (etag) hd['If-None-Match'] = etag;
  const r = await gh('/contents/' + path, { headers: hd });
  if (r.status === 304) return { notModified: true };
  if (r.status === 404) return { missing: true };
  if (!r.ok) throw httpErr(r.status);
  const j = raw ? null : await r.json(); let data;
  try { data = JSON.parse(raw ? await r.text() : b64dec(j.content)); } catch (e) { throw new Error(path + ' ist beschädigt – Claude soll die Datei prüfen.'); }
  return { data, sha: j && j.sha, etag: r.headers.get('ETag') };
}
function setSync(s, msg) { S.sync = s; S.syncMsg = msg || ''; const el = $('#sync'); if (el) el.innerHTML = syncHtml(); }
async function syncNow() {
  if (demo()) {
    if (S.pending.length) { const h = H(); S.remote = { data: h, sha: null }; S.pending = []; ls.set('pending', []); ls.set('demoState', h); ls.set('demoVer', DEMO_VER); }
    setSync('demo'); return;
  }
  if (syncing) { scheduleSync(1500); return; }
  if (!navigator.onLine) { setSync('off', 'offline'); return; }
  syncing = true; setSync('busy');
  let wocheErr = '';
  try {
    if (!S.repoOk) { const r = await gh(''); if (!r.ok) throw httpErr(r.status); S.repoOk = true; }
    // 1. Wochenmenü (schreibt Claude) – ein Fehler hier stoppt das Speichern nicht
    try {
      const w = await getJson('woche.json', S.woche ? wocheEtag : null, true);
      if (w.data) {
        S.woche = normWoche(w.data); S.wocheMissing = false; wocheEtag = w.etag; ls.set('wocheEtag', ls.set('woche', S.woche) ? wocheEtag : null); S.dirtyRender = true;
      } else if (w.missing) { S.wocheMissing = true; S.dirtyRender = true; }
    } catch (e) { wocheErr = e instanceof TypeError ? 'Keine Verbindung' : 'Wochenmenü: ' + (e.message || 'Fehler'); }
    // 2. Haushalt: neusten Stand holen, eigene Änderungen darauf anwenden, mit sha zurückschreiben
    let done = false;
    for (let tries = 0; tries < 5 && !done; tries++) {
      const r = await getJson('haushalt.json', S.pending.length ? null : hhEtag);
      let missing = false;
      if (r.data) { S.remote = { data: normHaus(r.data), sha: r.sha }; hhEtag = r.etag; S.dirtyRender = true; }
      else if (r.missing) { missing = true; S.remote = { data: (S.remote && S.remote.data) || EMPTY(), sha: null }; } // nichts leeren: lokalen Stand behalten und neu anlegen
      const bereit = S.pending.filter((o) => S.woche || o.t !== 'swap'); if (!bereit.length && !missing) { done = true; break; }
      const sent = bereit; inflight = new Set(sent.map((o) => o.id)); for (const o of sent) o.tx = 1; savePending(); // tx: schon einmal gesendet – Rückgängig nur noch über Gegen-Änderung
      const next = clone(S.remote.data); const lost = sent.filter((op) => applyOp(next, op) === false);
      const body = { message: 'App: ' + sent.length + ' Änderung(en)', content: b64enc(JSON.stringify(next)) };
      if (S.remote.sha) body.sha = S.remote.sha;
      const p = await gh('/contents/haushalt.json', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      if (p.status === 409 || p.status === 422) { hhEtag = null; await new Promise((ok) => setTimeout(ok, 300 + Math.random() * 700)); continue; }
      if (!p.ok) throw httpErr(p.status);
      const pj = await p.json();
      S.remote = { data: next, sha: pj.content.sha }; hhEtag = null;
      const sentIds = new Set(sent.map((o) => o.id));
      S.pending = S.pending.filter((o) => !sentIds.has(o.id)); S.dirtyRender = true; ls.set('remote', S.remote); savePending();
      if (!S.pending.some((o) => S.woche || o.t !== 'swap')) done = true;
      if (lost.length) toast(lostMsg(lost));
    }
    ls.set('remote', S.remote); savePending();
    if (!done) { setSync('err', 'Gleichzeitige Änderungen – neuer Versuch'); scheduleSync(4000); }
    else if (wocheErr) setSync('err', wocheErr);
    else setSync('ok');
  } catch (e) {
    setSync('err', e instanceof TypeError ? 'Keine Verbindung zu GitHub – Änderungen bleiben gespeichert und gehen später raus.' : e.message || 'Fehler'); S.dirtyRender = true;
    if (S.pending.length) scheduleSync(20000);
  } finally {
    syncing = false; inflight = new Set();
    if (S.dirtyRender) { S.dirtyRender = false; render(); }
    if (lieferRedraw && $('#layer [data-l]')) lieferRedraw(); else lieferRedraw = null;
  }
}
let lieferRedraw = null;
function lostMsg(lost) { // was wegen des anderen Handys nicht ging – ehrlich sagen
  lost = lost.filter((o) => o.t !== 'ek.del' && o.t !== 'ek.put'); const t = lost[0]; if (!t) return 'Das andere Handy war schneller – nichts doppelt';
  if (t.t === 'vr.kauf') return (lost.length > 1 ? lost.length + ' Sachen' : t.name) + (t.migros ? ': auf dem anderen Handy als «nicht gekommen» markiert – bleibt auf der Liste' : ' – schon vom anderen Handy gebucht, nichts doppelt');
  if (t.t === 'swap') return 'Verschieben ging nicht – der Tag wurde auf dem anderen Handy geändert';
  if (t.t === 'menge') return 'Menge nicht geändert – das andere Handy hat sie gerade angepasst';
  if (t.t === 'kochen') return 'Schon als gekocht markiert (anderes Handy)';
  if (t.t === 'ungekocht') return 'Nicht zurückgenommen – das andere Handy hat das Kochen eingetragen';
  if (t.t === 'kal' && t.nur === undefined) return 'Schon gekocht (anderes Handy) – der Tag bleibt';
  if (t.t === 'kal' || t.t === 'kals') return 'Rückgängig ging nicht – der Tag wurde inzwischen auf dem anderen Handy geändert';
  if (t.t === 'offen') return 'Rückgängig ging nicht – inzwischen auf dem anderen Handy geändert';
  if (t.t === 'urteil') return 'Rückgängig ging nicht – inzwischen auf dem anderen Handy bewertet';
  if (t.t === 'ek.add') return 'Steht schon auf der Liste (anderes Handy)';
  return 'Das andere Handy war schneller – nichts doppelt';
}
function syncHtml() {
  // im Normalfall nur ein grüner Punkt – Text nur, wenn etwas nicht stimmt
  const n = S.pending.length;
  const m = { ok: ['ok', n ? 'speichert…' : ''], busy: ['busy', n ? 'speichert…' : ''], err: ['err', 'Fehler'], off: ['', 'offline' + (n ? ' · ' + n + ' offen' : '')], demo: ['', 'Beispiel'] }[S.sync] || ['', ''];
  return '<span class="dot ' + m[0] + '"></span>' + m[1];
}

// ---------- Rendering ----------
let progScroll = 0, lastScroll = 0, lastSwipe = 0, lastAct = 0, lastClose = 0, lastKey = '';
const TABS = ['heute', 'woche', 'einkauf', 'vorrat'];
const TITLES = { heute: 'Heute', woche: 'Woche', einkauf: 'Einkauf', vorrat: 'Vorrat' };
function shell() {
  document.body.innerHTML =
    '<header class="top"><div class="hin"><h1 id="title"></h1><button class="sync" id="sync" data-act="settings" aria-label="Status, Einstellungen öffnen"></button>' +
    '<button class="iconbtn" data-act="settings" aria-label="Einstellungen">' + ICON.gear + '</button></div></header>' +
    '<div class="band" id="band" hidden>Beispieldaten – nichts wird geteilt · <button class="linkbtn" data-act="settings">Verbinden</button></div>' +
    '<main id="main"><div class="wrap" id="view"></div></main>' +
    '<nav class="tabs" aria-label="Bereiche">' + TABS.map((t) => '<button data-tab="' + t + '">' + ICON[t] + '<span>' + TITLES[t] + '</span><b class="badge" id="badge-' + t + '" hidden></b></button>').join('') + '</nav>' +
    '<div id="layer"></div>';
}
function typing() { const a = document.activeElement; return a && a.closest && a.closest('#view') && (a.tagName === 'TEXTAREA' || (a.tagName === 'INPUT' && a.id !== 'addInput')); }
function render() {
  if (typing() || drag) { S.dirtyRender = true; return; }
  try { renderInner(); } catch (err) {
    $('#view').innerHTML = '<p class="empty">Hier stimmt etwas mit den Daten nicht (' + esc(err.message) + '). Eure Daten sind gespeichert. Bitte Claude, woche.json und haushalt.json zu prüfen.</p>';
  }
}
function renderInner() {
  $('#title').textContent = TITLES[S.tab];
  $('#sync').innerHTML = syncHtml(); $('#sync').setAttribute('aria-label', 'Status: ' + ({ ok: 'synchron', busy: 'speichert', err: 'Fehler', off: 'offline', demo: 'Beispieldaten' }[S.sync] || '') + ' – Einstellungen');
  const band = $('#band'); band.hidden = !demo() || !ls.get('demoOk', false);
  document.body.classList.toggle('welcome', demo() && !ls.get('demoOk', false));
  if (demo() && !ls.get('demoOk', false)) { $('#title').textContent = 'Wochenmenü'; $('#view').innerHTML = welcomeHtml(); return; }
  if (!demo() && !S.remote && S.tab !== 'heute' && S.tab !== 'woche') { $('#view').innerHTML = loadCard(); return; }
  document.querySelectorAll('nav.tabs button').forEach((b) => b.setAttribute('aria-current', b.dataset.tab === S.tab ? 'page' : 'false'));
  const h = H();
  const badge = $('#badge-einkauf'), nEk = h.einkauf.filter((x) => !x.migros).length; badge.hidden = !nEk; badge.textContent = nEk;
  if (!S.woche && (S.tab === 'heute' || S.tab === 'woche')) {
    $('#view').innerHTML = S.wocheMissing ? '<p class="empty">Noch kein Wochenmenü. Claude legt es bei der nächsten Planung an.</p>'
      : loadCard(); return;
  }
  if (S.tab === 'heute') renderHeute(h);
  else if (S.tab === 'woche') renderWoche(h);
  else renderListe(h, S.tab);
}

function dayLabel(date) { const d = pd(date); return WTL[d.getDay()] + ', ' + d.getDate() + '. ' + MON[d.getMonth()]; }
function relLabel(date) { const n = daysBetween(today(), date); return n === 0 ? 'Heute' : n === 1 ? 'Morgen' : n === -1 ? 'Gestern' : (n > 0 ? 'in ' + n + ' Tagen' : 'vor ' + -n + ' Tagen'); }
// ---------- Einkauf & Vorrat ----------
function renderListe(h, kind) {
  const isEk = kind === 'einkauf';
  const inp = $('#addInput');
  if (!inp || inp.dataset.kind !== kind) {
    $('#view').innerHTML = '<div class="add"><label for="addInput" class="sr">' + (isEk ? 'Auf die Einkaufsliste' : 'Im Vorrat suchen oder hinzufügen') + '</label>' +
      '<input id="addInput" data-kind="' + kind + '" autocomplete="off" autocapitalize="sentences" enterkeyhint="done" placeholder="' + (isEk ? 'Was fehlt?' : 'Suchen oder hinzufügen') + '">' +
      '<button class="go" data-act="addtyped">' + (isEk ? 'Dazu' : 'OK') + '</button></div><div class="sugg" id="sugg"></div><div id="listBody" class="wrap"></div>';
  }
  renderSugg();
  const m = $('#main'), y0 = $('#sgBelow') ? $('#sgBelow').offsetTop : null;
  $('#listBody').innerHTML = isEk ? einkaufHtml(h) + (inp && inp.value.trim() ? '' : sgHtml(h)) + zuletztHtml(h) : vorratHtml(h, $('#addInput').value);
  // Liste oben wächst: Vorschläge bleiben unter dem Finger stehen
  const nb = $('#sgBelow'); if (nb && y0 != null && m.scrollTop > 0 && y0 < m.scrollTop + m.clientHeight) { progScroll = Date.now(); m.scrollTop += nb.offsetTop - y0; }
}
function einkaufHtml(h) {
  let html = '';
  const items = h.einkauf.filter((x) => !x.migros).sort((a, b) => KAT_ORDER.indexOf(a.kat || 'Sonstiges') - KAT_ORDER.indexOf(b.kat || 'Sonstiges'));
  html += liefHtml(h); const f = wochenBedarf(h).n;
  if (f) html += '<button class="btn line" data-act="fehlend">' + ICON.einkauf + ' Fehlendes für 7 Tage (' + f + ')</button>';
  if (!items.length) return html + '<p class="empty">Alles eingekauft. Oben eintippen oder unten antippen, was fehlt.</p>';
  let cur = null, open = false;
  for (const it of items) {
    const k = it.kat || 'Sonstiges';
    if (k !== cur) { if (open) html += '</div>'; html += '<div class="grp">' + esc(k) + '</div><div class="list">'; cur = k; open = true; }
    const on = buying.has(it.id); const id = esc(it.id);
    html += '<div class="r' + (on ? ' buying' : '') + '"><button class="hit" data-act="kaufen" data-id="' + id + '" aria-pressed="' + on + '" aria-label="' + esc(it.name) + (on ? ' – nochmals tippen zum Zurücknehmen' : ' gekauft') + '"><span class="chk"><i class="' + (on ? 'on' : '') + '"></i></span><span class="nm"><b>' + esc(it.name) + '</b></span></button>' +
      '<button class="q' + (it.menge == null ? ' leise' : '') + '" data-act="edit" data-kind="ek" data-id="' + id + '" aria-label="' + esc(it.name) + ' bearbeiten oder löschen">' + (it.menge != null ? esc(fmtQty(it.menge, it.einheit)) : '⋯') + '</button></div>';
  }
  if (open) html += '</div>';
  return html + '<button class="linkbtn left" data-act="bestellt">Liste online bestellt?</button>';
}
const zuletzt = (h) => Object.entries(h.kauft).filter(([, k]) => k.it && k.am && k.am >= addDays(today(), -1)).reverse().slice(0, 15);
function zuletztHtml(h) { // falsch abgehakt? Antippen holt es zurück auf die Liste und aus dem Vorrat
  const l = zuletzt(h); if (!l.length) return '';
  return '<button class="linkbtn left" data-act="zuletzt" aria-expanded="' + !!S.zuletzt + '">Zuletzt gekauft (' + l.length + ')</button>' + (S.zuletzt ? '<div class="list">' + l.map(([ref, k]) => '<button class="r rowbtn" data-act="zurueck" data-id="' + esc(ref) + '" aria-label="' + esc(k.it.name) + ' zurück auf die Liste"><span class="nm pl"><b>' + esc(k.it.name) + '</b></span><span class="st liste stbtn">zurück</span></button>').join('') + '</div>' : '');
}
const HALTBAR = /^(zwiebel|knoblauch|schalotte|kartoffel|susskartoffel|butter$|parmesan|grana|senf|ketchup|mayo|konfi|ajvar|ingwer)/; // hält lange, muss nicht zuerst weg
function vorratHtml(h, q) {
  let html = ''; const k = norm(q);
  if (!k) {
    const old = h.vorrat.filter((v) => v.status !== 'leer' && (v.ort === 'Früchte & Gemüse' || v.ort === 'Kühlschrank') && v.seit && daysBetween(v.seit, today()) >= 5 && !HALTBAR.test(norm(v.name)))
      .sort((a, b) => (a.seit < b.seit ? -1 : 1)).slice(0, 5);
    if (old.length) html += '<div class="first"><b>Zuerst brauchen</b><p>' + old.map((v) => esc(v.name)).join(' · ') + '</p></div>';
  }
  let shown = 0;
  for (const ort of ORTE) {
    const sk = synonym(q) ? norm(synonym(q)) : null;
    const items = h.vorrat.filter((v) => (v.ort || 'Vorratsschrank') === ort && (!k || norm(v.name).includes(k) || (sk && norm(v.name) === sk) || same(v.name, q))).sort((a, b) => a.name.localeCompare(b.name, 'de'));
    if (!items.length) continue; shown += items.length;
    html += '<div class="grp">' + esc(ort) + '</div><div class="list">' + items.map((v) => {
      const leer = v.status === 'leer'; const id = esc(v.id); const n = esc(v.name);
      let ctl;
      if (leer) ctl = (onList(h, v.name) ? '<span class="st liste stbtn">auf Liste</span>' : kommt(h, v.name).length ? '<span class="st liste stbtn">kommt ' + liefTag(kommt(h, v.name)[0].am) + '</span>' : '<button class="st fehlt stbtn stb" data-act="vrlist" data-id="' + id + '" aria-label="' + n + ' ist leer, auf die Einkaufsliste">leer · Liste +</button>') +
        '<button class="x" data-act="vrdel" data-id="' + id + '" aria-label="' + n + ' aus dem Vorrat löschen">' + ICON.x + '</button>';
      else if (v.menge != null) ctl = '<div class="stepper"><button data-act="step" data-id="' + id + '" data-d="-1" aria-label="' + n + ' weniger">−</button><span>' + esc(fmtQty(v.menge, v.einheit)) + '</span><button data-act="step" data-id="' + id + '" data-d="1" aria-label="' + n + ' mehr">+</button></div>';
      else ctl = '<button class="st ' + (v.status === 'wenig' ? 'wenig' : 'da') + ' stbtn stb" data-act="cycle" data-id="' + id + '" aria-label="' + n + ': ' + (v.status === 'wenig' ? 'wenig, antippen = leer' : 'da, antippen = wenig') + '">' + (v.status === 'wenig' ? 'wenig' : 'da') + '</button>';
      return '<div class="r' + (leer ? ' leer' : '') + '"><button class="nm pl" data-act="edit" data-kind="vr" data-id="' + id + '" aria-label="' + n + ' bearbeiten"><b>' + n + '</b></button>' + ctl + '</div>';
    }).join('') + '</div>';
  }
  if (k && !shown) html += '<p class="empty">«' + esc(q) + '» ist nicht im Vorrat. Mit OK hinzufügen.</p>';
  if (k && shown) { const ex = matchVorrat(h, synonym(q) || q); html += '<p class="muted center">Antippen zum Ändern. OK ' + (ex ? 'öffnet «' + esc(ex.name) + '»' : 'legt «' + esc(q.trim()) + '» neu an') + '.</p>'; }
  else if (!h.vorrat.length) html += '<p class="empty">Noch nichts im Vorrat. Oben eintippen oder im Einkauf abhaken.</p>';
  return html;
}
const UNSAUBER = /[+:\d]| und | oder /; // Rezeptzeilen wie «Rüebli + 1 Zwiebel» nicht vorschlagen
function suggestions(q, h, kind) {
  const k = norm(q); if (!k) return []; const inList = new Set((kind === 'einkauf' ? h.einkauf.filter((x) => !x.migros) : h.vorrat).map((x) => norm(x.name)));
  const pool = new Map();
  for (const key in h.lernen) { const n = h.lernen[key] && h.lernen[key].n; if (n && !UNSAUBER.test(n)) pool.set(key, { n, c: h.lernen[key].c || 0 }); }
  for (const c of KATALOG) { const key = norm(c.n); if (!pool.has(key)) pool.set(key, { n: c.n, c: 0 }); }
  const out = [];
  const syn = k ? Object.keys(SYN).filter((s) => norm(s).startsWith(k) && k.length >= 3).map((s) => norm(SYN[s])) : [];
  for (const [key, v] of pool) {
    if (inList.has(key)) continue;
    let s = -1;
    if (key.startsWith(k)) s = 50; else if (syn.includes(key)) s = 45; else if (key.split(' ').some((w) => w.startsWith(k))) s = 30; else if (k.length >= 3 && key.includes(k)) s = 10;
    if (s >= 0) out.push({ n: v.n, s: s + v.c * 6 - key.length * 0.1 });
  }
  return out.sort((a, b) => b.s - a.s).slice(0, 8);
}
function renderSugg() {
  const inp = $('#addInput'); const box = $('#sugg'); if (!inp || !box) return;
  const h = H(); let list = suggestions(inp.value, h, inp.dataset.kind);
  if (inp.dataset.kind === 'vorrat' && inp.value.trim() && h.vorrat.some((v) => norm(v.name).includes(norm(inp.value)))) list = [];
  box.innerHTML = list.map((s) => '<button data-act="addsugg" data-n="' + esc(s.n) + '">' + esc(s.n) + '</button>').join('');
}
function addFromInput(name, keepFocus) {
  const inp = $('#addInput'); if (!inp) return; const kind = inp.dataset.kind;
  const roh = (name || inp.value).trim(); if (!roh) { inp.focus({ preventScroll: true }); return; }
  const teile = name ? [[name, null, '']] : roh.split(/\s*[,;]\s*(?=\D)|\s*[;\n]\s*/).filter((t) => t.trim()).map(lesen);
  inp.value = '';
  const h = H();
  if (teile.length > 1 && kind === 'einkauf') { // «Mehl, Zucker und 3 Eier»-Listen: jedes Stück eine Zeile, ein Rückgängig für alles
    const w = clone(h), ops = [], un = []; for (const [n, m, e] of teile) { if (onList(w, n) && !m) continue; const item = { id: uid(), name: n, menge: m, einheit: e, kat: katFor(w, n) }; un.unshift(addUndo(w, item)); const op = { t: 'ek.add', item }; ops.push(op); applyOp(w, clone(op)); }
    const eigen = ops.map((o) => o.item.id); for (const u of un) if (u.t === 'ek.del') u.eigen = eigen;
    if (ops.length) commit(ops, ops.length + ' Sachen auf der Liste', un); else { toast('Steht schon alles auf der Liste'); render(); }
  } else if (kind === 'einkauf') { const [typed, mg, eh] = teile[0];
    if (onList(h, typed) && !mg) { toast(typed + ' steht schon auf der Liste'); render(); }
    else if (!onList(h, typed) && kommt(h, typed).length) { render(); toast(typed + ' kommt schon ' + liefTag(kommt(h, typed)[0].am), () => addEinkauf(typed, mg, eh), 'Trotzdem kaufen'); }
    else addEinkauf(typed, mg, eh);
  } else {
    const [typed, mg, eh] = teile.length > 1 ? [roh.slice(0, 60), null, ''] : teile[0]; const ex = matchVorrat(h, typed); // nur derselbe Artikel – «Zwiebeln» öffnet nie «Frühlingszwiebeln»
    if (ex && mg == null) { render(); openEdit('vr', ex.id); return; } // vorhanden: zum Ändern öffnen statt Status still zu überschreiben
    const item = { id: uid(), name: ex ? ex.name : typed, ort: ortFor(h, typed), menge: mg, einheit: eh, status: 'da', seit: today() };
    commit([{ t: 'vr.add', item }], item.name + ' im Vorrat' + (ex ? ' · ' + fmtQty(mg, eh) + ' dazu' : ''), !ex ? [{ t: 'vr.del', itemId: item.id }] : ex.menge != null && sameDim(ex.einheit, eh) ? [{ t: 'vr.delta', itemId: ex.id, d: -mg, e: eh }, { t: 'vr.set', itemId: ex.id, patch: { seit: ex.seit || null } }] : [{ t: 'vr.set', itemId: ex.id, patch: { menge: ex.menge ?? null, einheit: ex.einheit || '', status: ex.status, seit: ex.seit || null } }]);
  }
  const ni = $('#addInput'); if (ni && keepFocus) ni.focus({ preventScroll: true });
}
// «2 l Milch», «3x Butter», «halbes Kilo Hack», «Quark 500 g» → [Name, Menge, Einheit]
function lesen(t) {
  t = t.trim().replace(/½|\b1\/2(?=\s)/g, '0.5').replace(/^(?:ein )?halbe[srn]? (?=kilo|liter|pfund)/i, '0.5 ').replace(/^(\d+)\s*(?:x|er)\s+/i, '$1 ').replace(/(\d)\s*(?:kilo|kilogramm)(?=\s|$)/i, '$1 kg').replace(/(\d)\s*(?:gramm|gr)\.?(?=\s|$)/i, '$1 g').replace(/(\d)\s*liter(?=\s|$)/i, '$1 l').replace(/(\d)\s*(?:stück|stueck)(?=\s|$)/i, '$1 Stk').replace(/(\d)\s*(?:dosen?|gläser|glas|packungen|packung|päckli|beutel)(?=\s|$)/i, '$1 Pck');
  let mg = null, eh = ''; const mm = /^(\d+(?:[.,]\d+)?)\s*(?:(kg|g|dl|ml|l|stk|pck)\.?\s+|\s)(\D.*)$/i.exec(t) || (/^(\D.*?)\s+(\d+(?:[.,]\d+)?)\s*(kg|g|dl|ml|l|stk|pck)\.?$/i.exec(t) || []).map((x, i, a) => [x, a[2], a[3], a[1]][i]);
  if (mm && mm[3]) { mg = +mm[1].replace(',', '.') || null; eh = UNITS.find((u) => u.toLowerCase() === (mm[2] || 'stk').toLowerCase()) || ''; if (mm[2] && mm[2].toLowerCase() === 'ml') { eh = 'dl'; mg = mg / 100; } t = mm[3].trim(); }
  return [(synonym(t) || t).slice(0, 60), mg, eh];
}

// ---------- Blätter (Bearbeiten, Einstellungen) ----------
let layerAt = 0, sheetScroll = 0;
let blattOffen = false;
function setLayerHandler(fn) {
  const l = $('#layer'); layerAt = Date.now(); ruhe(true); const sc = l.querySelector('.scrim'); if (sc && !blattOffen) sc.classList.add('auf'); blattOffen = true; // nur beim ersten Öffnen hereingleiten
  const sh = l.querySelector('.sheet'); if (sh) sh.addEventListener('scroll', () => { sheetScroll = Date.now(); }, { passive: true });
  l.onclick = (e) => { if (Date.now() - layerAt < 400 || Date.now() - sheetScroll < 300) return; fn(e); };
  if (!history.state || !history.state.layer) try { history.pushState({ layer: 1 }, ''); } catch (err) { /* ok */ }
}
const ruhe = (on) => document.querySelectorAll('header.top, main, nav.tabs').forEach((e) => { e.inert = on; });
function closeLayer(fromPop) { ruhe(false); blattOffen = false; if (!fromPop && history.state && history.state.layer) { popIgnore = true; try { history.back(); } catch (err) { /* ok */ } }
  if (cookKey) { document.removeEventListener('keydown', cookKey); cookKey = null; } cookRedraw = null; lieferRedraw = null; layerBack = null;
  sheetEnter = null; const l = $('#layer'); l.innerHTML = ''; l.onclick = null; l.ontouchstart = l.ontouchend = null; lastClose = Date.now(); if (sheetReturn && sheetReturn.isConnected) sheetReturn.focus({ preventScroll: true }); sheetReturn = null; }
let sheetReturn = null, sheetEnter = null, popIgnore = false;
window.addEventListener('popstate', () => { if (popIgnore) { popIgnore = false; return; } if (layerBack) { const f = layerBack; layerBack = null; f(); return; } if ($('#layer').innerHTML) { const wasCook = !!$('.cook'); closeLayer(true); if (wasCook && S.tab !== 'einkauf') unlockScreen(); } });
function focusSheet() { sheetReturn = document.activeElement; const f = $('#layer .sheet h3, #layer .cook'); if (f) { f.tabIndex = -1; f.focus({ preventScroll: true }); } }
function openEdit(kind, id) {
  if (kind === 'ek' && buying.has(id)) { buying.delete(id); render(); } // Bearbeiten statt kaufen
  const h = H(); const it = (kind === 'ek' ? h.einkauf : h.vorrat).find((x) => x.id === id); if (!it) return;
  const st = { name: it.name, menge: it.menge, einheit: it.einheit || 'Stk', ort: it.ort || 'Vorratsschrank', status: it.status || 'da' };
  const units = UNITS.includes(st.einheit) ? UNITS : UNITS.concat([st.einheit]);
  const draw = () => {
    const hasM = st.menge != null && st.status !== 'leer';
    $('#layer').innerHTML = '<div class="scrim"><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="shT">' +
      '<div class="shead"><h3 id="shT">' + esc(it.name) + '</h3><button class="iconbtn" data-e="cancel" aria-label="Schliessen ohne Speichern">' + ICON.x + '</button></div>' +
      '<div><label for="edName">Name</label><input class="txt" id="edName" maxlength="60" value="' + esc(st.name) + '"></div>' +
      (kind === 'vr' ? '<div><label>Bestand</label><div class="seg">' + [['mit', 'Menge'], ['da', 'da'], ['wenig', 'wenig'], ['leer', 'leer']].map(([v, l]) => '<button data-e="st" data-v="' + v + '" aria-pressed="' + (v === 'mit' ? hasM : !hasM && st.status === v) + '">' + l + '</button>').join('') + '</div></div>'
        : '<div><label>Menge</label><div class="seg"><button data-e="st" data-v="mit" aria-pressed="' + hasM + '">mit Menge</button><button data-e="st" data-v="da" aria-pressed="' + !hasM + '">ohne Menge</button></div></div>') +
      (hasM ? '<div class="stepper big"><button data-e="m-" aria-label="weniger">−</button><span>' + esc(fmtNum(st.menge) + ' ' + st.einheit) + '</span><button data-e="m+" aria-label="mehr">+</button></div>' +
        '<div class="seg">' + units.map((u) => '<button data-e="u" data-u="' + esc(u) + '" aria-pressed="' + (st.einheit === u) + '">' + esc(u) + '</button>').join('') + '</div>' : '') +
      (kind === 'vr' ? '<div><label>Ort</label><div class="seg">' + ORTE.map((o) => '<button data-e="ort" data-v="' + esc(o) + '" aria-pressed="' + (st.ort === o) + '">' + esc(o) + '</button>').join('') + '</div></div>' : '') +
      (it.migros ? '<button class="btn line" data-e="selbst">Nicht bestellt – kaufen wir selbst</button>' : '') +
      '<div class="row2"><button class="btn line bad" data-e="del">Löschen</button><button class="btn primary" data-e="ok">Speichern</button></div></div></div>';
  };
  const save = () => {
    closeLayer();
    let name = st.name.trim().slice(0, 60) || it.name; let msg = 'Gespeichert';
    const arr = kind === 'ek' ? H().einkauf.filter((x) => !!x.migros === !!it.migros) : H().vorrat;
    if (!same(name, it.name) && findByName(arr, name)) { msg = '«' + name + '» gibt es schon – Name nicht geändert'; name = it.name; }
    const hasM = st.menge != null && st.status !== 'leer' && !(kind === 'ek' && st.menge <= 0);
    const full = { name, menge: hasM ? st.menge : null, einheit: hasM ? st.einheit : (st.status === 'leer' ? it.einheit || '' : '') };
    if (kind === 'vr') { full.ort = st.ort; full.status = hasM ? (st.menge > 0 ? 'da' : 'leer') : st.status; if (hasM && st.menge <= 0) full.menge = null; }
    const patch = {}; for (const k in full) if ((full[k] ?? null) !== (it[k] ?? null)) patch[k] = full[k]; // nur Geändertes – sonst überschreibt man das andere Handy
    if (!Object.keys(patch).length) { if (msg !== 'Gespeichert') toast(msg); return; }
    if ('menge' in patch && !('einheit' in patch)) patch.einheit = full.einheit;
    const out = [{ t: kind === 'ek' ? 'ek.set' : 'vr.set', itemId: id, patch }];
    if (kind === 'ek' && patch.name) patch.kat = katFor(H(), name);
    if (kind === 'vr' && st.ort !== it.ort) out.push({ t: 'ort', name, ort: st.ort });
    if (!(kind === 'ek' ? H().einkauf : H().vorrat).some((x) => x.id === id)) { toast(it.name + ' wurde inzwischen auf dem anderen Handy gelöscht'); return; }
    const alt = {}; for (const k in patch) alt[k] = it[k] ?? null;
    commit(out, msg, [{ t: out[0].t, itemId: id, patch: alt }]);
  };
  draw(); focusSheet();
  sheetEnter = () => { st.name = $('#edName').value; save(); };
  setLayerHandler((e) => {
    const b = e.target.closest('[data-e]');
    if (!b) { if (e.target.classList.contains('scrim')) { st.name = $('#edName').value; save(); } return; } // daneben tippen = speichern
    st.name = $('#edName').value;
    const a = b.dataset.e;
    if (a === 'cancel') return closeLayer();
    if (a === 'st') {
      const v = b.dataset.v;
      if (v === 'mit') { if (st.menge == null || st.status === 'leer') { st.menge = st.einheit === 'g' ? 500 : 1; } st.status = 'da'; }
      else { st.menge = null; st.status = v; }
    }
    if (a === 'm-' || a === 'm+') { const s = STEP[st.einheit] || 1; st.menge = Math.max(0, r3((st.menge || 0) + (a === 'm+' ? s : -s))); }
    if (a === 'u') {
      const nu = b.dataset.u;
      if (sameDim(st.einheit, nu) && BASE[nu]) st.menge = r3(fromBase(toBase(st.menge, st.einheit)[0], nu));
      else if (BASE[nu] && !sameDim(st.einheit, nu)) st.menge = nu === 'g' ? 500 : nu === 'kg' ? 1 : nu === 'dl' ? 5 : 1;
      else if (nu !== st.einheit && BASE[st.einheit]) st.menge = 1; // 500 g → Stk: 1, nicht 500
      st.einheit = nu;
    }
    if (a === 'ort') st.ort = b.dataset.v;
    if (a === 'selbst') { closeLayer(); const [o, u] = selbstOps(H(), it); commit(o, it.name + ' kaufen wir selbst', u); return; }
    if (a === 'del') { closeLayer(); commit([{ t: kind === 'ek' ? 'ek.del' : 'vr.del', itemId: id }], it.name + ' gelöscht', [{ t: kind === 'ek' ? 'ek.put' : 'vr.put', item: clone(it) }]); return; }
    if (a === 'ok') return save();
    draw();
  });
}
function openSettings() {
  const c = S.cfg;
  $('#layer').innerHTML = '<div class="scrim"><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="shT">' +
    '<div class="shead"><h3 id="shT">Verbindung</h3><button class="iconbtn" data-s="cancel" aria-label="Schliessen">' + ICON.x + '</button></div>' +
    (demo() ? '<p class="muted">Mit dem Zugangsschlüssel teilt die App Menü, Liste und Vorrat mit der Familie. Die Beispieldaten verschwinden dann.</p>' : '<p class="muted">Einmal pro Handy. Der Schlüssel bleibt nur auf diesem Handy.</p>') +
    (S.syncMsg && S.sync === 'err' ? '<p class="errmsg" id="cfErr">' + esc(S.syncMsg) + '</p>' : '<p class="errmsg" id="cfErr" hidden></p>') +
    '<div><label for="cfToken">Zugangsschlüssel (GitHub-Token)</label><input class="txt" id="cfToken" type="password" value="' + esc(c.token) + '" placeholder="github_pat_…" autocapitalize="off" autocomplete="off"></div>' +
    '<button class="linkbtn left" data-s="adv">Erweitert: Benutzer und Repo</button><div id="cfAdv" hidden>' +
    '<div><label for="cfOwner">GitHub-Benutzer</label><input class="txt" id="cfOwner" value="' + esc(c.owner) + '" autocapitalize="off" autocorrect="off" spellcheck="false"></div>' +
    '<div><label for="cfRepo">Daten-Repo</label><input class="txt" id="cfRepo" value="' + esc(c.repo) + '" autocapitalize="off" autocorrect="off" spellcheck="false"></div></div>' +
    (S.pending.length && !demo() ? '<p class="muted">' + S.pending.length + ' Änderungen warten aufs Speichern – sie bleiben erhalten.</p>' : '') +
    '<button class="btn primary" data-s="save">Speichern und verbinden</button>' + (!demo() ? '<button class="btn line" data-s="sync">Jetzt abgleichen</button>' : '') + '</div></div>';
  focusSheet(); sheetEnter = () => $('[data-s="save"]').click();
  setLayerHandler((e) => {
    const b = e.target.closest('[data-s]');
    if (!b) { if (e.target.classList.contains('scrim')) closeLayer(); return; }
    if (b.dataset.s === 'cancel') return closeLayer();
    if (b.dataset.s === 'adv') { $('#cfAdv').hidden = !$('#cfAdv').hidden; return; }
    if (b.dataset.s === 'sync') { closeLayer(); syncNow(); return; }
    const nc = { owner: $('#cfOwner').value.trim() || c.owner, repo: $('#cfRepo').value.trim() || c.repo, token: $('#cfToken').value.trim() };
    if (!nc.token) { const er = $('#cfErr'); er.hidden = false; er.textContent = 'Ohne Zugangsschlüssel kann die App nichts mit der Familie teilen.'; $('#cfToken').focus(); return; }
    closeLayer(); connect(nc);
  });
}
function connect(nc) {
  const c = S.cfg; const wasDemo = demo();
  const sameRepo = nc.owner.toLowerCase() === c.owner.toLowerCase() && nc.repo.toLowerCase() === c.repo.toLowerCase();
  S.cfg = nc; ls.set('cfg', nc); S.repoOk = false;
  if (wasDemo || !sameRepo) { S.remote = null; S.woche = null; S.wocheMissing = false; wocheEtag = null; hhEtag = null; ls.set('remote', null); ls.set('woche', null); S.pending = []; savePending(); }
  // sonst: eigene, noch nicht gespeicherte Änderungen bleiben erhalten
  S.sync = 'busy'; render(); syncNow();
}
function loadCard() {
  return S.sync === 'err' ? '<div class="card"><b>Verbindung klappt nicht</b><p class="muted">' + esc(S.syncMsg) + '</p><button class="btn primary" data-act="settings">Verbindung prüfen</button></div>'
    : '<p class="empty">Wird geladen…</p>';
}
function welcomeHtml() {
  return '<div class="card welcome"><div class="dish-title">Willkommen</div><p>Diese App teilt Wochenmenü, Einkaufsliste und Vorrat in der Familie.</p>' +
    '<label for="wkKey">Zugangsschlüssel (GitHub-Token)</label><input class="txt" id="wkKey" type="password" placeholder="github_pat_…" autocapitalize="off" autocomplete="off">' +
    '<button class="btn primary" data-act="welcome">Verbinden</button><button class="linkbtn" data-act="demo">Nur mit Beispieldaten ansehen</button></div>';
}

// ---------- Toast ----------
let toastTimer = null;
function toast(msg, undo, label) {
  let el = $('#toast'); if (!el) { el = document.createElement('div'); el.id = 'toast'; el.className = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
  el.innerHTML = '<span>' + esc(msg) + '</span>' + (undo ? '<button id="undoBtn">' + (label || 'Rückgängig') + '</button>' : '');
  el.hidden = false;
  if (undo) $('#undoBtn').onclick = () => { delBatch.items = []; el.hidden = true; document.body.classList.remove('has-toast'); lastAct = Date.now(); undo(); };
  document.body.classList.add('has-toast'); clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.hidden = true; document.body.classList.remove('has-toast'); }, undo ? 6000 : 2000);
}

function hideToast() { const el = $('#toast'); if (el) el.hidden = true; document.body.classList.remove('has-toast'); clearTimeout(toastTimer); }

// ---------- Ereignisse ----------
const notizTimers = {}; const delBatch = { items: [], at: 0 };
function saveText(t) {
  if (t.id === 'notiz') { const h = H(); if (((h.eintraege[t.dataset.key] || {}).notiz || '') !== t.value) commit([{ t: 'eintrag', key: t.dataset.key, patch: { notiz: t.value } }]); }
  if (t.id === 'wunsch') { if ((H().wunsch || '') !== t.value) commit([{ t: 'wunsch', text: t.value }]); }
}
function flushText() { document.querySelectorAll('#notiz, #wunsch').forEach((t) => { if (!t.dataset.neu) return; clearTimeout(notizTimers[t.id]); saveText(t); }); }
function onClick(e) {
  const now = Date.now();
  const tb = e.target.closest('nav.tabs [data-tab]');
  if (tb) { if (now - lastClose < 400) return; goTab(tb.dataset.tab, TABS.indexOf(tb.dataset.tab) - TABS.indexOf(S.tab)); return; }
  const b = e.target.closest('[data-act]'); if (!b) return;
  if (b.closest('#view') && (now - lastScroll < 350 || now - lastSwipe < 400)) return; // Tipp war Teil einer Scroll-/Wischbewegung
  const key = b.dataset.act + '|' + (b.dataset.id || b.dataset.i || '') + '|' + (b.dataset.f || '') + (b.dataset.v || '') + (b.dataset.d || '');
  const shifts = /^(ekdel|vrdel|kaufen|zurueck)$/.test(lastKey.split('|')[0]) && !(b.dataset.act === 'kaufen' && /^kaufen\|[^|]/.test(lastKey)); // nach Löschen/Kaufen rutschen Zeilen nach: dann gemeinsame Sperre
  if (now - lastClose < 350 || now - lastAct < (shifts ? 500 : key === lastKey ? 350 : 150)) return; // Doppeltipp
  if (now - ebenGekocht < 700) return; // die Bewertung rückt nach «Gekocht» unter den Finger
  lastAct = now; lastKey = key;
  const a = b.dataset.act; const h = H();
  if (a === 'settings') return openSettings();
  if (a === 'welcome') { const k = $('#wkKey').value.trim(); if (!k) { $('#wkKey').focus(); return; } $('#wkKey').blur(); return connect(Object.assign({}, S.cfg, { token: k })); }
  if (a === 'demo') { if (document.activeElement) document.activeElement.blur(); ls.set('demoOk', true); setSync('demo'); render(); return; }
  if (a === 'goday') { S.day = b.dataset.d; S.dayAuto = false; render(); return; }
  if (a === 'day') { lastAct = now - 280; S.day = addDays(S.day || today(), +b.dataset.d); S.dayAuto = false; render(); return; }
  if (a === 'today') { S.day = today(); S.dayAuto = true; render(); return; }
  if (a === 'wk') { lastAct = now - 280; S.wk = addDays(S.wk || defaultWeek(), 7 * +b.dataset.d); render(); return; }
  if (a === 'wktoday') { S.wk = defaultWeek(); render(); return; }
  if (a === 'openday') return openDay(b.dataset.d);
  if (a === 'pickfav') return openPicker(b.dataset.d || null);
  if (a === 'offen') return openMove(null, b.dataset.r);
  const date = S.day || today(); const dish = S.tab === 'heute' ? dishFor(h, date) : null;
  if (a === 'urteil' && dish) return setUrteil(dish.id, b.dataset.v, ekey(date, dish.id));
  if (a === 'cook' && dish) return openCook(date, dish);
  if (a === 'gekocht' && dish) return gekocht(date, dish);
  if (a === 'fehlend') return fehlendAufListe();
  if (a === 'mit' && dish) { lastAct = now - 280; commit([{ t: 'mit', date, d: +b.dataset.d, basis: planMit(h, date, dish) }]); return; }
  if (a === 'pers' && dish) { lastAct = now - 280; commit([{ t: 'pers', date, d: +b.dataset.d, basis: planPers(h, date, dish) }]); return; }
  if (a === 'rate' && dish) { const k = ekey(date, dish.id); const v = b.dataset.v; const cur = (h.eintraege[k] || {})[b.dataset.f]; commit([{ t: 'eintrag', key: k, patch: { [b.dataset.f]: cur === v ? null : v } }]); return; }
  if (a === 'zadd' && dish) { const z = zutatenFor(h, date, dish)[+b.dataset.i]; if (!z || !['fehlt', 'wenig'].includes(zStatus(h, z, date))) return; const op = bedarfOp(h, z, ekey(date, dish.id), date), sp = kommt(h, z.name)[0]; commit([op], z.name + ' auf der Liste' + (sp && sp.am > date ? ' · kommt erst ' + liefTag(sp.am) : ''), [addUndo(h, op.item)]); return; }
  if (a === 'kaufen') { lastAct = now - 150; return toggleKauf(b.dataset.id); }
  if (a === 'menge' && dish) return openMenge(date, dish, +b.dataset.i);
  if (a === 'dazu' && dish) return openMenge(date, dish, -1);
  if (a === 'gour' && dish) return gourmetZutaten(date, dish);
  if (a === 'ekdel' || a === 'vrdel') { // mehrere × kurz nacheinander: ein Rückgängig holt alle zurück
    const p = a === 'ekdel' ? 'ek' : 'vr'; const it = (p === 'ek' ? h.einkauf : h.vorrat).find((x) => x.id === b.dataset.id); if (!it) return; buying.delete(it.id);
    if (now - delBatch.at > 6000 || delBatch.p !== p) delBatch.items = []; delBatch.p = p; delBatch.items.push(clone(it)); delBatch.at = now; const all = delBatch.items.slice();
    commit([{ t: p + '.del', itemId: it.id }], all.length > 1 ? all.length + ' gelöscht' : it.name + ' gelöscht', all.map((x) => ({ t: p + '.put', item: x })), true); return; }
  if (a === 'lieferung') return openLieferung(b.dataset.am);
  if (a === 'bestellt') return openBestellt();
  if (a === 'zuletzt') { S.zuletzt = !S.zuletzt; render(); return; }
  if (a === 'zurueck') { const ref = b.dataset.id, k = h.kauft[ref]; if (!k || !k.it) return; commit([{ t: 'ek.put', ref, item: clone(k.it) }, { t: 'vr.unkauf', ref }], k.it.name + ' ist wieder auf der Liste'); return; }
  if (a === 'edit') return openEdit(b.dataset.kind, b.dataset.id);
  if (a === 'addsugg') { lastAct = now - 200; return addFromInput(b.dataset.n, document.activeElement && document.activeElement.id === 'addInput'); }
  if (a === 'addtyped') { lastAct = now - 200; return addFromInput(null, true); }
  if (a === 'vrlist') { const v = h.vorrat.find((x) => x.id === b.dataset.id); if (v && !onList(h, v.name)) addEinkauf(v.name); return; }
  if (a === 'cycle') { const v = h.vorrat.find((x) => x.id === b.dataset.id); if (!v) return; const nx = v.status === 'wenig' ? 'leer' : 'wenig'; commit([{ t: 'vr.set', itemId: v.id, patch: { status: nx } }], v.name + ': ' + nx, [{ t: 'vr.set', itemId: v.id, patch: { status: v.status } }]); return; }
  if (a === 'step') {
    lastAct = now - 280; // schnelles Mehrfachtippen auf −/+ ist gewollt
    const v = h.vorrat.find((x) => x.id === b.dataset.id); if (!v || v.menge == null) return;
    const d = (STEP[v.einheit] || 1) * +b.dataset.d;
    const becomesLeer = v.menge + d <= 1e-9;
    commit([{ t: 'vr.delta', itemId: v.id, d, e: v.einheit }], becomesLeer ? v.name + ' ist leer' : null, becomesLeer ? [{ t: 'vr.delta', itemId: v.id, d: v.menge, e: v.einheit }] : null);
  }
}
function onInput(e) {
  const t = e.target;
  if (t.id === 'addInput') { renderSugg(); if (t.dataset.kind === 'vorrat') $('#listBody').innerHTML = vorratHtml(H(), t.value); else { const b = $('#sgBelow'); if (b) b.hidden = !!t.value.trim(); else if (!t.value.trim()) render(); } }
  if (t.id === 'notiz' || t.id === 'wunsch') { t.dataset.neu = 1; clearTimeout(notizTimers[t.id]); notizTimers[t.id] = setTimeout(() => saveText(t), 800); }
}
function onChange(e) { if (e.target.id === 'notiz' || e.target.id === 'wunsch') { clearTimeout(notizTimers[e.target.id]); saveText(e.target); } }
function onFocusOut() { setTimeout(() => { if (S.dirtyRender && !typing()) { S.dirtyRender = false; render(); } }, 50); }
function onKey(e) {
  if (e.target.id === 'addInput' && e.key === 'Enter') { e.preventDefault(); addFromInput(null, true); return; }
  if (e.target.id === 'wkKey' && e.key === 'Enter') { e.preventDefault(); $('[data-act="welcome"]').click(); return; }
  if ($('#layer .sheet')) {
    if (e.key === 'Escape') { e.preventDefault(); closeLayer(); }
    else if (e.key === 'Enter' && e.target.tagName === 'INPUT' && sheetEnter) { e.preventDefault(); sheetEnter(); }
  }
}
let sx = 0, sy = 0, st0 = 0;
function onTS(e) {
  st0 = 0;
  if ($('#layer').innerHTML || e.touches.length !== 1 || drag) return;
  if (e.target.closest('input, textarea, [data-handle], .strip, .stepper, #sugg')) return;
  sx = e.touches[0].clientX; sy = e.touches[0].clientY; st0 = Date.now();
}
function onTE(e) {
  if (!st0 || drag || $('#layer').innerHTML) { st0 = 0; return; }
  const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy, dt = Date.now() - st0; st0 = 0;
  if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 2 && dt < 700) {
    const ni = TABS.indexOf(S.tab) + (dx < 0 ? 1 : -1);
    if (ni >= 0 && ni < TABS.length) { lastSwipe = Date.now(); goTab(TABS[ni], dx < 0 ? 1 : -1); }
  }
}
function goTab(t, dir) {
  const a = document.activeElement; if (a && a.blur && a !== document.body) { flushText(); a.blur(); }
  S.dirtyRender = false; if (t !== S.tab) sg = null; S.tab = t; ls.set('tab', t); ls.set('tabAt', Date.now()); $('#main').scrollTop = 0; render();
  if (t === 'einkauf') lockScreen(); else if (!$('.cook')) unlockScreen();
  const v = $('#view'); if (dir && !matchMedia('(prefers-reduced-motion: reduce)').matches) { v.classList.remove('in-l', 'in-r'); void v.offsetWidth; v.classList.add(dir > 0 ? 'in-r' : 'in-l'); }
}
let hiddenAt = Date.now();
function onHide() { hiddenAt = Date.now(); flushBuying(true); flushText(); if (demo()) ls.set('demoState', H()); }

// ---------- Start ----------
const DEMO_VER = 3;
function loadDemo() {
  S.woche = normWoche(clone(DEMO_WOCHE)); S.wocheMissing = false;
  const saved = ls.get('demoVer', 0) === DEMO_VER ? ls.get('demoState', null) : null; ls.set('demoVer', DEMO_VER);
  S.remote = { data: saved || demoHaushalt(), sha: null };
  S.pending = [];
}
function boot() {
  shell();
  document.addEventListener('click', onClick);
  document.addEventListener('change', onChange);
  document.addEventListener('input', onInput);
  document.addEventListener('keydown', onKey);
  document.addEventListener('focusout', onFocusOut);
  document.addEventListener('toggle', (e) => { if (e.target.matches && e.target.matches('details.rez')) ls.set('rezOpen', e.target.open); if (e.target.matches && e.target.matches('details.gour')) S.gourOpen = e.target.open ? e.target.dataset.r : null; }, true);
  const main = $('#main');
  main.addEventListener('scroll', () => { if (Date.now() - progScroll > 120) lastScroll = Date.now(); if (press) { clearTimeout(press.t); press = null; } }, { passive: true });
  main.addEventListener('touchstart', onTS, { passive: true });
  main.addEventListener('touchend', onTE, { passive: true });
  main.addEventListener('touchmove', (e) => { if (drag) e.preventDefault(); }, { passive: false });
  main.addEventListener('contextmenu', (e) => { if (e.target.closest('#wkCards')) e.preventDefault(); });
  main.addEventListener('pointerdown', wkDown);
  main.addEventListener('pointermove', wkMove);
  main.addEventListener('pointerup', wkUp);
  main.addEventListener('pointercancel', wkUp);
  if (demo()) loadDemo(); else S.woche = normWoche(ls.get('woche', null));
  render(); if (S.tab === 'einkauf') { lockScreen(); document.addEventListener('pointerdown', () => { if (S.tab === 'einkauf' && !wakeLock) lockScreen(); }, { once: true }); }
  for (const id of ls.get('buying', [])) buying.add(id); if (buying.size) { render(); buyTimer = setTimeout(() => flushBuying(), 3000); } // App mitten im Abhaken beendet
  syncNow();
  setInterval(() => {
    if (document.visibilityState !== 'visible') return;
    if (S.dayAuto !== false && S.day && S.day !== today() && !$('#layer').innerHTML) { S.day = today(); render(); } // Mitternacht bei offener App
    if (!demo()) syncNow();
  }, 30000);
  document.addEventListener('mousedown', (e) => { if (e.target.closest('#sugg button') && document.activeElement && document.activeElement.id === 'addInput') e.preventDefault(); }); // Tastatur offen lassen
  window.addEventListener('online', () => syncNow());
  window.addEventListener('pagehide', onHide);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') return onHide();
    // länger als 1 h weg und nichts offen: neu laden, damit eine neue App-Version sicher ankommt
    if (Date.now() - hiddenAt > 36e5 && !S.pending.length && !typing() && !($('#addInput') && $('#addInput').value) && !$('#layer').innerHTML && navigator.onLine) { location.reload(); return; }
    if ($('.cook') || S.tab === 'einkauf') lockScreen(); if (S.dayAuto !== false && S.day && S.day !== today()) { S.day = today(); render(); } syncNow();
  });
  if ('serviceWorker' in navigator && location.protocol === 'https:' && !/claude/.test(location.host)) navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => {});
}
boot();
