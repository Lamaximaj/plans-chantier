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
