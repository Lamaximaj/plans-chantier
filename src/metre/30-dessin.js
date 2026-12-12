/* ---------- dessin ---------- */
function label(c, txt, x, y, col, z = 1, placed) {
  z *= S.lbs; c.font = `700 ${11 * z}px system-ui,-apple-system,"Segoe UI",sans-serif`; const w = c.measureText(txt).width + 12 * z, hh = 18 * z;
  if (placed) { for (let n = 0; n < 8 && placed.some(r => Math.abs(r.x - x) < (r.w + w) / 2 && Math.abs(r.y - y) < (r.h + hh) / 2); n++) y += hh + 2 * z; placed.push({ x, y, w, h: hh }); }
  c.fillStyle = 'rgba(255,255,255,.94)'; roundRect(c, x - w / 2, y - hh / 2, w, hh, 5 * z); c.fill(); c.lineWidth = 1.2 * z; c.strokeStyle = col; c.stroke();
  c.fillStyle = '#121212'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, x, y + .5 * z); c.textAlign = 'left'; c.textBaseline = 'alphabetic';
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
    if (o.sel) { c.lineWidth = 1.5 * z; c.strokeStyle = '#121212'; c.strokeRect(p.x - r - 3 * z, p.y - r - 3 * z, 2 * r + 6 * z, 2 * r + 6 * z); }
    if (o.labels) label(c, mPre(m, it) + '↕ ' + fq(vars(m, it).LV) + ' m' + (fOf(it) !== 'LT' && fOf(it) !== 'LV' ? ' → ' + fqi(Math.abs(qty(m, it)), it) + ' ' + (it.unit || '') : ''), p.x, p.y - r - 12 * z, col, z, o.placed);
  } else if (m.tool === 'count') {
    const r = (num(it.sz) || 6.5) * z;
    for (const p of sp) {
      if (it.sym === 'x') { c.beginPath(); c.moveTo(p.x - r, p.y - r); c.lineTo(p.x + r, p.y + r); c.moveTo(p.x + r, p.y - r); c.lineTo(p.x - r, p.y + r); c.lineWidth = 5.4 * z; c.strokeStyle = '#fff'; c.stroke(); c.lineWidth = 2.8 * z; c.strokeStyle = col; c.stroke(); }
      else { symbol(c, it.sym, p.x, p.y, r); c.fillStyle = col; c.fill(); c.lineWidth = 2 * z; c.strokeStyle = '#fff'; c.stroke(); }
      if (o.sel) { c.lineWidth = 1.5 * z; c.strokeStyle = '#121212'; c.beginPath(); c.arc(p.x, p.y, r * 1.3 + 3 * z, 0, 7); c.stroke(); }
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
        c.fillStyle = '#121212'; c.font = `800 ${10 * z}px system-ui,-apple-system,"Segoe UI",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(i >= 0 && i < 9 ? String(i + 1) : '•', p.x, p.y + .5 * z); c.textAlign = 'left'; c.textBaseline = 'alphabetic'; } }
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
  if (S.box) { const pg = pgByKey(S.box.key), hv = S.hover && S.hover.key === S.box.key ? S.hover.W : null; if (pg && hv) { const a = toS(pg, S.box.a), b = toS(pg, hv); c.save(); c.setLineDash([6, 4]); c.lineWidth = 1.4; c.strokeStyle = '#121212'; c.fillStyle = 'rgba(18,18,18,.06)'; c.fillRect(a.x, a.y, b.x - a.x, b.y - a.y); c.strokeRect(a.x, a.y, b.x - a.x, b.y - a.y); c.restore(); } }
  const sm = selM(); if (sm && sm.tool !== 'man' && pgOf(sm) && itemById(sm.itemId) && !itemOff(itemById(sm.itemId))) { // sélection au-dessus, avec poignées
    const pg = pgOf(sm); drawM(c, sm, itemById(sm.itemId), w => toS(pg, w), { labels: true, sel: true, ppu: ppu(pg) });
    if (sm.tool !== 'count' && S.multi.size < 2) for (const hd of handles(sm)) { c.beginPath(); if (hd.k === 'm') { c.arc(hd.p.x, hd.p.y, 3.6, 0, 7); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 1.4; c.strokeStyle = '#5E6470'; c.stroke(); } else { c.rect(hd.p.x - 4.5, hd.p.y - 4.5, 9, 9); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 1.8; c.strokeStyle = '#121212'; c.stroke(); } }
  }
  if (S.pick && S.pick.pts.length) { const pg = pgByKey(S.pick.key); if (pg) { const a = toS(pg, S.pick.pts[0]), hv = S.hover && S.hover.key === S.pick.key ? toS(pg, S.hover.W) : null; c.save(); c.strokeStyle = '#121212'; c.lineWidth = 2;
    if (hv) { c.setLineDash([6, 4]); c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(hv.x, hv.y); c.stroke(); c.setLineDash([]); label(c, fmtLen(dist(S.pick.pts[0], S.hover.W) * scF(pg, S.pick.pts[0]), pg), (a.x + hv.x) / 2 + 34, (a.y + hv.y) / 2, '#121212'); }
    c.beginPath(); c.arc(a.x, a.y, 4, 0, 7); c.fillStyle = '#fff'; c.fill(); c.stroke(); c.restore(); } }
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
