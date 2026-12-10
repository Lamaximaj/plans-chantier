/* Plans Chantier — mode Métré (PC)
   P.mqi : ouvrages { id, chap, code, name, unit, tool: count|len|area, formula, H, E, K, pu, color, dec, ord, u }
   P.mqm : mesures  { id, itemId, levelId, scope, tool: count|len|area|man, shape: pt|poly|rect|circle, pts: [[X,Y]…] en mètres (repère chantier),
                      closed, holes: [[[X,Y]…]], label, mult, neg, H, E, adj, expr, sc, u }
   Formules : N nombre · L longueur · S surface · P périmètre · H hauteur · E épaisseur */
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
  table: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M9 4v16"/>', hole: '<rect x="3" y="4" width="18" height="16" rx="2"/><rect x="9" y="9" width="6" height="6" rx="1"/>'
});

const PW = 424;
document.head.append(h('style', null, `
body.mq-on main#vp{margin-right:${PW}px}
body.mq-on #hintWrap{display:none!important}
#mqPanel{position:fixed;right:0;width:${PW}px;background:#fff;z-index:6;display:none;flex-direction:column;border-left:1px solid var(--line);box-shadow:-10px 0 30px rgba(18,18,18,.08);font-size:13.5px;border-radius:18px 0 0 0;overflow:hidden}
body.mq-on #mqPanel{display:flex}
#mqStatus{position:absolute;left:12px;bottom:12px;max-width:calc(100% - 96px);background:rgba(18,18,18,.86);color:#fff;font-size:12.5px;padding:7px 12px;border-radius:10px;pointer-events:none;display:none;line-height:1.35}
body.mq-on #mqStatus:not(:empty){display:block}
#mqStatus b{font-weight:750}
footer#tools button.mq-tab{display:none}
@media (min-width:900px){footer#tools button.mq-tab{display:flex}}
.mq input:not([type=checkbox]):not([type=color]),.mq select{font-size:13px;padding:7px 9px;border-radius:9px}
.mq input[type=checkbox]{width:16px;height:16px;margin-right:6px}
.mq-h{display:flex;align-items:center;gap:7px;padding:11px 10px 8px 16px;flex:none}
.mq-h b.t{font-size:18px;font-weight:800;letter-spacing:-.01em;margin-right:auto}
.mq-h .seg{padding:2px}.mq-h .seg button{padding:6px 9px;font-size:12.5px;white-space:nowrap}
.mq-ib{width:32px;height:32px;border-radius:50%;background:var(--mist);color:var(--slate)}.mq-ib svg{width:17px;height:17px}
.mq-tools{padding:0 12px 10px;border-bottom:1px solid var(--line);flex:none;display:flex;flex-direction:column;gap:6px}
.mq-row{display:flex;gap:5px;align-items:center;flex-wrap:wrap}
.tb{display:inline-flex;align-items:center;gap:5px;border:1.5px solid transparent;background:var(--mist);color:var(--ink);border-radius:9px;padding:6px 8px;font-size:12.5px;font-weight:650;cursor:pointer;white-space:nowrap}
.tb svg{width:16px;height:16px}.tb.on{background:var(--ink);color:#fff}.tb:disabled{opacity:.38;cursor:default}.tb:hover:not(:disabled):not(.on){border-color:#C9CDD3}
.mq-list{flex:1;overflow:auto;min-height:120px}
.mq-search{padding:10px 12px 6px;position:sticky;top:0;background:#fff;z-index:1;flex-wrap:nowrap}.mq-search input{flex:1;min-width:0;width:auto}
.mq-ch{display:flex;align-items:center;gap:6px;padding:10px 14px 4px;font-size:11.5px;font-weight:750;color:var(--slate);letter-spacing:.02em;cursor:pointer;user-select:none}
.mq-ch span.n{margin-left:auto;font-weight:600}
.mq-it{display:flex;align-items:center;gap:9px;padding:7px 8px 7px 12px;margin:2px 6px;border-radius:10px;cursor:pointer;border:1.5px solid transparent}
.mq-it:hover{background:var(--mist)}.mq-it.on{border-color:var(--ink);background:#fff}.mq-it.off .nm,.mq-it.off .q{opacity:.4}
.mq-it i{width:22px;height:22px;border-radius:7px;flex:none;display:flex;align-items:center;justify-content:center;color:#fff}.mq-it i svg{width:13px;height:13px;stroke-width:2.4}
.mq-it .nm{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}.mq-it .nm b{font-weight:650;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.mq-it .nm .muted{font-size:11.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mq-it .q{text-align:right;white-space:nowrap;font-size:13px}.mq-it .q b{font-weight:750}
.mq-mini{border:0;background:none;color:#A0A6B0;width:24px;height:24px;border-radius:6px;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;flex:none;padding:0}.mq-mini svg{width:15px;height:15px}.mq-mini:hover{background:#E7E9EC;color:var(--ink)}
.mq-tot{display:flex;justify-content:space-between;padding:10px 16px;font-weight:750;border-top:1px solid var(--line);margin-top:8px}
.mq-det{flex:none;max-height:44%;overflow:auto;border-top:1px solid var(--line);background:#FAFAFB}
.mq-dh{display:flex;align-items:center;gap:8px;padding:9px 12px 6px 16px;position:sticky;top:0;background:#FAFAFB;z-index:1}.mq-dh b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mq-ln{display:grid;grid-template-columns:44px 1fr auto;gap:2px 8px;align-items:baseline;padding:6px 10px;margin:2px 6px;border-radius:9px;cursor:pointer;border:1.5px solid transparent;font-size:12.5px}
.mq-ln{scroll-margin-top:46px}.mq-ln:hover{background:#fff}.mq-ln.on{background:#fff;border-color:var(--ink);cursor:default}.mq-ln .lv{font-weight:750}.mq-ln .dm{grid-column:2/4;font-size:11.5px}.mq-ln b.q{text-align:right;white-space:nowrap}.mq-ln.neg b.q{color:var(--red2)}
.mq-ed{grid-column:1/4;display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px 8px;margin-top:6px;padding-top:8px;border-top:1px dashed var(--line)}
.mq-ed label{display:flex;flex-direction:column;gap:3px;font-size:11px;font-weight:650;color:var(--slate)}.mq-ed label.w2{grid-column:span 2}.mq-ed label.w3{grid-column:span 3}.mq-ed label.ck{flex-direction:row;align-items:center;font-size:12.5px;color:var(--ink);align-self:end;padding-bottom:6px}
.mq-ed .acts{grid-column:1/4;display:flex;flex-wrap:wrap;gap:6px;margin-top:2px}.mq-ed .acts .tb{background:#fff;border-color:var(--line)}.mq-ed .acts .tb.da{color:var(--red2)}
.mq-ed .rd{grid-column:1/4;font-size:12px;color:var(--slate)}
.mq-empty{padding:18px 16px;line-height:1.45}
.mq-sw{display:flex;gap:6px;flex-wrap:wrap}.mq-sw button{width:26px;height:26px;border-radius:8px;border:2px solid #fff;box-shadow:0 0 0 1px var(--line);cursor:pointer;padding:0}.mq-sw button.on{box-shadow:0 0 0 2px var(--ink)}
.mq-g3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:0 12px}.mq-g2{display:grid;grid-template-columns:1fr 1fr;gap:0 12px}
table.mq-t{width:100%;border-collapse:collapse;font-size:13px}table.mq-t th{font-size:11.5px;color:var(--slate);font-weight:650;text-align:left;padding:6px 8px;border-bottom:1.5px solid var(--ink);position:sticky;top:-8px;background:#fff}
table.mq-t td{padding:6px 8px;border-bottom:1px solid var(--line);vertical-align:top}table.mq-t td.r,table.mq-t th.r{text-align:right;white-space:nowrap}
table.mq-t tr.ch td{background:var(--mist);font-weight:750;font-size:12.5px}table.mq-t tr.ln td{font-size:12px;color:var(--ink2);border-bottom:0;padding:2px 8px}table.mq-t tr.tt td{font-weight:800;border-top:1.5px solid var(--ink);border-bottom:0}
table.mq-t td i.sw{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:7px}
.mq-kbd td{padding:5px 8px;border-bottom:1px solid var(--line);font-size:13.5px}.mq-kbd td:first-child{font-weight:700;white-space:nowrap;width:38%}
`));

/* ---------- état ---------- */
const PAL = ['#E03131', '#1971C2', '#2F9E44', '#F08C00', '#7048E8', '#C2255C', '#0C8599', '#5C940D', '#D9480F', '#862E9C', '#1098AD', '#495057'];
const UNITS = ['U', 'ml', 'm²', 'm³', 'kg', 'ens', 'ft', 'h'];
const CALC = [['N', 'Nombre', 'count', 'U'], ['L', 'Longueur', 'len', 'ml'], ['L*H', 'Longueur × hauteur', 'len', 'm²'], ['L*H*E', 'Longueur × hauteur × épaisseur', 'len', 'm³'],
  ['S', 'Surface', 'area', 'm²'], ['P', 'Périmètre', 'area', 'ml'], ['P*H', 'Périmètre × hauteur (murs)', 'area', 'm²'], ['S*E', 'Surface × épaisseur (volume)', 'area', 'm³'], ['S+P*H', 'Sol + murs', 'area', 'm²']];
const TOOLS = { count: 'Comptage', len: 'Linéaire', area: 'Surface', man: 'Manuel' };
const S = { tool: 'sel', shape: 'poly', itemId: null, cur: null, hover: null, sel: null, cnt: null, hole: false, drag: null, dragged: false, shift: false, mouse: null,
  undo: [], redo: [], labels: localStorage.getItem('mqlab') !== '0', scope: 'level', hidden: new Set(), closedCh: new Set(), filter: '', loc: '', panel: null, lastLevel: null };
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
const usedVars = f => [...new Set((String(f).replace(/[a-zé_]+\(/gi, '(').replace(/\bpi\b/gi, '').toUpperCase().match(/[NLSPHE]/g) || []))];

/* ---------- géométrie et quantités (mètres) ---------- */
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const plen = (p, closed) => { let l = 0; for (let i = 1; i < p.length; i++) l += dist(p[i - 1], p[i]); if (closed && p.length > 2) l += dist(p[p.length - 1], p[0]); return l; };
const parea = p => { let a = 0; for (let i = 0; i < p.length; i++) { const u = p[i], w = p[(i + 1) % p.length]; a += u[0] * w[1] - w[0] * u[1]; } return Math.abs(a) / 2; };
function geo(m) {
  const k = m.sc || 1, p = m.pts || []; let N = 1, L = 0, A = 0, Pm = 0;
  if (m.tool === 'count') N = p.length;
  else if (m.tool === 'man') N = 1;
  else if (m.shape === 'circle' && p.length > 1) { const r = dist(p[0], p[1]) * k; Pm = L = 2 * Math.PI * r; if (m.tool === 'area') A = Math.PI * r * r; }
  else if (m.tool === 'len') { Pm = L = plen(p, m.closed) * k; if (m.closed) A = parea(p) * k * k; }
  else if (m.tool === 'area') { A = parea(p) * k * k; Pm = L = plen(p, true) * k; for (const hl of m.holes || []) A -= parea(hl) * k * k; A = Math.max(0, A); }
  return { N, L, S: A, P: Pm };
}
const vars = (m, it) => ({ ...geo(m), H: num(has(m.H) ? m.H : it.H), E: num(has(m.E) ? m.E : it.E) });
function qty(m, it) {
  const v = vars(m, it); let q = m.tool === 'man' ? evalF(m.expr, v) : evalF(fOf(it), v); if (q == null) q = 0;
  if (has(m.adj)) q += evalF(m.adj, v) || 0;
  return q * (has(m.mult) ? num(m.mult) : 1) * (m.neg ? -1 : 1);
}
// plan de détail affiché (son lot) : ses mesures ne dépendent d'aucun niveau
const curScope = () => { const pg = V.pages[0]; return pg && pg.plan && isDet(pg.plan) ? pg.plan.lotId : ''; };
const scName = id => (lotById(id) || {}).name || 'Détail';
const mLv = m => m.scope ? 'Détail' : lvName(m.levelId), mLvLong = m => m.scope ? scName(m.scope) : lvName(m.levelId);
const scopeLabel = () => { const cs = curScope(); return cs ? scName(cs) : lvName(V.levelId); };
const inScope = (m, scope = S.scope) => { if (scope === 'all') return true; const cs = curScope(); return cs ? m.scope === cs : !m.scope && m.levelId === V.levelId; };
function dims(m, it) {
  if (m.tool === 'man') return String(m.expr ?? '');
  const v = vars(m, it), U = { N: '', L: ' m', S: ' m²', P: ' m', H: ' m', E: ' m' };
  const a = usedVars(fOf(it)).map(k => `${k} ${fq(v[k], k === 'N' ? 0 : k === 'E' ? 3 : 2)}${U[k]}`);
  if (m.tool === 'area' && (m.holes || []).length && usedVars(fOf(it)).includes('S')) a.push(`${m.holes.length} trémie${m.holes.length > 1 ? 's' : ''}`);
  if (has(m.adj)) a.push('aj. ' + m.adj); if (has(m.mult) && num(m.mult) !== 1) a.push('× ' + m.mult);
  return a.join(' · ');
}
function recap(scope = 'all') {
  return items().map(it => {
    const lines = meas().filter(m => m.itemId === it.id && inScope(m, scope)).map(m => ({ m, q: qty(m, it) }))
      .sort((a, b) => lvOrd(a.m.levelId) - lvOrd(b.m.levelId) || (a.m.label || '').localeCompare(b.m.label || '', 'fr', { numeric: true }));
    const raw = lines.reduce((a, l) => a + l.q, 0), by = {}; for (const l of lines) by[l.m.levelId || ''] = (by[l.m.levelId || ''] || 0) + l.q;
    const tot = raw * (1 + num(it.K) / 100); return { it, lines, raw, tot, by, amount: tot * num(it.pu) };
  });
}

/* ---------- repères ---------- */
const scopeOf = pg => isDet(pg.plan) ? pg.plan.lotId : '';
const keyOf = pg => (isDet(pg.plan) ? '' : pg.level.id) + '|' + scopeOf(pg);
const mKey = m => (m.scope ? '' : m.levelId || '') + '|' + (m.scope || '');
const pgByKey = k => V.pages.find(pg => pg.plan && isCal(pg.plan) && keyOf(pg) === k);
const pgOf = m => pgByKey(mKey(m));
const toW = (pg, pt) => { const w = toWorld(pg.plan, pt); return [r4(w.X), r4(w.Y)]; };
const toS = (pg, w) => ptToScr(pg, toPlanPt(pg.plan, { X: w[0], Y: w[1] }));
const calPg = (x, y) => { const pg = pageAt(x, y); return pg && pg.plan ? pg : null; };
const visible = () => meas().filter(m => m.tool !== 'man' && !S.hidden.has(m.itemId) && pgOf(m));
function pick(x, y, prev, pg, forceOrtho) { // point accroché, puis contrainte ortho par rapport au point précédent
  const sp = snapPt(pg, x, y); let pt = sp.pt, kind = sp.kind;
  const ortho = forceOrtho != null ? forceOrtho : !!V.ortho !== !!S.shift;
  if (ortho && prev) { const pv = toPlanPt(pg.plan, { X: prev[0], Y: prev[1] }); const q = Math.abs(pt.x - pv.x) >= Math.abs(pt.y - pv.y) ? { x: pt.x, y: pv.y } : { x: pv.x, y: pt.y }; if (q.x !== pt.x || q.y !== pt.y) kind = null; pt = q; }
  V.snapMark = kind ? { pg, pt, kind } : null;
  return toW(pg, pt);
}

/* ---------- historique ---------- */
function apply(m, id) { if (m) { if (P.del) delete P.del[id]; upsert('mqm', clone(m)); } else removeItem('mqm', id); }
function put(after, before) { const id = (after || before).id; S.undo.push({ id, b: before ? clone(before) : null, a: after ? clone(after) : null }); if (S.undo.length > 300) S.undo.shift(); S.redo = []; apply(after, id); }
function undo() {
  if (S.cur && S.cur.pts.length) { S.cur.pts.pop(); if (!S.cur.pts.length) S.cur = null; return refresh(); }
  const e = S.undo.pop(); if (!e) return toast('Rien à annuler'); S.redo.push(e); apply(e.b, e.id); if (!e.b && S.sel === e.id) S.sel = null; if (S.cnt === e.id) S.cnt = null; refresh();
}
function redo() { const e = S.redo.pop(); if (!e) return toast('Rien à rétablir'); S.undo.push(e); apply(e.a, e.id); if (!e.a && S.sel === e.id) S.sel = null; refresh(); }
function refresh() { requestDraw(); renderPanel(); status(); }
function refreshKeep() { // re-rendu différé qui garde le champ en cours de saisie
  setTimeout(() => { const k = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.k : null; refresh(); if (k) { const e = S.eDet.querySelector(`[data-k="${k}"]`); if (e) e.focus(); } }, 0);
}

/* ---------- saisie ---------- */
function setTool(t, shape) { if (t === 'draw' && !itemById(S.itemId)) return toast('Choisissez d’abord un ouvrage dans la liste'); S.tool = t; if (shape) S.shape = shape; S.cur = null; S.cnt = null; S.hover = null; if (t === 'sel') S.hole = false; V.snapMark = null; cursor(); refresh(); }
function pickItem(id) { const a = itemById(S.itemId), b = itemById(id); if (a && b && a.tool !== b.tool) S.shape = 'poly'; S.itemId = id; S.tool = 'draw'; S.cur = null; S.cnt = null; S.hole = false; const m = selM(); if (m && m.itemId !== id) S.sel = null; cursor(); refresh(); }
function toggleHole() { const m = selM(); if (!(m && m.tool === 'area' && m.shape !== 'circle')) return toast('Sélectionnez d’abord une surface'); S.hole = !S.hole; S.cur = null; if (S.hole) { S.tool = 'draw'; if (S.shape === 'circle') S.shape = 'poly'; S.itemId = m.itemId; } cursor(); refresh(); }
function cursor() { if (V.cv) V.cv.style.cursor = ON() && S.tool === 'draw' ? 'crosshair' : ''; }
function tap(x, y) {
  const ev = V.lastEv || {}; S.shift = !!ev.shift; const pg = calPg(x, y);
  if (S.tool === 'sel') { const r = hit(x, y); S.sel = r ? r.m.id : null; S.hole = false; if (r) S.itemId = r.m.itemId; return refresh(); }
  const sel = selM(), holeMode = S.hole && sel && sel.tool === 'area' && pg && pgOf(sel) === pg;
  const it = itemById(holeMode ? sel.itemId : S.itemId); if (!it) return toast('Choisissez d’abord un ouvrage dans la liste');
  if (!pg) return; if (!isCal(pg.plan)) return toast('Plan non calé : Menu › Caler un plan');
  if (S.hole && !holeMode) { S.hole = false; }
  const tool = holeMode ? 'area' : it.tool;
  if (tool === 'count') return addCount(pg, x, y, it);
  const k = keyOf(pg); let c = S.cur;
  if (!c || c.key !== k || c.itemId !== it.id || !!c.hole !== !!holeMode) c = S.cur = { key: k, itemId: it.id, tool, shape: S.shape, hole: holeMode, pts: [] };
  const prev = c.pts[c.pts.length - 1];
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
    put(m, null); S.sel = m.id;
  }
  refresh();
}
function esc() {
  if (S.cur) { S.cur = null; S.hover = null; V.snapMark = null; return refresh(); }
  if (S.cnt) { S.cnt = null; return status(); }
  if (S.hole) { S.hole = false; return refresh(); }
  if (S.tool !== 'sel') return setTool('sel');
  if (S.sel) { S.sel = null; return refresh(); }
  setMode('nav');
}
function del(m) { if (!m) return; put(null, m); if (S.sel === m.id) S.sel = null; if (S.cnt === m.id) S.cnt = null; S.hole = false; refresh(); }

/* ---------- sélection et poignées ---------- */
const dseg = (x, y, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, l2 = dx * dx + dy * dy; let t = l2 ? ((x - a.x) * dx + (y - a.y) * dy) / l2 : 0; t = clamp(t, 0, 1); return Math.hypot(x - a.x - t * dx, y - a.y - t * dy); };
const inPoly = (x, y, p) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i].y > y) !== (p[j].y > y) && x < (p[j].x - p[i].x) * (y - p[i].y) / (p[j].y - p[i].y) + p[i].x) c = !c; return c; };
function hit(x, y) {
  let best = null; const take = (m, sc) => { if (!best || sc < best.sc) best = { m, sc }; };
  for (const m of visible()) {
    const pg = pgOf(m), sp = m.pts.map(w => toS(pg, w)); if (!sp.length) continue;
    if (m.tool === 'count') { for (const p of sp) { const d = Math.hypot(p.x - x, p.y - y); if (d < 11) take(m, d); } continue; }
    if (m.shape === 'circle' && sp.length > 1) { const r = Math.hypot(sp[1].x - sp[0].x, sp[1].y - sp[0].y), dc = Math.hypot(x - sp[0].x, y - sp[0].y); if (Math.abs(dc - r) < 7) take(m, Math.abs(dc - r)); else if (m.tool === 'area' && dc < r) take(m, 100 + r); continue; }
    const cl = m.tool === 'area' || m.closed; let d = Infinity; for (let i = 0; i < sp.length - (cl ? 0 : 1); i++) d = Math.min(d, dseg(x, y, sp[i], sp[(i + 1) % sp.length]));
    if (d < 7) take(m, d); else if (m.tool === 'area' && inPoly(x, y, sp)) { let a = 0; for (let i = 0; i < sp.length; i++) { const u = sp[i], w = sp[(i + 1) % sp.length]; a += u.x * w.y - w.x * u.y; } take(m, 100 + Math.sqrt(Math.abs(a) / 2)); }
  }
  return best;
}
function handles(m) {
  const pg = pgOf(m), out = []; if (!pg) return out;
  m.pts.forEach((w, i) => out.push({ k: 'v', i, p: toS(pg, w) }));
  (m.holes || []).forEach((hl, hi) => hl.forEach((w, i) => out.push({ k: 'h', hi, i, p: toS(pg, w) })));
  if (m.tool !== 'count' && m.shape !== 'circle') { const cl = m.tool === 'area' || m.closed; for (let i = 0; i < m.pts.length - (cl ? 0 : 1); i++) { const a = toS(pg, m.pts[i]), b = toS(pg, m.pts[(i + 1) % m.pts.length]); if (Math.hypot(a.x - b.x, a.y - b.y) > 46) out.push({ k: 'm', i, p: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } }); } }
  return out;
}
function delVertex(m0, hd) {
  const m = clone(m0);
  if (hd.k === 'h') { m.holes[hd.hi].splice(hd.i, 1); if (m.holes[hd.hi].length < 3) m.holes.splice(hd.hi, 1); }
  else if (hd.k === 'v') { if (m.shape === 'circle') return; const min = m.tool === 'count' ? 1 : m.tool === 'area' ? 3 : 2; if (m.pts.length <= min) return m.tool === 'count' ? del(m0) : toast('Nombre minimal de points atteint'); m.pts.splice(hd.i, 1); }
  else return;
  put(m, m0); refresh();
}
function down(p, e) { // début de glisser sur une poignée de la mesure sélectionnée
  S.shift = e.shiftKey; const m0 = S.sel && meas().find(m => m.id === S.sel); if (!m0 || S.cur || S.hidden.has(m0.itemId)) return false;
  let hd = null, bd = 9; for (const c of handles(m0)) { const d = Math.hypot(c.p.x - p.x, c.p.y - p.y); if (d < bd) { bd = d; hd = c; } } if (!hd) return false;
  if (e.altKey) { delVertex(m0, hd); return true; }
  const m = clone(m0); if (hd.k === 'm') { m.pts.splice(hd.i + 1, 0, m.pts[hd.i].slice()); S.drag = { m, m0, k: 'v', i: hd.i + 1 }; S.dragged = true; } else { S.drag = { m, m0, k: hd.k, i: hd.i, hi: hd.hi }; S.dragged = false; }
  return true;
}
function move(p, e) {
  const d = S.drag, pg = pgOf(d.m); if (!pg) return; S.shift = e.shiftKey; const arr = d.k === 'h' ? d.m.holes[d.hi] : d.m.pts;
  const prev = d.m.shape === 'circle' || d.m.tool === 'count' || arr.length < 2 ? null : arr[(d.i - 1 + arr.length) % arr.length];
  arr[d.i] = pick(p.x, p.y, prev, pg, e.shiftKey); S.dragged = true; requestDraw(); status();
}
function up() { const d = S.drag; S.drag = null; V.snapMark = null; if (d && S.dragged) { put(d.m, d.m0); renderPanel(); } S.dragged = false; requestDraw(); status(); }

/* ---------- dessin ---------- */
function label(c, txt, x, y, col, z = 1, placed) {
  c.font = `700 ${11 * z}px system-ui,-apple-system,"Segoe UI",sans-serif`; const w = c.measureText(txt).width + 12 * z, hh = 18 * z;
  if (placed) { for (let n = 0; n < 8 && placed.some(r => Math.abs(r.x - x) < (r.w + w) / 2 && Math.abs(r.y - y) < (r.h + hh) / 2); n++) y += hh + 2 * z; placed.push({ x, y, w, h: hh }); }
  c.fillStyle = 'rgba(255,255,255,.94)'; roundRect(c, x - w / 2, y - hh / 2, w, hh, 5 * z); c.fill(); c.lineWidth = 1.2 * z; c.strokeStyle = col; c.stroke();
  c.fillStyle = '#121212'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, x, y + .5 * z); c.textAlign = 'left'; c.textBaseline = 'alphabetic';
}
function mLabel(m, it) {
  const g = geo(m), base = m.tool === 'area' ? fq(g.S) + ' m²' : fq(g.L) + ' m', f = fOf(it); let t = base;
  if (f !== defF(m.tool) || has(m.adj) || (has(m.mult) && num(m.mult) !== 1)) t += ' → ' + fqi(Math.abs(qty(m, it)), it) + ' ' + (it.unit || '');
  return (m.neg ? '− ' : '') + (m.label ? m.label + ' · ' : '') + t;
}
function drawM(c, m, it, map, o = {}) {
  const col = it.color || PAL[0], sp = m.pts.map(map), z = o.z || 1; if (!sp.length) return;
  c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
  if (m.tool === 'count') {
    const r = 6.5 * z;
    for (const p of sp) { c.beginPath(); c.arc(p.x, p.y, r, 0, 7); c.fillStyle = col; c.fill(); c.lineWidth = 2 * z; c.strokeStyle = '#fff'; c.stroke(); if (o.sel) { c.lineWidth = 1.5 * z; c.strokeStyle = '#121212'; c.beginPath(); c.arc(p.x, p.y, r + 3 * z, 0, 7); c.stroke(); } }
    if (o.labels) label(c, (m.neg ? '− ' : '') + (m.label ? m.label + ' · ' : '') + '×' + sp.length, sp[0].x, sp[0].y - r - 12 * z, col, z, o.placed);
  } else {
    const path = new Path2D(); let lx, ly, big = 0;
    if (m.shape === 'circle' && sp.length > 1) { const r = Math.hypot(sp[1].x - sp[0].x, sp[1].y - sp[0].y); path.arc(sp[0].x, sp[0].y, r, 0, 2 * Math.PI); lx = sp[0].x; ly = m.tool === 'area' ? sp[0].y - Math.min(r * .5, 18 * z) : sp[0].y - r - 12 * z; big = 2 * r; }
    else {
      sp.forEach((p, i) => i ? path.lineTo(p.x, p.y) : path.moveTo(p.x, p.y)); const cl = m.tool === 'area' || m.closed; if (cl) path.closePath();
      const xs = sp.map(p => p.x), ys = sp.map(p => p.y); big = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
      if (m.tool === 'area') { lx = xs.reduce((a, v) => a + v, 0) / sp.length; ly = ys.reduce((a, v) => a + v, 0) / sp.length; }
      else { let bi = 0, bl = -1; for (let i = 0; i < sp.length - (cl ? 0 : 1); i++) { const l = Math.hypot(sp[(i + 1) % sp.length].x - sp[i].x, sp[(i + 1) % sp.length].y - sp[i].y); if (l > bl) { bl = l; bi = i; } } const a = sp[bi], b = sp[(bi + 1) % sp.length]; lx = (a.x + b.x) / 2; ly = (a.y + b.y) / 2 - 13 * z; }
    }
    const hp = (m.holes || []).map(hl => hl.map(map));
    if (m.tool === 'area') { const f = new Path2D(path); for (const q of hp) { q.forEach((p, i) => i ? f.lineTo(p.x, p.y) : f.moveTo(p.x, p.y)); f.closePath(); } c.fillStyle = hexA(col, m.neg ? .1 : o.sel ? .3 : .2); c.fill(f, 'evenodd'); }
    c.lineWidth = (o.sel ? 6 : 4.6) * z; c.strokeStyle = 'rgba(255,255,255,.92)'; c.stroke(path);
    c.lineWidth = (o.sel ? 3.6 : 2.6) * z; c.strokeStyle = col; if (m.neg) c.setLineDash([8 * z, 5 * z]); c.stroke(path); c.setLineDash([]);
    for (const q of hp) { c.beginPath(); q.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.closePath(); c.lineWidth = 1.8 * z; c.setLineDash([5 * z, 4 * z]); c.strokeStyle = col; c.stroke(); c.setLineDash([]); }
    if (o.labels && (o.sel || big > 34 * z)) label(c, mLabel(m, it), lx, ly, col, z, o.placed);
  }
  c.restore();
}
function draw(c) {
  if (!P) return;
  const vk = V.levelId + '|' + curScope(); if (S.lastLevel !== vk) { S.lastLevel = vk; S.cur = null; S.cnt = null; S.hover = null; setTimeout(() => { renderPanel(); status(); }, 0); }
  const dm = S.drag && S.drag.m, placed = [];
  for (const m0 of visible()) { const m = dm && dm.id === m0.id ? dm : m0, pg = pgOf(m), it = itemById(m.itemId); if (!it || m.id === S.sel) continue; drawM(c, m, it, w => toS(pg, w), { labels: S.labels, placed }); }
  const sm = selM(); if (sm && sm.tool !== 'man' && pgOf(sm) && itemById(sm.itemId) && !S.hidden.has(sm.itemId)) { // sélection au-dessus, avec poignées
    const pg = pgOf(sm); drawM(c, sm, itemById(sm.itemId), w => toS(pg, w), { labels: true, sel: true });
    if (sm.tool !== 'count') for (const hd of handles(sm)) { c.beginPath(); if (hd.k === 'm') { c.arc(hd.p.x, hd.p.y, 3.6, 0, 7); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 1.4; c.strokeStyle = '#5E6470'; c.stroke(); } else { c.rect(hd.p.x - 4.5, hd.p.y - 4.5, 9, 9); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 1.8; c.strokeStyle = '#121212'; c.stroke(); } }
  }
  // tracé en cours et aperçu sous la souris
  const cur = S.cur, hv = S.hover, k = cur ? cur.key : hv ? hv.key : null, pg = k && pgByKey(k); if (!pg || S.tool !== 'draw') return;
  const it = itemById(cur ? cur.itemId : S.itemId); if (!it) return; const col = cur && cur.hole ? '#121212' : it.color || PAL[0];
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
  if (hp) { c.lineWidth = 1.2; c.strokeStyle = '#121212'; c.beginPath(); c.moveTo(hp.x - 9, hp.y); c.lineTo(hp.x + 9, hp.y); c.moveTo(hp.x, hp.y - 9); c.lineTo(hp.x, hp.y + 9); c.stroke(); }
  c.restore();
}
const scF = (pg, w) => pg.plan.zs && w ? pg.plan.ppm / ppmAt(pg.plan, toPlanPt(pg.plan, { X: w[0], Y: w[1] })) : 1;
const fmtLen = (l, pg) => isDet(pg.plan) ? fmtMM(l) : fq(l) + ' m';
function status() {
  const el = S.status; if (!el) return; if (!ON()) { el.textContent = ''; return; }
  const it = itemById(S.itemId); let t = '';
  if (S.drag) t = 'Déplacement du point — relâchez pour valider (Maj : ortho)';
  else if (S.tool === 'sel') { const m = selM(); t = m ? 'Glissez les carrés pour corriger · rond = ajouter un point · Alt+clic = retirer un point · Suppr = effacer' : 'Cliquez une mesure pour la sélectionner, ou un ouvrage de la liste pour tracer'; }
  else if (it) {
    const c = S.cur, n = c ? c.pts.length : 0, tool = c ? c.tool : it.tool, shape = c ? c.shape : S.shape; const pre = `<b>${S.hole ? 'Trémie' : escH(it.name)}</b> — `;
    if (tool === 'count') { const m = S.cnt && meas().find(x => x.id === S.cnt); t = pre + `un clic par élément${m ? ` · <b>${m.pts.length}</b> pointés` : ''} · Entrée : nouveau groupe`; }
    else if (shape === 'rect') t = pre + (n ? 'cliquez le coin opposé' : 'cliquez le 1er coin');
    else if (shape === 'circle') t = pre + (n ? 'cliquez un point du cercle' : 'cliquez le centre');
    else { let live = ''; if (c && n) { const pg = pgByKey(c.key), W = S.hover && S.hover.key === c.key ? [...c.pts, S.hover.W] : c.pts; if (pg) { const f = scF(pg, W[0]); live = tool === 'area' && W.length > 2 ? ` · <b>S ${fq(parea(W) * f * f)} m²</b> · P ${fq(plen(W, true) * f)} m` : ` · <b>L ${fmtLen(plen(W, false) * f, pg)}</b>`; } }
      t = pre + (n ? 'double-clic ou Entrée : terminer · Retour arrière : dernier point' + (tool === 'len' && n > 2 ? ' · F : fermer' : '') : 'cliquez le 1er point') + live; }
  }
  el.innerHTML = t;
}
const escH = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function hoverMove(e) {
  if (!ON() || e.pointerType !== 'mouse' || e.buttons) return; const r = V.cv.getBoundingClientRect(); S.mouse = { x: e.clientX - r.left, y: e.clientY - r.top }; S.shift = e.shiftKey; updHover();
}
function updHover() {
  const ms = S.mouse; if (!ms || !ON()) return;
  if (S.tool !== 'draw' || !itemById(S.itemId)) { if (S.hover) { S.hover = null; requestDraw(); } const m0 = S.sel && meas().find(m => m.id === S.sel); const onH = m0 && handles(m0).some(hd => Math.hypot(hd.p.x - ms.x, hd.p.y - ms.y) < 9); V.cv.style.cursor = onH ? 'move' : hit(ms.x, ms.y) ? 'pointer' : ''; return; }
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
  if (!S.eTools) return; const it = itemById(S.itemId), m = selM(), dr = S.tool === 'draw' && !!it;
  const tb = (icn, lab, on, f, title, dis) => h('button', { class: 'tb' + (on ? ' on' : ''), title: title || lab, disabled: !!dis, onclick: f }, ic(icn), lab ? h('span', null, lab) : null);
  const shapes = it && it.tool === 'count' && !S.hole ? [tb('dot', 'Pointer', dr, () => setTool('draw'), 'Comptage : un clic par élément')]
    : [tb('poly', it && it.tool === 'len' && !S.hole ? 'Polyligne' : 'Polygone', dr && S.shape === 'poly', () => setTool('draw', 'poly'), 'Point par point (P)', !it),
      tb('rect', 'Rectangle', dr && S.shape === 'rect', () => setTool('draw', 'rect'), 'Rectangle par 2 coins opposés (R)', !it),
      tb('circle', 'Cercle', dr && S.shape === 'circle', () => setTool('draw', 'circle'), 'Cercle : centre puis rayon (C)', !it || S.hole)];
  if (S.hole) shapes.push(tb('hole', 'Trémie', true, toggleHole, 'Trémie en cours dans la surface sélectionnée — cliquez pour arrêter (D)'));
  const tog = (k, ls, on, off) => () => { V[k] = !V[k]; if (ls) localStorage.setItem(ls, V[k] ? '1' : '0'); V.snapMark = null; toast(V[k] ? on : off); refresh(); };
  const loc = h('input', { value: S.loc, placeholder: 'Localisation des prochaines mesures (ex. Ch. U1-5)', title: 'Reportée sur chaque nouvelle mesure', onchange: () => { S.loc = loc.value.trim(); S.cnt = null; }, onkeydown: e => { if (e.key === 'Enter') loc.blur(); } });
  S.eTools.replaceChildren(
    h('div', { class: 'mq-row' }, tb('cursor', 'Sélection', S.tool === 'sel', () => setTool('sel'), 'Sélectionner et corriger (V)'), ...shapes),
    h('div', { class: 'mq-row' }, tb('ortho', 'Ortho', V.ortho, tog('ortho', 'mortho', 'Ortho activé', 'Ortho coupé'), 'Traits horizontaux / verticaux (O) — Maj inverse'),
      tb('magnet', 'Accroche', V.snapOn, tog('snapOn', null, 'Accrochage au plan activé', 'Accrochage coupé'), 'Accrochage aux traits du plan (A)'),
      tb('tag', 'Cotes', S.labels, () => { S.labels = !S.labels; localStorage.setItem('mqlab', S.labels ? '1' : '0'); refresh(); }, 'Étiquettes sur le plan (E)'),
      h('span', { style: 'flex:1' }), tb('undo', '', false, undo, 'Annuler (Ctrl+Z)', !S.undo.length && !S.cur), tb('redo', '', false, redo, 'Rétablir (Ctrl+Y)', !S.redo.length)), loc);
}
function renderItems() {
  if (!S.eItems) return; const all = items(), f = noAcc(S.filter), R = new Map(recap(S.scope).map(r => [r.it.id, r]));
  const its = all.filter(it => !f || noAcc([it.name, it.chap, it.code].join(' ')).includes(f)); const out = [];
  if (!all.length) out.push(h('div', { class: 'mq-empty' }, h('b', null, 'Commencez par vos ouvrages'), h('p', { class: 'muted', style: 'margin:6px 0 12px' }, 'Un ouvrage = une ligne de votre métré (cloison, sol, prise…). Choisissez-le, puis tracez sur le plan : la quantité se calcule toute seule.'),
    h('div', { style: 'display:flex;flex-direction:column;gap:6px;align-items:flex-start' }, h('button', { class: 'btn sm pri', onclick: () => itemSheet() }, ic('plus'), 'Créer un ouvrage'), h('button', { class: 'btn sm', onclick: libSheet }, ic('layers'), 'Piocher dans la bibliothèque type'), h('button', { class: 'btn sm', onclick: dpgfPick }, ic('upload'), 'Importer une DPGF (Excel)'))));
  let chap = null, amount = 0, anyPu = false;
  for (const r of R.values()) { if (num(r.it.pu)) { anyPu = true; amount += r.amount; } }
  for (const it of its) {
    const ch = it.chap || 'Sans chapitre';
    if (ch !== chap) { chap = ch; const n = all.filter(x => (x.chap || 'Sans chapitre') === ch).length, cl = S.closedCh.has(ch) && !f; out.push(h('div', { class: 'mq-ch', onclick: () => { cl ? S.closedCh.delete(ch) : S.closedCh.add(ch); renderItems(); } }, (cl ? '▸ ' : '▾ ') + ch.toUpperCase(), h('span', { class: 'n' }, n))); }
    if (S.closedCh.has(ch) && !f) continue; const r = R.get(it.id), off = S.hidden.has(it.id);
    out.push(h('div', { class: 'mq-it' + (it.id === S.itemId ? ' on' : '') + (off ? ' off' : ''), onclick: () => pickItem(it.id), ondblclick: () => itemSheet(it), title: 'Clic : tracer cet ouvrage · double-clic : le modifier' },
      h('i', { style: `background:${it.color || PAL[0]}` }, ic(it.tool === 'count' ? 'dot' : it.tool === 'len' ? 'ruler' : 'rect')),
      h('div', { class: 'nm' }, h('b', null, it.name || '(sans nom)'), h('span', { class: 'muted' }, [it.code, fLabel(it), usedVars(fOf(it)).includes('H') && has(it.H) ? 'H ' + it.H : '', usedVars(fOf(it)).includes('E') && has(it.E) ? 'E ' + it.E : '', num(it.K) ? '+' + fq(num(it.K), 0) + ' %' : '', num(it.pu) ? fmtEur(num(it.pu)) : ''].filter(Boolean).join(' · '))),
      h('div', { class: 'q' }, h('b', null, fqi(r.tot, it)), ' ', it.unit || ''),
      h('button', { class: 'mq-mini', title: off ? 'Afficher sur le plan' : 'Masquer sur le plan', onclick: e => { e.stopPropagation(); off ? S.hidden.delete(it.id) : S.hidden.add(it.id); refresh(); } }, ic(off ? 'eyeoff' : 'eye')),
      h('button', { class: 'mq-mini', title: 'Modifier l’ouvrage', onclick: e => { e.stopPropagation(); itemSheet(it); } }, ic('pen'))));
  }
  if (all.length && !its.length) out.push(h('div', { class: 'mq-empty muted' }, 'Aucun ouvrage ne correspond.'));
  if (anyPu) out.push(h('div', { class: 'mq-tot' }, h('span', null, 'Total HT · ' + (S.scope === 'all' ? 'tous niveaux' : scopeLabel())), h('span', null, fmtEur(amount))));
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
    const row = h('div', { class: 'mq-ln' + (on ? ' on' : '') + (q < 0 ? ' neg' : ''), 'data-id': m.id, onclick: on ? null : () => { S.sel = m.id; S.hole = false; S.cur = null; focusM(m); refresh(); } },
      h('span', { class: 'lv' }, mLv(m)), h('span', null, m.label || (m.tool === 'man' ? 'Ligne manuelle' : TOOLS[m.tool])), h('b', { class: 'q' }, fqi(q, it) + ' ' + (it.unit || '')), h('span', { class: 'dm muted' }, dims(m, it)));
    if (on) row.append(editor(m, it)); out.push(row);
  }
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
    f.push(lab('Hauteur H (m)', inp('H', has(it.H) ? String(it.H) : '—')), lab('Épaisseur E (m)', inp('E', has(it.E) ? String(it.E) : '—')));
    const ck = h('input', { type: 'checkbox', checked: !!m.neg, onchange: () => set('neg', ck.checked) }); f.push(h('label', { class: 'ck', title: 'La quantité de cette mesure est retranchée du total' }, ck, 'En déduction'));
    f.push(lab('Ajustement (formule ajoutée à la quantité)', inp('adj', 'ex. -2*0,93*2,04 pour deux portes', badF), 'w3'));
    f.push(h('div', { class: 'rd' }, rd + (m.sc ? ` · échelle locale ×${fq(1 / m.sc, 2)}` : '')));
  }
  const acts = h('div', { class: 'acts' });
  if (m.tool !== 'man') acts.append(A('copy', 'Autres ouvrages', () => copyItemsSheet(m), '', 'Réutiliser ce tracé pour d’autres ouvrages (sol → plinthes, peinture…)'), m.scope ? '' : A('layers', 'Autres niveaux', () => copyLevelsSheet([m]), '', 'Recopier ce tracé sur d’autres niveaux'));
  if (m.tool === 'area' && m.shape !== 'circle') { acts.append(A('hole', S.hole ? 'Trémie en cours…' : 'Trémie', toggleHole, S.hole ? 'on' : '', 'Tracer un vide à déduire')); if ((m.holes || []).length) acts.append(A('undo', 'Retirer les trémies', () => set('holes', ''))); }
  if (m.tool === 'len' && m.pts.length > 2) acts.append(A('poly', m.closed ? 'Ouvrir' : 'Fermer', () => set('closed', !m.closed)));
  acts.append(A('trash', 'Supprimer', () => del(meas().find(x => x.id === m.id)), 'da'));
  return h('div', { class: 'mq-ed', onclick: stop }, ...f, acts);
}
function addManual(it) { const cs = S.scope === 'all' ? '' : curScope(); const m = { id: uid(), itemId: it.id, levelId: S.scope === 'all' || cs ? '' : V.levelId, scope: cs, tool: 'man', shape: 'pt', pts: [], label: S.loc || '', expr: '1' }; put(m, null); S.sel = m.id; refresh(); setTimeout(() => { const e = S.eDet.querySelector('[data-k="expr"]'); if (e) { e.focus(); e.select(); } }, 30); }

/* ---------- ouvrages ---------- */
const nextColor = () => { const used = (P.mqi || []).map(i => i.color); return PAL.find(c => !used.includes(c)) || PAL[(P.mqi || []).length % PAL.length]; };
function itemSheet(it0) {
  const isNew = !it0, cur = itemById(S.itemId);
  const t = it0 ? { ...it0 } : { id: uid(), chap: cur ? cur.chap || '' : '', code: '', name: '', unit: 'm²', tool: 'area', formula: 'S', H: '', E: '', K: '', pu: '', color: nextColor(), ord: (P.mqi || []).length };
  const used = !isNew && meas().some(m => m.itemId === t.id && m.tool !== 'man');
  const I = (k, ph, type) => { const e = h('input', { value: t[k] ?? '', placeholder: ph || '', type: type || 'text', oninput: () => t[k] = e.value }); return e; };
  const name = I('name', 'ex. Cloison 98/48 BA13'), chap = I('chap', 'ex. 07 Cloisons – doublages'), code = I('code', 'ex. 7.2.1'); chap.setAttribute('list', 'mqChaps'); const unit = I('unit', 'm²'); unit.setAttribute('list', 'mqUnits');
  const dlists = [h('datalist', { id: 'mqChaps' }, [...new Set((P.mqi || []).map(i => i.chap).filter(Boolean))].map(c => h('option', { value: c }))), h('datalist', { id: 'mqUnits' }, UNITS.map(u => h('option', { value: u })))];
  const calcBox = h('div'), free = h('input', { value: t.formula || '', placeholder: 'ex. L*H-1,5 ou max(S;10)', oninput: () => { t.formula = free.value; chk(); } }), chkEl = h('div', { class: 'muted', style: 'margin-top:5px' });
  const chk = () => { const r = evalF(t.formula || defF(t.tool), { N: 3, L: 10, S: 20, P: 18, H: num(t.H) || 2.5, E: num(t.E) || 0.2 }); chkEl.textContent = r == null ? 'Formule illisible. Variables : N nombre · L longueur · S surface · P périmètre · H hauteur · E épaisseur.' : `Essai avec N 3, L 10 m, S 20 m², P 18 m : ${fq(r, 3)} ${t.unit || ''}`; chkEl.style.color = r == null ? 'var(--red2)' : ''; };
  const fillCalc = () => {
    const opts = [...CALC.filter(c => c[2] === t.tool || (t.tool === 'area' && c[0] === 'N') || (t.tool === 'len' && c[0] === 'N')).map(c => [c[0], `${c[1]}  (${c[0]})`]), ['*', 'Formule libre…']];
    const known = opts.some(o => o[0] === (t.formula || defF(t.tool))), sel = selectEl(opts, known ? t.formula || defF(t.tool) : '*', v => { if (v === '*') { free.hidden = false; free.focus(); } else { t.formula = v; free.value = v; free.hidden = true; const c = CALC.find(c => c[0] === v); if (c && c[0] !== 'N') { t.unit = c[3]; unit.value = c[3]; } } chk(); });
    free.hidden = known; calcBox.replaceChildren(sel, h('div', { style: 'height:6px' }), free, chkEl); chk();
  };
  const toolSeg = segCtrl([['count', 'Comptage'], ['len', 'Linéaire'], ['area', 'Surface']], t.tool, v => { t.tool = v; t.formula = defF(v); free.value = t.formula; t.unit = v === 'count' ? 'U' : v === 'len' ? 'ml' : 'm²'; unit.value = t.unit; fillCalc(); });
  if (used) toolSeg.querySelectorAll('button').forEach(b => b.disabled = true);
  const sw = h('div', { class: 'mq-sw' }); const col = h('input', { type: 'color', value: t.color, style: 'width:46px;height:30px;padding:2px', oninput: () => { t.color = col.value; drawSw(); } });
  const drawSw = () => sw.replaceChildren(...PAL.map(c => h('button', { type: 'button', class: c.toLowerCase() === (t.color || '').toLowerCase() ? 'on' : '', style: `background:${c}`, onclick: () => { t.color = c; col.value = c; drawSw(); } })), col); drawSw();
  fillCalc();
  const acts = [];
  if (!isNew) acts.push({ label: 'Supprimer', cls: 'danger left', keep: true, onClick: () => { const n = meas().filter(m => m.itemId === t.id).length; confirmBox('Supprimer l’ouvrage', `Supprimer « ${t.name} »${n ? ` et ses ${n} ligne${n > 1 ? 's' : ''} de métré` : ''} ? Cette suppression ne peut pas être annulée.`, 'Supprimer', () => { for (const m of meas().filter(m => m.itemId === t.id)) removeItem('mqm', m.id); removeItem('mqi', t.id); S.undo = S.undo.filter(e => (e.a || e.b).itemId !== t.id); S.redo = []; if (S.itemId === t.id) { S.itemId = null; S.tool = 'sel'; } S.sel = null; sh.close(); refresh(); }, true); } },
    { label: 'Dupliquer', keep: true, onClick: () => { const c = { ...t, id: uid(), name: (t.name || '') + ' (copie)', color: nextColor(), ord: (P.mqi || []).length }; upsert('mqi', c); sh.close(); S.itemId = c.id; refresh(); itemSheet(c); } });
  acts.push({ label: 'Annuler' }, { label: isNew ? 'Créer' : 'Enregistrer', cls: 'pri', onClick: () => {
    t.name = (t.name || '').trim(); if (!t.name) { toast('Donnez un nom à l’ouvrage'); name.focus(); return false; }
    if (evalF(t.formula || defF(t.tool), { N: 1, L: 1, S: 1, P: 1, H: 1, E: 1 }) == null) { toast('Formule illisible'); return false; }
    t.chap = (t.chap || '').trim(); t.unit = (t.unit || '').trim(); upsert('mqi', t); if (isNew) pickItem(t.id); else refresh(); } });
  const sh = sheet(isNew ? 'Nouvel ouvrage' : 'Modifier l’ouvrage', [...dlists, field('Désignation', name),
    h('div', { class: 'mq-g2' }, field('Chapitre / lot', chap), field('Code', code)),
    field('Saisie sur le plan', toolSeg, used ? h('div', { class: 'muted', style: 'margin-top:5px' }, 'Le type de saisie ne change plus une fois des tracés faits.') : null),
    h('div', { class: 'mq-g2' }, field('Calcul de la quantité', calcBox), field('Unité', unit)),
    h('div', { class: 'mq-g3' }, field('Hauteur H par défaut (m)', I('H', 'ex. 2,50')), field('Épaisseur E par défaut (m)', I('E', 'ex. 0,20')), field('Pertes / majoration (%)', I('K', '0'))),
    h('div', { class: 'mq-g2' }, field('Prix unitaire HT (€)', I('pu', 'facultatif')), field('Couleur sur le plan', sw))], acts);
  setTimeout(() => { if (isNew) name.focus(); }, 80);
}
const LIB = `Gros œuvre|Dalle béton (volume)|m³|area|S*E||0,20
Gros œuvre|Voile béton (volume)|m³|len|L*H*E|2,50|0,18
Gros œuvre|Coffrage de voile (2 faces)|m²|len|L*H*2|2,50|
Gros œuvre|Chape|m²|area|S||
Gros œuvre|Réservation / carottage|U|count|N||
Gros œuvre|Saignée / rebouchage|ml|len|L||
Cloisons – doublages|Cloison 72/48|m²|len|L*H|2,50|
Cloisons – doublages|Cloison 98/48|m²|len|L*H|2,50|
Cloisons – doublages|Cloison SAA / SAD|m²|len|L*H|2,50|
Cloisons – doublages|Doublage collé|m²|len|L*H|2,50|
Cloisons – doublages|Gaine technique|m²|len|L*H|2,50|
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
Peinture|Peinture murs (périmètre × hauteur)|m²|area|P*H|2,50|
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
Façades – étanchéité|Garde-corps|ml|len|L||`.split('\n').map(l => { const [chap, name, unit, tool, formula, H, E] = l.split('|'); return { chap, name, unit, tool, formula, H, E }; });
function addItems(list) {
  let n = 0, ord = (P.mqi || []).length; const ex = new Set((P.mqi || []).map(i => noAcc((i.chap || '') + '|' + i.name)));
  for (const d of list) { if (ex.has(noAcc((d.chap || '') + '|' + d.name))) continue; upsert('mqi', { id: uid(), chap: d.chap || '', code: d.code || '', name: d.name, unit: d.unit, tool: d.tool, formula: d.formula || defF(d.tool), H: d.H || '', E: d.E || '', K: '', pu: d.pu || '', color: nextColor(), ord: ord++ }); n++; }
  return n;
}
function libSheet() {
  const pickd = new Set(), box = h('div'); let chap = null;
  for (const [i, d] of LIB.entries()) {
    if (d.chap !== chap) { chap = d.chap; const c = chap; box.append(h('div', { class: 'sec', style: 'cursor:pointer', title: 'Tout cocher / décocher', onclick: () => { const ids = LIB.map((x, j) => x.chap === c ? j : -1).filter(j => j >= 0), all = ids.every(j => pickd.has(j)); ids.forEach(j => { all ? pickd.delete(j) : pickd.add(j); box.querySelector(`[data-i="${j}"]`).checked = !all; }); } }, chap)); }
    const ck = h('input', { type: 'checkbox', 'data-i': i, onchange: () => ck.checked ? pickd.add(i) : pickd.delete(i) });
    box.append(h('label', { style: 'display:flex;align-items:center;padding:6px 2px;border-bottom:1px solid var(--line);cursor:pointer;font-size:14.5px' }, ck, h('span', { style: 'flex:1' }, d.name), h('span', { class: 'muted' }, `${d.unit} · ${d.formula}`)));
  }
  sheet('Bibliothèque d’ouvrages types', [h('p', { class: 'muted', style: 'margin:0 0 6px' }, 'Cochez les ouvrages à ajouter. Tout reste modifiable ensuite : nom, formule, hauteur, prix.'), box],
    [{ label: 'Annuler' }, { label: 'Ajouter la sélection', cls: 'pri', onClick: () => { if (!pickd.size) { toast('Rien de coché'); return false; } const n = addItems([...pickd].sort((a, b) => a - b).map(i => LIB[i])); toast(n + ' ouvrage' + (n > 1 ? 's ajoutés' : ' ajouté')); refresh(); } }]);
}
/* --- import d'une DPGF Excel : une ligne avec unité = un ouvrage, une ligne de texte sans unité = un chapitre --- */
const UNIT_RE = /^(u|un|unité|unite|ens|ens\.|ft|forf|forfait|pce|pièce|piece|nb|ml|m|m2|m²|m3|m³|kg|t|h|j|l)$/i;
function dpgfPick() { const inp = h('input', { type: 'file', accept: '.xlsx,.xlsm,.xls,.csv', onchange: async () => { const f = inp.files[0]; if (!f) return; try { dpgfSheet(parseDpgf(new Uint8Array(await f.arrayBuffer())), f.name); } catch (e) { console.error(e); toast('Fichier illisible : ' + (e.message || e)); } } }); inp.click(); }
function parseDpgf(data) {
  const wb = XLSX.read(data, { type: 'array' }); let best = null;
  for (const n of wb.SheetNames) { const rows = XLSX.utils.sheet_to_json(wb.Sheets[n], { header: 1, defval: '' }); const nc = Math.max(0, ...rows.map(r => r.length)); let ucol = -1, un = 0;
    for (let c = 0; c < nc; c++) { const k = rows.filter(r => UNIT_RE.test(String(r[c] ?? '').trim())).length; if (k > un) { un = k; ucol = c; } }
    if (ucol < 0 || un < 2) continue; let dcol = -1, dl = 0;
    for (let c = 0; c < ucol; c++) { const tx = rows.map(r => String(r[c] ?? '').trim()).filter(s => s && !/^[\d.,\s]+$/.test(s)); const avg = tx.reduce((a, s) => a + s.length, 0) / (rows.length || 1); if (avg > dl) { dl = avg; dcol = c; } }
    if (dcol < 0) continue; let ccol = -1; for (let c = 0; c < dcol; c++) if (rows.filter(r => /^[\dA-Za-z][\w.\-]{0,11}$/.test(String(r[c] ?? '').trim())).length > un / 3) { ccol = c; break; }
    if (!best || un > best.un) best = { rows, ucol, dcol, ccol, un, sheet: n };
  }
  if (!best) throw new Error('aucune colonne « unité » reconnue (U, ml, m², m³…)');
  const out = []; let chap = '';
  for (const r of best.rows) {
    const name = String(r[best.dcol] ?? '').replace(/\s+/g, ' ').trim(), unit = String(r[best.ucol] ?? '').trim(), code = best.ccol >= 0 ? String(r[best.ccol] ?? '').trim() : ''; if (!name || /^(désignation|designation|libellé|libelle|description)/i.test(name)) continue;
    if (!UNIT_RE.test(unit)) { if (name.length < 90 && !/^(total|sous-total|montant|tva)/i.test(name)) chap = (code ? code + ' ' : '') + name; continue; }
    const u = unit.toLowerCase().replace('m2', 'm²').replace('m3', 'm³'), nu = /^(m²)$/.test(u) ? 'm²' : /^(m³)$/.test(u) ? 'm³' : /^(ml|m)$/.test(u) ? 'ml' : /^(u|un|unité|unite|nb|pce|pièce|piece)$/.test(u) ? 'U' : unit;
    const tool = nu === 'm²' || nu === 'm³' ? 'area' : nu === 'ml' ? 'len' : 'count';
    out.push({ chap, code, name: name.slice(0, 140), unit: nu, tool, formula: nu === 'm³' ? 'S*E' : defF(tool) });
  }
  return out;
}
function dpgfSheet(list, fname) {
  if (!list.length) return toast('Aucun ouvrage reconnu dans ce fichier');
  const chs = new Set(list.map(d => d.chap)).size, tb = h('table', { class: 'mq-t' }, h('tr', null, h('th', null, 'Chapitre'), h('th', null, 'Code'), h('th', null, 'Désignation'), h('th', null, 'U'), h('th', null, 'Saisie')));
  for (const d of list.slice(0, 60)) tb.append(h('tr', null, h('td', null, d.chap), h('td', null, d.code), h('td', null, d.name), h('td', null, d.unit), h('td', null, TOOLS[d.tool])));
  sheet('Importer la DPGF', [h('p', { class: 'muted', style: 'margin:0 0 10px' }, `${fname} : ${list.length} ouvrages dans ${chs} chapitre${chs > 1 ? 's' : ''}. Le type de saisie est déduit de l’unité et reste modifiable.` + (list.length > 60 ? ' Aperçu des 60 premiers.' : '')), tb],
    [{ label: 'Annuler' }, { label: `Importer ${list.length} ouvrages`, cls: 'pri', onClick: () => { const n = addItems(list); toast(n + ' ouvrage' + (n > 1 ? 's importés' : ' importé') + (n < list.length ? ` (${list.length - n} déjà présents)` : '')); refresh(); } }], { wide: true });
}

/* ---------- copies ---------- */
function levelsWithPlan() { return levels().filter(L => P.plans.some(p => p.levelId === L.id && !p.archived && isCal(p) && !isDet(p))); }
function copyLevelsSheet(ms, title) {
  ms = ms.filter(m => !m.scope); if (!ms.length) return toast('Rien à copier : un plan de détail vaut déjà pour tous les niveaux'); const src = new Set(ms.map(m => m.levelId)), pickd = new Set();
  const list = levelsWithPlan().filter(L => !(src.size === 1 && src.has(L.id))).map(L => { const ck = h('input', { type: 'checkbox', onchange: () => ck.checked ? pickd.add(L.id) : pickd.delete(L.id) }); return h('label', { style: 'display:flex;align-items:center;padding:9px 2px;border-bottom:1px solid var(--line);cursor:pointer;font-size:15px' }, ck, L.name); });
  sheet(title || 'Recopier sur d’autres niveaux', [h('p', { class: 'muted', style: 'margin:0 0 8px' }, `${ms.length} tracé${ms.length > 1 ? 's' : ''} recopié${ms.length > 1 ? 's' : ''} à la même position (repère du chantier). Pratique pour les étages courants ; chaque copie reste modifiable.`), ...list],
    [{ label: 'Annuler' }, { label: 'Recopier', cls: 'pri', onClick: () => { if (!pickd.size) { toast('Cochez au moins un niveau'); return false; } let n = 0; for (const id of pickd) for (const m of ms) { if (m.levelId === id) continue; const c = clone(m); c.id = uid(); c.levelId = id; put(c, null); n++; } toast(n + ' tracé' + (n > 1 ? 's créés' : ' créé')); refresh(); } }]);
}
function copyItemsSheet(m) {
  const pickd = new Set(), its = items().filter(i => i.id !== m.itemId); if (!its.length) return toast('Créez d’abord un autre ouvrage');
  const list = its.map(i => { const ck = h('input', { type: 'checkbox', onchange: () => ck.checked ? pickd.add(i.id) : pickd.delete(i.id) }); return h('label', { style: 'display:flex;align-items:center;gap:6px;padding:8px 2px;border-bottom:1px solid var(--line);cursor:pointer;font-size:14.5px' }, ck, h('i', { style: `width:12px;height:12px;border-radius:4px;background:${i.color};flex:none` }), h('span', { style: 'flex:1' }, i.name), h('span', { class: 'muted' }, `${fLabel(i)} · ${i.unit || ''}`)); });
  sheet('Réutiliser ce tracé pour d’autres ouvrages', [h('p', { class: 'muted', style: 'margin:0 0 8px' }, 'Le même tracé est compté pour chaque ouvrage coché, avec la formule de l’ouvrage : une pièce donne le sol (S), les plinthes (P), la peinture des murs (P × H)…'), ...list],
    [{ label: 'Annuler' }, { label: 'Créer les lignes', cls: 'pri', onClick: () => { if (!pickd.size) { toast('Cochez au moins un ouvrage'); return false; } for (const id of pickd) { const c = clone(m); c.id = uid(); c.itemId = id; delete c.adj; delete c.H; delete c.E; put(c, null); } toast(pickd.size + ' ligne' + (pickd.size > 1 ? 's créées' : ' créée')); refresh(); } }]);
}
function moreSheet() {
  const L = levelById(V.levelId), here = meas().filter(m => !m.scope && m.levelId === V.levelId && m.tool !== 'man');
  const item = (icn, l, d, f) => h('button', { class: 'list-btn', onclick: () => { sh.close(); f(); } }, h('i', null, ic(icn)), h('span', { style: 'display:flex;flex-direction:column;gap:2px' }, l, h('span', { class: 'muted' }, d)), ic('chev', 'chev'));
  const sh = sheet('Métré', [item('layers', 'Bibliothèque d’ouvrages types', 'Cloisons, plafonds, sols, peinture, élec, plomberie…', libSheet),
    item('upload', 'Importer une DPGF (Excel)', 'Crée les chapitres et les ouvrages à partir de votre bordereau', dpgfPick),
    item('copy', `Recopier le métré du ${L ? L.name : 'niveau'} sur d’autres niveaux`, `${here.length} tracé${here.length > 1 ? 's' : ''} sur ce niveau`, () => copyLevelsSheet(here, `Recopier le métré du ${L ? L.name : 'niveau'}`)),
    item('trash', `Effacer le métré du ${L ? L.name : 'niveau'}`, 'Les ouvrages sont conservés', () => { if (!here.length) return toast('Aucun tracé sur ce niveau'); confirmBox('Effacer le métré', `Effacer les ${here.length} tracés du ${L.name} ? (Ctrl+Z pour revenir en arrière)`, 'Effacer', () => { for (const m of here) put(null, m); S.sel = null; refresh(); }, true); }),
    item('info', 'Raccourcis et mode d’emploi', 'Clavier, souris, formules', helpSheet)]);
}
function helpSheet() {
  const rows = [['Clic', 'Poser un point'], ['Double-clic · Entrée · clic droit', 'Terminer le tracé'], ['Retour arrière', 'Retirer le dernier point'], ['Échap', 'Abandonner le tracé, puis revenir à la sélection'], ['Maj maintenue', 'Inverser l’ortho le temps d’un point'],
    ['V · P · R · C', 'Sélection · point par point · rectangle · cercle'], ['D', 'Trémie dans la surface sélectionnée'], ['F', 'Fermer la polyligne en cours'], ['O · A · E', 'Ortho · accrochage · étiquettes'],
    ['Glisser un carré', 'Déplacer un point de la mesure sélectionnée'], ['Glisser un rond', 'Ajouter un point au milieu d’un segment'], ['Alt + clic sur un point', 'Retirer ce point'], ['Suppr', 'Effacer la mesure sélectionnée'], ['Ctrl+Z · Ctrl+Y', 'Annuler · rétablir'], ['Molette · glisser', 'Zoom · déplacement du plan'], ['Page préc. / suiv.', 'Changer de niveau']];
  sheet('Mode d’emploi du métré', [h('table', { class: 'mq-kbd', style: 'width:100%;border-collapse:collapse' }, rows.map(r => h('tr', null, h('td', null, r[0]), h('td', null, r[1])))),
    h('div', { class: 'sec' }, 'Formules'), h('p', { style: 'margin:0;font-size:14px;line-height:1.5' }, 'Variables : N nombre · L longueur · S surface (trémies déduites) · P périmètre · H hauteur · E épaisseur. Opérations + − × / ^ et parenthèses. Fonctions : min(a;b), max(a;b), arrondi(x;n), sup(x), inf(x), racine(x), pi. Exemples : cloison L*H · dalle S*E · peinture des murs P*H · carrelage avec 8 % de chutes : mettez 8 dans « Pertes ».'),
    h('div', { class: 'sec' }, 'Bon à savoir'), h('p', { style: 'margin:0;font-size:14px;line-height:1.5' }, 'Les tracés sont enregistrés dans le repère du chantier : ils restent en place quand un plan change d’indice et se retrouvent sur tous les lots du même niveau. Le métré se synchronise comme les constats.')], [{ label: 'Fermer' }]);
}

/* ---------- récapitulatif et exports ---------- */
function recapSheet() {
  let scope = 'all', lines = false, byLv = false; const box = h('div');
  const render = () => {
    const R = recap(scope).filter(r => scope === 'all' || r.lines.length), lv = byLv ? levels().filter(L => R.some(r => r.by[L.id])) : [], anyPu = R.some(r => num(r.it.pu)), anyK = R.some(r => num(r.it.K));
    const tb = h('table', { class: 'mq-t' }, h('tr', null, h('th', null, 'Code'), h('th', null, 'Désignation'), h('th', null, 'U'), ...lv.map(L => h('th', { class: 'r' }, L.name)), h('th', { class: 'r' }, 'Quantité'), anyK ? h('th', { class: 'r' }, 'Pertes') : null, anyK ? h('th', { class: 'r' }, 'Retenu') : null, anyPu ? h('th', { class: 'r' }, 'PU HT') : null, anyPu ? h('th', { class: 'r' }, 'Montant HT') : null));
    const nc = 4 + lv.length + (anyK ? 2 : 0) + (anyPu ? 2 : 0); let chap = null, tot = 0;
    for (const r of R) {
      const it = r.it, ch = it.chap || 'Sans chapitre'; if (ch !== chap) { chap = ch; const st = R.filter(x => (x.it.chap || 'Sans chapitre') === ch).reduce((a, x) => a + x.amount, 0); tb.append(h('tr', { class: 'ch' }, h('td', { colspan: anyPu ? nc - 1 : nc }, ch), anyPu ? h('td', { class: 'r' }, st ? fmtEur(st) : '') : null)); }
      tot += r.amount;
      tb.append(h('tr', null, h('td', null, it.code || ''), h('td', null, h('i', { class: 'sw', style: `background:${it.color}` }), it.name), h('td', null, it.unit || ''), ...lv.map(L => h('td', { class: 'r' }, r.by[L.id] ? fqi(r.by[L.id], it) : '')), h('td', { class: 'r' }, h('b', null, fqi(r.raw, it))),
        anyK ? h('td', { class: 'r' }, num(it.K) ? fq(num(it.K), 0) + ' %' : '') : null, anyK ? h('td', { class: 'r' }, fqi(r.tot, it)) : null, anyPu ? h('td', { class: 'r' }, num(it.pu) ? fmtEur(num(it.pu)) : '') : null, anyPu ? h('td', { class: 'r' }, num(it.pu) ? fmtEur(r.amount) : '') : null));
      if (lines) for (const l of r.lines) tb.append(h('tr', { class: 'ln' }, h('td'), h('td', { colspan: 2 + lv.length }, `${mLvLong(l.m)}${l.m.label ? ' · ' + l.m.label : ''} — ${dims(l.m, it)}`), h('td', { class: 'r' }, fqi(l.q, it)), anyK ? h('td', { colspan: 2 }) : null, anyPu ? h('td', { colspan: 2 }) : null));
    }
    if (anyPu) tb.append(h('tr', { class: 'tt' }, h('td', { colspan: nc - 1 }, 'Total HT'), h('td', { class: 'r' }, fmtEur(tot))));
    box.replaceChildren(R.length ? tb : h('p', { class: 'muted' }, 'Aucune ligne de métré pour l’instant.'));
  };
  const ck = (l, get, set) => { const c = h('input', { type: 'checkbox', checked: get(), onchange: () => { set(c.checked); render(); } }); return h('label', { style: 'display:flex;align-items:center;font-size:14px;cursor:pointer' }, c, l); };
  const busy = async (b, f) => { try { await f(); } catch (e) { console.error(e); toast('Export impossible : ' + (e.message || e)); } };
  render();
  sheet('Récapitulatif du métré', [h('div', { class: 'row', style: 'flex-wrap:wrap;gap:8px 18px;margin-bottom:12px' }, h('div', { style: 'min-width:260px' }, segCtrl([['all', 'Tous niveaux'], ['level', scopeLabel() + ' seul']], scope, v => { scope = v; render(); })),
    ck('Détail des lignes', () => lines, v => lines = v), ck('Ventilation par niveau', () => byLv, v => byLv = v)), box],
    [{ label: 'Copier (collage Excel)', cls: 'left', keep: true, onClick: () => { const R = recap(scope).filter(r => scope === 'all' || r.lines.length); const t = [['Chapitre', 'Code', 'Désignation', 'U', 'Quantité', 'PU HT', 'Montant HT'].join('\t'), ...R.map(r => [r.it.chap || '', r.it.code || '', r.it.name, r.it.unit || '', String(Math.round(r.tot * 1e3) / 1e3).replace('.', ','), num(r.it.pu) ? String(num(r.it.pu)).replace('.', ',') : '', num(r.it.pu) ? String(Math.round(r.amount * 100) / 100).replace('.', ',') : ''].join('\t'))].join('\n'); navigator.clipboard.writeText(t).then(() => toast('Tableau copié : collez-le dans Excel'), () => toast('Copie refusée par le navigateur')); } },
      { label: 'Excel', keep: true, onClick: () => busy(0, () => dl(xlsxBlob(scope), `Métré ${P.info.name} ${stamp()}.xlsx`)) },
      { label: 'PDF avec plans', keep: true, onClick: () => busy(0, async () => { toast('Préparation du PDF…', 8000); dl(await pdfBlob(scope, lines), `Métré ${P.info.name} ${stamp()}.pdf`); }) },
      { label: 'Fermer', cls: 'pri' }], { wide: true });
}
function xlsxBlob(scope = 'all') {
  const R = recap(scope).filter(r => scope === 'all' || r.lines.length), lv = levels().filter(L => R.some(r => r.by[L.id])), wb = XLSX.utils.book_new(), C = XLSX.utils.encode_col, rd = (v, d = 3) => Math.round(v * 10 ** d) / 10 ** d;
  const head = ['Chapitre', 'Code', 'Désignation', 'U', ...lv.map(L => L.name), 'Quantité', 'Pertes %', 'Quantité retenue', 'PU HT', 'Montant HT'], q = 4 + lv.length, r0 = 5;
  const aoa = [[`Métré — ${P.info.name}`], [`Édité le ${new Date().toLocaleDateString('fr-FR')} · ${scope === 'all' ? 'tous niveaux' : scopeLabel()}`], [], head];
  R.forEach((r, i) => { const n = r0 + i, d = decOf(r.it); aoa.push([r.it.chap || '', r.it.code || '', r.it.name, r.it.unit || '', ...lv.map(L => rd(r.by[L.id] || 0)), rd(r.raw), num(r.it.K), { t: 'n', v: rd(r.tot, Math.max(d, 2)), f: `ROUND(${C(q)}${n}*(1+${C(q + 1)}${n}/100),${Math.max(d, 2)})` }, num(r.it.pu) || '', { t: 'n', v: rd(r.amount, 2), f: `ROUND(${C(q + 2)}${n}*${C(q + 3)}${n},2)` }]); });
  if (R.length) aoa.push([], ['', '', 'TOTAL HT', '', ...lv.map(() => ''), '', '', '', '', { t: 'n', v: rd(R.reduce((a, r) => a + r.amount, 0), 2), f: `SUM(${C(q + 4)}${r0}:${C(q + 4)}${r0 + R.length - 1})` }]);
  const s1 = XLSX.utils.aoa_to_sheet(aoa); s1['!cols'] = [22, 9, 44, 6, ...lv.map(() => 10), 11, 9, 15, 11, 14].map(w => ({ wch: w })); XLSX.utils.book_append_sheet(wb, s1, 'Récapitulatif');
  const min = []; for (const r of R) for (const l of r.lines) { const m = l.m, v = vars(m, r.it); min.push({ Chapitre: r.it.chap || '', Code: r.it.code || '', Ouvrage: r.it.name, Niveau: mLvLong(m), Localisation: m.label || '', Saisie: TOOLS[m.tool], N: m.tool === 'man' ? '' : v.N, 'L (m)': m.tool === 'man' ? '' : rd(v.L), 'S (m²)': m.tool === 'man' ? '' : rd(v.S), 'P (m)': m.tool === 'man' ? '' : rd(v.P), 'H (m)': v.H || '', 'E (m)': v.E || '', Formule: m.tool === 'man' ? String(m.expr ?? '') : fOf(r.it), Ajustement: m.adj || '', Coefficient: has(m.mult) ? num(m.mult) : 1, Déduction: m.neg ? 'oui' : '', Quantité: rd(l.q), Unité: r.it.unit || '' }); }
  const s2 = XLSX.utils.json_to_sheet(min.length ? min : [{ Ouvrage: 'Aucune ligne' }]); s2['!cols'] = [22, 9, 36, 8, 22, 10, 6, 9, 9, 9, 7, 7, 14, 16, 10, 9, 11, 7].map(w => ({ wch: w })); XLSX.utils.book_append_sheet(wb, s2, 'Minute de métré');
  const loc = new Map(); for (const r of R) for (const l of r.lines) { const k = (l.m.label || '(sans localisation)') + '\u0001' + mKey(l.m) + '\u0001' + r.it.id; const e = loc.get(k) || { Localisation: l.m.label || '(sans localisation)', Niveau: mLvLong(l.m), Chapitre: r.it.chap || '', Ouvrage: r.it.name, Quantité: 0, Unité: r.it.unit || '' }; e.Quantité = rd(e.Quantité + l.q); loc.set(k, e); }
  const s3 = XLSX.utils.json_to_sheet([...loc.values()].sort((a, b) => a.Localisation.localeCompare(b.Localisation, 'fr', { numeric: true })).concat(loc.size ? [] : [{ Localisation: 'Aucune ligne' }])); s3['!cols'] = [26, 8, 22, 40, 11, 7].map(w => ({ wch: w })); XLSX.utils.book_append_sheet(wb, s3, 'Par localisation');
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
  for (const m of ms) { const it = itemById(m.itemId); if (it) drawM(c, m, it, wd => { const p = toPlanPt(pl, { X: wd[0], Y: wd[1] }); return { x: (p.x - x0) * z, y: (p.y - y0) * z }; }, { labels: true, z: zf, placed }); }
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
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9); const nm = doc.splitTextToSize(px(it.name), cols[1][1] - 7), hh = nm.length * 4 + 2.2; need(hh);
    const c = /^#?([0-9a-f]{6})$/i.exec(it.color || ''); if (c) { const n = parseInt(c[1], 16); doc.setFillColor(n >> 16, (n >> 8) & 255, n & 255); doc.rect(X[1] + 1.5, y + 1.4, 2.6, 2.6, 'F'); }
    cell(0, it.code || '', y + 4); doc.text(nm, X[1] + 5.6, y + 4); cell(2, it.unit || '', y + 4); doc.setFont('helvetica', 'bold'); cell(3, fqi(r.raw, it), y + 4); doc.setFont('helvetica', 'normal'); let k = 4;
    if (anyK) { cell(k++, num(it.K) ? fq(num(it.K), 0) + ' %' : '', y + 4); cell(k++, fqi(r.tot, it), y + 4); } if (anyPu) { cell(k++, num(it.pu) ? fmtEur(num(it.pu)) : '', y + 4); cell(k++, num(it.pu) ? fmtEur(r.amount) : '', y + 4); }
    y += hh; tot += r.amount;
    if (withLines) { doc.setFontSize(7.6); doc.setTextColor(94, 100, 112); for (const l of r.lines) { need(3.8); doc.text(doc.splitTextToSize(px(`${mLvLong(l.m)}${l.m.label ? ' · ' + l.m.label : ''} : ${dims(l.m, it)}`), cols[1][1] + 6)[0], X[1] + 5.6, y + 2.6); cell(3, fqi(l.q, it), y + 2.6); y += 3.7; } doc.setTextColor(18); y += 1; }
    doc.setDrawColor(226, 228, 232); doc.setLineWidth(.15); doc.line(M, y, 198, y);
  }
  if (anyPu) { need(10); doc.setDrawColor(18); doc.setLineWidth(.4); doc.line(M, y + 1, 198, y + 1); doc.setFont('helvetica', 'bold'); doc.setFontSize(10.5); doc.text('Total HT', M + 1.5, y + 6.5); doc.text(px(fmtEur(tot)), 198 - 1.5, y + 6.5, { align: 'right' }); }
  if (!R.length) { doc.setFont('helvetica', 'normal'); doc.setFontSize(10); doc.text('Aucune ligne de métré.', M, y + 5); }
  // plans annotés : une page paysage par niveau (et par plan de détail)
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
  const n = doc.getNumberOfPages(); for (let i = 1; i <= n; i++) { doc.setPage(i); const ps = doc.internal.pageSize; doc.setFont('helvetica', 'normal'); doc.setFontSize(7.5); doc.setTextColor(140); doc.text(`${i} / ${n}`, ps.getWidth() - M, ps.getHeight() - 6, { align: 'right' }); }
  return doc.output('blob');
}

/* ---------- mode, clavier, intégration ---------- */
function mode(m, prev) {
  if (m === 'metre') {
    if (!P) return; ensurePanel(); document.body.classList.add('mq-on'); if (!itemById(S.itemId)) { S.itemId = null; S.tool = 'sel'; } S.lastLevel = V.levelId + '|' + curScope(); cursor(); setTimeout(() => { place(); renderPanel(); status(); }, 0);
  } else if (prev === 'metre') { document.body.classList.remove('mq-on'); S.cur = null; S.cnt = null; S.hover = null; S.drag = null; S.hole = false; V.snapMark = null; if (V.cv) V.cv.style.cursor = ''; if (S.status) S.status.textContent = ''; }
}
function open() { if (wide()) setMode('metre'); else recapSheet(); }
document.addEventListener('keydown', e => {
  if (!ON() || (e.target.closest && e.target.closest('input,textarea,select')) || document.querySelector('.bd')) return; const k = e.key, mod = e.ctrlKey || e.metaKey;
  if (k === 'Shift') { S.shift = true; return updHover(); }
  if (mod && (k === 'z' || k === 'Z')) { e.preventDefault(); return e.shiftKey ? redo() : undo(); } if (mod && (k === 'y' || k === 'Y')) { e.preventDefault(); return redo(); } if (mod || e.altKey) return;
  if (k === 'Enter') { e.preventDefault(); return finish(); } if (k === 'Backspace') { e.preventDefault(); if (S.cur) undo(); return; }
  if (k === 'Delete') { if (!S.cur && S.sel) del(meas().find(m => m.id === S.sel)); return; }
  const c = k.toLowerCase();
  if (c === 'v') setTool('sel'); else if (c === 'p') setTool('draw', 'poly'); else if (c === 'r') setTool('draw', 'rect'); else if (c === 'c') setTool('draw', 'circle'); else if (c === 'd') toggleHole();
  else if (c === 'f') { if (S.cur && S.cur.tool === 'len' && S.cur.pts.length > 2) finish(true); }
  else if (c === 'o') { V.ortho = !V.ortho; localStorage.setItem('mortho', V.ortho ? '1' : '0'); toast(V.ortho ? 'Ortho activé' : 'Ortho coupé'); refresh(); updHover(); }
  else if (c === 'a') { V.snapOn = !V.snapOn; V.snapMark = null; toast(V.snapOn ? 'Accrochage activé' : 'Accrochage coupé'); refresh(); }
  else if (c === 'e') { S.labels = !S.labels; localStorage.setItem('mqlab', S.labels ? '1' : '0'); refresh(); }
});
document.addEventListener('keyup', e => { if (e.key === 'Shift' && ON()) { S.shift = false; updHover(); } });
function boot() {
  if (!V.cv || !$('#tools')) return setTimeout(boot, 200);
  V.cv.addEventListener('pointermove', hoverMove); V.cv.addEventListener('pointerleave', () => { S.mouse = null; if (S.hover) { S.hover = null; V.snapMark = null; requestDraw(); } });
  if (!$('#tools .mq-tab')) { const b = h('button', { 'data-mode': 'metre', class: 'mq-tab', onclick: () => setMode(V.mode === 'metre' ? 'nav' : 'metre') }, h('span', { class: 'pill' }, ic('calc')), h('span', null, 'Métré')); $('#tools').insertBefore(b, $('#bList')); }
  dataListeners.add(() => { if (ON()) { renderPanel(); requestDraw(); } });
}
boot();
window.MQ = { S, mode, open, tap, down, move, up, dragging: () => !!S.drag, finish, esc, draw, evalF, geo, qty, recap, xlsxBlob, pdfBlob, parseDpgf, recapSheet, itemSheet, libSheet, pickItem, setTool, undo, redo, addItems, LIB, renderPanel };
})();
