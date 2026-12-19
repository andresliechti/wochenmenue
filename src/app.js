'use strict';
/* Wochenmenü – Familien-App. Daten: woche.json (von Claude) und haushalt.json (gemeinsam) im privaten GitHub-Repo. */

// ---------- kleine Helfer ----------
const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const clone = (o) => JSON.parse(JSON.stringify(o));
const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/^bio[- ]/, '').replace(/\s+/g, ' ').trim();
const ls = {
  get(k, d) { try { const v = localStorage.getItem('wm.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('wm.' + k, JSON.stringify(v)); } catch (e) { /* privat/voll */ } }
};
const WT = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
const WTL = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
const MON = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const pd = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const iso = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const today = () => iso(new Date());
const daysBetween = (a, b) => Math.round((pd(b) - pd(a)) / 864e5);
function fmtNum(n) { return (Math.round(n * 100) / 100).toString().replace('.', ','); }
function fmtQty(m, e) {
  if (m == null) return '';
  if (e === 'g' && m >= 1000) { m = m / 1000; e = 'kg'; } else if (e === 'ml' && m >= 1000) { m = m / 1000; e = 'l'; }
  return fmtNum(m) + (e ? ' ' + e : '');
}

const ICON = {
  heart: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
  heartOn: '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
  book: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/></svg>',
  pen: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>',
  out: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M7 3v8a2 2 0 0 0 4 0V3M9 13v8M17 3c-2 2-2 6 0 8v10"/></svg>',
  star: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></svg>',
  move: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 7h13M16 3l4 4-4 4M17 17H4M8 13l-4 4 4 4"/></svg>',
  heute: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/></svg>',
  woche: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
  einkauf: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6"/><circle cx="10" cy="20.5" r="1"/><circle cx="18" cy="20.5" r="1"/></svg>',
  vorrat: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 8l-9-5-9 5v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/></svg>',
  left: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><polyline points="15 6 9 12 15 18"/></svg>',
  right: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><polyline points="9 6 15 12 9 18"/></svg>',
  x: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  check: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="4 12 10 18 20 6"/></svg>',
  play: '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="7 4 20 12 7 20"/></svg>',
  gear: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  grip: '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg>',
  sun: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4 12H2M22 12h-2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/></svg>'
};

// ---------- Zustand ----------
const EMPTY = () => ({ version: 1, plan: null, planVon: null, eintraege: {}, einkauf: [], vorrat: [], lernen: {}, wunsch: '' });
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
function base() { return S.remote && S.remote.data ? S.remote.data : EMPTY(); }
function H() { const h = clone(base()); for (const op of S.pending) applyOp(h, op); return h; }

// ---------- Namen, Synonyme, Abteilungen ----------
const SYN = { toilettenpapier: 'WC-Papier', klopapier: 'WC-Papier', karotten: 'Rüebli', karotte: 'Rüebli', mohren: 'Rüebli', 'möhren': 'Rüebli', sahne: 'Halbrahm', rahm: 'Halbrahm', quark: 'Magerquark', paprika: 'Peperoni', zucchini: 'Zucchetti', milch: 'Milchdrink', joghurt: 'Joghurt nature', kartoffelpuree: 'Kartoffelstock Flocken', 'kartoffelpüree': 'Kartoffelstock Flocken', kohlrabi: 'Kohlrabi', semmel: 'Weggli', brotchen: 'Weggli', 'brötchen': 'Weggli', hackfleisch: 'Rindshackfleisch', thunfisch: 'Thon Dose', kuchenrolle: 'Haushaltpapier', 'küchenrolle': 'Haushaltpapier', spulmittel: 'Abwaschmittel', 'spülmittel': 'Abwaschmittel' };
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
  const syn = synonym(name); if (syn) return katFor(h, syn);
  let c = KATALOG.find((x) => norm(x.n) === k);
  if (!c) { const words = k.split(' ').filter((w) => w.length >= 4); c = KATALOG.find((x) => words.includes(norm(x.n))); }
  if (!c && / tk$/.test(k)) return 'Tiefkühl';
  return c ? c.k : 'Sonstiges';
}
function ortFor(h, name, kat) { const l = h.lernen[norm(name)]; return (l && l.ort) || ortFuerKat(kat || katFor(h, name)); }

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
    if (d > 0 && (it.status === 'leer' || !it.einheit)) { it.menge = r3(d); it.einheit = e || ''; it.status = 'da'; }
    return;
  }
  if (!sameDim(it.einheit, e)) { if (d > 0) { it.menge = r3(d); it.einheit = e || ''; it.status = 'da'; } return; }
  const v = toBase(it.menge, it.einheit)[0] + toBase(d, e)[0];
  if (v <= 1e-9) { it.menge = null; it.status = 'leer'; } else { it.menge = r3(fromBase(v, it.einheit)); it.status = 'da'; }
}
function applyOp(h, op) {
  h.eintraege = h.eintraege || {}; h.einkauf = h.einkauf || []; h.vorrat = h.vorrat || []; h.lernen = h.lernen || {}; h.applied = h.applied || [];
  if (op.t === 'swap' && !S.woche) return; // ohne Wochenplan nicht anwendbar – später nochmals
  if (op.id) { if (h.applied.includes(op.id)) return; h.applied.push(op.id); if (h.applied.length > 500) h.applied.splice(0, h.applied.length - 500); }
  const vr = (id) => h.vorrat.find((x) => x.id === id);
  switch (op.t) {
    case 'plan': h.plan = clone(op.plan); h.planVon = op.von; break;
    case 'eintrag': h.eintraege[op.key] = Object.assign({}, h.eintraege[op.key] || {}, clone(op.patch)); break;
    case 'wunsch': h.wunsch = op.text; break;
    case 'ek.add': {
      const ex = findByName(h.einkauf, op.item.name);
      if (ex) {
        if (op.item.menge != null) {
          if (ex.menge != null && sameDim(ex.einheit, op.item.einheit)) ex.menge = r3(fromBase(toBase(ex.menge, ex.einheit)[0] + toBase(op.item.menge, op.item.einheit)[0], ex.einheit));
          else { ex.menge = op.item.menge; ex.einheit = op.item.einheit; }
        }
        if (op.item.migros) ex.migros = true;
      } else h.einkauf.push(clone(op.item));
      if (!op.noLearn) { const k = norm(op.item.name); const l = Object.assign({ n: op.item.name, k: op.item.kat, c: 0 }, h.lernen[k] || {}); l.c++; l.n = op.item.name; h.lernen[k] = l; }
      break;
    }
    case 'ek.set': { const it = h.einkauf.find((x) => x.id === op.itemId); if (it) Object.assign(it, clone(op.patch)); break; }
    case 'ek.del': h.einkauf = h.einkauf.filter((x) => x.id !== op.itemId); break;
    case 'ek.put': if (!h.einkauf.some((x) => x.id === op.item.id) && !findByName(h.einkauf, op.item.name)) h.einkauf.push(clone(op.item)); break;
    case 'vr.add': { const ex = findByName(h.vorrat, op.item.name); if (ex) { applyDelta(ex, op.item.menge, op.item.einheit); if (op.item.menge == null) ex.status = 'da'; ex.seit = op.item.seit; } else h.vorrat.push(clone(op.item)); break; }
    case 'vr.set': { const it = vr(op.itemId); if (it) Object.assign(it, clone(op.patch)); break; }
    case 'vr.delta': applyDelta(vr(op.itemId), op.d, op.e); break;
    case 'vr.kauf': { // gekauft: Menge dazu, frisch datiert
      let it = vr(op.itemId) || findByName(h.vorrat, op.name);
      if (!it) { h.vorrat.push(clone(op.neu)); break; }
      if (op.m != null) applyDelta(it, op.m, op.e); else if (it.status !== 'da' || it.menge == null) { it.status = 'da'; }
      it.seit = op.seit; break;
    }
    case 'vr.put': if (!h.vorrat.some((x) => x.id === op.item.id)) h.vorrat.push(clone(op.item)); break;
    case 'vr.del': h.vorrat = h.vorrat.filter((x) => x.id !== op.itemId); break;
    case 'kal': h.kal = h.kal || {}; if (op.e == null) delete h.kal[op.date]; else h.kal[op.date] = clone(op.e); break;
    case 'swap': { // nur tauschen, wenn beide Tage noch so sind wie beim Antippen
      if (!S.woche) break; if (sig(entryFor(h, op.a)) !== op.ea || sig(entryFor(h, op.b)) !== op.eb) break;
      h.kal = h.kal || {}; h.kal[op.b] = clone(op.na); if (op.nb.t === '_del') delete h.kal[op.a]; else h.kal[op.a] = clone(op.nb); break;
    }
    case 'pers': h.pers = h.pers || {}; if (op.n == null) delete h.pers[op.date]; else h.pers[op.date] = op.n; break;
    case 'fav': h.fav = h.fav || {}; h.fav[op.rid] = !!op.on; break;
    case 'ort': { const k = norm(op.name); h.lernen[k] = Object.assign({ n: op.name, c: 0 }, h.lernen[k] || {}, { ort: op.ort }); break; }
    case 'kochen': { // nur wenn noch nicht gekocht – sonst zieht ein zweites Handy nicht nochmals ab
      const e = h.eintraege[op.key] || {}; if (e.gekocht) break;
      const abzug = clone(op.abzug);
      for (const d of abzug) { const it = vr(d.itemId); if (!it) continue; if (d.leer) { d.vorher = { menge: it.menge, status: it.status, einheit: it.einheit }; it.menge = null; it.status = 'leer'; } else applyDelta(it, d.d, d.e); }
      h.eintraege[op.key] = Object.assign({}, e, { gekocht: true, am: op.am, abzug }); break;
    }
    case 'ungekocht': {
      const e = h.eintraege[op.key] || {}; if (!e.gekocht) break;
      for (const d of e.abzug || []) { const it = vr(d.itemId); if (!it) continue; if (d.leer) { if (it.status === 'leer' && d.vorher) Object.assign(it, d.vorher); } else applyDelta(it, -d.d, d.e); }
      h.eintraege[op.key] = Object.assign({}, e, { gekocht: false, abzug: null }); break;
    }
  }
}
function commit(ops, toastMsg, undoOps) {
  for (const op of ops) S.pending.push(Object.assign({ id: uid(), at: Date.now() }, op));
  ls.set('pending', S.pending);
  render();
  if (toastMsg) toast(toastMsg, undoOps && undoOps.length ? () => commit(undoOps) : null);
  scheduleSync();
}

// ---------- Vorrat-Abgleich ----------
function matchVorrat(h, name) { return findByName(h.vorrat, name) || (synonym(name) ? findByName(h.vorrat, synonym(name)) : null); }
function onList(h, name) { return h.einkauf.some((x) => same(x.name, name) || (synonym(name) && same(x.name, synonym(name)))); }
function zStatus(h, z) {
  if (z.immer) return 'immer';
  const v = matchVorrat(h, z.name);
  let s;
  if (!v || v.status === 'leer') s = 'fehlt';
  else if (v.menge != null && z.menge != null && sameDim(v.einheit, z.einheit)) s = toBase(v.menge, v.einheit)[0] + 1e-9 < toBase(z.menge, z.einheit)[0] ? 'wenig' : 'da';
  else s = v.status === 'wenig' ? 'wenig' : 'da';
  if (s !== 'da' && onList(h, z.name)) s = 'liste';
  return s;
}

// ---------- Kalender (Plan über das Datum) ----------
// woche.json (Claude): rezepte, plan{datum:{r,reste}}, frei{datum:text}, offen[ids], mittag{datum:text}
// haushalt.json (App): kal{datum:{t:'r'|'eigen'|'aus'|'wunsch'|'leer', r?, text?, reste?, moved?}}, pers{datum:n}, fav{rid:true}
function normWoche(w) {
  if (!w) return null;
  if (w.version === 2 || w.rezepte) return Object.assign({ rezepte: {}, plan: {}, frei: {}, offen: [], mittag: {} }, w);
  w.gerichte = w.gerichte || {};
  const plan = {}; for (const [d, id] of Object.entries(w.plan || {})) if (id) plan[d] = { r: id, reste: (w.gerichte[id] || {}).reste || '' };
  return { version: 2, rezepte: w.gerichte || {}, plan, frei: w.frei || {}, offen: [], mittag: w.mittag || {}, fruehstueck: w.fruehstueck };
}
function rez(id) { const r = S.woche && S.woche.rezepte[id]; return r ? Object.assign({ id }, r) : null; }
function claudeEntry(date) {
  const p = (S.woche.plan || {})[date]; if (p && rez(p.r)) return { t: 'r', r: p.r, reste: p.reste || '', claude: true };
  const f = (S.woche.frei || {})[date]; if (f) return { t: 'aus', text: f, claude: true };
  return null;
}
function entryFor(h, date) {
  const k = h.kal && h.kal[date]; const c = claudeEntry(date);
  if (k) {
    const stale = k.hid !== undefined && (c ? (c.r || c.text) : null) !== k.hid; // Claude hat den Tag seither neu geplant
    if (!stale && !(k.t === 'r' && !rez(k.r))) return k.t === 'leer' ? null : k;
  }
  return c;
}
function hidOf(date) { const c = claudeEntry(date); return c ? (c.r || c.text) : null; }
function dishFor(h, date) { const e = entryFor(h, date); return e && e.t === 'r' ? rez(e.r) : null; }
function ekey(date, rid) { return date + '|' + rid; }
function persFor(h, date, r) { return (h.pers && h.pers[date]) || (r && r.portionen) || 3; }
function niceRound(m, e) {
  if (e === 'g' || e === 'ml') return m >= 100 ? Math.round(m / 10) * 10 : Math.max(5, Math.round(m / 5) * 5);
  if (e === 'kg' || e === 'l') return Math.max(0.1, Math.round(m * 10) / 10);
  if (e === 'dl') return Math.max(0.5, Math.round(m * 2) / 2);
  if (e === 'EL' || e === 'TL') return Math.max(0.5, Math.round(m * 2) / 2);
  return Math.max(1, Math.ceil(m - 0.15)); // Stück, Packungen, Gläser, Scheiben, Portionen: ganze Zahlen
}
function zutatenFor(h, date, r) {
  const f = persFor(h, date, r) / (r.portionen || 3);
  return (r.zutaten || []).map((z) => (z.menge == null || f === 1 ? z : Object.assign({}, z, { menge: niceRound(z.menge * f, z.einheit) })));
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
function isFav(h, rid, st) { if (h.fav && h.fav[rid] !== undefined) return h.fav[rid]; return ((st || stats(h))[rid] || {}).sterne === 3; }
function placedAhead(h, rid) { for (let i = -3; i < 60; i++) { const e = entryFor(h, addDays(today(), i)); if (e && e.t === 'r' && e.r === rid) return true; } return false; }
function offenList(h) {
  const ids = new Set(S.woche.offen || []);
  for (const [d, p] of Object.entries(S.woche.plan || {})) if (d >= addDays(today(), -3) && p && p.r) ids.add(p.r);
  return [...ids].filter((id) => rez(id) && !placedAhead(h, id) && !Object.keys(h.eintraege || {}).some((k) => k.endsWith('|' + id) && h.eintraege[k].gekocht));
}
function rawKal(h, date) { return h.kal && h.kal[date] ? clone(h.kal[date]) : null; }
function plain(e) { if (!e) return { t: 'leer' }; const x = clone(e); delete x.claude; return x; }
function setDay(date, e, msg) {
  const h = H(); let ne = e;
  if (ne) { ne = Object.assign({}, ne, { hid: hidOf(date) }); if (ne.t === 'leer' && ne.hid == null) ne = null; }
  const before = entryFor(h, date);
  const disp = before && before.t === 'r' && !(ne && ne.t === 'r' && ne.r === before.r) && !placedElsewhere(h, before.r, date) && !(h.eintraege[ekey(date, before.r)] || {}).gekocht;
  commit([{ t: 'kal', date, e: ne }], msg + (disp ? ' · ' + rez(before.r).titel + ' liegt unter «Noch nicht eingeplant»' : ''), [{ t: 'kal', date, e: rawKal(h, date) }]);
}
function placedElsewhere(h, rid, notDate) { for (let i = -3; i < 60; i++) { const d = addDays(today(), i); if (d === notDate) continue; const e = entryFor(h, d); if (e && e.t === 'r' && e.r === rid) return true; } return false; }
function moveDay(from, to, silentSame) {
  if (from === to) return;
  const h = H(); const a = entryFor(h, from), b = entryFor(h, to);
  const na = plain(a); if (na.t === 'r') na.moved = true; na.hid = hidOf(to);
  const nb = b ? plain(b) : { t: 'leer' }; if (nb.t === 'r') nb.moved = true; nb.hid = hidOf(from);
  if (nb.t === 'leer' && nb.hid == null) nb.t = '_del';
  commit([{ t: 'swap', a: from, b: to, ea: sig(a), eb: sig(b), na, nb }], 'Verschoben auf ' + shortDate(to) + (b ? ' (getauscht)' : ''),
    [{ t: 'kal', date: to, e: rawKal(h, to) }, { t: 'kal', date: from, e: rawKal(h, from) }]);
}
function sig(e) { return e ? (e.t + ':' + (e.r || e.text || '')) : ''; }
function entryTitle(e) {
  if (!e) return 'frei';
  if (e.t === 'r') { const r = rez(e.r); return r ? r.titel : 'Rezept fehlt'; }
  if (e.t === 'wunsch') return 'Wunsch: ' + (e.text || '');
  return e.text || (e.t === 'aus' ? 'Auswärts' : 'Eigenes Gericht');
}
function entryMeta(h, date, e) {
  if (!e) return 'antippen zum Planen';
  if (e.t === 'r') { const r = rez(e.r); const bits = [r.zeit]; if (e.moved) bits.push('verschoben' + (e.reste ? ' – Reste prüfen' : '')); else if (e.reste) bits.push(e.reste); const p = h.pers && h.pers[date]; if (p) bits.push(p + ' Portionen'); return bits.filter(Boolean).join(' · '); }
  if (e.t === 'wunsch') return 'Claude plant das bei der nächsten Planung';
  if (e.t === 'eigen') return 'eigenes Gericht';
  return e.t === 'aus' ? 'kein Kochen' : '';
}
function mittagFor(h, date) { const m = (S.woche.mittag || {})[date]; if (!m) return ''; const y = addDays(date, -1); return (h.kal && h.kal[y]) || (h.kal && h.kal[date] && h.kal[date].t !== 'r') ? '' : m; }
function missing(h, date) {
  const r = dishFor(h, date); if (!r || (h.eintraege[ekey(date, r.id)] || {}).gekocht || date < today()) return false;
  return zutatenFor(h, date, r).some((z) => ['fehlt', 'wenig'].includes(zStatus(h, z)));
}

// ---------- Aktionen am Tag ----------
function gekocht(date, r) {
  const h = H(); const key = ekey(date, r.id); const was = h.eintraege[key] || {};
  if (was.gekocht) { commit([{ t: 'ungekocht', key }], 'Nicht gekocht – Vorrat zurückgebucht', [{ t: 'kochen', key, am: was.am || today(), abzug: was.abzug || [] }]); return; }
  const abzug = []; const work = clone(h);
  for (const z of zutatenFor(h, date, r)) {
    if (z.immer) continue;
    const v = matchVorrat(work, z.name); if (!v || v.status === 'leer') continue;
    if (z.ganz) { abzug.push({ itemId: v.id, leer: true }); v.status = 'leer'; v.menge = null; continue; }
    if (v.menge != null && z.menge != null && sameDim(v.einheit, z.einheit)) {
      const take = Math.min(toBase(v.menge, v.einheit)[0], toBase(z.menge, z.einheit)[0]);
      const d = -r3(fromBase(take, v.einheit)); abzug.push({ itemId: v.id, d, e: v.einheit }); applyDelta(v, d, v.einheit);
    }
  }
  const n = new Set(abzug.map((d) => d.itemId)).size;
  commit([{ t: 'kochen', key, am: today(), abzug }], n ? 'Gekocht · ' + n + ' Zutaten vom Vorrat abgezogen' : 'Als gekocht markiert', [{ t: 'ungekocht', key }]);
}
function fehlendAufListe(date, r) {
  const h = H(); const ops = [];
  for (const z of zutatenFor(h, date, r)) {
    const s = zStatus(h, z); if (s !== 'fehlt' && s !== 'wenig') continue;
    let m = z.menge ?? null, e = z.einheit || '';
    const v = matchVorrat(h, z.name);
    if (s === 'wenig' && v && v.menge != null && m != null && sameDim(v.einheit, e)) m = niceRound(fromBase(toBase(m, e)[0] - toBase(v.menge, v.einheit)[0], e), e);
    ops.push({ t: 'ek.add', item: { id: uid(), name: z.name, menge: m, einheit: m != null ? e : '', kat: katFor(h, z.name) } });
  }
  if (!ops.length) { toast('Alles da oder schon auf der Liste'); return; }
  commit(ops, ops.length + ' Zutaten auf der Liste', ops.map((o) => ({ t: 'ek.del', itemId: o.item.id })));
}

// ---------- Heute ----------
function renderHeute(h) {
  if (!S.day) S.day = today();
  const date = S.day; const e = entryFor(h, date); const r = e && e.t === 'r' ? rez(e.r) : null;
  const wd = weekDates(weekStart(date)); let anyMiss = false;
  const strip = wd.map((d) => { const miss = missing(h, d); if (miss) anyMiss = true; const x = pd(d);
    return '<button data-act="goday" data-d="' + d + '" aria-current="' + (d === date ? 'date' : 'false') + '" class="' + (d === today() ? 'td' : '') + '" aria-label="' + esc(dayLabel(d)) + (miss ? ', es fehlt etwas' : '') + '"><span>' + WT[x.getDay()] + '</span><b>' + x.getDate() + '</b>' + (miss ? '<i class="miss"></i>' : '') + '</button>'; }).join('');
  let html = '<div class="daynav"><button class="iconbtn" data-act="day" data-d="-1" aria-label="Vorheriger Tag">' + ICON.left + '</button>' +
    '<div class="lbl"><b>' + esc(dayLabel(date)) + '</b><span>' + relLabel(date) + (date !== today() ? ' · <button class="linkbtn" data-act="today">zu heute</button>' : '') + '</span></div>' +
    '<button class="iconbtn" data-act="day" data-d="1" aria-label="Nächster Tag">' + ICON.right + '</button></div>' +
    '<div class="strip">' + strip + '</div>' + (anyMiss ? '<p class="legend"><i></i>Punkt = es fehlt noch etwas fürs Abendessen</p>' : '');
  const mit = mittagFor(h, date);
  if (!r) {
    const t = e ? entryTitle(e) : 'Noch nichts geplant';
    html += '<div class="card"><div class="eyebrow">Abendessen</div><div class="dish-title">' + esc(t) + '</div>' +
      (e ? '<p class="sub">' + esc(entryMeta(h, date, e)) + '</p>' : '') +
      '<div class="row2">' + (!e || e.t === 'wunsch' ? '<button class="btn primary" data-act="pickfav" data-d="' + date + '">' + ICON.heart + ' Liebling wählen</button>' : '') +
      '<button class="btn line" data-act="openday" data-d="' + date + '">Ändern</button></div></div>';
    if (mit) html += '<div class="mittag">Mittag <b>' + esc(mit) + '</b></div>';
    $('#view').innerHTML = html; return;
  }
  const en = h.eintraege[ekey(date, r.id)] || {};
  const zs = zutatenFor(h, date, r).map((z) => ({ z, s: en.gekocht ? (z.immer ? 'immer' : 'verw') : zStatus(h, z) }));
  const need = zs.filter((x) => x.s !== 'immer'); const ok = need.filter((x) => x.s === 'da').length;
  const nMiss = zs.filter((x) => x.s === 'fehlt' || x.s === 'wenig').length;
  const fav = isFav(h, r.id);
  html += '<div class="card"><div class="ctop"><div class="eyebrow">Abendessen' + (date === today() ? ' · heute' : '') + '</div>' +
    '<button class="iconbtn fav" data-act="fav" data-r="' + esc(r.id) + '" aria-pressed="' + fav + '" aria-label="' + (fav ? 'Aus den Lieblingen entfernen' : 'Zu den Lieblingen') + '">' + (fav ? ICON.heartOn : ICON.heart) + '</button></div>' +
    '<div class="dish-title">' + esc(r.titel) + '</div>' + (r.untertitel ? '<p class="sub">' + esc(r.untertitel) + '</p>' : '') +
    '<div class="chips">' + [r.zeit, r.methode].filter(Boolean).map((c) => '<span class="chip">' + esc(c) + '</span>').join('') +
    (e.moved ? '<span class="chip warm">verschoben' + (e.reste ? ' – Reste-Hinweis prüfen' : '') + '</span>' : e.reste ? '<span class="chip warm">' + esc(e.reste) + '</span>' : '') + '</div>' +
    '<div class="persrow"><span>Portionen</span><div class="stepper"><button data-act="pers" data-d="-1" aria-label="eine Portion weniger">−</button><span>' + persFor(h, date, r) + '</span><button data-act="pers" data-d="1" aria-label="eine Portion mehr">+</button></div></div>' +
    '<button class="btn primary" data-act="cook">' + ICON.play + ' Kochen starten</button>' +
    '<div class="row2"><button class="btn line" data-act="gekocht" aria-pressed="' + (en.gekocht ? 'true' : 'false') + '">' + ICON.check + (en.gekocht ? ' Gekocht' : ' Gekocht') + '</button>' +
    '<button class="btn line" data-act="openday" data-d="' + date + '">Ändern</button></div></div>';
  if (mit) html += '<div class="mittag">Mittag <b>' + esc(mit) + '</b></div>';
  html += '<h2 class="sec">Zutaten <small>' + (en.gekocht ? 'verwendet' : ok + ' von ' + need.length + ' da') + '</small></h2>' +
    (nMiss && !en.gekocht ? '<button class="btn line" data-act="fehlend">' + ICON.einkauf + ' Fehlendes auf die Liste (' + nMiss + ')</button>' : '') + '<div class="ing">' +
    zs.map(({ z, s }, i) => {
      const lab = { da: 'da', wenig: 'wenig', fehlt: 'fehlt', liste: 'auf Liste', immer: 'immer da', verw: '' }[s];
      const btn = s === 'fehlt' || s === 'wenig';
      return '<div class="r"><div class="nm"><b>' + esc(z.name) + '</b>' + (z.info ? '<span>' + esc(z.info) + '</span>' : '') + '</div>' +
        '<span class="qty">' + esc(fmtQty(z.menge, z.einheit)) + '</span>' +
        (btn ? '<button class="st ' + s + ' stb" data-act="zadd" data-i="' + i + '" aria-label="' + esc(z.name) + ' ' + lab + ', auf die Einkaufsliste">' + lab + ' +</button>' : lab ? '<span class="st ' + s + '">' + lab + '</span>' : '') + '</div>';
    }).join('') + '</div>';
  if (r.steamer && r.steamer.length) html += '<div class="steamer"><div class="h">Steamer · Dämpfen 100 °C</div>' + r.steamer.map((s) => '<b>' + esc(s[0]) + '</b><span>' + esc(s[1]) + '</span>').join('') + '</div>';
  html += '<details class="rez"' + (ls.get('rezOpen', false) ? ' open' : '') + '><summary>Rezept</summary><div><ol class="steps">' + (r.schritte || []).map((s) => '<li><span>' + esc(stepText(s)) + '</span></li>').join('') + '</ol>' +
    (r.hinweise || []).map((x) => '<div class="hint"><b>' + esc(x.titel) + '</b>' + esc(x.text) + '</div>').join('') + '</div></details>';
  if (en.gekocht || date <= today()) {
    const seg = (field, opts, lab) => '<div class="seg" role="group" aria-label="' + lab + '">' + opts.map(([v, l, al]) => '<button data-act="rate" data-f="' + field + '" data-v="' + v + '" aria-pressed="' + (en[field] === v ? 'true' : 'false') + '"' + (al ? ' aria-label="' + al + '"' : '') + '>' + l + '</button>').join('') + '</div>';
    html += '<div class="card rate"><h2 class="sec">Bewertung</h2>' +
      '<div class="lab">Wie wars?</div>' + seg('sterne', [[1, '★', '1 Stern'], [2, '★★', '2 Sterne'], [3, '★★★', '3 Sterne – kommt zu den Lieblingen']], 'Sterne') +
      '<div class="lab">Kind hat gegessen</div>' + seg('kind', [['gut', 'alles', 'Kind hat alles gegessen'], ['teils', 'teils', 'Kind hat teilweise gegessen'], ['nicht', 'nichts', 'Kind hat nichts gegessen']], 'Kind') +
      '<label class="lab" for="notiz">Notiz</label><textarea id="notiz" data-key="' + esc(ekey(date, r.id)) + '" placeholder="z. B. weniger Salz, Menge war zu viel">' + esc(en.notiz || '') + '</textarea></div>';
  }
  $('#view').innerHTML = html;
}

// ---------- Woche (Montag bis Sonntag) ----------
function renderWoche(h) {
  if (!S.wk) S.wk = defaultWeek();
  const ds = weekDates(S.wk); const cur = S.wk === defaultWeek();
  S.wkSlots = ds.map((d) => entryFor(h, d));
  let html = '<div class="wknav"><button class="iconbtn" data-act="wk" data-d="-1" aria-label="Vorherige Woche">' + ICON.left + '</button>' +
    '<div class="lbl"><b>KW ' + kwNum(S.wk) + '</b><span>' + pd(ds[0]).getDate() + '. ' + (pd(ds[0]).getMonth() !== pd(ds[6]).getMonth() ? MON[pd(ds[0]).getMonth()].slice(0, 3) + ' ' : '') + '– ' + pd(ds[6]).getDate() + '. ' + MON[pd(ds[6]).getMonth()] +
    (S.wk === weekStart(today()) ? ' · diese Woche' : S.wk === weekStart(addDays(today(), 7)) ? ' · nächste Woche' : '') + (cur ? '' : ' · <button class="linkbtn" data-act="wktoday">' + (pd(today()).getDay() % 6 === 0 ? 'zu nächster Woche' : 'zu heute') + '</button>') + '</span></div>' +
    '<button class="iconbtn" data-act="wk" data-d="1" aria-label="Nächste Woche">' + ICON.right + '</button></div>';
  html += '<div class="wk" id="wk">' + ds.map((d) => { const x = pd(d); return '<div class="d' + (d === today() ? ' today' : '') + '"><span>' + WT[x.getDay()] + '</span><b>' + x.getDate() + '</b></div>'; }).join('') +
    '<div class="cards" id="wkCards" style="grid-row: 1 / span 7">' + cardsHtml(h, S.wkSlots, ds) + '</div></div>' +
    '<p class="muted center">Antippen zum Ändern · am Griff oder lange drücken zum Verschieben</p>';
  const off = offenList(h);
  if (off.length) html += '<div class="card"><h2 class="sec">Noch nicht eingeplant</h2><div class="sugg">' + off.map((id) => '<button data-act="offen" data-r="' + esc(id) + '">' + esc(rez(id).titel) + '</button>').join('') + '</div><p class="muted">Antippen und einen Tag wählen.</p></div>';
  html += '<div class="card"><label class="sec" for="wunsch" style="font-weight:700">Wunsch für die nächste Planung</label><textarea id="wunsch" placeholder="z. B. mal wieder Gschwellti mit Käse">' + esc(h.wunsch || '') + '</textarea></div>';
  $('#view').innerHTML = html;
}
function cardsHtml(h, slots, ds) {
  return slots.map((e, i) => {
    const d = ds[i]; const r = e && e.t === 'r' ? rez(e.r) : null;
    const done = r && (h.eintraege[ekey(d, r.id)] || {}).gekocht;
    const cls = !e ? ' free' : e.t === 'wunsch' ? ' wish' : e.t === 'aus' ? ' out' : e.t === 'eigen' ? ' own' : '';
    return '<div class="c' + cls + (done ? ' done' : '') + '" data-i="' + i + '"><button class="t" data-act="openday" data-d="' + d + '"><b>' + esc(entryTitle(e)) + '</b><span>' + esc(entryMeta(h, d, e)) + '</span></button>' +
      (done ? '<span class="tag">' + (((h.eintraege[ekey(d, r.id)] || {}).sterne) ? '★'.repeat(h.eintraege[ekey(d, r.id)].sterne) : 'gekocht') + '</span>' : '') + (e ? '<span class="handle" data-handle="' + i + '" aria-hidden="true">' + ICON.grip + '</span>' : '<span class="handle" aria-hidden="true"></span>') + '</div>';
  }).join('');
}
let drag = null, press = null;
function fixedDay(h, d, e) { return d < today() || (e && e.t === 'r' && (h.eintraege[ekey(d, e.r)] || {}).gekocht); }
function startDrag(i, y, pid) {
  const box = $('#wkCards'); if (!box || !S.wkSlots) return;
  const ds = weekDates(S.wk); const h = H();
  if (!S.wkSlots[i] || fixedDay(h, ds[i], S.wkSlots[i])) { toast(ds[i] < today() ? 'Vergangene Tage bleiben, wie sie sind' : 'Schon gekocht'); return; }
  drag = { i, t: i, y0: y, dates: ds, id: pid };
  try { box.setPointerCapture(pid); } catch (e) { /* ok */ }
  box.children[i].classList.add('drag');
  if (navigator.vibrate) navigator.vibrate(15);
}
function wkDown(e) {
  if (!$('#wkCards') || e.button > 0) return;
  const hd = e.target.closest('[data-handle]');
  if (hd && hd.dataset.handle !== undefined && hd.dataset.handle !== '') { e.preventDefault(); startDrag(+hd.dataset.handle, e.clientY, e.pointerId); return; }
  const c = e.target.closest('#wkCards .c'); if (!c) return;
  press = { x: e.clientX, y: e.clientY, pid: e.pointerId, t: setTimeout(() => { const p = press; press = null; if (p) { lastAct = Date.now() + 600; startDrag(+c.dataset.i, p.y, p.pid); } }, 400) };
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
function sheet(title, body, handler) {
  $('#layer').innerHTML = '<div class="scrim"><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="shT"><div class="shead"><h3 id="shT">' + esc(title) + '</h3><button class="iconbtn" data-x="close" aria-label="Schliessen">' + ICON.x + '</button></div>' + body + '</div></div>';
  focusSheet();
  setLayerHandler((ev) => {
    if (ev.target.classList.contains('scrim')) return closeLayer();
    const b = ev.target.closest('[data-x]'); if (!b) return;
    if (b.dataset.x === 'close') return closeLayer();
    handler(b, ev);
  });
}
function openDay(date) {
  const h = H(); const e = entryFor(h, date); const claude = claudeEntry(date);
  const done = e && e.t === 'r' && (h.eintraege[ekey(date, e.r)] || {}).gekocht; const past = date < today();
  const btn = (x, label, cls) => '<button class="btn ' + (cls || 'line') + ' left" data-x="' + x + '">' + label + '</button>';
  sheet(dayLabel(date), '<p class="muted">Jetzt: <b>' + esc(entryTitle(e)) + '</b>' + (done ? ' · gekocht' : '') + '</p>' +
    (e && e.t === 'r' ? '<button class="btn primary" data-x="view">' + ICON.play + ' Ansehen · Portionen · Zutaten</button>' : '') +
    '<div class="grid2">' + btn('rezept', ICON.book + ' Rezept wählen', e && e.t === 'r' ? 'line' : 'primary') + btn('eigen', ICON.pen + ' Eigenes Gericht') + btn('aus', ICON.out + ' Auswärts') + btn('reste', ICON.check + ' Reste') +
    (!past && !(e && e.t === 'r') ? btn('wunsch', ICON.star + ' Wunsch an Claude') : '') +
    (e && !done && !past ? btn('move', ICON.move + ' Verschieben') : '') + (e && !done ? btn('leer', ICON.x + ' Leeren') : '') + '</div>' +
    (h.kal && h.kal[date] && claude ? '<button class="btn line" data-x="reset">Claudes Plan wiederherstellen</button>' : ''), (b) => {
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
function openText(date, t, title, ph, val) {
  sheet(title + ' · ' + shortDate(date), '<div><label for="txIn">' + (t === 'wunsch' ? 'Was wünscht ihr euch?' : 'Was gibt es?') + '</label><input class="txt" id="txIn" maxlength="80" placeholder="' + esc(ph) + '" value="' + esc(val || '') + '"></div>' +
    '<button class="btn primary" data-x="ok">Speichern</button>', (b) => {
    if (b.dataset.x !== 'ok') return;
    const v = $('#txIn').value.trim(); if (!v) { $('#txIn').focus(); return; }
    closeLayer(); setDay(date, { t, text: v.slice(0, 80) }, t === 'wunsch' ? 'Wunsch eingetragen – Claude plant ihn ein' : shortDate(date) + ': ' + v);
  });
  const save = () => { const v = $('#txIn').value.trim(); if (!v) return closeLayer(); closeLayer(); setDay(date, { t, text: v.slice(0, 80) }, t === 'wunsch' ? 'Wunsch eingetragen – Claude plant ihn ein' : shortDate(date) + ': ' + v.slice(0, 40)); };
  sheetEnter = save; const l = $('#layer'); const inner = l.onclick; l.onclick = (ev) => { if (ev.target.classList.contains('scrim')) return save(); inner(ev); };
  setTimeout(() => { const i = $('#txIn'); if (i) i.focus(); }, 50);
}
function openMove(from, rid) {
  const h = H(); const startD = from && from > today() ? addDays(from, -3) : today();
  const uniq = []; for (let i = 0; uniq.length < 14 && i < 30; i++) { const d = addDays(startD, i); if (d < today() || d === from) continue; const e = entryFor(h, d); if (e && e.claude && e.t === 'aus') continue; uniq.push(d); }
  const title = rid ? rez(rid).titel : 'Verschieben';
  sheet(title, '<p class="muted">Auf welchen Tag?' + (rid ? ' Ein geplantes Gericht dort kommt zu «Noch nicht eingeplant».' : ' Ist der Tag belegt, wird getauscht.') + '</p><div class="days">' + uniq.map((d) => { const e = entryFor(h, d);
    return '<button class="dayb" data-x="to" data-d="' + d + '"><b>' + shortDate(d) + '</b><span>' + esc(e ? entryTitle(e) : 'frei') + '</span></button>'; }).join('') + '</div>', (b) => {
    if (b.dataset.x !== 'to') return; closeLayer();
    if (rid) setDay(b.dataset.d, { t: 'r', r: rid }, rez(rid).titel + ' am ' + shortDate(b.dataset.d));
    else moveDay(from, b.dataset.d);
  });
}
const GRUPPEN = [['offen', 'Noch offen'], ['fav', 'Lieblinge'], ['klassiker', 'Klassiker'], ['fest', 'Besondere Tage'], ['alle', 'Alle']];
function openPicker(date, gruppe) {
  const h = H(); const st = stats(h); const off = new Set(offenList(h));
  let g = gruppe || (Object.keys(S.woche.rezepte).some((id) => isFav(h, id, st)) ? 'fav' : 'alle'), fast = false, q = '';
  const planned = {}; for (let i = -1; i < 30; i++) { const d = addDays(today(), i); const e = entryFor(h, d); if (e && e.t === 'r' && !planned[e.r]) planned[e.r] = d; }
  const list = () => {
    const seen = new Map(); const words = norm(q).split(' ').filter(Boolean);
    for (const [id, r] of Object.entries(S.woche.rezepte)) {
      if (!words.length) {
        if (g === 'offen' && !off.has(id)) continue;
        if (g === 'fav' && !isFav(h, id, st)) continue;
        if ((g === 'klassiker' || g === 'fest') && r.gruppe !== g) continue;
      } else if (!words.every((w) => norm(r.titel + ' ' + (r.untertitel || '')).includes(w))) continue;
      if (fast && !(r.minuten && r.minuten <= 20)) continue;
      const key = norm(r.titel); const x = st[id] || {};
      const prev = seen.get(key); if (prev && (prev.x.last || '') >= (x.last || '')) continue;
      seen.set(key, { id, r, x });
    }
    return [...seen.values()].sort((a, b) => (isFav(h, b.id, st) - isFav(h, a.id, st)) || a.r.titel.localeCompare(b.r.titel, 'de'));
  };
  const dm = (d) => { const x = pd(d); return x.getDate() + '.' + (x.getMonth() + 1) + '.'; };
  const listHtml = () => { const items = list();
    return items.length ? items.map(({ id, r, x }) => '<button class="r rowbtn" data-x="pick" data-r="' + esc(id) + '"><span class="nm pl"><b>' + esc(r.titel) + '</b><span>' +
      esc([r.zeit, x.sterne ? '★'.repeat(x.sterne) : '', planned[id] ? 'geplant ' + shortDate(planned[id]) : x.last ? 'zuletzt ' + dm(x.last) : ''].filter(Boolean).join(' · ')) + '</span></span></button>').join('')
      : '<p class="empty">' + (q ? 'Nichts gefunden für «' + esc(q) + '».' : g === 'fav' ? 'Noch keine Lieblinge. Mit ★★★ oder dem Herz kommen Rezepte hierher.' : fast ? 'Nichts unter 20 Minuten in dieser Gruppe – «Alle» probieren.' : 'Nichts gefunden.') + '</p>'; };
  const draw = () => {
    sheet('Rezept für ' + shortDate(date), '<div class="seg">' + GRUPPEN.filter(([k]) => k !== 'offen' || off.size).map(([k, l]) => '<button data-x="g" data-g="' + k + '" aria-pressed="' + (g === k && !q) + '">' + l + (k === 'offen' ? ' (' + off.size + ')' : '') + '</button>').join('') +
      '<button data-x="fast" aria-pressed="' + fast + '">≤ 20 Min</button></div>' +
      '<input class="txt" id="pkQ" placeholder="Alle Rezepte durchsuchen" value="' + esc(q) + '" autocomplete="off" enterkeyhint="search">' +
      '<div class="list" id="pkList">' + listHtml() + '</div>', (b) => {
      const x = b.dataset.x;
      if (x === 'g') { g = b.dataset.g; q = ''; draw(); }
      if (x === 'fast') { fast = !fast; draw(); }
      if (x === 'pick') { closeLayer(); setDay(date, { t: 'r', r: b.dataset.r }, rez(b.dataset.r).titel + ' am ' + shortDate(date)); }
    });
    const inp = $('#pkQ'); inp.oninput = () => { q = inp.value; $('#pkList').innerHTML = listHtml(); };
  };
  draw();
}

// ---------- Kochmodus ----------
let wakeLock = null, cookRedraw = null, wantLock = false;
async function lockScreen() { wantLock = true; try { if ('wakeLock' in navigator && !wakeLock && document.visibilityState === 'visible') { const wl = await navigator.wakeLock.request('screen'); if (!wantLock) { wl.release().catch(() => {}); return; } wakeLock = wl; wakeLock.addEventListener('release', () => { wakeLock = null; }); if (cookRedraw) cookRedraw(); const w = $('#wakeNote'); if (w) w.hidden = false; } } catch (e) { wakeLock = null; } }
function unlockScreen() { wantLock = false; if (wakeLock) { wakeLock.release().catch(() => {}); wakeLock = null; } }
function stepText(s) { return typeof s === 'string' ? s : s.text; }
const STEPSTOP = new Set(['best', 'packung', 'oder', 'kleine', 'kleiner', 'grosse', 'grosser', 'frische', 'gekochte', 'gehackte', 'passierte', 'neuen', 'gleich', 'einfrieren', 'servieren', 'stangen', 'scheiben', 'nature', 'migros', 'alnatura', 'optigal', 'pelican', 'longobardi', 'bronzo', 'sole', 'fein', 'braun', 'atlantisch', 'tiefkuhler', 'annas', 'anna', 'fertig', 'assortiert']);
const STEPALIAS = { parmigiano: ['parmesan'], rindshackfleisch: ['hack', 'hackfleisch'], milchdrink: ['milch'], kalbsbratkugeli: ['kugeli'], bratkugeli: ['kugeli'], risottoreis: ['reis'], langkornreis: ['reis'], basmatireis: ['reis'], lachsfilets: ['lachs'], lachsfilet: ['lachs'], dorschfilets: ['dorsch'], pouletschnitzel: ['poulet'], pouletbrust: ['poulet'], pouletschenkel: ['poulet'], kidneybohnen: ['bohnen'], raclettekase: ['raclette', 'kase'], lasagneblatter: ['lasagne', 'blatter'], eier: ['ei', 'eier'], pizzateig: ['teig'], halbrahm: ['rahm'], saucenhalbrahm: ['rahm'], kalbsgeschnetzeltes: ['fleisch', 'geschnetzeltes'], reibkase: ['kase'], blattspinat: ['spinat'], erbsli: ['erbsli', 'erbsen'] };
function stepZutaten(s, zs) { // Zutaten, die in diesem Schritt vorkommen
  if (s && typeof s === 'object' && Array.isArray(s.z)) return s.z.map((i) => zs[i]).filter(Boolean);
  const words = norm(stepText(s)).replace(/[^a-z0-9 ]/g, ' ').split(' ').filter(Boolean);
  const hit = (w) => [w, ...(STEPALIAS[w] || [])].some((k) => words.some((t) => k.length <= 3 ? t === k : t.startsWith(k.slice(0, Math.max(4, k.length - 2))) || (t.length >= 5 && k.endsWith(t))));
  return zs.filter((z) => norm(z.name).replace(/[^a-z0-9 ]/g, ' ').split(' ').filter((w) => (w.length >= 4 || STEPALIAS[w]) && !STEPSTOP.has(w)).some(hit));
}
function openCook(date, r) {
  const zs = zutatenFor(H(), date, r);
  let i = 0, showZ = false, lastNav = 0; const steps = r.schritte || [];
  const zrow = (z) => '<div><b>' + esc(z.name) + (z.info ? ' <small>' + esc(z.info) + '</small>' : '') + '</b><span>' + esc(fmtQty(z.menge, z.einheit) || (z.immer ? 'Vorrat' : '')) + '</span></div>';
  const draw = () => {
    const last = i >= steps.length - 1; const sz = stepZutaten(steps[i], zs);
    $('#layer').innerHTML = '<div class="cook" role="dialog" aria-modal="true" aria-label="Kochmodus: ' + esc(r.titel) + '">' +
      '<div class="bar"><button class="iconbtn" data-c="close" aria-label="Kochmodus schliessen">' + ICON.x + '</button><div class="info">' + esc(r.titel) + ' · ' + persFor(H(), date, r) + ' Portionen</div>' +
      '<button class="btn line small" data-c="zut" aria-pressed="' + showZ + '">' + (showZ ? 'Schritte' : 'Alle Zutaten') + '</button></div>' +
      '<div class="prog" aria-hidden="true">' + steps.map((_, k) => '<i class="' + (k <= i ? 'on' : '') + '"></i>').join('') + '</div>' +
      '<div class="body" aria-live="polite">' + (showZ ? '<div class="zl">' + zs.map(zrow).join('') + '</div>'
        : '<div class="num">Schritt ' + (i + 1) + ' von ' + steps.length + '</div>' +
          (sz.length ? '<div class="zl step-z">' + sz.map(zrow).join('') + '</div>' : '') +
          '<p class="step">' + esc(stepText(steps[i] || '')) + '</p>' +
          (i === 0 && r.steamer ? '<div class="steamer" style="margin-top:20px"><div class="h">Steamer · Dämpfen 100 °C</div>' + r.steamer.map((s) => '<b>' + esc(s[0]) + '</b><span>' + esc(s[1]) + '</span>').join('') + '</div>' : '')) + '</div>' +
      '<div class="wl">' + ICON.sun + (wakeLock ? 'Bildschirm bleibt an · wischen zum Blättern' : 'Wischen zum Blättern') + '</div>' +
      '<div class="nav"><button class="btn back" data-c="back" ' + (i === 0 ? 'disabled' : '') + '>Zurück</button>' +
      (last ? '<button class="btn next" data-c="close">Schliessen</button>' : '<button class="btn next" data-c="next">Weiter</button>') + '</div></div>';
  };
  const go = (d) => { if (Date.now() - lastNav < 250) return; lastNav = Date.now(); const ni = i + d; if (ni >= 0 && ni < steps.length) { i = ni; showZ = false; draw(); } };
  const close = () => { cookRedraw = null; document.removeEventListener('keydown', key); closeLayer(); if (S.tab !== 'einkauf') unlockScreen(); };
  const key = (e) => { if (e.key === 'Escape') close(); else if (e.key === 'ArrowRight') go(1); else if (e.key === 'ArrowLeft') go(-1); };
  draw(); focusSheet(); cookRedraw = draw; lockScreen(); document.addEventListener('keydown', key);
  setLayerHandler((e) => {
    const b = e.target.closest('[data-c]'); if (!b) return;
    const c = b.dataset.c;
    if (c === 'close') { if (b.classList.contains('next') && Date.now() - lastNav < 900) return; return close(); }
    if (c === 'zut') { showZ = !showZ; draw(); }
    if (c === 'next') go(1);
    if (c === 'back') go(-1);
  });
  const layer = $('#layer'); let tx = 0, ty = 0;
  layer.ontouchstart = (e) => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; };
  layer.ontouchend = (e) => { const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty; if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1); };
}

// ---------- Aktionen ----------
function addEinkauf(name, menge, einheit) {
  name = String(name).trim(); if (!name) return;
  const h = H();
  commit([{ t: 'ek.add', item: { id: uid(), name, menge: menge ?? null, einheit: einheit || '', kat: katFor(h, name) } }]);
}
function kaufOps(h, it) {
  const ops = [{ t: 'ek.del', itemId: it.id }], undo = [{ t: 'ek.put', item: clone(it) }];
  const v = matchVorrat(h, it.name);
  const neu = { id: uid(), name: it.name, ort: ortFor(h, it.name, it.kat), menge: it.menge ?? null, einheit: it.einheit || '', status: 'da', seit: today() };
  ops.push({ t: 'vr.kauf', itemId: v ? v.id : null, name: it.name, m: it.menge ?? null, e: it.einheit || '', seit: today(), neu });
  if (v) {
    if (it.menge != null && v.menge != null && sameDim(v.einheit, it.einheit)) undo.push({ t: 'vr.delta', itemId: v.id, d: -it.menge, e: it.einheit });
    else undo.push({ t: 'vr.set', itemId: v.id, patch: { menge: v.menge, einheit: v.einheit, status: v.status } });
    undo.push({ t: 'vr.set', itemId: v.id, patch: { seit: v.seit } });
  } else undo.push({ t: 'vr.del', itemId: neu.id });
  return [ops, undo];
}
const buying = new Map();
function toggleKauf(id) {
  if (buying.has(id)) { clearTimeout(buying.get(id)); buying.delete(id); render(); return; }
  buying.set(id, setTimeout(() => { buying.delete(id); kaufen(id); }, 1600));
  render();
}
function flushBuying() { for (const [id, t] of buying) { clearTimeout(t); buying.delete(id); kaufen(id, true); } }
function kaufen(id, silent) {
  const h = H(); const it = h.einkauf.find((x) => x.id === id); if (!it) return;
  const [ops, undo] = kaufOps(h, it);
  commit(ops, silent ? null : it.name + ' ist im Vorrat', undo);
}
function openLieferung() {
  const off = new Set();
  const draw = () => {
    const items = H().einkauf.filter((x) => x.migros);
    if (!items.length) { closeLayer(); return; }
    const n = items.filter((x) => !off.has(x.id)).length;
    $('#layer').innerHTML = '<div class="scrim"><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="shT">' +
      '<div class="shead"><h3 id="shT">Lieferung auspacken</h3><button class="iconbtn" data-l="cancel" aria-label="Schliessen">' + ICON.x + '</button></div>' +
      '<p class="muted">Was nicht gekommen ist, antippen. Es bleibt auf der Liste.</p>' +
      '<div class="list">' + items.map((it) => { const o = off.has(it.id); return '<button class="r rowbtn" data-l="' + esc(it.id) + '" aria-pressed="' + !o + '"><span class="chk"><i class="' + (o ? '' : 'on') + '"></i></span>' +
        '<span class="nm"><b class="' + (o ? 'gone' : '') + '">' + esc(it.name) + '</b><span>' + (o ? 'nicht gekommen' : esc(fmtQty(it.menge, it.einheit))) + '</span></span></button>'; }).join('') + '</div>' +
      '<div class="stick"><button class="btn primary nowrap" data-l="ok">' + n + ' in den Vorrat</button></div></div></div>';
  };
  draw();
  setLayerHandler((e) => {
    const b = e.target.closest('[data-l]');
    if (!b) { if (e.target.classList.contains('scrim')) closeLayer(); return; }
    const v = b.dataset.l;
    if (v === 'cancel') return closeLayer();
    if (v === 'ok') {
      closeLayer();
      const h = H(); let ops = [], undo = [], n = 0, k = 0;
      for (const cur of h.einkauf.filter((x) => x.migros)) {
        if (off.has(cur.id)) { ops.push({ t: 'ek.set', itemId: cur.id, patch: { migros: false } }); undo.push({ t: 'ek.set', itemId: cur.id, patch: { migros: true } }); k++; continue; }
        const [o, u] = kaufOps(h, cur); for (const op of o) applyOp(h, op); ops = ops.concat(o); undo = undo.concat(u); n++;
      }
      commit(ops, n + ' im Vorrat' + (k ? ', ' + k + ' auf der Liste' : ''), undo.reverse());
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
  return fetch('https://api.github.com/repos/' + encodeURIComponent(owner) + '/' + encodeURIComponent(repo) + path, Object.assign({}, opt, { headers, cache: 'no-store' }));
}
function httpErr(st) { return new Error(st === 401 ? 'Token ungültig oder abgelaufen' : st === 403 ? 'Token hat keine Berechtigung' : st === 404 ? 'Repo nicht gefunden oder Token ohne Zugriff' : 'GitHub-Fehler ' + st); }
async function getJson(path, etag) {
  const r = await gh('/contents/' + path, { headers: etag ? { 'If-None-Match': etag } : {} });
  if (r.status === 304) return { notModified: true };
  if (r.status === 404) return { missing: true };
  if (!r.ok) throw httpErr(r.status);
  const j = await r.json();
  return { data: JSON.parse(b64dec(j.content)), sha: j.sha, etag: r.headers.get('ETag') };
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
      const w = await getJson('woche.json', S.woche ? wocheEtag : null);
      if (w.data) {
        S.woche = normWoche(w.data); S.wocheMissing = false; wocheEtag = w.etag; ls.set('woche', S.woche); ls.set('wocheEtag', wocheEtag); S.dirtyRender = true;
      } else if (w.missing) { S.wocheMissing = true; S.dirtyRender = true; }
    } catch (e) { wocheErr = 'Wochenmenü: ' + (e.message || 'Fehler'); }
    // 2. Haushalt: neusten Stand holen, eigene Änderungen darauf anwenden, mit sha zurückschreiben
    let done = false;
    for (let tries = 0; tries < 5 && !done; tries++) {
      const r = await getJson('haushalt.json', S.pending.length ? null : hhEtag);
      let missing = false;
      if (r.data) { S.remote = { data: r.data, sha: r.sha }; hhEtag = r.etag; S.dirtyRender = true; }
      else if (r.missing) { missing = true; S.remote = { data: (S.remote && S.remote.data) || EMPTY(), sha: null }; } // nichts leeren: lokalen Stand behalten und neu anlegen
      if (!S.pending.length && !missing) { done = true; break; }
      const sent = S.pending.slice();
      const next = clone(S.remote.data); for (const op of sent) applyOp(next, op);
      const body = { message: 'App: ' + sent.length + ' Änderung(en)', content: b64enc(JSON.stringify(next)) };
      if (S.remote.sha) body.sha = S.remote.sha;
      const p = await gh('/contents/haushalt.json', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      if (p.status === 409 || p.status === 422) { hhEtag = null; await new Promise((ok) => setTimeout(ok, 300 + Math.random() * 700)); continue; }
      if (!p.ok) throw httpErr(p.status);
      const pj = await p.json();
      S.remote = { data: next, sha: pj.content.sha }; hhEtag = null;
      const sentIds = new Set(sent.map((o) => o.id));
      S.pending = S.pending.filter((o) => !sentIds.has(o.id)); S.dirtyRender = true;
      if (!S.pending.length) done = true;
    }
    ls.set('remote', S.remote); ls.set('pending', S.pending);
    if (!done) { setSync('err', 'Gleichzeitige Änderungen – neuer Versuch'); scheduleSync(4000); }
    else if (wocheErr) setSync('err', wocheErr);
    else setSync('ok');
  } catch (e) {
    setSync('err', e.message || 'Fehler');
    if (S.pending.length) scheduleSync(20000);
  } finally {
    syncing = false;
    if (S.dirtyRender) { S.dirtyRender = false; render(); }
  }
}
function syncHtml() {
  const m = { ok: ['ok', 'synchron'], busy: ['busy', 'sync…'], err: ['err', 'Fehler'], off: ['', 'offline'], demo: ['', 'Demo'] }[S.sync] || ['', ''];
  const p = S.pending.length && S.sync !== 'demo' ? ' · ' + S.pending.length + ' offen' : '';
  return '<span class="dot ' + m[0] + '"></span>' + m[1] + p;
}

// ---------- Rendering ----------
let lastScroll = 0, lastSwipe = 0, lastAct = 0, lastClose = 0, lastKey = '';
const TABS = ['heute', 'woche', 'einkauf', 'vorrat'];
const TITLES = { heute: 'Heute', woche: 'Woche', einkauf: 'Einkauf', vorrat: 'Vorrat' };
function shell() {
  document.body.innerHTML =
    '<header class="top"><div class="hin"><h1 id="title"></h1><button class="sync" id="sync" data-act="settings" aria-label="Status, Einstellungen öffnen"></button>' +
    '<button class="iconbtn" data-act="settings" aria-label="Einstellungen">' + ICON.gear + '</button></div></header>' +
    '<main id="main"><div class="wrap" id="view"></div></main>' +
    '<nav class="tabs" aria-label="Bereiche">' + TABS.map((t) => '<button data-tab="' + t + '">' + ICON[t] + '<span>' + TITLES[t] + '</span><b class="badge" id="badge-' + t + '" hidden></b></button>').join('') + '</nav>' +
    '<div id="layer"></div>';
}
function typing() { const a = document.activeElement; return a && a.closest && a.closest('#view') && (a.tagName === 'TEXTAREA' || (a.tagName === 'INPUT' && a.id !== 'addInput')); }
function render() {
  if (typing() || drag) { S.dirtyRender = true; return; }
  $('#title').textContent = S.tab === 'heute' && S.day && S.day !== today() ? 'Menü' : TITLES[S.tab];
  $('#sync').innerHTML = syncHtml();
  document.querySelectorAll('nav.tabs button').forEach((b) => b.setAttribute('aria-current', b.dataset.tab === S.tab ? 'page' : 'false'));
  const h = H();
  const badge = $('#badge-einkauf'); badge.hidden = !h.einkauf.length; badge.textContent = h.einkauf.length;
  if (!S.woche && (S.tab === 'heute' || S.tab === 'woche')) {
    $('#view').innerHTML = '<p class="empty">' + (S.wocheMissing ? 'Noch kein Wochenmenü. Claude legt es bei der nächsten Planung an.' : S.sync === 'err' ? 'Wochenmenü konnte nicht geladen werden. ' + esc(S.syncMsg) : 'Wochenmenü wird geladen…') + '</p>'; return;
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
  $('#listBody').innerHTML = isEk ? einkaufHtml(h) : vorratHtml(h, $('#addInput').value);
}
function einkaufHtml(h) {
  let html = '';
  const items = h.einkauf.slice().sort((a, b) => KAT_ORDER.indexOf(a.kat || 'Sonstiges') - KAT_ORDER.indexOf(b.kat || 'Sonstiges'));
  const nm = items.filter((x) => x.migros).length;
  if (nm) html += '<button class="btn dark" data-act="lieferung">' + ICON.check + ' Lieferung auspacken (' + nm + ')</button>';
  if (!items.length) return '<p class="empty">Die Liste ist leer.</p>';
  let cur = null, open = false;
  for (const it of items) {
    const k = it.kat || 'Sonstiges';
    if (k !== cur) { if (open) html += '</div>'; html += '<div class="grp">' + esc(k) + '</div><div class="list">'; cur = k; open = true; }
    const on = buying.has(it.id); const id = esc(it.id);
    html += '<div class="r' + (on ? ' buying' : '') + '"><button class="chk" data-act="kaufen" data-id="' + id + '" aria-pressed="' + on + '" aria-label="' + esc(it.name) + (on ? ' – nochmals tippen zum Zurücknehmen' : ' gekauft') + '"><i class="' + (on ? 'on' : '') + '"></i></button>' +
      '<button class="nm" data-act="kaufen" data-id="' + id + '" tabindex="-1"><b>' + esc(it.name) + '</b>' + (on ? '<span>gekauft – nochmals tippen zum Zurücknehmen</span>' : it.migros ? '<span class="mig">Migros-Korb</span>' : '') + '</button>' +
      '<button class="q" data-act="edit" data-kind="ek" data-id="' + id + '" aria-label="' + esc(it.name) + ' bearbeiten">' + (it.menge != null ? esc(fmtQty(it.menge, it.einheit)) : 'Menge') + '</button>' +
      '<button class="x" data-act="ekdel" data-id="' + id + '" aria-label="' + esc(it.name) + ' löschen">' + ICON.x + '</button></div>';
  }
  if (open) html += '</div>';
  return html + '<p class="muted">Selbst gekauft: Kreis antippen, dann ist es im Vorrat.</p><p class="muted wake" id="wakeNote"' + (wakeLock ? '' : ' hidden') + '>☀ Bildschirm bleibt an, solange die Liste offen ist</p>';
}
function vorratHtml(h, q) {
  let html = ''; const k = norm(q);
  if (!k) {
    const old = h.vorrat.filter((v) => v.status !== 'leer' && (v.ort === 'Früchte & Gemüse' || v.ort === 'Kühlschrank') && v.seit && daysBetween(v.seit, today()) >= 5)
      .sort((a, b) => (a.seit < b.seit ? -1 : 1)).slice(0, 5);
    if (old.length) html += '<div class="first"><b>Zuerst brauchen</b><p>' + old.map((v) => esc(v.name) + ' (seit ' + daysBetween(v.seit, today()) + ' Tagen)').join(' · ') + '</p></div>';
  }
  let shown = 0;
  for (const ort of ORTE) {
    const sk = synonym(q) ? norm(synonym(q)) : null;
    const items = h.vorrat.filter((v) => (v.ort || 'Vorratsschrank') === ort && (!k || norm(v.name).includes(k) || (sk && norm(v.name) === sk) || same(v.name, q))).sort((a, b) => a.name.localeCompare(b.name, 'de'));
    if (!items.length) continue; shown += items.length;
    html += '<div class="grp">' + esc(ort) + '</div><div class="list">' + items.map((v) => {
      const leer = v.status === 'leer'; const id = esc(v.id); const n = esc(v.name);
      let ctl;
      if (leer) ctl = onList(h, v.name) ? '<span class="st liste stbtn">auf Liste</span>' : '<button class="st fehlt stbtn stb" data-act="vrlist" data-id="' + id + '" aria-label="' + n + ' ist leer, auf die Einkaufsliste">leer · Liste +</button>';
      else if (v.menge != null) ctl = '<div class="stepper"><button data-act="step" data-id="' + id + '" data-d="-1" aria-label="' + n + ' weniger">−</button><span>' + esc(fmtQty(v.menge, v.einheit)) + '</span><button data-act="step" data-id="' + id + '" data-d="1" aria-label="' + n + ' mehr">+</button></div>';
      else ctl = '<button class="st ' + (v.status === 'wenig' ? 'wenig' : 'da') + ' stbtn stb" data-act="cycle" data-id="' + id + '" aria-label="' + n + ': ' + (v.status === 'wenig' ? 'wenig' : 'da') + ', antippen zum Ändern">' + (v.status === 'wenig' ? 'wenig ▾' : 'da ▾') + '</button>';
      return '<div class="r' + (leer ? ' leer' : '') + '"><button class="nm pl" data-act="edit" data-kind="vr" data-id="' + id + '" aria-label="' + n + ' bearbeiten"><b>' + n + '</b></button>' + ctl + '</div>';
    }).join('') + '</div>';
  }
  if (k && !shown) html += '<p class="empty">«' + esc(q) + '» ist nicht im Vorrat. Mit OK hinzufügen.</p>';
  if (k && shown) html += '<p class="muted center">Antippen zum Ändern. OK öffnet den ersten Treffer.</p>';
  else if (!h.vorrat.length) html += '<p class="empty">Noch nichts im Vorrat.</p>';
  return html;
}
function suggestions(q, h, kind) {
  const k = norm(q); const inList = new Set((kind === 'einkauf' ? h.einkauf : h.vorrat).map((x) => norm(x.name)));
  const pool = new Map();
  for (const key in h.lernen) if (h.lernen[key].n) pool.set(key, { n: h.lernen[key].n, c: h.lernen[key].c || 0 });
  for (const c of KATALOG) { const key = norm(c.n); if (!pool.has(key)) pool.set(key, { n: c.n, c: 0 }); }
  const out = [];
  const syn = k ? Object.keys(SYN).filter((s) => norm(s).startsWith(k) && k.length >= 3).map((s) => norm(SYN[s])) : [];
  for (const [key, v] of pool) {
    if (inList.has(key)) continue;
    if (!k) { if (v.c > 0 && kind === 'einkauf') out.push({ n: v.n, s: v.c }); continue; }
    let s = -1;
    if (key.startsWith(k)) s = 50; else if (syn.includes(key)) s = 45; else if (key.split(' ').some((w) => w.startsWith(k))) s = 30; else if (k.length >= 3 && key.includes(k)) s = 10;
    if (s >= 0) out.push({ n: v.n, s: s + v.c * 6 - key.length * 0.1 });
  }
  return out.sort((a, b) => b.s - a.s).slice(0, k ? 8 : 10);
}
function renderSugg() {
  const inp = $('#addInput'); const box = $('#sugg'); if (!inp || !box) return;
  const h = H(); let list = suggestions(inp.value, h, inp.dataset.kind);
  if (inp.dataset.kind === 'vorrat' && inp.value.trim() && h.vorrat.some((v) => norm(v.name).includes(norm(inp.value)))) list = [];
  box.innerHTML = (!inp.value.trim() && list.length ? '<span class="muted full">Oft gebraucht – antippen zum Hinzufügen</span>' : '') +
    list.map((s) => '<button data-act="addsugg" data-n="' + esc(s.n) + '">' + esc(s.n) + '</button>').join('');
}
function addFromInput(name, keepFocus) {
  const inp = $('#addInput'); if (!inp) return; const kind = inp.dataset.kind;
  let typed = (name || inp.value).trim(); if (!typed) { inp.focus({ preventScroll: true }); return; }
  const raw = typed;
  if (!name) typed = synonym(typed) || typed;
  typed = typed.slice(0, 60);
  inp.value = '';
  const h = H();
  if (kind === 'einkauf') {
    if (findByName(h.einkauf, typed)) toast(typed + ' steht schon auf der Liste');
    else { addEinkauf(typed); toast(typed + ' auf der Liste'); }
  } else {
    const ex = matchVorrat(h, typed) || (!name ? h.vorrat.filter((v) => norm(v.name).includes(norm(raw)))[0] : null);
    if (ex) { render(); openEdit('vr', ex.id); return; } // vorhanden: zum Ändern öffnen statt Status still zu überschreiben
    commit([{ t: 'vr.add', item: { id: uid(), name: typed, ort: ortFor(h, typed), menge: null, einheit: '', status: 'da', seit: today() } }], typed + ' im Vorrat');
  }
  const ni = $('#addInput'); if (ni && keepFocus) ni.focus({ preventScroll: true });
}

// ---------- Blätter (Bearbeiten, Einstellungen) ----------
let layerAt = 0, sheetScroll = 0;
function setLayerHandler(fn) {
  const l = $('#layer'); layerAt = Date.now();
  const sh = l.querySelector('.sheet'); if (sh) sh.addEventListener('scroll', () => { sheetScroll = Date.now(); }, { passive: true });
  l.onclick = (e) => { if (Date.now() - layerAt < 400 || Date.now() - sheetScroll < 300) return; fn(e); };
  if (!history.state || !history.state.layer) try { history.pushState({ layer: 1 }, ''); } catch (err) { /* ok */ }
}
function closeLayer(fromPop) { if (!fromPop && history.state && history.state.layer) { popIgnore = true; try { history.back(); } catch (err) { /* ok */ } }
  sheetEnter = null; const l = $('#layer'); l.innerHTML = ''; l.onclick = null; l.ontouchstart = l.ontouchend = null; lastClose = Date.now(); if (sheetReturn && sheetReturn.isConnected) sheetReturn.focus({ preventScroll: true }); sheetReturn = null; }
let sheetReturn = null, sheetEnter = null, popIgnore = false;
window.addEventListener('popstate', () => { if (popIgnore) { popIgnore = false; return; } if ($('#layer').innerHTML) { if (cookRedraw) { cookRedraw = null; unlockScreen(); } closeLayer(true); } });
function focusSheet() { sheetReturn = document.activeElement; const f = $('#layer .sheet h3, #layer .cook'); if (f) { f.tabIndex = -1; f.focus({ preventScroll: true }); } }
function openEdit(kind, id) {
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
      '<div class="row2"><button class="btn line bad" data-e="del">Löschen</button><button class="btn primary" data-e="ok">Speichern</button></div></div></div>';
  };
  const save = () => {
    closeLayer();
    let name = st.name.trim().slice(0, 60) || it.name; let msg = 'Gespeichert';
    const arr = kind === 'ek' ? H().einkauf : H().vorrat;
    if (!same(name, it.name) && findByName(arr, name)) { msg = '«' + name + '» gibt es schon – Name nicht geändert'; name = it.name; }
    const hasM = st.menge != null && st.status !== 'leer';
    const full = { name, menge: hasM ? st.menge : null, einheit: hasM ? st.einheit : (st.status === 'leer' ? it.einheit || '' : '') };
    if (kind === 'vr') { full.ort = st.ort; full.status = hasM ? (st.menge > 0 ? 'da' : 'leer') : st.status; if (hasM && st.menge <= 0) full.menge = null; }
    const patch = {}; for (const k in full) if ((full[k] ?? null) !== (it[k] ?? null)) patch[k] = full[k]; // nur Geändertes – sonst überschreibt man das andere Handy
    if (!Object.keys(patch).length) { if (msg !== 'Gespeichert') toast(msg); return; }
    if ('menge' in patch && !('einheit' in patch)) patch.einheit = full.einheit;
    const out = [{ t: kind === 'ek' ? 'ek.set' : 'vr.set', itemId: id, patch }];
    if (kind === 'vr' && st.ort !== it.ort) out.push({ t: 'ort', name, ort: st.ort });
    commit(out, msg);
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
      st.einheit = nu;
    }
    if (a === 'ort') st.ort = b.dataset.v;
    if (a === 'del') { closeLayer(); commit([{ t: kind === 'ek' ? 'ek.del' : 'vr.del', itemId: id }], it.name + ' gelöscht', [{ t: kind === 'ek' ? 'ek.put' : 'vr.put', item: clone(it) }]); return; }
    if (a === 'ok') return save();
    draw();
  });
}
function openSettings() {
  const c = S.cfg;
  $('#layer').innerHTML = '<div class="scrim"><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="shT">' +
    '<div class="shead"><h3 id="shT">Verbindung zu GitHub</h3><button class="iconbtn" data-s="cancel" aria-label="Schliessen">' + ICON.x + '</button></div>' +
    '<p class="muted">Einmal pro Handy. Ohne Token läuft die App als Demo nur auf diesem Gerät.</p>' +
    (S.syncMsg ? '<p class="errmsg">' + esc(S.syncMsg) + '</p>' : '') +
    '<div><label for="cfOwner">GitHub-Benutzer</label><input class="txt" id="cfOwner" value="' + esc(c.owner) + '" autocapitalize="off" autocorrect="off" spellcheck="false"></div>' +
    '<div><label for="cfRepo">Daten-Repo</label><input class="txt" id="cfRepo" value="' + esc(c.repo) + '" autocapitalize="off" autocorrect="off" spellcheck="false"></div>' +
    '<div><label for="cfToken">Token</label><input class="txt" id="cfToken" type="password" value="' + esc(c.token) + '" placeholder="github_pat_…" autocapitalize="off" autocomplete="off"></div>' +
    (S.pending.length && !demo() ? '<p class="muted">' + S.pending.length + ' Änderungen warten aufs Speichern. Bei neuem Token bleiben sie erhalten, bei anderem Repo werden sie verworfen.</p>' : '') +
    '<button class="btn primary" data-s="save">Speichern und verbinden</button>' + (!demo() ? '<button class="btn line" data-s="sync">Jetzt synchronisieren</button>' : '') + '</div></div>';
  focusSheet();
  setLayerHandler((e) => {
    const b = e.target.closest('[data-s]');
    if (!b) { if (e.target.classList.contains('scrim')) closeLayer(); return; }
    if (b.dataset.s === 'cancel') return closeLayer();
    if (b.dataset.s === 'sync') { closeLayer(); syncNow(); return; }
    const nc = { owner: $('#cfOwner').value.trim(), repo: $('#cfRepo').value.trim(), token: $('#cfToken').value.trim() };
    const wasDemo = demo(); const sameRepo = nc.owner === c.owner && nc.repo === c.repo;
    S.cfg = nc; ls.set('cfg', nc); closeLayer(); S.repoOk = false;
    if (!nc.token) { loadDemo(); render(); setSync('demo'); return; }
    if (wasDemo || !sameRepo) { S.remote = null; S.woche = null; S.wocheMissing = false; wocheEtag = null; hhEtag = null; ls.set('remote', null); ls.set('woche', null); S.pending = []; ls.set('pending', []); }
    // eigene, noch nicht gespeicherte Änderungen bleiben erhalten
    render(); syncNow();
  });
}

// ---------- Toast ----------
let toastTimer = null;
function toast(msg, undo) {
  let el = $('#toast'); if (!el) { el = document.createElement('div'); el.id = 'toast'; el.className = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
  el.innerHTML = '<span>' + esc(msg) + '</span>' + (undo ? '<button id="undoBtn">Rückgängig</button>' : '');
  el.hidden = false;
  if (undo) $('#undoBtn').onclick = () => { el.hidden = true; document.body.classList.remove('has-toast'); lastAct = Date.now(); undo(); };
  document.body.classList.add('has-toast'); clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.hidden = true; document.body.classList.remove('has-toast'); }, undo ? 6000 : 2000);
}

// ---------- Ereignisse ----------
const notizTimers = {};
function saveText(t) {
  if (t.id === 'notiz') { const h = H(); if (((h.eintraege[t.dataset.key] || {}).notiz || '') !== t.value) commit([{ t: 'eintrag', key: t.dataset.key, patch: { notiz: t.value } }]); }
  if (t.id === 'wunsch') { if ((H().wunsch || '') !== t.value) commit([{ t: 'wunsch', text: t.value }]); }
}
function flushText() { document.querySelectorAll('#notiz, #wunsch').forEach((t) => { clearTimeout(notizTimers[t.id]); saveText(t); }); }
function onClick(e) {
  const now = Date.now();
  const tb = e.target.closest('nav.tabs [data-tab]');
  if (tb) { if (now - lastClose < 400) return; goTab(tb.dataset.tab, TABS.indexOf(tb.dataset.tab) - TABS.indexOf(S.tab)); return; }
  const b = e.target.closest('[data-act]'); if (!b) return;
  if (b.closest('#view') && (now - lastScroll < 350 || now - lastSwipe < 400)) return; // Tipp war Teil einer Scroll-/Wischbewegung
  const key = b.dataset.act + '|' + (b.dataset.id || b.dataset.i || '') + '|' + (b.dataset.f || '') + (b.dataset.v || '') + (b.dataset.d || '');
  const shifts = /^(ekdel|kaufen)$/.test(lastKey.split('|')[0]); // nach Löschen/Kaufen rutschen Zeilen nach: dann gemeinsame Sperre
  if (now - lastClose < 350 || now - lastAct < (key === lastKey || shifts ? 350 : 150)) return; // Doppeltipp
  lastAct = now; lastKey = key;
  const a = b.dataset.act; const h = H();
  if (a === 'settings') return openSettings();
  if (a === 'goday') { S.day = b.dataset.d; S.dayAuto = false; render(); return; }
  if (a === 'day') { lastAct = now - 280; S.day = addDays(S.day || today(), +b.dataset.d); S.dayAuto = false; render(); return; }
  if (a === 'today') { S.day = today(); S.dayAuto = true; render(); return; }
  if (a === 'wk') { lastAct = now - 280; S.wk = addDays(S.wk || defaultWeek(), 7 * +b.dataset.d); render(); return; }
  if (a === 'wktoday') { S.wk = defaultWeek(); render(); return; }
  if (a === 'openday') return openDay(b.dataset.d);
  if (a === 'pickfav') return openPicker(b.dataset.d, 'fav');
  if (a === 'offen') return openMove(null, b.dataset.r);
  if (a === 'view') { S.day = b.dataset.d; S.dayAuto = false; return goTab('heute', -1); }
  if (a === 'fav') { const on = !isFav(h, b.dataset.r); commit([{ t: 'fav', rid: b.dataset.r, on }], on ? 'Bei den Lieblingen' : 'Aus den Lieblingen entfernt'); return; }
  const date = S.day || today(); const dish = S.tab === 'heute' ? dishFor(h, date) : null;
  if (a === 'cook' && dish) return openCook(date, dish);
  if (a === 'gekocht' && dish) return gekocht(date, dish);
  if (a === 'fehlend' && dish) return fehlendAufListe(date, dish);
  if (a === 'pers' && dish) { lastAct = now - 280; const n = Math.max(1, Math.min(20, persFor(h, date, dish) + +b.dataset.d)); commit([{ t: 'pers', date, n: n === (dish.portionen || 3) ? null : n }]); return; }
  if (a === 'rate' && dish) { const k = ekey(date, dish.id); const v = b.dataset.f === 'sterne' ? +b.dataset.v : b.dataset.v; const cur = (h.eintraege[k] || {})[b.dataset.f]; commit([{ t: 'eintrag', key: k, patch: { [b.dataset.f]: cur === v ? null : v } }]); return; }
  if (a === 'zadd' && dish) { const z = zutatenFor(h, date, dish)[+b.dataset.i]; if (!z || onList(h, z.name)) return; let m = z.menge ?? null; const v = matchVorrat(h, z.name);
    if (v && v.status !== 'leer' && v.menge != null && m != null && sameDim(v.einheit, z.einheit)) m = niceRound(fromBase(toBase(m, z.einheit)[0] - toBase(v.menge, v.einheit)[0], z.einheit), z.einheit);
    addEinkauf(z.name, m, z.einheit || ''); toast(z.name + ' auf der Liste'); return; }
  if (a === 'kaufen') { lastAct = now - 150; return toggleKauf(b.dataset.id); }
  if (a === 'ekdel') { const it = h.einkauf.find((x) => x.id === b.dataset.id); if (it) commit([{ t: 'ek.del', itemId: it.id }], it.name + ' gelöscht', [{ t: 'ek.put', item: clone(it) }]); return; }
  if (a === 'lieferung') return openLieferung();
  if (a === 'edit') return openEdit(b.dataset.kind, b.dataset.id);
  if (a === 'addsugg') { lastAct = now - 200; return addFromInput(b.dataset.n); }
  if (a === 'addtyped') { lastAct = now - 200; return addFromInput(null, true); }
  if (a === 'vrlist') { const v = h.vorrat.find((x) => x.id === b.dataset.id); if (v && !onList(h, v.name)) { addEinkauf(v.name); toast(v.name + ' auf der Liste'); } return; }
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
  if (t.id === 'addInput') { renderSugg(); if (t.dataset.kind === 'vorrat') $('#listBody').innerHTML = vorratHtml(H(), t.value); }
  if (t.id === 'notiz' || t.id === 'wunsch') { clearTimeout(notizTimers[t.id]); notizTimers[t.id] = setTimeout(() => saveText(t), 800); }
}
function onChange(e) { if (e.target.id === 'notiz' || e.target.id === 'wunsch') { clearTimeout(notizTimers[e.target.id]); saveText(e.target); } }
function onFocusOut() { setTimeout(() => { if (S.dirtyRender && !typing()) { S.dirtyRender = false; render(); } }, 50); }
function onKey(e) {
  if (e.target.id === 'addInput' && e.key === 'Enter') { e.preventDefault(); addFromInput(null, true); return; }
  if ($('#layer .sheet')) {
    if (e.key === 'Escape') { e.preventDefault(); closeLayer(); }
    else if (e.key === 'Enter' && e.target.tagName === 'INPUT' && sheetEnter) { e.preventDefault(); sheetEnter(); }
  }
}
let sx = 0, sy = 0, st0 = 0;
function onTS(e) {
  st0 = 0;
  if ($('#layer').innerHTML || e.touches.length !== 1 || drag) return;
  if (e.target.closest('input, textarea, [data-handle], .strip, .stepper')) return;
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
  S.dirtyRender = false; S.tab = t; ls.set('tab', t); ls.set('tabAt', Date.now()); $('#main').scrollTop = 0; render();
  if (t === 'einkauf') lockScreen(); else if (!$('.cook')) unlockScreen();
  const v = $('#view'); if (dir && !matchMedia('(prefers-reduced-motion: reduce)').matches) { v.classList.remove('in-l', 'in-r'); void v.offsetWidth; v.classList.add(dir > 0 ? 'in-r' : 'in-l'); }
}
function onHide() { flushBuying(); flushText(); if (demo()) ls.set('demoState', H()); }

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
  document.addEventListener('toggle', (e) => { if (e.target.matches && e.target.matches('details.rez')) ls.set('rezOpen', e.target.open); }, true);
  const main = $('#main');
  main.addEventListener('scroll', () => { lastScroll = Date.now(); if (press) { clearTimeout(press.t); press = null; } }, { passive: true });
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
  syncNow();
  setInterval(() => { if (document.visibilityState === 'visible' && !demo()) syncNow(); }, 30000);
  window.addEventListener('online', () => syncNow());
  window.addEventListener('pagehide', onHide);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') onHide(); else { if ($('.cook') || S.tab === 'einkauf') lockScreen(); if (S.dayAuto !== false && S.day && S.day !== today()) { S.day = today(); render(); } syncNow(); } });
  if ('serviceWorker' in navigator && location.protocol === 'https:' && !/claude/.test(location.host)) navigator.serviceWorker.register('sw.js').catch(() => {});
}
boot();
