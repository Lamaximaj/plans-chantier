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
