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
