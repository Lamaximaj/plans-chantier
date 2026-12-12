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
