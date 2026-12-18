/* Plans Chantier — mode Métré (PC). FICHIER GÉNÉRÉ depuis src/metre/*.js (build_metre.py) : modifier les sources.
   P.mqi : ouvrages { id, chap, code, name, unit, tool: count|len|area, formula, H, hk, E, K, pu, color, dec, ord, layer, hm, dd, dmin, lw, ls, fo, rw, sym, sz, u }
   P.mqm : mesures  { id, no, itemId, levelId, scope, tool: count|len|area|man, shape: pt|poly|rect|circle, pts: [[X,Y]…] en mètres (repère chantier),
                      closed, holes: [[[X,Y]…]], op: [{ t, n, at, w, h }], label, mult, neg, hm, H, E, adj, expr, sc, u }
   P.mqx : réglages du métré { id, k: open|layer|…, … } ; P.levels[i] : hsd, hsp, ed (coupe)
   Formules : N nombre · L longueur · S surface · P périmètre · H hauteur · E épaisseur · HSD HSP PL HE ED (coupe) · NO SO LO (ouvertures) */
(() => {
'use strict';
if (window.COMPAGNON) return;

Object.assign(ICONS, {
  calc: '<rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M8 7.5h8"/><path d="M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01"/>',
  cursor: '<path d="M5 3.5 19 10l-6 2-2.2 6.2Z"/>', eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  eyeoff: '<path d="M3 3l18 18"/><path d="M10.6 5.1A10.4 10.4 0 0 1 12 5c6.4 0 10 7 10 7a17.6 17.6 0 0 1-3.2 4.1M6.5 6.6C3.7 8.4 2 12 2 12s3.6 7 10 7c1.6 0 3-.4 4.3-1"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>', redo: '<path d="m15 14 5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/>',
  poly: '<path d="M4.5 18 7 6.5l9-2 3.5 8.5-6 6.5Z"/>', rect: '<rect x="4" y="6" width="16" height="12" rx="1"/>', circle: '<circle cx="12" cy="12" r="8"/>',
  dot: '<circle cx="12" cy="12" r="3.2"/><circle cx="12" cy="12" r="8"/>', tag: '<path d="M3 12V4h8l10 10-8 8Z"/><circle cx="7.5" cy="8.5" r="1.2"/>',
  more: '<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', unlock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 7.6-1.8"/>',
  door: '<path d="M6.5 21V4h9v17"/><path d="M4 21h16"/><path d="M12.5 12.5h.01"/>', section: '<path d="M3 20.5h18"/><path d="M5 20.5V4.5h14v16"/><path d="M5 9.5h14M5 15h14"/>',
  hash: '<path d="M9 4 7 20M17 4l-2 16M4 9h16M3.5 15h16"/>', flag: '<path d="M5 21V4"/><path d="M5 4.5h12l-2.6 3.8L17 12H5"/>', back: '<path d="m14 6-6 6 6 6"/>',
  riser: '<path d="M12 3v18"/><path d="m8 7 4-4 4 4M8 17l4 4 4-4"/>', swap: '<path d="M4 8h14l-3-3M20 16H6l3 3"/>', width: '<path d="M3 7h18"/><path d="M3 12h18" stroke-width="3.4"/><path d="M3 18h18" stroke-width="5.2"/>',
  table: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M9 4v16"/>', hole: '<rect x="3" y="4" width="18" height="16" rx="2"/><rect x="9" y="9" width="6" height="6" rx="1"/>'
});

const PW = 424;
document.head.append(h('style', null, `
body.mq-on main#vp{margin-right:${PW}px}
body.mq-on #hintWrap{display:none!important}
#mqPanel{position:fixed;right:0;width:${PW}px;background:var(--paper);color:var(--ink);z-index:6;display:none;flex-direction:column;border-left:1px solid var(--strong);font-size:13px;line-height:18px;overflow:hidden}
body.mq-on #mqPanel{display:flex}
#mqStatus{position:absolute;left:12px;bottom:12px;max-width:calc(100% - 96px);background:var(--band);color:var(--band-fg);font-size:12px;line-height:16px;padding:6px 12px;border-radius:4px;pointer-events:none;display:none}
body.mq-on #mqStatus:not(:empty){display:block}
#mqStatus b{font-weight:500}
footer#tools button.mq-tab{display:none}
@media (min-width:900px){footer#tools button.mq-tab{display:flex}}
.mq input:not([type=checkbox]):not([type=color]):not([type=range]),.mq select{font-size:13px;min-height:32px;padding:4px 8px}
.mq input[type=checkbox]{width:16px;height:16px;margin-right:6px}
.mq-h{display:flex;align-items:center;gap:6px;min-height:36px;padding:2px 2px 2px 12px;flex:none;background:var(--band);color:var(--band-fg)}
.mq-h b.t{font-family:var(--cond);font-size:14px;line-height:17px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;margin-right:auto}
.mq-h .seg{border-color:rgba(255,255,255,.4);background:none}.mq-h .seg button{min-height:30px;padding:0 8px;font-size:12px;white-space:nowrap;color:var(--band-fg)}.mq-h .seg button+button{border-left-color:rgba(255,255,255,.4)}.mq-h .seg button:hover{background:rgba(255,255,255,.16)}.mq-h .seg button.on{background:var(--band-fg);color:var(--band)}
.mq-h .btn{min-height:32px;border-color:rgba(255,255,255,.4);background:none;color:var(--band-fg)}.mq-h .btn:hover{background:rgba(255,255,255,.16)}
.mq-h :focus-visible{outline-color:var(--band-fg)}
.mq-ib{width:32px;height:32px;color:inherit}.mq-ib:hover{background:rgba(255,255,255,.16)}.mq-ib svg{width:18px;height:18px}
.mq-tools{padding:8px 12px;border-bottom:1px solid var(--line);flex:none;display:flex;flex-direction:column;gap:6px}
.mq-row{display:flex;gap:4px;align-items:center;flex-wrap:wrap}
.tb{display:inline-flex;align-items:center;gap:6px;min-height:32px;border:1px solid var(--line);background:var(--paper);color:var(--ink);border-radius:4px;padding:0 8px;font-size:12px;line-height:16px;font-weight:500;cursor:pointer;white-space:nowrap;transition:background var(--t),border-color var(--t)}
.tb svg{width:16px;height:16px}.tb.on{background:var(--ink);border-color:var(--ink);color:var(--paper)}.tb:disabled{color:var(--ink2);border-color:var(--line);cursor:default}.tb:disabled svg{opacity:.5}.tb:hover:not(:disabled):not(.on){background:var(--soft);border-color:var(--strong)}
.mq-list{flex:1;overflow:auto;min-height:120px}
.mq-search{padding:8px 12px;position:sticky;top:0;background:var(--paper);z-index:1;flex-wrap:nowrap}.mq-search input{flex:1;min-width:0;width:auto}
.mq-ch{display:flex;align-items:center;gap:6px;padding:12px 12px 4px;border-bottom:1px solid var(--line);font-family:var(--cond);font-size:13px;line-height:17px;font-weight:700;color:var(--ink);cursor:pointer;user-select:none}
.mq-ch span.n{margin-left:auto;font-family:var(--mono);font-weight:400;font-size:12px;color:var(--ink2)}
.mq-it{display:flex;align-items:center;gap:8px;padding:6px 4px 6px 12px;border-bottom:1px solid var(--line);cursor:pointer;transition:background var(--t)}
.mq-it:hover{background:var(--soft)}.mq-it.on{background:var(--soft);box-shadow:inset 2px 0 0 var(--ink)}.mq-it.off .nm,.mq-it.off .q{opacity:.45}
.mq-it i{width:20px;height:20px;border-radius:1px;flex:none;display:flex;align-items:center;justify-content:center;color:#fff}.mq-it i svg{width:13px;height:13px;stroke-width:2}
.mq-it .nm{flex:1;min-width:0;display:flex;flex-direction:column}.mq-it .nm b{font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.mq-it .nm .muted{font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mq-it .q{text-align:right;white-space:nowrap;font-family:var(--mono);font-size:12px}.mq-it .q b{font-weight:500;font-size:13px}
.mq-mini{border:0;background:none;color:var(--strong);width:32px;height:32px;border-radius:4px;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;flex:none;padding:0}.mq-mini svg{width:16px;height:16px}.mq-mini:hover{background:var(--line);color:var(--ink)}
.mq-tot{display:flex;justify-content:space-between;padding:8px 12px;font-family:var(--mono);font-weight:500;border-top:1px solid var(--ink);margin-top:8px}
.mq-det{flex:none;max-height:52%;overflow:auto;border-top:2px solid var(--ink);background:var(--paper)}
.mq-dh{display:flex;align-items:center;gap:8px;padding:8px 8px 4px 12px;position:sticky;top:0;background:var(--paper);z-index:1;font-family:var(--cond);font-size:15px;line-height:19px}.mq-dh b{flex:1;min-width:0;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mq-ln{display:grid;grid-template-columns:44px 1fr auto;gap:2px 8px;align-items:baseline;padding:6px 8px 6px 12px;border-bottom:1px solid var(--line);cursor:pointer;font-size:12px;line-height:16px}
.mq-ln{scroll-margin-top:46px}.mq-ln:hover{background:var(--soft)}.mq-ln.on{background:var(--soft);box-shadow:inset 2px 0 0 var(--ink);cursor:default}.mq-ln .lv{font-family:var(--cond);font-weight:700;font-size:13px}.mq-ln .dm{grid-column:2/4}.mq-ln b.q{text-align:right;white-space:nowrap;font-family:var(--mono);font-weight:500}.mq-ln.neg b.q{color:var(--danger)}
.mq-ed{grid-column:1/4;display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px 8px;margin-top:6px;padding-top:8px;border-top:1px dashed var(--strong)}
.mq-ed label{display:flex;flex-direction:column;gap:2px;font-size:12px;font-weight:400;color:var(--ink2)}.mq-ed label.w2{grid-column:span 2}.mq-ed label.w3{grid-column:span 3}.mq-ed label.ck{flex-direction:row;align-items:center;color:var(--ink);align-self:end;padding-bottom:6px}
.mq-ed .acts{grid-column:1/4;display:flex;flex-wrap:wrap;gap:6px;margin-top:2px}.mq-ed .acts .tb.da{color:var(--danger);border-color:var(--danger)}
.mq-ed .rd{grid-column:1/4;font-size:12px;color:var(--ink2)}
.mq-empty{padding:16px 12px;color:var(--ink2)}
.mq-sw{display:flex;gap:6px;flex-wrap:wrap}.mq-sw button{width:26px;height:26px;border-radius:1px;border:2px solid var(--paper);box-shadow:0 0 0 1px var(--strong);cursor:pointer;padding:0}.mq-sw button.on{box-shadow:0 0 0 2px var(--ink)}
.mq-g3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:0 12px}.mq-g2{display:grid;grid-template-columns:1fr 1fr;gap:0 12px}
table.mq-t{width:100%;border-collapse:collapse;font-size:13px}table.mq-t th{font-size:12px;line-height:16px;color:var(--ink2);font-weight:500;text-align:left;padding:6px 8px;border-bottom:1px solid var(--ink);position:sticky;top:-16px;background:var(--paper)}
table.mq-t td{padding:6px 8px;border-bottom:1px solid var(--line);vertical-align:top}table.mq-t td.r,table.mq-t th.r{text-align:right;white-space:nowrap;font-family:var(--mono);font-size:12px}
table.mq-t tr.ch td{background:none;border-bottom-color:var(--strong);font-family:var(--cond);font-weight:700;font-size:13px;padding-top:12px}table.mq-t tr.ln td{font-size:12px;color:var(--ink2);border-bottom:0;padding:2px 8px}table.mq-t tr.tt td{font-weight:500;border-top:2px solid var(--ink);border-bottom:0}
table.mq-t td i.sw{display:inline-block;width:10px;height:10px;border-radius:1px;margin-right:8px}
#mqCtx{position:fixed;z-index:60;min-width:236px;max-width:330px;background:var(--paper);color:var(--ink);border:1px solid var(--strong);border-radius:4px;padding:4px;font-size:13px;line-height:18px;max-height:78vh;overflow:auto}
#mqCtx button{display:flex;align-items:center;gap:8px;width:100%;min-height:32px;border:0;background:none;padding:4px 8px;border-radius:3px;cursor:pointer;text-align:left;color:var(--ink);font:inherit}
#mqCtx button:hover:not(:disabled){background:var(--soft)}#mqCtx button:disabled{color:var(--ink2);cursor:default}#mqCtx button:disabled svg{opacity:.5}#mqCtx button.da{color:var(--danger)}#mqCtx button.on{font-weight:500;box-shadow:inset 2px 0 0 var(--ink)}
#mqCtx button svg{width:16px;height:16px;flex:none;color:var(--ink2)}#mqCtx button i.sw{width:12px;height:12px;border-radius:1px;flex:none;margin:0 2px}
#mqCtx button .k{margin-left:auto;color:var(--ink2);font-family:var(--mono);font-size:12px;white-space:nowrap;padding-left:12px}#mqCtx hr{border:0;border-top:1px solid var(--line);margin:4px}
#mqCtx .tt{padding:4px 8px;font-family:var(--cond);font-size:13px;font-weight:700;color:var(--ink);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mq-hm{font-size:12px;line-height:16px;font-weight:500;background:none;border:1px solid var(--strong);color:var(--ink2);border-radius:8px;padding:0 6px;margin-left:6px;white-space:nowrap}
.mq-ops{grid-column:1/4;display:flex;flex-wrap:wrap;gap:4px;align-items:center;font-size:12px}.mq-op{display:inline-flex;align-items:center;gap:4px;background:var(--paper);border:1px solid var(--line);border-radius:4px;padding:2px 2px 2px 8px}
.mq-op button{border:0;background:var(--soft);width:22px;height:22px;border-radius:3px;cursor:pointer;font-weight:500;padding:0;line-height:1;color:var(--ink)}
.mq-lay{display:flex;align-items:center;gap:6px;padding:4px 0;border-bottom:1px solid var(--line)}.mq-lay b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:500;cursor:pointer}.mq-lay.off b{opacity:.45}
.mq-lay .mq-mini{width:32px;height:32px}.mq-lay .mq-mini.on{color:var(--ink);background:var(--soft)}.mq-lay .mq-mini svg{width:18px;height:18px}
.mq-cp{display:grid;grid-template-columns:minmax(230px,320px) 1fr;gap:24px;align-items:start}@media (max-width:760px){.mq-cp{grid-template-columns:1fr}}
.mq-cp table{border-collapse:collapse;width:100%}.mq-cp th{font-size:12px;color:var(--ink2);font-weight:500;text-align:right;padding:4px 4px 6px;border-bottom:1px solid var(--ink)}.mq-cp th:first-child{text-align:left}
.mq-cp td{padding:2px 4px;text-align:right;white-space:nowrap;border-bottom:1px solid var(--line);font-family:var(--mono);font-size:12px}.mq-cp td:first-child{text-align:left;font-family:var(--cond);font-weight:700;font-size:14px}.mq-cp tr.cur td:first-child{box-shadow:inset 2px 0 0 var(--pig);color:var(--pig);padding-left:8px}
.mq-cp td input{width:74px;min-height:32px;padding:2px 6px;font-family:var(--mono);font-size:12px;text-align:right;display:inline-block}.mq-cp td .mq-mini{vertical-align:middle}
.mq-rng{display:flex;align-items:center;gap:12px;padding:4px 0}.mq-rng input[type=range]{flex:1;padding:0;border:0;background:none;accent-color:var(--pig)}.mq-rng span:first-child{width:128px;flex:none}
.mq-kbd td{padding:4px 8px;border-bottom:1px solid var(--line)}.mq-kbd td:first-child{font-family:var(--mono);font-size:12px;font-weight:500;white-space:nowrap;width:38%}
`));

/* ---------- état ---------- */
const PAL = ['#E03131', '#1971C2', '#2F9E44', '#F08C00', '#7048E8', '#C2255C', '#0C8599', '#5C940D', '#D9480F', '#862E9C', '#1098AD', '#495057'];
const UNITS = ['U', 'ml', 'm²', 'm³', 'kg', 'ens', 'ft', 'h'];
const CALC = [['N', 'Nombre', 'count', 'U'], ['L', 'Longueur', 'len', 'ml'], ['L*H', 'Longueur × hauteur', 'len', 'm²'], ['L*H*E', 'Longueur × hauteur × épaisseur', 'len', 'm³'],
  ['LT', 'Longueur développée : plan + vertical', 'len', 'ml'], ['LV*DV+LH*DH', 'Encoffrement : développé × longueur', 'len', 'm²'], ['LV', 'Hauteur traversée (colonne)', 'count', 'ml'], ['LV*DV', 'Encoffrement vertical (colonne)', 'count', 'm²'],
  ['S', 'Surface', 'area', 'm²'], ['P', 'Périmètre', 'area', 'ml'], ['P*H', 'Périmètre × hauteur (murs)', 'area', 'm²'], ['S*E', 'Surface × épaisseur (volume)', 'area', 'm³'], ['S+P*H', 'Sol + murs', 'area', 'm²']];
const TOOLS = { count: 'Comptage', len: 'Linéaire', area: 'Surface', man: 'Manuel' };
const S = { tool: 'sel', shape: 'poly', itemId: null, cur: null, hover: null, sel: null, cnt: null, hole: false, drag: null, dragged: false, shift: false, mouse: null,
  undo: [], redo: [], labels: localStorage.getItem('mqlab') !== '0', scope: 'level', hidden: new Set(), closedCh: new Set(), filter: '', loc: '', panel: null, lastLevel: null,
  hidL: new Set(), solo: null, nos: localStorage.getItem('mqnos') === '1', lws: num0(localStorage.getItem('mqlws'), 1), lbs: num0(localStorage.getItem('mqlbs'), 1), dim: num0(localStorage.getItem('mqdim'), 0),
  hideApp: localStorage.getItem('mqhapp') === '1', opT: null, pick: null, lastItem: null, multi: new Set(), box: null, kb: '', arc: null, avView: false, cmp: null };
function num0(v, d) { const n = parseFloat(v); return Number.isFinite(n) ? n : d; }
const ON = () => V.mode === 'metre';
const wide = () => innerWidth >= 900;
const clone = o => JSON.parse(JSON.stringify(o));
const num = v => { if (typeof v === 'number') return Number.isFinite(v) ? v : 0; const n = parseFloat(String(v ?? '').replace(/\s/g, '').replace(',', '.')); return Number.isFinite(n) ? n : 0; };
const has = v => v != null && v !== '';
const r4 = v => Math.round(v * 1e4) / 1e4;
const fq = (v, d = 2) => (Math.round(v * 10 ** d) / 10 ** d + 0).toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d });
const decOf = it => has(it.dec) ? clamp(Math.round(num(it.dec)), 0, 4) : /^(u|un|ens|nb|pce|ft|forfait)\.?$/i.test(it.unit || '') ? 0 : /m³|m3/i.test(it.unit || '') ? 3 : 2;
const fqi = (v, it) => { let d = decOf(it); if (d === 0 && Math.abs(v - Math.round(v)) > 1e-6) d = 2; return fq(v, d); };
const items = () => [...(P.mqi || [])].sort((a, b) => (a.chap || '').localeCompare(b.chap || '', 'fr', { numeric: true }) || byOrd(a, b) || (a.name || '').localeCompare(b.name || '', 'fr', { numeric: true }));
const itemById = id => (P.mqi || []).find(x => x.id === id);
const meas = () => P.mqm || [];
const mqx = k => (P.mqx || []).filter(x => x.k === k).sort(byOrd);
const xById = id => (P.mqx || []).find(x => x.id === id);
const lsGet = k => { try { return JSON.parse(localStorage.getItem(k + ':' + P.id) || 'null'); } catch { return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(k + ':' + P.id, JSON.stringify(v)); } catch { } };
const selM = () => S.sel ? (S.drag && S.drag.m.id === S.sel ? S.drag.m : meas().find(m => m.id === S.sel)) : null;
const lvName = id => (levelById(id) || {}).name || (id ? '?' : 'Tous');
const lvOrd = id => (levelById(id) || {}).ord ?? 99;
const hexA = (hex, a) => { const m = /^#?([0-9a-f]{6})$/i.exec(hex || ''); if (!m) return `rgba(224,49,49,${a})`; const n = parseInt(m[1], 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
const stop = e => e.stopPropagation();
const dl = (blob, name) => { const a = h('a', { href: URL.createObjectURL(blob), download: name }); document.body.append(a); a.click(); a.remove(); toast('Téléchargé : ' + name); };
const stamp = () => new Date().toISOString().slice(0, 10);

/* ---------- formules ---------- */
const FN = { min: Math.min, max: Math.max, abs: Math.abs, sqrt: Math.sqrt, racine: Math.sqrt, round: Math.round, ceil: Math.ceil, floor: Math.floor, sup: Math.ceil, inf: Math.floor,
  arrondi: (x, n = 0) => Math.round(x * 10 ** n) / 10 ** n };
function evalF(src, v) { // analyseur récursif : + - * / ^ ( ) nombres à virgule, variables N L S P H E, fonctions à arguments séparés par « ; »
  if (!has(src)) return null;
  const s = String(src).replace(/\s+/g, '').replace(/(\d),(\d)/g, '$1.$2').replace(/×/g, '*').replace(/÷/g, '/').replace(/^=/, ''); let i = 0;
  const expr = () => { let a = term(); while (s[i] === '+' || s[i] === '-') { const o = s[i++], b = term(); a = o === '+' ? a + b : a - b; } return a; };
  const term = () => { let a = pow(); while (s[i] === '*' || s[i] === '/') { const o = s[i++], b = pow(); a = o === '*' ? a * b : a / b; } return a; };
  const pow = () => { const a = unary(); if (s[i] === '^') { i++; return Math.pow(a, pow()); } return a; };
  const unary = () => { if (s[i] === '-') { i++; return -unary(); } if (s[i] === '+') { i++; return unary(); } return atom(); };
  const atom = () => {
    if (s[i] === '(') { i++; const a = expr(); if (s[i++] !== ')') throw 0; return a; }
    let m = /^\d+(\.\d+)?/.exec(s.slice(i)); if (m) { i += m[0].length; return parseFloat(m[0]); }
    m = /^[A-Za-z_]+/.exec(s.slice(i)); if (!m) throw 0; i += m[0].length; const id = m[0];
    if (s[i] === '(') { i++; const args = []; if (s[i] !== ')') { args.push(expr()); while (s[i] === ';') { i++; args.push(expr()); } } if (s[i++] !== ')') throw 0; const f = FN[id.toLowerCase()]; if (!f) throw 0; return f(...args); }
    const up = id.toUpperCase(); if (up === 'PI') return Math.PI; if (v && up in v) return v[up]; throw 0;
  };
  try { const r = expr(); if (i < s.length) throw 0; return Number.isFinite(r) ? r : null; } catch { return null; }
}
const defF = t => t === 'count' ? 'N' : t === 'area' ? 'S' : 'L';
const fOf = it => it.formula || defF(it.tool);
const fLabel = it => { const f = fOf(it); const c = CALC.find(c => c[0] === f); return c ? c[1] : f; };
const usedVars = f => [...new Set((String(f || '').replace(/[a-zé_]+\(/gi, '(').toUpperCase().match(/[A-Z_]+/g) || []).filter(k => k !== 'PI'))];
const usesAny = (f, ks) => usedVars(f).some(k => ks.includes(k));

/* ---------- géométrie et quantités (mètres) ---------- */
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const plen = (p, closed) => { let l = 0; for (let i = 1; i < p.length; i++) l += dist(p[i - 1], p[i]); if (closed && p.length > 2) l += dist(p[p.length - 1], p[0]); return l; };
const parea = p => { let a = 0; for (let i = 0; i < p.length; i++) { const u = p[i], w = p[(i + 1) % p.length]; a += u[0] * w[1] - w[0] * u[1]; } return Math.abs(a) / 2; };
function geo(m) {
  const k = m.sc || 1, p = m.pts || []; let N = 1, L = 0, A = 0, Pm = 0;
  if (m.tool === 'count') N = p.length;
  else if (m.tool === 'man' || m.shape === 'col') N = 1; // colonne : un point, aucune longueur en plan
  else if (m.shape === 'circle' && p.length > 1) { const r = dist(p[0], p[1]) * k; Pm = L = 2 * Math.PI * r; if (m.tool === 'area') A = Math.PI * r * r; }
  else if (m.tool === 'len') { Pm = L = plen(p, m.closed) * k; if (m.closed) A = parea(p) * k * k; }
  else if (m.tool === 'area') { A = parea(p) * k * k; Pm = L = plen(p, true) * k; for (const hl of m.holes || []) A -= parea(hl) * k * k; A = Math.max(0, A); }
  return { N, L, S: A, P: Pm };
}
/* hauteurs du niveau, saisies dans la coupe : HSD sous dalle · HSP sous plafond · PL plénum · HE hauteur d'étage (dalle comprise) · ED épaisseur de dalle */
const HK = [['', 'Fixe (valeur ci-contre)'], ['HSD', 'Sous dalle du niveau (coupe)'], ['HSP', 'Sous plafond du niveau (coupe)'], ['PL', 'Plénum : sous dalle − sous plafond'], ['HE', 'Hauteur d’étage, dalle comprise']];
function lvVars(id) { const L = (id && levelById(id)) || {}, hsd = num(L.hsd), hsp = num(L.hsp), ed = num(L.ed); return { HSD: hsd, HSP: hsp || hsd, ED: ed, HE: hsd ? r4(hsd + ed) : 0, PL: hsd && hsp ? Math.max(0, r4(hsd - hsp)) : 0 }; }
const HKS = { HSD: 'sous dalle', HSP: 'sous plafond', PL: 'plénum', HE: 'étage' };
const hAuto = (m, it, lv = m.levelId) => (it.hk && lv && lvVars(lv)[it.hk]) || num(it.H); // hauteur par défaut de la mesure : celle du niveau si l'ouvrage la suit, sinon celle de l'ouvrage
const hOf = (m, it, lv) => has(m.H) ? num(m.H) : hAuto(m, it, lv);
/* ouvertures posées sur une mesure : { t: type, n, at: [X,Y], w, h } */
const opTypes = () => mqx('open');
function opDim(o) { const t = xById(o.t); return { w: num(t ? t.w : o.w), h: num(t ? t.h : o.h), n: has(o.n) ? num(o.n) : 1, name: t ? t.name : o.name || 'Ouverture', t }; }
function opSum(m, it) { let NO = 0, SO = 0, LO = 0; const min = num(it.dmin); for (const o of m.op || []) { const d = opDim(o); NO += d.n; if (d.w * d.h >= min - 1e-9) { SO += d.w * d.h * d.n; LO += d.w * d.n; } } return { NO, SO: r4(SO), LO: r4(LO) }; }
const HV = ['H', 'HSD', 'HSP', 'HE', 'PL'];
const ddOf = it => it.dd === 'S' || it.dd === 'L' || it.dd === '0' ? it.dd : usesAny(fOf(it), HV) ? 'S' : '0'; // déduction des ouvertures : surface, largeur ou aucune
/* réseaux et gaines : LV longueur verticale · LH en plan · LT totale · NC coudes · ND descentes · NT tés · DV DH développés de l'encoffrement */
const dev = (a, b, f) => { a = num(a); b = num(b); f = Math.round(num(f)); return f >= 4 ? 2 * a + 2 * b : f === 3 ? a + 2 * b : f === 2 ? a + b : f === 1 ? a : 0; };
function spanH(m, it) { // hauteur traversée par une colonne, du niveau de la mesure jusqu'au niveau m.up compris
  const ls = levels(), i0 = ls.findIndex(L => L.id === m.levelId); if (i0 < 0) return 0; let i1 = m.up ? ls.findIndex(L => L.id === m.up) : i0; if (i1 < 0) i1 = i0; let hh = 0;
  for (let i = Math.min(i0, i1); i <= Math.max(i0, i1); i++) { const v = lvVars(ls[i].id); hh += it.vh === 'HSD' ? v.HSD : v.HE; } return hh;
}
const NTC = new WeakMap(), needNT = it => { let v = NTC.get(it); if (v == null) { v = usesAny(fOf(it), ['NT']) || (it.links || []).some(l => usesAny(l.f, ['NT'])); NTC.set(it, v); } return v; };
function tees(m) { // piquages : une extrémité du tracé posée sur un autre tracé du même ouvrage, ailleurs qu'à ses bouts
  let n = 0; const k = mKey(m), ends = m.closed ? [] : [m.pts[0], m.pts[m.pts.length - 1]];
  for (const e of ends) for (const o of meas()) { if (o === m || o.id === m.id || o.itemId !== m.itemId || o.tool !== 'len' || o.shape === 'col' || o.shape === 'circle' || mKey(o) !== k) continue; let hitS = false;
    for (let i = 0; i + 1 < o.pts.length && !hitS; i++) { const a = o.pts[i], b = o.pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy; if (!l2) continue; const t = ((e[0] - a[0]) * dx + (e[1] - a[1]) * dy) / l2; if (t < 0 || t > 1) continue;
      if (Math.hypot(e[0] - a[0] - t * dx, e[1] - a[1] - t * dy) < .05 && dist(e, o.pts[0]) > .05 && dist(e, o.pts[o.pts.length - 1]) > .05) hitS = true; } if (hitS) { n++; break; } }
  return n;
}
function netVars(m, it, g, lv) {
  let LV = 0, NC = 0, ND = 0, NT = 0;
  if (m.tool === 'count') LV = it.vh ? g.N * spanH(m, it) : 0;
  else if (m.shape === 'col') LV = spanH(m, it);
  else if (m.tool === 'len' && m.shape !== 'circle' && it.net) {
    const p = m.pts, n = p.length; for (let i = m.closed ? 0 : 1; i < (m.closed ? n : n - 1); i++) { const a = p[(i - 1 + n) % n], b = p[i], c = p[(i + 1) % n], u = [b[0] - a[0], b[1] - a[1]], w = [c[0] - b[0], c[1] - b[1]], lu = Math.hypot(...u), lw = Math.hypot(...w); if (lu > 1e-6 && lw > 1e-6 && Math.acos(clamp((u[0] * w[0] + u[1] * w[1]) / lu / lw, -1, 1)) > .35) NC++; } // changement de direction de plus de 20°
    const d = has(m.dr) ? m.dr : it.dr || ''; ND = d === 'b' ? 2 : d === 's' || d === 'e' ? 1 : 0; const za = evalF(it.za || 'HSP', lv) || 0; LV = ND * Math.max(0, za - num(it.zd)); NC += ND; // descentes vers l'appareillage
    if (m.dv) { LV += lv.HE || 0; NC += 2; } // dévoiement d'une colonne : l'étage est traversé, deux coudes
    if (needNT(it)) NT = tees(m);
  }
  return { LV: r4(LV), LH: g.L, LT: r4(g.L + LV), NC, ND, NT, DV: dev(it.sa, it.sb, it.fv), DH: dev(it.sa, it.sb, it.fh) };
}
function vars(m, it, lvId = m.levelId) { const g = geo(m), lv = lvVars(lvId); return { ...g, H: hOf(m, it, lvId), E: num(has(m.E) ? m.E : it.E), ...lv, ...opSum(m, it), ...netVars(m, it, g, lv) }; }
function opDed(f, v, it) { // les ouvertures raccourcissent le mur : on réévalue la formule avec la longueur réduite (2 faces, épaisseur… suivent tout seuls)
  const dd = ddOf(it); if (dd === '0') return 0; const x = dd === 'L' ? v.LO : v.H > 0 ? v.SO / v.H : 0; if (!(x > 0)) return 0;
  const a = evalF(f, v), b = evalF(f, { ...v, L: Math.max(0, v.L - x), P: Math.max(0, v.P - x) }); return a == null || b == null ? 0 : a - b;
}
function qty0(m, it, v = vars(m, it)) { // quantité de la mesure avant coefficient et signe
  const f = m.tool === 'man' ? m.expr : fOf(it); let q = evalF(f, v); if (q == null) q = 0;
  if (m.tool !== 'man' && (m.op || []).length && !usesAny(f, ['SO', 'LO', 'NO'])) q -= opDed(f, v, it);
  if (has(m.adj)) q += evalF(m.adj, v) || 0;
  return q;
}
const mSign = m => (has(m.mult) ? num(m.mult) : 1) * (m.neg ? -1 : 1);
const qty = (m, it, lvId) => qty0(m, it, vars(m, it, lvId)) * mSign(m);
/* assemblage : une mesure de l'ouvrage compte aussi pour d'autres ouvrages. Formule du lien : Q = quantité de la mesure, plus N L S P H E… */
function qtyLink(m, src, lk, lvId) { const v = vars(m, src, lvId), q = evalF(lk.f || 'Q', { ...v, Q: qty0(m, src, v) }); return (q == null ? 0 : q) * mSign(m); }
const isHM = (m, it) => !!(it.hm || m.hm);
// plan de détail affiché (son lot) : ses mesures ne dépendent d'aucun niveau
const curScope = () => { const pg = V.pages[0]; return pg && pg.plan && isDet(pg.plan) ? pg.plan.lotId : ''; };
const scName = id => (lotById(id) || {}).name || 'Détail';
const mLv = m => m.scope ? 'Détail' : lvName(m.levelId), mLvLong = m => m.scope ? scName(m.scope) : lvName(m.levelId);
const scopeLabel = () => { const cs = curScope(); return cs ? scName(cs) : lvName(V.levelId); };
const inScope = (m, scope = S.scope) => { if (scope === 'all') return true; const cs = curScope(); return cs ? m.scope === cs : !m.scope && m.levelId === V.levelId; };
const opTxt = m => { const by = new Map(); for (const o of m.op || []) { const d = opDim(o); by.set(d.name, (by.get(d.name) || 0) + d.n); } return [...by].map(([n, k]) => `${k} × ${n}`).join(', '); };
function dims(m, it) {
  if (m.tool === 'man') return String(m.expr ?? '');
  const v = vars(m, it), U = { N: '', L: ' m', S: ' m²', P: ' m', H: ' m', E: ' m', HSD: ' m', HSP: ' m', HE: ' m', PL: ' m', ED: ' m', LV: ' m', LH: ' m', LT: ' m', NC: '', ND: '', NT: '', DV: ' m', DH: ' m' }, uv = usedVars(fOf(it));
  const a = uv.filter(k => k in U).map(k => `${k} ${fq(v[k], U[k] === '' ? 0 : k === 'E' || k === 'ED' ? 3 : 2)}${U[k]}`);
  if (m.dv) a.push('dévoiement'); if (m.up && levelById(m.up)) a.push('jusqu’au ' + levelById(m.up).name);
  if (m.tool === 'area' && (m.holes || []).length && uv.includes('S')) a.push(`${m.holes.length} trémie${m.holes.length > 1 ? 's' : ''}`);
  if ((m.op || []).length) a.push((ddOf(it) === '0' && !usesAny(fOf(it), ['SO', 'LO', 'NO']) ? 'ouv. non déduites : ' : 'déd. ') + opTxt(m));
  if (has(m.adj)) a.push('aj. ' + m.adj); if (has(m.mult) && num(m.mult) !== 1) a.push('× ' + m.mult);
  return a.join(' · ');
}
/* bloc type : des mesures tracées une fois, comptées n fois par niveau (logement type) — P.mqx { k: 'grp', name, by: { niveau: n } } */
const grpOf = m => { const g = m.grp && xById(m.grp); return g && g.k === 'grp' ? g : null; };
const grpN = g => Object.entries(g.by || {}).filter(([id, n]) => num(n) > 0 && levelById(id));
function recap(scope = 'all', o = {}) {
  const its = items(), map = new Map(its.map(it => [it.id, it])), by = new Map(its.map(it => [it.id, []])), cs = curScope();
  const add = (m, it, lvId, n, g) => { const hm = isHM(m, it), av = Math.min(100, num(m.av)) / 100; by.get(it.id).push({ m, q: qty(m, it, lvId) * n, hm, lv: lvId, g, n, av });
    for (const lk of it.links || []) { const tgt = map.get(lk.id); if (tgt && tgt !== it) by.get(tgt.id).push({ m, q: qtyLink(m, it, lk, lvId) * n, hm: hm || !!tgt.hm, der: it, lk, lv: lvId, g, n, av }); } }; // lignes issues d'un assemblage
  for (const m of meas()) {
    const it = map.get(m.itemId); if (!it || (!o.allVar && varOff(it))) continue; const g = grpOf(m);
    if (g && !m.scope) { for (const [lid, n] of grpN(g)) if (scope === 'all' || (!cs && lid === V.levelId)) add(m, it, lid, num(n), g); continue; }
    if (inScope(m, scope)) add(m, it, m.levelId, 1, null);
  }
  return its.filter(it => o.allVar || !varOff(it)).map(it => {
    const lines = by.get(it.id).sort((a, b) => lvOrd(a.lv) - lvOrd(b.lv) || (a.m.label || '').localeCompare(b.m.label || '', 'fr', { numeric: true }) || (a.m.no || 0) - (b.m.no || 0));
    const k = 1 + num(it.K) / 100, lv = {}; let raw = 0, hmq = 0, dn = 0; for (const l of lines) { raw += l.q; dn += l.q * l.av; if (l.hm) hmq += l.q; lv[l.lv || ''] = (lv[l.lv || ''] || 0) + l.q; }
    const tot = raw * k, totHM = hmq * k, totM = tot - totHM, pu = num(it.pu), cq = num(it.cq); // raw : tout compris ; hmq : part hors marché
    return { it, lines, raw, tot, by: lv, hmq, totHM, totM, done: dn * k, amount: tot * pu, amountHM: totHM * pu, hrs: tot * num(it.tu), cmd: cq > 0 ? Math.ceil(tot / cq - 1e-9) : 0,
      ecart: has(it.qm) ? totM - num(it.qm) : null };
  });
}
const lineLv = l => l.g ? `${lvName(l.lv)} · ${l.g.name} × ${fnum(l.n)}` : mLvLong(l.m); // niveau d'une ligne du récapitulatif (bloc type : niveau compté et multiplicateur)
const lineTxt = (l, it) => l.der ? `depuis ${l.der.name}${l.lk && l.lk.f && l.lk.f !== 'Q' ? ' · ' + l.lk.f : ''}` : dims(l.m, it); // détail d'une ligne du récapitulatif

/* ---------- repères ---------- */
const scopeOf = pg => isDet(pg.plan) ? pg.plan.lotId : '';
const keyOf = pg => (isDet(pg.plan) ? '' : pg.level.id) + '|' + scopeOf(pg);
const mKey = m => (m.scope ? '' : m.levelId || '') + '|' + (m.scope || '');
const pgByKey = k => V.pages.find(pg => pg.plan && isCal(pg.plan) && keyOf(pg) === k);
const pgOf = m => pgByKey(mKey(m));
const toW = (pg, pt) => { const w = toWorld(pg.plan, pt); return [r4(w.X), r4(w.Y)]; };
const toS = (pg, w) => ptToScr(pg, toPlanPt(pg.plan, { X: w[0], Y: w[1] }));
const ppu = pg => pg.k * V.s * pg.plan.ppm; // pixels écran par mètre
const calPg = (x, y) => { const pg = pageAt(x, y); return pg && pg.plan ? pg : null; };
/* calques : par défaut le chapitre de l'ouvrage */
const layerOf = it => it.layer || it.chap || 'Sans chapitre';
const layerDef = n => mqx('layer').find(l => l.name === n);
const layerOff = n => S.solo ? S.solo !== n : S.hidL.has(n);
const layerLocked = n => !!(layerDef(n) || {}).lock;
const itemOff = it => S.hidden.has(it.id) || layerOff(layerOf(it)) || varOff(it);
const visible = () => meas().filter(m => { if (m.tool === 'man') return false; const it = itemById(m.itemId); return it && !itemOff(it) && pgOf(m); });
function pick(x, y, prev, pg, forceOrtho) { // point accroché, puis contrainte ortho par rapport au point précédent
  const sp = snapPt(pg, x, y); let pt = sp.pt, kind = sp.kind;
  const ortho = forceOrtho != null ? forceOrtho : !!V.ortho !== !!S.shift;
  if (ortho && prev) { const pv = toPlanPt(pg.plan, { X: prev[0], Y: prev[1] }); const q = Math.abs(pt.x - pv.x) >= Math.abs(pt.y - pv.y) ? { x: pt.x, y: pv.y } : { x: pv.x, y: pt.y }; if (q.x !== pt.x || q.y !== pt.y) kind = null; pt = q; }
  V.snapMark = kind ? { pg, pt, kind } : null;
  return toW(pg, pt);
}

/* ---------- historique ---------- */
const nextNo = () => meas().reduce((a, m) => Math.max(a, m.no || 0), 0) + 1;
function apply(m, id) { if (m) { if (P.del) delete P.del[id]; upsert('mqm', clone(m)); } else removeItem('mqm', id); }
function put(after, before) {
  const id = (after || before).id; if (after && !before) after.no = nextNo(); // chaque nouvelle mesure reçoit son numéro de repère
  S.undo.push({ id, b: before ? clone(before) : null, a: after ? clone(after) : null }); if (S.undo.length > 300) S.undo.shift(); S.redo = []; apply(after, id);
}
function undo() {
  if (S.cur && S.cur.pts.length) { S.cur.pts.pop(); if (!S.cur.pts.length) S.cur = null; return refresh(); }
  const e = S.undo.pop(); if (!e) return toast('Rien à annuler'); S.redo.push(e); apply(e.b, e.id); if (!e.b && S.sel === e.id) S.sel = null; if (S.cnt === e.id) S.cnt = null; refresh();
}
function redo() { const e = S.redo.pop(); if (!e) return toast('Rien à rétablir'); S.undo.push(e); apply(e.a, e.id); if (!e.a && S.sel === e.id) S.sel = null; refresh(); }
function refresh() { requestDraw(); renderPanel(); status(); }
function refreshKeep() { // re-rendu différé qui garde le champ en cours de saisie
  setTimeout(() => { const k = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.k : null; refresh(); if (k) { const e = S.eDet.querySelector(`[data-k="${k}"]`); if (e) e.focus(); } }, 0);
}
const setM = (id, f) => { const cur = meas().find(x => x.id === id); if (!cur) return; const a = clone(cur); f(a); if (JSON.stringify(a) !== JSON.stringify(cur)) put(a, cur); }; // modification d'une mesure, annulable
const xPut = o => { if (P.del) delete P.del[o.id]; upsert('mqx', o); };

/* ---------- coupe : hauteurs de chaque niveau ---------- */
function coupeSvg() {
  const ls = levels(), D = ls.map(L => ({ L, hsd: num(L.hsd), hsp: num(L.hsp), ed: num(L.ed), ok: num(L.hsd) > 0 })), W = 300, X0 = 64, X1 = 232;
  const tot = D.reduce((a, d) => a + (d.hsd || 2.6) + (d.ed || .22), 0) || 1, k = Math.min(64, Math.max(28, 440 / tot)), Hpx = tot * k + 34; let y = Hpx - 14, out = '';
  const T = (x, yy, t, o = '') => `<text x="${x}" y="${yy}" font-size="11" font-family="IBM Plex Sans,system-ui,sans-serif" ${o}>${escH(t)}</text>`;
  out += `<rect x="${X0 - 14}" y="${y}" width="${X1 - X0 + 28}" height="6" fill="#5E6470"/>`;
  for (const d of D) {
    const hh = (d.hsd || 2.6) * k, ee = (d.ed || .22) * k, top = y - hh, cur = d.L.id === V.levelId;
    out += `<rect x="${X0}" y="${top}" width="${X1 - X0}" height="${hh}" fill="${cur ? '#EEE9F6' : '#fff'}" stroke="#242C2B" stroke-width="1.2" ${d.ok ? '' : 'stroke-dasharray="4 3"'}/>`;
    out += `<rect x="${X0 - 14}" y="${top - ee}" width="${X1 - X0 + 28}" height="${ee}" fill="${d.ed ? '#5E6470' : '#C9CDD3'}"/>`;
    if (d.ok && d.hsp > 0 && d.hsp < d.hsd) { const yp = y - d.hsp * k; out += `<line x1="${X0}" y1="${yp}" x2="${X1}" y2="${yp}" stroke="#1971C2" stroke-width="1.4" stroke-dasharray="6 4"/>` + T(X1 - 5, yp + 12, 'HSP ' + fq(d.hsp), 'text-anchor="end" fill="#1971C2"'); }
    out += T(8, y - hh / 2 + 4, d.L.name, `font-weight="${cur ? 800 : 700}" fill="${cur ? '#5A3E7C' : '#242C2B'}"`);
    out += `<line x1="${X1 + 12}" y1="${y}" x2="${X1 + 12}" y2="${top}" stroke="#242C2B" stroke-width="1"/><line x1="${X1 + 8}" y1="${y}" x2="${X1 + 16}" y2="${y}" stroke="#242C2B"/><line x1="${X1 + 8}" y1="${top}" x2="${X1 + 16}" y2="${top}" stroke="#242C2B"/>`;
    out += T(X1 + 20, y - hh / 2 + 4, d.ok ? fq(d.hsd) : '—', 'font-weight="700"');
    y = top - ee;
  }
  return `<svg viewBox="0 0 ${W} ${Hpx}" width="100%" style="max-width:${W}px;display:block;margin:0 auto" role="img" aria-label="Coupe schématique du bâtiment">${out}</svg>`;
}
function coupeSheet() {
  const box = h('div', { class: 'mq-cp' });
  const save = (id, k, v) => { const o = { ...levelById(id) }; if (v === '' || v == null) delete o[k]; else o[k] = Math.round(num(v) * 1000) / 1000; if (k === 'hsp' && num(o.hsp) > num(o.hsd) && num(o.hsd) > 0) toast('Sous plafond plus haut que sous dalle : vérifiez'); upsert('levels', o); render(); refresh(); };
  const copyTo = (L, all) => { let n = 0; for (const T of levels()) { if (T.id === L.id || (!all && num(T.hsd) > 0)) continue; const o = { ...T }; for (const k of ['hsd', 'hsp', 'ed']) { if (has(L[k])) o[k] = L[k]; else delete o[k]; } upsert('levels', o); n++; } toast(n + ' niveau' + (n > 1 ? 'x mis à jour' : ' mis à jour')); render(); refresh(); };
  const render = () => {
    const tb = h('table', null, h('tr', null, h('th', null, 'Niveau'), h('th', null, 'Sous dalle'), h('th', null, 'Sous plafond'), h('th', null, 'Dalle haute'), h('th', null, 'Plénum'), h('th', null, 'Étage'), h('th')));
    for (const L of levels().slice().reverse()) {
      const v = lvVars(L.id);
      const cell = (k, ph, title) => { const e = h('input', { value: has(L[k]) ? fq(num(L[k]), Math.abs(num(L[k]) * 100 - Math.round(num(L[k]) * 100)) > 1e-6 ? 3 : 2) : '', placeholder: ph, inputmode: 'decimal', 'data-lv': L.name, 'data-k': k, onchange: () => save(L.id, k, e.value.trim()), onkeydown: ev => { if (ev.key === 'Enter') e.blur(); } });
        return h('td', null, e, h('button', { class: 'mq-mini', title: 'Relever sur le plan par deux clics', onclick: () => startPick(`${title} — ${L.name}`, d => { save(L.id, k, d); coupeSheet(); }, coupeSheet) }, ic('ruler'))); };
      tb.append(h('tr', { class: L.id === V.levelId ? 'cur' : '' }, h('td', null, L.name), cell('hsd', 'ex. 2,50', 'Hauteur sous dalle'), cell('hsp', '—', 'Hauteur sous plafond'), cell('ed', 'ex. 0,20', 'Épaisseur de la dalle haute'),
        h('td', { class: 'muted' }, v.PL ? fq(v.PL) : '—'), h('td', { class: 'muted' }, v.HE ? fq(v.HE) : '—'),
        h('td', null, h('button', { class: 'mq-mini', title: 'Recopier ces hauteurs sur d’autres niveaux', disabled: !(num(L.hsd) > 0), onclick: ev => ctxMenu(ev.clientX, ev.clientY, [{ tt: 'Recopier les hauteurs du ' + L.name }, { label: 'Sur les niveaux sans hauteur', icon: 'copy', f: () => copyTo(L, false) }, { label: 'Sur tous les niveaux', icon: 'layers', f: () => copyTo(L, true) }]) }, ic('copy')))));
    }
    const n = (P.mqi || []).filter(i => i.hk || usesAny(fOf(i), ['HSD', 'HSP', 'PL', 'HE', 'ED'])).length, svg = h('div'); svg.innerHTML = coupeSvg();
    box.replaceChildren(svg, h('div', null, tb,
      h('p', { class: 'muted', style: 'margin:12px 0 0;line-height:1.45;font-size:13.5px' }, 'Hauteurs en mètres. Un ouvrage linéaire réglé sur « sous dalle », « sous plafond », « plénum » ou « hauteur d’étage » passe tout seul en surface, niveau par niveau : la cloison tracée au R+1 prend la hauteur du R+1.'),
      h('p', { class: 'muted', style: 'margin:6px 0 0;line-height:1.45;font-size:13.5px' }, 'Bouton règle : relever une hauteur par deux clics sur une coupe. Importez la coupe de l’architecte comme plan de détail, affichez-la, puis cliquez le bas et le haut.'),
      h('p', { style: 'margin:10px 0 0;font-size:13.5px' }, n ? `${n} ouvrage${n > 1 ? 's suivent' : ' suit'} ces hauteurs.` : 'Aucun ouvrage ne suit encore ces hauteurs : réglez « Hauteur » dans la fiche de l’ouvrage.'))); };
  render();
  sheet('Coupe et hauteurs des niveaux', box, [{ label: 'Fermer', cls: 'pri' }], { wide: true });
}

/* ---------- saisie ---------- */
function setTool(t, shape) {
  if (t === 'draw' && !itemById(S.itemId)) return toast('Choisissez d’abord un ouvrage dans la liste');
  if (t === 'open') { if (!opTypes().length) return opTypesSheet(); if (!xById(S.opT)) S.opT = opTypes()[0].id; }
  S.tool = t; if (shape) S.shape = shape; S.cur = null; S.cnt = null; S.hover = null; S.box = null; S.kb = ''; S.arc = null; if (t !== 'draw') S.hole = false; if (t === 'draw' || t === 'open') S.multi.clear(); V.snapMark = null; cursor(); refresh();
}
function pickItem(id) { const a = itemById(S.itemId), b = itemById(id); if ((a && b && a.tool !== b.tool) || (S.shape === 'col' && !(b && b.net))) S.shape = 'poly'; if (S.itemId && S.itemId !== id) S.lastItem = S.itemId; S.itemId = id; S.tool = 'draw'; S.cur = null; S.cnt = null; S.hole = false; const m = selM(); if (m && m.itemId !== id) S.sel = null; cursor(); refresh(); }
function stepItem(d) { const its = items().filter(i => !itemOff(i)); if (!its.length) return; const i = its.findIndex(x => x.id === S.itemId); pickItem(its[(i + d + its.length) % its.length].id); const el = S.eItems && S.eItems.querySelector('.mq-it.on'); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' }); }
function toggleHole() { const m = selM(); if (!(m && m.tool === 'area' && m.shape !== 'circle')) return toast('Sélectionnez d’abord une surface'); S.hole = !S.hole; S.cur = null; if (S.hole) { S.tool = 'draw'; if (S.shape === 'circle') S.shape = 'poly'; S.itemId = m.itemId; } cursor(); refresh(); }
function cursor() { if (V.cv) V.cv.style.cursor = ON() && (S.tool === 'draw' || S.tool === 'open' || S.tool === 'box' || S.tool === 'like' || S.tool === 'room' || S.pick) ? 'crosshair' : ''; }
function tap(x, y) {
  const ev = V.lastEv || {}; S.shift = !!ev.shift; const pg = calPg(x, y); closeCtx();
  if (S.pick) return pickTap(pg, x, y);
  if (S.tool === 'open') { const o = hitOp(x, y); if (o && ev.alt) return removeOp(o.m, o.i); const r = hit(x, y); if (!r || r.m.tool === 'count' || r.m.shape === 'col') return toast('Cliquez sur un tracé : cloison, mur, contour de pièce'); return addOp(r.m, S.opT, x, y); }
  if (S.tool === 'room') { if (pg) roomTap(pg, x, y); return; }
  if (S.tool === 'box' || S.tool === 'like') { if (!pg || !isCal(pg.plan)) return; const W = toW(pg, scrToPt(pg, x, y)); if (!S.box || S.box.key !== keyOf(pg)) { S.box = { key: keyOf(pg), a: W }; return requestDraw(); } const a = S.box.a, like = S.tool === 'like'; if (like) likeRun(pg, a, W); else boxSelect(S.box.key, a, W); S.box = null; S.tool = 'sel'; cursor(); return refresh(); }
  if (S.tool === 'sel') { const r = hit(x, y); S.hole = false; if (r && ev.shift) toggleMulti(r.m); else { S.multi.clear(); S.sel = r ? r.m.id : null; if (r) S.itemId = r.m.itemId; } return refresh(); }
  const sel = selM(), holeMode = S.hole && sel && sel.tool === 'area' && pg && pgOf(sel) === pg;
  const it = itemById(holeMode ? sel.itemId : S.itemId); if (!it) return toast('Choisissez d’abord un ouvrage dans la liste');
  if (!pg) return; if (!isCal(pg.plan)) return toast('Plan non calé : Menu › Caler un plan');
  if (layerLocked(layerOf(it))) return toast('Calque « ' + layerOf(it) + ' » verrouillé');
  if (S.hole && !holeMode) { S.hole = false; }
  const tool = holeMode ? 'area' : it.tool;
  if (tool === 'count') return addCount(pg, x, y, it);
  if (S.shape === 'col' && !holeMode) { if (!it.net) S.shape = 'poly'; else { const m = { id: uid(), itemId: it.id, levelId: scopeOf(pg) ? '' : pg.level.id, scope: scopeOf(pg), tool: 'len', shape: 'col', pts: [pick(x, y, null, pg)], label: S.loc || '' }; put(m, null); S.sel = m.id; return refresh(); } } // colonne : un clic, la hauteur vient de la coupe
  const k = keyOf(pg); let c = S.cur;
  if (!c || c.key !== k || c.itemId !== it.id || !!c.hole !== !!holeMode) c = S.cur = { key: k, itemId: it.id, tool, shape: S.shape, hole: holeMode, pts: [] };
  const prev = c.pts[c.pts.length - 1];
  if (S.arc && c.shape === 'poly' && prev) { S.arc.push(pick(x, y, null, pg)); if (S.arc.length === 2) { c.pts.push(...arcPts(prev, S.arc[0], S.arc[1])); S.arc = null; } requestDraw(); return status(); } // arc par trois points : départ (dernier point), passage, arrivée
  if (c.shape === 'poly' && prev) {
    const a = toS(pg, prev); if (Math.hypot(a.x - x, a.y - y) < 6) return finish(); // 2e clic au même endroit = terminer
    const f = toS(pg, c.pts[0]); if (c.pts.length >= 3 && Math.hypot(f.x - x, f.y - y) < 9) return finish(true); // retour sur le 1er point = fermer
  }
  c.pts.push(pick(x, y, c.shape === 'poly' ? prev : null, pg));
  if (c.shape !== 'poly' && c.pts.length === 2) return finish();
  requestDraw(); status(); renderTools();
}
function addCount(pg, x, y, it) {
  const W = pick(x, y, null, pg), k = keyOf(pg);
  let m0 = S.cnt && meas().find(m => m.id === S.cnt); if (m0 && (m0.itemId !== it.id || mKey(m0) !== k || (m0.label || '') !== (S.loc || ''))) m0 = null;
  if (m0) { const m = clone(m0); m.pts.push(W); put(m, m0); }
  else { const m = { id: uid(), itemId: it.id, levelId: scopeOf(pg) ? '' : pg.level.id, scope: scopeOf(pg), tool: 'count', shape: 'pt', pts: [W], label: S.loc || '' }; put(m, null); S.cnt = m.id; }
  S.sel = S.cnt; refresh();
}
function finish(close) {
  const c = S.cur; if (!c) { if (S.cnt) { S.cnt = null; status(); } return; }
  let pts = c.pts, shape = c.shape, closed = false; const pg = pgByKey(c.key), [lv, sc] = c.key.split('|');
  const retry = () => { c.pts.length = Math.min(c.pts.length, 1); requestDraw(); status(); };
  if (shape === 'rect') { if (pts.length < 2 || Math.abs(pts[0][0] - pts[1][0]) < 1e-3 || Math.abs(pts[0][1] - pts[1][1]) < 1e-3) return retry(); const [a, b] = pts; pts = [[a[0], a[1]], [b[0], a[1]], [b[0], b[1]], [a[0], b[1]]]; shape = 'poly'; closed = true; }
  else if (shape === 'circle') { if (pts.length < 2 || dist(pts[0], pts[1]) < 1e-3) return retry(); }
  else { if (c.tool === 'area' && pts.length < 3) return toast('Une surface demande au moins 3 points'); if (pts.length < 2) return toast('Il faut au moins 2 points'); closed = !!close; }
  S.cur = null; S.hover = null; V.snapMark = null;
  if (c.hole) { const m0 = meas().find(m => m.id === S.sel); if (m0) { const m = clone(m0); (m.holes = m.holes || []).push(pts); put(m, m0); } }
  else {
    const m = { id: uid(), itemId: c.itemId, levelId: lv, scope: sc || '', tool: c.tool, shape, pts, label: S.loc || '' };
    if (c.tool === 'len' && closed) m.closed = true;
    if (pg && pg.plan.zs) { const f = pg.plan.ppm / ppmAt(pg.plan, toPlanPt(pg.plan, { X: pts[0][0], Y: pts[0][1] })); if (Math.abs(f - 1) > 1e-6) m.sc = r4(f); }
    put(m, null); S.sel = m.id; if (itemById(m.itemId).room) autoName(m.id); // local : nom lu sur le plan
  }
  S.kb = ''; S.arc = null; refresh();
}
function esc() {
  if (closeCtx()) return;
  if (S.pick) { const p = S.pick; S.pick = null; V.snapMark = null; cursor(); refresh(); if (p.cancel) p.cancel(); return; }
  if (S.kb) { S.kb = ''; return status(); } if (S.arc) { S.arc = null; return status(); } if (S.box) { S.box = null; return requestDraw(); }
  if (S.cur) { S.cur = null; S.hover = null; V.snapMark = null; return refresh(); }
  if (S.cnt) { S.cnt = null; return status(); }
  if (S.hole) { S.hole = false; return refresh(); }
  if (S.tool !== 'sel') return setTool('sel');
  if (S.multi.size) { S.multi.clear(); return refresh(); }
  if (S.sel) { S.sel = null; return refresh(); }
  setMode('nav');
}
function del(m) { if (!m) return; put(null, m); if (S.sel === m.id) S.sel = null; if (S.cnt === m.id) S.cnt = null; S.hole = false; refresh(); }

/* relevé d'une distance sur le plan (hauteurs de la coupe, cotes) : deux clics */
function startPick(title, f, cancel) { closeAllSheets(); S.pick = { title, f, cancel, pts: [], key: null }; S.cur = null; S.hover = null; cursor(); refresh(); }
function pickTap(pg, x, y) {
  const p = S.pick; if (!pg || !isCal(pg.plan)) return toast('Cliquez sur un plan calé (une coupe importée dans « Détails » convient)');
  if (p.pts.length && p.key !== keyOf(pg)) return toast('Restez sur le même plan');
  p.key = keyOf(pg); p.pts.push(pick(x, y, p.pts[0] || null, pg)); if (p.pts.length < 2) { requestDraw(); return status(); }
  const d = dist(p.pts[0], p.pts[1]) * scF(pg, p.pts[0]); S.pick = null; V.snapMark = null; cursor(); refresh(); if (d > 0) p.f(Math.round(d * 1000) / 1000); else if (p.cancel) p.cancel();
}

/* copier / coller une mesure sous la souris */
function copySel() { const ms = selAll().filter(m => m.tool !== 'man'); if (!ms.length) return toast('Sélectionnez d’abord une mesure'); S.clip = clone(ms); toast((ms.length > 1 ? ms.length + ' mesures copiées' : 'Mesure copiée') + ' — Ctrl+V colle sous la souris'); }
function paste(at) {
  const cs = S.clip; if (!cs || !cs.length) return toast('Rien à coller : Ctrl+C sur une mesure sélectionnée'); const ms = at || S.mouse, pg = ms && calPg(ms.x, ms.y); if (!pg || !isCal(pg.plan)) return toast('Placez la souris sur un plan calé');
  const W = toW(pg, scrToPt(pg, ms.x, ms.y)), all = cs.flatMap(c => c.pts), cx = (Math.min(...all.map(p => p[0])) + Math.max(...all.map(p => p[0]))) / 2, cy = (Math.min(...all.map(p => p[1])) + Math.max(...all.map(p => p[1]))) / 2, mv = p => [r4(p[0] + W[0] - cx), r4(p[1] + W[1] - cy)], ids = [];
  for (const c of cs) { const m = mapPts(c, mv); m.id = uid(); m.levelId = scopeOf(pg) ? '' : pg.level.id; m.scope = scopeOf(pg); delete m.grp; delete m.auto; put(m, null); ids.push(m.id); }
  S.sel = ids[0]; S.multi = new Set(ids.length > 1 ? ids : []); S.itemId = cs[0].itemId; refresh();
}
/* saisie d'une longueur au clavier pendant un tracé : « 3,45 » dans la direction de la souris, ou « 3,45<90 » avec un angle */
function applyKb() {
  const c = S.cur, pg = c && pgByKey(c.key), last = c && c.pts[c.pts.length - 1]; if (!pg || !last) { S.kb = ''; return; } const [ds, as] = S.kb.split('<'); let d = num(ds); S.kb = ''; if (!(d > 0)) return toast('Longueur illisible');
  if (isDet(pg.plan)) d /= 1000; d /= scF(pg, last); let dir; // plan de détail : saisie en millimètres
  if (as != null && as !== '') { const a = num(as) * Math.PI / 180; dir = [Math.cos(a), -Math.sin(a)]; }
  else { const hv = S.hover && S.hover.key === c.key ? S.hover.W : null, dx = hv ? hv[0] - last[0] : 0, dy = hv ? hv[1] - last[1] : 0, l = Math.hypot(dx, dy); if (!(l > 1e-6)) return toast('Placez la souris dans la direction voulue, puis tapez la longueur'); dir = [dx / l, dy / l]; }
  c.pts.push([r4(last[0] + dir[0] * d), r4(last[1] + dir[1] * d)]); requestDraw(); status(); renderTools();
}
function arcPts(a, b, c) { // points d'un arc passant par a, b, c (a exclu), un tous les 7,5°
  const d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1])); if (Math.abs(d) < 1e-9) return [c];
  const ux = ((a[0] ** 2 + a[1] ** 2) * (b[1] - c[1]) + (b[0] ** 2 + b[1] ** 2) * (c[1] - a[1]) + (c[0] ** 2 + c[1] ** 2) * (a[1] - b[1])) / d, uy = ((a[0] ** 2 + a[1] ** 2) * (c[0] - b[0]) + (b[0] ** 2 + b[1] ** 2) * (a[0] - c[0]) + (c[0] ** 2 + c[1] ** 2) * (b[0] - a[0])) / d, r = Math.hypot(a[0] - ux, a[1] - uy);
  const ang = p => Math.atan2(p[1] - uy, p[0] - ux), a0 = ang(a), TAU = 2 * Math.PI, nrm = x => ((x % TAU) + TAU) % TAU, db = nrm(ang(b) - a0), dc = nrm(ang(c) - a0), sweep = db < dc ? dc : dc - TAU, n = Math.max(2, Math.ceil(Math.abs(sweep) / (7.5 * Math.PI / 180))), out = [];
  for (let i = 1; i <= n; i++) { const t = a0 + sweep * i / n; out.push(i === n ? c : [r4(ux + r * Math.cos(t)), r4(uy + r * Math.sin(t))]); } return out;
}
/* ---------- sélection et poignées ---------- */
const dseg = (x, y, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, l2 = dx * dx + dy * dy; let t = l2 ? ((x - a.x) * dx + (y - a.y) * dy) / l2 : 0; t = clamp(t, 0, 1); return Math.hypot(x - a.x - t * dx, y - a.y - t * dy); };
const inPoly = (x, y, p) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i].y > y) !== (p[j].y > y) && x < (p[j].x - p[i].x) * (y - p[i].y) / (p[j].y - p[i].y) + p[i].x) c = !c; return c; };
function hit(x, y, any) {
  let best = null; const take = (m, sc) => { if (!best || sc < best.sc) best = { m, sc }; };
  for (const m of visible()) {
    if (!any && layerLocked(layerOf(itemById(m.itemId)))) continue;
    const pg = pgOf(m), sp = m.pts.map(w => toS(pg, w)); if (!sp.length) continue;
    if (m.tool === 'count' || m.shape === 'col') { for (const p of sp) { const d = Math.hypot(p.x - x, p.y - y); if (d < 11) take(m, d); } continue; }
    if (m.shape === 'circle' && sp.length > 1) { const r = Math.hypot(sp[1].x - sp[0].x, sp[1].y - sp[0].y), dc = Math.hypot(x - sp[0].x, y - sp[0].y); if (Math.abs(dc - r) < 7) take(m, Math.abs(dc - r)); else if (m.tool === 'area' && dc < r) take(m, 100 + r); continue; }
    const cl = m.tool === 'area' || m.closed; let d = Infinity; for (let i = 0; i < sp.length - (cl ? 0 : 1); i++) d = Math.min(d, dseg(x, y, sp[i], sp[(i + 1) % sp.length]));
    const tol = Math.max(7, lineW(itemById(m.itemId), ppu(pg)) / 2 + 3);
    if (d < tol) take(m, d); else if (m.tool === 'area' && inPoly(x, y, sp)) { let a = 0; for (let i = 0; i < sp.length; i++) { const u = sp[i], w = sp[(i + 1) % sp.length]; a += u.x * w.y - w.x * u.y; } take(m, 100 + Math.sqrt(Math.abs(a) / 2)); }
  }
  return best;
}
function segAt(m, x, y) { // segment le plus proche du point écran : indice, point projeté (mètres), distance écran
  const pg = pgOf(m); if (!pg || m.tool === 'count' || m.shape === 'col') return null;
  if (m.shape === 'circle' && m.pts.length > 1) { const c = toS(pg, m.pts[0]), r = dist(m.pts[0], m.pts[1]), a = Math.atan2(y - c.y, x - c.x), w = toW(pg, scrToPt(pg, x, y)), d = dist(m.pts[0], w) || 1; return { i: 0, W: [r4(m.pts[0][0] + (w[0] - m.pts[0][0]) * r / d), r4(m.pts[0][1] + (w[1] - m.pts[0][1]) * r / d)], d: Math.abs(Math.hypot(x - c.x, y - c.y) - Math.hypot(toS(pg, m.pts[1]).x - c.x, toS(pg, m.pts[1]).y - c.y)), a }; }
  const cl = m.tool === 'area' || m.closed, sp = m.pts.map(w => toS(pg, w)); let best = null;
  for (let i = 0; i < sp.length - (cl ? 0 : 1); i++) { const a = sp[i], b = sp[(i + 1) % sp.length], dx = b.x - a.x, dy = b.y - a.y, l2 = dx * dx + dy * dy, t = l2 ? clamp(((x - a.x) * dx + (y - a.y) * dy) / l2, 0, 1) : 0, d = Math.hypot(x - a.x - t * dx, y - a.y - t * dy);
    if (!best || d < best.d) { const u = m.pts[i], w = m.pts[(i + 1) % m.pts.length]; best = { i, t, d, W: [r4(u[0] + (w[0] - u[0]) * t), r4(u[1] + (w[1] - u[1]) * t)] }; } }
  return best;
}
function handles(m) {
  const pg = pgOf(m), out = []; if (!pg) return out;
  m.pts.forEach((w, i) => out.push({ k: 'v', i, p: toS(pg, w) }));
  (m.holes || []).forEach((hl, hi) => hl.forEach((w, i) => out.push({ k: 'h', hi, i, p: toS(pg, w) })));
  if (m.tool !== 'count' && m.shape !== 'circle' && m.shape !== 'col') { const cl = m.tool === 'area' || m.closed; for (let i = 0; i < m.pts.length - (cl ? 0 : 1); i++) { const a = toS(pg, m.pts[i]), b = toS(pg, m.pts[(i + 1) % m.pts.length]); if (Math.hypot(a.x - b.x, a.y - b.y) > 46) out.push({ k: 'm', i, p: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } }); } }
  return out;
}
const handleAt = (m, p, r = 9) => { let hd = null, bd = r; for (const c of handles(m)) { const d = Math.hypot(c.p.x - p.x, c.p.y - p.y); if (d < bd) { bd = d; hd = c; } } return hd; };
function delVertex(m0, hd) {
  const m = clone(m0);
  if (hd.k === 'h') { m.holes[hd.hi].splice(hd.i, 1); if (m.holes[hd.hi].length < 3) m.holes.splice(hd.hi, 1); }
  else if (hd.k === 'v') { if (m.shape === 'circle') return; if (m.shape === 'col') return del(m0); const min = m.tool === 'count' ? 1 : m.tool === 'area' ? 3 : 2; if (m.pts.length <= min) return m.tool === 'count' ? del(m0) : toast('Nombre minimal de points atteint'); m.pts.splice(hd.i, 1); }
  else return;
  put(m, m0); refresh();
}
function down(p, e) { // début de glisser sur une poignée de la mesure sélectionnée
  S.shift = e.shiftKey; closeCtx(); const m0 = S.sel && meas().find(m => m.id === S.sel); const it0 = m0 && itemById(m0.itemId);
  if (!m0 || !it0 || S.cur || S.pick || S.tool === 'open' || S.tool === 'box' || S.tool === 'like' || S.tool === 'room' || S.multi.size > 1 || itemOff(it0) || layerLocked(layerOf(it0))) return false;
  const hd = handleAt(m0, p); if (!hd) return false;
  if (e.altKey) { delVertex(m0, hd); return true; }
  const m = clone(m0); if (hd.k === 'm') { m.pts.splice(hd.i + 1, 0, m.pts[hd.i].slice()); S.drag = { m, m0, k: 'v', i: hd.i + 1 }; S.dragged = true; } else { S.drag = { m, m0, k: hd.k, i: hd.i, hi: hd.hi }; S.dragged = false; }
  return true;
}
function move(p, e) {
  const d = S.drag, pg = pgOf(d.m); if (!pg) return; S.shift = e.shiftKey; const arr = d.k === 'h' ? d.m.holes[d.hi] : d.m.pts;
  const prev = d.m.shape === 'circle' || d.m.shape === 'col' || d.m.tool === 'count' || arr.length < 2 ? null : arr[(d.i - 1 + arr.length) % arr.length];
  arr[d.i] = pick(p.x, p.y, prev, pg, e.shiftKey); S.dragged = true; requestDraw(); status();
}
function up() { const d = S.drag; S.drag = null; V.snapMark = null; if (d && S.dragged) { put(d.m, d.m0); renderPanel(); } S.dragged = false; requestDraw(); status(); }

/* ---------- ouvertures à déduire ---------- */
const OP_DEF = [['Porte 83', 0.83, 2.04], ['Porte 93', 0.93, 2.04], ['Porte tiercée 123', 1.23, 2.04], ['Porte 2 vantaux 146', 1.46, 2.04], ['Fenêtre 120 × 135', 1.2, 1.35], ['Porte-fenêtre 90 × 215', 0.9, 2.15], ['Baie 240 × 215', 2.4, 2.15], ['Trappe 60 × 60', 0.6, 0.6]];
const fnum = v => String(Math.round(num(v) * 1000) / 1000).replace('.', ',');
function addOp(m0, typeId, x, y) {
  const s = segAt(m0, x, y); if (!s || !xById(typeId)) return;
  setM(m0.id, a => (a.op = a.op || []).push({ t: typeId, n: 1, at: s.W })); S.sel = m0.id; S.itemId = m0.itemId; refresh();
}
function addOpCount(m0, typeId, n = 1) { // sans position : depuis l'éditeur ou le menu
  setM(m0.id, a => { a.op = a.op || []; const o = a.op.find(o => o.t === typeId && !o.at); if (o) o.n = (has(o.n) ? num(o.n) : 1) + n; else a.op.push({ t: typeId, n }); a.op = a.op.filter(o => !(has(o.n) && num(o.n) <= 0)); if (!a.op.length) delete a.op; }); refresh();
}
function removeOp(m0, i) { setM(m0.id, a => { a.op.splice(i, 1); if (!a.op.length) delete a.op; }); refresh(); }
function hitOp(x, y) { for (const m of visible()) { const pg = pgOf(m); for (const [i, o] of (m.op || []).entries()) if (o.at) { const p = toS(pg, o.at); if (Math.abs(p.x - x) < 10 && Math.abs(p.y - y) < 10) return { m, i, o }; } } return null; }
function opKey(n) { // touches 1 à 9 : poser le type n
  const ts = opTypes(); if (!ts.length) return opTypesSheet(); const t = ts[n - 1]; if (!t) return toast('Pas de type d’ouverture n° ' + n);
  S.opT = t.id; if (S.tool !== 'open') setTool('open'); else refresh();
}
function opTypesSheet() {
  const box = h('div');
  const render = () => {
    const ts = opTypes();
    box.replaceChildren(ts.length ? h('table', { class: 'mq-t' }, h('tr', null, h('th', null, 'Touche'), h('th', null, 'Désignation'), h('th', { class: 'r' }, 'Largeur (m)'), h('th', { class: 'r' }, 'Hauteur (m)'), h('th')),
      ...ts.map((t, i) => {
        const I = (k, w) => { const e = h('input', { value: k === 'name' ? t.name || '' : fnum(t[k]), style: `width:${w};padding:7px 9px;font-size:14px;border-radius:9px${k === 'name' ? '' : ';text-align:right'}`, onchange: () => { xPut({ ...xById(t.id), [k]: k === 'name' ? e.value.trim() : num(e.value) }); render(); refresh(); } }); return e; };
        const rm = () => { const used = meas().filter(m => (m.op || []).some(o => o.t === t.id)); const go = () => { for (const m of used) setM(m.id, a => a.op.forEach(o => { if (o.t === t.id) { o.w = num(t.w); o.h = num(t.h); o.name = t.name; } })); removeItem('mqx', t.id); if (S.opT === t.id) S.opT = null; render(); refresh(); };
          used.length ? confirmBox('Supprimer le type', `« ${t.name} » est posé sur ${used.length} mesure${used.length > 1 ? 's' : ''}. Elles gardent leurs ouvertures avec les dimensions actuelles.`, 'Supprimer', go, true) : go(); };
        return h('tr', null, h('td', null, i < 9 ? h('b', null, String(i + 1)) : ''), h('td', null, I('name', '100%')), h('td', { class: 'r' }, I('w', '84px')), h('td', { class: 'r' }, I('h', '84px')), h('td', null, h('button', { class: 'mq-mini', title: 'Supprimer ce type', onclick: rm }, ic('trash'))));
      })) : h('p', { class: 'muted' }, 'Aucun type pour l’instant : ajoutez les types courants, ou créez les vôtres.'));
  };
  const add = (name, w, hh) => xPut({ id: uid(), k: 'open', name, w, h: hh, ord: opTypes().reduce((a, t) => Math.max(a, t.ord ?? 0), -1) + 1 });
  render();
  sheet('Ouvertures à déduire', [h('p', { class: 'muted', style: 'margin:0 0 10px;line-height:1.45' }, 'Touches 1 à 9 : choisir un type, puis cliquer sur la cloison ou le contour de la pièce à l’endroit de l’ouverture. La déduction suit l’ouvrage : surface (largeur × hauteur) quand il se calcule avec une hauteur, largeur pour une plinthe — réglable dans la fiche de l’ouvrage.'), box],
    [{ label: 'Types courants', cls: 'left', keep: true, onClick: () => { const ex = new Set(opTypes().map(t => noAcc(t.name))); for (const [n, w, hh] of OP_DEF) if (!ex.has(noAcc(n))) add(n, w, hh); render(); refresh(); } },
      { label: '+ Type', keep: true, onClick: () => { add('Ouverture', 0.9, 2.1); render(); setTimeout(() => { const i = box.querySelectorAll('tr:last-child input')[0]; if (i) { i.focus(); i.select(); } }, 30); } }, { label: 'Fermer', cls: 'pri' }], { wide: true });
}
function opTable(scope = 'all') { // tableau des ouvertures posées : par type, niveau et ouvrage
  const rows = new Map();
  for (const m of meas()) { if (!(m.op || []).length || !inScope(m, scope)) continue; const it = itemById(m.itemId); if (!it) continue;
    for (const o of m.op) { const d = opDim(o), k = d.name + '\u0001' + mKey(m) + '\u0001' + it.id; const e = rows.get(k) || { Ouverture: d.name, 'Largeur (m)': d.w, 'Hauteur (m)': d.h, Niveau: mLvLong(m), Ouvrage: it.name, Nombre: 0, 'Surface déduite (m²)': 0 }; e.Nombre += d.n; e['Surface déduite (m²)'] = r4(e['Surface déduite (m²)'] + d.w * d.h * d.n); rows.set(k, e); } }
  return [...rows.values()].sort((a, b) => a.Ouverture.localeCompare(b.Ouverture, 'fr', { numeric: true }) || a.Niveau.localeCompare(b.Niveau, 'fr', { numeric: true }));
}
function opAdj(m, i, d) { setM(m.id, a => { const o = a.op[i]; if (!o) return; const n = (has(o.n) ? num(o.n) : 1) + d; if (n <= 0) a.op.splice(i, 1); else o.n = n; if (!a.op.length) delete a.op; }); refreshKeep(); }

/* ---------- dessin ---------- */
function label(c, txt, x, y, col, z = 1, placed) {
  z *= S.lbs; c.font = `500 ${11 * z}px ${FM}`; const w = c.measureText(txt).width + 12 * z, hh = 18 * z;
  if (placed) { for (let n = 0; n < 8 && placed.some(r => Math.abs(r.x - x) < (r.w + w) / 2 && Math.abs(r.y - y) < (r.h + hh) / 2); n++) y += hh + 2 * z; placed.push({ x, y, w, h: hh }); }
  c.fillStyle = 'rgba(255,255,255,.94)'; roundRect(c, x - w / 2, y - hh / 2, w, hh, 1); c.fill(); c.lineWidth = 1.2 * z; c.strokeStyle = col; c.stroke();
  c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, x, y + .5 * z); c.textAlign = 'left'; c.textBaseline = 'alphabetic';
}
const mPre = (m, it) => (S.nos && m.no ? 'n°' + m.no + ' · ' : '') + (m.neg ? '− ' : '') + (isHM(m, it) ? 'HM · ' : '') + (m.label ? m.label + ' · ' : '');
function mLabel(m, it) {
  const g = geo(m), base = m.tool === 'area' ? fq(g.S) + ' m²' : fq(g.L) + ' m', f = fOf(it); let t = base;
  if (it.net && m.tool === 'len') { const v = vars(m, it); if (v.LV) t += ' + ↕ ' + fq(v.LV) + ' m'; if (m.dv) t = 'dév. ' + t; }
  if ((f !== defF(m.tool) && f !== 'LT') || has(m.adj) || (m.op || []).length || (has(m.mult) && num(m.mult) !== 1)) t += ' → ' + fqi(Math.abs(qty(m, it)), it) + ' ' + (it.unit || '');
  return mPre(m, it) + t;
}
const DASH = { dash: [9, 6], dot: [2, 5.5], mix: [12, 5, 2, 5] };
const lineW = (it, pu) => it && num(it.rw) > 0 && pu ? Math.max(1.6, num(it.rw) * pu) : (num(it && it.lw) || 2.6) * S.lws; // épaisseur à l'écran : largeur réelle de l'ouvrage si elle est donnée
function symbol(c, k, x, y, r) {
  c.beginPath();
  if (k === 'sq') c.rect(x - r * .9, y - r * .9, r * 1.8, r * 1.8);
  else if (k === 'tri') { c.moveTo(x, y - r * 1.15); c.lineTo(x + r * 1.05, y + r * .8); c.lineTo(x - r * 1.05, y + r * .8); c.closePath(); }
  else if (k === 'lo') { c.moveTo(x, y - r * 1.25); c.lineTo(x + r * 1.25, y); c.lineTo(x, y + r * 1.25); c.lineTo(x - r * 1.25, y); c.closePath(); }
  else c.arc(x, y, r, 0, 7);
}
function drawM(c, m, it, map, o = {}) {
  const col = o.col || it.color || PAL[0], sp = m.pts.map(map), z = o.z || 1; if (!sp.length) return;
  c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
  if (m.shape === 'col') { // colonne : carré plein avec double flèche, hauteur traversée en étiquette
    const p = sp[0], r = 8 * z; c.beginPath(); c.rect(p.x - r, p.y - r, 2 * r, 2 * r); c.fillStyle = col; c.fill(); c.lineWidth = 2 * z; c.strokeStyle = '#fff'; c.stroke();
    c.strokeStyle = '#fff'; c.lineWidth = 1.7 * z; c.beginPath(); c.moveTo(p.x, p.y - r * .62); c.lineTo(p.x, p.y + r * .62); c.moveTo(p.x - r * .38, p.y - r * .25); c.lineTo(p.x, p.y - r * .62); c.lineTo(p.x + r * .38, p.y - r * .25); c.moveTo(p.x - r * .38, p.y + r * .25); c.lineTo(p.x, p.y + r * .62); c.lineTo(p.x + r * .38, p.y + r * .25); c.stroke();
    if (o.sel) { c.lineWidth = 1.5 * z; c.strokeStyle = INK; c.strokeRect(p.x - r - 3 * z, p.y - r - 3 * z, 2 * r + 6 * z, 2 * r + 6 * z); }
    if (o.labels) label(c, mPre(m, it) + '↕ ' + fq(vars(m, it).LV) + ' m' + (fOf(it) !== 'LT' && fOf(it) !== 'LV' ? ' → ' + fqi(Math.abs(qty(m, it)), it) + ' ' + (it.unit || '') : ''), p.x, p.y - r - 12 * z, col, z, o.placed);
  } else if (m.tool === 'count') {
    const r = (num(it.sz) || 6.5) * z;
    for (const p of sp) {
      if (it.sym === 'x') { c.beginPath(); c.moveTo(p.x - r, p.y - r); c.lineTo(p.x + r, p.y + r); c.moveTo(p.x + r, p.y - r); c.lineTo(p.x - r, p.y + r); c.lineWidth = 5.4 * z; c.strokeStyle = '#fff'; c.stroke(); c.lineWidth = 2.8 * z; c.strokeStyle = col; c.stroke(); }
      else { symbol(c, it.sym, p.x, p.y, r); c.fillStyle = col; c.fill(); c.lineWidth = 2 * z; c.strokeStyle = '#fff'; c.stroke(); }
      if (o.sel) { c.lineWidth = 1.5 * z; c.strokeStyle = INK; c.beginPath(); c.arc(p.x, p.y, r * 1.3 + 3 * z, 0, 7); c.stroke(); }
    }
    if (o.labels) label(c, mPre(m, it) + '×' + sp.length, sp[0].x, sp[0].y - r - 12 * z, col, z, o.placed);
  } else {
    const path = new Path2D(); let lx, ly, big = 0;
    if (m.shape === 'circle' && sp.length > 1) { const r = Math.hypot(sp[1].x - sp[0].x, sp[1].y - sp[0].y); path.arc(sp[0].x, sp[0].y, r, 0, 2 * Math.PI); lx = sp[0].x; ly = m.tool === 'area' ? sp[0].y - Math.min(r * .5, 18 * z) : sp[0].y - r - 12 * z; big = 2 * r; }
    else {
      sp.forEach((p, i) => i ? path.lineTo(p.x, p.y) : path.moveTo(p.x, p.y)); const cl = m.tool === 'area' || m.closed; if (cl) path.closePath();
      const xs = sp.map(p => p.x), ys = sp.map(p => p.y); big = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
      if (m.tool === 'area') { lx = xs.reduce((a, v) => a + v, 0) / sp.length; ly = ys.reduce((a, v) => a + v, 0) / sp.length; }
      else { let bi = 0, bl = -1; for (let i = 0; i < sp.length - (cl ? 0 : 1); i++) { const l = Math.hypot(sp[(i + 1) % sp.length].x - sp[i].x, sp[(i + 1) % sp.length].y - sp[i].y); if (l > bl) { bl = l; bi = i; } } const a = sp[bi], b = sp[(bi + 1) % sp.length]; lx = (a.x + b.x) / 2; ly = (a.y + b.y) / 2 - 13 * z; }
    }
    const hp = (m.holes || []).map(hl => hl.map(map)), real = num(it.rw) > 0 && o.ppu > 0, lw = real ? Math.max(1.6 * z, num(it.rw) * o.ppu) : (num(it.lw) || 2.6) * S.lws * z, dash = m.neg ? [8, 5] : DASH[it.ls];
    if (m.tool === 'area') { const f = new Path2D(path); for (const q of hp) { q.forEach((p, i) => i ? f.lineTo(p.x, p.y) : f.moveTo(p.x, p.y)); f.closePath(); } const fo = m.neg ? .1 : (has(it.fo) ? clamp(num(it.fo), 0, .9) : .2) + (o.sel ? .1 : 0); if (fo > 0) { c.fillStyle = hexA(col, fo); c.fill(f, 'evenodd'); } }
    if (real) { // ouvrage dessiné à sa largeur réelle (cloison, voile) : bande translucide et axe
      c.lineCap = 'butt'; c.lineJoin = 'miter'; c.lineWidth = lw; c.strokeStyle = hexA(col, o.sel ? .62 : .46); c.stroke(path);
      c.lineWidth = Math.min(1.5 * z, lw); c.strokeStyle = col; if (dash) c.setLineDash(dash.map(d => d * z)); c.stroke(path); c.setLineDash([]); c.lineCap = 'round'; c.lineJoin = 'round';
    } else {
      c.lineWidth = lw + (o.sel ? 3.4 : 2) * z; c.strokeStyle = 'rgba(255,255,255,.92)'; c.stroke(path);
      c.lineWidth = lw + (o.sel ? 1 : 0) * z; c.strokeStyle = col; if (dash) c.setLineDash(dash.map(d => d * z)); c.stroke(path); c.setLineDash([]);
    }
    for (const q of hp) { c.beginPath(); q.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.closePath(); c.lineWidth = 1.8 * z; c.setLineDash([5 * z, 4 * z]); c.strokeStyle = col; c.stroke(); c.setLineDash([]); }
    if ((m.op || []).length) { const ts = opTypes(), r = 7.5 * z; // ouvertures : pastille carrée portant le numéro du type
      for (const op of m.op) { if (!op.at) continue; const p = map(op.at), i = ts.findIndex(t => t.id === op.t); c.beginPath(); c.rect(p.x - r, p.y - r, 2 * r, 2 * r); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 1.8 * z; c.strokeStyle = col; c.stroke();
        c.fillStyle = INK; c.font = `500 ${10 * z}px ${FM}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(i >= 0 && i < 9 ? String(i + 1) : '•', p.x, p.y + .5 * z); c.textAlign = 'left'; c.textBaseline = 'alphabetic'; } }
    if (it.net && m.tool === 'len' && m.shape !== 'circle') { const d = has(m.dr) ? m.dr : it.dr || '', ends = (d === 'b' ? [0, sp.length - 1] : d === 's' ? [0] : d === 'e' ? [sp.length - 1] : []); // descente : pastille ronde fléchée
      for (const i of ends) { const p = sp[i], r = 6 * z; c.beginPath(); c.arc(p.x, p.y, r, 0, 7); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 1.8 * z; c.strokeStyle = col; c.stroke(); c.beginPath(); c.moveTo(p.x, p.y - r * .55); c.lineTo(p.x, p.y + r * .55); c.moveTo(p.x - r * .4, p.y + r * .1); c.lineTo(p.x, p.y + r * .55); c.lineTo(p.x + r * .4, p.y + r * .1); c.lineWidth = 1.5 * z; c.stroke(); } }
    if (o.labels && (o.sel || big > 34 * z)) label(c, mLabel(m, it), lx, ly, col, z, o.placed);
  }
  c.restore();
}
function draw(c) {
  if (!P) return;
  const vk = V.levelId + '|' + curScope(); if (S.lastLevel !== vk) { S.lastLevel = vk; S.cur = null; S.cnt = null; S.hover = null; setTimeout(() => { renderPanel(); status(); }, 0); }
  if (S.dim > 0) { c.save(); c.fillStyle = `rgba(255,255,255,${S.dim})`; for (const pg of V.pages) { if (!pg.plan) continue; const r = scr(pg), x0 = Math.max(0, r.x), y0 = Math.max(0, r.y); c.fillRect(x0, y0, Math.min(V.W, r.x + r.w) - x0, Math.min(V.H, r.y + r.h) - y0); } c.restore(); } // fond de plan estompé
  const dm = S.drag && S.drag.m, placed = [];
  drawCmp(c);
  for (const m0 of visible()) { const m = dm && dm.id === m0.id ? dm : m0, pg = pgOf(m), it = itemById(m.itemId); if (!it || m.id === S.sel) continue; drawM(c, m, it, w => toS(pg, w), { labels: S.labels, placed, ppu: ppu(pg), col: S.avView ? AV_COL(num(m.av)) : null }); }
  for (const m of multi()) { if (m.id === S.sel || m.tool === 'man') continue; const pg = pgOf(m), it = itemById(m.itemId); if (pg && it && !itemOff(it)) drawM(c, m, it, w => toS(pg, w), { labels: S.labels, sel: true, ppu: ppu(pg) }); } // sélection multiple
  if (S.box) { const pg = pgByKey(S.box.key), hv = S.hover && S.hover.key === S.box.key ? S.hover.W : null; if (pg && hv) { const a = toS(pg, S.box.a), b = toS(pg, hv); c.save(); c.setLineDash([6, 4]); c.lineWidth = 1.4; c.strokeStyle = INK; c.fillStyle = 'rgba(18,18,18,.06)'; c.fillRect(a.x, a.y, b.x - a.x, b.y - a.y); c.strokeRect(a.x, a.y, b.x - a.x, b.y - a.y); c.restore(); } }
  const sm = selM(); if (sm && sm.tool !== 'man' && pgOf(sm) && itemById(sm.itemId) && !itemOff(itemById(sm.itemId))) { // sélection au-dessus, avec poignées
    const pg = pgOf(sm); drawM(c, sm, itemById(sm.itemId), w => toS(pg, w), { labels: true, sel: true, ppu: ppu(pg) });
    if (sm.tool !== 'count' && S.multi.size < 2) for (const hd of handles(sm)) { c.beginPath(); if (hd.k === 'm') { c.arc(hd.p.x, hd.p.y, 3.6, 0, 7); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 1.4; c.strokeStyle = '#5E6470'; c.stroke(); } else { c.rect(hd.p.x - 4.5, hd.p.y - 4.5, 9, 9); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 1.8; c.strokeStyle = INK; c.stroke(); } }
  }
  if (S.pick && S.pick.pts.length) { const pg = pgByKey(S.pick.key); if (pg) { const a = toS(pg, S.pick.pts[0]), hv = S.hover && S.hover.key === S.pick.key ? toS(pg, S.hover.W) : null; c.save(); c.strokeStyle = INK; c.lineWidth = 2;
    if (hv) { c.setLineDash([6, 4]); c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(hv.x, hv.y); c.stroke(); c.setLineDash([]); label(c, fmtLen(dist(S.pick.pts[0], S.hover.W) * scF(pg, S.pick.pts[0]), pg), (a.x + hv.x) / 2 + 34, (a.y + hv.y) / 2, INK); }
    c.beginPath(); c.arc(a.x, a.y, 4, 0, 7); c.fillStyle = '#fff'; c.fill(); c.stroke(); c.restore(); } }
  // tracé en cours et aperçu sous la souris
  const cur = S.cur, hv = S.hover, k = cur ? cur.key : hv ? hv.key : null, pg = k && pgByKey(k); if (!pg || S.tool !== 'draw') return;
  const it = itemById(cur ? cur.itemId : S.itemId); if (!it) return; const col = cur && cur.hole ? INK : it.color || PAL[0];
  const W = cur ? cur.pts.slice() : []; const hw = hv && hv.key === k && !S.drag ? hv.W : null; const sp = W.map(w => toS(pg, w)), hp = hw ? toS(pg, hw) : null;
  c.save(); c.lineJoin = 'round'; c.lineCap = 'round'; c.lineWidth = 2.4; c.strokeStyle = col;
  const shape = cur ? cur.shape : S.shape, tool = cur ? cur.tool : it.tool;
  if (tool !== 'count' && sp.length) {
    if (shape === 'poly') {
      const all = hp ? [...sp, hp] : sp;
      if (tool === 'area' && all.length > 2) { c.beginPath(); all.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.closePath(); c.fillStyle = hexA(col, .14); c.fill(); c.setLineDash([5, 5]); c.lineWidth = 1.3; c.beginPath(); c.moveTo(all[all.length - 1].x, all[all.length - 1].y); c.lineTo(all[0].x, all[0].y); c.stroke(); c.setLineDash([]); c.lineWidth = 2.4; }
      c.beginPath(); sp.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.stroke();
      if (hp) { const a = sp[sp.length - 1]; c.setLineDash([6, 4]); c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(hp.x, hp.y); c.stroke(); c.setLineDash([]); const l = dist(W[W.length - 1], hw) * scF(pg, W[0]); if (Math.hypot(hp.x - a.x, hp.y - a.y) > 30) label(c, fmtLen(l, pg), (a.x + hp.x) / 2, (a.y + hp.y) / 2 - 13, col); }
    } else if (hp && shape === 'rect') { c.fillStyle = hexA(col, .14); c.fillRect(sp[0].x, sp[0].y, hp.x - sp[0].x, hp.y - sp[0].y); c.strokeRect(sp[0].x, sp[0].y, hp.x - sp[0].x, hp.y - sp[0].y); const f = scF(pg, W[0]); label(c, `${fmtLen(Math.abs(hw[0] - W[0][0]) * f, pg)} × ${fmtLen(Math.abs(hw[1] - W[0][1]) * f, pg)}`, (sp[0].x + hp.x) / 2, (sp[0].y + hp.y) / 2, col); }
    else if (hp && shape === 'circle') { const r = Math.hypot(hp.x - sp[0].x, hp.y - sp[0].y); c.beginPath(); c.arc(sp[0].x, sp[0].y, r, 0, 7); c.fillStyle = hexA(col, .14); if (tool === 'area') c.fill(); c.stroke(); c.setLineDash([5, 4]); c.beginPath(); c.moveTo(sp[0].x, sp[0].y); c.lineTo(hp.x, hp.y); c.stroke(); c.setLineDash([]); label(c, 'R ' + fmtLen(dist(W[0], hw) * scF(pg, W[0]), pg), (sp[0].x + hp.x) / 2, (sp[0].y + hp.y) / 2 - 13, col); }
    for (const p of sp) { c.beginPath(); c.arc(p.x, p.y, 3.8, 0, 7); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 2; c.stroke(); }
  }
  if (hp) { c.lineWidth = 1.2; c.strokeStyle = INK; c.beginPath(); c.moveTo(hp.x - 9, hp.y); c.lineTo(hp.x + 9, hp.y); c.moveTo(hp.x, hp.y - 9); c.lineTo(hp.x, hp.y + 9); c.stroke(); }
  c.restore();
}
const scF = (pg, w) => pg.plan.zs && w ? pg.plan.ppm / ppmAt(pg.plan, toPlanPt(pg.plan, { X: w[0], Y: w[1] })) : 1;
const fmtLen = (l, pg) => isDet(pg.plan) ? fmtMM(l) : fq(l) + ' m';
function status() {
  const el = S.status; if (!el) return; if (!ON()) { el.textContent = ''; return; }
  const it = itemById(S.itemId); let t = '';
  if (S.tool === 'room') t = '<b>Pièce au clic</b> — cliquez au milieu d’une pièce : son contour est tracé au nu des murs, portes et fenêtres refermées · Échap pour quitter';
  else if (S.tool === 'like') t = `<b>Comptage automatique</b> — ${S.box ? 'cliquez le coin opposé' : 'encadrez un symbole du plan, au plus près : cliquez un premier coin'}`;
  else if (S.tool === 'box') t = `<b>Sélection par zone</b> — ${S.box ? 'cliquez le coin opposé' : 'cliquez un premier coin'} : les mesures entièrement dans la zone sont sélectionnées`;
  else if (S.pick) t = `<b>${escH(S.pick.title)}</b> — ${S.pick.pts.length ? 'cliquez le second point' : 'cliquez le premier point sur le plan'} · Échap : abandonner`;
  else if (S.tool === 'open') { const ot = xById(S.opT), d = ot ? opDim({ t: ot.id }) : null; t = ot ? `<b>Ouverture ${escH(ot.name)}</b> (${fq(d.w)} × ${fq(d.h)} m) — cliquez sur le tracé à l’endroit de l’ouverture · touches 1 à 9 : autre type · Alt+clic sur une pastille : la retirer` : ''; }
  else if (S.drag) t = 'Déplacement du point — relâchez pour valider (Maj : ortho)';
  else if (S.tool === 'sel' && S.multi.size > 1) t = `<b>${S.multi.size} mesures sélectionnées</b> — clic droit : bloc type × n, recopier, pivoter, miroir · Suppr : effacer · Maj+clic : ajouter ou retirer`;
  else if (S.tool === 'sel') { const m = selM(); t = m ? 'Glissez les carrés pour corriger · rond = ajouter un point · Alt+clic = retirer un point · Suppr = effacer' : 'Cliquez une mesure pour la sélectionner, ou un ouvrage de la liste pour tracer'; }
  else if (it) {
    const c = S.cur, n = c ? c.pts.length : 0, tool = c ? c.tool : it.tool, shape = c ? c.shape : S.shape; const pre = `<b>${S.hole ? 'Trémie' : escH(it.name)}</b> — `;
    if (shape === 'col' && it.net && !S.hole) t = pre + 'un clic par colonne : elle traverse l’étage (hauteur prise dans la coupe)';
    else if (tool === 'count') { const m = S.cnt && meas().find(x => x.id === S.cnt); t = pre + `un clic par élément${m ? ` · <b>${m.pts.length}</b> pointés` : ''} · Entrée : nouveau groupe`; }
    else if (shape === 'rect') t = pre + (n ? 'cliquez le coin opposé' : 'cliquez le 1er coin');
    else if (shape === 'circle') t = pre + (n ? 'cliquez un point du cercle' : 'cliquez le centre');
    else { let live = ''; if (c && n) { const pg = pgByKey(c.key), W = S.hover && S.hover.key === c.key ? [...c.pts, S.hover.W] : c.pts; if (pg) { const f = scF(pg, W[0]); live = tool === 'area' && W.length > 2 ? ` · <b>S ${fq(parea(W) * f * f)} m²</b> · P ${fq(plen(W, true) * f)} m` : ` · <b>L ${fmtLen(plen(W, false) * f, pg)}</b>`; } }
      t = pre + (S.kb ? `longueur <b>${escH(S.kb)}</b>▮ ${pgByKey(c.key) && isDet(pgByKey(c.key).plan) ? 'mm' : 'm'} — Entrée : poser le point dans la direction de la souris (ou « 3,45<90 » pour un angle)` : S.arc ? `arc : cliquez ${S.arc.length ? 'le point d’arrivée' : 'un point de passage'}` : n ? 'double-clic ou Entrée : terminer · chiffres : longueur exacte · G : arc · Retour arrière : dernier point' + (tool === 'len' && n > 2 ? ' · F : fermer' : '') : 'cliquez le 1er point') + live; }
  }
  el.innerHTML = t;
}
const escH = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function hoverMove(e) {
  if (!ON() || e.pointerType !== 'mouse' || e.buttons) return; const r = V.cv.getBoundingClientRect(); S.mouse = { x: e.clientX - r.left, y: e.clientY - r.top }; S.shift = e.shiftKey; updHover();
}
function updHover() {
  const ms = S.mouse; if (!ms || !ON()) return;
  if (S.pick) { const pg = calPg(ms.x, ms.y); if (pg && isCal(pg.plan)) { S.hover = { key: keyOf(pg), W: pick(ms.x, ms.y, S.pick.pts[0] || null, pg) }; requestDraw(); } return; }
  if (S.tool === 'box' || S.tool === 'like') { const pg = calPg(ms.x, ms.y); if (pg && isCal(pg.plan)) { S.hover = { key: keyOf(pg), W: toW(pg, scrToPt(pg, ms.x, ms.y)) }; requestDraw(); } V.cv.style.cursor = 'crosshair'; return; }
  if (S.tool === 'open' || S.tool === 'room') { if (S.hover) { S.hover = null; requestDraw(); } V.cv.style.cursor = 'crosshair'; return; }
  if (S.tool !== 'draw' || !itemById(S.itemId)) { if (S.hover) { S.hover = null; requestDraw(); } const m0 = S.sel && meas().find(m => m.id === S.sel); const onH = m0 && !!handleAt(m0, ms); V.cv.style.cursor = onH ? 'move' : hit(ms.x, ms.y) ? 'pointer' : ''; return; }
  const pg = calPg(ms.x, ms.y); if (!pg || !isCal(pg.plan)) { if (S.hover) { S.hover = null; V.snapMark = null; requestDraw(); } return; }
  const c = S.cur && S.cur.key === keyOf(pg) ? S.cur : null, prev = c && c.shape === 'poly' ? c.pts[c.pts.length - 1] : null;
  S.hover = { key: keyOf(pg), W: pick(ms.x, ms.y, prev, pg) }; requestDraw(); if (c) status();
}
function zoomTo(m) {
  const pg = pgOf(m); if (!pg || !m.pts.length) return; let pts = m.pts.map(w => toS(pg, w));
  if (m.shape === 'circle' && pts.length > 1) { const r = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y); pts = [{ x: pts[0].x - r, y: pts[0].y - r }, { x: pts[0].x + r, y: pts[0].y + r }]; }
  const x0 = Math.min(...pts.map(p => p.x)), x1 = Math.max(...pts.map(p => p.x)), y0 = Math.min(...pts.map(p => p.y)), y1 = Math.max(...pts.map(p => p.y));
  if (x0 > 30 && x1 < V.W - 30 && y0 > 30 && y1 < V.H - 30 && (Math.max(x1 - x0, y1 - y0) > 50 || m.tool === 'count')) return;
  const f = clamp(Math.min(V.W / ((x1 - x0) * 2.4 + 80), V.H / ((y1 - y0) * 2.4 + 80)), 0.15, 5), [mn, mx] = sLimits(), s = clamp(V.s * f, mn, mx), u = ((x0 + x1) / 2 - V.tx) / V.s, v = ((y0 + y1) / 2 - V.ty) / V.s;
  animateTo(s, V.W / 2 - u * s, V.H / 2 - v * s);
}
function focusM(m) {
  if (m.tool === 'man') return;
  const go = () => { if (pgOf(m)) zoomTo(m); else if (!m.scope) toast('Affichez un plan d’étage calé pour voir cette mesure'); };
  if (m.scope) { if (curScope() === m.scope) return go(); if (!lotById(m.scope)) return toast('Ce plan de détail n’existe plus'); switchLot(m.scope); return setTimeout(go, 450); } // mesure prise sur un plan de détail : on l'ouvre
  const left = leaveDetail(m.levelId); if (left || m.levelId !== V.levelId) { gotoLevel(m.levelId, left); return setTimeout(go, 450); }
  go();
}

/* ---------- calques et affichage ---------- */
function loadView() { const v = lsGet('mqview') || {}; S.hidL = new Set(v.hidL || []); S.hidden = new Set((v.hid || []).filter(id => itemById(id))); S.solo = null; S.viewFor = P.id; }
function saveView() { lsSet('mqview', { hidL: [...S.hidL], hid: [...S.hidden] }); }
function layerNames() { const ns = new Set(mqx('layer').map(l => l.name)); for (const it of P.mqi || []) ns.add(layerOf(it)); const ord = n => { const d = layerDef(n); return d && has(d.ord) ? d.ord : 1e6; }; return [...ns].sort((a, b) => ord(a) - ord(b) || a.localeCompare(b, 'fr', { numeric: true })); }
function setLayerDef(name, patch) { const d = layerDef(name) || { id: uid(), k: 'layer', name }; xPut({ ...d, ...patch }); }
function renameLayer(old, nw) {
  nw = (nw || '').trim(); if (!nw || nw === old) return;
  for (const it of [...(P.mqi || [])]) if (layerOf(it) === old) upsert('mqi', { ...it, layer: nw });
  const d = layerDef(old); if (d) xPut({ ...d, name: nw }); if (S.hidL.delete(old)) S.hidL.add(nw); if (S.solo === old) S.solo = nw; saveView();
}
function showAll() { S.hidL.clear(); S.hidden.clear(); S.solo = null; saveView(); refresh(); }
function layersSheet() {
  const box = h('div');
  const rng = (lab, min, max, step, get, set, fmt) => { const out = h('span', { class: 'muted', style: 'width:46px;text-align:right;flex:none' }, fmt(get())); const r = h('input', { type: 'range', min, max, step, value: get(), oninput: () => { set(parseFloat(r.value)); out.textContent = fmt(get()); requestDraw(); } }); return h('label', { class: 'mq-rng' }, h('span', null, lab), r, out); };
  const ck = (lab, get, set) => { const c = h('input', { type: 'checkbox', checked: get(), onchange: () => { set(c.checked); refresh(); } }); return h('label', { style: 'display:flex;align-items:center;font-size:14px;cursor:pointer;padding:5px 0' }, c, lab); };
  const render = () => {
    const rows = layerNames().map(n => {
      const its = (P.mqi || []).filter(i => layerOf(i) === n), nm = meas().filter(m => its.some(i => i.id === m.itemId)).length, off = layerOff(n), lock = layerLocked(n);
      return h('div', { class: 'mq-lay' + (off ? ' off' : ''), 'data-layer': n },
        h('button', { class: 'mq-mini' + (off ? '' : ' on'), title: off ? 'Afficher' : 'Masquer', onclick: () => { if (S.solo) S.solo = null; else if (off) S.hidL.delete(n); else S.hidL.add(n); saveView(); render(); refresh(); } }, ic(off ? 'eyeoff' : 'eye')),
        h('button', { class: 'mq-mini' + (lock ? ' on' : ''), title: lock ? 'Déverrouiller' : 'Verrouiller : ni sélection ni tracé', onclick: () => { setLayerDef(n, { lock: !lock }); render(); refresh(); } }, ic(lock ? 'lock' : 'unlock')),
        h('b', { title: 'Cliquer pour renommer', onclick: async () => { const v = await ask('Renommer le calque', 'Nom du calque', n); if (v) { renameLayer(n, v); render(); refresh(); } } }, n),
        h('span', { class: 'muted', style: 'font-size:12.5px;white-space:nowrap' }, `${its.length} ouvr. · ${nm} tracé${nm > 1 ? 's' : ''}`),
        h('button', { class: 'mq-mini' + (S.solo === n ? ' on' : ''), title: S.solo === n ? 'Ne plus isoler' : 'Isoler : afficher ce calque seul', onclick: () => { S.solo = S.solo === n ? null : n; render(); refresh(); } }, ic('target')),
        its.length ? null : h('button', { class: 'mq-mini', title: 'Supprimer ce calque vide', onclick: () => { const d = layerDef(n); if (d) removeItem('mqx', d.id); S.hidL.delete(n); saveView(); render(); } }, ic('trash')));
    });
    box.replaceChildren(...(rows.length ? rows : [h('p', { class: 'muted' }, 'Les calques apparaissent avec vos ouvrages : un calque par chapitre, modifiable dans la fiche de l’ouvrage.')]));
  };
  render();
  sheet('Calques et affichage', [h('p', { class: 'muted', style: 'margin:0 0 8px;font-size:13.5px;line-height:1.45' }, 'Œil : afficher ou masquer · cadenas : verrouiller · cible : isoler. Par défaut, le calque d’un ouvrage est son chapitre.'), box,
    h('div', { class: 'sec' }, 'Affichage'),
    rng('Épaisseur des traits', .4, 3, .1, () => S.lws, v => { S.lws = v; localStorage.setItem('mqlws', v); }, v => '× ' + fq(v, 1)),
    rng('Taille des étiquettes', .7, 1.8, .05, () => S.lbs, v => { S.lbs = v; localStorage.setItem('mqlbs', v); }, v => '× ' + fq(v, 2)),
    rng('Fond de plan estompé', 0, .85, .05, () => S.dim, v => { S.dim = v; localStorage.setItem('mqdim', v); }, v => Math.round(v * 100) + ' %'),
    ck('Numéros de repère sur les étiquettes', () => S.nos, v => { S.nos = v; localStorage.setItem('mqnos', v ? '1' : '0'); }),
    ck('Masquer constats, repères et cotes de l’appli pendant le métré', () => S.hideApp, v => { S.hideApp = v; localStorage.setItem('mqhapp', v ? '1' : '0'); })],
    [{ label: '+ Calque', cls: 'left', keep: true, onClick: async () => { const v = await ask('Nouveau calque', 'Nom du calque', ''); if (v && !layerNames().includes(v)) { setLayerDef(v, { ord: layerNames().length }); render(); } } },
      { label: 'Tout afficher', keep: true, onClick: () => { showAll(); render(); } }, { label: 'Fermer', cls: 'pri' }]);
}

/* ---------- panneau ---------- */
function ensurePanel() {
  if (S.panel) return;
  S.eFilter = h('input', { type: 'search', placeholder: 'Rechercher un ouvrage…', oninput: () => { S.filter = S.eFilter.value; renderItems(); } });
  S.panel = h('aside', { id: 'mqPanel', class: 'mq' }, S.eHead = h('div', { class: 'mq-h' }), S.eTools = h('div', { class: 'mq-tools' }),
    h('div', { class: 'mq-list' }, h('div', { class: 'mq-row mq-search' }, S.eFilter, h('button', { class: 'btn sm pri', style: 'flex:none', onclick: () => itemSheet() }, ic('plus'), 'Ouvrage')), S.eItems = h('div')),
    S.eDet = h('div', { class: 'mq-det' }));
  document.body.append(S.panel); S.status = h('div', { id: 'mqStatus' }); $('#vp').append(S.status);
  addEventListener('resize', place);
}
function place() { if (!S.panel) return; const r = $('#vp').getBoundingClientRect(); S.panel.style.top = r.top + 'px'; S.panel.style.bottom = Math.max(0, innerHeight - r.bottom) + 'px'; }
function renderPanel() { if (!S.panel || !ON()) return; renderHead(); renderTools(); renderItems(); renderDet(); place(); }
function renderHead() {
  const L = levelById(V.levelId), sb = (k, l) => h('button', { class: S.scope === k ? 'on' : '', onclick: () => { S.scope = k; renderPanel(); } }, l);
  S.eHead.replaceChildren(h('b', { class: 't' }, 'Métré'), h('div', { class: 'seg', title: 'Totaux affichés' }, sb('level', curScope() ? 'Ce détail' : L ? L.name : 'Niveau'), sb('all', 'Tout')),
    h('button', { class: 'btn sm dark', onclick: () => recapSheet(), title: 'Récapitulatif et exports' }, ic('table'), 'Récap'),
    h('button', { class: 'ib mq-ib', title: 'Bibliothèque, import DPGF, copies, aide', onclick: moreSheet }, ic('more')),
    h('button', { class: 'ib mq-ib', title: 'Quitter le métré', onclick: () => setMode('nav') }, ic('x')));
}
function renderTools() {
  if (!S.eTools) return; const it = itemById(S.itemId), dr = S.tool === 'draw' && !!it;
  const tb = (icn, lab, on, f, title, dis) => h('button', { class: 'tb' + (on ? ' on' : ''), title: title || lab, disabled: !!dis, onclick: f }, ic(icn), lab ? h('span', null, lab) : null);
  const shapes = it && it.tool === 'count' && !S.hole ? [tb('dot', 'Pointer', dr, () => setTool('draw'), 'Comptage : un clic par élément')]
    : [tb('poly', it && it.tool === 'len' && !S.hole ? 'Polyligne' : 'Polygone', dr && S.shape === 'poly', () => setTool('draw', 'poly'), 'Point par point (P)', !it),
      tb('rect', 'Rectangle', dr && S.shape === 'rect', () => setTool('draw', 'rect'), 'Rectangle par 2 coins opposés (R)', !it),
      tb('circle', 'Cercle', dr && S.shape === 'circle', () => setTool('draw', 'circle'), 'Cercle : centre puis rayon (C)', !it || S.hole)];
  if (it && it.net && it.tool === 'len' && !S.hole) shapes.push(tb('riser', 'Colonne', dr && S.shape === 'col', () => setTool('draw', 'col'), 'Traversée verticale d’un étage : un clic par colonne (T)'));
  if (S.hole) shapes.push(tb('hole', 'Trémie', true, toggleHole, 'Trémie en cours dans la surface sélectionnée — cliquez pour arrêter (D)'));
  const tog = (k, ls, on, off) => () => { V[k] = !V[k]; if (ls) localStorage.setItem(ls, V[k] ? '1' : '0'); V.snapMark = null; toast(V[k] ? on : off); refresh(); };
  const loc = h('input', { value: S.loc, placeholder: 'Localisation des prochaines mesures (ex. Ch. U1-5)', title: 'Reportée sur chaque nouvelle mesure', onchange: () => { S.loc = loc.value.trim(); S.cnt = null; }, onkeydown: e => { if (e.key === 'Enter') loc.blur(); } });
  const ot = S.tool === 'open' ? xById(S.opT) : null;
  S.eTools.replaceChildren(
    h('div', { class: 'mq-row' }, tb('cursor', 'Sélection', S.tool === 'sel', () => setTool('sel'), 'Sélectionner et corriger (V)'), ...shapes),
    h('div', { class: 'mq-row' }, tb('layers', 'Calques', !!(S.hidL.size || S.solo), layersSheet, 'Calques, épaisseurs des traits, fond de plan (L)'), tb('section', 'Coupe', false, coupeSheet, 'Hauteurs sous dalle et sous plafond de chaque niveau (K)'),
      tb('door', ot ? ot.name : 'Ouverture', S.tool === 'open', e => S.tool === 'open' ? setTool('sel') : ctxMenu(e.clientX, e.clientY, opMenu(t => { S.opT = t.id; setTool('open'); })), 'Poser une ouverture à déduire sur un tracé (touches 1 à 9)'),
      tb('hash', 'Repères', S.nos, () => { S.nos = !S.nos; localStorage.setItem('mqnos', S.nos ? '1' : '0'); refresh(); }, 'Numéro de chaque mesure sur le plan, repris dans la minute')),
    h('div', { class: 'mq-row' }, tb('ortho', 'Ortho', V.ortho, tog('ortho', 'mortho', 'Ortho activé', 'Ortho coupé'), 'Traits horizontaux / verticaux (O) — Maj inverse'),
      tb('magnet', 'Accroche', V.snapOn, tog('snapOn', null, 'Accrochage au plan activé', 'Accrochage coupé'), 'Accrochage aux traits du plan (A)'),
      tb('tag', 'Cotes', S.labels, () => { S.labels = !S.labels; localStorage.setItem('mqlab', S.labels ? '1' : '0'); refresh(); }, 'Étiquettes sur le plan (E)'),
      h('span', { style: 'flex:1' }), tb('undo', '', false, undo, 'Annuler (Ctrl+Z)', !S.undo.length && !S.cur), tb('redo', '', false, redo, 'Rétablir (Ctrl+Y)', !S.redo.length)), loc);
}
function renderItems() {
  if (!S.eItems) return; const all = items(), f = noAcc(S.filter), R = new Map(recap(S.scope, { allVar: true }).map(r => [r.it.id, r]));
  const its = all.filter(it => !f || noAcc([it.name, it.chap, it.code].join(' ')).includes(f)); const out = [];
  if (!all.length) out.push(h('div', { class: 'mq-empty' }, h('b', null, 'Commencez par vos ouvrages'), h('p', { class: 'muted', style: 'margin:6px 0 12px' }, 'Un ouvrage = une ligne de votre métré (cloison, sol, prise…). Choisissez-le, puis tracez sur le plan : la quantité se calcule toute seule.'),
    h('div', { style: 'display:flex;flex-direction:column;gap:6px;align-items:flex-start' }, h('button', { class: 'btn sm pri', onclick: () => itemSheet() }, ic('plus'), 'Créer un ouvrage'), h('button', { class: 'btn sm', onclick: libSheet }, ic('layers'), 'Piocher dans les ouvrages types'), h('button', { class: 'btn sm', onclick: modsSheet }, ic('grid'), 'Module métier (cloison, carrelage, béton…)'), h('button', { class: 'btn sm', onclick: dpgfPick }, ic('upload'), 'Importer une DPGF (Excel)'), h('button', { class: 'btn sm', onclick: cctpPick }, ic('file'), 'Lire un CCTP (PDF ou Word)'), h('button', { class: 'btn sm', onclick: priceLibSheet }, ic('scale'), 'Bibliothèque de prix'))));
  let chap = null, amount = 0, anyPu = false;
  let amountHM = 0; for (const r of R.values()) { if (varOff(r.it)) continue; if (num(r.it.pu)) { anyPu = true; amount += r.amount; amountHM += r.amountHM; } }
  for (const it of its) {
    const ch = it.chap || 'Sans chapitre';
    if (ch !== chap) { chap = ch; const n = all.filter(x => (x.chap || 'Sans chapitre') === ch).length, cl = S.closedCh.has(ch) && !f; out.push(h('div', { class: 'mq-ch', onclick: () => { cl ? S.closedCh.delete(ch) : S.closedCh.add(ch); renderItems(); } }, (cl ? '▸ ' : '▾ ') + ch.toUpperCase(), h('span', { class: 'n' }, n))); }
    if (S.closedCh.has(ch) && !f) continue; const r = R.get(it.id), off = itemOff(it), uv = usedVars(fOf(it)), lk = layerLocked(layerOf(it));
    out.push(h('div', { class: 'mq-it' + (it.id === S.itemId ? ' on' : '') + (off ? ' off' : ''), onclick: () => pickItem(it.id), ondblclick: () => itemSheet(it), title: 'Clic : tracer cet ouvrage · double-clic : le modifier' },
      h('i', { style: `background:${it.color || PAL[0]}` }, ic(it.tool === 'count' ? 'dot' : it.tool === 'len' ? 'ruler' : 'rect')),
      h('div', { class: 'nm' }, h('b', null, it.name || '(sans nom)', it.hm ? h('span', { class: 'mq-hm', title: 'Hors marché' }, 'HM') : null, varOf(it) ? h('span', { class: 'mq-hm', style: 'background:#F3F0FF;color:#5F3DC4', title: varOff(it) ? 'Variante non comptée' : 'Variante comptée' }, varOf(it).name + (varOff(it) ? ' · non comptée' : '')) : null), h('span', { class: 'muted' }, [it.code, fLabel(it), uv.includes('H') ? (it.hk ? 'H ' + HKS[it.hk] : has(it.H) ? 'H ' + it.H : '') : '', uv.includes('E') && has(it.E) ? 'E ' + it.E : '', num(it.K) ? '+' + fq(num(it.K), 0) + ' %' : '', num(it.pu) ? fmtEur(num(it.pu)) : '', lk ? 'verrouillé' : ''].filter(Boolean).join(' · '))),
      h('div', { class: 'q' }, h('b', null, fqi(r.tot, it)), ' ', it.unit || ''),
      h('button', { class: 'mq-mini', title: off ? 'Afficher sur le plan' : 'Masquer sur le plan', onclick: e => { e.stopPropagation(); if (off) { S.hidden.delete(it.id); S.hidL.delete(layerOf(it)); if (S.solo && S.solo !== layerOf(it)) S.solo = null; } else S.hidden.add(it.id); saveView(); refresh(); } }, ic(off ? 'eyeoff' : 'eye')),
      h('button', { class: 'mq-mini', title: 'Modifier l’ouvrage', onclick: e => { e.stopPropagation(); itemSheet(it); } }, ic('pen'))));
  }
  if (all.length && !its.length) out.push(h('div', { class: 'mq-empty muted' }, 'Aucun ouvrage ne correspond.'));
  if (anyPu) out.push(h('div', { class: 'mq-tot' }, h('span', null, 'Total HT · ' + (S.scope === 'all' ? 'tous niveaux' : scopeLabel())), h('span', null, fmtEur(amount))));
  if (anyPu && amountHM) out.push(h('div', { class: 'mq-tot', style: 'border-top:0;margin-top:0;padding-top:0;font-weight:600;color:var(--ink2)' }, h('span', null, 'dont hors marché'), h('span', null, fmtEur(amountHM))));
  S.eItems.replaceChildren(...out);
}
function renderDet() {
  if (!S.eDet) return; const it = itemById(S.itemId);
  if (!it) return S.eDet.replaceChildren(h('div', { class: 'mq-empty muted' }, (P.mqi || []).length ? 'Cliquez un ouvrage pour le tracer et voir ses lignes de métré.' : ''));
  const ls = meas().filter(m => m.itemId === it.id && inScope(m)).sort((a, b) => lvOrd(a.levelId) - lvOrd(b.levelId) || (a.label || '').localeCompare(b.label || '', 'fr', { numeric: true }));
  const out = [h('div', { class: 'mq-dh' }, h('b', null, it.name), h('span', { class: 'muted' }, ls.length + ' ligne' + (ls.length > 1 ? 's' : '')), h('button', { class: 'tb', title: 'Quantité saisie à la main, sans tracé', onclick: () => addManual(it) }, ic('plus'), 'Ligne manuelle'))];
  if (!ls.length) out.push(h('div', { class: 'mq-empty muted', style: 'padding-top:4px' }, it.tool === 'count' ? 'Cliquez sur le plan, un clic par élément.' : it.tool === 'len' ? 'Cliquez les points du tracé sur le plan, double-clic pour terminer.' : 'Cliquez les angles de la surface sur le plan, double-clic pour terminer.'));
  for (const m of ls) {
    const q = qty(m, it), on = m.id === S.sel;
    const row = h('div', { class: 'mq-ln' + (on ? ' on' : '') + (q < 0 ? ' neg' : ''), 'data-id': m.id, onclick: on ? null : () => { S.sel = m.id; S.multi.clear(); S.hole = false; S.cur = null; focusM(m); refresh(); } },
      h('span', { class: 'lv' }, mLv(m)), h('span', null, m.label || (m.tool === 'man' ? 'Ligne manuelle' : TOOLS[m.tool]), m.hm && !it.hm ? h('span', { class: 'mq-hm' }, 'HM') : null, m.rv ? h('span', { class: 'mq-hm', style: 'background:#FFF4E6;color:#D9480F', title: 'Le plan a changé ici depuis le tracé' }, 'à revoir') : null, grpOf(m) ? h('span', { class: 'mq-hm', style: 'background:#E7F5FF;color:#1864AB', title: 'Bloc type : compté plusieurs fois' }, grpOf(m).name + ' × ' + grpN(grpOf(m)).reduce((a, [, n]) => a + num(n), 0)) : null), h('b', { class: 'q' }, fqi(q, it) + ' ' + (it.unit || '')), h('span', { class: 'dm muted' }, (m.no ? 'n°' + m.no + ' · ' : '') + dims(m, it)));
    if (on) row.append(editor(m, it)); out.push(row);
  }
  const der = (recap(S.scope, { allVar: true }).find(r => r.it.id === it.id) || { lines: [] }).lines.filter(l => l.der);
  if (der.length) { out.push(h('div', { class: 'mq-ch', style: 'cursor:default;padding-top:8px' }, 'ISSU D’ASSEMBLAGES', h('span', { class: 'n' }, der.length)));
    for (const l of der) out.push(h('div', { class: 'mq-ln' + (l.q < 0 ? ' neg' : ''), title: 'Quantité calculée depuis une mesure de « ' + l.der.name + ' » : cliquez pour y aller', onclick: () => { S.itemId = l.der.id; S.sel = l.m.id; focusM(l.m); refresh(); } },
      h('span', { class: 'lv' }, mLv(l.m)), h('span', null, l.m.label || l.der.name), h('b', { class: 'q' }, fqi(l.q, it) + ' ' + (it.unit || '')), h('span', { class: 'dm muted' }, (l.m.no ? 'n°' + l.m.no + ' · ' : '') + lineTxt(l, it)))); }
  S.eDet.replaceChildren(...out); const selRow = S.eDet.querySelector('.mq-ln.on'); if (selRow && selRow.scrollIntoView) selRow.scrollIntoView({ block: 'nearest' });
}
function editor(m, it) {
  const set = (k, v) => { const cur = meas().find(x => x.id === m.id); if (!cur) return; const a = clone(cur); if (v === '' || v == null || v === false) delete a[k]; else a[k] = v; if (JSON.stringify(a) === JSON.stringify(cur)) return; put(a, cur); refreshKeep(); };
  const inp = (k, ph, bad) => { const e = h('input', { value: m[k] ?? '', placeholder: ph || '', 'data-k': k, onchange: () => { const v = e.value.trim(); if (bad && v && bad(v)) { toast('Formule illisible : ' + v); e.focus(); return; } set(k, v); }, onkeydown: ev => { ev.stopPropagation(); if (ev.key === 'Enter') e.blur(); } }); return e; };
  const lab = (t, el, cls) => h('label', { class: cls || '' }, t, el), v = vars(m, it), badF = s => evalF(s, v) == null;
  const g = geo(m), rd = m.tool === 'man' ? '' : m.tool === 'count' ? `${g.N} élément${g.N > 1 ? 's' : ''}` : m.tool === 'area' ? `S ${fq(g.S)} m² · P ${fq(g.P)} m` : `L ${fq(g.L)} m` + (m.closed ? ` · S ${fq(g.S)} m²` : '');
  const A = (icn, l, f, cls, title) => h('button', { class: 'tb ' + (cls || ''), title: title || l, onclick: e => { e.stopPropagation(); f(); } }, ic(icn), l);
  const f = [lab('Localisation', inp('label', 'ex. Ch. U1-5'), 'w2'), lab('Coefficient ×', inp('mult', '1', s => !Number.isFinite(parseFloat(s.replace(',', '.')))))];
  if (m.tool === 'man') {
    f.push(lab('Quantité ou formule', inp('expr', 'ex. 3*2,50', badF), 'w2'));
    if (!m.scope) f.push(lab('Niveau', selectEl([['', 'Tous niveaux'], ...levels().map(L => [L.id, L.name])], m.levelId || '', val => { const cur = meas().find(x => x.id === m.id); const a = clone(cur); a.levelId = val; put(a, cur); refreshKeep(); })));
  } else {
    const ha = hAuto(m, it); f.push(lab('Hauteur H (m)' + (it.hk && ha && !has(m.H) ? ' · ' + HKS[it.hk] : ''), inp('H', ha ? fnum(ha) : '—')), lab('Épaisseur E (m)', inp('E', has(it.E) ? String(it.E) : '—')));
    const ck = h('input', { type: 'checkbox', checked: !!m.neg, onchange: () => set('neg', ck.checked) }); f.push(h('label', { class: 'ck', title: 'La quantité de cette mesure est retranchée du total' }, ck, 'En déduction'));
    f.push(lab('Ajustement (formule ajoutée à la quantité)', inp('adj', 'ex. -0,60*0,60', badF), 'w2'));
    const ckh = h('input', { type: 'checkbox', checked: !!(m.hm || it.hm), disabled: !!it.hm, onchange: () => set('hm', ckh.checked) }); f.push(h('label', { class: 'ck', title: it.hm ? 'L’ouvrage entier est hors marché' : 'Cette ligne est comptée à part, en travaux supplémentaires' }, ckh, 'Hors marché'));
    if (it.net && m.tool === 'len' && m.shape !== 'col' && m.shape !== 'circle') { // réseau : dévoiement d'une colonne, descentes
      const cd = h('input', { type: 'checkbox', checked: !!m.dv, onchange: () => set('dv', cd.checked) }); f.push(h('label', { class: 'ck w2', title: 'Ce tracé est le dévoiement horizontal d’une colonne : la hauteur d’étage et deux coudes s’ajoutent' }, cd, 'Dévoiement d’une colonne (traverse l’étage)'));
      f.push(lab('Descentes', selectEl([['', 'Comme l’ouvrage'], ['0', 'Aucune'], ['e', 'À l’arrivée'], ['s', 'Au départ'], ['b', 'Aux deux bouts']], m.dr || '', val => set('dr', val)))); }
    if (m.shape === 'col' || (m.tool === 'count' && it.vh)) f.push(lab('Colonne jusqu’au niveau', selectEl([['', 'Ce niveau seulement'], ...levels().filter(L => L.id !== m.levelId).map(L => [L.id, L.name])], m.up || '', val => set('up', val)), 'w3'));
    if (m.tool !== 'count' && m.shape !== 'col') f.push(h('div', { class: 'mq-ops' }, h('span', { class: 'muted' }, 'Ouvertures'), ...(m.op || []).map((o, i) => { const d = opDim(o); return h('span', { class: 'mq-op' }, `${d.n} × ${d.name}`, h('button', { title: 'Une de moins', onclick: () => opAdj(m, i, -1) }, '−'), h('button', { title: 'Une de plus', onclick: () => opAdj(m, i, 1) }, '+')); }),
      h('button', { class: 'tb', title: 'Ajouter une ouverture sans la placer — pour la placer : touches 1 à 9, ou clic droit sur le tracé', onclick: ev => ctxMenu(ev.clientX, ev.clientY, opMenu(t => addOpCount(m, t.id))) }, ic('plus'), 'Ajouter')));
    const nv = it.net || it.vh ? vars(m, it) : null;
    f.push(h('div', { class: 'rd' }, (m.shape === 'col' ? 'Colonne' : rd) + (nv && (nv.LV || nv.NC) ? ` · vertical ${fq(nv.LV)} m · ${nv.NC} coude${nv.NC > 1 ? 's' : ''}${nv.NT ? ' · ' + nv.NT + ' té' + (nv.NT > 1 ? 's' : '') : ''}` : '') + (m.sc ? ` · échelle locale ×${fq(1 / m.sc, 2)}` : '')));
  }
  const acts = h('div', { class: 'acts' });
  if (m.tool !== 'man') acts.append(A('copy', 'Autres ouvrages', () => copyItemsSheet(m), '', 'Réutiliser ce tracé pour d’autres ouvrages (sol → plinthes, peinture…)'), m.scope ? '' : A('layers', 'Autres niveaux', () => copyLevelsSheet([m]), '', 'Recopier ce tracé sur d’autres niveaux'));
  if (m.tool === 'area' && m.shape !== 'circle') { acts.append(A('hole', S.hole ? 'Trémie en cours…' : 'Trémie', toggleHole, S.hole ? 'on' : '', 'Tracer un vide à déduire')); if ((m.holes || []).length) acts.append(A('undo', 'Retirer les trémies', () => set('holes', ''))); }
  if (m.tool === 'len' && m.pts.length > 2 && m.shape !== 'col') acts.append(A('poly', m.closed ? 'Ouvrir' : 'Fermer', () => set('closed', !m.closed)));
  acts.append(A('trash', 'Supprimer', () => del(meas().find(x => x.id === m.id)), 'da'));
  return h('div', { class: 'mq-ed', onclick: stop }, ...f, acts);
}
function addManual(it) { const cs = S.scope === 'all' ? '' : curScope(); const m = { id: uid(), itemId: it.id, levelId: S.scope === 'all' || cs ? '' : V.levelId, scope: cs, tool: 'man', shape: 'pt', pts: [], label: S.loc || '', expr: '1' }; put(m, null); S.sel = m.id; refresh(); setTimeout(() => { const e = S.eDet.querySelector('[data-k="expr"]'); if (e) { e.focus(); e.select(); } }, 30); }

/* ---------- menu contextuel (clic droit) ---------- */
function closeCtx() { const e = document.getElementById('mqCtx'); if (!e) return false; e.remove(); return true; }
function ctxMenu(x, y, entries) {
  closeCtx(); const el = h('div', { id: 'mqCtx', oncontextmenu: e => e.preventDefault() });
  const place = () => { const r = el.getBoundingClientRect(); el.style.left = Math.max(6, Math.min(x, innerWidth - r.width - 8)) + 'px'; el.style.top = Math.max(6, Math.min(y, innerHeight - r.height - 8)) + 'px'; };
  const btn = en => h('button', { class: (en.da ? 'da ' : '') + (en.on ? 'on' : ''), disabled: !!en.dis, onclick: ev => { ev.stopPropagation(); if (en.sub) return fill(typeof en.sub === 'function' ? en.sub() : en.sub, true); if (!en.keep) closeCtx(); if (en.f) en.f(); } },
    en.sw ? h('i', { class: 'sw', style: `background:${en.sw}` }) : ic(en.on ? 'check' : en.icon || ''), h('span', null, en.label), en.sub ? h('span', { class: 'k' }, '›') : en.k ? h('span', { class: 'k' }, en.k) : null);
  const fill = (list, back) => { el.replaceChildren(); if (back) el.append(btn({ label: 'Retour', icon: 'back', keep: true, f: () => fill(entries) }), h('hr'));
    for (const en of list) { if (!en) continue; if (en.sep) el.append(h('hr')); else if (en.tt) el.append(h('div', { class: 'tt' }, en.tt)); else el.append(btn(en)); } place(); };
  document.body.append(el); fill(entries);
}
addEventListener('pointerdown', e => { const el = document.getElementById('mqCtx'); if (el && !el.contains(e.target)) closeCtx(); }, true);
addEventListener('keydown', e => { if (e.key === 'Escape' && closeCtx()) { e.stopPropagation(); e.preventDefault(); } }, true);
addEventListener('wheel', closeCtx, { capture: true, passive: true });
addEventListener('blur', closeCtx);
const opMenu = f => [...opTypes().map((t, i) => ({ label: `${t.name} — ${fnum(t.w)} × ${fnum(t.h)}`, icon: 'door', k: i < 9 ? String(i + 1) : '', f: () => f(t) })), opTypes().length ? { sep: 1 } : null, { label: 'Types d’ouvertures…', icon: 'settings', f: opTypesSheet }];
const togV = (k, ls) => { V[k] = !V[k]; if (ls) localStorage.setItem(ls, V[k] ? '1' : '0'); V.snapMark = null; refresh(); };
function measMenu(m, p) {
  const it = itemById(m.itemId), hd = handleAt(m, p), sg = segAt(m, p.x, p.y), line = m.tool === 'len' || m.tool === 'area', poly = line && m.shape !== 'circle', L = layerOf(it);
  const others = items().filter(i => i.id !== it.id && i.tool === m.tool);
  return [{ tt: (m.no ? 'n°' + m.no + ' · ' : '') + it.name + (m.label ? ' · ' + m.label : '') },
    hd && hd.k !== 'm' && m.shape !== 'circle' ? { label: 'Supprimer ce point', icon: 'minus', k: 'Alt+clic', f: () => delVertex(m, hd) } : null,
    poly && sg && sg.d < 12 && !(hd && hd.k !== 'm') ? { label: 'Insérer un point ici', icon: 'plus', f: () => { setM(m.id, a => a.pts.splice(sg.i + 1, 0, sg.W)); refresh(); } } : null,
    line ? { label: 'Ouverture ici', icon: 'door', k: '1…9', sub: () => opMenu(t => addOp(m, t.id, p.x, p.y)) } : null,
    m.tool === 'area' && m.shape !== 'circle' ? { label: 'Tracer une trémie', icon: 'hole', k: 'D', f: toggleHole } : null,
    m.tool === 'len' && m.pts.length > 2 ? { label: m.closed ? 'Ouvrir la polyligne' : 'Fermer la polyligne', icon: 'poly', f: () => { setM(m.id, a => { if (a.closed) delete a.closed; else a.closed = true; }); refresh(); } } : null,
    { sep: 1 },
    { label: 'En déduction', on: !!m.neg, icon: 'minus', k: 'X', f: () => { setM(m.id, a => { if (a.neg) delete a.neg; else a.neg = true; }); refresh(); } },
    it.hm ? null : { label: 'Hors marché (TS)', on: !!m.hm, icon: 'flag', k: 'M', f: () => { setM(m.id, a => { if (a.hm) delete a.hm; else a.hm = true; }); refresh(); } },
    { label: 'Localisation…', icon: 'tag', k: 'F2', f: focusLoc },
    { sep: 1 },
    others.length ? { label: 'Changer d’ouvrage', icon: 'swap', sub: () => others.map(i => ({ label: i.name, sw: i.color, f: () => { setM(m.id, a => { a.itemId = i.id; }); S.itemId = i.id; refresh(); } })) } : null,
    { label: 'Compter aussi pour d’autres ouvrages…', icon: 'copy', f: () => copyItemsSheet(m) },
    m.scope ? null : { label: 'Recopier sur d’autres niveaux…', icon: 'layers', f: () => copyLevelsSheet([m]) },
    { label: 'Copier', icon: 'copy', k: 'Ctrl+C', f: copySel },
    poly ? { label: 'Décaler le tracé…', icon: 'width', f: () => offsetSel(m) } : null,
    m.tool !== 'count' && m.shape !== 'col' ? { label: 'Pivoter · miroir', icon: 'sync', sub: [{ label: 'Pivoter d’un quart de tour', icon: 'sync', f: () => transformSel('rot') }, { label: 'Miroir gauche / droite', icon: 'swap', f: () => transformSel('mx') }, { label: 'Miroir haut / bas', icon: 'swap', f: () => transformSel('my') }] } : null,
    m.scope ? null : grpOf(m) ? { label: 'Bloc type « ' + grpOf(m).name + ' »…', icon: 'building', f: () => grpSheet(null, grpOf(m)) } : { label: 'Bloc type × n…', icon: 'building', f: () => grpSheet([m]) },
    m.rv ? { label: 'Marquer comme revu (plan mis à jour)', icon: 'flag', f: () => { setM(m.id, a => { delete a.rv; }); refresh(); } } : null,
    { label: 'Avancement' + (num(m.av) ? ' : ' + num(m.av) + ' %' : ''), icon: 'flag', sub: () => avMenu([m]) },
    m.tool === 'area' ? { label: 'Nommer d’après le plan', icon: 'tag', f: () => autoName(m.id, true) } : null,
    { sep: 1 },
    { label: 'Modifier l’ouvrage…', icon: 'pen', f: () => itemSheet(it) },
    { label: 'Calque : ' + L, icon: 'layers', sub: () => layerNames().map(n => ({ label: n, on: n === L, f: () => { upsert('mqi', { ...itemById(it.id), layer: n }); refresh(); } })) },
    { label: 'Masquer cet ouvrage', icon: 'eyeoff', k: 'H', f: () => { S.hidden.add(it.id); S.sel = null; saveView(); refresh(); } },
    { sep: 1 },
    { label: 'Supprimer', icon: 'trash', da: true, k: 'Suppr', f: () => del(meas().find(x => x.id === m.id)) }];
}
function voidMenu(p) {
  const it = itemById(S.itemId), last = itemById(S.lastItem), anyOff = S.hidL.size || S.hidden.size || S.solo, L = levelById(V.levelId), pgv = calPg(p.x, p.y), tx = pgv ? textAt(pgv.plan, scrToPt(pgv, p.x, p.y)) : null;
  return [it ? { label: 'Tracer : ' + it.name, sw: it.color, f: () => pickItem(it.id) } : null, last && last !== it ? { label: 'Reprendre : ' + last.name, sw: last.color, f: () => pickItem(last.id) } : null,
    { label: 'Nouvel ouvrage…', icon: 'plus', k: 'N', f: () => itemSheet() },
    S.clip ? { label: 'Coller ici', icon: 'copy', k: 'Ctrl+V', f: () => paste(p) } : null,
    { sep: 1 },
    { label: 'Sélection', icon: 'cursor', k: 'V', on: S.tool === 'sel', f: () => setTool('sel') }, { label: 'Sélection par zone', icon: 'rect', k: 'B', on: S.tool === 'box', f: () => setTool('box') },
    it && it.tool !== 'count' ? { label: 'Forme du tracé', icon: 'poly', sub: [{ label: 'Point par point', icon: 'poly', k: 'P', f: () => setTool('draw', 'poly') }, { label: 'Rectangle', icon: 'rect', k: 'R', f: () => setTool('draw', 'rect') }, { label: 'Cercle', icon: 'circle', k: 'C', f: () => setTool('draw', 'circle') }] } : null,
    { label: 'Poser une ouverture', icon: 'door', k: '1…9', sub: () => opMenu(t => { S.opT = t.id; setTool('open'); }) },
    { sep: 1 },
    { label: 'Ortho', on: !!V.ortho, icon: 'ortho', k: 'O', f: () => togV('ortho', 'mortho') }, { label: 'Accrochage au plan', on: !!V.snapOn, icon: 'magnet', k: 'A', f: () => togV('snapOn') },
    { label: 'Étiquettes', on: S.labels, icon: 'tag', k: 'E', f: () => { S.labels = !S.labels; localStorage.setItem('mqlab', S.labels ? '1' : '0'); refresh(); } },
    anyOff ? { label: 'Tout afficher', icon: 'eye', k: 'Maj+H', f: showAll } : null,
    { sep: 1 },
    { label: 'Calques et affichage…', icon: 'layers', k: 'L', f: layersSheet }, { label: 'Coupe et hauteurs…', icon: 'section', k: 'K', f: coupeSheet },
    L && !curScope() ? { label: `Recopier le ${L.name} sur d’autres niveaux…`, icon: 'copy', f: copyLevelAll } : null,
    it && it.tool === 'area' && pgv ? { label: 'Détecter la pièce ici', icon: 'target', k: 'Z', f: () => roomTap(pgv, p.x, p.y) } : null,
    it && it.tool === 'count' ? { label: 'Compter les symboles identiques…', icon: 'target', k: 'I', f: () => setTool('like') } : null, tx ? { label: `Compter les « ${tx.s.slice(0, 22)} » du plan…`, icon: 'hash', f: () => textCountSheet(pgv, tx.s) } : { label: 'Compter un texte du plan…', icon: 'hash', f: () => pgv && textCountSheet(pgv, '') },
    prevIdx((pgv || {}).plan || {}).length ? { label: 'Comparer avec l’indice précédent…', icon: 'swap', f: cmpSheet } : null, S.cmp ? { label: 'Effacer la comparaison d’indices', icon: 'trash', f: () => { S.cmp = null; requestDraw(); } } : null,
    { label: 'Vue avancement', icon: 'flag', on: S.avView, f: () => { S.avView = !S.avView; refresh(); } }, { label: 'Contrôles du métré…', icon: 'info', f: checksSheet },
    { label: 'Tableau des locaux…', icon: 'building', f: locauxSheet }, mqx('grp').length ? { label: 'Blocs types…', icon: 'building', f: grpsSheet } : null,
    { label: 'Récapitulatif…', icon: 'table', k: 'Q', f: () => recapSheet() }];
}
function rclick(p, e) {
  if (S.pick) return; if (S.cur || S.cnt) return finish(); // tracé en cours : le clic droit le termine
  const X = e.clientX, Y = e.clientY, op = hitOp(p.x, p.y);
  if (op) return ctxMenu(X, Y, [{ tt: 'Ouverture ' + opDim(op.o).name }, { label: 'Changer de type', icon: 'door', sub: () => opTypes().map(t => ({ label: `${t.name} — ${fnum(t.w)} × ${fnum(t.h)}`, on: t.id === op.o.t, f: () => { setM(op.m.id, a => { a.op[op.i].t = t.id; }); refresh(); } })) }, { label: 'Retirer cette ouverture', icon: 'trash', da: true, k: 'Alt+clic', f: () => removeOp(op.m, op.i) }]);
  const r = hit(p.x, p.y);
  if (r && S.multi.size > 1 && S.multi.has(r.m.id)) return ctxMenu(X, Y, selMenu(multi()));
  if (r) { S.multi.clear(); S.sel = r.m.id; S.itemId = r.m.itemId; if (S.tool !== 'sel') { S.tool = 'sel'; S.hole = false; cursor(); } refresh(); return ctxMenu(X, Y, measMenu(r.m, p)); }
  ctxMenu(X, Y, voidMenu(p));
}
function focusLoc() { setTimeout(() => { const e = S.eDet && S.eDet.querySelector('[data-k="label"]'); if (e) { e.focus(); e.select(); } else if (S.eTools) { const l = S.eTools.querySelector('input'); if (l) { l.focus(); l.select(); } } }, 30); }

/* ---------- sélection multiple, transformations, blocs types ---------- */
const multi = () => [...S.multi].map(id => meas().find(m => m.id === id)).filter(Boolean);
const selAll = () => { const ms = multi(); if (ms.length) return ms; const m = selM(); return m ? [m] : []; };
function toggleMulti(m) { if (!S.multi.size && S.sel && S.sel !== m.id) S.multi.add(S.sel); if (S.multi.has(m.id)) S.multi.delete(m.id); else S.multi.add(m.id); S.sel = S.multi.has(m.id) ? m.id : [...S.multi][0] || null; if (S.multi.size < 2) S.multi.clear(); S.itemId = m.itemId; }
function boxSelect(k, a, b) { // sélection par zone : toutes les mesures affichées dont les points sont dans le rectangle
  const x0 = Math.min(a[0], b[0]), x1 = Math.max(a[0], b[0]), y0 = Math.min(a[1], b[1]), y1 = Math.max(a[1], b[1]);
  const ms = visible().filter(m => mKey(m) === k && !layerLocked(layerOf(itemById(m.itemId))) && m.pts.every(p => p[0] >= x0 && p[0] <= x1 && p[1] >= y0 && p[1] <= y1));
  S.multi = new Set(ms.map(m => m.id)); S.sel = ms.length ? ms[0].id : null; if (ms.length < 2) S.multi.clear(); toast(ms.length ? ms.length + ' mesure' + (ms.length > 1 ? 's sélectionnées' : ' sélectionnée') : 'Aucune mesure entièrement dans la zone');
}
function delSel() { const ms = selAll(); if (!ms.length) return; for (const m of ms) put(null, m); S.multi.clear(); S.sel = null; S.cnt = null; S.hole = false; refresh(); if (ms.length > 1) toast(ms.length + ' mesures effacées — Ctrl+Z pour revenir'); }
function mapPts(m, f) { const a = clone(m); a.pts = a.pts.map(f); if (a.holes) a.holes = a.holes.map(hl => hl.map(f)); for (const o of a.op || []) if (o.at) o.at = f(o.at); return a; }
function transformSel(kind) { // rotation d'un quart de tour ou miroir, autour du centre de la sélection
  const ms = selAll().filter(m => m.tool !== 'man'); if (!ms.length) return toast('Sélectionnez d’abord des mesures'); const all = ms.flatMap(m => m.pts), cx = (Math.min(...all.map(p => p[0])) + Math.max(...all.map(p => p[0]))) / 2, cy = (Math.min(...all.map(p => p[1])) + Math.max(...all.map(p => p[1]))) / 2;
  const f = kind === 'rot' ? p => [r4(cx - (p[1] - cy)), r4(cy + (p[0] - cx))] : kind === 'mx' ? p => [r4(2 * cx - p[0]), p[1]] : p => [p[0], r4(2 * cy - p[1])];
  for (const m of ms) put(mapPts(m, f), m); refresh();
}
function labelSel() { const ms = selAll(); if (!ms.length) return; ask('Localisation', ms.length > 1 ? `Localisation des ${ms.length} mesures` : 'Localisation', ms[0].label || '').then(v => { if (v == null) return; for (const m of ms) setM(m.id, a => { if (v) a.label = v; else delete a.label; }); refresh(); }); }
/* bloc type × n */
function grpSheet(ms, g0) {
  const g = g0 ? { ...g0, by: { ...(g0.by || {}) } } : { id: uid(), k: 'grp', name: '', by: {} }; ms = (ms || []).filter(m => !m.scope && m.tool !== 'man');
  if (!g0) { if (!ms.length) return toast('Sélectionnez les mesures du logement type (Maj+clic, ou sélection par zone : B)'); for (const m of ms) g.by[m.levelId] = 1; }
  const name = h('input', { value: g.name, placeholder: 'ex. Logement type T1', oninput: () => g.name = name.value }), inside = meas().filter(m => m.grp === g.id).length;
  const rows = levels().slice().reverse().map(L => { const e = h('input', { type: 'number', min: 0, step: 1, value: g.by[L.id] ?? '', placeholder: '0', style: 'width:90px;text-align:right;display:inline-block;padding:7px 9px;font-size:14px;border-radius:9px', oninput: () => { const n = parseInt(e.value, 10); if (n > 0) g.by[L.id] = n; else delete g.by[L.id]; } });
    return h('div', { style: 'display:flex;align-items:center;gap:10px;padding:5px 2px;border-bottom:1px solid var(--line)' }, h('b', { style: 'flex:1' }, L.name), e, h('span', { class: 'muted', style: 'width:42px' }, 'fois')); });
  const acts = [];
  if (g0) acts.push({ label: 'Dissoudre le bloc', cls: 'danger left', onClick: () => { for (const m of meas().filter(m => m.grp === g.id)) setM(m.id, a => { delete a.grp; }); removeItem('mqx', g.id); toast('Bloc dissous : les mesures ne comptent plus qu’une fois'); refresh(); } });
  acts.push({ label: 'Annuler' }, { label: g0 ? 'Enregistrer' : 'Créer le bloc', cls: 'pri', onClick: () => { g.name = (g.name || '').trim(); if (!g.name) { toast('Donnez un nom au bloc'); name.focus(); return false; } if (!Object.keys(g.by).length) { toast('Indiquez au moins un niveau'); return false; }
    xPut(g); for (const m of ms) setM(m.id, a => { a.grp = g.id; }); S.multi.clear(); refresh(); toast(`Bloc « ${g.name} » : compté ${Object.values(g.by).reduce((a, n) => a + num(n), 0)} fois`); } });
  sheet(g0 ? 'Bloc type' : 'Nouveau bloc type', [field('Nom du bloc', name), h('p', { class: 'muted', style: 'margin:0 0 8px;line-height:1.45;font-size:13.5px' }, `${g0 ? inside : ms.length} mesure${(g0 ? inside : ms.length) > 1 ? 's' : ''} tracée${(g0 ? inside : ms.length) > 1 ? 's' : ''} une seule fois. Indiquez combien de fois ce bloc existe à chaque niveau, le tracé d’origine compris : les quantités sont multipliées et prennent les hauteurs de chaque niveau.`), ...rows], acts);
  setTimeout(() => { if (!g0) name.focus(); }, 80);
}
function grpsSheet() {
  const gs = mqx('grp'); if (!gs.length) return toast('Aucun bloc type : sélectionnez les mesures d’un logement, puis clic droit › Bloc type × n');
  const sh = sheet('Blocs types', gs.map(g => { const n = meas().filter(m => m.grp === g.id).length, t = grpN(g).map(([id, k]) => `${lvName(id)} × ${k}`).join(' · ');
    return h('button', { class: 'list-btn', onclick: () => { sh.close(); grpSheet(null, g); } }, h('i', null, ic('building')), h('span', { style: 'display:flex;flex-direction:column;gap:2px' }, g.name, h('span', { class: 'muted' }, `${n} mesure${n > 1 ? 's' : ''} · ${t || 'aucun niveau'}`)), ic('chev', 'chev')); }), [{ label: 'Fermer' }]);
}
function selMenu(ms) {
  const g = ms.map(grpOf).find(Boolean), n = ms.length;
  return [{ tt: n + ' mesures sélectionnées' }, { label: 'Bloc type × n…', icon: 'building', f: () => g ? grpSheet(null, g) : grpSheet(ms) }, g ? { label: 'Retirer du bloc « ' + g.name + ' »', icon: 'minus', f: () => { for (const m of ms) setM(m.id, a => { delete a.grp; }); refresh(); } } : null,
    { label: 'Recopier sur d’autres niveaux…', icon: 'layers', f: () => copyLevelsSheet(ms) }, { label: 'Copier', icon: 'copy', k: 'Ctrl+C', f: copySel }, { sep: 1 },
    { label: 'Pivoter d’un quart de tour', icon: 'sync', f: () => transformSel('rot') }, { label: 'Miroir gauche / droite', icon: 'swap', f: () => transformSel('mx') }, { label: 'Miroir haut / bas', icon: 'swap', f: () => transformSel('my') },
    { label: 'Localisation…', icon: 'tag', k: 'F2', f: labelSel }, { label: 'Avancement', icon: 'flag', sub: () => avMenu(ms) }, { sep: 1 }, { label: `Supprimer les ${n} mesures`, icon: 'trash', da: true, k: 'Suppr', f: delSel }];
}
/* décalage parallèle d'un tracé (axe ↔ nu du mur) */
function offsetPts(p, d, closed) {
  const n = p.length, nrm = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dy / l, -dx / l]; }, out = [];
  if (closed) { let a = 0; for (let i = 0; i < n; i++) { const u = p[i], w = p[(i + 1) % n]; a += u[0] * w[1] - w[0] * u[1]; } if (a < 0) d = -d; } // contour fermé : positif = vers l'extérieur
  for (let i = 0; i < n; i++) { const prev = closed ? p[(i - 1 + n) % n] : p[i - 1], next = closed ? p[(i + 1) % n] : p[i + 1], n1 = prev ? nrm(prev, p[i]) : null, n2 = next ? nrm(p[i], next) : null, a = n1 || n2, b = n2 || n1, den = 1 + a[0] * b[0] + a[1] * b[1];
    const k = den > .15 ? 1 / den : 1; out.push([r4(p[i][0] + (a[0] + b[0]) * d * k), r4(p[i][1] + (a[1] + b[1]) * d * k)]); }
  return out;
}
function offsetSel(m) { if (!m || m.tool === 'count' || m.tool === 'man' || m.shape === 'circle' || m.shape === 'col') return toast('Décalage : pour une polyligne ou un polygone'); ask('Décaler le tracé', 'Distance en mètres (négatif : de l’autre côté)', '0,05').then(v => { const d = num(v); if (!v || !d) return; setM(m.id, a => { a.pts = offsetPts(a.pts, d, a.tool === 'area' || a.closed); }); refresh(); }); }

/* ---------- ouvrages ---------- */
const nextColor = () => { const used = (P.mqi || []).map(i => i.color); return PAL.find(c => !used.includes(c)) || PAL[(P.mqi || []).length % PAL.length]; };
const NETV = ['LT', 'LV', 'LH', 'NC', 'ND', 'NT', 'DV', 'DH'];
const OPT = ['hk', 'layer', 'lw', 'ls', 'rw', 'fo', 'sym', 'sz', 'dd', 'dmin', 'hm', 'qm', 'tu', 'cu', 'cq', 'note', 'mat', 'room', 'net', 'za', 'dr', 'zd', 'vh', 'sa', 'sb', 'fv', 'fh']; // réglages facultatifs d'un ouvrage : absents tant qu'ils valent le défaut
function itemSheet(it0, o = {}) { // o.lib : article de la bibliothèque de prix (même fiche, rangé dans P.mqx)
  const isNew = !it0 || o.isNew, cur = itemById(S.itemId), lib = !!o.lib;
  const t = it0 ? { ...it0, links: (it0.links || []).map(l => ({ ...l })) } : { id: uid(), chap: cur ? cur.chap || '' : '', code: '', name: '', unit: 'm²', tool: 'area', formula: 'S', H: '', E: '', K: '', pu: '', color: nextColor(), ord: (P.mqi || []).length };
  const used = !lib && !isNew && meas().some(m => m.itemId === t.id && m.tool !== 'man');
  const I = (k, ph, type) => { const e = h('input', { value: t[k] ?? '', placeholder: ph || '', type: type || 'text', oninput: () => t[k] = e.value }); return e; };
  const name = I('name', 'ex. Cloison 98/48 BA13'), chap = I('chap', 'ex. 07 Cloisons – doublages'), code = I('code', 'ex. 7.2.1'); chap.setAttribute('list', 'mqChaps'); const unit = I('unit', 'm²'); unit.setAttribute('list', 'mqUnits');
  const layer = I('layer', 'comme le chapitre'); layer.setAttribute('list', 'mqLayers');
  const dlists = [h('datalist', { id: 'mqChaps' }, [...new Set((P.mqi || []).map(i => i.chap).filter(Boolean))].map(c => h('option', { value: c }))), h('datalist', { id: 'mqUnits' }, UNITS.map(u => h('option', { value: u }))), h('datalist', { id: 'mqLayers' }, layerNames().map(n => h('option', { value: n })))];
  const calcBox = h('div'), free = h('input', { value: t.formula || '', placeholder: 'ex. L*H-1,5 ou max(S;10)', oninput: () => { t.formula = free.value; chk(); } }), chkEl = h('div', { class: 'muted', style: 'margin-top:5px' });
  const TV = { N: 3, L: 10, S: 20, P: 18, HSD: 2.7, HSP: 2.5, ED: 0.2, HE: 2.9, PL: 0.2, NO: 2, SO: 3.8, LO: 1.86, LV: 2.9, LH: 10, LT: 12.9, NC: 2, ND: 1, NT: 0, DV: 1.4, DH: 1.4 };
  const chk = () => { const f = t.formula || defF(t.tool), r = evalF(f, { ...TV, H: num(t.H) || 2.5, E: num(t.E) || 0.2 }); chkEl.textContent = r == null ? 'Formule illisible. Variables : N · L · S · P · H · E, hauteurs de la coupe HSD · HSP · PL · HE · ED, ouvertures NO · SO · LO.' : `Essai avec N 3, L 10 m, S 20 m², P 18 m : ${fq(r, 3)} ${t.unit || ''}`; chkEl.style.color = r == null ? 'var(--danger)' : ''; hBox.hidden = !usesAny(f, ['H']); ddBox.hidden = t.tool === 'count'; };
  const fillCalc = () => {
    const opts = [...CALC.filter(c => c[2] === t.tool || (t.tool === 'area' && c[0] === 'N') || (t.tool === 'len' && c[0] === 'N')).map(c => [c[0], `${c[1]}  (${c[0]})`]), ['*', 'Formule libre…']];
    const known = opts.some(o => o[0] === (t.formula || defF(t.tool))), sel = selectEl(opts, known ? t.formula || defF(t.tool) : '*', v => { if (v === '*') { free.hidden = false; free.focus(); } else { t.formula = v; free.value = v; free.hidden = true; const c = CALC.find(c => c[0] === v); if (c && c[0] !== 'N') { t.unit = c[3]; unit.value = c[3]; } if (usesAny(v, ['H']) && !has(t.hk) && !has(t.H)) { t.hk = 'HSD'; hkSel.value = 'HSD'; hFix.placeholder = 'si la coupe est vide'; } if (usesAny(v, NETV)) { if (t.tool === 'len') t.net = true; else if (!has(t.vh)) t.vh = 'HE'; netRender(); } } chk(); });
    free.hidden = known; calcBox.replaceChildren(sel, h('div', { style: 'height:6px' }), free, chkEl); chk();
  };
  // hauteur : fixe, ou celle du niveau lue dans la coupe — c'est ce qui fait passer un linéaire en surface
  const hFix = I('H', t.hk ? 'si la coupe est vide' : 'ex. 2,50'), hkSel = selectEl(HK, t.hk || '', v => { t.hk = v; hFix.placeholder = v ? 'si la coupe est vide' : 'ex. 2,50'; });
  const hBox = h('div', { class: 'mq-g2' }, field('Hauteur H', hkSel), field('Valeur fixe, ou de repli si la coupe est vide (m)', hFix));
  const ddBox = h('div', { class: 'mq-g2' }, field('Ouvertures posées sur le tracé', selectEl([['', 'Automatique'], ['S', 'Déduire leur surface (largeur × hauteur)'], ['L', 'Déduire leur largeur (plinthes, linéaires)'], ['0', 'Ne rien déduire']], t.dd || '', v => t.dd = v)), field('Ne déduire qu’à partir de (m²)', I('dmin', '0 : toutes')));
  const toolSeg = segCtrl([['count', 'Comptage'], ['len', 'Linéaire'], ['area', 'Surface']], t.tool, v => { t.tool = v; t.formula = defF(v); free.value = t.formula; t.unit = v === 'count' ? 'U' : v === 'len' ? 'ml' : 'm²'; unit.value = t.unit; fillCalc(); look(); netRender(); });
  if (used) toolSeg.querySelectorAll('button').forEach(b => b.disabled = true);
  const sw = h('div', { class: 'mq-sw' }); const col = h('input', { type: 'color', value: t.color, style: 'width:46px;height:30px;padding:2px', oninput: () => { t.color = col.value; drawSw(); } });
  const drawSw = () => sw.replaceChildren(...PAL.map(c => h('button', { type: 'button', class: c.toLowerCase() === (t.color || '').toLowerCase() ? 'on' : '', style: `background:${c}`, onclick: () => { t.color = c; col.value = c; drawSw(); } })), col); drawSw();
  // aspect sur le plan : trait, largeur réelle, remplissage, symbole
  const lookBox = h('div'), S_ = (k, opts) => selectEl(opts, String(t[k] ?? ''), v => t[k] = v);
  const look = () => lookBox.replaceChildren(t.tool === 'count'
    ? h('div', { class: 'mq-g2' }, field('Symbole', S_('sym', [['', 'Rond'], ['sq', 'Carré'], ['tri', 'Triangle'], ['lo', 'Losange'], ['x', 'Croix']])), field('Taille', S_('sz', [['4.5', 'Petit'], ['', 'Moyen'], ['9', 'Grand'], ['12', 'Très grand']])))
    : h('div', { class: 'mq-g3' }, field('Épaisseur du trait', S_('lw', [['1.2', 'Très fin'], ['1.8', 'Fin'], ['', 'Moyen'], ['3.8', 'Épais'], ['5.5', 'Très épais'], ['8', 'Extra épais']])), field('Type de trait', S_('ls', [['', 'Continu'], ['dash', 'Tirets'], ['dot', 'Pointillés'], ['mix', 'Mixte']])),
      t.tool === 'len' ? field('Largeur réelle (m)', I('rw', 'ex. 0,10'), h('div', { class: 'muted', style: 'margin-top:4px;font-size:12px' }, 'Dessiné à l’échelle du plan')) : field('Remplissage', S_('fo', [['0', 'Aucun'], ['0.1', 'Léger'], ['', 'Moyen'], ['0.35', 'Soutenu'], ['0.55', 'Plein']]))));
  // réseau, gaine technique : parties verticales lues dans la coupe, descentes, coudes, section de l'encoffrement
  const netBox = h('div'), FC = [['', '—'], ['1', '1 face'], ['2', '2 faces (L)'], ['3', '3 faces (U)'], ['4', '4 faces']];
  const netRender = () => { if (t.tool === 'area') return netBox.replaceChildren(); const cn = h('input', { type: 'checkbox', checked: !!t.net, onchange: () => { t.net = cn.checked; netRender(); } });
    const sec = h('div', { class: 'mq-g2' }, field('Section de l’encoffrement : largeur × profondeur (m)', h('div', { class: 'row', style: 'gap:6px' }, I('sa', 'ex. 0,60'), I('sb', 'ex. 0,40'))), field('Faces coffrées : en vertical · en horizontal', h('div', { class: 'row', style: 'gap:6px' }, S_('fv', FC), S_('fh', FC))));
    netBox.replaceChildren(h('div', { class: 'sec' }, 'Réseau, gaine technique'), t.tool === 'len'
      ? h('div', null, h('label', { style: 'display:flex;align-items:center;font-size:14.5px;cursor:pointer;margin-bottom:10px' }, cn, 'Compter les parties verticales, les coudes et les colonnes'), t.net ? h('div', null,
        h('div', { class: 'mq-g3' }, field('Altitude de pose (m ou formule)', I('za', 'HSP : sous plafond')), field('Descentes', S_('dr', [['', 'Aucune'], ['e', 'À l’arrivée'], ['s', 'Au départ'], ['b', 'Aux deux bouts']])), field('Hauteur de l’appareil desservi (m)', I('zd', 'ex. 0,30'))),
        h('div', { class: 'mq-g2' }, field('Une colonne traverse', S_('vh', [['', 'La hauteur d’étage, dalle comprise'], ['HSD', 'La hauteur sous dalle']])), h('div', { class: 'muted', style: 'font-size:12.5px;align-self:center;line-height:1.4' }, 'Variables : LV vertical · LH en plan · LT total · NC coudes · ND descentes · NT tés · DV DH développés.')), sec) : null)
      : h('div', null, h('div', { class: 'mq-g2' }, field('Chaque point est une colonne qui traverse', S_('vh', [['', 'Rien : simple comptage'], ['HE', 'La hauteur d’étage, dalle comprise'], ['HSD', 'La hauteur sous dalle']])), h('div', { class: 'muted', style: 'font-size:12.5px;align-self:center;line-height:1.4' }, 'Variable LV : hauteur traversée, lue dans la coupe.')), t.vh ? sec : null)); };
  const hm = h('input', { type: 'checkbox', checked: !!t.hm, onchange: () => t.hm = hm.checked });
  // assemblage : chaque mesure de cet ouvrage compte aussi pour d'autres (fournitures, finitions…)
  const lkBox = h('div');
  const lkRender = () => { const others = items().filter(i => i.id !== t.id);
    lkBox.replaceChildren(...(t.links || []).map((l, i) => { const f = h('input', { value: l.f || '', placeholder: 'Q', title: 'Formule : Q = quantité de la mesure ; N L S P H E disponibles. Vide = Q', style: 'width:150px;flex:none', oninput: () => l.f = f.value.trim() });
      return h('div', { class: 'row', style: 'gap:6px;margin-bottom:6px' }, selectEl([['', '— choisir un ouvrage —'], ...others.map(x => [x.id, x.name + ' (' + (x.unit || '') + ')'])], l.id || '', v => l.id = v), f, h('button', { class: 'mq-mini', title: 'Retirer ce lien', onclick: () => { t.links.splice(i, 1); lkRender(); } }, ic('trash'))); }),
      h('button', { class: 'btn sm', type: 'button', onclick: () => { if (!others.length) return toast('Créez d’abord l’ouvrage à lier'); (t.links = t.links || []).push({ id: '', f: '' }); lkRender(); } }, ic('plus'), 'Lier un ouvrage')); };
  const note = h('textarea', { rows: 3, placeholder: 'Extrait du CCTP, prescriptions, marque…', oninput: () => t.note = note.value }); note.value = t.note || '';
  fillCalc(); look(); lkRender(); netRender();
  const store = x => lib ? xPut({ ...x, k: 'lib' }) : upsert('mqi', x), after = () => { if (o.after) o.after(); };
  const acts = [];
  if (lib && !isNew) acts.push({ label: 'Supprimer', cls: 'danger left', onClick: () => { removeItem('mqx', t.id); after(); } });
  if (!lib && !isNew) acts.push({ label: 'Vers la bibliothèque', keep: true, onClick: () => { const n = toLib([t]); toast(n ? 'Ajouté à la bibliothèque de prix' : 'Déjà dans la bibliothèque : prix mis à jour'); } });
  if (!lib && !isNew) acts.push({ label: 'Supprimer', cls: 'danger left', keep: true, onClick: () => { const n = meas().filter(m => m.itemId === t.id).length; confirmBox('Supprimer l’ouvrage', `Supprimer « ${t.name} »${n ? ` et ses ${n} ligne${n > 1 ? 's' : ''} de métré` : ''} ? Cette suppression ne peut pas être annulée.`, 'Supprimer', () => { for (const m of meas().filter(m => m.itemId === t.id)) removeItem('mqm', m.id); removeItem('mqi', t.id); S.undo = S.undo.filter(e => (e.a || e.b).itemId !== t.id); S.redo = []; if (S.itemId === t.id) { S.itemId = null; S.tool = 'sel'; } S.sel = null; sh.close(); refresh(); }, true); } },
    { label: 'Dupliquer', keep: true, onClick: () => { const c = { ...t, id: uid(), name: (t.name || '') + ' (copie)', color: nextColor(), ord: (P.mqi || []).length }; upsert('mqi', c); sh.close(); S.itemId = c.id; refresh(); itemSheet(c); } });
  acts.push({ label: 'Annuler' }, { label: isNew ? 'Créer' : 'Enregistrer', cls: 'pri', onClick: () => {
    t.name = (t.name || '').trim(); if (!t.name) { toast('Donnez un nom à l’ouvrage'); name.focus(); return false; }
    if (evalF(t.formula || defF(t.tool), { ...TV, H: 1, E: 1 }) == null) { toast('Formule illisible'); return false; }
    t.chap = (t.chap || '').trim(); t.unit = (t.unit || '').trim(); t.layer = (t.layer || '').trim(); if (t.layer === (t.chap || 'Sans chapitre')) t.layer = '';
    if (t.tool !== 'len') delete t.net; if (t.tool === 'area') delete t.vh;
    for (const k of OPT) if (!has(t[k]) || t[k] === false) delete t[k];
    t.links = (t.links || []).filter(l => l.id && (!l.f || evalF(l.f, { ...TV, H: 1, E: 1, Q: 1 }) != null)); if (!t.links.length) delete t.links;
    store(t); if (lib) after(); else if (isNew) pickItem(t.id); else refresh(); } });
  const sh = sheet(lib ? (isNew ? 'Nouvel article de bibliothèque' : 'Article de bibliothèque') : isNew ? 'Nouvel ouvrage' : 'Modifier l’ouvrage', [...dlists, field('Désignation', name),
    h('div', { class: 'mq-g2' }, field('Chapitre / lot', chap), field('Code', code)),
    field('Saisie sur le plan', toolSeg, used ? h('div', { class: 'muted', style: 'margin-top:5px' }, 'Le type de saisie ne change plus une fois des tracés faits.') : null),
    h('div', { class: 'mq-g2' }, field('Calcul de la quantité', calcBox), field('Unité', unit)), hBox,
    h('div', { class: 'mq-g2' }, field('Épaisseur E par défaut (m)', I('E', 'ex. 0,20')), field('Pertes / majoration (%)', I('K', '0'))), ddBox,
    lib ? null : netBox,
    h('div', { class: 'sec' }, 'Marché'),
    h('div', { class: 'mq-g2' }, field('Prix unitaire HT (€)', I('pu', 'facultatif')), lib ? field('Temps unitaire (h par unité)', I('tu', 'ex. 0,45')) : h('label', { style: 'display:flex;align-items:center;font-size:14.5px;cursor:pointer;align-self:center', title: 'Compté à part dans le récapitulatif et les exports' }, hm, 'Hors marché (travaux supplémentaires)')),
    lib ? null : h('div', { class: 'mq-g2' }, field('Quantité du marché', I('qm', 'pour l’écart marché / métré')), field('Temps unitaire (h par unité)', I('tu', 'ex. 0,45'))),
    h('div', { class: 'sec' }, 'Approvisionnement'),
    h('div', { class: 'mq-g2' }, field('Conditionnement', I('cu', 'ex. plaque 2,50 × 1,20')), field('Contenance, en ' + (t.unit || 'unité de l’ouvrage'), I('cq', 'ex. 3'))),
    lib ? null : h('div', { class: 'sec' }, 'Assemblage : chaque mesure compte aussi pour'), lib ? null : lkBox,
    h('div', { class: 'sec' }, 'Descriptif'), note,
    lib ? null : h('div', { class: 'sec' }, 'Aspect sur le plan'),
    lib ? null : h('div', { class: 'mq-g2' }, field('Couleur', sw), field('Calque', layer)), lib ? null : lookBox], acts);
  setTimeout(() => { if (isNew) name.focus(); }, 80);
}
const LIB = `Gros œuvre|Dalle béton (volume)|m³|area|S*E||0,20
Gros œuvre|Voile béton (volume)|m³|len|L*H*E|2,50|0,18|HSD
Gros œuvre|Coffrage de voile (2 faces)|m²|len|L*H*2|2,50||HSD
Gros œuvre|Chape|m²|area|S||
Gros œuvre|Réservation / carottage|U|count|N||
Gros œuvre|Saignée / rebouchage|ml|len|L||
Cloisons – doublages|Cloison 72/48|m²|len|L*H|2,50||HSD
Cloisons – doublages|Cloison 98/48|m²|len|L*H|2,50||HSD
Cloisons – doublages|Cloison SAA / SAD|m²|len|L*H|2,50||HSD
Cloisons – doublages|Doublage collé|m²|len|L*H|2,50||HSD
Cloisons – doublages|Gaine technique|m²|len|L*H|2,50||HSD
Cloisons – doublages|Renfort bois|U|count|N||
Cloisons – doublages|Trappe de visite|U|count|N||
Plafonds|Faux plafond plaque de plâtre|m²|area|S||
Plafonds|Plafond dalles 600 × 600|m²|area|S||
Plafonds|Soffite / retombée|ml|len|L||
Plafonds|Joue de plafond|m²|len|L*H|0,40|
Menuiseries intérieures|Bloc-porte|U|count|N||
Menuiseries intérieures|Porte à galandage|U|count|N||
Menuiseries intérieures|Plinthe bois|ml|area|P||
Menuiseries intérieures|Main courante|ml|len|L||
Revêtements de sol|Sol souple|m²|area|S||
Revêtements de sol|Remontée en plinthe|ml|area|P||
Revêtements de sol|Carrelage|m²|area|S||
Revêtements de sol|Ragréage|m²|area|S||
Revêtements de sol|Barre de seuil|U|count|N||
Revêtements muraux|Faïence|m²|len|L*H|2,10|
Revêtements muraux|Protection murale|ml|len|L||
Peinture|Peinture murs (périmètre × hauteur)|m²|area|P*H|2,50||HSP
Peinture|Peinture plafond|m²|area|S||
Peinture|Peinture porte (2 faces)|U|count|N||
Électricité|Prise de courant|U|count|N||
Électricité|Interrupteur / commande|U|count|N||
Électricité|Luminaire|U|count|N||
Électricité|Prise RJ45|U|count|N||
Électricité|Chemin de câbles|ml|len|L||
Électricité|Détecteur / organe SSI|U|count|N||
Plomberie – CVC|Appareil sanitaire|U|count|N||
Plomberie – CVC|Tube / canalisation|ml|len|L||
Plomberie – CVC|Gaine de ventilation|ml|len|L||
Plomberie – CVC|Bouche / terminal|U|count|N||
Plomberie – CVC|Calorifuge|ml|len|L||
Façades – étanchéité|Étanchéité|m²|area|S||
Façades – étanchéité|Relevé d'étanchéité|m²|area|P*H|0,15|
Façades – étanchéité|Garde-corps|ml|len|L||`.split('\n').map(l => { const [chap, name, unit, tool, formula, H, E, hk] = l.split('|'); return { chap, name, unit, tool, formula, H, E, ...(hk ? { hk } : {}) }; });
function addItems(list, ids) { // ids : reçoit les identifiants créés
  let n = 0, ord = (P.mqi || []).length; const ex = new Set((P.mqi || []).map(i => noAcc((i.chap || '') + '|' + i.name)));
  for (const d of list) { if (ex.has(noAcc((d.chap || '') + '|' + d.name))) continue; const o = { id: uid(), chap: d.chap || '', code: d.code || '', name: d.name, unit: d.unit, tool: d.tool, formula: d.formula || defF(d.tool), H: d.H || '', E: d.E || '', K: d.K || '', pu: d.pu || '', color: d.color || nextColor(), ord: ord++ }; for (const k of OPT) if (has(d[k]) && d[k] !== false) o[k] = d[k]; if (d.src) o.src = d.src; upsert('mqi', o); n++; if (ids) ids.push(o.id); }
  return n;
}
function libSheet() {
  const pickd = new Set(), box = h('div'); let chap = null;
  for (const [i, d] of LIB.entries()) {
    if (d.chap !== chap) { chap = d.chap; const c = chap; box.append(h('div', { class: 'sec', style: 'cursor:pointer', title: 'Tout cocher / décocher', onclick: () => { const ids = LIB.map((x, j) => x.chap === c ? j : -1).filter(j => j >= 0), all = ids.every(j => pickd.has(j)); ids.forEach(j => { all ? pickd.delete(j) : pickd.add(j); box.querySelector(`[data-i="${j}"]`).checked = !all; }); } }, chap)); }
    const ck = h('input', { type: 'checkbox', 'data-i': i, onchange: () => ck.checked ? pickd.add(i) : pickd.delete(i) });
    box.append(h('label', { style: 'display:flex;align-items:center;padding:6px 2px;border-bottom:1px solid var(--line);cursor:pointer;font-size:14.5px' }, ck, h('span', { style: 'flex:1' }, d.name), h('span', { class: 'muted' }, `${d.unit} · ${d.formula}${d.hk ? ' · H ' + HKS[d.hk] : ''}`)));
  }
  sheet('Bibliothèque d’ouvrages types', [h('p', { class: 'muted', style: 'margin:0 0 6px' }, 'Cochez les ouvrages à ajouter. Tout reste modifiable ensuite : nom, formule, hauteur, prix.'), box],
    [{ label: 'Annuler' }, { label: 'Ajouter la sélection', cls: 'pri', onClick: () => { if (!pickd.size) { toast('Rien de coché'); return false; } const n = addItems([...pickd].sort((a, b) => a - b).map(i => LIB[i])); toast(n + ' ouvrage' + (n > 1 ? 's ajoutés' : ' ajouté')); refresh(); } }]);
}

/* ---------- bibliothèque de prix ---------- */
const libArts = () => mqx('lib').sort((a, b) => (a.chap || '').localeCompare(b.chap || '', 'fr', { numeric: true }) || byOrd(a, b) || (a.name || '').localeCompare(b.name || '', 'fr', { numeric: true }));
const artKey = a => has(a.code) ? 'c:' + noAcc(String(a.code)).trim() : 'n:' + noAcc(a.name || '').replace(/\s+/g, ' ').trim();
const LIBK = ['chap', 'code', 'name', 'unit', 'tool', 'formula', 'H', 'hk', 'E', 'K', 'pu', 'tu', 'cu', 'cq', 'dd', 'dmin', 'note']; // ce qu'un article de bibliothèque garde d'un ouvrage
function toLib(list) { // ajoute les ouvrages à la bibliothèque, ou met à jour l'article de même code / même nom
  let n = 0; const ex = new Map(libArts().map(a => [artKey(a), a])); let ord = libArts().length;
  for (const d of list) { if (!d.name) continue; const o = {}; for (const k of LIBK) if (has(d[k])) o[k] = d[k]; if (!o.tool) o.tool = 'count'; const e = ex.get(artKey(o)); if (e) xPut({ ...e, ...o }); else { const a = { id: uid(), k: 'lib', ord: ord++, ...o }; xPut(a); ex.set(artKey(a), a); n++; } }
  return n;
}
function libPrices() { // reporte les prix et temps unitaires de la bibliothèque sur les ouvrages du chantier
  const ex = new Map(libArts().flatMap(a => [[artKey(a), a], ['n:' + noAcc(a.name || '').replace(/\s+/g, ' ').trim(), a]])); let n = 0;
  for (const it of [...(P.mqi || [])]) { const a = ex.get(artKey(it)) || ex.get('n:' + noAcc(it.name || '').replace(/\s+/g, ' ').trim()); if (!a) continue; const o = { ...it }; let ch = false;
    for (const k of ['pu', 'tu', 'cu', 'cq']) if (has(a[k]) && String(a[k]) !== String(it[k] ?? '')) { o[k] = a[k]; ch = true; } if (ch) { upsert('mqi', o); n++; } }
  return n;
}
function libXlsx() {
  const rows = libArts().map(a => ({ Chapitre: a.chap || '', Code: a.code || '', Désignation: a.name, Unité: a.unit || '', 'PU HT': has(a.pu) ? num(a.pu) : '', 'Temps unitaire (h)': has(a.tu) ? num(a.tu) : '', Saisie: TOOLS[a.tool] || '', Formule: a.formula || '', 'Hauteur': a.hk || a.H || '', 'Épaisseur': a.E || '', 'Pertes %': has(a.K) ? num(a.K) : '', Conditionnement: a.cu || '', Contenance: has(a.cq) ? num(a.cq) : '', Descriptif: a.note || '' }));
  const wb = XLSX.utils.book_new(), ws = XLSX.utils.json_to_sheet(rows.length ? rows : [{ Désignation: '' }]); ws['!cols'] = [24, 10, 46, 7, 10, 16, 11, 12, 9, 9, 9, 22, 11, 50].map(w => ({ wch: w })); XLSX.utils.book_append_sheet(wb, ws, 'Bibliothèque de prix');
  return new Blob([XLSX.write(wb, { bookType: 'xlsx', type: 'array' })], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
function libImport(data) { // fichier exporté d'ici (colonnes nommées) ou bordereau quelconque (désignation, unité, prix)
  const wb = XLSX.read(data, { type: 'array' }), ws = wb.Sheets[wb.SheetNames[0]], js = XLSX.utils.sheet_to_json(ws, { defval: '' });
  if (js.length && 'Désignation' in js[0] && ('PU HT' in js[0] || 'Unité' in js[0])) {
    const tl = s => Object.keys(TOOLS).find(k => TOOLS[k] === s) || '';
    return js.filter(r => String(r['Désignation']).trim()).map(r => { const unit = String(r['Unité'] || '').trim(), tool = tl(r.Saisie) || (/m²|m2|m³|m3/i.test(unit) ? 'area' : /^(ml|m)$/i.test(unit) ? 'len' : 'count'), hh = String(r.Hauteur || '');
      return { chap: String(r.Chapitre || '').trim(), code: String(r.Code || '').trim(), name: String(r['Désignation']).trim(), unit, tool, formula: String(r.Formule || '').trim() || defF(tool), ...(HKS[hh] ? { hk: hh } : { H: hh }), E: String(r['Épaisseur'] || ''), K: r['Pertes %'], pu: r['PU HT'], tu: r['Temps unitaire (h)'], cu: String(r.Conditionnement || ''), cq: r.Contenance, note: String(r.Descriptif || '') }; });
  }
  return parseDpgf(data);
}
function priceLibSheet() {
  const pickd = new Set(), box = h('div'); let flt = '';
  const search = h('input', { type: 'search', placeholder: 'Rechercher un article…', oninput: () => { flt = noAcc(search.value); render(); } });
  const edit = (a, isNew) => itemSheet(a, { lib: true, isNew, after: render });
  const render = () => {
    const arts = libArts().filter(a => !flt || noAcc([a.name, a.chap, a.code].join(' ')).includes(flt)), tb = h('table', { class: 'mq-t' }, h('tr', null, h('th'), h('th', null, 'Code'), h('th', null, 'Désignation'), h('th', null, 'U'), h('th', { class: 'r' }, 'PU HT'), h('th', { class: 'r' }, 'Temps unit.'), h('th')));
    let chap = null; const mine = new Set((P.mqi || []).map(artKey));
    for (const a of arts) {
      const ch = a.chap || 'Sans chapitre'; if (ch !== chap) { chap = ch; const ids = arts.filter(x => (x.chap || 'Sans chapitre') === ch).map(x => x.id); tb.append(h('tr', { class: 'ch', style: 'cursor:pointer', title: 'Tout cocher / décocher', onclick: () => { const on = ids.every(i => pickd.has(i)); ids.forEach(i => on ? pickd.delete(i) : pickd.add(i)); render(); } }, h('td', { colspan: 7 }, ch))); }
      const ck = h('input', { type: 'checkbox', checked: pickd.has(a.id), onchange: () => ck.checked ? pickd.add(a.id) : pickd.delete(a.id) });
      const pu = h('input', { value: has(a.pu) ? fnum(a.pu) : '', placeholder: '—', style: 'width:84px;padding:6px 8px;font-size:13.5px;border-radius:8px;text-align:right', onchange: () => { const v = pu.value.trim(), o = { ...xById(a.id) }; if (v) o.pu = num(v); else delete o.pu; xPut(o); } });
      tb.append(h('tr', null, h('td', null, ck), h('td', null, a.code || ''), h('td', null, a.name, mine.has(artKey(a)) ? h('span', { class: 'muted', style: 'font-size:12px' }, '  · dans le chantier') : null), h('td', null, a.unit || ''), h('td', { class: 'r' }, pu), h('td', { class: 'r' }, has(a.tu) ? fnum(a.tu) + ' h' : ''),
        h('td', null, h('button', { class: 'mq-mini', title: 'Modifier l’article', onclick: () => edit(a) }, ic('pen')))));
    }
    box.replaceChildren(arts.length ? tb : h('p', { class: 'muted', style: 'line-height:1.5' }, flt ? 'Aucun article ne correspond.' : 'La bibliothèque est vide. Remplissez-la depuis les ouvrages du chantier, les ouvrages types, ou un bordereau Excel (désignation, unité, prix).'));
  };
  const imp = () => { const inp = h('input', { type: 'file', accept: '.xlsx,.xlsm,.xls,.csv', onchange: async () => { const f = inp.files[0]; if (!f) return; try { const l = libImport(new Uint8Array(await f.arrayBuffer())), n = toLib(l); toast(`${l.length} article${l.length > 1 ? 's lus' : ' lu'} : ${n} ajouté${n > 1 ? 's' : ''}, ${l.length - n} mis à jour`); render(); } catch (e) { console.error(e); toast('Fichier illisible : ' + (e.message || e)); } } }); inp.click(); };
  render();
  sheet('Bibliothèque de prix', [h('div', { class: 'row', style: 'gap:8px;margin-bottom:10px;flex-wrap:wrap' }, h('div', { style: 'flex:1;min-width:200px' }, search),
    h('button', { class: 'btn sm', onclick: () => edit(null, true) }, ic('plus'), 'Article'), h('button', { class: 'btn sm', onclick: imp, title: 'Bordereau de prix Excel, ou bibliothèque exportée d’un autre chantier' }, ic('upload'), 'Importer'),
    h('button', { class: 'btn sm', onclick: () => dl(libXlsx(), `Bibliothèque de prix ${stamp()}.xlsx`), title: 'Pour la reprendre sur un autre chantier' }, ic('download'), 'Exporter'),
    h('button', { class: 'btn sm', onclick: ev => ctxMenu(ev.clientX, ev.clientY, [{ label: 'Y verser les ouvrages du chantier', icon: 'layers', f: () => { const n = toLib(items()); toast(n + ' article' + (n > 1 ? 's ajoutés' : ' ajouté') + ', les autres mis à jour'); render(); } }, { label: 'Y verser les 45 ouvrages types', icon: 'grid', f: () => { const n = toLib(LIB); toast(n + ' article' + (n > 1 ? 's ajoutés' : ' ajouté')); render(); } },
      { sep: 1 }, { label: 'Reporter les prix sur les ouvrages du chantier', icon: 'sync', f: () => { const n = libPrices(); toast(n ? n + ' ouvrage' + (n > 1 ? 's mis à jour' : ' mis à jour') : 'Aucun prix à reporter'); refresh(); } }]) }, ic('more'))), box],
    [{ label: 'Fermer', cls: 'left' }, { label: 'Ajouter la sélection au chantier', cls: 'pri', keep: true, onClick: () => { if (!pickd.size) return toast('Cochez des articles'); const n = addItems(libArts().filter(a => pickd.has(a.id))); toast(n ? n + ' ouvrage' + (n > 1 ? 's ajoutés' : ' ajouté') + ' au chantier' : 'Déjà dans le chantier'); pickd.clear(); render(); refresh(); } }], { wide: true, onData: () => { if (!document.activeElement || !box.contains(document.activeElement)) render(); } });
}

/* ---------- ouvrages lus dans un CCTP (PDF, Word .docx ou texte) ---------- */
const CCTP_SKIP = /g[ée]n[ée]ralit|^objet|documents?\b|^normes|r[èe]glement|prescriptions? (g[ée]n|techniques g)|consistance|limites? de prestation|coordination|^essais|r[ée]ception|garanti|nettoyage|[ée]chantillon|^[ée]tudes|plans d.ex|installation de chantier|hygi[èe]ne|s[ée]curit[ée]|d[ée]chets|connaissance des lieux|obligations|responsabilit|variantes?$|options?$|sp[ée]cifications g|pr[ée]sentation|d[ée]finition|pi[èe]ces [àa] fournir|d\.?o\.?e|tol[ée]rances|mise en (œ|oe)uvre$|qualit[ée] des mat|^mat[ée]riaux$|stockage|exigences|tra[çc]age|^d[ée]coupes|dossier|suj[ée]tions|^trous|dispositions|clauses|prestations dues|interfaces?/i;
const CCTP_KW = [[/plinthe|main courante|garde.corps|lisse|couvre.joint|corni[èe]re|joint de|bande|profil|goutti[èe]re|descente|canalisation|tube|tuyau|gaine|conduit|chemin de c[âa]ble|goulotte|c[âa]ble|caniveau|bordure|cl[ôo]ture|seuil|rive|solin|bavette|couvertine|acrot[èe]re|appui|tablette|habillage|soffite|retomb[ée]e|joue/i, 'len', 'ml', 'L'],
  [/bloc.porte|porte|fen[êe]tre|ch[âa]ssis|trappe|appareil|lavabo|vasque|wc|cuvette|douche|receveur|baignoire|[ée]vier|robinet|mitigeur|luminaire|prise|interrupteur|d[ée]tecteur|bouche|grille|radiateur|convecteur|extincteur|tableau|coffret|armoire|si[èe]ge|miroir|barre|patère|distributeur|[ée]quipement|signal[ée]tique|plaque de|bo[îi]te|regard|siphon|clapet|vanne|ventilo|caisson|moteur|pompe|ballon|chaudi[èe]re|disjoncteur|bloc autonome|baes|sir[èe]ne|d[ée]clencheur|r[ée]servation|carottage|percement|scellement/i, 'count', 'U', 'N'],
  [/cloison|doublage|contre.cloison|carreaux de pl|colonnes? techniques?|voile|mur |murs|fa[ïi]ence|rev[êe]tement mural|peinture (des |sur )?(murs|parois)|toile de verre|enduit (sur|des) (murs|parois)|bardage|protection murale|lambris|habillage mural|gaine technique|[ée]cran|pare.vue|ravalement/i, 'len', 'm²', 'L*H'],
  [/b[ée]ton|dalle|radier|fondation|semelle|longrine|poutre|poteau|remblai|d[ée]blai|terrassement|fouille|gros b[ée]ton/i, 'area', 'm³', 'S*E'],
  [/sol|plafond|chape|ragr[ée]age|carrelage|parquet|moquette|peinture|[ée]tanch[ée]it[ée]|isolation|isolant|plancher|dallage|toiture|couverture|enrob[ée]|rev[êe]tement|natte|sous.couche|primaire|r[ée]sine|nettoyage|d[ée]pose|d[ée]molition|faux.plafond|flocage/i, 'area', 'm²', 'S']];
function cctpGuess(title, body) { // unité et type de saisie : d'abord le mode de métré écrit dans l'article, sinon les mots du titre
  const m = /(?:mode de m[ée]tr[ée]|m[ée]tr[ée]|unit[ée](?: de mesure)?|compt[ée]e?s?|pay[ée]e?s?)\s*:?\s*(?:au|[àa] l[’']|[àa] la|par|en)?\s*(m[èe]tre carr[ée]|m²|m2|m[èe]tre lin[ée]aire|ml|m[èe]tre cube|m³|m3|unit[ée]|u\b|ensemble|ens\b|forfait|kg)/i.exec(body || '');
  if (m) { const u = noAcc(m[1]); if (/carr|m²|m2/.test(u)) return /cloison|doublage|mur|fa[ïi]ence|voile/i.test(title) ? ['len', 'm²', 'L*H'] : ['area', 'm²', 'S']; if (/lin|ml/.test(u)) return ['len', 'ml', 'L']; if (/cube|m³|m3/.test(u)) return ['area', 'm³', 'S*E']; if (/ens|forfait/.test(u)) return ['count', 'ens', 'N']; if (/kg/.test(u)) return ['count', 'kg', 'N']; return ['count', 'U', 'N']; }
  for (const [re, tool, unit, f] of CCTP_KW) if (re.test(title)) return [tool, unit, f];
  return ['count', 'U', 'N'];
}
async function cctpLines(file) { // lignes de texte du document ; pour un Word : { t, lv } avec le niveau de titre quand le style le donne
  const data = new Uint8Array(await file.arrayBuffer()), ext = (file.name.split('.').pop() || '').toLowerCase();
  if (ext === 'pdf') {
    const doc = await pdfjs.getDocument({ data }).promise, out = [];
    for (let p = 1; p <= doc.numPages; p++) { const tc = await (await doc.getPage(p)).getTextContent(), rows = new Map();
      for (const it of tc.items) { if (!it.str || !it.str.trim()) continue; const y = Math.round(it.transform[5] / 3); (rows.get(y) || rows.set(y, []).get(y)).push(it); }
      for (const y of [...rows.keys()].sort((a, b) => b - a)) out.push({ t: rows.get(y).sort((a, b) => a.transform[4] - b.transform[4]).map(i => i.str).join(' ').replace(/\s+/g, ' ').trim() }); }
    return out;
  }
  if (ext === 'docx') {
    const z = XLSX.CFB.read(data, { type: 'array' }), i = z.FullPaths.findIndex(f => /word\/document\.xml$/.test(f)); if (i < 0) throw new Error('document Word illisible');
    const xml = new TextDecoder().decode(new Uint8Array(z.FileIndex[i].content)), un = s => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, '’');
    return xml.split(/<\/w:p>/).map(p => { const t = un([...p.matchAll(/<w:t(?:\s[^>]*)?>([^<]*)<\/w:t>|<w:tab\/>|<w:br\/>/g)].map(m => m[1] != null ? m[1] : ' ').join('')).replace(/\s+/g, ' ').trim(), st = /<w:pStyle w:val="([^"]*)"/.exec(p), lv = st && /(?:titre|heading)\s*(\d)/i.exec(st[1]); return { t, lv: lv ? +lv[1] : 0 }; }).filter(l => l.t);
  }
  return new TextDecoder().decode(data).split(/\r?\n/).map(t => ({ t: t.replace(/\s+/g, ' ').trim() })).filter(l => l.t);
}
function parseCctp(lines) {
  // en-têtes et pieds de page : lignes répétées à l'identique, numéros de page, dates
  const freq = new Map(); for (const l of lines) freq.set(l.t, (freq.get(l.t) || 0) + 1); const rep = Math.max(4, lines.length / 400);
  lines = lines.filter(l => !(freq.get(l.t) >= rep && l.t.length > 3 && !l.lv) && !/^(page\s*)?\d{1,3}\s*\/\s*\d{1,3}$/i.test(l.t) && !/^\d{1,2}\/\d{1,2}\/\d{2,4}$/.test(l.t));
  const CODE = '((?:\\d{1,2}\\s*\\/\\s*)?\\d{1,2}(?:[.\\-]\\d{1,3}){0,5})', arts = [], cnt = []; let cur = null, pend = null;
  const reHead = new RegExp('^(?:art(?:icle)?\\.?\\s*)?' + CODE + '\\.?\\s*[-–—:]?\\s+(\\S.{2,170})$', 'i'), reCode = new RegExp('^(?:art(?:icle)?\\.?\\s*)?' + CODE + '\\.?$', 'i');
  const okCode = c => /\//.test(c) || /[.\-]/.test(c), norm = c => c.replace(/\s/g, '').replace(/-/g, '.');
  const push = (code, title) => { cur = { code: norm(code), title: title.replace(/\s*[:.]\s*$/, '').trim(), body: '' }; arts.push(cur); };
  for (const l of lines) {
    const t = l.t.replace(/[.·…_\s]{4,}\d{1,3}\s*$/, '').trim(); if (!t) continue; // ligne de sommaire : points de conduite et numéro de page retirés
    let m;
    if (pend) { const c = pend; pend = null; if (/[a-zA-ZÀ-ÿ]{3}/.test(t) && t.length < 170 && !reHead.test(t) && !reCode.test(t)) { push(c, t); continue; } } // numéro seul sur sa ligne : le titre est la ligne suivante
    if ((m = reCode.exec(t)) && okCode(m[1])) { pend = m[1]; continue; }
    if ((m = reHead.exec(t)) && okCode(m[1]) && /[a-zA-ZÀ-ÿ]{3}/.test(m[2]) && !/^\d+([.,]\d+)?\s*(m|cm|mm|kg|%|€|m²|ml|u|x|×)\b/i.test(m[1] + ' ' + m[2])) { push(m[1], m[2]); continue; }
    if ((m = /^(\d{1,2})\.?\s*[-–—:]?\s+([A-ZÀ-Ý][A-ZÀ-Ý0-9 '’\-–,/&()]{3,80})$/.exec(t)) && /[A-ZÀ-Ý]{4}/.test(m[2])) { push(m[1], m[2]); continue; } // titre de chapitre : numéro seul et majuscules
    if (l.lv >= 1 && t.length < 170) { cnt.length = l.lv; for (let i = 0; i < l.lv; i++) cnt[i] = cnt[i] || (i < l.lv - 1 ? 1 : 0); cnt[l.lv - 1]++; push(l.lv === 1 ? String(cnt[0]) : cnt.join('.'), t); continue; } // Word : numérotation automatique, reconstituée d'après les styles de titre
    if (cur) { if (!cur.body && cur.title === cur.title.toUpperCase() && t === t.toUpperCase() && /[A-ZÀ-Ý]{3}/.test(t) && t.length < 80 && cur.title.length < 120) cur.title += ' ' + t; else if (cur.body.length < 900) cur.body += (cur.body ? ' ' : '') + t; } // titre en majuscules sur plusieurs lignes
  }
  // un CCTP numérote d'une seule façon (avec ou sans préfixe de lot « 07/ ») : les numéros d'une autre forme sont des références de normes ou de produits
  const pre = c => (/^(\d{1,2})\//.exec(c) || [, ''])[1], pc = new Map(); for (const a of arts) pc.set(pre(a.code), (pc.get(pre(a.code)) || 0) + 1); const dom = [...pc].sort((x, y) => y[1] - x[1])[0];
  const kept = dom ? arts.filter(a => pre(a.code) === dom[0] && +a.code.replace(/^\d{1,2}\//, '').split('.')[0] <= 40) : arts;
  const last = new Map(); for (const a of kept) last.set(a.code, a); // sommaire puis corps : on garde la dernière occurrence, celle qui porte le texte
  const uniq = [...last.values()], key = c => c.replace(/^\d{1,2}\//, m => m.replace('/', '.')), codes = uniq.map(a => key(a.code)), out = [], cap = s => s === s.toUpperCase() ? s.charAt(0) + s.slice(1).toLowerCase() : s;
  for (const a of uniq) {
    const k = key(a.code); if (codes.some(c => c !== k && c.startsWith(k + '.'))) continue; // un titre qui a des sous-articles est un chapitre
    const parts = k.split('.'); let chap = ''; for (let i = parts.length - 1; i > 0 && !chap; i--) { const pk = parts.slice(0, i).join('.'), p = uniq.find(x => key(x.code) === pk); if (p) chap = p.code + ' ' + cap(p.title); }
    const [tool, unit, formula] = cctpGuess(a.title, a.body);
    out.push({ chap: chap.slice(0, 90), code: a.code, name: cap(a.title).slice(0, 140), unit, tool, formula, ...(formula === 'L*H' ? { hk: 'HSD' } : {}), note: a.body.slice(0, 600), skip: CCTP_SKIP.test(noAcc(a.title)) || CCTP_SKIP.test(noAcc(chap.replace(/^\S+\s/, ''))) });
  }
  return out;
}
function cctpPick() { const inp = h('input', { type: 'file', accept: '.pdf,.docx,.txt', onchange: async () => { const f = inp.files[0]; if (!f) return; toast('Lecture du CCTP…', 6000); try { cctpSheet(parseCctp(await cctpLines(f)), f.name); } catch (e) { console.error(e); toast('Fichier illisible : ' + (e.message || e)); } } }); inp.click(); }
function cctpSheet(list, fname) {
  if (!list.length) return toast('Aucun article numéroté trouvé dans ce document (ex. « 3.2.1 Cloisons de distribution »)', 5000);
  const on = new Set(list.filter(d => !d.skip).map((d, i) => list.indexOf(d))), tb = h('table', { class: 'mq-t' }), cnt = h('span');
  const upd = () => { cnt.textContent = `${on.size} article${on.size > 1 ? 's' : ''} retenu${on.size > 1 ? 's' : ''} sur ${list.length}`; };
  const TU = [['count|U|N', 'Comptage (U)'], ['len|ml|L', 'Linéaire (ml)'], ['len|m²|L*H', 'Linéaire × hauteur (m²)'], ['area|m²|S', 'Surface (m²)'], ['area|m²|P*H', 'Périmètre × hauteur (m²)'], ['area|m³|S*E', 'Volume (m³)'], ['count|ens|N', 'Ensemble'], ['count|kg|N', 'Poids (kg)']];
  tb.append(h('tr', null, h('th'), h('th', null, 'Article'), h('th', null, 'Désignation'), h('th', null, 'Saisie et unité')));
  let chap = null;
  list.forEach((d, i) => {
    if (d.chap !== chap) { chap = d.chap; const ids = list.map((x, j) => x.chap === chap ? j : -1).filter(j => j >= 0); tb.append(h('tr', { class: 'ch', style: 'cursor:pointer', title: 'Tout cocher / décocher', onclick: () => { const all = ids.every(j => on.has(j)); ids.forEach(j => { all ? on.delete(j) : on.add(j); const c = tb.querySelector(`[data-i="${j}"]`); if (c) c.checked = !all; }); upd(); } }, h('td', { colspan: 4 }, chap || 'Sans chapitre'))); }
    const ck = h('input', { type: 'checkbox', checked: on.has(i), 'data-i': i, onchange: () => { ck.checked ? on.add(i) : on.delete(i); upd(); } });
    const sel = selectEl(TU, TU.some(t => t[0] === `${d.tool}|${d.unit}|${d.formula}`) ? `${d.tool}|${d.unit}|${d.formula}` : 'count|U|N', v => { const [tool, unit, formula] = v.split('|'); d.tool = tool; d.unit = unit; d.formula = formula; if (formula === 'L*H') d.hk = 'HSD'; else if (formula === 'P*H') d.hk = 'HSP'; else delete d.hk; }); sel.style.cssText = 'padding:6px 8px;font-size:13px;border-radius:8px;min-width:205px';
    tb.append(h('tr', null, h('td', null, ck), h('td', null, d.code), h('td', { title: d.note || '' }, d.name, d.note ? h('div', { class: 'muted', style: 'font-size:12px;max-height:2.8em;overflow:hidden' }, d.note.slice(0, 150)) : null), h('td', null, sel)));
  });
  upd();
  const sh = sheet('Ouvrages lus dans le CCTP', [h('p', { class: 'muted', style: 'margin:0 0 10px;line-height:1.45' }, `${fname} — les articles numérotés deviennent des ouvrages, leurs titres parents des chapitres, et le début du texte est gardé comme descriptif. Le type de saisie est proposé d’après le mode de métré ou les mots du titre : vérifiez-le. Les articles de généralités sont décochés.`), tb],
    [{ label: 'Annuler', cls: 'left' }, { label: 'Importer', cls: 'pri', onClick: () => { if (!on.size) { toast('Cochez au moins un article'); return false; } const n = addItems([...on].sort((a, b) => a - b).map(i => list[i])); toast(n + ' ouvrage' + (n > 1 ? 's créés' : ' créé') + (n < on.size ? ` (${on.size - n} déjà présents)` : '')); refresh(); } }], { wide: true });
  sh.foot.insertBefore(h('span', { class: 'muted', style: 'margin-right:auto;align-self:center;font-size:13.5px' }, cnt), sh.foot.children[1]);
}

/* ---------- modules métier : un ouvrage tracé, ses fournitures calculées (assemblage prêt à l'emploi) ----------
   Ratios courants de mise en œuvre, à ajuster dans la fiche de chaque fourniture. Formule d'un lien : Q = quantité de la mesure. */
const F = 'Fournitures';
const dn = v => String(Math.round(num(v) * 1e4) / 1e4).replace('.', ',');
const MODS = [
  { k: 'cloison', name: 'Cloison sur ossature', desc: 'Plaques, rails, montants, isolant, bandes, enduit, vis', params: [['name', 'Désignation', 'Cloison 98/48'], ['np', 'Parement', '1', [['1', '1 plaque par face'], ['2', '2 plaques par face']]], ['ent', 'Entraxe des montants (m)', '0,60'], ['dbl', 'Montants', '1', [['1', 'Simples'], ['2', 'Doublés']]], ['iso', 'Isolant', '1', [['1', 'Laine minérale'], ['0', 'Sans']]], ['ep', 'Épaisseur finie (m)', '0,098']],
    build: p => ({ main: { chap: 'Cloisons – doublages', name: p.name, unit: 'm²', tool: 'len', formula: 'L*H', hk: 'HSD', H: '2,50', rw: p.ep },
      comps: [['Plaque de plâtre BA13', 'm²', `Q*${2 * num(p.np)}`, { K: 8, cu: 'plaque 2,50 × 1,20', cq: 3 }], ['Rail d’ossature', 'ml', 'L*2', { K: 5, cu: 'barre de 3 m', cq: 3 }], ['Montant d’ossature', 'ml', `sup(L/${dn(p.ent)}+1)*H*${num(p.dbl)}`, { K: 5, cu: 'barre de 3 m', cq: 3 }],
        num(p.iso) ? ['Laine minérale (cloison)', 'm²', 'Q', { K: 5 }] : null, ['Bande à joint', 'ml', 'Q*3', { cu: 'rouleau de 150 m', cq: 150 }], ['Enduit à joint', 'kg', 'Q*0,7', { cu: 'sac de 25 kg', cq: 25 }], ['Vis à plaque', 'U', `Q*${24 * num(p.np)}`, { cu: 'boîte de 1000', cq: 1000 }]] }) },
  { k: 'doublage', name: 'Doublage sur ossature', desc: 'Plaques, fourrures, lisses, isolant', params: [['name', 'Désignation', 'Contre-cloison sur ossature'], ['np', 'Parement', '1', [['1', '1 plaque'], ['2', '2 plaques']]], ['ent', 'Entraxe des fourrures (m)', '0,60'], ['iso', 'Isolant', '1', [['1', 'Laine minérale'], ['0', 'Sans']]]],
    build: p => ({ main: { chap: 'Cloisons – doublages', name: p.name, unit: 'm²', tool: 'len', formula: 'L*H', hk: 'HSD', H: '2,50' },
      comps: [['Plaque de plâtre BA13', 'm²', `Q*${num(p.np)}`, { K: 8, cu: 'plaque 2,50 × 1,20', cq: 3 }], ['Fourrure', 'ml', `sup(L/${dn(p.ent)}+1)*H`, { K: 5, cu: 'barre de 3 m', cq: 3 }], ['Lisse / cornière', 'ml', 'L*2', { K: 5, cu: 'barre de 3 m', cq: 3 }],
        num(p.iso) ? ['Laine minérale (doublage)', 'm²', 'Q', { K: 5 }] : null, ['Bande à joint', 'ml', 'Q*1,5', { cu: 'rouleau de 150 m', cq: 150 }], ['Enduit à joint', 'kg', 'Q*0,35', { cu: 'sac de 25 kg', cq: 25 }]] }) },
  { k: 'plafond', name: 'Plafond en plaques de plâtre', desc: 'Plaques, fourrures, suspentes, cornière de rive', params: [['name', 'Désignation', 'Faux plafond plaque de plâtre'], ['ent', 'Entraxe des fourrures (m)', '0,60'], ['sus', 'Entraxe des suspentes (m)', '1,20'], ['iso', 'Isolant', '0', [['0', 'Sans'], ['1', 'Laine minérale']]]],
    build: p => ({ main: { chap: 'Plafonds', name: p.name, unit: 'm²', tool: 'area', formula: 'S' },
      comps: [['Plaque de plâtre BA13', 'm²', 'Q', { K: 8, cu: 'plaque 2,50 × 1,20', cq: 3 }], ['Fourrure', 'ml', `Q/${dn(p.ent)}`, { K: 5, cu: 'barre de 3 m', cq: 3 }], ['Suspente', 'U', `sup(Q/${dn(p.ent)}/${dn(p.sus)})`, {}], ['Cornière de rive', 'ml', 'P', { K: 5, cu: 'barre de 3 m', cq: 3 }],
        num(p.iso) ? ['Laine minérale (plafond)', 'm²', 'Q', { K: 5 }] : null, ['Bande à joint', 'ml', 'Q*1,5', { cu: 'rouleau de 150 m', cq: 150 }], ['Enduit à joint', 'kg', 'Q*0,35', { cu: 'sac de 25 kg', cq: 25 }]] }) },
  { k: 'dalles', name: 'Plafond en dalles sur ossature apparente', desc: 'Dalles, porteurs, entretoises, cornière, suspentes', params: [['name', 'Désignation', 'Plafond dalles 600 × 600'], ['fmt', 'Format', '0,36', [['0,36', '600 × 600'], ['0,72', '600 × 1200']]]],
    build: p => ({ main: { chap: 'Plafonds', name: p.name, unit: 'm²', tool: 'area', formula: 'S' },
      comps: [['Dalle de plafond', 'U', `sup(Q/${dn(p.fmt)})`, { K: 5 }], ['Porteur', 'ml', 'Q/1,2', { K: 5, cu: 'barre de 3,60 m', cq: 3.6 }], ['Entretoise 1200', 'ml', 'Q/0,6', { K: 5 }], num(p.fmt) < .5 ? ['Entretoise 600', 'ml', 'Q/1,2', { K: 5 }] : null, ['Cornière de rive', 'ml', 'P', { K: 5, cu: 'barre de 3 m', cq: 3 }], ['Suspente', 'U', 'sup(Q/1,44)', {}]] }) },
  { k: 'carrelage', name: 'Carrelage au sol', desc: 'Carreaux par pièce, colle, joint, plinthes', params: [['name', 'Désignation', 'Carrelage 60 × 60'], ['a', 'Largeur du carreau (cm)', '60'], ['b', 'Longueur du carreau (cm)', '60'], ['k', 'Chutes', '10', [['8', 'Pose droite : 8 %'], ['10', 'Pose droite, pièces découpées : 10 %'], ['15', 'Pose diagonale : 15 %']]], ['ct', 'Carreaux par carton', '4'], ['pl', 'Plinthes assorties', '1', [['1', 'Oui'], ['0', 'Non']]]],
    build: p => ({ main: { chap: 'Revêtements de sol', name: p.name, unit: 'm²', tool: 'area', formula: 'S' },
      comps: [[`Carreau ${dn(p.a)} × ${dn(p.b)}`, 'U', `sup(Q*${dn(1 + num(p.k) / 100)}/${dn(num(p.a) * num(p.b) / 1e4)})`, { cu: `carton de ${dn(p.ct)}`, cq: num(p.ct) }], ['Mortier-colle', 'kg', 'Q*5', { cu: 'sac de 25 kg', cq: 25 }], ['Joint de carrelage', 'kg', 'Q*0,5', { cu: 'sac de 5 kg', cq: 5 }],
        num(p.pl) ? ['Plinthe carrelage', 'ml', 'P-LO', { K: 5 }] : null] }) },
  { k: 'faience', name: 'Faïence murale', desc: 'Carreaux, colle, joint', params: [['name', 'Désignation', 'Faïence 20 × 60'], ['a', 'Largeur du carreau (cm)', '20'], ['b', 'Longueur du carreau (cm)', '60'], ['k', 'Chutes (%)', '10'], ['hh', 'Hauteur de pose (m)', '2,10']],
    build: p => ({ main: { chap: 'Revêtements muraux', name: p.name, unit: 'm²', tool: 'len', formula: 'L*H', H: p.hh },
      comps: [[`Carreau de faïence ${dn(p.a)} × ${dn(p.b)}`, 'U', `sup(Q*${dn(1 + num(p.k) / 100)}/${dn(num(p.a) * num(p.b) / 1e4)})`, {}], ['Colle à faïence', 'kg', 'Q*3,5', { cu: 'sac de 25 kg', cq: 25 }], ['Joint de carrelage', 'kg', 'Q*0,4', { cu: 'sac de 5 kg', cq: 5 }]] }) },
  { k: 'souple', name: 'Sol souple', desc: 'Ragréage, colle, remontées en plinthe', params: [['name', 'Désignation', 'Sol souple PVC'], ['rg', 'Ragréage (mm)', '3'], ['pl', 'Remontée en plinthe', '1', [['1', 'Oui'], ['0', 'Non']]]],
    build: p => ({ main: { chap: 'Revêtements de sol', name: p.name, unit: 'm²', tool: 'area', formula: 'S', K: 8 },
      comps: [['Ragréage', 'kg', `Q*${dn(1.6 * num(p.rg))}`, { cu: 'sac de 25 kg', cq: 25 }], ['Primaire d’accrochage', 'kg', 'Q*0,15', {}], ['Colle sol souple', 'kg', 'Q*0,3', { cu: 'seau de 20 kg', cq: 20 }], num(p.pl) ? ['Remontée en plinthe', 'ml', 'P-LO', {}] : null] }) },
  { k: 'dalle', name: 'Dalle ou dallage béton', desc: 'Volume, coffrage de rive, treillis, aciers', params: [['name', 'Désignation', 'Dalle béton'], ['e', 'Épaisseur (m)', '0,20'], ['r', 'Aciers (kg par m³)', '80'], ['ts', 'Treillis soudé', '1', [['1', '1 nappe'], ['2', '2 nappes'], ['0', 'Sans']]]],
    build: p => ({ main: { chap: 'Gros œuvre', name: p.name, unit: 'm³', tool: 'area', formula: 'S*E', E: p.e },
      comps: [['Coffrage de rive', 'm²', 'P*E', {}], num(p.ts) ? ['Treillis soudé', 'm²', `S*${dn(1.15 * num(p.ts))}`, { cu: 'panneau 2,40 × 6,00', cq: 14.4 }] : null, ['Aciers HA', 'kg', `Q*${dn(p.r)}`, {}], ['Béton prêt à l’emploi', 'm³', 'Q', { K: 3 }]] }) },
  { k: 'voile', name: 'Voile béton', desc: 'Volume, coffrage deux faces, aciers', params: [['name', 'Désignation', 'Voile béton'], ['e', 'Épaisseur (m)', '0,18'], ['r', 'Aciers (kg par m³)', '70']],
    build: p => ({ main: { chap: 'Gros œuvre', name: p.name, unit: 'm³', tool: 'len', formula: 'L*H*E', hk: 'HSD', H: '2,50', E: p.e, rw: p.e },
      comps: [['Coffrage de voile', 'm²', 'L*H*2-SO*2', {}], ['Aciers HA', 'kg', `Q*${dn(p.r)}`, {}], ['Béton prêt à l’emploi', 'm³', 'Q', { K: 3 }]] }) },
  { k: 'gaine', name: 'Gaine technique en plaques, avec dévoiements', desc: 'Encoffrement vertical par étage et soffites en faux plafond : surface développée, plaques, ossature', params: [['name', 'Désignation', 'Gaine technique'], ['sa', 'Largeur de la gaine (m)', '0,60'], ['sb', 'Profondeur de la gaine (m)', '0,40'], ['fv', 'Faces coffrées en vertical', '3', [['1', '1 face'], ['2', '2 faces (L)'], ['3', '3 faces (U)'], ['4', '4 faces']]], ['fh', 'Faces coffrées en dévoiement', '3', [['1', '1 face'], ['2', '2 faces (L)'], ['3', '3 faces (U)'], ['4', '4 faces']]], ['np', 'Parement', '1', [['1', '1 plaque'], ['2', '2 plaques']]]],
    build: p => ({ main: { chap: 'Cloisons – doublages', name: p.name, unit: 'm²', tool: 'len', formula: 'LV*DV+LH*DH', net: true, sa: p.sa, sb: p.sb, fv: p.fv, fh: p.fh },
      comps: [['Plaque de plâtre BA13', 'm²', `Q*${num(p.np)}`, { K: 10, cu: 'plaque 2,50 × 1,20', cq: 3 }], ['Cornière / rail d’ossature', 'ml', `LT*${2 * Math.max(1, Math.round(num(p.fv)) - 1) + 2}`, { K: 5, cu: 'barre de 3 m', cq: 3 }], ['Laine minérale (gaine)', 'm²', 'Q', { K: 5 }], ['Bande à joint', 'ml', 'Q*1,5', { cu: 'rouleau de 150 m', cq: 150 }], ['Enduit à joint', 'kg', 'Q*0,35', { cu: 'sac de 25 kg', cq: 25 }]] }) },
  { k: 'chute', name: 'Colonne ou chute avec dévoiements', desc: 'Longueur verticale par étage, dévoiements en plan, coudes, traversées de plancher', params: [['name', 'Désignation', 'Chute EU Ø 100'], ['chap', 'Chapitre', 'Plomberie – CVC']],
    build: p => ({ main: { chap: p.chap, name: p.name, unit: 'ml', tool: 'len', formula: 'LT', net: true, K: 5 }, comps: [['Coude (' + p.name + ')', 'U', 'NC', {}], ['Traversée de plancher : calfeutrement', 'U', 'N', {}], ['Collier de fixation', 'U', 'sup(LT/2)', {}]] }) },
  { k: 'reseau', name: 'Réseau en faux plafond avec descentes', desc: 'Câbles, tubes, gaines : longueur en plan + descentes vers l’appareillage, coudes, tés', params: [['name', 'Désignation', 'Câble / tube en faux plafond'], ['chap', 'Chapitre', 'Électricité'], ['za', 'Altitude de pose (m ou formule)', 'HSP+0,10'], ['dr', 'Descentes', 'e', [['e', 'À l’arrivée'], ['b', 'Aux deux bouts'], ['', 'Aucune']]], ['zd', 'Hauteur de l’appareil desservi (m)', '0,30']],
    build: p => ({ main: { chap: p.chap, name: p.name, unit: 'ml', tool: 'len', formula: 'LT', net: true, za: p.za, dr: p.dr, zd: p.zd, K: 5 }, comps: [['Coude / changement de direction (' + p.name + ')', 'U', 'NC', {}], ['Piquage / té (' + p.name + ')', 'U', 'NT', {}]] }) },
  { k: 'local', name: 'Local : sol, plinthes, murs, plafond', desc: 'Un contour de pièce donne quatre ouvrages de finition', params: [['name', 'Type de local', 'Local – Chambre'], ['sol', 'Sol', 'Sol souple'], ['pli', 'Plinthes', 'Plinthe'], ['mur', 'Murs', 'Peinture murs'], ['pla', 'Plafond', 'Peinture plafond']], fin: true,
    build: p => ({ main: { chap: 'Locaux', name: p.name, unit: 'm²', tool: 'area', formula: 'S', hk: 'HSP', H: '2,50', fo: '0.1', room: 1 },
      comps: [p.sol ? [p.sol, 'm²', 'S', { chap: 'Revêtements de sol', tool: 'area', formula: 'S' }] : null, p.pli ? [p.pli, 'ml', 'P-LO', { chap: 'Menuiseries intérieures', tool: 'area', formula: 'P', dd: 'L' }] : null,
        p.mur ? [p.mur, 'm²', 'P*H-SO', { chap: 'Peinture', tool: 'area', formula: 'P*H', hk: 'HSP', H: '2,50' }] : null, p.pla ? [p.pla, 'm²', 'S', { chap: 'Peinture', tool: 'area', formula: 'S' }] : null] }) }];
function modBuild(mod, p) { // crée l'ouvrage principal, ses fournitures et les liens ; réutilise ce qui existe déjà sous le même nom
  const b = mod.build(p), key = d => noAcc((d.chap || '') + '|' + d.name), find = d => (P.mqi || []).find(i => key(i) === key(d));
  const comps = b.comps.filter(Boolean).map(([name, unit, f, x]) => ({ d: { chap: F, name, unit, tool: 'count', formula: 'N', ...(mod.fin ? {} : { mat: true }), ...x }, f }));
  addItems(comps.map(c => c.d).filter(d => !find(d)));
  const links = comps.map(c => ({ id: (find(c.d) || {}).id, f: c.f })).filter(l => l.id), ex = find(b.main);
  if (ex) upsert('mqi', { ...ex, links: [...(ex.links || []).filter(l => !links.some(x => x.id === l.id)), ...links] }); else addItems([b.main]);
  const main = find(b.main); if (!ex && main) upsert('mqi', { ...main, links, ...(b.main.room ? { room: 1 } : {}) });
  return main;
}
function modSheet(mod) {
  const p = {}, flds = mod.params.map(([k, lab, def, opts]) => { p[k] = def; const e = opts ? selectEl(opts, def, v => p[k] = v) : h('input', { value: def, oninput: () => p[k] = e.value }); return field(lab, e); });
  const prev = h('div', { class: 'note', style: 'white-space:pre-line;font-size:13px' }), upd = () => { try { const b = mod.build(p); prev.textContent = `${b.main.name} — ${b.main.unit}, ${fLabel(b.main)}\n` + b.comps.filter(Boolean).map(c => `  + ${c[0]} (${c[1]}) = ${c[2]}`).join('\n'); } catch { prev.textContent = ''; } };
  const body = h('div', { oninput: upd, onchange: upd }, h('div', { class: 'mq-g2' }, flds), prev); upd();
  sheet(mod.name, [h('p', { class: 'muted', style: 'margin:0 0 10px;line-height:1.45;font-size:13.5px' }, mod.fin ? 'Tracez le contour de chaque pièce avec cet ouvrage : sol, plinthes, murs et plafond se calculent tout seuls (Q = surface, P périmètre, H hauteur sous plafond, ouvertures déduites).' : 'Vous tracez l’ouvrage ; ses fournitures se calculent à chaque mesure (Q = quantité de la mesure). Ratios courants, à ajuster dans la fiche de chaque fourniture.'), body],
    [{ label: 'Annuler' }, { label: 'Créer', cls: 'pri', onClick: () => { if (!String(p.name || '').trim()) { toast('Donnez une désignation'); return false; } const m = modBuild(mod, { ...p, name: String(p.name).trim() }); if (m) { toast('Créé : ' + m.name + ' et ' + (m.links || []).length + ' ouvrage' + ((m.links || []).length > 1 ? 's liés' : ' lié')); pickItem(m.id); } } }], { wide: true });
}
function modsSheet() {
  const sh = sheet('Modules métier', [h('p', { class: 'muted', style: 'margin:0 0 8px;line-height:1.45;font-size:13.5px' }, 'Un module crée un ouvrage à tracer et les quantités qui en découlent : fournitures à commander ou finitions d’un local.'),
    ...MODS.map(m => h('button', { class: 'list-btn', onclick: () => { sh.close(); modSheet(m); } }, h('i', null, ic(m.fin ? 'building' : 'grid')), h('span', { style: 'display:flex;flex-direction:column;gap:2px' }, m.name, h('span', { class: 'muted' }, m.desc)), ic('chev', 'chev')))], [{ label: 'Fermer' }]);
}

/* ---------- DPGF : import (ouvrages, quantités et prix du marché) et retour des quantités métrées dans le fichier d'origine ---------- */
const UNIT_RE = /^(u|un|unité|unite|ens|ens\.|ft|forf|forfait|pce|pièce|piece|nb|ml|m|m2|m²|m3|m³|kg|t|h|j|l)$/i;
const isNum = v => typeof v === 'number' ? Number.isFinite(v) : /^-?[\d\s  ]+([.,]\d+)?$/.test(String(v ?? '').trim()) && /\d/.test(String(v));
function dpgfPick() { const inp = h('input', { type: 'file', accept: '.xlsx,.xlsm,.xls,.csv', onchange: async () => { const f = inp.files[0]; if (!f) return; try { dpgfSheet(parseDpgf(new Uint8Array(await f.arrayBuffer())), f.name); } catch (e) { console.error(e); toast('Fichier illisible : ' + (e.message || e)); } } }); inp.click(); }
function dpgfLayout(rows) { // repère les colonnes : unité, désignation, code, quantité, prix unitaire
  const nc = Math.max(0, ...rows.map(r => r.length)); let ucol = -1, un = 0;
  for (let c = 0; c < nc; c++) { const k = rows.filter(r => UNIT_RE.test(String(r[c] ?? '').trim())).length; if (k > un) { un = k; ucol = c; } }
  if (ucol < 0 || un < 2) return null; let dcol = -1, dl = 0;
  for (let c = 0; c < ucol; c++) { const tx = rows.map(r => String(r[c] ?? '').trim()).filter(s => s && !/^[\d.,\s]+$/.test(s)); const avg = tx.reduce((a, s) => a + s.length, 0) / (rows.length || 1); if (avg > dl) { dl = avg; dcol = c; } }
  if (dcol < 0) return null; let ccol = -1; for (let c = 0; c < dcol; c++) if (rows.filter(r => /^[\dA-Za-z][\w.\-]{0,11}$/.test(String(r[c] ?? '').trim())).length > un / 3) { ccol = c; break; }
  // quantité et prix : d'abord par l'en-tête, sinon par les colonnes de nombres qui suivent l'unité
  let qcol = -1, pcol = -1; const hd = rows.slice(0, 40).find(r => r.some(v => /^(d[ée]signation|libell[ée]|description)/i.test(String(v).trim())) || r.filter(v => /^(u|unit[ée]s?|q|qt[ée]s?\.?|quantit[ée]s?|p\.?\s?u\.?.*|prix.*)$/i.test(String(v).trim())).length >= 2);
  if (hd) for (let c = ucol + 1; c < nc; c++) { const t = noAcc(String(hd[c] ?? '')).trim(); if (qcol < 0 && /^(q|qt|qte|qtes|quant)/.test(t)) qcol = c; else if (pcol < 0 && /^(p\.?\s?u|prix\s*u|pu)/.test(t)) pcol = c; }
  const urows = rows.filter(r => UNIT_RE.test(String(r[ucol] ?? '').trim())), numc = []; for (let c = ucol + 1; c < nc; c++) if (urows.filter(r => isNum(r[c])).length >= Math.max(2, urows.length * .3)) numc.push(c);
  if (qcol < 0 && pcol < 0 && numc.length) { qcol = numc[0]; if (numc.length > 1) pcol = numc[1]; }
  if (qcol < 0 && pcol !== ucol + 1) qcol = ucol + 1; // à défaut, la quantité va dans la colonne qui suit l'unité
  return { ucol, dcol, ccol, qcol, pcol, un };
}
function parseDpgf(data) {
  const wb = XLSX.read(data, { type: 'array' }); let best = null;
  for (const n of wb.SheetNames) { const rows = XLSX.utils.sheet_to_json(wb.Sheets[n], { header: 1, defval: '' }), L = dpgfLayout(rows); if (L && (!best || L.un > best.un)) best = { ...L, rows, sheet: n }; }
  if (!best) throw new Error('aucune colonne « unité » reconnue (U, ml, m², m³…)');
  const out = []; let chap = '';
  best.rows.forEach((r, ri) => {
    const name = String(r[best.dcol] ?? '').replace(/\s+/g, ' ').trim(), unit = String(r[best.ucol] ?? '').trim(), code = best.ccol >= 0 ? String(r[best.ccol] ?? '').trim() : ''; if (!name || /^(désignation|designation|libellé|libelle|description)/i.test(name)) return;
    if (!UNIT_RE.test(unit)) { if (name.length < 90 && !/^(total|sous-total|montant|tva)/i.test(name)) chap = (code ? code + ' ' : '') + name; return; }
    const u = unit.toLowerCase().replace('m2', 'm²').replace('m3', 'm³'), nu = /^(m²)$/.test(u) ? 'm²' : /^(m³)$/.test(u) ? 'm³' : /^(ml|m)$/.test(u) ? 'ml' : /^(u|un|unité|unite|nb|pce|pièce|piece)$/.test(u) ? 'U' : unit;
    const tool = nu === 'm²' || nu === 'm³' ? 'area' : nu === 'ml' ? 'len' : 'count', d = { chap, code, name: name.slice(0, 140), unit: nu, tool, formula: nu === 'm³' ? 'S*E' : defF(tool), src: { s: best.sheet, r: ri, qc: best.qcol } };
    if (best.qcol >= 0 && isNum(r[best.qcol]) && num(r[best.qcol])) d.qm = num(r[best.qcol]); if (best.pcol >= 0 && isNum(r[best.pcol]) && num(r[best.pcol])) d.pu = num(r[best.pcol]);
    out.push(d);
  });
  return out;
}
function dpgfSheet(list, fname) {
  if (!list.length) return toast('Aucun ouvrage reconnu dans ce fichier');
  const chs = new Set(list.map(d => d.chap)).size, nq = list.filter(d => has(d.qm)).length, np = list.filter(d => has(d.pu)).length;
  const tb = h('table', { class: 'mq-t' }, h('tr', null, h('th', null, 'Chapitre'), h('th', null, 'Code'), h('th', null, 'Désignation'), h('th', null, 'U'), h('th', { class: 'r' }, 'Qté marché'), h('th', { class: 'r' }, 'PU HT'), h('th', null, 'Saisie')));
  for (const d of list.slice(0, 60)) tb.append(h('tr', null, h('td', null, d.chap), h('td', null, d.code), h('td', null, d.name), h('td', null, d.unit), h('td', { class: 'r' }, has(d.qm) ? fq(d.qm) : ''), h('td', { class: 'r' }, has(d.pu) ? fmtEur(d.pu) : ''), h('td', null, TOOLS[d.tool])));
  sheet('Importer la DPGF', [h('p', { class: 'muted', style: 'margin:0 0 10px;line-height:1.45' }, `${fname} : ${list.length} ouvrages dans ${chs} chapitre${chs > 1 ? 's' : ''}` + (nq ? `, ${nq} quantités du marché` : '') + (np ? `, ${np} prix` : '') + '. Le type de saisie est déduit de l’unité et reste modifiable. Les quantités du marché servent à l’écart marché / métré ; le métré pourra être reporté dans ce même fichier.' + (list.length > 60 ? ' Aperçu des 60 premiers.' : '')), tb],
    [{ label: 'Annuler' }, { label: `Importer ${list.length} ouvrages`, cls: 'pri', onClick: () => {
      const n = addItems(list.map(d => ({ ...d, src: { ...d.src, f: fname } }))); let up = 0; const ex = new Map((P.mqi || []).map(i => [noAcc((i.chap || '') + '|' + i.name), i]));
      for (const d of list) { const it = ex.get(noAcc((d.chap || '') + '|' + d.name)); if (!it) continue; const o = { ...it }; let ch = false; for (const k of ['qm', 'pu', 'code']) if (has(d[k]) && String(d[k]) !== String(it[k] ?? '')) { o[k] = d[k]; ch = true; } if (!it.src || it.src.r !== d.src.r || it.src.s !== d.src.s) { o.src = { ...d.src, f: fname }; ch = true; } if (ch) { upsert('mqi', o); up++; } } // ouvrages déjà là : quantités, prix et repère de ligne mis à jour
      toast(n + ' ouvrage' + (n > 1 ? 's importés' : ' importé') + (up - n > 0 ? `, ${up - n} mis à jour` : '')); refresh(); } }], { wide: true });
}
/* retour : les quantités métrées (part marché) sont écrites dans la colonne Quantité du fichier d'origine, mise en forme conservée */
function dpgfFill(data) {
  const wb = XLSX.read(data, { type: 'array' }), R = recap('all'), todo = new Map(); let miss = 0;
  const sheets = {}; for (const n of wb.SheetNames) sheets[n] = XLSX.utils.sheet_to_json(wb.Sheets[n], { header: 1, defval: '' });
  for (const r of R) { const it = r.it; if (!r.lines.length) continue; let sn = it.src && sheets[it.src.s] ? it.src.s : null, ri = -1, qc = it.src ? it.src.qc : -1; const key = s => noAcc(String(s ?? '')).replace(/\s+/g, ' ').trim().slice(0, 140);
    if (sn && it.src.r < sheets[sn].length && sheets[sn][it.src.r].some(v => key(v) === key(it.name))) ri = it.src.r;
    else for (const n of sn ? [sn] : wb.SheetNames) { const L = dpgfLayout(sheets[n]); if (!L) continue; const i = sheets[n].findIndex(row => key(row[L.dcol]) === key(it.name)); if (i >= 0) { sn = n; ri = i; if (!(qc >= 0)) qc = L.qcol; break; } }
    if (!sn || ri < 0 || !(qc >= 0)) { miss++; continue; }
    const d = Math.max(decOf(it), 2); (todo.get(sn) || todo.set(sn, []).get(sn)).push({ ref: XLSX.utils.encode_col(qc) + (ri + 1), row: ri + 1, col: qc, v: Math.round((r.raw - r.hmq) * 10 ** d) / 10 ** d });
  }
  if (!todo.size) return { n: 0, miss };
  const z = XLSX.CFB.read(data, { type: 'array' }), idx = p => z.FullPaths.findIndex(f => f.replace(/^Root Entry\//, '') === p), dec = i => new TextDecoder().decode(new Uint8Array(z.FileIndex[i].content)), enc = (i, s) => { const b = new TextEncoder().encode(s); z.FileIndex[i].content = b; z.FileIndex[i].size = b.length; };
  const wi = idx('xl/workbook.xml'), ri = idx('xl/_rels/workbook.xml.rels'); if (wi < 0 || ri < 0) throw new Error('classeur .xlsx attendu (pas .xls)');
  let wx = dec(wi); const rels = dec(ri), unesc = s => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, '\''); let n = 0;
  for (const [sn, cells] of todo) {
    const sm = [...wx.matchAll(/<sheet\b[^>]*>/g)].map(m => m[0]).find(t => unesc((/\bname="([^"]*)"/.exec(t) || [])[1] || '') === sn); if (!sm) { miss += cells.length; continue; }
    const rid = (/\br:id="([^"]*)"/.exec(sm) || [])[1], rel = [...rels.matchAll(/<Relationship\b[^>]*>/g)].map(m => m[0]).find(t => (/\bId="([^"]*)"/.exec(t) || [])[1] === rid); if (!rel) { miss += cells.length; continue; }
    const tg = (/\bTarget="([^"]*)"/.exec(rel) || [])[1], si = idx(tg.startsWith('/') ? tg.slice(1) : 'xl/' + tg); if (si < 0) { miss += cells.length; continue; }
    let x = dec(si);
    for (const c of cells) {
      const cellRe = new RegExp(`<c r="${c.ref}"((?:\\s[^>]*?)?)(?:/>|>[\\s\\S]*?</c>)`), m = cellRe.exec(x);
      if (m) { x = x.slice(0, m.index) + `<c r="${c.ref}"${m[1].replace(/\st="[^"]*"/, '')}><v>${c.v}</v></c>` + x.slice(m.index + m[0].length); n++; continue; }
      const rowRe = new RegExp(`<row\\b[^>]*\\br="${c.row}"[^>]*?(/>|>([\\s\\S]*?)</row>)`), rm = rowRe.exec(x); if (!rm) { miss++; continue; }
      const cell = `<c r="${c.ref}"><v>${c.v}</v></c>`;
      if (rm[1] === '/>') { x = x.slice(0, rm.index) + rm[0].slice(0, -2) + '>' + cell + '</row>' + x.slice(rm.index + rm[0].length); n++; continue; }
      const body = rm[2]; let at = body.length; for (const cm of body.matchAll(/<c r="([A-Z]+)\d+"/g)) if (XLSX.utils.decode_col(cm[1]) > c.col) { at = cm.index; break; } // les cellules d'une ligne restent rangées par colonne
      const b0 = rm.index + rm[0].indexOf('>') + 1; x = x.slice(0, b0 + at) + cell + x.slice(b0 + at); n++;
    }
    enc(si, x);
  }
  if (/<calcPr\b/.test(wx)) wx = wx.replace(/<calcPr\b([^>]*?)\/?>/, (m, a) => `<calcPr${a.replace(/\sfullCalcOnLoad="[^"]*"/, '')} fullCalcOnLoad="1"/>`); // les totaux se recalculent à l'ouverture
  else { const after = ['</definedNames>', '</externalReferences>', '</sheets>'].find(t => wx.includes(t)); if (after) wx = wx.replace(after, after + '<calcPr fullCalcOnLoad="1"/>'); }
  enc(wi, wx);
  return { n, miss, blob: new Blob([new Uint8Array(XLSX.CFB.write(z, { fileType: 'zip', type: 'array', compression: true }))], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }) };
}
function dpgfReturn() {
  if (!meas().length) return toast('Aucune ligne de métré à reporter');
  const inp = h('input', { type: 'file', accept: '.xlsx,.xlsm', onchange: async () => { const f = inp.files[0]; if (!f) return; try { const r = dpgfFill(new Uint8Array(await f.arrayBuffer())); if (!r.n) return toast('Aucun ouvrage du métré retrouvé dans ce fichier' + (r.miss ? ` (${r.miss} cherchés)` : '')); dl(r.blob, f.name.replace(/\.(xlsx|xlsm)$/i, '') + ' - quantités métrées.xlsx'); toast(`${r.n} quantité${r.n > 1 ? 's reportées' : ' reportée'}` + (r.miss ? `, ${r.miss} ouvrage${r.miss > 1 ? 's' : ''} non retrouvé${r.miss > 1 ? 's' : ''}` : ''), 5000); } catch (e) { console.error(e); toast('Report impossible : ' + (e.message || e)); } } });
  sheet('Reporter le métré dans la DPGF', h('p', { style: 'margin:0;line-height:1.5' }, 'Choisissez le fichier Excel de la DPGF (.xlsx). Les quantités métrées, hors travaux supplémentaires, sont écrites dans sa colonne « Quantité », ligne par ligne ; la mise en forme et les formules du fichier sont conservées. Vous récupérez une copie, l’original n’est pas modifié.'),
    [{ label: 'Annuler' }, { label: 'Choisir la DPGF…', cls: 'pri', onClick: () => inp.click() }]);
}

/* ---------- copies ---------- */
function levelsWithPlan() { return levels().filter(L => P.plans.some(p => p.levelId === L.id && !p.archived && isCal(p) && !isDet(p))); }
/* transfert d'un niveau à l'autre : choix des niveaux cibles et des ouvrages, sans doublon, avec remplacement possible */
function copyLevelsSheet(ms, title) {
  ms = ms.filter(m => !m.scope && m.tool !== 'man' && itemById(m.itemId)); if (!ms.length) return toast('Rien à recopier : un plan de détail vaut déjà pour tous les niveaux');
  const src = new Set(ms.map(m => m.levelId)), lvs = new Set(), its = new Set(ms.map(m => m.itemId)); let repl = false;
  const row = (ck, ...kids) => h('label', { style: 'display:flex;align-items:center;gap:6px;padding:7px 2px;border-bottom:1px solid var(--line);cursor:pointer;font-size:14.5px' }, ck, ...kids);
  const lvRows = levelsWithPlan().filter(L => !(src.size === 1 && src.has(L.id))).map(L => { const n = meas().filter(m => !m.scope && m.levelId === L.id && its.has(m.itemId)).length, ck = h('input', { type: 'checkbox', 'data-lv': L.name, onchange: () => ck.checked ? lvs.add(L.id) : lvs.delete(L.id) }); return row(ck, h('span', { style: 'flex:1' }, L.name), h('span', { class: 'muted' }, n ? `${n} tracé${n > 1 ? 's' : ''} déjà là` : '')); });
  if (!lvRows.length) return toast('Aucun autre niveau n’a de plan calé');
  const itRows = [...its].map(id => itemById(id)).sort((a, b) => (a.chap || '').localeCompare(b.chap || '', 'fr') || a.name.localeCompare(b.name, 'fr')).map(i => { const n = ms.filter(m => m.itemId === i.id).length, ck = h('input', { type: 'checkbox', checked: true, onchange: () => ck.checked ? its.add(i.id) : its.delete(i.id) });
    return row(ck, h('i', { style: `width:12px;height:12px;border-radius:4px;background:${i.color};flex:none` }), h('span', { style: 'flex:1' }, i.name), h('span', { class: 'muted' }, `${n} tracé${n > 1 ? 's' : ''}`)); });
  const rk = h('input', { type: 'checkbox', onchange: () => repl = rk.checked });
  sheet(title || 'Recopier sur d’autres niveaux', [h('p', { class: 'muted', style: 'margin:0 0 8px;font-size:13.5px;line-height:1.45' }, 'Les tracés sont recopiés à la même position (repère du chantier) et prennent les hauteurs du niveau d’arrivée. Un tracé déjà présent à l’identique n’est pas doublé.'),
    h('div', { class: 'sec' }, 'Vers les niveaux'), ...lvRows, itRows.length > 1 ? h('div', { class: 'sec' }, 'Ouvrages à recopier') : null, ...(itRows.length > 1 ? itRows : []),
    h('label', { style: 'display:flex;align-items:center;font-size:14px;cursor:pointer;margin-top:12px' }, rk, 'Remplacer le métré déjà présent de ces ouvrages sur les niveaux d’arrivée')],
    [{ label: 'Annuler' }, { label: 'Recopier', cls: 'pri', onClick: () => {
      if (!lvs.size) { toast('Cochez au moins un niveau'); return false; } if (!its.size) { toast('Cochez au moins un ouvrage'); return false; }
      const sig = m => m.itemId + '|' + JSON.stringify(m.pts) + '|' + (m.label || ''); let n = 0, rm = 0, dup = 0;
      for (const id of lvs) {
        if (repl) for (const m of meas().filter(m => !m.scope && m.levelId === id && its.has(m.itemId) && m.tool !== 'man' && !ms.includes(m))) { put(null, m); rm++; }
        const have = new Set(meas().filter(m => !m.scope && m.levelId === id).map(sig));
        for (const m of ms) { if (m.levelId === id || !its.has(m.itemId)) continue; if (have.has(sig(m))) { dup++; continue; } const c = clone(m); c.id = uid(); c.levelId = id; if (itemById(c.itemId).hk) delete c.H; put(c, null); n++; } // la hauteur suit le niveau d'arrivée
      }
      toast(`${n} tracé${n > 1 ? 's créés' : ' créé'}` + (rm ? `, ${rm} remplacé${rm > 1 ? 's' : ''}` : '') + (dup ? `, ${dup} déjà présent${dup > 1 ? 's' : ''}` : '')); refresh(); } }]);
}
function copyLevelAll() { const L = levelById(V.levelId), here = meas().filter(m => !m.scope && m.levelId === V.levelId && m.tool !== 'man'); if (!here.length) return toast('Aucun tracé sur ce niveau'); copyLevelsSheet(here, `Recopier le métré du ${L ? L.name : 'niveau'}`); }
function copyItemsSheet(m) {
  const pickd = new Set(), its = items().filter(i => i.id !== m.itemId); if (!its.length) return toast('Créez d’abord un autre ouvrage');
  const list = its.map(i => { const ck = h('input', { type: 'checkbox', onchange: () => ck.checked ? pickd.add(i.id) : pickd.delete(i.id) }); return h('label', { style: 'display:flex;align-items:center;gap:6px;padding:8px 2px;border-bottom:1px solid var(--line);cursor:pointer;font-size:14.5px' }, ck, h('i', { style: `width:12px;height:12px;border-radius:4px;background:${i.color};flex:none` }), h('span', { style: 'flex:1' }, i.name), h('span', { class: 'muted' }, `${fLabel(i)} · ${i.unit || ''}`)); });
  sheet('Réutiliser ce tracé pour d’autres ouvrages', [h('p', { class: 'muted', style: 'margin:0 0 8px' }, 'Le même tracé est compté pour chaque ouvrage coché, avec la formule de l’ouvrage : une pièce donne le sol (S), les plinthes (P), la peinture des murs (P × H)…'), ...list],
    [{ label: 'Annuler' }, { label: 'Créer les lignes', cls: 'pri', onClick: () => { if (!pickd.size) { toast('Cochez au moins un ouvrage'); return false; } for (const id of pickd) { const c = clone(m); c.id = uid(); c.itemId = id; delete c.adj; delete c.H; delete c.E; put(c, null); } toast(pickd.size + ' ligne' + (pickd.size > 1 ? 's créées' : ' créée')); refresh(); } }]);
}
function moreSheet() {
  const L = levelById(V.levelId), here = meas().filter(m => !m.scope && m.levelId === V.levelId && m.tool !== 'man');
  const item = (icn, l, d, f) => h('button', { class: 'list-btn', onclick: () => { sh.close(); f(); } }, h('i', null, ic(icn)), h('span', { style: 'display:flex;flex-direction:column;gap:2px' }, l, h('span', { class: 'muted' }, d)), ic('chev', 'chev'));
  const sh = sheet('Métré', [h('div', { class: 'sec', style: 'margin-top:0' }, 'Ouvrages'),
    item('scale', 'Bibliothèque de prix', `${mqx('lib').length} article${mqx('lib').length > 1 ? 's' : ''} · prix, temps unitaires, import et export Excel`, priceLibSheet),
    item('layers', 'Ouvrages types', 'Cloisons, plafonds, sols, peinture, élec, plomberie…', libSheet),
    item('grid', 'Modules métier', 'Cloison, doublage, plafonds, carrelage, faïence, sol souple, béton, local : fournitures et finitions calculées', modsSheet),
    item('file', 'Lire un CCTP', 'PDF ou Word : les articles numérotés deviennent des ouvrages', cctpPick),
    item('upload', 'Importer une DPGF (Excel)', 'Chapitres, ouvrages, quantités et prix du marché', dpgfPick),
    item('download', 'Reporter le métré dans la DPGF', 'Les quantités métrées écrites dans le fichier d’origine', dpgfReturn),
    item('list', 'Nomenclature des réseaux vectorisés', 'Courants forts, courants faibles, SSI : quantités par niveau, sans rien tracer', nomenSheet),
    item('building', 'Tableau des locaux', 'Nom lu sur le plan, surface, périmètre, finitions de chaque pièce', locauxSheet),
    item('building', 'Blocs types (logement type × n)', `${mqx('grp').length} bloc${mqx('grp').length > 1 ? 's' : ''} · tracé une fois, compté n fois par niveau`, grpsSheet),
    h('div', { class: 'sec' }, 'Automatismes'),
    item('target', 'Pièce au clic', 'Ouvrage en surface, touche Z : un clic dans la pièce, son contour est tracé au nu des murs et nommé', () => { const it = itemById(S.itemId); if (it && it.tool === 'area') setTool('room'); else toast('Choisissez d’abord un ouvrage en surface (sol, plafond, local…), puis touche Z'); }),
    item('target', 'Comptage automatique de symboles', 'Ouvrage à l’unité, touche I : encadrez un symbole, tous les identiques sont comptés, à tous les niveaux', () => { const it = itemById(S.itemId); if (it && it.tool === 'count') setTool('like'); else toast('Choisissez d’abord un ouvrage compté à l’unité, puis touche I'); }),
    item('hash', 'Compter un texte du plan', 'Repères de portes, d’appareils ou de locaux, comptés par niveau', () => { const pg = V.pages.find(p => p.plan && isCal(p.plan)); if (pg) textCountSheet(pg, ''); else toast('Affichez d’abord un plan calé'); }),
    h('div', { class: 'sec' }, 'Suivi et fiabilité'),
    item('info', 'Contrôles du métré', 'Hauteurs manquantes, doublons, chevauchements, unités, écarts avec le marché, niveaux oubliés', checksSheet),
    item('flag', 'Avancement et situations', 'Pointer ce qui est fait, figer une situation, voir la période', () => { S.avView = true; refresh(); recapSheet('a'); }),
    item('swap', 'Comparer deux indices d’un plan', 'Zones modifiées en vert et rouge, tracés du métré à reprendre', cmpSheet),
    item('swap', 'Variantes', `${mqx('var').length} variante${mqx('var').length > 1 ? 's' : ''} · comparer des solutions sans dupliquer le métré`, variantsSheet),
    item('copy', 'Versions figées', `${mqx('ver').length} version${mqx('ver').length > 1 ? 's' : ''} · ce qui a bougé depuis, copie complète dans un fichier`, versionsSheet),
    h('div', { class: 'sec' }, 'Plans et tracés'),
    item('copy', `Recopier le métré du ${L ? L.name : 'niveau'} sur d’autres niveaux`, `${here.length} tracé${here.length > 1 ? 's' : ''} sur ce niveau · choix des ouvrages et des niveaux`, copyLevelAll),
    item('section', 'Coupe et hauteurs des niveaux', 'Sous dalle, sous plafond : le linéaire passe en surface tout seul', coupeSheet),
    item('door', 'Ouvertures à déduire', 'Portes, fenêtres, trappes : types et dimensions', opTypesSheet),
    item('layers', 'Calques et affichage', 'Masquer, verrouiller, isoler · épaisseurs de trait · fond de plan', layersSheet),
    item('target', 'Caler un ensemble de plans', 'Même échelle pour plusieurs plans, alignement automatique sur un plan de référence', calSetSheet),
    item('trash', `Effacer le métré du ${L ? L.name : 'niveau'}`, 'Les ouvrages sont conservés', () => { if (!here.length) return toast('Aucun tracé sur ce niveau'); confirmBox('Effacer le métré', `Effacer les ${here.length} tracés du ${L.name} ? (Ctrl+Z pour revenir en arrière)`, 'Effacer', () => { for (const m of here) put(null, m); S.sel = null; refresh(); }, true); }),
    item('info', 'Raccourcis et mode d’emploi', 'Clavier, souris, formules', helpSheet)]);
}
function helpSheet() {
  const rows = [['Clic', 'Poser un point'], ['Double-clic · Entrée · clic droit', 'Terminer le tracé'], ['Clic droit hors tracé', 'Menu : ouverture ici, insérer / supprimer un point, changer d’ouvrage, calque, recopier…'], ['Retour arrière', 'Retirer le dernier point'], ['Échap', 'Abandonner le tracé, puis revenir à la sélection'], ['Maj maintenue', 'Inverser l’ortho le temps d’un point'],
    ['V · P · R · C', 'Sélection · point par point · rectangle · cercle'], ['Maj+clic · B', 'Ajouter une mesure à la sélection · sélection par zone'], ['Chiffres pendant un tracé', 'Longueur exacte du segment, dans la direction de la souris — « 3,45<90 » fixe aussi l’angle'], ['G', 'Arc par trois points dans une polyligne'], ['T', 'Colonne (ouvrage de type réseau ou gaine)'], ['Z', 'Pièce au clic : le contour de la pièce est tracé tout seul (ouvrage en surface)'], ['I', 'Comptage automatique : encadrer un symbole, tous les identiques sont comptés'], ['Tab · Maj+Tab', 'Ouvrage suivant · précédent'], ['N', 'Nouvel ouvrage'],
    ['1 à 9', 'Poser une ouverture du type n sur un tracé (Alt+clic sur la pastille : la retirer)'], ['D', 'Trémie dans la surface sélectionnée'], ['X · M', 'Mesure sélectionnée : en déduction · hors marché'], ['F', 'Fermer la polyligne en cours'], ['F2', 'Saisir la localisation'],
    ['Ctrl+C · Ctrl+V', 'Copier la mesure sélectionnée · la coller sous la souris'], ['H · Maj+H', 'Masquer l’ouvrage sélectionné · tout afficher'], ['L · K · Q', 'Calques · coupe et hauteurs · récapitulatif'], ['O · A · E', 'Ortho · accrochage · étiquettes'], ['+ · −', 'Traits plus épais · plus fins'],
    ['Glisser un carré', 'Déplacer un point de la mesure sélectionnée'], ['Glisser un rond', 'Ajouter un point au milieu d’un segment'], ['Alt + clic sur un point', 'Retirer ce point'], ['Suppr', 'Effacer la mesure sélectionnée'], ['Ctrl+Z · Ctrl+Y', 'Annuler · rétablir'], ['Molette · glisser', 'Zoom · déplacement du plan'], ['Page préc. / suiv.', 'Changer de niveau']];
  sheet('Mode d’emploi du métré', [h('table', { class: 'mq-kbd', style: 'width:100%;border-collapse:collapse' }, rows.map(r => h('tr', null, h('td', null, r[0]), h('td', null, r[1])))),
    h('div', { class: 'sec' }, 'Formules'), h('p', { style: 'margin:0;font-size:14px;line-height:1.5' }, 'Variables : N nombre · L longueur · S surface (trémies déduites) · P périmètre · H hauteur · E épaisseur. Hauteurs du niveau, lues dans la coupe : HSD sous dalle · HSP sous plafond · PL plénum · HE hauteur d’étage · ED épaisseur de dalle. Ouvertures posées : NO nombre · SO surface · LO largeur cumulée. Opérations + − × / ^ et parenthèses. Fonctions : min(a;b), max(a;b), arrondi(x;n), sup(x), inf(x), racine(x), pi. Exemples : cloison L*H · cloison jusqu’à 20 cm au-dessus du plafond L*(HSP+0,20) · dalle S*E · peinture des murs P*H.'),
    h('div', { class: 'sec' }, 'Bon à savoir'), h('p', { style: 'margin:0;font-size:14px;line-height:1.5' }, 'Les tracés sont enregistrés dans le repère du chantier : ils restent en place quand un plan change d’indice et se retrouvent sur tous les lots du même niveau. Les ouvertures se déduisent toutes seules : en surface pour un ouvrage calculé avec une hauteur, en largeur pour une plinthe. Le métré se synchronise comme les constats.')], [{ label: 'Fermer' }], { wide: true });
}

/* ---------- calage d'un ensemble de plans ---------- */
const scaleOf = pl => pl && pl.ppm > 0 ? Math.round(1000 / (pl.ppm * 25.4 / 72)) : 0;
const TXC = new Map();
async function planTexts(pl) { // textes du PDF, en points du plan
  const k = pl.blobId + '#' + pl.page; if (TXC.has(k)) return TXC.get(k);
  const page = await getPage(pl), vp = page.getViewport({ scale: 1 }), tc = await page.getTextContent(), out = [];
  for (const t of tc.items) { const s = (t.str || '').replace(/\s+/g, ' ').trim(); if (!s) continue; const [x, y] = vp.convertToViewportPoint(t.transform[4], t.transform[5]); out.push({ s, x, y, w: t.width || 0, h: t.height || Math.hypot(t.transform[2], t.transform[3]) || 0 }); }
  TXC.set(k, out); return out;
}
async function alignTo(ref, tgt) { // même repère chantier que la référence, d'après les textes présents une seule fois sur les deux plans
  const uniq = ts => { const m = new Map(); for (const t of ts) { if (t.s.length < 2 || /^[\d\s.,+-]{1,3}$/.test(t.s)) continue; m.set(t.s, m.has(t.s) ? null : t); } return m; };
  const A = uniq(await planTexts(ref)), B = uniq(await planTexts(tgt)), pairs = []; for (const [s, a] of A) { const b = B.get(s); if (a && b) pairs.push([toWorld(ref, a), b]); }
  if (pairs.length < 4) return null;
  const med = a => { const s = [...a].sort((x, y) => x - y); return s[s.length >> 1]; }, rs = [], st = Math.max(1, Math.round(pairs.length / 60));
  for (let i = 0; i < pairs.length; i += st) for (let j = i + st; j < pairs.length; j += st) { const dw = Math.hypot(pairs[i][0].X - pairs[j][0].X, pairs[i][0].Y - pairs[j][0].Y), dp = Math.hypot(pairs[i][1].x - pairs[j][1].x, pairs[i][1].y - pairs[j][1].y); if (dw > 2 && dp > 20) rs.push(dp / dw); }
  if (rs.length < 3) return null;
  const ppm = med(rs), rx = med(pairs.map(([w, p]) => p.x - w.X * ppm)), ry = med(pairs.map(([w, p]) => p.y - w.Y * ppm));
  const ok = pairs.filter(([w, p]) => Math.hypot(p.x - rx - w.X * ppm, p.y - ry - w.Y * ppm) / ppm < 0.15).length; // écart toléré : 15 cm
  if (ok < 4 || ok < pairs.length * .5) return null;
  return { ppm, ref: { x: rx, y: ry }, n: ok, of: pairs.length };
}
function calSetSheet() {
  const cur = V.pages[0] && V.pages[0].plan, pickd = new Set(), box = h('div'), log = h('div', { class: 'note', hidden: true, style: 'margin-top:10px;white-space:pre-line' });
  const all = () => lots().flatMap(l => l.detail ? [activePlan(l.id)].filter(Boolean) : levels().map(L => activePlan(l.id, L.id)).filter(Boolean));
  const refs = () => all().filter(p => isCal(p) && !isDet(p)); let refId = cur && isCal(cur) && !isDet(cur) ? cur.id : (refs()[0] || {}).id;
  const pname = p => `${(lotById(p.lotId) || {}).name || '?'} · ${isDet(p) ? p.lv || 'tous niveaux' : (levelById(p.levelId) || {}).name || '?'}`;
  const scIn = h('input', { type: 'number', value: String(scaleOf(cur) || 100), inputmode: 'numeric', style: 'width:92px;display:inline-block' });
  const refSel = h('span'), say = t => { log.hidden = false; log.textContent = t; };
  const done = n => { relayout(true); emitData(); render(); requestDraw(); if (n != null) toast(n + ' plan' + (n > 1 ? 's calés' : ' calé')); };
  const sel = () => all().filter(p => pickd.has(p.id)), need = () => { if (!pickd.size) { toast('Cochez au moins un plan'); return false; } return true; };
  const render = () => {
    const out = []; let lot = null; refSel.replaceChildren(selectEl(refs().map(p => [p.id, `${pname(p)} — 1/${scaleOf(p)}`]), refId || '', v => { refId = v; }));
    for (const p of all()) {
      if (p.lotId !== lot) { lot = p.lotId; const ids = all().filter(x => x.lotId === lot).map(x => x.id); out.push(h('div', { class: 'sec', style: 'cursor:pointer', title: 'Tout cocher / décocher', onclick: () => { const on = ids.every(i => pickd.has(i)); ids.forEach(i => on ? pickd.delete(i) : pickd.add(i)); render(); } }, (lotById(lot) || {}).name || '?')); }
      const ck = h('input', { type: 'checkbox', checked: pickd.has(p.id), 'data-plan': p.id, onchange: () => { ck.checked ? pickd.add(p.id) : pickd.delete(p.id); } });
      out.push(h('label', { style: 'display:flex;align-items:center;gap:6px;padding:6px 2px;border-bottom:1px solid var(--line);cursor:pointer;font-size:14.5px' }, ck, h('span', { style: 'flex:1' }, isDet(p) ? p.lv || 'Tous niveaux' : (levelById(p.levelId) || {}).name || '?', p.id === refId ? h('span', { class: 'muted' }, '  (référence)') : null),
        h('span', { class: 'muted' }, 'ind. ' + (p.indice || '?')), h('b', { style: `min-width:74px;text-align:right;font-family:var(--mono);font-weight:500` }, isCal(p) ? '1/' + scaleOf(p) : 'non calé')));
    }
    box.replaceChildren(...out);
  };
  const applyScale = () => { if (!need()) return; const d = parseFloat(scIn.value); if (!(d > 0)) return toast('Échelle invalide'); const ppm = 1000 / d * 72 / 25.4, rf = P.plans.find(p => p.id === refId); let n = 0;
    for (const p of sel()) { const o = { ...p, ppm }; if (!o.ref) o.ref = rf && !isDet(p) && Math.abs(rf.w - p.w) < 2 && Math.abs(rf.h - p.h) < 2 ? { ...rf.ref } : { x: 0, y: 0 }; upsert('plans', o); n++; } done(n); say(`Échelle 1/${d} appliquée à ${n} plan${n > 1 ? 's' : ''}. L’origine des plans déjà calés n’a pas bougé.`); };
  const copyRef = () => { if (!need()) return; const rf = P.plans.find(p => p.id === refId); if (!rf) return toast('Choisissez un plan de référence calé'); let n = 0, skip = 0;
    for (const p of sel()) { if (p.id === rf.id) continue; if (isDet(p)) { skip++; continue; } upsert('plans', { ...p, ppm: rf.ppm, ref: { ...rf.ref } }); n++; } done(n); say(`Échelle 1/${scaleOf(rf)} et origine de « ${pname(rf)} » recopiées sur ${n} plan${n > 1 ? 's' : ''}.` + (skip ? ` ${skip} plan${skip > 1 ? 's' : ''} de détail laissé${skip > 1 ? 's' : ''} de côté.` : '') + ' Valable si ces plans ont le même cadrage que la référence : vérifiez un point connu.'); };
  const auto = async () => { if (!need()) return; const rf = P.plans.find(p => p.id === refId); if (!rf) return toast('Choisissez un plan de référence calé'); const lines = []; let n = 0; say('Lecture des textes des plans…');
    for (const p of sel()) { if (p.id === rf.id || isDet(p)) continue; let r = null; try { r = await alignTo(rf, p); } catch (e) { console.warn(e); }
      if (r) { upsert('plans', { ...p, ppm: r.ppm, ref: r.ref }); n++; lines.push(`✓ ${pname(p)} : 1/${Math.round(1000 / (r.ppm * 25.4 / 72))}, ${r.n} repères communs sur ${r.of}`); } else lines.push(`✗ ${pname(p)} : pas assez de textes communs avec la référence — plan laissé tel quel`); }
    done(n); say(lines.join('\n') || 'Aucun plan à aligner.'); };
  render();
  sheet('Caler un ensemble de plans', [h('p', { class: 'muted', style: 'margin:0 0 6px;font-size:13.5px;line-height:1.45' }, 'Cochez les plans, puis choisissez comment les caler. Pour caler un premier plan sur une cote connue : Menu › Caler un plan.'), box,
    h('div', { class: 'sec' }, 'Caler les plans cochés'),
    h('div', { class: 'row', style: 'gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:10px' }, h('span', null, 'Échelle 1 /'), scIn, h('button', { class: 'btn sm', onclick: applyScale }, 'Appliquer cette échelle')),
    h('div', { class: 'fld' }, h('span', null, 'Plan de référence'), refSel),
    h('div', { class: 'row', style: 'gap:8px;flex-wrap:wrap' }, h('button', { class: 'btn sm', onclick: copyRef, title: 'Pour des plans au même cadrage que la référence' }, 'Même échelle et même origine'), h('button', { class: 'btn sm dark', onclick: auto, title: 'Retrouve les textes communs (noms de locaux, axes) et superpose les plans' }, 'Aligner sur la référence (textes communs)')), log],
    [{ label: 'Fermer', cls: 'pri' }], { wide: true });
}

/* ---------- récapitulatif et exports ---------- */
function recapSheet(v0) {
  let scope = 'all', lines = false, byLv = false, view = typeof v0 === 'string' ? v0 : 'q'; const box = h('div');
  const EMPTY = { e: 'Aucune quantité de marché pour l’instant : importez la DPGF (elle apporte quantités et prix), ou saisissez « Quantité du marché » dans la fiche des ouvrages.', c: 'Aucun conditionnement renseigné : indiquez « Conditionnement » et « Contenance » dans la fiche d’un ouvrage (ex. plaque 2,50 × 1,20 = 3 m²), ou créez l’ouvrage avec un module métier.', h: 'Aucun temps unitaire renseigné : indiquez « Temps unitaire » dans la fiche des ouvrages (heures par unité).' };
  const render = () => {
    if (view === 'a') { const t = avTable(recap(scope)); return box.replaceChildren(t || h('p', { class: 'muted', style: 'line-height:1.5' }, 'Aucun métré à suivre pour l’instant. Pour pointer l’avancement : clic droit sur un tracé (ou une sélection) › Avancement.'), h('div', { class: 'row', style: 'gap:8px;margin-top:12px;flex-wrap:wrap' }, h('button', { class: 'btn', onclick: () => sitFreeze(render) }, 'Figer la situation'), sits().length ? h('button', { class: 'btn', onclick: () => sitsSheet(render) }, `Situations figées (${sits().length})`) : null, h('span', { class: 'muted', style: 'font-size:13px;align-self:center' }, 'Clic droit sur un tracé › Avancement pour pointer ce qui est fait.'))); }
    if (view !== 'q') { const R0 = recap(scope), rows = view === 'e' ? ecartRows(R0) : view === 'c' ? cmdRows(R0, byLv) : hrsRows(R0, byLv), ok = view === 'e' ? R0.some(r => has(r.it.qm)) : rows.length; return box.replaceChildren(ok ? objTable(rows, SUMS[view], view === 'e' ? ['Marché HT', 'Métré HT', 'Hors marché'] : []) : h('p', { class: 'muted', style: 'line-height:1.5' }, EMPTY[view])); }
    const R = recap(scope).filter(r => scope === 'all' || r.lines.length), lv = byLv ? levels().filter(L => R.some(r => r.by[L.id])) : [], anyPu = R.some(r => num(r.it.pu)), anyK = R.some(r => num(r.it.K)), anyHM = R.some(r => Math.abs(r.hmq) > 1e-9);
    const tb = h('table', { class: 'mq-t' }, h('tr', null, h('th', null, 'Code'), h('th', null, 'Désignation'), h('th', null, 'U'), ...lv.map(L => h('th', { class: 'r' }, L.name)), h('th', { class: 'r' }, 'Quantité'), anyHM ? h('th', { class: 'r', title: 'Part de la quantité comptée hors marché (travaux supplémentaires)' }, 'dont HM') : null, anyK ? h('th', { class: 'r' }, 'Pertes') : null, anyK ? h('th', { class: 'r' }, 'Retenu') : null, anyPu ? h('th', { class: 'r' }, 'PU HT') : null, anyPu ? h('th', { class: 'r' }, 'Montant HT') : null));
    const nc = 4 + lv.length + (anyHM ? 1 : 0) + (anyK ? 2 : 0) + (anyPu ? 2 : 0); let chap = null, tot = 0, totHM = 0;
    for (const r of R) {
      const it = r.it, ch = it.chap || 'Sans chapitre'; if (ch !== chap) { chap = ch; const st = R.filter(x => (x.it.chap || 'Sans chapitre') === ch).reduce((a, x) => a + x.amount, 0); tb.append(h('tr', { class: 'ch' }, h('td', { colspan: anyPu ? nc - 1 : nc }, ch), anyPu ? h('td', { class: 'r' }, st ? fmtEur(st) : '') : null)); }
      tot += r.amount; totHM += r.amountHM;
      tb.append(h('tr', null, h('td', null, it.code || ''), h('td', null, h('i', { class: 'sw', style: `background:${it.color}` }), it.name, it.hm ? h('span', { class: 'mq-hm' }, 'HM') : null), h('td', null, it.unit || ''), ...lv.map(L => h('td', { class: 'r' }, r.by[L.id] ? fqi(r.by[L.id], it) : '')), h('td', { class: 'r' }, h('b', null, fqi(r.raw, it))), anyHM ? h('td', { class: 'r' }, Math.abs(r.hmq) > 1e-9 ? fqi(r.hmq, it) : '') : null,
        anyK ? h('td', { class: 'r' }, num(it.K) ? fq(num(it.K), 0) + ' %' : '') : null, anyK ? h('td', { class: 'r' }, fqi(r.tot, it)) : null, anyPu ? h('td', { class: 'r' }, num(it.pu) ? fmtEur(num(it.pu)) : '') : null, anyPu ? h('td', { class: 'r' }, num(it.pu) ? fmtEur(r.amount) : '') : null));
      if (lines) for (const l of r.lines) tb.append(h('tr', { class: 'ln' }, h('td', null, l.m.no ? 'n°' + l.m.no : ''), h('td', { colspan: 2 + lv.length }, `${lineLv(l)}${l.m.label ? ' · ' + l.m.label : ''} — ${lineTxt(l, it)}`), h('td', { class: 'r' }, fqi(l.q, it)), anyHM ? h('td', { class: 'r' }, l.hm ? 'HM' : '') : null, anyK ? h('td', { colspan: 2 }) : null, anyPu ? h('td', { colspan: 2 }) : null));
    }
    if (anyPu) tb.append(h('tr', { class: 'tt' }, h('td', { colspan: nc - 1 }, 'Total HT'), h('td', { class: 'r' }, fmtEur(tot))));
    if (anyPu && totHM) tb.append(h('tr', null, h('td', { colspan: nc - 1 }, 'dont marché'), h('td', { class: 'r' }, fmtEur(tot - totHM))), h('tr', null, h('td', { colspan: nc - 1 }, 'dont hors marché'), h('td', { class: 'r' }, fmtEur(totHM))));
    box.replaceChildren(R.length ? tb : h('p', { class: 'muted' }, 'Aucune ligne de métré pour l’instant.'));
  };
  const ck = (l, get, set) => { const c = h('input', { type: 'checkbox', checked: get(), onchange: () => { set(c.checked); render(); } }); return h('label', { style: 'display:flex;align-items:center;font-size:14px;cursor:pointer' }, c, l); };
  const busy = async (b, f) => { try { await f(); } catch (e) { console.error(e); toast('Export impossible : ' + (e.message || e)); } };
  render();
  sheet('Récapitulatif du métré', [h('div', { style: 'margin-bottom:10px' }, segCtrl([['q', 'Quantités'], ['e', 'Écart marché'], ['a', 'Avancement'], ['c', 'Commande'], ['h', 'Main-d’œuvre']], view, v => { view = v; render(); })),
    h('div', { class: 'row', style: 'flex-wrap:wrap;gap:8px 18px;margin-bottom:12px' }, h('div', { style: 'min-width:260px' }, segCtrl([['all', 'Tous niveaux'], ['level', scopeLabel() + ' seul']], scope, v => { scope = v; render(); })),
    ck('Détail des lignes', () => lines, v => lines = v), ck('Ventilation par niveau', () => byLv, v => byLv = v)), box],
    [{ label: 'Copier (collage Excel)', cls: 'left', keep: true, onClick: () => { const R = recap(scope).filter(r => scope === 'all' || r.lines.length); const t = [['Chapitre', 'Code', 'Désignation', 'U', 'Quantité', 'PU HT', 'Montant HT'].join('\t'), ...R.map(r => [r.it.chap || '', r.it.code || '', r.it.name, r.it.unit || '', String(Math.round(r.tot * 1e3) / 1e3).replace('.', ','), num(r.it.pu) ? String(num(r.it.pu)).replace('.', ',') : '', num(r.it.pu) ? String(Math.round(r.amount * 100) / 100).replace('.', ',') : ''].join('\t'))].join('\n'); navigator.clipboard.writeText(t).then(() => toast('Tableau copié : collez-le dans Excel'), () => toast('Copie refusée par le navigateur')); } },
      { label: 'Retour DPGF', keep: true, onClick: dpgfReturn },
      { label: 'Excel', keep: true, onClick: () => busy(0, () => dl(xlsxBlob(scope), `Métré ${P.info.name} ${stamp()}.xlsx`)) },
      { label: 'PDF avec plans', keep: true, onClick: () => busy(0, async () => { toast('Préparation du PDF…', 8000); dl(await pdfBlob(scope, lines), `Métré ${P.info.name} ${stamp()}.pdf`); }) },
      { label: 'Fermer', cls: 'pri' }], { wide: true });
}
function xlsxBlob(scope = 'all') {
  const R = recap(scope).filter(r => scope === 'all' || r.lines.length), lv = levels().filter(L => R.some(r => r.by[L.id])), wb = XLSX.utils.book_new(), C = XLSX.utils.encode_col, rd = (v, d = 3) => Math.round(v * 10 ** d) / 10 ** d;
  const head = ['Chapitre', 'Code', 'Désignation', 'U', ...lv.map(L => L.name), 'Quantité', 'Pertes %', 'Quantité retenue', 'PU HT', 'Montant HT', 'dont qté hors marché', 'dont montant hors marché'], q = 4 + lv.length, r0 = 5;
  const aoa = [[`Métré — ${P.info.name}`], [`Édité le ${new Date().toLocaleDateString('fr-FR')} · ${scope === 'all' ? 'tous niveaux' : scopeLabel()}`], [], head];
  R.forEach((r, i) => { const n = r0 + i, d = decOf(r.it); aoa.push([r.it.chap || '', r.it.code || '', r.it.name, r.it.unit || '', ...lv.map(L => rd(r.by[L.id] || 0)), rd(r.raw), num(r.it.K), { t: 'n', v: rd(r.tot, Math.max(d, 2)), f: `ROUND(${C(q)}${n}*(1+${C(q + 1)}${n}/100),${Math.max(d, 2)})` }, num(r.it.pu) || '', { t: 'n', v: rd(r.amount, 2), f: `ROUND(${C(q + 2)}${n}*${C(q + 3)}${n},2)` }, r.hmq ? rd(r.totHM, Math.max(d, 2)) : '', r.hmq && num(r.it.pu) ? { t: 'n', v: rd(r.amountHM, 2), f: `ROUND(${C(q + 5)}${n}*${C(q + 3)}${n},2)` } : '']); });
  if (R.length) aoa.push([], ['', '', 'TOTAL HT', '', ...lv.map(() => ''), '', '', '', '', { t: 'n', v: rd(R.reduce((a, r) => a + r.amount, 0), 2), f: `SUM(${C(q + 4)}${r0}:${C(q + 4)}${r0 + R.length - 1})` }, '', { t: 'n', v: rd(R.reduce((a, r) => a + r.amountHM, 0), 2), f: `SUM(${C(q + 6)}${r0}:${C(q + 6)}${r0 + R.length - 1})` }]);
  const s1 = XLSX.utils.aoa_to_sheet(aoa); s1['!cols'] = [22, 9, 44, 6, ...lv.map(() => 10), 11, 9, 15, 11, 14, 18, 22].map(w => ({ wch: w })); XLSX.utils.book_append_sheet(wb, s1, 'Récapitulatif');
  const min = []; for (const r of R) for (const l of r.lines) { const m = l.m, v = vars(m, l.der || r.it, l.lv); min.push({ 'N°': m.no || '', Chapitre: r.it.chap || '', Code: r.it.code || '', Ouvrage: r.it.name, Niveau: l.g ? lvName(l.lv) : mLvLong(m), 'Bloc type': l.g ? `${l.g.name} × ${fnum(l.n)}` : '', Localisation: m.label || '', Saisie: TOOLS[m.tool], N: m.tool === 'man' ? '' : v.N, 'L (m)': m.tool === 'man' ? '' : rd(v.L), 'S (m²)': m.tool === 'man' ? '' : rd(v.S), 'P (m)': m.tool === 'man' ? '' : rd(v.P), 'H (m)': v.H || '', 'E (m)': v.E || '', Formule: l.der ? (l.lk.f || 'Q') : m.tool === 'man' ? String(m.expr ?? '') : fOf(r.it), 'Issu de': l.der ? l.der.name : '', Ouvertures: opTxt(m), Ajustement: m.adj || '', Coefficient: has(m.mult) ? num(m.mult) : 1, Déduction: m.neg ? 'oui' : '', 'Hors marché': l.hm ? 'oui' : '', Quantité: rd(l.q), Unité: r.it.unit || '' }); }
  const s2 = XLSX.utils.json_to_sheet(min.length ? min : [{ Ouvrage: 'Aucune ligne' }]); s2['!cols'] = [6, 22, 9, 36, 8, 16, 22, 10, 6, 9, 9, 9, 7, 7, 14, 22, 22, 16, 10, 9, 11, 11, 7].map(w => ({ wch: w })); XLSX.utils.book_append_sheet(wb, s2, 'Minute de métré');
  const loc = new Map(); for (const r of R) for (const l of r.lines) { const k = (l.m.label || '(sans localisation)') + '\u0001' + (l.g ? l.lv + '|' : mKey(l.m)) + '\u0001' + r.it.id; const e = loc.get(k) || { Localisation: l.m.label || '(sans localisation)', Niveau: l.g ? lvName(l.lv) : mLvLong(l.m), Chapitre: r.it.chap || '', Ouvrage: r.it.name, Quantité: 0, Unité: r.it.unit || '' }; e.Quantité = rd(e.Quantité + l.q); loc.set(k, e); }
  const s3 = XLSX.utils.json_to_sheet([...loc.values()].sort((a, b) => a.Localisation.localeCompare(b.Localisation, 'fr', { numeric: true })).concat(loc.size ? [] : [{ Localisation: 'Aucune ligne' }])); s3['!cols'] = [26, 8, 22, 40, 11, 7].map(w => ({ wch: w })); XLSX.utils.book_append_sheet(wb, s3, 'Par localisation');
  suiviSheets(wb, R);
  const ops = opTable(scope); if (ops.length) { const s4 = XLSX.utils.json_to_sheet(ops); s4['!cols'] = [26, 11, 11, 14, 38, 9, 18].map(w => ({ wch: w })); XLSX.utils.book_append_sheet(wb, s4, 'Ouvertures'); }
  const hs = levels().filter(L => num(L.hsd) > 0).reverse().map(L => { const v = lvVars(L.id); return { Niveau: L.name, 'Sous dalle (m)': v.HSD, 'Sous plafond (m)': num(L.hsp) || '', 'Dalle haute (m)': v.ED || '', 'Plénum (m)': v.PL || '', 'Hauteur d’étage (m)': v.HE }; });
  if (hs.length) { const s5 = XLSX.utils.json_to_sheet(hs); s5['!cols'] = [10, 14, 16, 15, 11, 19].map(w => ({ wch: w })); XLSX.utils.book_append_sheet(wb, s5, 'Hauteurs'); }
  return new Blob([XLSX.write(wb, { bookType: 'xlsx', type: 'array' })], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
function basePlan(levelId) { const cur = activePlan(V.lotId, levelId); if (cur && isCal(cur) && !isDet(cur)) return cur; for (const l of lots()) { if (l.detail) continue; const p = activePlan(l.id, levelId); if (p && isCal(p) && !isDet(p) && !p.vec) return p; } return null; }
async function snap(levelId, scope, ms) { // image du plan recadrée sur les tracés, avec les mesures dessinées
  const pl = scope ? activePlan(scope, levelId) : basePlan(levelId); if (!pl || !isCal(pl) || !ms.length) return null;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; const ext = (w, r = 0) => { const p = toPlanPt(pl, { X: w[0], Y: w[1] }); x0 = Math.min(x0, p.x - r); y0 = Math.min(y0, p.y - r); x1 = Math.max(x1, p.x + r); y1 = Math.max(y1, p.y + r); };
  for (const m of ms) { if (m.shape === 'circle' && m.pts.length > 1) ext(m.pts[0], dist(m.pts[0], m.pts[1]) * pl.ppm); else m.pts.forEach(w => ext(w)); }
  const pad = Math.max(x1 - x0, y1 - y0) * .1 + 45; x0 -= pad; y0 -= pad; x1 += pad; y1 += pad; const ar = 1.72; let w = x1 - x0, hh = y1 - y0; if (w / hh < ar) { const d = hh * ar - w; x0 -= d / 2; x1 += d / 2; } else { const d = w / ar - hh; y0 -= d / 2; y1 += d / 2; }
  x0 = Math.max(0, x0); y0 = Math.max(0, y0); x1 = Math.min(pl.w, x1); y1 = Math.min(pl.h, y1); w = x1 - x0; hh = y1 - y0; if (w < 5 || hh < 5) return null;
  const z = Math.min(2300 / w, 1500 / hh, 8), cv = h('canvas', { width: Math.round(w * z), height: Math.round(hh * z) }), c = cv.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, cv.width, cv.height);
  const page = await getPage(pl); await page.render({ canvasContext: c, viewport: page.getViewport({ scale: z, offsetX: -x0 * z, offsetY: -y0 * z }) }).promise;
  c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(0, 0, cv.width, cv.height); const zf = Math.max(1, cv.width / 1250), placed = [];
  for (const m of ms) { const it = itemById(m.itemId); if (it) drawM(c, m, it, wd => { const p = toPlanPt(pl, { X: wd[0], Y: wd[1] }); return { x: (p.x - x0) * z, y: (p.y - y0) * z }; }, { labels: true, z: zf, placed, ppu: pl.ppm * z }); }
  return { url: cv.toDataURL('image/jpeg', .84), w: cv.width, h: cv.height, plan: pl };
}
async function pdfBlob(scope = 'all', withLines = true) {
  const { jsPDF } = window.jspdf, doc = new jsPDF({ unit: 'mm', format: 'a4' }), M = 12, PH = 297, R = recap(scope).filter(r => scope === 'all' || r.lines.length); let y = M;
  const px = s => String(s ?? '').replace(/[  ]/g, ' ').replace(/−/g, '-').replace(/→/g, '=').replace(/[‘’]/g, '\'').replace(/œ/g, 'oe').replace(/Œ/g, 'OE');
  const anyPu = R.some(r => num(r.it.pu)), anyK = R.some(r => num(r.it.K));
  const cols = [['Code', 16, 'l'], ['Désignation', 186 - 16 - 11 - 22 - (anyK ? 34 : 0) - (anyPu ? 44 : 0), 'l'], ['U', 11, 'c'], ['Quantité', 22, 'r'], ...(anyK ? [['Pertes', 12, 'r'], ['Retenu', 22, 'r']] : []), ...(anyPu ? [['PU HT', 20, 'r'], ['Montant HT', 24, 'r']] : [])];
  const X = []; cols.reduce((a, c, i) => (X[i] = a, a + c[1]), M);
  const cell = (i, t, yy) => { const [, w, al] = cols[i]; t = px(t); if (al === 'r') doc.text(t, X[i] + w - 1.5, yy, { align: 'right' }); else if (al === 'c') doc.text(t, X[i] + w / 2, yy, { align: 'center' }); else doc.text(t, X[i] + 1.5, yy); };
  const thead = () => { doc.setFont('helvetica', 'bold'); doc.setFontSize(8); doc.setTextColor(94, 100, 112); cols.forEach((c, i) => cell(i, c[0], y + 4)); doc.setDrawColor(18); doc.setLineWidth(.4); doc.line(M, y + 5.6, 198, y + 5.6); y += 8; doc.setTextColor(18); };
  const need = hh => { if (y + hh > PH - M - 6) { doc.addPage('a4', 'portrait'); y = M; thead(); } };
  doc.setFont('helvetica', 'bold'); doc.setFontSize(17); doc.text(px('Métré — ' + P.info.name), M, y + 6); doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5); doc.setTextColor(94, 100, 112);
  doc.text(px(`Édité le ${new Date().toLocaleDateString('fr-FR')} · ${scope === 'all' ? 'tous niveaux' : scopeLabel()}${(META.author && META.author.name) ? ' · ' + META.author.name : ''}`), M, y + 12); doc.setTextColor(18); y += 18; thead();
  let chap = null, tot = 0;
  for (const r of R) {
    const it = r.it, ch = it.chap || 'Sans chapitre';
    if (ch !== chap) { chap = ch; need(14); doc.setFillColor(243, 244, 246); doc.rect(M, y, 186, 6.4, 'F'); doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.text(px(ch), M + 1.5, y + 4.4); const st = R.filter(x => (x.it.chap || 'Sans chapitre') === ch).reduce((a, x) => a + x.amount, 0); if (anyPu && st) doc.text(px(fmtEur(st)), 198 - 1.5, y + 4.4, { align: 'right' }); y += 8; }
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9); const nm = doc.splitTextToSize(px(it.name + (it.hm ? ' (hors marché)' : r.hmq ? ` (dont ${fqi(r.hmq, it)} hors marché)` : '')), cols[1][1] - 7), hh = nm.length * 4 + 2.2; need(hh);
    const c = /^#?([0-9a-f]{6})$/i.exec(it.color || ''); if (c) { const n = parseInt(c[1], 16); doc.setFillColor(n >> 16, (n >> 8) & 255, n & 255); doc.rect(X[1] + 1.5, y + 1.4, 2.6, 2.6, 'F'); }
    cell(0, it.code || '', y + 4); doc.text(nm, X[1] + 5.6, y + 4); cell(2, it.unit || '', y + 4); doc.setFont('helvetica', 'bold'); cell(3, fqi(r.raw, it), y + 4); doc.setFont('helvetica', 'normal'); let k = 4;
    if (anyK) { cell(k++, num(it.K) ? fq(num(it.K), 0) + ' %' : '', y + 4); cell(k++, fqi(r.tot, it), y + 4); } if (anyPu) { cell(k++, num(it.pu) ? fmtEur(num(it.pu)) : '', y + 4); cell(k++, num(it.pu) ? fmtEur(r.amount) : '', y + 4); }
    y += hh; tot += r.amount;
    if (withLines) { doc.setFontSize(7.6); doc.setTextColor(94, 100, 112); for (const l of r.lines) { need(3.8); doc.text(doc.splitTextToSize(px(`${l.m.no ? 'n°' + l.m.no + ' · ' : ''}${lineLv(l)}${l.m.label ? ' · ' + l.m.label : ''}${l.hm && !it.hm ? ' · hors marché' : ''} : ${lineTxt(l, it)}`), cols[1][1] + 6)[0], X[1] + 5.6, y + 2.6); cell(3, fqi(l.q, it), y + 2.6); y += 3.7; } doc.setTextColor(18); y += 1; }
    doc.setDrawColor(226, 228, 232); doc.setLineWidth(.15); doc.line(M, y, 198, y);
  }
  if (anyPu) { need(10); doc.setDrawColor(18); doc.setLineWidth(.4); doc.line(M, y + 1, 198, y + 1); doc.setFont('helvetica', 'bold'); doc.setFontSize(10.5); doc.text('Total HT', M + 1.5, y + 6.5); doc.text(px(fmtEur(tot)), 198 - 1.5, y + 6.5, { align: 'right' }); const thm = R.reduce((a, r) => a + r.amountHM, 0); if (thm) { y += 8; need(6); doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.text('dont hors marché', M + 1.5, y + 4.5); doc.text(px(fmtEur(thm)), 198 - 1.5, y + 4.5, { align: 'right' }); } }
  if (!R.length) { doc.setFont('helvetica', 'normal'); doc.setFontSize(10); doc.text('Aucune ligne de métré.', M, y + 5); }
  // plans annotés : une page paysage par niveau (et par plan de détail)
  const nos0 = S.nos; if (withLines) S.nos = true; // les repères du plan renvoient aux lignes du détail
  try {
  const groups = new Map(); for (const m of meas()) { if (m.tool === 'man' || (!m.levelId && !m.scope) || !inScope(m, scope) || !itemById(m.itemId)) continue; const k = mKey(m); (groups.get(k) || groups.set(k, []).get(k)).push(m); }
  for (const [k, ms] of [...groups].sort((a, b) => lvOrd(a[0].split('|')[0]) - lvOrd(b[0].split('|')[0]))) {
    const [lv, sc] = k.split('|'); let im = null; try { im = await snap(lv, sc, ms); } catch (e) { console.warn(e); } if (!im) continue;
    doc.addPage('a4', 'landscape'); const W = 297, H = 210; doc.setFont('helvetica', 'bold'); doc.setFontSize(13); doc.setTextColor(18); doc.text(px(sc ? scName(sc) + (im.plan.lv ? ' — ' + im.plan.lv : '') : lvName(lv)), M, M + 4);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(94, 100, 112); doc.text(px(`${P.info.name} · fond : ${(lotById(im.plan.lotId) || {}).name || ''} ind. ${im.plan.indice || '?'}`), W - M, M + 4, { align: 'right' }); doc.setTextColor(18);
    const by = new Map(); for (const m of ms) { const it = itemById(m.itemId); by.set(it.id, (by.get(it.id) || 0) + qty(m, it)); } const leg = [...by].map(([id, q]) => ({ it: itemById(id), q })).sort((a, b) => (a.it.chap || '').localeCompare(b.it.chap || '') || a.it.name.localeCompare(b.it.name));
    const lr = Math.ceil(leg.length / 3), lh = lr * 4.6 + 3, maxH = H - 2 * M - 9 - lh, iw0 = W - 2 * M, sc2 = Math.min(iw0 / im.w, maxH / im.h), iw = im.w * sc2, ih = im.h * sc2;
    doc.addImage(im.url, 'JPEG', M + (iw0 - iw) / 2, M + 8, iw, ih); doc.setDrawColor(200); doc.setLineWidth(.2); doc.rect(M + (iw0 - iw) / 2, M + 8, iw, ih);
    doc.setFontSize(8.5); leg.forEach((l, i) => { const cx = M + (i % 3) * (iw0 / 3), cy = M + 8 + ih + 5 + Math.floor(i / 3) * 4.6, c = /^#?([0-9a-f]{6})$/i.exec(l.it.color || ''); if (c) { const n = parseInt(c[1], 16); doc.setFillColor(n >> 16, (n >> 8) & 255, n & 255); doc.rect(cx, cy - 2.6, 3, 3, 'F'); }
      doc.setFont('helvetica', 'normal'); doc.text(doc.splitTextToSize(px(l.it.name), iw0 / 3 - 36)[0], cx + 4.5, cy); doc.setFont('helvetica', 'bold'); doc.text(px(fqi(l.q, l.it) + ' ' + (l.it.unit || '')), cx + iw0 / 3 - 6, cy, { align: 'right' }); });
  }
  } finally { S.nos = nos0; }
  const n = doc.getNumberOfPages(); for (let i = 1; i <= n; i++) { doc.setPage(i); const ps = doc.internal.pageSize; doc.setFont('helvetica', 'normal'); doc.setFontSize(7.5); doc.setTextColor(140); doc.text(`${i} / ${n}`, ps.getWidth() - M, ps.getHeight() - 6, { align: 'right' }); }
  return doc.output('blob');
}

/* ---------- écart marché / métré, commande de matériaux, main-d'œuvre ---------- */
const rdn = (v, d = 3) => Math.round(v * 10 ** d) / 10 ** d;
const HJ = 7; // heures par jour-homme
function ecartRows(R) {
  const out = [];
  for (const r of R) { const it = r.it, qm = has(it.qm) ? num(it.qm) : null, pu = num(it.pu); if (it.mat || (qm == null && !r.lines.length)) continue; const e = qm == null ? r.totM : r.totM - qm;
    out.push({ Chapitre: it.chap || '', Code: it.code || '', Désignation: it.name + (qm == null && Math.abs(r.totM) > 1e-9 ? ' (absent du marché)' : ''), U: it.unit || '', 'Qté marché': qm == null ? '' : qm, 'Qté métrée': rdn(r.totM), Écart: rdn(e), 'Écart %': qm ? rdn(e / qm * 100, 1) : '', 'PU HT': pu || '', 'Marché HT': pu && qm != null ? rdn(qm * pu, 2) : '', 'Métré HT': pu ? rdn(r.totM * pu, 2) : '', 'Écart HT': pu ? rdn(e * pu, 2) : '', 'Hors marché': Math.abs(r.hmq) > 1e-9 ? rdn(r.totHM) : '', 'Hors marché HT': Math.abs(r.hmq) > 1e-9 && pu ? rdn(r.amountHM, 2) : '' }); }
  return out;
}
function cmdRows(R, byLv) { // conversion en unités de commande, arrondie au conditionnement supérieur — par niveau pour l'approvisionnement
  const lv = byLv ? levels().filter(L => R.some(r => num(r.it.cq) > 0 && r.by[L.id])) : [], out = [];
  for (const r of R) { const it = r.it, cq = num(it.cq); if (!(cq > 0) || !r.lines.length) continue; const k = 1 + num(it.K) / 100, o = { Chapitre: it.chap || '', Désignation: it.name, U: it.unit || '', 'Quantité retenue': rdn(r.tot), Conditionnement: it.cu || `par ${fnum(cq)} ${it.unit || ''}` };
    for (const L of lv) o[L.name] = r.by[L.id] ? Math.ceil(r.by[L.id] * k / cq - 1e-9) : ''; o['À commander'] = byLv && lv.length ? lv.reduce((a, L) => a + (o[L.name] || 0), 0) + (r.by[''] ? Math.ceil(r.by[''] * k / cq - 1e-9) : 0) : r.cmd; out.push(o); }
  return out;
}
function hrsRows(R, byLv) {
  const lv = byLv ? levels().filter(L => R.some(r => num(r.it.tu) > 0 && r.by[L.id])) : [], out = [];
  for (const r of R) { const it = r.it, tu = num(it.tu); if (!(tu > 0) || !r.lines.length) continue; const k = 1 + num(it.K) / 100, o = { Chapitre: it.chap || '', Désignation: it.name, U: it.unit || '', Quantité: rdn(r.tot), 'Temps unitaire (h)': tu };
    for (const L of lv) o[L.name + ' (h)'] = r.by[L.id] ? rdn(r.by[L.id] * k * tu, 1) : ''; o.Heures = rdn(r.hrs, 1); o['Jours-homme'] = rdn(r.hrs / HJ, 1); out.push(o); }
  return out;
}
function objTable(rows, sums = [], omit = []) { // tableau HTML à partir de lignes { colonne: valeur }, avec chapitres et totaux des colonnes demandées
  if (!rows.length) return null; const cols = Object.keys(rows[0]).filter(c => c !== 'Chapitre' && !omit.includes(c)), isN = c => rows.some(r => typeof r[c] === 'number');
  const fmt = (c, v) => v === '' || v == null ? '' : typeof v !== 'number' ? v : / HT$/.test(c) ? fmtEur(v) : c === 'Écart %' ? (v > 0 ? '+' : '') + fq(v, 1) + ' %' : Number.isInteger(v) ? v.toLocaleString('fr-FR') : fq(v, Math.abs(v * 100 - Math.round(v * 100)) > 1e-6 ? 3 : 2);
  const tb = h('table', { class: 'mq-t' }, h('tr', null, cols.map(c => h('th', { class: isN(c) ? 'r' : '' }, c)))); let chap = null;
  for (const r of rows) { const ch = r.Chapitre || 'Sans chapitre'; if ('Chapitre' in r && ch !== chap) { chap = ch; tb.append(h('tr', { class: 'ch' }, h('td', { colspan: cols.length }, ch))); }
    tb.append(h('tr', null, cols.map(c => h('td', { class: isN(c) ? 'r' : '', style: (c === 'Écart' || c === 'Écart HT' || c === 'Écart %') && typeof r[c] === 'number' && Math.abs(r[c]) > 1e-9 ? `color:${r[c] > 0 ? 'var(--danger)' : '#2F9E44'};font-weight:650` : '' }, fmt(c, r[c]))))); }
  if (sums.length) tb.append(h('tr', { class: 'tt' }, cols.map((c, i) => h('td', { class: isN(c) ? 'r' : '' }, sums.includes(c) ? fmt(c, rdn(rows.reduce((a, r) => a + (typeof r[c] === 'number' ? r[c] : 0), 0), 2)) : i === 0 ? 'Total' : ''))));
  return tb;
}
const SUMS = { e: ['Marché HT', 'Métré HT', 'Écart HT', 'Hors marché HT'], c: [], h: ['Heures', 'Jours-homme'] };
function suiviSheets(wb, R) { // onglets Excel ajoutés quand il y a matière
  const add = (name, rows, w) => { if (!rows.length) return; const ws = XLSX.utils.json_to_sheet(rows); ws['!cols'] = Object.keys(rows[0]).map((c, i) => ({ wch: w[i] || 12 })); XLSX.utils.book_append_sheet(wb, ws, name); };
  if (R.some(r => has(r.it.qm))) add('Écart marché', ecartRows(R), [22, 9, 44, 6, 11, 11, 10, 9, 10, 13, 13, 13, 12, 15]);
  if (R.some(r => r.done)) add('Avancement', avRows(R, sits().slice(-1)[0]), [22, 9, 44, 6, 11, 11, 13, 10, 13, 13, 14, 11, 13, 13]);
  add('Commande', cmdRows(R, true), [22, 40, 6, 15, 24]); add('Main-d’œuvre', hrsRows(R, true), [22, 40, 6, 11, 16]);
}

/* ---------- avancement et situations de travaux ---------- */
const AV_COL = v => v >= 100 ? '#2F9E44' : v > 0 ? '#F08C00' : '#868E96';
const sits = () => mqx('sit').sort((a, b) => (a.date || '').localeCompare(b.date || '') || (a.u || 0) - (b.u || 0));
function setAv(ms, v) { v = Math.max(0, Math.min(100, Math.round(num(v)))); for (const m of ms) setM(m.id, a => { if (v > 0) a.av = v; else delete a.av; }); if (!S.avView) { S.avView = true; toast('Vue avancement : vert = fait, orange = en cours, gris = à faire (clic droit dans le vide pour la quitter)'); } refresh(); }
function avMenu(ms) { const cur = ms.length === 1 ? num(ms[0].av) : -1; return [...[0, 25, 50, 75, 100].map(v => ({ label: v + ' %' + (v === 100 ? ' — terminé' : v === 0 ? ' — à faire' : ''), on: cur === v, f: () => setAv(ms, v) })), { label: 'Autre pourcentage…', f: () => ask('Avancement', 'Pourcentage réalisé (0 à 100)', String(cur > 0 ? cur : 50), 'number').then(v => { if (v != null && v !== '') setAv(ms, v); }) }]; }
function avRows(R, sit) { // sit : dernière situation figée, pour le cumul précédent et la période
  const out = [];
  for (const r of R) { const it = r.it; if (!r.lines.length || it.mat) continue; const pu = num(it.pu), prev = sit ? num((sit.q || {})[it.id]) : 0, o = { Chapitre: it.chap || '', Code: it.code || '', Désignation: it.name, U: it.unit || '', Quantité: rdn(r.tot), Réalisé: rdn(r.done), 'Avancement %': r.tot ? rdn(r.done / r.tot * 100, 1) : '', 'PU HT': pu || '', 'Montant HT': pu ? rdn(r.amount, 2) : '', 'Réalisé HT': pu ? rdn(r.done * pu, 2) : '' };
    if (sit) { o['Cumul précédent'] = rdn(prev); o['Période'] = rdn(r.done - prev); o['Précédent HT'] = pu ? rdn(prev * pu, 2) : ''; o['Période HT'] = pu ? rdn((r.done - prev) * pu, 2) : ''; } out.push(o); }
  return out;
}
function sitFreeze(after) {
  const R = recap('all'), n = sits().length + 1, d = new Date(), def = `Situation n° ${n} — ${d.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}`;
  ask('Figer la situation', 'Nom de la situation', def).then(v => { if (!v) return; const q = {}; let tot = 0; for (const r of R) if (r.done) { q[r.it.id] = rdn(r.done, 4); tot += r.done * num(r.it.pu); }
    xPut({ id: uid(), k: 'sit', name: v, date: stamp(), q, tot: rdn(tot, 2) }); toast('Situation figée : la prochaine période repart de ce cumul'); if (after) after(); });
}
function sitsSheet(after) {
  const ss = sits(); if (!ss.length) return toast('Aucune situation figée pour l’instant');
  const sh = sheet('Situations figées', ss.map(s => h('div', { class: 'mq-lay' }, h('b', { style: 'flex:1' }, s.name), h('span', { class: 'muted', style: 'white-space:nowrap' }, `${(s.date || '').split('-').reverse().join('/')} · ${fmtEur(num(s.tot))} cumulés`), h('button', { class: 'mq-mini', title: 'Supprimer cette situation', onclick: () => { removeItem('mqx', s.id); sh.close(); if (sits().length) sitsSheet(after); if (after) after(); } }, ic('trash')))), [{ label: 'Fermer', cls: 'pri' }]);
}
function avTable(R) {
  const last = sits().slice(-1)[0], rows = avRows(R, last); if (!rows.length) return null;
  const totM = rows.reduce((a, r) => a + (r['Montant HT'] || 0), 0), totD = rows.reduce((a, r) => a + (r['Réalisé HT'] || 0), 0);
  const head = h('p', { style: 'margin:0 0 10px;font-size:15px' }, totM ? h('b', null, `${fq(totD / totM * 100, 1)} % réalisé`) : h('b', null, 'Avancement'), totM ? ` — ${fmtEur(totD)} sur ${fmtEur(totM)}` : ' (renseignez les prix pour un avancement financier)', last ? h('span', { class: 'muted' }, ` · période depuis « ${last.name} »`) : null);
  return h('div', null, head, objTable(rows, ['Montant HT', 'Réalisé HT', 'Précédent HT', 'Période HT'], ['PU HT', 'Cumul précédent', 'Précédent HT'].concat(last ? [] : [])));
}

/* ---------- variantes et versions figées ---------- */
const varsX = () => mqx('var').sort(byOrd);
const varOf = it => it && it.va ? xById(it.va) : null;
const varOff = it => { const v = varOf(it); return !!v && !v.on; }; // ouvrage d'une variante non retenue : ni compté ni affiché
function varAmounts() { const R = recap('all', { allVar: true }), by = new Map(); for (const r of R) { const k = varOf(r.it) ? r.it.va : ''; by.set(k, (by.get(k) || 0) + r.amount); } return by; }
function varItemsSheet(v, after) {
  const its = items(), on = new Set(its.filter(i => i.va === v.id).map(i => i.id)); let chap = null; const body = [h('p', { class: 'muted', style: 'margin:0 0 8px;font-size:13.5px;line-height:1.45' }, 'Cochez les ouvrages propres à cette variante. Un ouvrage n’appartient qu’à une variante ; non coché, il reste dans la base commune.')];
  for (const it of its) { const ch = it.chap || 'Sans chapitre'; if (ch !== chap) { chap = ch; body.push(h('div', { class: 'sec' }, ch)); } const o = varOf(it), c = h('input', { type: 'checkbox', checked: on.has(it.id), onchange: () => c.checked ? on.add(it.id) : on.delete(it.id) });
    body.push(h('label', { style: 'display:flex;align-items:center;gap:8px;padding:5px 2px;cursor:pointer' }, c, h('i', { class: 'sw', style: `background:${it.color}` }), h('span', { style: 'flex:1' }, it.name), o && o.id !== v.id ? h('span', { class: 'muted', style: 'font-size:12.5px' }, o.name) : null)); }
  sheet('Ouvrages de « ' + v.name + ' »', body, [{ label: 'Annuler' }, { label: 'Enregistrer', cls: 'pri', onClick: () => { for (const it of its) { const w = on.has(it.id); if (w && it.va !== v.id) upsert('mqi', { ...it, va: v.id }); else if (!w && it.va === v.id) { const c = { ...it }; delete c.va; upsert('mqi', c); } } refresh(); if (after) after(); } }]);
}
function variantsSheet() {
  const box = h('div'), render = () => {
    const vs = varsX(), am = varAmounts(), base = am.get('') || 0, anyPu = [...am.values()].some(v => v);
    const tb = h('table', { class: 'mq-t' }, h('tr', null, h('th', null, 'Comptée'), h('th', null, 'Variante'), h('th', { class: 'r' }, 'Ouvrages'), h('th', { class: 'r' }, 'Montant HT'), h('th', { class: 'r' }, 'Total avec la base'), h('th', null, '')));
    tb.append(h('tr', null, h('td', null, ''), h('td', null, h('b', null, 'Base commune')), h('td', { class: 'r' }, String(items().filter(i => !varOf(i)).length)), h('td', { class: 'r' }, fmtEur(base)), h('td', { class: 'r' }, ''), h('td', null, '')));
    for (const v of vs) { const c = h('input', { type: 'checkbox', checked: !!v.on, onchange: () => { xPut({ ...v, on: c.checked }); render(); refresh(); } }), n = items().filter(i => i.va === v.id).length, a = am.get(v.id) || 0;
      tb.append(h('tr', null, h('td', null, c), h('td', null, h('b', { style: 'cursor:pointer', title: 'Renommer', onclick: async () => { const nv = await ask('Renommer la variante', 'Nom', v.name); if (nv) { xPut({ ...v, name: nv }); render(); } } }, v.name)), h('td', { class: 'r' }, String(n)), h('td', { class: 'r' }, fmtEur(a)), h('td', { class: 'r' }, fmtEur(base + a)),
        h('td', { class: 'r', style: 'white-space:nowrap' }, h('button', { class: 'mq-mini', title: 'Choisir les ouvrages', onclick: () => varItemsSheet(v, render) }, ic('list')), h('button', { class: 'mq-mini', title: 'Supprimer la variante (ses ouvrages reviennent dans la base)', onclick: () => { for (const it of items().filter(i => i.va === v.id)) { const k = { ...it }; delete k.va; upsert('mqi', k); } removeItem('mqx', v.id); render(); refresh(); } }, ic('trash'))))); }
    const act = vs.filter(v => v.on).reduce((a, v) => a + (am.get(v.id) || 0), 0);
    tb.append(h('tr', { class: 'tt' }, h('td', { colspan: 4 }, 'Total retenu (base + variantes comptées)'), h('td', { class: 'r' }, fmtEur(base + act)), h('td', null, '')));
    box.replaceChildren(h('p', { class: 'muted', style: 'margin:0 0 10px;font-size:13.5px;line-height:1.45' }, 'Une variante regroupe des ouvrages qui remplacent ou complètent la base (ex. sol souple ou carrelage). Décochée, elle n’est ni comptée ni affichée : le récapitulatif et les exports suivent.' + (anyPu ? '' : ' Renseignez les prix pour comparer les montants.')), tb);
  };
  render();
  sheet('Variantes', box, [{ label: 'Nouvelle variante', cls: 'left', keep: true, onClick: async () => { const n = await ask('Nouvelle variante', 'Nom de la variante', 'Variante ' + (varsX().length + 1)); if (!n) return; const v = { id: uid(), k: 'var', name: n, on: true, ord: varsX().length }; xPut(v); render(); varItemsSheet(v, render); } }, { label: 'Fermer', cls: 'pri' }], { wide: true });
}
/* versions figées : photographie des quantités, pour mesurer ce qui a bougé depuis */
const versX = () => mqx('ver').sort((a, b) => (a.u || 0) - (b.u || 0));
function verFreeze(after) {
  const R = recap('all').filter(r => r.lines.length); if (!R.length) return toast('Rien à figer : aucun métré');
  ask('Figer une version', 'Nom de la version', `Métré du ${new Date().toLocaleDateString('fr-FR')}`).then(v => { if (!v) return; xPut({ id: uid(), k: 'ver', name: v, date: stamp(), tot: rdn(R.reduce((a, r) => a + r.amount, 0), 2), rows: R.map(r => ({ id: r.it.id, code: r.it.code || '', name: r.it.name, unit: r.it.unit || '', q: rdn(r.tot, 4), pu: num(r.it.pu) })) }); toast('Version figée'); if (after) after(); });
}
function verRows(v) {
  const R = recap('all'), cur = new Map(R.map(r => [r.it.id, r])), seen = new Set(), out = [];
  for (const o of v.rows || []) { seen.add(o.id); const r = cur.get(o.id), q = r ? r.tot : 0, pu = r ? num(r.it.pu) : num(o.pu), e = q - num(o.q); out.push({ Code: r ? r.it.code || '' : o.code, Désignation: (r ? r.it.name : o.name) + (r ? '' : ' (ouvrage supprimé)'), U: r ? r.it.unit || '' : o.unit, 'Version figée': num(o.q), Actuel: rdn(q), Écart: rdn(e), 'Écart %': num(o.q) ? rdn(e / num(o.q) * 100, 1) : '', 'Écart HT': pu ? rdn(e * pu, 2) : '' }); }
  for (const r of R) if (!seen.has(r.it.id) && r.lines.length) out.push({ Code: r.it.code || '', Désignation: r.it.name + ' (nouveau)', U: r.it.unit || '', 'Version figée': '', Actuel: rdn(r.tot), Écart: rdn(r.tot), 'Écart %': '', 'Écart HT': num(r.it.pu) ? rdn(r.amount, 2) : '' });
  return out;
}
function versionsSheet() {
  const box = h('div'); let cur = null;
  const render = () => { const vs = versX(); if (cur && !vs.includes(cur)) cur = null;
    if (cur) { const rows = verRows(cur), ch = rows.filter(r => Math.abs(r.Écart) > 1e-6); return box.replaceChildren(h('p', { style: 'margin:0 0 10px' }, h('button', { class: 'btn', style: 'margin-right:10px', onclick: () => { cur = null; render(); } }, 'Retour'), h('b', null, cur.name), h('span', { class: 'muted' }, ` · ${ch.length} ouvrage${ch.length > 1 ? 's ont' : ' a'} bougé depuis`)), objTable(rows, ['Écart HT']) || h('p', { class: 'muted' }, 'Version vide.')); }
    box.replaceChildren(h('p', { class: 'muted', style: 'margin:0 0 10px;font-size:13.5px;line-height:1.45' }, 'Une version figée garde les quantités et les prix du moment (avant une mise à jour de plans, une remise d’offre, un avenant). Cliquez une version pour voir ce qui a bougé depuis.'),
      ...(vs.length ? vs.slice().reverse().map(v => h('div', { class: 'mq-lay', style: 'cursor:pointer' }, h('b', { style: 'flex:1', onclick: () => { cur = v; render(); } }, v.name), h('span', { class: 'muted', style: 'white-space:nowrap' }, `${(v.date || '').split('-').reverse().join('/')} · ${(v.rows || []).length} ouvrages · ${fmtEur(num(v.tot))}`), h('button', { class: 'mq-mini', title: 'Supprimer', onclick: () => { removeItem('mqx', v.id); render(); } }, ic('trash')))) : [h('p', null, 'Aucune version figée pour l’instant.')])); };
  render();
  sheet('Versions figées', box, [{ label: 'Copie complète (fichier)', cls: 'left', keep: true, onClick: metreExport }, { label: 'Restaurer un fichier', cls: 'left', keep: true, onClick: () => metreImport(render) }, { label: 'Figer maintenant', keep: true, onClick: () => verFreeze(render) }, { label: 'Fermer', cls: 'pri' }], { wide: true });
}
/* copie complète du métré (tracés compris) dans un fichier, et restauration */
function metreExport() { const o = { app: 'plans-chantier-metre', v: 1, projet: P.info.name, date: new Date().toISOString(), levels: levels().map(L => ({ id: L.id, name: L.name, hsd: L.hsd, hsp: L.hsp, ed: L.ed })), mqi: P.mqi || [], mqm: P.mqm || [], mqx: P.mqx || [] }; dl(new Blob([JSON.stringify(o)], { type: 'application/json' }), `Métré ${P.info.name} ${stamp()}.json`); }
function metreImport(after) {
  const inp = h('input', { type: 'file', accept: '.json,application/json', style: 'display:none', onchange: async () => { const f = inp.files[0]; inp.remove(); if (!f) return; let o; try { o = JSON.parse(await f.text()); } catch (e) { return toast('Fichier illisible'); }
    if (!o || o.app !== 'plans-chantier-metre' || !Array.isArray(o.mqi) || !Array.isArray(o.mqm)) return toast('Ce fichier n’est pas une copie de métré');
    confirmBox('Restaurer le métré', `Remplacer le métré actuel (${(P.mqi || []).length} ouvrages, ${(P.mqm || []).length} tracés) par la copie du ${new Date(o.date).toLocaleDateString('fr-FR')} (${o.mqi.length} ouvrages, ${o.mqm.length} tracés) ? Figez d’abord une copie du métré actuel si vous voulez pouvoir y revenir.`, 'Remplacer', () => {
      for (const c of ['mqi', 'mqm', 'mqx']) { const keep = new Set((o[c] || []).map(x => x.id)); for (const x of [...(P[c] || [])]) if (!keep.has(x.id)) removeItem(c, x.id); for (const x of o[c] || []) { delete P.del[x.id]; upsert(c, { ...x }); } }
      for (const l of o.levels || []) { const L = levelById(l.id); if (L && (l.hsd != null || l.hsp != null || l.ed != null)) upsert('levels', { ...L, hsd: l.hsd, hsp: l.hsp, ed: l.ed }); }
      S.sel = null; S.multi.clear(); refresh(); toast('Métré restauré'); if (after) after(); }, true); } });
  document.body.append(inp); inp.click();
}

/* ---------- contrôles automatiques du métré ---------- */
function polyOf(m) { const p = m.pts || []; if (m.shape === 'circle' && p.length > 1) { const r = dist(p[0], p[1]), o = []; for (let i = 0; i < 24; i++) o.push([p[0][0] + r * Math.cos(i * Math.PI / 12), p[0][1] + r * Math.sin(i * Math.PI / 12)]); return o; } return p; }
const inPolyW = (x, y, p) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
const segX = (a, b, c, d) => { const o = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]), e = 1e-7; return o(a, b, c) * o(a, b, d) < -e && o(c, d, a) * o(c, d, b) < -e; };
function selfX(p) { const n = p.length; for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) { if (i === 0 && j === n - 1) continue; if (segX(p[i], p[(i + 1) % n], p[j], p[(j + 1) % n])) return true; } return false; }
function overlap(a, b) { // deux contours se recouvrent : arêtes qui se croisent, ou l'un dans l'autre
  const bb = p => [Math.min(...p.map(q => q[0])), Math.min(...p.map(q => q[1])), Math.max(...p.map(q => q[0])), Math.max(...p.map(q => q[1]))], A = bb(a), B = bb(b); if (A[2] <= B[0] + .02 || B[2] <= A[0] + .02 || A[3] <= B[1] + .02 || B[3] <= A[1] + .02) return false;
  for (let i = 0; i < a.length; i++) for (let j = 0; j < b.length; j++) if (segX(a[i], a[(i + 1) % a.length], b[j], b[(j + 1) % b.length])) return true;
  const cen = p => [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length], ca = cen(a), cb = cen(b); return inPolyW(ca[0], ca[1], b) || inPolyW(cb[0], cb[1], a);
}
function checks() {
  const G = [], grp = (sev, title, hint) => { const g = { sev, title, hint, rows: [] }; G.push(g); return g; }, R = recap('all'), HV = ['H', 'HSD', 'HSP', 'PL', 'HE'], lbl = m => `${mLvLong(m)}${m.no ? ' · n°' + m.no : ''}${m.label ? ' · ' + m.label : ''}`;
  const ms = meas().filter(m => { const it = itemById(m.itemId); return it && !varOff(it); });
  const g0 = grp(2, 'Tracés à revoir après une mise à jour de plan', 'Le plan a changé à cet endroit entre deux indices. Corrigez le tracé, puis clic droit › Marquer comme revu.'); for (const m of ms) if (m.rv) g0.rows.push({ t: `${itemById(m.itemId).name} — ${lbl(m)}`, m });
  const g1 = grp(2, 'Hauteur manquante', 'La formule utilise une hauteur qui vaut zéro : renseignez la coupe du niveau ou la hauteur de l’ouvrage.');
  for (const m of ms) { const it = itemById(m.itemId); if (m.tool === 'man' || !usesAny(it.formula, HV)) continue; const lids = grpOf(m) && !m.scope ? grpN(grpOf(m)).map(x => x[0]) : [m.levelId]; for (const lid of lids) { const v = vars(m, it, lid); if (usedVars(it.formula).some(k => HV.includes(k) && !(num(v[k]) > 0))) { g1.rows.push({ t: `${it.name} — ${grpOf(m) && !m.scope ? lvName(lid) + ' · ' : ''}${lbl(m)}`, m }); break; } } }
  const g2 = grp(2, 'Quantité nulle ou négative', 'Tracé trop court, ou déductions supérieures au tracé.');
  for (const m of ms) { const it = itemById(m.itemId); if (m.neg || m.tool === 'man') continue; const q = qty(m, it); if (!(q > 1e-6)) g2.rows.push({ t: `${it.name} — ${lbl(m)} : ${fqi(q, it)} ${it.unit || ''}`, m }); }
  const g3 = grp(2, 'Tracés en double', 'Même ouvrage, même tracé : la quantité est comptée deux fois.'), seen = new Map();
  for (const m of ms) { if (m.tool === 'man') continue; const k = m.itemId + '|' + mKey(m) + '|' + JSON.stringify(m.pts); if (seen.has(k)) g3.rows.push({ t: `${itemById(m.itemId).name} — ${lbl(m)} (identique au n°${seen.get(k).no || '?'})`, m }); else seen.set(k, m); }
  const g4 = grp(1, 'Surfaces qui se chevauchent', 'Deux surfaces du même ouvrage se recouvrent : la partie commune est comptée deux fois.'), areas = ms.filter(m => m.tool === 'area' && !m.neg && (m.pts || []).length > 1);
  for (let i = 0; i < areas.length; i++) for (let j = i + 1; j < areas.length; j++) { const a = areas[i], b = areas[j]; if (a.itemId !== b.itemId || mKey(a) !== mKey(b)) continue; const pa = a.shape === 'rect' && a.pts.length === 2 ? [a.pts[0], [a.pts[1][0], a.pts[0][1]], a.pts[1], [a.pts[0][0], a.pts[1][1]]] : polyOf(a), pb = b.shape === 'rect' && b.pts.length === 2 ? [b.pts[0], [b.pts[1][0], b.pts[0][1]], b.pts[1], [b.pts[0][0], b.pts[1][1]]] : polyOf(b); if (pa.length > 2 && pb.length > 2 && overlap(pa, pb)) g4.rows.push({ t: `${itemById(a.itemId).name} — ${lbl(a)} et ${lbl(b)}`, m: b }); }
  const g5 = grp(1, 'Contours qui se recoupent', 'Le contour se croise lui-même : la surface calculée est fausse.');
  for (const m of areas) if (m.shape !== 'circle' && m.pts.length > 3 && selfX(m.pts)) g5.rows.push({ t: `${itemById(m.itemId).name} — ${lbl(m)}`, m });
  const g6 = grp(1, 'Unité et formule incohérentes', 'Ouvrage au m² tracé en linéaire sans hauteur, ou au mètre tracé en surface.');
  for (const it of items()) { if (varOff(it)) continue; const u = noAcc(it.unit || '').replace(/\s/g, ''), f = it.formula || ''; if (/^m(2|²)$/.test(u) && it.tool === 'len' && !usesAny(f, HV.concat(['S', 'E', 'DV', 'DH', 'LV', 'LT']))) g6.rows.push({ t: `${it.name} : au m², mais la formule « ${f || 'L'} » ne multiplie par aucune hauteur`, it }); else if (/^(ml|m|mlin)$/.test(u) && it.tool === 'area' && !usesAny(f, ['P', 'L'])) g6.rows.push({ t: `${it.name} : au mètre, mais tracé en surface avec la formule « ${f || 'S'} »`, it }); }
  const g7 = grp(1, 'Écart de plus de 10 % avec le marché', 'Quantité métrée très différente de la quantité du marché.');
  for (const r of R) { const qm = num(r.it.qm); if (!has(r.it.qm) || !(qm > 0) || !r.lines.length || varOff(r.it)) continue; const e = (r.totM - qm) / qm * 100; if (Math.abs(e) > 10) g7.rows.push({ t: `${r.it.name} : ${fqi(r.totM, r.it)} métré pour ${fqi(qm, r.it)} au marché (${e > 0 ? '+' : ''}${fq(e, 0)} %)`, it: r.it }); }
  const g8 = grp(1, 'Au marché mais pas métré', 'Ouvrage présent dans la DPGF, sans aucun tracé.');
  for (const r of R) if (has(r.it.qm) && num(r.it.qm) > 0 && !r.lines.length && !r.it.mat && !varOff(r.it)) g8.rows.push({ t: `${r.it.name} : ${fqi(num(r.it.qm), r.it)} ${r.it.unit || ''} au marché`, it: r.it });
  const g9 = grp(1, 'Surface différente de celle écrite sur le plan', 'Écart de plus de 3 % entre le contour tracé et la surface lue dans le local.');
  for (const m of ms) { if (!has(m.sp) || m.tool !== 'area') continue; const s = geo(m).S, sp = num(m.sp); if (sp > 0 && Math.abs(s - sp) > Math.max(.5, .03 * sp)) g9.rows.push({ t: `${m.label || itemById(m.itemId).name} — ${mLvLong(m)} : ${fq(s)} m² tracés, ${fq(sp)} m² sur le plan`, m }); }
  const g10 = grp(1, 'Sans prix unitaire', 'Ouvrages métrés sans prix : le montant est incomplet.');
  if (R.some(r => num(r.it.pu))) for (const r of R) if (r.lines.length && Math.abs(r.tot) > 1e-9 && !num(r.it.pu) && !r.it.mat && !varOff(r.it)) g10.rows.push({ t: `${r.it.name} : ${fqi(r.tot, r.it)} ${r.it.unit || ''}`, it: r.it });
  const g11 = grp(0, 'Niveau peut-être oublié', 'L’ouvrage est métré aux niveaux voisins mais pas à celui-ci.');
  for (const r of R) { if (varOff(r.it)) continue; const lv = Object.keys(r.by).filter(id => id && levelById(id)), ords = lv.map(lvOrd); if (lv.length < 2) continue; const lo = Math.min(...ords), hi = Math.max(...ords); for (const L of levels()) if (L.ord > lo && L.ord < hi && !r.by[L.id] && levelsWithPlan().some(x => x.id === L.id)) g11.rows.push({ t: `${r.it.name} : rien au ${L.name}`, it: r.it, lv: L.id }); }
  const g12 = grp(0, 'Tracés masqués mais comptés', 'Ces ouvrages sont masqués à l’écran (calque ou ouvrage) : ils restent dans les quantités.'), hid = new Map();
  for (const m of ms) { const it = itemById(m.itemId); if (itemOff(it)) hid.set(it, (hid.get(it) || 0) + 1); } for (const [it, n] of hid) g12.rows.push({ t: `${it.name} : ${n} tracé${n > 1 ? 's' : ''}`, it });
  const g13 = grp(0, 'Ouvrages en double', 'Deux ouvrages portent le même nom et la même unité.'), nm = new Map();
  for (const it of items()) { const k = noAcc(it.name) + '|' + noAcc(it.unit || '') + '|' + (it.chap || ''); if (nm.has(k)) g13.rows.push({ t: `${it.name} (${it.chap || 'sans chapitre'})`, it }); else nm.set(k, it); }
  return G.filter(g => g.rows.length);
}
function checksSheet() {
  const G = checks(), n2 = G.filter(g => g.sev === 2).reduce((a, g) => a + g.rows.length, 0), n1 = G.filter(g => g.sev === 1).reduce((a, g) => a + g.rows.length, 0), n0 = G.filter(g => g.sev === 0).reduce((a, g) => a + g.rows.length, 0), COL = ['#868E96', '#F08C00', 'var(--danger)'];
  const go = r => { closeAllSheets(); if (r.m) { const m = meas().find(x => x.id === r.m.id); if (!m) return; S.itemId = m.itemId; S.sel = m.id; S.multi.clear(); S.hidden.delete(m.itemId); if (m.tool !== 'man') focusM(m); refresh(); } else if (r.it) { S.itemId = r.it.id; if (r.lv) gotoLevel(r.lv, true); refresh(); if (!r.lv) itemSheet(itemById(r.it.id)); } };
  const body = G.length ? [h('p', { style: 'margin:0 0 12px;font-size:15px' }, h('b', { style: `color:${n2 ? 'var(--danger)' : '#2F9E44'}` }, n2 ? `${n2} erreur${n2 > 1 ? 's' : ''} à corriger` : 'Aucune erreur bloquante'), ` · ${n1} point${n1 > 1 ? 's' : ''} à vérifier · ${n0} remarque${n0 > 1 ? 's' : ''}`),
    ...G.sort((a, b) => b.sev - a.sev).flatMap(g => [h('div', { class: 'sec', style: `display:flex;align-items:center;gap:8px` }, h('i', { style: `width:10px;height:10px;border-radius:50%;background:${COL[g.sev]};display:inline-block` }), `${g.title} (${g.rows.length})`), h('p', { class: 'muted', style: 'margin:0 0 4px;font-size:13px' }, g.hint),
      ...g.rows.slice(0, 40).map(r => h('button', { class: 'list-btn', style: 'padding:9px 10px', onclick: () => go(r) }, h('span', null, r.t), ic('chev', 'chev'))), g.rows.length > 40 ? h('p', { class: 'muted', style: 'margin:4px 0' }, `… et ${g.rows.length - 40} autres`) : null])]
    : [h('p', { style: 'margin:0;line-height:1.5' }, h('b', { style: 'color:#2F9E44' }, 'Aucune anomalie détectée. '), 'Hauteurs, doublons, chevauchements, unités, écarts avec le marché, prix, niveaux oubliés : tout est cohérent.')];
  sheet('Contrôles du métré', body, [{ label: 'Fermer', cls: 'pri' }], { wide: true });
}

/* ---------- nomenclature des réseaux vectorisés (CFO, CFA, SSI…) : quantités par niveau, sans rien tracer ---------- */
async function vecLoad(pl) { for (let i = 0; i < 100; i++) { const e = vecData(pl); if (e) return e.D; const st = VEC.get(pl.vec); if (st && st.st === 'err') return null; await new Promise(r => setTimeout(r, 150)); } return null; }
async function vecNomen() {
  const out = new Map(), lv = [];
  for (const L of levels()) for (const l of lots()) { const pl = activePlan(l.id, L.id); if (!pl || !pl.vec || !isCal(pl)) continue; const D = await vecLoad(pl); if (!D) continue; if (!lv.includes(L)) lv.push(L);
    for (const o of D.org) { const g = D.leg[o.l], sys = D.sysById[g.sys] || { name: g.sys, color: '#495057' }, k = noAcc(sys.name + '|' + g.text); let e = out.get(k); /* clé sans casse ni accents, comme celle de l'ouvrage créé */ if (!e) out.set(k, e = { sys: sys.name, color: sys.color, text: g.text, by: {}, pts: {}, tot: 0 });
      e.by[L.id] = (e.by[L.id] || 0) + 1; (e.pts[L.id] = e.pts[L.id] || []).push([r4(o.x / 100), r4(o.y / 100)]); e.tot++; } } // organes en centimètres dans le repère du chantier
  return { rows: [...out.values()].sort((a, b) => a.sys.localeCompare(b.sys, 'fr') || a.text.localeCompare(b.text, 'fr', { numeric: true })), lv };
}
function nomenToMetre(N) { // un ouvrage de comptage par organe, un groupe de points par niveau ; relancer remplace les comptages précédents
  let ni = 0, nm = 0;
  for (const r of N.rows) { const key = noAcc(r.sys + '|' + r.text); let it = (P.mqi || []).find(i => noAcc((i.chap || '') + '|' + i.name) === key);
    if (!it) { addItems([{ chap: r.sys, name: r.text, unit: 'U', tool: 'count', formula: 'N', color: r.color, sz: '4.5' }]); it = (P.mqi || []).find(i => noAcc((i.chap || '') + '|' + i.name) === key); ni++; } if (!it) continue;
    for (const L of N.lv) { for (const m of meas().filter(m => m.itemId === it.id && m.levelId === L.id && m.auto === 'vec')) put(null, m); if (r.pts[L.id]) { put({ id: uid(), itemId: it.id, levelId: L.id, scope: '', tool: 'count', shape: 'pt', pts: r.pts[L.id], label: '', auto: 'vec' }, null); nm++; } } }
  return [ni, nm];
}
function nomenXlsx(N) {
  const rows = N.rows.map(r => { const o = { Système: r.sys, Désignation: r.text }; for (const L of N.lv) o[L.name] = r.by[L.id] || ''; o.Total = r.tot; return o; }), wb = XLSX.utils.book_new(), ws = XLSX.utils.json_to_sheet(rows); ws['!cols'] = [30, 46, ...N.lv.map(() => 8), 9].map(w => ({ wch: w })); XLSX.utils.book_append_sheet(wb, ws, 'Nomenclature');
  return new Blob([XLSX.write(wb, { bookType: 'xlsx', type: 'array' })], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
async function nomenSheet() {
  if (!P.plans.some(p => p.vec && !p.archived)) return toast('Aucun plan de réseaux vectorisés sur ce chantier');
  const box = h('div', null, h('p', { class: 'muted' }, 'Lecture des réseaux vectorisés…')); let N = null;
  sheet('Nomenclature des réseaux vectorisés', [h('p', { class: 'muted', style: 'margin:0 0 10px;line-height:1.45;font-size:13.5px' }, 'Organes des plans de réseaux déjà vectorisés (courants forts, courants faibles, appel malade, SSI), comptés par niveau. « Verser dans le métré » crée un ouvrage de comptage par organe, avec ses points sur chaque niveau.'), box],
    [{ label: 'Excel', cls: 'left', keep: true, onClick: () => N && dl(nomenXlsx(N), `Nomenclature réseaux ${P.info.name} ${stamp()}.xlsx`) },
      { label: 'Verser dans le métré', keep: true, onClick: () => { if (!N || !N.rows.length) return; confirmBox('Verser dans le métré', `Créer ou mettre à jour ${N.rows.length} ouvrages de comptage sur ${N.lv.length} niveau${N.lv.length > 1 ? 'x' : ''} ? Les comptages déjà versés sont remplacés ; vos tracés manuels ne sont pas touchés.`, 'Verser', () => { const [ni, nm] = nomenToMetre(N); toast(`${ni} ouvrage${ni > 1 ? 's créés' : ' créé'}, ${nm} comptage${nm > 1 ? 's' : ''} par niveau`); refresh(); }); } }, { label: 'Fermer', cls: 'pri' }], { wide: true });
  N = await vecNomen();
  if (!N.rows.length) return box.replaceChildren(h('p', { class: 'muted' }, 'Réseaux indisponibles (hors connexion ?).'));
  const tb = h('table', { class: 'mq-t' }, h('tr', null, h('th', null, 'Désignation'), ...N.lv.map(L => h('th', { class: 'r' }, L.name)), h('th', { class: 'r' }, 'Total'))); let sys = null;
  for (const r of N.rows) { if (r.sys !== sys) { sys = r.sys; tb.append(h('tr', { class: 'ch' }, h('td', { colspan: N.lv.length + 2 }, sys))); }
    tb.append(h('tr', null, h('td', null, h('i', { class: 'sw', style: `background:${r.color}` }), r.text), ...N.lv.map(L => h('td', { class: 'r' }, r.by[L.id] || '')), h('td', { class: 'r' }, h('b', null, r.tot)))); }
  tb.append(h('tr', { class: 'tt' }, h('td', null, 'Total'), ...N.lv.map(L => h('td', { class: 'r' }, N.rows.reduce((a, r) => a + (r.by[L.id] || 0), 0))), h('td', { class: 'r' }, N.rows.reduce((a, r) => a + r.tot, 0))));
  box.replaceChildren(tb);
}

/* ---------- locaux : nom lu sur le plan, tableau des locaux ---------- */
const NAME_STOP = /^(ep|eu|ev|ef|ec|vb|vh|pl|tv|r|ht|hsp|hsd|nf|dtio|pp\s?\d*|me\s.*|coupe.*|attente.*|ind\.?.*|phase.*|\d+\s?x\s?\d+)$/i;
async function roomInfo(pl, pts) { // textes du plan dans le contour : le plus gros est le nom du local ; une surface écrite sert de contrôle
  const ts = await planTexts(pl), poly = pts.map(w => toPlanPt(pl, { X: w[0], Y: w[1] })), ins = ts.filter(t => inPoly(t.x + (t.w || 0) / 2, t.y - (t.h || 0) / 2, poly)), out = {};
  for (const t of ins) { const m = /(\d{1,4}[.,]\d{1,2})\s*m\s?[²2]/i.exec(t.s); if (m) { out.sp = num(m[1]); break; } }
  const cand = ins.filter(t => t.s.length <= 40 && /[A-Za-zÀ-ÿ]{2}/.test(t.s) && !/^\d+([.,]\d+)?\s*(m²|m2|cm|mm|m)?$/i.test(t.s) && !/m\s?[²2]\b/i.test(t.s) && !NAME_STOP.test(t.s.trim())); if (!cand.length) return out;
  const hm = Math.max(...cand.map(t => t.h)), top = cand.filter(t => t.h >= hm * .9).sort((a, b) => a.y - b.y || a.x - b.x), first = top[0], grp = top.filter(t => Math.abs(t.y - first.y) < hm * 4.5 && Math.abs(t.x - first.x) < hm * 14).slice(0, 3); // nom sur deux ou trois lignes
  out.name = grp.map(t => t.s).join(' ').replace(/\s+/g, ' ').trim(); return out;
}
async function autoName(id, force) {
  const m = meas().find(x => x.id === id); if (!m || m.tool !== 'area' || (m.label && !force)) return; const pg = pgOf(m), cands = [pg && pg.plan, ...lots().filter(l => !l.detail).map(l => activePlan(l.id, m.levelId))].filter((p, i, a) => p && isCal(p) && !p.vec && a.indexOf(p) === i);
  for (const pl of cands.slice(0, 3)) { let r = null; try { r = await roomInfo(pl, m.pts); } catch (e) { console.warn(e); } if (r && (r.name || r.sp)) { setM(id, a => { if (r.name && (!a.label || force)) a.label = r.name; if (r.sp) a.sp = r.sp; }); refresh(); if (r.name) return r.name; } }
  if (force) toast('Aucun nom de local trouvé dans ce contour'); return null;
}
function roomRows() {
  const out = [];
  for (const it of items().filter(i => i.room)) for (const m of meas().filter(m => m.itemId === it.id && m.tool === 'area')) { const v = vars(m, it), g = grpOf(m), o = { id: m.id, Niveau: mLvLong(m), Local: m.label || '(sans nom)', Type: it.name, 'Surface (m²)': rdn(v.S, 2), 'Écrite sur le plan': has(m.sp) ? num(m.sp) : '', Écart: has(m.sp) ? rdn(v.S - num(m.sp), 2) : '', 'Périmètre (m)': rdn(v.P, 2), 'Hauteur (m)': rdn(v.H, 2) };
    for (const lk of it.links || []) { const t = itemById(lk.id); if (t) o[`${t.name} (${t.unit || ''})`] = rdn(qtyLink(m, it, lk), 2); } if (g) o['Bloc type'] = `${g.name} × ${grpN(g).reduce((a, [, n]) => a + num(n), 0)}`; out.push(o); }
  return out.sort((a, b) => a.Niveau.localeCompare(b.Niveau, 'fr', { numeric: true }) || a.Local.localeCompare(b.Local, 'fr', { numeric: true }));
}
function locauxSheet() {
  const rows = roomRows();
  if (!rows.length) return sheet('Tableau des locaux', h('p', { style: 'margin:0;line-height:1.5' }, 'Aucun local pour l’instant. Créez un type de local avec le module « Local : sol, plinthes, murs, plafond », puis tracez le contour de chaque pièce : son nom est lu sur le plan, et le sol, les plinthes, les murs et le plafond se calculent tout seuls.'), [{ label: 'Fermer' }, { label: 'Créer un type de local', cls: 'pri', onClick: () => modSheet(MODS.find(m => m.k === 'local')) }]);
  const cols = [...new Set(rows.flatMap(r => Object.keys(r)))].filter(c => c !== 'id' && rows.some(r => r[c] !== '' && r[c] != null)), isN = c => rows.some(r => typeof r[c] === 'number');
  const tb = h('table', { class: 'mq-t' }, h('tr', null, cols.map(c => h('th', { class: isN(c) ? 'r' : '' }, c))));
  for (const r of rows) tb.append(h('tr', { style: 'cursor:pointer', title: 'Voir ce local sur le plan', onclick: () => { const m = meas().find(x => x.id === r.id); if (!m) return; closeAllSheets(); S.itemId = m.itemId; S.sel = m.id; S.multi.clear(); focusM(m); refresh(); } }, cols.map(c => h('td', { class: isN(c) ? 'r' : '', style: c === 'Écart' && typeof r[c] === 'number' && Math.abs(r[c]) > Math.max(.5, .03 * r['Surface (m²)']) ? 'color:var(--danger);font-weight:650' : '' }, typeof r[c] === 'number' ? fq(r[c]) : r[c] ?? ''))));
  tb.append(h('tr', { class: 'tt' }, cols.map((c, i) => h('td', { class: isN(c) ? 'r' : '' }, i === 0 ? `${rows.length} locaux` : isN(c) && !/Écart|Écrite|Hauteur/.test(c) ? fq(rows.reduce((a, r) => a + (typeof r[c] === 'number' ? r[c] : 0), 0)) : ''))));
  const xl = () => { const wb = XLSX.utils.book_new(), ws = XLSX.utils.json_to_sheet(rows.map(r => Object.fromEntries(cols.map(c => [c, r[c] ?? ''])))); ws['!cols'] = cols.map((c, i) => ({ wch: i < 3 ? 22 : 14 })); XLSX.utils.book_append_sheet(wb, ws, 'Locaux'); dl(new Blob([XLSX.write(wb, { bookType: 'xlsx', type: 'array' })], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), `Tableau des locaux ${P.info.name} ${stamp()}.xlsx`); };
  sheet('Tableau des locaux', [h('p', { class: 'muted', style: 'margin:0 0 10px;font-size:13.5px;line-height:1.45' }, 'Un contour de pièce par ligne. « Écrite sur le plan » est la surface lue dans le local, pour contrôle : un écart en rouge dépasse 3 %.'), tb], [{ label: 'Excel', cls: 'left', keep: true, onClick: xl }, { label: 'Nouveau type de local', keep: false, onClick: () => modSheet(MODS.find(m => m.k === 'local')) }, { label: 'Fermer', cls: 'pri' }], { wide: true });
}

/* ---------- comptage automatique : symboles identiques, textes ---------- */
const snapOf = async pl => snapReady.get(pl.id) || await buildSnap(pl);
function lenHist(D) { if (D.LH) return D.LH; const S = D.S, n = S.length / 4, H = new Uint32Array(60000); for (let i = 0; i < n; i++) H[Math.min(59999, Math.round(Math.hypot(S[4 * i + 2] - S[4 * i], S[4 * i + 3] - S[4 * i + 1]) * 20))]++; return D.LH = H; }
function segsIn(D, x0, y0, x1, y1) { // segments dont les deux extrémités sont dans la zone
  const { S, grid, CELL, key } = D, seen = new Set(), out = [];
  for (let i = Math.floor(x0 / CELL); i <= Math.floor(x1 / CELL); i++) for (let j = Math.floor(y0 / CELL); j <= Math.floor(y1 / CELL); j++) { const arr = grid.get(key(i, j)); if (arr) for (const n of arr) { if (seen.has(n)) continue; seen.add(n); const a = S[4 * n], b = S[4 * n + 1], c = S[4 * n + 2], d = S[4 * n + 3]; if (a >= x0 && a <= x1 && c >= x0 && c <= x1 && b >= y0 && b <= y1 && d >= y0 && d <= y1) out.push(n); } }
  return out;
}
function segNear(D, x, y, x2, y2, tol) { // le plan a-t-il un segment entre ces deux points ?
  const { S, grid, CELL, key } = D;
  for (let i = Math.floor((x - tol) / CELL); i <= Math.floor((x + tol) / CELL); i++) for (let j = Math.floor((y - tol) / CELL); j <= Math.floor((y + tol) / CELL); j++) { const arr = grid.get(key(i, j)); if (!arr) continue;
    for (const n of arr) { const a = S[4 * n], b = S[4 * n + 1], c = S[4 * n + 2], d = S[4 * n + 3]; if ((Math.abs(a - x) < tol && Math.abs(b - y) < tol && Math.abs(c - x2) < tol && Math.abs(d - y2) < tol) || (Math.abs(c - x) < tol && Math.abs(d - y) < tol && Math.abs(a - x2) < tol && Math.abs(b - y2) < tol)) return true; } }
  return false;
}
function symTemplate(D, bx) { // modèle : les traits entièrement dans le cadre, exprimés dans le repère du trait le plus rare
  const S = D.S, ids = segsIn(D, bx[0], bx[1], bx[2], bx[3]); if (ids.length < 2) return null; if (ids.length > 600) return { err: 'Cadre trop chargé : encadrez un seul symbole, au plus près' };
  const H = lenHist(D), seg = ids.map(n => { const a = [S[4 * n], S[4 * n + 1]], b = [S[4 * n + 2], S[4 * n + 3]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), q = Math.round(l * 20); let c = 0; for (let k = -2; k <= 2; k++) c += H[q + k] || 0; return { a, b, l, c }; });
  const cand = seg.filter(s => s.l >= 1.2).sort((p, q) => p.c - q.c || q.l - p.l); if (!cand.length) return { err: 'Symbole trop petit pour être reconnu' }; const A = cand[0], d = [(A.b[0] - A.a[0]) / A.l, (A.b[1] - A.a[1]) / A.l], nn = [-d[1], d[0]];
  const uv = p => [(p[0] - A.a[0]) * d[0] + (p[1] - A.a[1]) * d[1], (p[0] - A.a[0]) * nn[0] + (p[1] - A.a[1]) * nn[1]], T = seg.filter(s => s !== A).sort((p, q) => p.c - q.c).map(s => [...uv(s.a), ...uv(s.b)]);
  const us = [0, A.l, ...T.flatMap(t => [t[0], t[2]])], vs = [0, 0, ...T.flatMap(t => [t[1], t[3]])];
  return { T, la: A.l, ang: Math.atan2(d[1], d[0]), bb: [Math.min(...us), Math.min(...vs), Math.max(...us), Math.max(...vs)], n: seg.length, rare: A.c };
}
function symSearch(tp, D, o = {}) { // toutes les occurrences du modèle dans un plan : rotations et miroirs admis, échelle k
  const S = D.S, n = S.length / 4, k = o.k || 1, la = tp.la * k, tol = o.tol || .3, hits = [], T = tp.T, need = Math.ceil(T.length * (o.min || .85)), nq = Math.min(5, T.length), bb = tp.bb, uc = (bb[0] + bb[2]) / 2, vc = (bb[1] + bb[3]) / 2, mg = .4;
  let tested = 0;
  for (let i = 0; i < n; i++) {
    const x0 = S[4 * i], y0 = S[4 * i + 1], x1 = S[4 * i + 2], y1 = S[4 * i + 3], l = Math.hypot(x1 - x0, y1 - y0); if (Math.abs(l - la) > .15) continue; if (++tested > 150000) return { err: 'Symbole trop simple : il ressemble à trop de traits du plan' };
    for (const fl of [0, 1]) { const ox = fl ? x1 : x0, oy = fl ? y1 : y0, dx = (fl ? x0 - x1 : x1 - x0) / l, dy = (fl ? y0 - y1 : y1 - y0) / l;
      if (o.same) { let da = Math.abs(Math.atan2(dy, dx) - tp.ang); if (da > Math.PI) da = 2 * Math.PI - da; if (da > .06) continue; }
      for (const s of o.same ? [1] : [1, -1]) { const nx = -dy * s, ny = dx * s, P = (u, v) => [ox + k * (u * dx + v * nx), oy + k * (u * dy + v * ny)]; let ok = 0, bad = 0;
        for (let t = 0; t < T.length; t++) { const p = P(T[t][0], T[t][1]), q = P(T[t][2], T[t][3]); if (segNear(D, p[0], p[1], q[0], q[1], tol)) ok++; else bad++; if (t + 1 === nq && ok < nq - 1) break; if (bad > T.length - need) break; }
        if (ok < need) continue;
        if (!o.loose) { const cs = [P(bb[0] - mg, bb[1] - mg), P(bb[2] + mg, bb[1] - mg), P(bb[2] + mg, bb[3] + mg), P(bb[0] - mg, bb[3] + mg)], ins = segsIn(D, Math.min(...cs.map(c => c[0])), Math.min(...cs.map(c => c[1])), Math.max(...cs.map(c => c[0])), Math.max(...cs.map(c => c[1])));
          let cnt = 0; for (const m of ins) { let inb = true; for (const e of [0, 2]) { const px = S[4 * m + e] - ox, py = S[4 * m + e + 1] - oy, u = (px * dx + py * dy) / k, v = (px * nx + py * ny) / k; if (u < bb[0] - mg || u > bb[2] + mg || v < bb[1] - mg || v > bb[3] + mg) { inb = false; break; } } if (inb) cnt++; }
          if (cnt - (ok + 1) > Math.max(3, .5 * tp.n)) continue; } // trop de traits en plus : c'est un autre symbole
        const c = P(uc, vc); hits.push({ x: c[0], y: c[1], sc: ok / T.length }); } }
  }
  const r = Math.max(1.5, .5 * k * Math.min(bb[2] - bb[0], bb[3] - bb[1])), out = []; hits.sort((a, b) => b.sc - a.sc);
  for (const hh of hits) if (!out.some(q => Math.hypot(q.x - hh.x, q.y - hh.y) < r)) out.push(hh);
  return { hits: out };
}
const lvPlans = lotId => levels().map(L => ({ L, pl: activePlan(lotId, L.id) })).filter(x => x.pl && isCal(x.pl) && !x.pl.vec);
async function likeRun(pg, a, b) {
  const it = itemById(S.itemId); if (!it || it.tool !== 'count') return toast('Choisissez d’abord un ouvrage compté à l’unité'); const pl = pg.plan, p1 = toPlanPt(pl, { X: a[0], Y: a[1] }), p2 = toPlanPt(pl, { X: b[0], Y: b[1] }), bx = [Math.min(p1.x, p2.x), Math.min(p1.y, p2.y), Math.max(p1.x, p2.x), Math.max(p1.y, p2.y)];
  toast('Recherche des symboles identiques…'); const D = await snapOf(pl), tp = symTemplate(D, bx); if (!tp) return toast('Aucun trait dans ce cadre : encadrez entièrement un symbole du plan (PDF vectoriel)'); if (tp.err) return toast(tp.err);
  const det = isDet(pl), opt = { same: false, loose: false }, res = new Map(), box = h('div'); let all = false;
  const runOne = async x => { const D2 = x.pl.id === pl.id ? D : await snapOf(x.pl), r = symSearch(tp, D2, { ...opt, k: x.pl.ppm / pl.ppm }); res.set(x.L ? x.L.id : '', { x, r }); };
  const cur = { L: det ? null : pg.level, pl }, render = () => { const rows = [...res.values()], tot = rows.reduce((s, q) => s + (q.r.hits ? q.r.hits.length : 0), 0);
    box.replaceChildren(...[h('p', { style: 'margin:0 0 10px;font-size:15px' }, h('b', null, `${tot} symbole${tot > 1 ? 's' : ''} identique${tot > 1 ? 's' : ''}`), ` pour « ${it.name} » (modèle de ${tp.n} traits)`), rows.length > 1 || rows.some(q => q.r.err) ? h('table', { class: 'mq-t' }, h('tr', null, h('th', null, 'Niveau'), h('th', { class: 'r' }, 'Trouvés')), ...rows.sort((p, q) => lvOrd(p.x.L && p.x.L.id) - lvOrd(q.x.L && q.x.L.id)).map(q => h('tr', null, h('td', null, q.x.L ? q.x.L.name : 'Ce plan'), h('td', { class: 'r' }, q.r.err || String(q.r.hits.length))))) : null].filter(Boolean)); };
  const rerun = async () => { box.replaceChildren(h('p', { class: 'muted' }, 'Recherche…')); const xs = all && !det ? lvPlans(pl.lotId) : [cur]; res.clear(); for (const x of xs) { try { await runOne(x); } catch (e) { console.warn(e); res.set(x.L.id, { x, r: { err: 'plan illisible' } }); } } render(); };
  const ck = (l, k) => { const c = h('input', { type: 'checkbox', checked: opt[k], onchange: () => { opt[k] = c.checked; rerun(); } }); return h('label', { style: 'display:flex;align-items:center;gap:8px;margin:6px 0;cursor:pointer' }, c, l); };
  await rerun();
  sheet('Comptage automatique', [box, ck('Seulement dans la même orientation (ni rotation ni miroir)', 'same'), ck('Accepter des traits en plus (symbole posé sur un autre tracé)', 'loose'), h('p', { class: 'muted', style: 'margin:8px 0 0;font-size:13px;line-height:1.45' }, 'Le résultat devient un comptage ordinaire : vous pouvez ajouter ou retirer des points ensuite.')],
    [det ? null : { label: 'Chercher à tous les niveaux', cls: 'left', keep: true, onClick: () => { all = true; rerun(); } }, { label: 'Annuler' }, { label: 'Ajouter au métré', cls: 'pri', onClick: () => { let n = 0, first = null;
      for (const { x, r } of res.values()) { if (!r.hits || !r.hits.length) continue; const m = { id: uid(), itemId: it.id, levelId: det ? '' : x.L.id, scope: det ? pl.lotId : '', tool: 'count', shape: 'pt', pts: r.hits.map(q => { const w = toWorld(x.pl, { x: q.x, y: q.y }); return [r4(w.X), r4(w.Y)]; }), auto: 'sym' }; if (S.loc) m.label = S.loc; put(m, null); n += m.pts.length; if (x.pl.id === pl.id) first = m; }
      setTool('sel'); if (first) S.sel = first.id; refresh(); toast(n ? `${n} symbole${n > 1 ? 's comptés' : ' compté'} — Ctrl+Z pour annuler` : 'Aucun symbole à ajouter'); } }].filter(Boolean));
}
/* comptage d'un texte du plan (repère de porte, d'appareil, de local…) */
const textAt = (pl, pt) => { const ts = TXC.get(pl.blobId + '#' + pl.page); if (!ts) { planTexts(pl); return null; } return ts.find(t => pt.x >= t.x - 1 && pt.x <= t.x + (t.w || 0) + 1 && pt.y <= t.y + 1 && pt.y >= t.y - (t.h || 0) - 1) || null; };
async function textCountSheet(pg, s0) {
  const it = itemById(S.itemId), pl = pg.plan, det = isDet(pl); let q = s0 || '', exact = true; const res = [], box = h('div'), inp = h('input', { value: q, placeholder: 'ex. PF1, BAES, T2…', oninput: () => { q = inp.value; run(); } });
  const match = s => { const a = noAcc(s).trim(), b = noAcc(q).trim(); return b && (exact ? a === b : a.includes(b)); };
  const run = async () => { res.length = 0; if (q.trim()) for (const x of det ? [{ L: null, pl }] : lvPlans(pl.lotId)) { let ts = []; try { ts = await planTexts(x.pl); } catch (e) { console.warn(e); } const hs = ts.filter(t => match(t.s)); if (hs.length) res.push({ x, hs }); }
    const tot = res.reduce((a, r) => a + r.hs.length, 0); box.replaceChildren(...[h('p', { style: 'margin:10px 0;font-size:15px' }, h('b', null, `${tot} texte${tot > 1 ? 's' : ''} trouvé${tot > 1 ? 's' : ''}`), det ? '' : ' sur les plans de ce lot'), res.length ? h('table', { class: 'mq-t' }, h('tr', null, h('th', null, 'Niveau'), h('th', { class: 'r' }, 'Trouvés')), ...res.map(r => h('tr', null, h('td', null, r.x.L ? r.x.L.name : 'Ce plan'), h('td', { class: 'r' }, String(r.hs.length))))) : null].filter(Boolean)); };
  const ck = h('input', { type: 'checkbox', checked: true, onchange: () => { exact = ck.checked; run(); } }); await run();
  sheet('Compter un texte du plan', [field('Texte à compter', inp), h('label', { style: 'display:flex;align-items:center;gap:8px;cursor:pointer' }, ck, 'Texte exact (sinon : tout texte qui le contient)'), box, it && it.tool === 'count' ? null : h('p', { style: 'color:var(--danger);margin:8px 0 0' }, 'Pour l’ajouter au métré, choisissez d’abord un ouvrage compté à l’unité.')],
    [{ label: 'Fermer' }, it && it.tool === 'count' ? { label: `Ajouter à « ${it.name} »`, cls: 'pri', onClick: () => { let n = 0; for (const r of res) { const m = { id: uid(), itemId: it.id, levelId: det ? '' : r.x.L.id, scope: det ? pl.lotId : '', tool: 'count', shape: 'pt', pts: r.hs.map(t => { const w = toWorld(r.x.pl, { x: t.x + (t.w || 0) / 2, y: t.y - (t.h || 0) / 2 }); return [r4(w.X), r4(w.Y)]; }), auto: 'txt', label: q.trim() }; put(m, null); n += m.pts.length; } refresh(); toast(n ? `${n} repère${n > 1 ? 's comptés' : ' compté'} — Ctrl+Z pour annuler` : 'Rien à ajouter'); } } : null].filter(Boolean));
  setTimeout(() => { if (!s0) inp.focus(); }, 80);
}

/* ---------- détection d'une pièce au clic : murs = doubles traits parallèles, ouvertures refermées ---------- */
async function roomAt(pl, Wc, o = {}) {
  const D = await snapOf(pl), S = D.S, C = D.C || [], dashed = (D.styles || []).map(s => /\|d$/.test(s)), ppm = pl.ppm, R = o.R || 12, g = .02, N = Math.round(2 * R / g), c0 = toPlanPt(pl, { X: Wc[0], Y: Wc[1] }), rp = R * ppm, seen = new Set(), raw = [];
  for (let i = Math.floor((c0.x - rp) / D.CELL); i <= Math.floor((c0.x + rp) / D.CELL); i++) for (let j = Math.floor((c0.y - rp) / D.CELL); j <= Math.floor((c0.y + rp) / D.CELL); j++) { const arr = D.grid.get(D.key(i, j)); if (arr) for (const n of arr) { if (seen.has(n)) continue; seen.add(n); if (dashed[C[n]]) continue; const x0 = (S[4 * n] - c0.x) / ppm, y0 = (S[4 * n + 1] - c0.y) / ppm, x1 = (S[4 * n + 2] - c0.x) / ppm, y1 = (S[4 * n + 3] - c0.y) / ppm, l = Math.hypot(x1 - x0, y1 - y0); if (l >= .1) raw.push([x0, y0, x1, y1, l, C[n] || 0]); } }
  if (raw.length < 8) return { err: 'Pas assez de traits autour de ce point (plan non vectoriel ?)' };
  const hist = new Float64Array(180); for (const s of raw) { let a = Math.atan2(s[3] - s[1], s[2] - s[0]) * 180 / Math.PI; a = ((a % 90) + 90) % 90; hist[Math.round(a * 2) % 180] += s[4]; } let bi = 0; for (let i = 1; i < 180; i++) if (hist[i] > hist[bi]) bi = i; // direction dominante des murs
  const t0 = bi / 2 * Math.PI / 180, ct = Math.cos(t0), sn = Math.sin(t0), Hs = [], Vs = [];
  for (const s of raw) { const a0 = s[0] * ct + s[1] * sn, b0 = -s[0] * sn + s[1] * ct, a1 = s[2] * ct + s[3] * sn, b1 = -s[2] * sn + s[3] * ct; if (Math.abs(b1 - b0) < .012 * s[4]) Hs.push({ c: (b0 + b1) / 2, lo: Math.min(a0, a1), hi: Math.max(a0, a1), st: s[5] }); else if (Math.abs(a1 - a0) < .012 * s[4]) Vs.push({ c: (a0 + a1) / 2, lo: Math.min(b0, b1), hi: Math.max(b0, b1), st: s[5] }); }
  const pairsOf = L => { L.sort((p, q) => p.c - q.c); const out = []; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length && L[j].c - L[i].c <= .5; j++) { const d = L[j].c - L[i].c; if (d < .045) continue; const lo = Math.max(L[i].lo, L[j].lo), hi = Math.min(L[i].hi, L[j].hi); if (hi - lo >= .15) out.push({ i, j, d, lo, hi }); } return out; };
  const PH = pairsOf(Hs), PV = pairsOf(Vs), wst = new Map(); for (const [L, Pp] of [[Hs, PH], [Vs, PV]]) for (const p of Pp) if (L[p.i].st === L[p.j].st) wst.set(L[p.i].st, (wst.get(L[p.i].st) || 0) + p.hi - p.lo);
  const mx = Math.max(0, ...wst.values()), wall = new Set([...wst].filter(([, w]) => w >= (o.sty || .3) * mx).map(([s]) => s)); if (!mx) return { err: 'Aucun mur reconnu autour de ce point' };
  const th = new Float64Array(110); for (const [L, Pp] of [[Hs, PH], [Vs, PV]]) for (const p of Pp) if (wall.has(L[p.i].st) && wall.has(L[p.j].st)) th[Math.round(p.d / .005)] += p.hi - p.lo; const tm = Math.max(...th), okT = d => { const q = Math.round(d / .005); return Math.max(th[q], th[q - 1] || 0, th[q + 1] || 0) >= (o.pk || .12) * tm; };
  const B = new Uint8Array(N * N), ci = v => Math.round((v + R) / g), rect = (a0, a1, b0, b1) => { const x0 = Math.max(0, ci(a0)), x1 = Math.min(N - 1, ci(a1)), y0 = Math.max(0, ci(b0)), y1 = Math.min(N - 1, ci(b1)); for (let y = y0; y <= y1; y++) B.fill(1, y * N + x0, y * N + x1 + 1); };
  const faces = { h: [], v: [] };
  for (const [L, Pp, hz] of [[Hs, PH, true], [Vs, PV, false]]) { const bodies = [];
    for (const p of Pp) { if (!wall.has(L[p.i].st) || !wall.has(L[p.j].st) || !okT(p.d)) continue; bodies.push({ c0: L[p.i].c, c1: L[p.j].c, lo: p.lo, hi: p.hi }); (hz ? faces.h : faces.v).push(L[p.i], L[p.j]); if (hz) rect(p.lo, p.hi, L[p.i].c, L[p.j].c); else rect(L[p.i].c, L[p.j].c, p.lo, p.hi); }
    const gr = new Map(); for (const b of bodies) { const k = Math.round(b.c0 / .03) + '|' + Math.round(b.c1 / .03); (gr.get(k) || gr.set(k, []).get(k)).push(b); } // baies : deux tronçons du même mur séparés par une ouverture
    for (const bs of gr.values()) { bs.sort((p, q) => p.lo - q.lo); let end = bs[0].hi; for (let i = 1; i < bs.length; i++) { const gap = bs[i].lo - end; if (gap > 0 && gap <= (o.gap || 1.35)) { if (hz) rect(end, bs[i].lo, bs[i].c0, bs[i].c1); else rect(bs[i].c0, bs[i].c1, end, bs[i].lo); } end = Math.max(end, bs[i].hi); } }
    if (o.lines !== false) for (const s of L) if (wall.has(s.st) && s.hi - s.lo >= .3) { if (hz) rect(s.lo, s.hi, s.c, s.c); else rect(s.c, s.c, s.lo, s.hi); } }
  const SAT = new Int32Array((N + 1) * (N + 1)); for (let y = 0; y < N; y++) { let run = 0; for (let x = 0; x < N; x++) { run += B[y * N + x]; SAT[(y + 1) * (N + 1) + x + 1] = SAT[y * (N + 1) + x + 1] + run; } }
  const free = (x, y, k) => { const x0 = x - k, y0 = y - k, x1 = x + k + 1, y1 = y + k + 1; if (x0 < 0 || y0 < 0 || x1 > N || y1 > N) return false; return SAT[y1 * (N + 1) + x1] - SAT[y0 * (N + 1) + x1] - SAT[y1 * (N + 1) + x0] + SAT[y0 * (N + 1) + x0] === 0; };
  const cx = N >> 1, cy = N >> 1; let res = null;
  for (const r of o.r ? [o.r] : [.2, .32, .45]) { const k = Math.round(r / g); let seed = null, best = 1e9; const sr = Math.round(.7 / g); for (let dy = -sr; dy <= sr; dy++) for (let dx = -sr; dx <= sr; dx++) { const dd = dx * dx + dy * dy; if (dd < best && free(cx + dx, cy + dy, k)) { best = dd; seed = [cx + dx, cy + dy]; } }
    if (!seed) continue; const F = new Uint8Array(N * N), st = [seed[1] * N + seed[0]]; F[st[0]] = 1; let leak = false, n = 0;
    while (st.length) { const q = st.pop(), x = q % N, y = (q / N) | 0; n++; if (x <= k + 1 || y <= k + 1 || x >= N - k - 2 || y >= N - k - 2 || n * g * g > (o.max || 150)) { leak = true; break; } for (const t of [q - 1, q + 1, q - N, q + N]) if (!F[t] && free(t % N, (t / N) | 0, k)) { F[t] = 1; st.push(t); } }
    if (leak) { res = res || { err: 'Pièce non fermée ici (ouverture large ou mur non reconnu) : tracez-la à la main' }; continue; } res = { F, k, r }; break; }
  if (!res) return { err: 'Espace trop étroit ou clic sur un mur : cliquez au milieu de la pièce' }; if (res.err) return res;
  const { F, k } = res, T = new Uint8Array(N * N), G = new Uint8Array(N * N); // dilatation carrée : la pièce retrouve ses angles droits, sans entrer dans les baies
  for (let y = 0; y < N; y++) { const oo = y * N; let last = -1e9; for (let x = 0; x < N; x++) { if (F[oo + x]) last = x; if (x - last <= k) T[oo + x] = 1; } last = 1e9; for (let x = N - 1; x >= 0; x--) { if (F[oo + x]) last = x; if (last - x <= k) T[oo + x] = 1; } }
  for (let x = 0; x < N; x++) { let last = -1e9; for (let y = 0; y < N; y++) { if (T[y * N + x]) last = y; if (y - last <= k) G[y * N + x] = 1; } last = 1e9; for (let y = N - 1; y >= 0; y--) { if (T[y * N + x]) last = y; if (last - y <= k) G[y * N + x] = 1; } }
  const inR = (x, y) => x >= 0 && y >= 0 && x < N && y < N && G[y * N + x] === 1; let s0 = G.indexOf(1); if (s0 < 0) return { err: 'Pièce introuvable' };
  const sx = s0 % N, sy = (s0 / N) | 0, DX = [1, 0, -1, 0], DY = [0, 1, 0, -1], LC = [[0, -1], [0, 0], [-1, 0], [-1, -1]], RC = [[0, 0], [-1, 0], [-1, -1], [0, -1]], V0 = []; let x = sx, y = sy, d = 3, guard = 0;
  for (;;) { if (guard && x === sx && y === sy) break; const l = inR(x + LC[d][0], y + LC[d][1]), rr = inR(x + RC[d][0], y + RC[d][1]), nd = l ? (d + 3) % 4 : rr ? d : (d + 1) % 4; if (nd !== d) V0.push([x, y]); d = nd; x += DX[d]; y += DY[d]; if (++guard > 16 * N) return { err: 'Contour illisible' }; }
  if (V0.length < 4) return { err: 'Contour illisible' };
  let E = V0.map((p, i) => { const q = V0[(i + 1) % V0.length]; return p[1] === q[1] ? { h: true, c: p[1] * g - R, lo: Math.min(p[0], q[0]) * g - R, hi: Math.max(p[0], q[0]) * g - R, fw: q[0] > p[0] } : { h: false, c: p[0] * g - R, lo: Math.min(p[1], q[1]) * g - R, hi: Math.max(p[1], q[1]) * g - R, fw: q[1] > p[1] }; });
  for (let pass = 0; pass < 40; pass++) { let ch = false; for (let i = 0; i < E.length && E.length > 4; i++) { const e = E[i]; if (e.hi - e.lo > .09) continue; const a = E[(i - 1 + E.length) % E.length], b = E[(i + 1) % E.length]; if (a.h !== b.h) continue; const keep = a.hi - a.lo >= b.hi - b.lo ? a : b, oth = keep === a ? b : a; if (a.fw === b.fw) { keep.lo = Math.min(a.lo, b.lo, e.c); keep.hi = Math.max(a.hi, b.hi, e.c); E = E.filter(q => q !== e && q !== oth); } else continue; ch = true; break; } if (!ch) break; } // marches d'escalier d'une ou deux cases
  for (const e of E) { let bo = .2, bc = null; for (const f of e.h ? faces.h : faces.v) { if (Math.abs(f.c - e.c) > .05) continue; const ov = Math.min(f.hi, e.hi) - Math.max(f.lo, e.lo); if (ov > bo) { bo = ov; bc = f.c; } } if (bc != null) e.c = bc; } // au nu exact du mur
  const pts = []; for (let i = 0; i < E.length; i++) { const e = E[i], n = E[(i + 1) % E.length]; if (e.h === n.h) continue; const a = e.h ? n.c : e.c, b = e.h ? e.c : n.c; pts.push([r4(Wc[0] + a * ct - b * sn), r4(Wc[1] + a * sn + b * ct)]); }
  if (pts.length < 4) return { err: 'Contour illisible' }; const area = parea(pts); if (area < .8) return { err: 'Espace trop petit' };
  return { pts, area, r: res.r, walls: [...wall].map(s => D.styles[s]), dbg: o.dbg ? { B, G, N, g, R } : null };
}
async function roomTap(pg, x, y) {
  const it = itemById(S.itemId); if (!it || it.tool !== 'area') return toast('Choisissez d’abord un ouvrage en surface (sol, plafond, local…)'); if (!isCal(pg.plan)) return; const W = toW(pg, scrToPt(pg, x, y)); toast('Recherche des murs…');
  let r; try { r = await roomAt(pg.plan, W); } catch (e) { console.error(e); r = { err: 'Détection impossible sur ce plan' }; } if (r.err) return toast(r.err);
  const m = { id: uid(), itemId: it.id, levelId: scopeOf(pg) ? '' : pg.level.id, scope: scopeOf(pg), tool: 'area', shape: 'poly', pts: r.pts, auto: 'room' }; let inf = {}; try { inf = await roomInfo(pg.plan, r.pts); } catch (e) { console.warn(e); } if (S.loc) m.label = S.loc; else if (inf.name) m.label = inf.name; if (inf.sp) m.sp = inf.sp; put(m, null); S.sel = m.id; refresh(); // nom et surface lus sur le plan, dans le même pas d'annulation
  const nm = m.label || await autoName(m.id), sp = has(m.sp) ? num(m.sp) : 0, gap = sp ? Math.abs(r.area - sp) / sp : 0;
  toast(`${nm ? nm + ' : ' : 'Pièce : '}${fq(r.area)} m²${sp ? (gap > .05 ? ` — attention, ${fq(sp)} m² écrits sur le plan` : ` (plan : ${fq(sp)} m²)`) : ''} · vérifiez le contour, Ctrl+Z pour annuler`);
}

/* ---------- comparaison de deux indices d'un plan : zones modifiées, tracés à reprendre ---------- */
const prevIdx = pl => P.plans.filter(p => p.archived && !p.vec && p.lotId === pl.lotId && (p.levelId === pl.levelId || isDet(pl)) && p.id !== pl.id).sort((a, b) => (b.at || b.date || 0) - (a.at || a.date || 0));
async function cmpPlans(oldP, newP) {
  const co = isCal(oldP) ? oldP : Math.abs(oldP.w - newP.w) < 3 && Math.abs(oldP.h - newP.h) < 3 ? { ...oldP, ref: newP.ref, ppm: newP.ppm } : null; if (!co) return { err: 'L’ancien indice n’est pas calé et n’a pas le même format que le nouveau : calez-le d’abord.' };
  const Do = await snapOf(oldP), Dn = await snapOf(newP), a = toWorld(newP, { x: 0, y: 0 }), b = toWorld(newP, { x: newP.w, y: newP.h }), X0 = Math.min(a.X, b.X), Y0 = Math.min(a.Y, b.Y); let c = isDet(newP) ? .005 : .05; while ((Math.abs(b.X - a.X) / c) * (Math.abs(b.Y - a.Y) / c) > 3e7) c *= 2;
  const W = Math.ceil(Math.abs(b.X - a.X) / c) + 1, H = Math.ceil(Math.abs(b.Y - a.Y) / c) + 1;
  const raster = (D, pl, sx = 0, sy = 0) => { const R = new Uint8Array(W * H), S = D.S, k = 1 / (pl.ppm * c), ox = -pl.ref.x / pl.ppm - X0, oy = -pl.ref.y / pl.ppm - Y0;
    for (let i = 0; i < S.length; i += 4) { const x0 = S[i] * k + ox / c + sx, y0 = S[i + 1] * k + oy / c + sy, x1 = S[i + 2] * k + ox / c + sx, y1 = S[i + 3] * k + oy / c + sy, n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2)); for (let t = 0; t <= n; t++) { const x = Math.floor(x0 + (x1 - x0) * t / n), y = Math.floor(y0 + (y1 - y0) * t / n); if (x >= 0 && y >= 0 && x < W && y < H) R[y * W + x] = 1; } } return R; };
  const dil = (A, r) => { const T = new Uint8Array(W * H), B = new Uint8Array(W * H); for (let y = 0; y < H; y++) { let last = -1e9; const o = y * W; for (let x = 0; x < W; x++) { if (A[o + x]) last = x; if (x - last <= r) T[o + x] = 1; } last = 1e9; for (let x = W - 1; x >= 0; x--) { if (A[o + x]) last = x; if (last - x <= r) T[o + x] = 1; } }
    for (let x = 0; x < W; x++) { let last = -1e9; for (let y = 0; y < H; y++) { if (T[y * W + x]) last = y; if (y - last <= r) B[y * W + x] = 1; } last = 1e9; for (let y = H - 1; y >= 0; y--) { if (T[y * W + x]) last = y; if (last - y <= r) B[y * W + x] = 1; } } return B; };
  const Rn = raster(Dn, newP); let Ro = raster(Do, co), best = [0, 0], bs = -1; // recalage fin de l'ancien indice : meilleur décalage à ± 6 cases
  const on = []; for (let i = 0; i < Ro.length && on.length < 6e5; i++) if (Ro[i]) on.push(i); const step = Math.max(1, Math.floor(on.length / 30000));
  for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) { let s = 0; for (let i = 0; i < on.length; i += step) { const j = on[i] + dy * W + dx; if (j >= 0 && j < Rn.length && Rn[j]) s++; } if (s > bs || (s === bs && Math.abs(dx) + Math.abs(dy) < Math.abs(best[0]) + Math.abs(best[1]))) { bs = s; best = [dx, dy]; } }
  if (best[0] || best[1]) Ro = raster(Do, co, best[0], best[1]);
  const Dnn = dil(Rn, 2), Doo = dil(Ro, 2), add = [], rem = [], bs2 = isDet(newP) ? 10 : 10, bw = Math.ceil(W / bs2), bh = Math.ceil(H / bs2), blk = new Uint16Array(bw * bh);
  for (let i = 0; i < Rn.length; i++) { if (Rn[i] && !Doo[i]) { add.push(i); blk[Math.floor(Math.floor(i / W) / bs2) * bw + Math.floor((i % W) / bs2)]++; } else if (Ro[i] && !Dnn[i]) { rem.push(i); blk[Math.floor(Math.floor(i / W) / bs2) * bw + Math.floor((i % W) / bs2)]++; } }
  const seen = new Uint8Array(bw * bh), zones = []; // zones : blocs voisins contenant des changements
  for (let s = 0; s < blk.length; s++) { if (blk[s] < 3 || seen[s]) continue; const st = [s]; seen[s] = 1; let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1, n = 0; while (st.length) { const q = st.pop(), qx = q % bw, qy = Math.floor(q / bw); n += blk[q]; x0 = Math.min(x0, qx); x1 = Math.max(x1, qx); y0 = Math.min(y0, qy); y1 = Math.max(y1, qy); for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const nx = qx + dx, ny = qy + dy; if (nx < 0 || ny < 0 || nx >= bw || ny >= bh) continue; const t = ny * bw + nx; if (!seen[t] && blk[t] >= 3) { seen[t] = 1; st.push(t); } } }
    if (n >= 14) zones.push({ x0: X0 + x0 * bs2 * c, y0: Y0 + y0 * bs2 * c, x1: X0 + (x1 + 1) * bs2 * c, y1: Y0 + (y1 + 1) * bs2 * c, n }); }
  zones.sort((p, q) => q.n - p.n); zones.forEach((z, i) => z.no = i + 1);
  const chg = new Uint8Array(W * H); for (const i of add) chg[i] = 1; for (const i of rem) chg[i] = 1; const near = dil(chg, Math.round(.25 / c) || 1), hitW = w => { const x = Math.floor((w[0] - X0) / c), y = Math.floor((w[1] - Y0) / c); return x >= 0 && y >= 0 && x < W && y < H && near[y * W + x]; };
  const key = (isDet(newP) ? '' : newP.levelId) + '|' + (isDet(newP) ? newP.lotId : ''), ms = [];
  for (const m of meas()) { if (m.tool === 'man' || mKey(m) !== key) continue; let p = m.shape === 'rect' && m.pts.length === 2 ? [m.pts[0], [m.pts[1][0], m.pts[0][1]], m.pts[1], [m.pts[0][0], m.pts[1][1]]] : polyOf(m), hit = false; const closed = m.tool === 'area' || m.closed || m.shape === 'circle';
    if (m.tool === 'count' || m.shape === 'col') hit = p.some(hitW); else for (let i = 0; i < p.length - (closed ? 0 : 1) && !hit; i++) { const u = p[i], v = p[(i + 1) % p.length], n = Math.max(1, Math.ceil(dist(u, v) / (2 * c))); for (let t = 0; t <= n; t++) if (hitW([u[0] + (v[0] - u[0]) * t / n, u[1] + (v[1] - u[1]) * t / n])) { hit = true; break; } }
    if (!hit && m.tool === 'area' && p.length > 2) hit = zones.some(z => z.n >= 40 && inPolyW((z.x0 + z.x1) / 2, (z.y0 + z.y1) / 2, p)); if (hit) ms.push(m.id); }
  return { key, c, X0, Y0, W, add, rem, zones, ms, old: oldP.indice || '?', neu: newP.indice || '?', shift: best };
}
function drawCmp(c) {
  const R = S.cmp; if (!R) return; const pg = pgByKey(R.key); if (!pg) return; const sz = Math.max(1.5, R.c * ppu(pg)), a = toS(pg, [R.X0, R.Y0]), few = R.add.length + R.rem.length < 80000;
  c.save(); if (few) for (const [arr, col] of [[R.rem, 'rgba(224,49,49,.85)'], [R.add, 'rgba(47,158,68,.9)']]) { c.fillStyle = col; for (const i of arr) { const x = a.x + (i % R.W) * sz, y = a.y + Math.floor(i / R.W) * sz; if (x > -sz && y > -sz && x < V.W && y < V.H) c.fillRect(x, y, sz + .5, sz + .5); } }
  c.setLineDash([7, 5]); c.lineWidth = 1.6; c.strokeStyle = '#F08C00'; c.font = '700 13px ' + FC; c.textBaseline = 'bottom';
  for (const z of R.zones) { const p = toS(pg, [z.x0, z.y0]), q = toS(pg, [z.x1, z.y1]); if (q.x < 0 || q.y < 0 || p.x > V.W || p.y > V.H) continue; c.strokeRect(p.x - 4, p.y - 4, q.x - p.x + 8, q.y - p.y + 8); c.fillStyle = '#F08C00'; c.fillText(String(z.no), p.x - 2, p.y - 6); }
  c.restore();
}
function cmpSheet() {
  const pg = V.pages.find(p => p.plan && isCal(p.plan)); if (!pg) return toast('Affichez d’abord un plan calé'); const newP = pg.plan, olds = prevIdx(newP);
  if (!olds.length) return sheet('Comparer deux indices', h('p', { style: 'margin:0;line-height:1.5' }, `Ce plan (${(lotById(newP.lotId) || {}).name || ''}, ind. ${newP.indice || '?'}) n’a pas d’ancien indice enregistré. La comparaison devient possible dès qu’un plan est mis à jour : l’indice précédent est conservé automatiquement.`), [{ label: 'Fermer', cls: 'pri' }]);
  const box = h('div'), sel = h('select', null, olds.map((p, i) => h('option', { value: i }, `ind. ${p.indice || '?'}${p.date ? ' du ' + new Date(p.date).toLocaleDateString('fr-FR') : ''}`)));
  const show = R => { if (R.err) return box.replaceChildren(h('p', { style: 'color:var(--danger)' }, R.err)); S.cmp = R; requestDraw(); const ms = R.ms.map(id => meas().find(m => m.id === id)).filter(Boolean);
    box.replaceChildren(...[h('p', { style: 'margin:10px 0;font-size:15px' }, h('b', null, `ind. ${R.old} → ind. ${R.neu} : ${R.zones.length} zone${R.zones.length > 1 ? 's modifiées' : ' modifiée'}`), ` · ${ms.length} tracé${ms.length > 1 ? 's' : ''} à reprendre`), h('p', { class: 'muted', style: 'margin:0 0 8px;font-size:13.5px;line-height:1.45' }, 'Sur le plan : en vert ce qui est nouveau, en rouge ce qui a disparu, les zones sont encadrées en orange. Les écarts de moins de 10 cm ne sont pas signalés.'),
      ms.length ? h('div', { class: 'sec' }, 'Tracés à reprendre') : null, ...ms.slice(0, 60).map(m => h('button', { class: 'list-btn', style: 'padding:9px 10px', onclick: () => { closeAllSheets(); S.itemId = m.itemId; S.sel = m.id; S.multi.clear(); focusM(m); refresh(); } }, h('span', null, `${itemById(m.itemId).name} — ${m.no ? 'n°' + m.no : ''}${m.label ? ' · ' + m.label : ''}${m.rv ? ' · à revoir' : ''}`), ic('chev', 'chev'))),
      R.zones.length ? h('div', { class: 'sec' }, 'Zones modifiées') : null, ...R.zones.slice(0, 40).map(z => h('button', { class: 'list-btn', style: 'padding:9px 10px', onclick: () => { closeAllSheets(); zoomTo({ pts: [[z.x0 - 1, z.y0 - 1], [z.x1 + 1, z.y1 + 1]], levelId: isDet(newP) ? '' : newP.levelId, scope: isDet(newP) ? newP.lotId : '' }); } }, h('span', null, `Zone ${z.no} — ${fq(z.x1 - z.x0, 1)} × ${fq(z.y1 - z.y0, 1)} m`), ic('chev', 'chev')))].filter(Boolean)); };
  const run = async () => { box.replaceChildren(h('p', { class: 'muted' }, 'Comparaison en cours…')); try { show(await cmpPlans(olds[+sel.value], newP)); } catch (e) { console.error(e); box.replaceChildren(h('p', { style: 'color:var(--danger)' }, 'Comparaison impossible : ' + (e.message || e))); } };
  sel.onchange = run;
  sheet('Comparer deux indices', [field(`Ancien indice à comparer à l’ind. ${newP.indice || '?'} affiché`, sel), box], [{ label: 'Effacer la comparaison', cls: 'left', onClick: () => { S.cmp = null; requestDraw(); } }, { label: 'Marquer les tracés à revoir', keep: true, onClick: () => { const R = S.cmp; if (!R || !R.ms.length) return toast('Aucun tracé à marquer'); for (const id of R.ms) setM(id, a => { a.rv = 1; }); refresh(); toast(`${R.ms.length} tracé${R.ms.length > 1 ? 's marqués' : ' marqué'} « à revoir » : ils apparaissent dans les contrôles`); } }, { label: 'Voir sur le plan', cls: 'pri' }], { wide: true });
  run();
}

/* ---------- mode, clavier, intégration ---------- */
function mode(m, prev) {
  if (m === 'metre') {
    if (!P) return; ensurePanel(); document.body.classList.add('mq-on'); if (S.viewFor !== P.id) loadView(); for (const m of meas().filter(m => !m.no)) { m.no = nextNo(); upsert('mqm', m); } // mesures d'avant les repères : numérotées une fois
    if (!itemById(S.itemId)) { S.itemId = null; S.tool = 'sel'; } S.lastLevel = V.levelId + '|' + curScope(); cursor(); setTimeout(() => { place(); renderPanel(); status(); }, 0);
  } else if (prev === 'metre') { closeCtx(); document.body.classList.remove('mq-on'); S.cur = null; S.cnt = null; S.hover = null; S.drag = null; S.hole = false; S.pick = null; if (S.tool === 'open') S.tool = 'sel'; V.snapMark = null; if (V.cv) V.cv.style.cursor = ''; if (S.status) S.status.textContent = ''; }
}
function open() { if (wide()) setMode('metre'); else recapSheet(); }
const tglSel = k => { const m = selM(); if (!m || m.tool === 'man') return toast('Sélectionnez d’abord une mesure'); setM(m.id, a => { if (a[k]) delete a[k]; else a[k] = true; }); refresh(); };
document.addEventListener('keydown', e => {
  if (!ON() || (e.target.closest && e.target.closest('input,textarea,select')) || document.querySelector('.bd')) return; const k = e.key, mod = e.ctrlKey || e.metaKey;
  if (k === 'Shift') { S.shift = true; return updHover(); }
  if (mod && (k === 'z' || k === 'Z')) { e.preventDefault(); return e.shiftKey ? redo() : undo(); } if (mod && (k === 'y' || k === 'Y')) { e.preventDefault(); return redo(); }
  if (mod && (k === 'c' || k === 'C')) { if (selAll().length) { e.preventDefault(); copySel(); } return; } if (mod && (k === 'v' || k === 'V')) { if (S.clip) { e.preventDefault(); paste(); } return; }
  if (mod && (k === 'a' || k === 'A')) { e.preventDefault(); const ms = visible().filter(m => inScope(m, 'level') && !layerLocked(layerOf(itemById(m.itemId)))); S.multi = new Set(ms.length > 1 ? ms.map(m => m.id) : []); S.sel = ms.length ? ms[0].id : null; S.tool = 'sel'; return refresh(); }
  if (mod || e.altKey) return;
  const typing = S.cur && S.cur.shape === 'poly' && S.cur.pts.length > 0 && !S.arc;
  if (typing && (/^[0-9.,]$/.test(k) || (k === '<' && S.kb))) { e.preventDefault(); S.kb += k; return status(); }
  if (k === 'Enter') { e.preventDefault(); return S.kb ? applyKb() : finish(); } if (k === 'Backspace') { e.preventDefault(); if (S.kb) { S.kb = S.kb.slice(0, -1); return status(); } if (S.cur) undo(); return; }
  if (k === 'Delete') { if (!S.cur && (S.sel || S.multi.size)) delSel(); return; }
  if (k === 'Tab') { e.preventDefault(); return stepItem(e.shiftKey ? -1 : 1); }
  if (k === 'F2') { e.preventDefault(); return S.multi.size > 1 ? labelSel() : focusLoc(); }
  if (/^[1-9]$/.test(k)) { e.preventDefault(); return opKey(+k); }
  if (k === '+' || k === '-') { S.lws = clamp(Math.round((S.lws + (k === '+' ? .2 : -.2)) * 10) / 10, .4, 3); localStorage.setItem('mqlws', S.lws); return requestDraw(); }
  const c = k.toLowerCase();
  if (c === 'z') { const it = itemById(S.itemId); if (it && it.tool === 'area') setTool('room'); else toast('Pièce au clic : choisissez d’abord un ouvrage en surface'); }
  else if (c === 'i') { const it = itemById(S.itemId); if (it && it.tool === 'count') setTool('like'); else toast('Comptage automatique : choisissez d’abord un ouvrage compté à l’unité'); }
  else if (c === 'b') setTool('box'); else if (c === 'g') { if (typing) { S.arc = []; status(); } else toast('Arc : pendant le tracé d’une polyligne, après le premier point'); }
  else if (c === 'v') setTool('sel'); else if (c === 'p') setTool('draw', 'poly'); else if (c === 'r') setTool('draw', 'rect'); else if (c === 'c') setTool('draw', 'circle'); else if (c === 't') { const it = itemById(S.itemId); if (it && it.net && it.tool === 'len') setTool('draw', 'col'); else toast('Colonne : réservée aux ouvrages de type réseau ou gaine'); } else if (c === 'd') toggleHole();
  else if (c === 'f') { if (S.cur && S.cur.tool === 'len' && S.cur.pts.length > 2) finish(true); }
  else if (c === 'o') { V.ortho = !V.ortho; localStorage.setItem('mortho', V.ortho ? '1' : '0'); toast(V.ortho ? 'Ortho activé' : 'Ortho coupé'); refresh(); updHover(); }
  else if (c === 'a') { V.snapOn = !V.snapOn; V.snapMark = null; toast(V.snapOn ? 'Accrochage activé' : 'Accrochage coupé'); refresh(); }
  else if (c === 'e') { S.labels = !S.labels; localStorage.setItem('mqlab', S.labels ? '1' : '0'); refresh(); }
  else if (c === 'n') itemSheet(); else if (c === 'l') layersSheet(); else if (c === 'k') coupeSheet(); else if (c === 'q') recapSheet();
  else if (c === 'x') tglSel('neg'); else if (c === 'm') { const m = selM(), it = m && itemById(m.itemId); if (it && it.hm) toast('L’ouvrage entier est déjà hors marché'); else tglSel('hm'); }
  else if (c === 'h') { if (e.shiftKey) showAll(); else { const m = selM(), id = m ? m.itemId : S.itemId; if (!id) return toast('Sélectionnez une mesure ou un ouvrage'); S.hidden.add(id); S.sel = null; saveView(); toast('Ouvrage masqué — Maj+H : tout afficher'); refresh(); } }
});
document.addEventListener('keyup', e => { if (e.key === 'Shift' && ON()) { S.shift = false; updHover(); } });
function boot() {
  if (!V.cv || !$('#tools')) return setTimeout(boot, 200);
  V.cv.addEventListener('pointermove', hoverMove); V.cv.addEventListener('pointerleave', () => { S.mouse = null; if (S.hover) { S.hover = null; V.snapMark = null; requestDraw(); } });
  if (!$('#tools .mq-tab')) { const b = h('button', { 'data-mode': 'metre', class: 'mq-tab', onclick: () => setMode(V.mode === 'metre' ? 'nav' : 'metre') }, h('span', { class: 'pill' }, ic('calc')), h('span', null, 'Métré')); $('#tools').insertBefore(b, $('#bList')); }
  dataListeners.add(() => { if (ON()) { renderPanel(); requestDraw(); } });
}
boot();
window.MQ = { S, mode, open, tap, down, move, up, dragging: () => !!S.drag, finish, esc, rclick, draw, evalF, geo, vars, qty, recap, lvVars, xlsxBlob, pdfBlob, parseDpgf, recapSheet, itemSheet, libSheet, pickItem, setTool, undo, redo, addItems, LIB,
  renderPanel, coupeSheet, layersSheet, opTypesSheet, calSetSheet, copyLevelsSheet, alignTo, planTexts, opTable, ctxMenu, closeCtx, helpSheet,
  priceLibSheet, toLib, libPrices, libImport, libXlsx, parseCctp, cctpLines, cctpSheet, MODS, modBuild, modsSheet, dpgfFill, dpgfSheet, ecartRows, cmdRows, hrsRows, vecNomen, nomenToMetre, nomenSheet, nomenXlsx,
  xPut, itemById, visible, refresh, zoomTo, roomAt, roomTap, cmpPlans, cmpSheet, prevIdx, symTemplate, symSearch, snapOf, likeRun, textCountSheet, checks, checksSheet, variantsSheet, versionsSheet, verRows, avRows, setAv, sits, metreExport,
  grpSheet, grpsSheet, locauxSheet, roomRows, roomInfo, autoName, offsetPts, arcPts, transformSel, boxSelect };
})();
