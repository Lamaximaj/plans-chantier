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
