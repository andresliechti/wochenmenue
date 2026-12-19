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
  dayIdx: null,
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

// ---------- Woche / Plan ----------
function dates() { const w = S.woche; if (!w) return []; const out = []; for (let d = pd(w.von); iso(d) <= w.bis; d.setDate(d.getDate() + 1)) out.push(iso(d)); return out; }
function planMap(h) {
  const w = S.woche; const wp = w.plan || {};
  if (h.plan && h.planVon === w.von) {
    const a = Object.values(h.plan).filter(Boolean).sort().join('|'), b = Object.values(wp).filter(Boolean).sort().join('|');
    if (a === b) return h.plan; // eigene Reihenfolge gilt nur, solange dieselben Gerichte geplant sind
  }
  return wp;
}
function dishFor(h, date) { const id = planMap(h)[date]; return id && S.woche.gerichte[id] ? { id, ...S.woche.gerichte[id] } : null; }
function ekey(id) { return S.woche.von + '|' + id; }
function moved(id, date) { const wp = S.woche.plan || {}; return wp[date] !== id && Object.values(wp).includes(id); }
function resteText(g, id, date) { return moved(id, date) ? 'verschoben' + (g.reste ? ' – Reste-Hinweis prüfen' : '') : g.reste; }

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
function gekocht(dish) {
  const h = H(); const key = ekey(dish.id); const was = h.eintraege[key] || {};
  if (was.gekocht) { commit([{ t: 'ungekocht', key }], 'Nicht gekocht – Vorrat zurückgebucht', [{ t: 'kochen', key, am: was.am || today(), abzug: was.abzug || [] }]); return; }
  const abzug = []; const work = clone(h);
  for (const z of dish.zutaten || []) {
    if (z.immer) continue;
    const v = matchVorrat(work, z.name); if (!v || v.status === 'leer') continue;
    if (z.ganz) { abzug.push({ itemId: v.id, leer: true }); v.status = 'leer'; v.menge = null; continue; }
    if (v.menge != null && z.menge != null && sameDim(v.einheit, z.einheit)) {
      const take = Math.min(toBase(v.menge, v.einheit)[0], toBase(z.menge, z.einheit)[0]);
      const d = -r3(fromBase(take, v.einheit)); abzug.push({ itemId: v.id, d, e: v.einheit }); applyDelta(v, d, v.einheit);
    }
  }
  const names = [...new Set(abzug.map((d) => (h.vorrat.find((x) => x.id === d.itemId) || {}).name).filter(Boolean))];
  commit([{ t: 'kochen', key, am: today(), abzug }], names.length ? 'Gekocht · ' + names.length + ' Zutaten vom Vorrat abgezogen' : 'Als gekocht markiert', [{ t: 'ungekocht', key }]);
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
        if (!S.woche || S.woche.von !== w.data.von) S.dayIdx = null;
        S.woche = w.data; S.wocheMissing = false; wocheEtag = w.etag; ls.set('woche', S.woche); ls.set('wocheEtag', wocheEtag); S.dirtyRender = true;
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
  if (typing()) { S.dirtyRender = true; return; }
  $('#title').textContent = S.tab === 'heute' && S.woche && S.dayIdx != null && dates()[S.dayIdx] !== today() ? 'Menü' : TITLES[S.tab];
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
function missing(h, g) { return g && !(h.eintraege[ekey(g.id)] || {}).gekocht && (g.zutaten || []).some((z) => ['fehlt', 'wenig'].includes(zStatus(h, z))); }

function renderHeute(h) {
  const ds = dates();
  if (S.dayIdx == null) { const i = ds.indexOf(today()); S.dayIdx = i >= 0 ? i : (today() > S.woche.bis ? ds.length - 1 : 0); }
  S.dayIdx = Math.max(0, Math.min(ds.length - 1, S.dayIdx));
  const date = ds[S.dayIdx]; const dish = dishFor(h, date);
  let anyMiss = false;
  const strip = ds.map((d, i) => { const miss = missing(h, dishFor(h, d)); if (miss) anyMiss = true; const x = pd(d);
    return '<button data-act="goday" data-i="' + i + '" aria-current="' + (i === S.dayIdx ? 'date' : 'false') + '" aria-label="' + esc(dayLabel(d)) + (miss ? ', es fehlt etwas' : '') + '"><span>' + WT[x.getDay()] + '</span><b>' + x.getDate() + '</b>' + (miss ? '<i class="miss"></i>' : '') + '</button>'; }).join('');
  let html = '<div class="daynav"><button class="iconbtn" data-act="day" data-d="-1" aria-label="Vorheriger Tag" ' + (S.dayIdx === 0 ? 'disabled' : '') + '>' + ICON.left + '</button>' +
    '<div class="lbl"><b>' + esc(dayLabel(date)) + '</b><span>' + relLabel(date) + '</span></div>' +
    '<button class="iconbtn" data-act="day" data-d="1" aria-label="Nächster Tag" ' + (S.dayIdx === ds.length - 1 ? 'disabled' : '') + '>' + ICON.right + '</button></div>' +
    '<div class="strip">' + strip + '</div>' + (anyMiss ? '<p class="legend"><i></i>Punkt = es fehlt noch etwas fürs Abendessen</p>' : '');
  const mit = (S.woche.mittag || {})[date];
  if (!dish) {
    html += '<div class="card"><div class="eyebrow">Abendessen</div><div class="dish-title">' + esc((S.woche.frei || {})[date] || 'Nichts geplant') + '</div><p class="sub">Kein Einkauf nötig.</p></div>';
    if (mit) html += '<div class="mittag">Mittag <b>' + esc(mit) + '</b></div>';
    $('#view').innerHTML = html; return;
  }
  const e = h.eintraege[ekey(dish.id)] || {};
  const zs = (dish.zutaten || []).map((z) => ({ z, s: e.gekocht ? (z.immer ? 'immer' : 'verw') : zStatus(h, z) }));
  const need = zs.filter((x) => x.s !== 'immer'); const ok = need.filter((x) => x.s === 'da').length;
  html += '<div class="card"><div class="eyebrow">Abendessen' + (date === today() ? ' · heute' : '') + '</div>' +
    '<div class="dish-title">' + esc(dish.titel) + '</div>' + (dish.untertitel ? '<p class="sub">' + esc(dish.untertitel) + '</p>' : '') +
    '<div class="chips">' + [dish.zeit, dish.methode].filter(Boolean).map((c) => '<span class="chip">' + esc(c) + '</span>').join('') + (resteText(dish, dish.id, date) ? '<span class="chip warm">' + esc(resteText(dish, dish.id, date)) + '</span>' : '') + '</div>' +
    '<button class="btn primary" data-act="cook">' + ICON.play + ' Kochen starten</button>' +
    '<button class="btn line" data-act="gekocht" aria-pressed="' + (e.gekocht ? 'true' : 'false') + '">' + ICON.check + (e.gekocht ? ' Gekocht · zurücknehmen' : ' Als gekocht markieren') + '</button></div>';
  if (mit) html += '<div class="mittag">Mittag <b>' + esc(mit) + '</b></div>';
  html += '<h2 class="sec">Zutaten <small>' + (e.gekocht ? 'verwendet' : ok + ' von ' + need.length + ' da') + '</small></h2><div class="ing">' +
    zs.map(({ z, s }, i) => {
      const lab = { da: 'da', wenig: 'wenig', fehlt: 'fehlt', liste: 'auf Liste', immer: 'immer da', verw: '' }[s];
      const btn = s === 'fehlt' || s === 'wenig';
      return '<div class="r"><div class="nm"><b>' + esc(z.name) + '</b>' + (z.info ? '<span>' + esc(z.info) + '</span>' : '') + '</div>' +
        '<span class="qty">' + esc(fmtQty(z.menge, z.einheit)) + '</span>' +
        (btn ? '<button class="st ' + s + ' stb" data-act="zadd" data-i="' + i + '" aria-label="' + esc(z.name) + ' ' + lab + ', auf die Einkaufsliste">' + lab + ' +</button>' : lab ? '<span class="st ' + s + '">' + lab + '</span>' : '') + '</div>';
    }).join('') + '</div>';
  if (dish.steamer && dish.steamer.length) html += '<div class="steamer"><div class="h">Steamer · Dämpfen 100 °C</div>' + dish.steamer.map((s) => '<b>' + esc(s[0]) + '</b><span>' + esc(s[1]) + '</span>').join('') + '</div>';
  html += '<details class="rez"' + (ls.get('rezOpen', false) ? ' open' : '') + '><summary>Rezept</summary><div><ol class="steps">' + (dish.schritte || []).map((s) => '<li><span>' + esc(s) + '</span></li>').join('') + '</ol>' +
    (dish.hinweise || []).map((x) => '<div class="hint"><b>' + esc(x.titel) + '</b>' + esc(x.text) + '</div>').join('') + '</div></details>';
  if (e.gekocht || date <= today()) {
    const seg = (field, opts, lab) => '<div class="seg" role="group" aria-label="' + lab + '">' + opts.map(([v, l, al]) => '<button data-act="rate" data-f="' + field + '" data-v="' + v + '" aria-pressed="' + (e[field] === v ? 'true' : 'false') + '"' + (al ? ' aria-label="' + al + '"' : '') + '>' + l + '</button>').join('') + '</div>';
    html += '<div class="card rate"><h2 class="sec">Bewertung</h2>' +
      '<div class="lab">Wie wars?</div>' + seg('sterne', [[1, '★', '1 Stern'], [2, '★★', '2 Sterne'], [3, '★★★', '3 Sterne']], 'Sterne') +
      '<div class="lab">Kind hat gegessen</div>' + seg('kind', [['gut', 'alles', 'Kind hat alles gegessen'], ['teils', 'teils', 'Kind hat teilweise gegessen'], ['nicht', 'nichts', 'Kind hat nichts gegessen']], 'Kind') +
      '<label class="lab" for="notiz">Notiz</label><textarea id="notiz" data-key="' + esc(ekey(dish.id)) + '" placeholder="z. B. weniger Salz, Kind mochte die Sauce">' + esc(e.notiz || '') + '</textarea></div>';
  }
  $('#view').innerHTML = html;
}

function renderWoche(h) {
  const ds = dates(); const pm = planMap(h);
  S.wkSlots = ds.map((d) => pm[d] || null);
  let html = '<div class="wk" id="wk">' + ds.map((d) => { const x = pd(d); return '<div class="d' + (d === today() ? ' today' : '') + '"><span>' + WT[x.getDay()] + '</span><b>' + x.getDate() + '</b></div>'; }).join('') +
    '<div class="cards" id="wkCards" style="grid-row: 1 / span ' + ds.length + '">' + cardsHtml(h, S.wkSlots, ds) + '</div></div>' +
    '<p class="muted center">Zum Verschieben am Griff ziehen oder ein Gericht lange drücken.</p>';
  html += '<div class="card"><label class="sec" for="wunsch" style="font-weight:700">Wunsch für nächste Woche</label><textarea id="wunsch" placeholder="z. B. mal wieder Gschwellti mit Käse">' + esc(h.wunsch || '') + '</textarea></div>';
  $('#view').innerHTML = html;
}
function cardsHtml(h, cards, ds) {
  return cards.map((id, i) => {
    const g = id && S.woche.gerichte[id];
    const done = g && (h.eintraege[ekey(id)] || {}).gekocht;
    const t = g ? '<b>' + esc(g.titel) + '</b><span>' + esc([g.zeit, resteText(g, id, ds[i])].filter(Boolean).join(' · ')) + '</span>' : '<b>' + esc((S.woche.frei || {})[ds[i]] || 'frei') + '</b><span>nichts geplant</span>';
    return '<div class="c' + (g ? '' : ' free') + (done ? ' done' : '') + '" data-i="' + i + '"><button class="t" data-act="openday" data-i="' + i + '">' + t + '</button>' + (done ? '<span class="tag">gekocht</span>' : '') +
      '<span class="handle" data-handle="' + i + '" aria-hidden="true">' + ICON.grip + '</span></div>';
  }).join('');
}

// Ziehen & Ablegen in der Woche: am Griff sofort, auf der Karte nach langem Drücken (400 ms)
let drag = null, press = null;
function startDrag(i, y, pid) {
  const box = $('#wkCards'); if (!box) return;
  drag = { i, y0: y, top0: i * 72, slots: S.wkSlots.slice(), orig: S.wkSlots.slice(), moved: false, id: pid };
  try { box.setPointerCapture(pid); } catch (e) { /* ok */ }
  box.children[i].classList.add('drag');
  if (navigator.vibrate) navigator.vibrate(15);
}
function wkDown(e) {
  if (!$('#wkCards') || e.button > 0) return;
  const hd = e.target.closest('[data-handle]');
  if (hd) { e.preventDefault(); startDrag(+hd.dataset.handle, e.clientY, e.pointerId); return; }
  const c = e.target.closest('#wkCards .c'); if (!c) return;
  press = { x: e.clientX, y: e.clientY, pid: e.pointerId, t: setTimeout(() => { const p = press; press = null; if (p) { lastAct = Date.now() + 600; startDrag(+c.dataset.i, p.y, p.pid); } }, 400) };
}
function wkMove(e) {
  if (press && (Math.abs(e.clientX - press.x) > 8 || Math.abs(e.clientY - press.y) > 8)) { clearTimeout(press.t); press = null; }
  if (!drag || e.pointerId !== drag.id) return;
  const box = $('#wkCards'); const n = drag.slots.length;
  const y = Math.max(0, Math.min((n - 1) * 72, drag.top0 + e.clientY - drag.y0));
  const t = Math.round(y / 72);
  if (t !== drag.i) {
    const el = box.children[drag.i]; el.style.transform = '';
    const ref = t > drag.i ? box.children[t + 1] || null : box.children[t];
    box.insertBefore(el, ref); // Knoten verschieben statt neu bauen: Finger-Ziel bleibt erhalten
    drag.slots.splice(t, 0, drag.slots.splice(drag.i, 1)[0]); drag.i = t; drag.moved = true;
  }
  box.children[drag.i].style.transform = 'translateY(' + (y - drag.i * 72) + 'px)';
}
function wkUp(e) {
  if (press) { clearTimeout(press.t); press = null; }
  if (!drag || e.pointerId !== drag.id) return;
  const d = drag; drag = null; lastAct = Date.now();
  if (e.type === 'pointercancel' || !d.moved) { render(); return; }
  const ds = dates(); const plan = {}, prev = {};
  ds.forEach((x, i) => { if (d.slots[i]) plan[x] = d.slots[i]; if (d.orig[i]) prev[x] = d.orig[i]; });
  commit([{ t: 'plan', plan, von: S.woche.von }], 'Verschoben', [{ t: 'plan', plan: prev, von: S.woche.von }]);
}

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
  return html + '<p class="muted">Selbst gekauft: Kreis antippen, dann ist es im Vorrat.</p>';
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
function setLayerHandler(fn) { const l = $('#layer'); l.onclick = fn; }
function closeLayer() { sheetEnter = null; const l = $('#layer'); l.innerHTML = ''; l.onclick = null; l.ontouchstart = l.ontouchend = null; lastClose = Date.now(); if (sheetReturn && sheetReturn.isConnected) sheetReturn.focus({ preventScroll: true }); sheetReturn = null; }
let sheetReturn = null, sheetEnter = null;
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

// ---------- Kochmodus ----------
let wakeLock = null, cookRedraw = null;
async function lockScreen() { try { if ('wakeLock' in navigator && !wakeLock) { wakeLock = await navigator.wakeLock.request('screen'); wakeLock.addEventListener('release', () => { wakeLock = null; }); if (cookRedraw) cookRedraw(); } } catch (e) { wakeLock = null; } }
function openCook(dish) {
  let i = 0, showZ = false, lastNav = 0; const steps = dish.schritte || [];
  const draw = () => {
    const last = i >= steps.length - 1;
    $('#layer').innerHTML = '<div class="cook" role="dialog" aria-modal="true" aria-label="Kochmodus: ' + esc(dish.titel) + '">' +
      '<div class="bar"><button class="iconbtn" data-c="close" aria-label="Kochmodus schliessen">' + ICON.x + '</button><div class="info">' + esc(dish.titel) + '</div>' +
      '<button class="btn line small" data-c="zut" aria-pressed="' + showZ + '">' + (showZ ? 'Schritte' : 'Zutaten') + '</button></div>' +
      '<div class="prog" aria-hidden="true">' + steps.map((_, k) => '<i class="' + (k <= i ? 'on' : '') + '"></i>').join('') + '</div>' +
      '<div class="body" aria-live="polite">' + (showZ
        ? '<div class="zl">' + (dish.zutaten || []).map((z) => '<div><b>' + esc(z.name) + (z.info ? ' <small>' + esc(z.info) + '</small>' : '') + '</b><span>' + esc(fmtQty(z.menge, z.einheit)) + '</span></div>').join('') + '</div>'
        : '<div class="num">Schritt ' + (i + 1) + ' von ' + steps.length + '</div><p class="step">' + esc(steps[i] || '') + '</p>' +
          (i === 0 && dish.steamer ? '<div class="steamer" style="margin-top:20px"><div class="h">Steamer · Dämpfen 100 °C</div>' + dish.steamer.map((s) => '<b>' + esc(s[0]) + '</b><span>' + esc(s[1]) + '</span>').join('') + '</div>' : '')) + '</div>' +
      '<div class="wl">' + ICON.sun + (wakeLock ? 'Bildschirm bleibt an · wischen zum Blättern' : 'Wischen zum Blättern') + '</div>' +
      '<div class="nav"><button class="btn back" data-c="back" ' + (i === 0 ? 'disabled' : '') + '>Zurück</button>' +
      (last ? '<button class="btn next" data-c="close">Schliessen</button>' : '<button class="btn next" data-c="next">Weiter</button>') + '</div></div>';
  };
  const go = (d) => { if (Date.now() - lastNav < 250) return; lastNav = Date.now(); const ni = i + d; if (ni >= 0 && ni < steps.length) { i = ni; showZ = false; draw(); } };
  const close = () => { cookRedraw = null; document.removeEventListener('keydown', key); closeLayer(); if (wakeLock) { wakeLock.release().catch(() => {}); wakeLock = null; } };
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
  if (a === 'goday') { S.dayIdx = +b.dataset.i; render(); return; }
  if (a === 'day') { S.dayIdx += +b.dataset.d; render(); return; }
  if (a === 'openday') { S.dayIdx = +b.dataset.i; goTab('heute', -1); return; }
  const date = dates()[S.dayIdx]; const dish = S.tab === 'heute' && date ? dishFor(h, date) : null;
  if (a === 'cook' && dish) return openCook(dish);
  if (a === 'gekocht' && dish) return gekocht(dish);
  if (a === 'rate' && dish) { const v = b.dataset.f === 'sterne' ? +b.dataset.v : b.dataset.v; const cur = (h.eintraege[ekey(dish.id)] || {})[b.dataset.f]; commit([{ t: 'eintrag', key: ekey(dish.id), patch: { [b.dataset.f]: cur === v ? null : v } }]); return; }
  if (a === 'zadd' && dish) { const z = dish.zutaten[+b.dataset.i]; if (!z || onList(h, z.name)) return; addEinkauf(z.name, z.menge ?? null, z.einheit || ''); toast(z.name + ' auf der Liste'); return; }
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
  const v = $('#view'); if (dir && !matchMedia('(prefers-reduced-motion: reduce)').matches) { v.classList.remove('in-l', 'in-r'); void v.offsetWidth; v.classList.add(dir > 0 ? 'in-r' : 'in-l'); }
}
function onHide() { flushBuying(); flushText(); if (demo()) ls.set('demoState', H()); }

// ---------- Start ----------
const DEMO_VER = 3;
function loadDemo() {
  S.woche = clone(DEMO_WOCHE); S.wocheMissing = false;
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
  if (demo()) loadDemo(); else S.woche = ls.get('woche', null);
  render();
  syncNow();
  setInterval(() => { if (document.visibilityState === 'visible' && !demo()) syncNow(); }, 30000);
  window.addEventListener('online', () => syncNow());
  window.addEventListener('pagehide', onHide);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') onHide(); else { if ($('.cook')) lockScreen(); syncNow(); } });
  if ('serviceWorker' in navigator && location.protocol === 'https:' && !/claude/.test(location.host)) navigator.serviceWorker.register('sw.js').catch(() => {});
}
boot();
