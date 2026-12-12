/* ---------- ouvrages ---------- */
const nextColor = () => { const used = (P.mqi || []).map(i => i.color); return PAL.find(c => !used.includes(c)) || PAL[(P.mqi || []).length % PAL.length]; };
const OPT = ['hk', 'layer', 'lw', 'ls', 'rw', 'fo', 'sym', 'sz', 'dd', 'dmin', 'hm']; // réglages facultatifs d'un ouvrage : absents tant qu'ils valent le défaut
function itemSheet(it0) {
  const isNew = !it0, cur = itemById(S.itemId);
  const t = it0 ? { ...it0 } : { id: uid(), chap: cur ? cur.chap || '' : '', code: '', name: '', unit: 'm²', tool: 'area', formula: 'S', H: '', E: '', K: '', pu: '', color: nextColor(), ord: (P.mqi || []).length };
  const used = !isNew && meas().some(m => m.itemId === t.id && m.tool !== 'man');
  const I = (k, ph, type) => { const e = h('input', { value: t[k] ?? '', placeholder: ph || '', type: type || 'text', oninput: () => t[k] = e.value }); return e; };
  const name = I('name', 'ex. Cloison 98/48 BA13'), chap = I('chap', 'ex. 07 Cloisons – doublages'), code = I('code', 'ex. 7.2.1'); chap.setAttribute('list', 'mqChaps'); const unit = I('unit', 'm²'); unit.setAttribute('list', 'mqUnits');
  const layer = I('layer', 'comme le chapitre'); layer.setAttribute('list', 'mqLayers');
  const dlists = [h('datalist', { id: 'mqChaps' }, [...new Set((P.mqi || []).map(i => i.chap).filter(Boolean))].map(c => h('option', { value: c }))), h('datalist', { id: 'mqUnits' }, UNITS.map(u => h('option', { value: u }))), h('datalist', { id: 'mqLayers' }, layerNames().map(n => h('option', { value: n })))];
  const calcBox = h('div'), free = h('input', { value: t.formula || '', placeholder: 'ex. L*H-1,5 ou max(S;10)', oninput: () => { t.formula = free.value; chk(); } }), chkEl = h('div', { class: 'muted', style: 'margin-top:5px' });
  const TV = { N: 3, L: 10, S: 20, P: 18, HSD: 2.7, HSP: 2.5, ED: 0.2, HE: 2.9, PL: 0.2, NO: 2, SO: 3.8, LO: 1.86 };
  const chk = () => { const f = t.formula || defF(t.tool), r = evalF(f, { ...TV, H: num(t.H) || 2.5, E: num(t.E) || 0.2 }); chkEl.textContent = r == null ? 'Formule illisible. Variables : N · L · S · P · H · E, hauteurs de la coupe HSD · HSP · PL · HE · ED, ouvertures NO · SO · LO.' : `Essai avec N 3, L 10 m, S 20 m², P 18 m : ${fq(r, 3)} ${t.unit || ''}`; chkEl.style.color = r == null ? 'var(--red2)' : ''; hBox.hidden = !usesAny(f, ['H']); ddBox.hidden = t.tool === 'count'; };
  const fillCalc = () => {
    const opts = [...CALC.filter(c => c[2] === t.tool || (t.tool === 'area' && c[0] === 'N') || (t.tool === 'len' && c[0] === 'N')).map(c => [c[0], `${c[1]}  (${c[0]})`]), ['*', 'Formule libre…']];
    const known = opts.some(o => o[0] === (t.formula || defF(t.tool))), sel = selectEl(opts, known ? t.formula || defF(t.tool) : '*', v => { if (v === '*') { free.hidden = false; free.focus(); } else { t.formula = v; free.value = v; free.hidden = true; const c = CALC.find(c => c[0] === v); if (c && c[0] !== 'N') { t.unit = c[3]; unit.value = c[3]; } if (usesAny(v, ['H']) && !has(t.hk) && !has(t.H)) { t.hk = 'HSD'; hkSel.value = 'HSD'; hFix.placeholder = 'si la coupe est vide'; } } chk(); });
    free.hidden = known; calcBox.replaceChildren(sel, h('div', { style: 'height:6px' }), free, chkEl); chk();
  };
  // hauteur : fixe, ou celle du niveau lue dans la coupe — c'est ce qui fait passer un linéaire en surface
  const hFix = I('H', t.hk ? 'si la coupe est vide' : 'ex. 2,50'), hkSel = selectEl(HK, t.hk || '', v => { t.hk = v; hFix.placeholder = v ? 'si la coupe est vide' : 'ex. 2,50'; });
  const hBox = h('div', { class: 'mq-g2' }, field('Hauteur H', hkSel), field('Valeur fixe, ou de repli si la coupe est vide (m)', hFix));
  const ddBox = h('div', { class: 'mq-g2' }, field('Ouvertures posées sur le tracé', selectEl([['', 'Automatique'], ['S', 'Déduire leur surface (largeur × hauteur)'], ['L', 'Déduire leur largeur (plinthes, linéaires)'], ['0', 'Ne rien déduire']], t.dd || '', v => t.dd = v)), field('Ne déduire qu’à partir de (m²)', I('dmin', '0 : toutes')));
  const toolSeg = segCtrl([['count', 'Comptage'], ['len', 'Linéaire'], ['area', 'Surface']], t.tool, v => { t.tool = v; t.formula = defF(v); free.value = t.formula; t.unit = v === 'count' ? 'U' : v === 'len' ? 'ml' : 'm²'; unit.value = t.unit; fillCalc(); look(); });
  if (used) toolSeg.querySelectorAll('button').forEach(b => b.disabled = true);
  const sw = h('div', { class: 'mq-sw' }); const col = h('input', { type: 'color', value: t.color, style: 'width:46px;height:30px;padding:2px', oninput: () => { t.color = col.value; drawSw(); } });
  const drawSw = () => sw.replaceChildren(...PAL.map(c => h('button', { type: 'button', class: c.toLowerCase() === (t.color || '').toLowerCase() ? 'on' : '', style: `background:${c}`, onclick: () => { t.color = c; col.value = c; drawSw(); } })), col); drawSw();
  // aspect sur le plan : trait, largeur réelle, remplissage, symbole
  const lookBox = h('div'), S_ = (k, opts) => selectEl(opts, String(t[k] ?? ''), v => t[k] = v);
  const look = () => lookBox.replaceChildren(t.tool === 'count'
    ? h('div', { class: 'mq-g2' }, field('Symbole', S_('sym', [['', 'Rond'], ['sq', 'Carré'], ['tri', 'Triangle'], ['lo', 'Losange'], ['x', 'Croix']])), field('Taille', S_('sz', [['4.5', 'Petit'], ['', 'Moyen'], ['9', 'Grand'], ['12', 'Très grand']])))
    : h('div', { class: 'mq-g3' }, field('Épaisseur du trait', S_('lw', [['1.2', 'Très fin'], ['1.8', 'Fin'], ['', 'Moyen'], ['3.8', 'Épais'], ['5.5', 'Très épais'], ['8', 'Extra épais']])), field('Type de trait', S_('ls', [['', 'Continu'], ['dash', 'Tirets'], ['dot', 'Pointillés'], ['mix', 'Mixte']])),
      t.tool === 'len' ? field('Largeur réelle (m)', I('rw', 'ex. 0,10'), h('div', { class: 'muted', style: 'margin-top:4px;font-size:12px' }, 'Dessiné à l’échelle du plan')) : field('Remplissage', S_('fo', [['0', 'Aucun'], ['0.1', 'Léger'], ['', 'Moyen'], ['0.35', 'Soutenu'], ['0.55', 'Plein']]))));
  const hm = h('input', { type: 'checkbox', checked: !!t.hm, onchange: () => t.hm = hm.checked });
  fillCalc(); look();
  const acts = [];
  if (!isNew) acts.push({ label: 'Supprimer', cls: 'danger left', keep: true, onClick: () => { const n = meas().filter(m => m.itemId === t.id).length; confirmBox('Supprimer l’ouvrage', `Supprimer « ${t.name} »${n ? ` et ses ${n} ligne${n > 1 ? 's' : ''} de métré` : ''} ? Cette suppression ne peut pas être annulée.`, 'Supprimer', () => { for (const m of meas().filter(m => m.itemId === t.id)) removeItem('mqm', m.id); removeItem('mqi', t.id); S.undo = S.undo.filter(e => (e.a || e.b).itemId !== t.id); S.redo = []; if (S.itemId === t.id) { S.itemId = null; S.tool = 'sel'; } S.sel = null; sh.close(); refresh(); }, true); } },
    { label: 'Dupliquer', keep: true, onClick: () => { const c = { ...t, id: uid(), name: (t.name || '') + ' (copie)', color: nextColor(), ord: (P.mqi || []).length }; upsert('mqi', c); sh.close(); S.itemId = c.id; refresh(); itemSheet(c); } });
  acts.push({ label: 'Annuler' }, { label: isNew ? 'Créer' : 'Enregistrer', cls: 'pri', onClick: () => {
    t.name = (t.name || '').trim(); if (!t.name) { toast('Donnez un nom à l’ouvrage'); name.focus(); return false; }
    if (evalF(t.formula || defF(t.tool), { ...TV, H: 1, E: 1 }) == null) { toast('Formule illisible'); return false; }
    t.chap = (t.chap || '').trim(); t.unit = (t.unit || '').trim(); t.layer = (t.layer || '').trim(); if (t.layer === (t.chap || 'Sans chapitre')) t.layer = '';
    for (const k of OPT) if (!has(t[k]) || t[k] === false) delete t[k];
    upsert('mqi', t); if (isNew) pickItem(t.id); else refresh(); } });
  const sh = sheet(isNew ? 'Nouvel ouvrage' : 'Modifier l’ouvrage', [...dlists, field('Désignation', name),
    h('div', { class: 'mq-g2' }, field('Chapitre / lot', chap), field('Code', code)),
    field('Saisie sur le plan', toolSeg, used ? h('div', { class: 'muted', style: 'margin-top:5px' }, 'Le type de saisie ne change plus une fois des tracés faits.') : null),
    h('div', { class: 'mq-g2' }, field('Calcul de la quantité', calcBox), field('Unité', unit)), hBox,
    h('div', { class: 'mq-g2' }, field('Épaisseur E par défaut (m)', I('E', 'ex. 0,20')), field('Pertes / majoration (%)', I('K', '0'))), ddBox,
    h('div', { class: 'sec' }, 'Marché'),
    h('div', { class: 'mq-g2' }, field('Prix unitaire HT (€)', I('pu', 'facultatif')), h('label', { style: 'display:flex;align-items:center;font-size:14.5px;cursor:pointer;align-self:center', title: 'Compté à part dans le récapitulatif et les exports' }, hm, 'Hors marché (travaux supplémentaires)')),
    h('div', { class: 'sec' }, 'Aspect sur le plan'),
    h('div', { class: 'mq-g2' }, field('Couleur', sw), field('Calque', layer)), lookBox], acts);
  setTimeout(() => { if (isNew) name.focus(); }, 80);
}
const LIB = `Gros œuvre|Dalle béton (volume)|m³|area|S*E||0,20
Gros œuvre|Voile béton (volume)|m³|len|L*H*E|2,50|0,18|HSD
Gros œuvre|Coffrage de voile (2 faces)|m²|len|L*H*2|2,50||HSD
Gros œuvre|Chape|m²|area|S||
Gros œuvre|Réservation / carottage|U|count|N||
Gros œuvre|Saignée / rebouchage|ml|len|L||
Cloisons – doublages|Cloison 72/48|m²|len|L*H|2,50||HSD
Cloisons – doublages|Cloison 98/48|m²|len|L*H|2,50||HSD
Cloisons – doublages|Cloison SAA / SAD|m²|len|L*H|2,50||HSD
Cloisons – doublages|Doublage collé|m²|len|L*H|2,50||HSD
Cloisons – doublages|Gaine technique|m²|len|L*H|2,50||HSD
Cloisons – doublages|Renfort bois|U|count|N||
Cloisons – doublages|Trappe de visite|U|count|N||
Plafonds|Faux plafond plaque de plâtre|m²|area|S||
Plafonds|Plafond dalles 600 × 600|m²|area|S||
Plafonds|Soffite / retombée|ml|len|L||
Plafonds|Joue de plafond|m²|len|L*H|0,40|
Menuiseries intérieures|Bloc-porte|U|count|N||
Menuiseries intérieures|Porte à galandage|U|count|N||
Menuiseries intérieures|Plinthe bois|ml|area|P||
Menuiseries intérieures|Main courante|ml|len|L||
Revêtements de sol|Sol souple|m²|area|S||
Revêtements de sol|Remontée en plinthe|ml|area|P||
Revêtements de sol|Carrelage|m²|area|S||
Revêtements de sol|Ragréage|m²|area|S||
Revêtements de sol|Barre de seuil|U|count|N||
Revêtements muraux|Faïence|m²|len|L*H|2,10|
Revêtements muraux|Protection murale|ml|len|L||
Peinture|Peinture murs (périmètre × hauteur)|m²|area|P*H|2,50||HSP
Peinture|Peinture plafond|m²|area|S||
Peinture|Peinture porte (2 faces)|U|count|N||
Électricité|Prise de courant|U|count|N||
Électricité|Interrupteur / commande|U|count|N||
Électricité|Luminaire|U|count|N||
Électricité|Prise RJ45|U|count|N||
Électricité|Chemin de câbles|ml|len|L||
Électricité|Détecteur / organe SSI|U|count|N||
Plomberie – CVC|Appareil sanitaire|U|count|N||
Plomberie – CVC|Tube / canalisation|ml|len|L||
Plomberie – CVC|Gaine de ventilation|ml|len|L||
Plomberie – CVC|Bouche / terminal|U|count|N||
Plomberie – CVC|Calorifuge|ml|len|L||
Façades – étanchéité|Étanchéité|m²|area|S||
Façades – étanchéité|Relevé d'étanchéité|m²|area|P*H|0,15|
Façades – étanchéité|Garde-corps|ml|len|L||`.split('\n').map(l => { const [chap, name, unit, tool, formula, H, E, hk] = l.split('|'); return { chap, name, unit, tool, formula, H, E, ...(hk ? { hk } : {}) }; });
function addItems(list) {
  let n = 0, ord = (P.mqi || []).length; const ex = new Set((P.mqi || []).map(i => noAcc((i.chap || '') + '|' + i.name)));
  for (const d of list) { if (ex.has(noAcc((d.chap || '') + '|' + d.name))) continue; const o = { id: uid(), chap: d.chap || '', code: d.code || '', name: d.name, unit: d.unit, tool: d.tool, formula: d.formula || defF(d.tool), H: d.H || '', E: d.E || '', K: d.K || '', pu: d.pu || '', color: nextColor(), ord: ord++ }; for (const k of OPT) if (has(d[k]) && d[k] !== false) o[k] = d[k]; upsert('mqi', o); n++; }
  return n;
}
function libSheet() {
  const pickd = new Set(), box = h('div'); let chap = null;
  for (const [i, d] of LIB.entries()) {
    if (d.chap !== chap) { chap = d.chap; const c = chap; box.append(h('div', { class: 'sec', style: 'cursor:pointer', title: 'Tout cocher / décocher', onclick: () => { const ids = LIB.map((x, j) => x.chap === c ? j : -1).filter(j => j >= 0), all = ids.every(j => pickd.has(j)); ids.forEach(j => { all ? pickd.delete(j) : pickd.add(j); box.querySelector(`[data-i="${j}"]`).checked = !all; }); } }, chap)); }
    const ck = h('input', { type: 'checkbox', 'data-i': i, onchange: () => ck.checked ? pickd.add(i) : pickd.delete(i) });
    box.append(h('label', { style: 'display:flex;align-items:center;padding:6px 2px;border-bottom:1px solid var(--line);cursor:pointer;font-size:14.5px' }, ck, h('span', { style: 'flex:1' }, d.name), h('span', { class: 'muted' }, `${d.unit} · ${d.formula}${d.hk ? ' · H ' + HKS[d.hk] : ''}`)));
  }
  sheet('Bibliothèque d’ouvrages types', [h('p', { class: 'muted', style: 'margin:0 0 6px' }, 'Cochez les ouvrages à ajouter. Tout reste modifiable ensuite : nom, formule, hauteur, prix.'), box],
    [{ label: 'Annuler' }, { label: 'Ajouter la sélection', cls: 'pri', onClick: () => { if (!pickd.size) { toast('Rien de coché'); return false; } const n = addItems([...pickd].sort((a, b) => a - b).map(i => LIB[i])); toast(n + ' ouvrage' + (n > 1 ? 's ajoutés' : ' ajouté')); refresh(); } }]);
}
/* --- import d'une DPGF Excel : une ligne avec unité = un ouvrage, une ligne de texte sans unité = un chapitre --- */
const UNIT_RE = /^(u|un|unité|unite|ens|ens\.|ft|forf|forfait|pce|pièce|piece|nb|ml|m|m2|m²|m3|m³|kg|t|h|j|l)$/i;
function dpgfPick() { const inp = h('input', { type: 'file', accept: '.xlsx,.xlsm,.xls,.csv', onchange: async () => { const f = inp.files[0]; if (!f) return; try { dpgfSheet(parseDpgf(new Uint8Array(await f.arrayBuffer())), f.name); } catch (e) { console.error(e); toast('Fichier illisible : ' + (e.message || e)); } } }); inp.click(); }
function parseDpgf(data) {
  const wb = XLSX.read(data, { type: 'array' }); let best = null;
  for (const n of wb.SheetNames) { const rows = XLSX.utils.sheet_to_json(wb.Sheets[n], { header: 1, defval: '' }); const nc = Math.max(0, ...rows.map(r => r.length)); let ucol = -1, un = 0;
    for (let c = 0; c < nc; c++) { const k = rows.filter(r => UNIT_RE.test(String(r[c] ?? '').trim())).length; if (k > un) { un = k; ucol = c; } }
    if (ucol < 0 || un < 2) continue; let dcol = -1, dl = 0;
    for (let c = 0; c < ucol; c++) { const tx = rows.map(r => String(r[c] ?? '').trim()).filter(s => s && !/^[\d.,\s]+$/.test(s)); const avg = tx.reduce((a, s) => a + s.length, 0) / (rows.length || 1); if (avg > dl) { dl = avg; dcol = c; } }
    if (dcol < 0) continue; let ccol = -1; for (let c = 0; c < dcol; c++) if (rows.filter(r => /^[\dA-Za-z][\w.\-]{0,11}$/.test(String(r[c] ?? '').trim())).length > un / 3) { ccol = c; break; }
    if (!best || un > best.un) best = { rows, ucol, dcol, ccol, un, sheet: n };
  }
  if (!best) throw new Error('aucune colonne « unité » reconnue (U, ml, m², m³…)');
  const out = []; let chap = '';
  for (const r of best.rows) {
    const name = String(r[best.dcol] ?? '').replace(/\s+/g, ' ').trim(), unit = String(r[best.ucol] ?? '').trim(), code = best.ccol >= 0 ? String(r[best.ccol] ?? '').trim() : ''; if (!name || /^(désignation|designation|libellé|libelle|description)/i.test(name)) continue;
    if (!UNIT_RE.test(unit)) { if (name.length < 90 && !/^(total|sous-total|montant|tva)/i.test(name)) chap = (code ? code + ' ' : '') + name; continue; }
    const u = unit.toLowerCase().replace('m2', 'm²').replace('m3', 'm³'), nu = /^(m²)$/.test(u) ? 'm²' : /^(m³)$/.test(u) ? 'm³' : /^(ml|m)$/.test(u) ? 'ml' : /^(u|un|unité|unite|nb|pce|pièce|piece)$/.test(u) ? 'U' : unit;
    const tool = nu === 'm²' || nu === 'm³' ? 'area' : nu === 'ml' ? 'len' : 'count';
    out.push({ chap, code, name: name.slice(0, 140), unit: nu, tool, formula: nu === 'm³' ? 'S*E' : defF(tool) });
  }
  return out;
}
function dpgfSheet(list, fname) {
  if (!list.length) return toast('Aucun ouvrage reconnu dans ce fichier');
  const chs = new Set(list.map(d => d.chap)).size, tb = h('table', { class: 'mq-t' }, h('tr', null, h('th', null, 'Chapitre'), h('th', null, 'Code'), h('th', null, 'Désignation'), h('th', null, 'U'), h('th', null, 'Saisie')));
  for (const d of list.slice(0, 60)) tb.append(h('tr', null, h('td', null, d.chap), h('td', null, d.code), h('td', null, d.name), h('td', null, d.unit), h('td', null, TOOLS[d.tool])));
  sheet('Importer la DPGF', [h('p', { class: 'muted', style: 'margin:0 0 10px' }, `${fname} : ${list.length} ouvrages dans ${chs} chapitre${chs > 1 ? 's' : ''}. Le type de saisie est déduit de l’unité et reste modifiable.` + (list.length > 60 ? ' Aperçu des 60 premiers.' : '')), tb],
    [{ label: 'Annuler' }, { label: `Importer ${list.length} ouvrages`, cls: 'pri', onClick: () => { const n = addItems(list); toast(n + ' ouvrage' + (n > 1 ? 's importés' : ' importé') + (n < list.length ? ` (${list.length - n} déjà présents)` : '')); refresh(); } }], { wide: true });
}
