/* ---------- bibliothèque de prix ---------- */
const libArts = () => mqx('lib').sort((a, b) => (a.chap || '').localeCompare(b.chap || '', 'fr', { numeric: true }) || byOrd(a, b) || (a.name || '').localeCompare(b.name || '', 'fr', { numeric: true }));
const artKey = a => has(a.code) ? 'c:' + noAcc(String(a.code)).trim() : 'n:' + noAcc(a.name || '').replace(/\s+/g, ' ').trim();
const LIBK = ['chap', 'code', 'name', 'unit', 'tool', 'formula', 'H', 'hk', 'E', 'K', 'pu', 'tu', 'cu', 'cq', 'dd', 'dmin', 'note']; // ce qu'un article de bibliothèque garde d'un ouvrage
function toLib(list) { // ajoute les ouvrages à la bibliothèque, ou met à jour l'article de même code / même nom
  let n = 0; const ex = new Map(libArts().map(a => [artKey(a), a])); let ord = libArts().length;
  for (const d of list) { if (!d.name) continue; const o = {}; for (const k of LIBK) if (has(d[k])) o[k] = d[k]; if (!o.tool) o.tool = 'count'; const e = ex.get(artKey(o)); if (e) xPut({ ...e, ...o }); else { const a = { id: uid(), k: 'lib', ord: ord++, ...o }; xPut(a); ex.set(artKey(a), a); n++; } }
  return n;
}
function libPrices() { // reporte les prix et temps unitaires de la bibliothèque sur les ouvrages du chantier
  const ex = new Map(libArts().flatMap(a => [[artKey(a), a], ['n:' + noAcc(a.name || '').replace(/\s+/g, ' ').trim(), a]])); let n = 0;
  for (const it of [...(P.mqi || [])]) { const a = ex.get(artKey(it)) || ex.get('n:' + noAcc(it.name || '').replace(/\s+/g, ' ').trim()); if (!a) continue; const o = { ...it }; let ch = false;
    for (const k of ['pu', 'tu', 'cu', 'cq']) if (has(a[k]) && String(a[k]) !== String(it[k] ?? '')) { o[k] = a[k]; ch = true; } if (ch) { upsert('mqi', o); n++; } }
  return n;
}
function libXlsx() {
  const rows = libArts().map(a => ({ Chapitre: a.chap || '', Code: a.code || '', Désignation: a.name, Unité: a.unit || '', 'PU HT': has(a.pu) ? num(a.pu) : '', 'Temps unitaire (h)': has(a.tu) ? num(a.tu) : '', Saisie: TOOLS[a.tool] || '', Formule: a.formula || '', 'Hauteur': a.hk || a.H || '', 'Épaisseur': a.E || '', 'Pertes %': has(a.K) ? num(a.K) : '', Conditionnement: a.cu || '', Contenance: has(a.cq) ? num(a.cq) : '', Descriptif: a.note || '' }));
  const wb = XLSX.utils.book_new(), ws = XLSX.utils.json_to_sheet(rows.length ? rows : [{ Désignation: '' }]); ws['!cols'] = [24, 10, 46, 7, 10, 16, 11, 12, 9, 9, 9, 22, 11, 50].map(w => ({ wch: w })); XLSX.utils.book_append_sheet(wb, ws, 'Bibliothèque de prix');
  return new Blob([XLSX.write(wb, { bookType: 'xlsx', type: 'array' })], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
function libImport(data) { // fichier exporté d'ici (colonnes nommées) ou bordereau quelconque (désignation, unité, prix)
  const wb = XLSX.read(data, { type: 'array' }), ws = wb.Sheets[wb.SheetNames[0]], js = XLSX.utils.sheet_to_json(ws, { defval: '' });
  if (js.length && 'Désignation' in js[0] && ('PU HT' in js[0] || 'Unité' in js[0])) {
    const tl = s => Object.keys(TOOLS).find(k => TOOLS[k] === s) || '';
    return js.filter(r => String(r['Désignation']).trim()).map(r => { const unit = String(r['Unité'] || '').trim(), tool = tl(r.Saisie) || (/m²|m2|m³|m3/i.test(unit) ? 'area' : /^(ml|m)$/i.test(unit) ? 'len' : 'count'), hh = String(r.Hauteur || '');
      return { chap: String(r.Chapitre || '').trim(), code: String(r.Code || '').trim(), name: String(r['Désignation']).trim(), unit, tool, formula: String(r.Formule || '').trim() || defF(tool), ...(HKS[hh] ? { hk: hh } : { H: hh }), E: String(r['Épaisseur'] || ''), K: r['Pertes %'], pu: r['PU HT'], tu: r['Temps unitaire (h)'], cu: String(r.Conditionnement || ''), cq: r.Contenance, note: String(r.Descriptif || '') }; });
  }
  return parseDpgf(data);
}
function priceLibSheet() {
  const pickd = new Set(), box = h('div'); let flt = '';
  const search = h('input', { type: 'search', placeholder: 'Rechercher un article…', oninput: () => { flt = noAcc(search.value); render(); } });
  const edit = (a, isNew) => itemSheet(a, { lib: true, isNew, after: render });
  const render = () => {
    const arts = libArts().filter(a => !flt || noAcc([a.name, a.chap, a.code].join(' ')).includes(flt)), tb = h('table', { class: 'mq-t' }, h('tr', null, h('th'), h('th', null, 'Code'), h('th', null, 'Désignation'), h('th', null, 'U'), h('th', { class: 'r' }, 'PU HT'), h('th', { class: 'r' }, 'Temps unit.'), h('th')));
    let chap = null; const mine = new Set((P.mqi || []).map(artKey));
    for (const a of arts) {
      const ch = a.chap || 'Sans chapitre'; if (ch !== chap) { chap = ch; const ids = arts.filter(x => (x.chap || 'Sans chapitre') === ch).map(x => x.id); tb.append(h('tr', { class: 'ch', style: 'cursor:pointer', title: 'Tout cocher / décocher', onclick: () => { const on = ids.every(i => pickd.has(i)); ids.forEach(i => on ? pickd.delete(i) : pickd.add(i)); render(); } }, h('td', { colspan: 7 }, ch))); }
      const ck = h('input', { type: 'checkbox', checked: pickd.has(a.id), onchange: () => ck.checked ? pickd.add(a.id) : pickd.delete(a.id) });
      const pu = h('input', { value: has(a.pu) ? fnum(a.pu) : '', placeholder: '—', style: 'width:84px;padding:6px 8px;font-size:13.5px;border-radius:8px;text-align:right', onchange: () => { const v = pu.value.trim(), o = { ...xById(a.id) }; if (v) o.pu = num(v); else delete o.pu; xPut(o); } });
      tb.append(h('tr', null, h('td', null, ck), h('td', null, a.code || ''), h('td', null, a.name, mine.has(artKey(a)) ? h('span', { class: 'muted', style: 'font-size:12px' }, '  · dans le chantier') : null), h('td', null, a.unit || ''), h('td', { class: 'r' }, pu), h('td', { class: 'r' }, has(a.tu) ? fnum(a.tu) + ' h' : ''),
        h('td', null, h('button', { class: 'mq-mini', title: 'Modifier l’article', onclick: () => edit(a) }, ic('pen')))));
    }
    box.replaceChildren(arts.length ? tb : h('p', { class: 'muted', style: 'line-height:1.5' }, flt ? 'Aucun article ne correspond.' : 'La bibliothèque est vide. Remplissez-la depuis les ouvrages du chantier, les ouvrages types, ou un bordereau Excel (désignation, unité, prix).'));
  };
  const imp = () => { const inp = h('input', { type: 'file', accept: '.xlsx,.xlsm,.xls,.csv', onchange: async () => { const f = inp.files[0]; if (!f) return; try { const l = libImport(new Uint8Array(await f.arrayBuffer())), n = toLib(l); toast(`${l.length} article${l.length > 1 ? 's lus' : ' lu'} : ${n} ajouté${n > 1 ? 's' : ''}, ${l.length - n} mis à jour`); render(); } catch (e) { console.error(e); toast('Fichier illisible : ' + (e.message || e)); } } }); inp.click(); };
  render();
  sheet('Bibliothèque de prix', [h('div', { class: 'row', style: 'gap:8px;margin-bottom:10px;flex-wrap:wrap' }, h('div', { style: 'flex:1;min-width:200px' }, search),
    h('button', { class: 'btn sm', onclick: () => edit(null, true) }, ic('plus'), 'Article'), h('button', { class: 'btn sm', onclick: imp, title: 'Bordereau de prix Excel, ou bibliothèque exportée d’un autre chantier' }, ic('upload'), 'Importer'),
    h('button', { class: 'btn sm', onclick: () => dl(libXlsx(), `Bibliothèque de prix ${stamp()}.xlsx`), title: 'Pour la reprendre sur un autre chantier' }, ic('download'), 'Exporter'),
    h('button', { class: 'btn sm', onclick: ev => ctxMenu(ev.clientX, ev.clientY, [{ label: 'Y verser les ouvrages du chantier', icon: 'layers', f: () => { const n = toLib(items()); toast(n + ' article' + (n > 1 ? 's ajoutés' : ' ajouté') + ', les autres mis à jour'); render(); } }, { label: 'Y verser les 45 ouvrages types', icon: 'grid', f: () => { const n = toLib(LIB); toast(n + ' article' + (n > 1 ? 's ajoutés' : ' ajouté')); render(); } },
      { sep: 1 }, { label: 'Reporter les prix sur les ouvrages du chantier', icon: 'sync', f: () => { const n = libPrices(); toast(n ? n + ' ouvrage' + (n > 1 ? 's mis à jour' : ' mis à jour') : 'Aucun prix à reporter'); refresh(); } }]) }, ic('more'))), box],
    [{ label: 'Fermer', cls: 'left' }, { label: 'Ajouter la sélection au chantier', cls: 'pri', keep: true, onClick: () => { if (!pickd.size) return toast('Cochez des articles'); const n = addItems(libArts().filter(a => pickd.has(a.id))); toast(n ? n + ' ouvrage' + (n > 1 ? 's ajoutés' : ' ajouté') + ' au chantier' : 'Déjà dans le chantier'); pickd.clear(); render(); refresh(); } }], { wide: true, onData: () => { if (!document.activeElement || !box.contains(document.activeElement)) render(); } });
}
