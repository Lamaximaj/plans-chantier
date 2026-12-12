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
