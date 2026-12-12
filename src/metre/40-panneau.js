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
  if (anyPu && amountHM) out.push(h('div', { class: 'mq-tot', style: 'border-top:0;margin-top:0;padding-top:0;font-weight:600;color:var(--slate)' }, h('span', null, 'dont hors marché'), h('span', null, fmtEur(amountHM))));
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
      h('button', { class: 'tb', style: 'background:#fff;border-color:var(--line)', title: 'Ajouter une ouverture sans la placer — pour la placer : touches 1 à 9, ou clic droit sur le tracé', onclick: ev => ctxMenu(ev.clientX, ev.clientY, opMenu(t => addOpCount(m, t.id))) }, ic('plus'), 'Ajouter')));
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
