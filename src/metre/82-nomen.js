/* ---------- nomenclature des réseaux vectorisés (CFO, CFA, SSI…) : quantités par niveau, sans rien tracer ---------- */
async function vecLoad(pl) { for (let i = 0; i < 100; i++) { const e = vecData(pl); if (e) return e.D; const st = VEC.get(pl.vec); if (st && st.st === 'err') return null; await new Promise(r => setTimeout(r, 150)); } return null; }
async function vecNomen() {
  const out = new Map(), lv = [];
  for (const L of levels()) for (const l of lots()) { const pl = activePlan(l.id, L.id); if (!pl || !pl.vec || !isCal(pl)) continue; const D = await vecLoad(pl); if (!D) continue; if (!lv.includes(L)) lv.push(L);
    for (const o of D.org) { const g = D.leg[o.l], sys = D.sysById[g.sys] || { name: g.sys, color: '#495057' }, k = noAcc(sys.name + '|' + g.text); let e = out.get(k); /* clé sans casse ni accents, comme celle de l'ouvrage créé */ if (!e) out.set(k, e = { sys: sys.name, color: sys.color, text: g.text, by: {}, pts: {}, tot: 0 });
      e.by[L.id] = (e.by[L.id] || 0) + 1; (e.pts[L.id] = e.pts[L.id] || []).push([r4(o.x / 100), r4(o.y / 100)]); e.tot++; } } // organes en centimètres dans le repère du chantier
  return { rows: [...out.values()].sort((a, b) => a.sys.localeCompare(b.sys, 'fr') || a.text.localeCompare(b.text, 'fr', { numeric: true })), lv };
}
function nomenToMetre(N) { // un ouvrage de comptage par organe, un groupe de points par niveau ; relancer remplace les comptages précédents
  let ni = 0, nm = 0;
  for (const r of N.rows) { const key = noAcc(r.sys + '|' + r.text); let it = (P.mqi || []).find(i => noAcc((i.chap || '') + '|' + i.name) === key);
    if (!it) { addItems([{ chap: r.sys, name: r.text, unit: 'U', tool: 'count', formula: 'N', color: r.color, sz: '4.5' }]); it = (P.mqi || []).find(i => noAcc((i.chap || '') + '|' + i.name) === key); ni++; } if (!it) continue;
    for (const L of N.lv) { for (const m of meas().filter(m => m.itemId === it.id && m.levelId === L.id && m.auto === 'vec')) put(null, m); if (r.pts[L.id]) { put({ id: uid(), itemId: it.id, levelId: L.id, scope: '', tool: 'count', shape: 'pt', pts: r.pts[L.id], label: '', auto: 'vec' }, null); nm++; } } }
  return [ni, nm];
}
function nomenXlsx(N) {
  const rows = N.rows.map(r => { const o = { Système: r.sys, Désignation: r.text }; for (const L of N.lv) o[L.name] = r.by[L.id] || ''; o.Total = r.tot; return o; }), wb = XLSX.utils.book_new(), ws = XLSX.utils.json_to_sheet(rows); ws['!cols'] = [30, 46, ...N.lv.map(() => 8), 9].map(w => ({ wch: w })); XLSX.utils.book_append_sheet(wb, ws, 'Nomenclature');
  return new Blob([XLSX.write(wb, { bookType: 'xlsx', type: 'array' })], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
async function nomenSheet() {
  if (!P.plans.some(p => p.vec && !p.archived)) return toast('Aucun plan de réseaux vectorisés sur ce chantier');
  const box = h('div', null, h('p', { class: 'muted' }, 'Lecture des réseaux vectorisés…')); let N = null;
  sheet('Nomenclature des réseaux vectorisés', [h('p', { class: 'muted', style: 'margin:0 0 10px;line-height:1.45;font-size:13.5px' }, 'Organes des plans de réseaux déjà vectorisés (courants forts, courants faibles, appel malade, SSI), comptés par niveau. « Verser dans le métré » crée un ouvrage de comptage par organe, avec ses points sur chaque niveau.'), box],
    [{ label: 'Excel', cls: 'left', keep: true, onClick: () => N && dl(nomenXlsx(N), `Nomenclature réseaux ${P.info.name} ${stamp()}.xlsx`) },
      { label: 'Verser dans le métré', keep: true, onClick: () => { if (!N || !N.rows.length) return; confirmBox('Verser dans le métré', `Créer ou mettre à jour ${N.rows.length} ouvrages de comptage sur ${N.lv.length} niveau${N.lv.length > 1 ? 'x' : ''} ? Les comptages déjà versés sont remplacés ; vos tracés manuels ne sont pas touchés.`, 'Verser', () => { const [ni, nm] = nomenToMetre(N); toast(`${ni} ouvrage${ni > 1 ? 's créés' : ' créé'}, ${nm} comptage${nm > 1 ? 's' : ''} par niveau`); refresh(); }); } }, { label: 'Fermer', cls: 'pri' }], { wide: true });
  N = await vecNomen();
  if (!N.rows.length) return box.replaceChildren(h('p', { class: 'muted' }, 'Réseaux indisponibles (hors connexion ?).'));
  const tb = h('table', { class: 'mq-t' }, h('tr', null, h('th', null, 'Désignation'), ...N.lv.map(L => h('th', { class: 'r' }, L.name)), h('th', { class: 'r' }, 'Total'))); let sys = null;
  for (const r of N.rows) { if (r.sys !== sys) { sys = r.sys; tb.append(h('tr', { class: 'ch' }, h('td', { colspan: N.lv.length + 2 }, sys))); }
    tb.append(h('tr', null, h('td', null, h('i', { class: 'sw', style: `background:${r.color}` }), r.text), ...N.lv.map(L => h('td', { class: 'r' }, r.by[L.id] || '')), h('td', { class: 'r' }, h('b', null, r.tot)))); }
  tb.append(h('tr', { class: 'tt' }, h('td', null, 'Total'), ...N.lv.map(L => h('td', { class: 'r' }, N.rows.reduce((a, r) => a + (r.by[L.id] || 0), 0))), h('td', { class: 'r' }, N.rows.reduce((a, r) => a + r.tot, 0))));
  box.replaceChildren(tb);
}
