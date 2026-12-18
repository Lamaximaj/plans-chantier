/* ---------- locaux : nom lu sur le plan, tableau des locaux ---------- */
const NAME_STOP = /^(ep|eu|ev|ef|ec|vb|vh|pl|tv|r|ht|hsp|hsd|nf|dtio|pp\s?\d*|me\s.*|coupe.*|attente.*|ind\.?.*|phase.*|\d+\s?x\s?\d+)$/i;
async function roomInfo(pl, pts) { // textes du plan dans le contour : le plus gros est le nom du local ; une surface écrite sert de contrôle
  const ts = await planTexts(pl), poly = pts.map(w => toPlanPt(pl, { X: w[0], Y: w[1] })), ins = ts.filter(t => inPoly(t.x + (t.w || 0) / 2, t.y - (t.h || 0) / 2, poly)), out = {};
  for (const t of ins) { const m = /(\d{1,4}[.,]\d{1,2})\s*m\s?[²2]/i.exec(t.s); if (m) { out.sp = num(m[1]); break; } }
  const cand = ins.filter(t => t.s.length <= 40 && /[A-Za-zÀ-ÿ]{2}/.test(t.s) && !/^\d+([.,]\d+)?\s*(m²|m2|cm|mm|m)?$/i.test(t.s) && !/m\s?[²2]\b/i.test(t.s) && !NAME_STOP.test(t.s.trim())); if (!cand.length) return out;
  const hm = Math.max(...cand.map(t => t.h)), top = cand.filter(t => t.h >= hm * .9).sort((a, b) => a.y - b.y || a.x - b.x), first = top[0], grp = top.filter(t => Math.abs(t.y - first.y) < hm * 4.5 && Math.abs(t.x - first.x) < hm * 14).slice(0, 3); // nom sur deux ou trois lignes
  out.name = grp.map(t => t.s).join(' ').replace(/\s+/g, ' ').trim(); return out;
}
async function autoName(id, force) {
  const m = meas().find(x => x.id === id); if (!m || m.tool !== 'area' || (m.label && !force)) return; const pg = pgOf(m), cands = [pg && pg.plan, ...lots().filter(l => !l.detail).map(l => activePlan(l.id, m.levelId))].filter((p, i, a) => p && isCal(p) && !p.vec && a.indexOf(p) === i);
  for (const pl of cands.slice(0, 3)) { let r = null; try { r = await roomInfo(pl, m.pts); } catch (e) { console.warn(e); } if (r && (r.name || r.sp)) { setM(id, a => { if (r.name && (!a.label || force)) a.label = r.name; if (r.sp) a.sp = r.sp; }); refresh(); if (r.name) return r.name; } }
  if (force) toast('Aucun nom de local trouvé dans ce contour'); return null;
}
function roomRows() {
  const out = [];
  for (const it of items().filter(i => i.room)) for (const m of meas().filter(m => m.itemId === it.id && m.tool === 'area')) { const v = vars(m, it), g = grpOf(m), o = { id: m.id, Niveau: mLvLong(m), Local: m.label || '(sans nom)', Type: it.name, 'Surface (m²)': rdn(v.S, 2), 'Écrite sur le plan': has(m.sp) ? num(m.sp) : '', Écart: has(m.sp) ? rdn(v.S - num(m.sp), 2) : '', 'Périmètre (m)': rdn(v.P, 2), 'Hauteur (m)': rdn(v.H, 2) };
    for (const lk of it.links || []) { const t = itemById(lk.id); if (t) o[`${t.name} (${t.unit || ''})`] = rdn(qtyLink(m, it, lk), 2); } if (g) o['Bloc type'] = `${g.name} × ${grpN(g).reduce((a, [, n]) => a + num(n), 0)}`; out.push(o); }
  return out.sort((a, b) => a.Niveau.localeCompare(b.Niveau, 'fr', { numeric: true }) || a.Local.localeCompare(b.Local, 'fr', { numeric: true }));
}
function locauxSheet() {
  const rows = roomRows();
  if (!rows.length) return sheet('Tableau des locaux', h('p', { style: 'margin:0;line-height:1.5' }, 'Aucun local pour l’instant. Créez un type de local avec le module « Local : sol, plinthes, murs, plafond », puis tracez le contour de chaque pièce : son nom est lu sur le plan, et le sol, les plinthes, les murs et le plafond se calculent tout seuls.'), [{ label: 'Fermer' }, { label: 'Créer un type de local', cls: 'pri', onClick: () => modSheet(MODS.find(m => m.k === 'local')) }]);
  const cols = [...new Set(rows.flatMap(r => Object.keys(r)))].filter(c => c !== 'id' && rows.some(r => r[c] !== '' && r[c] != null)), isN = c => rows.some(r => typeof r[c] === 'number');
  const tb = h('table', { class: 'mq-t' }, h('tr', null, cols.map(c => h('th', { class: isN(c) ? 'r' : '' }, c))));
  for (const r of rows) tb.append(h('tr', { style: 'cursor:pointer', title: 'Voir ce local sur le plan', onclick: () => { const m = meas().find(x => x.id === r.id); if (!m) return; closeAllSheets(); S.itemId = m.itemId; S.sel = m.id; S.multi.clear(); focusM(m); refresh(); } }, cols.map(c => h('td', { class: isN(c) ? 'r' : '', style: c === 'Écart' && typeof r[c] === 'number' && Math.abs(r[c]) > Math.max(.5, .03 * r['Surface (m²)']) ? 'color:var(--danger);font-weight:650' : '' }, typeof r[c] === 'number' ? fq(r[c]) : r[c] ?? ''))));
  tb.append(h('tr', { class: 'tt' }, cols.map((c, i) => h('td', { class: isN(c) ? 'r' : '' }, i === 0 ? `${rows.length} locaux` : isN(c) && !/Écart|Écrite|Hauteur/.test(c) ? fq(rows.reduce((a, r) => a + (typeof r[c] === 'number' ? r[c] : 0), 0)) : ''))));
  const xl = () => { const wb = XLSX.utils.book_new(), ws = XLSX.utils.json_to_sheet(rows.map(r => Object.fromEntries(cols.map(c => [c, r[c] ?? ''])))); ws['!cols'] = cols.map((c, i) => ({ wch: i < 3 ? 22 : 14 })); XLSX.utils.book_append_sheet(wb, ws, 'Locaux'); dl(new Blob([XLSX.write(wb, { bookType: 'xlsx', type: 'array' })], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), `Tableau des locaux ${P.info.name} ${stamp()}.xlsx`); };
  sheet('Tableau des locaux', [h('p', { class: 'muted', style: 'margin:0 0 10px;font-size:13.5px;line-height:1.45' }, 'Un contour de pièce par ligne. « Écrite sur le plan » est la surface lue dans le local, pour contrôle : un écart en rouge dépasse 3 %.'), tb], [{ label: 'Excel', cls: 'left', keep: true, onClick: xl }, { label: 'Nouveau type de local', keep: false, onClick: () => modSheet(MODS.find(m => m.k === 'local')) }, { label: 'Fermer', cls: 'pri' }], { wide: true });
}
