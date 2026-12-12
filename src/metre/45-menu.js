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
