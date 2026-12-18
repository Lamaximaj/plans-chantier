/* ---------- ouvrages ---------- */
const nextColor = () => { const used = (P.mqi || []).map(i => i.color); return PAL.find(c => !used.includes(c)) || PAL[(P.mqi || []).length % PAL.length]; };
const NETV = ['LT', 'LV', 'LH', 'NC', 'ND', 'NT', 'DV', 'DH'];
const OPT = ['hk', 'layer', 'lw', 'ls', 'rw', 'fo', 'sym', 'sz', 'dd', 'dmin', 'hm', 'qm', 'tu', 'cu', 'cq', 'note', 'mat', 'room', 'net', 'za', 'dr', 'zd', 'vh', 'sa', 'sb', 'fv', 'fh']; // réglages facultatifs d'un ouvrage : absents tant qu'ils valent le défaut
function itemSheet(it0, o = {}) { // o.lib : article de la bibliothèque de prix (même fiche, rangé dans P.mqx)
  const isNew = !it0 || o.isNew, cur = itemById(S.itemId), lib = !!o.lib;
  const t = it0 ? { ...it0, links: (it0.links || []).map(l => ({ ...l })) } : { id: uid(), chap: cur ? cur.chap || '' : '', code: '', name: '', unit: 'm²', tool: 'area', formula: 'S', H: '', E: '', K: '', pu: '', color: nextColor(), ord: (P.mqi || []).length };
  const used = !lib && !isNew && meas().some(m => m.itemId === t.id && m.tool !== 'man');
  const I = (k, ph, type) => { const e = h('input', { value: t[k] ?? '', placeholder: ph || '', type: type || 'text', oninput: () => t[k] = e.value }); return e; };
  const name = I('name', 'ex. Cloison 98/48 BA13'), chap = I('chap', 'ex. 07 Cloisons – doublages'), code = I('code', 'ex. 7.2.1'); chap.setAttribute('list', 'mqChaps'); const unit = I('unit', 'm²'); unit.setAttribute('list', 'mqUnits');
  const layer = I('layer', 'comme le chapitre'); layer.setAttribute('list', 'mqLayers');
  const dlists = [h('datalist', { id: 'mqChaps' }, [...new Set((P.mqi || []).map(i => i.chap).filter(Boolean))].map(c => h('option', { value: c }))), h('datalist', { id: 'mqUnits' }, UNITS.map(u => h('option', { value: u }))), h('datalist', { id: 'mqLayers' }, layerNames().map(n => h('option', { value: n })))];
  const calcBox = h('div'), free = h('input', { value: t.formula || '', placeholder: 'ex. L*H-1,5 ou max(S;10)', oninput: () => { t.formula = free.value; chk(); } }), chkEl = h('div', { class: 'muted', style: 'margin-top:5px' });
  const TV = { N: 3, L: 10, S: 20, P: 18, HSD: 2.7, HSP: 2.5, ED: 0.2, HE: 2.9, PL: 0.2, NO: 2, SO: 3.8, LO: 1.86, LV: 2.9, LH: 10, LT: 12.9, NC: 2, ND: 1, NT: 0, DV: 1.4, DH: 1.4 };
  const chk = () => { const f = t.formula || defF(t.tool), r = evalF(f, { ...TV, H: num(t.H) || 2.5, E: num(t.E) || 0.2 }); chkEl.textContent = r == null ? 'Formule illisible. Variables : N · L · S · P · H · E, hauteurs de la coupe HSD · HSP · PL · HE · ED, ouvertures NO · SO · LO.' : `Essai avec N 3, L 10 m, S 20 m², P 18 m : ${fq(r, 3)} ${t.unit || ''}`; chkEl.style.color = r == null ? 'var(--danger)' : ''; hBox.hidden = !usesAny(f, ['H']); ddBox.hidden = t.tool === 'count'; };
  const fillCalc = () => {
    const opts = [...CALC.filter(c => c[2] === t.tool || (t.tool === 'area' && c[0] === 'N') || (t.tool === 'len' && c[0] === 'N')).map(c => [c[0], `${c[1]}  (${c[0]})`]), ['*', 'Formule libre…']];
    const known = opts.some(o => o[0] === (t.formula || defF(t.tool))), sel = selectEl(opts, known ? t.formula || defF(t.tool) : '*', v => { if (v === '*') { free.hidden = false; free.focus(); } else { t.formula = v; free.value = v; free.hidden = true; const c = CALC.find(c => c[0] === v); if (c && c[0] !== 'N') { t.unit = c[3]; unit.value = c[3]; } if (usesAny(v, ['H']) && !has(t.hk) && !has(t.H)) { t.hk = 'HSD'; hkSel.value = 'HSD'; hFix.placeholder = 'si la coupe est vide'; } if (usesAny(v, NETV)) { if (t.tool === 'len') t.net = true; else if (!has(t.vh)) t.vh = 'HE'; netRender(); } } chk(); });
    free.hidden = known; calcBox.replaceChildren(sel, h('div', { style: 'height:6px' }), free, chkEl); chk();
  };
  // hauteur : fixe, ou celle du niveau lue dans la coupe — c'est ce qui fait passer un linéaire en surface
  const hFix = I('H', t.hk ? 'si la coupe est vide' : 'ex. 2,50'), hkSel = selectEl(HK, t.hk || '', v => { t.hk = v; hFix.placeholder = v ? 'si la coupe est vide' : 'ex. 2,50'; });
  const hBox = h('div', { class: 'mq-g2' }, field('Hauteur H', hkSel), field('Valeur fixe, ou de repli si la coupe est vide (m)', hFix));
  const ddBox = h('div', { class: 'mq-g2' }, field('Ouvertures posées sur le tracé', selectEl([['', 'Automatique'], ['S', 'Déduire leur surface (largeur × hauteur)'], ['L', 'Déduire leur largeur (plinthes, linéaires)'], ['0', 'Ne rien déduire']], t.dd || '', v => t.dd = v)), field('Ne déduire qu’à partir de (m²)', I('dmin', '0 : toutes')));
  const toolSeg = segCtrl([['count', 'Comptage'], ['len', 'Linéaire'], ['area', 'Surface']], t.tool, v => { t.tool = v; t.formula = defF(v); free.value = t.formula; t.unit = v === 'count' ? 'U' : v === 'len' ? 'ml' : 'm²'; unit.value = t.unit; fillCalc(); look(); netRender(); });
  if (used) toolSeg.querySelectorAll('button').forEach(b => b.disabled = true);
  const sw = h('div', { class: 'mq-sw' }); const col = h('input', { type: 'color', value: t.color, style: 'width:46px;height:30px;padding:2px', oninput: () => { t.color = col.value; drawSw(); } });
  const drawSw = () => sw.replaceChildren(...PAL.map(c => h('button', { type: 'button', class: c.toLowerCase() === (t.color || '').toLowerCase() ? 'on' : '', style: `background:${c}`, onclick: () => { t.color = c; col.value = c; drawSw(); } })), col); drawSw();
  // aspect sur le plan : trait, largeur réelle, remplissage, symbole
  const lookBox = h('div'), S_ = (k, opts) => selectEl(opts, String(t[k] ?? ''), v => t[k] = v);
  const look = () => lookBox.replaceChildren(t.tool === 'count'
    ? h('div', { class: 'mq-g2' }, field('Symbole', S_('sym', [['', 'Rond'], ['sq', 'Carré'], ['tri', 'Triangle'], ['lo', 'Losange'], ['x', 'Croix']])), field('Taille', S_('sz', [['4.5', 'Petit'], ['', 'Moyen'], ['9', 'Grand'], ['12', 'Très grand']])))
    : h('div', { class: 'mq-g3' }, field('Épaisseur du trait', S_('lw', [['1.2', 'Très fin'], ['1.8', 'Fin'], ['', 'Moyen'], ['3.8', 'Épais'], ['5.5', 'Très épais'], ['8', 'Extra épais']])), field('Type de trait', S_('ls', [['', 'Continu'], ['dash', 'Tirets'], ['dot', 'Pointillés'], ['mix', 'Mixte']])),
      t.tool === 'len' ? field('Largeur réelle (m)', I('rw', 'ex. 0,10'), h('div', { class: 'muted', style: 'margin-top:4px;font-size:12px' }, 'Dessiné à l’échelle du plan')) : field('Remplissage', S_('fo', [['0', 'Aucun'], ['0.1', 'Léger'], ['', 'Moyen'], ['0.35', 'Soutenu'], ['0.55', 'Plein']]))));
  // réseau, gaine technique : parties verticales lues dans la coupe, descentes, coudes, section de l'encoffrement
  const netBox = h('div'), FC = [['', '—'], ['1', '1 face'], ['2', '2 faces (L)'], ['3', '3 faces (U)'], ['4', '4 faces']];
  const netRender = () => { if (t.tool === 'area') return netBox.replaceChildren(); const cn = h('input', { type: 'checkbox', checked: !!t.net, onchange: () => { t.net = cn.checked; netRender(); } });
    const sec = h('div', { class: 'mq-g2' }, field('Section de l’encoffrement : largeur × profondeur (m)', h('div', { class: 'row', style: 'gap:6px' }, I('sa', 'ex. 0,60'), I('sb', 'ex. 0,40'))), field('Faces coffrées : en vertical · en horizontal', h('div', { class: 'row', style: 'gap:6px' }, S_('fv', FC), S_('fh', FC))));
    netBox.replaceChildren(h('div', { class: 'sec' }, 'Réseau, gaine technique'), t.tool === 'len'
      ? h('div', null, h('label', { style: 'display:flex;align-items:center;font-size:14.5px;cursor:pointer;margin-bottom:10px' }, cn, 'Compter les parties verticales, les coudes et les colonnes'), t.net ? h('div', null,
        h('div', { class: 'mq-g3' }, field('Altitude de pose (m ou formule)', I('za', 'HSP : sous plafond')), field('Descentes', S_('dr', [['', 'Aucune'], ['e', 'À l’arrivée'], ['s', 'Au départ'], ['b', 'Aux deux bouts']])), field('Hauteur de l’appareil desservi (m)', I('zd', 'ex. 0,30'))),
        h('div', { class: 'mq-g2' }, field('Une colonne traverse', S_('vh', [['', 'La hauteur d’étage, dalle comprise'], ['HSD', 'La hauteur sous dalle']])), h('div', { class: 'muted', style: 'font-size:12.5px;align-self:center;line-height:1.4' }, 'Variables : LV vertical · LH en plan · LT total · NC coudes · ND descentes · NT tés · DV DH développés.')), sec) : null)
      : h('div', null, h('div', { class: 'mq-g2' }, field('Chaque point est une colonne qui traverse', S_('vh', [['', 'Rien : simple comptage'], ['HE', 'La hauteur d’étage, dalle comprise'], ['HSD', 'La hauteur sous dalle']])), h('div', { class: 'muted', style: 'font-size:12.5px;align-self:center;line-height:1.4' }, 'Variable LV : hauteur traversée, lue dans la coupe.')), t.vh ? sec : null)); };
  const hm = h('input', { type: 'checkbox', checked: !!t.hm, onchange: () => t.hm = hm.checked });
  // assemblage : chaque mesure de cet ouvrage compte aussi pour d'autres (fournitures, finitions…)
  const lkBox = h('div');
  const lkRender = () => { const others = items().filter(i => i.id !== t.id);
    lkBox.replaceChildren(...(t.links || []).map((l, i) => { const f = h('input', { value: l.f || '', placeholder: 'Q', title: 'Formule : Q = quantité de la mesure ; N L S P H E disponibles. Vide = Q', style: 'width:150px;flex:none', oninput: () => l.f = f.value.trim() });
      return h('div', { class: 'row', style: 'gap:6px;margin-bottom:6px' }, selectEl([['', '— choisir un ouvrage —'], ...others.map(x => [x.id, x.name + ' (' + (x.unit || '') + ')'])], l.id || '', v => l.id = v), f, h('button', { class: 'mq-mini', title: 'Retirer ce lien', onclick: () => { t.links.splice(i, 1); lkRender(); } }, ic('trash'))); }),
      h('button', { class: 'btn sm', type: 'button', onclick: () => { if (!others.length) return toast('Créez d’abord l’ouvrage à lier'); (t.links = t.links || []).push({ id: '', f: '' }); lkRender(); } }, ic('plus'), 'Lier un ouvrage')); };
  const note = h('textarea', { rows: 3, placeholder: 'Extrait du CCTP, prescriptions, marque…', oninput: () => t.note = note.value }); note.value = t.note || '';
  fillCalc(); look(); lkRender(); netRender();
  const store = x => lib ? xPut({ ...x, k: 'lib' }) : upsert('mqi', x), after = () => { if (o.after) o.after(); };
  const acts = [];
  if (lib && !isNew) acts.push({ label: 'Supprimer', cls: 'danger left', onClick: () => { removeItem('mqx', t.id); after(); } });
  if (!lib && !isNew) acts.push({ label: 'Vers la bibliothèque', keep: true, onClick: () => { const n = toLib([t]); toast(n ? 'Ajouté à la bibliothèque de prix' : 'Déjà dans la bibliothèque : prix mis à jour'); } });
  if (!lib && !isNew) acts.push({ label: 'Supprimer', cls: 'danger left', keep: true, onClick: () => { const n = meas().filter(m => m.itemId === t.id).length; confirmBox('Supprimer l’ouvrage', `Supprimer « ${t.name} »${n ? ` et ses ${n} ligne${n > 1 ? 's' : ''} de métré` : ''} ? Cette suppression ne peut pas être annulée.`, 'Supprimer', () => { for (const m of meas().filter(m => m.itemId === t.id)) removeItem('mqm', m.id); removeItem('mqi', t.id); S.undo = S.undo.filter(e => (e.a || e.b).itemId !== t.id); S.redo = []; if (S.itemId === t.id) { S.itemId = null; S.tool = 'sel'; } S.sel = null; sh.close(); refresh(); }, true); } },
    { label: 'Dupliquer', keep: true, onClick: () => { const c = { ...t, id: uid(), name: (t.name || '') + ' (copie)', color: nextColor(), ord: (P.mqi || []).length }; upsert('mqi', c); sh.close(); S.itemId = c.id; refresh(); itemSheet(c); } });
  acts.push({ label: 'Annuler' }, { label: isNew ? 'Créer' : 'Enregistrer', cls: 'pri', onClick: () => {
    t.name = (t.name || '').trim(); if (!t.name) { toast('Donnez un nom à l’ouvrage'); name.focus(); return false; }
    if (evalF(t.formula || defF(t.tool), { ...TV, H: 1, E: 1 }) == null) { toast('Formule illisible'); return false; }
    t.chap = (t.chap || '').trim(); t.unit = (t.unit || '').trim(); t.layer = (t.layer || '').trim(); if (t.layer === (t.chap || 'Sans chapitre')) t.layer = '';
    if (t.tool !== 'len') delete t.net; if (t.tool === 'area') delete t.vh;
    for (const k of OPT) if (!has(t[k]) || t[k] === false) delete t[k];
    t.links = (t.links || []).filter(l => l.id && (!l.f || evalF(l.f, { ...TV, H: 1, E: 1, Q: 1 }) != null)); if (!t.links.length) delete t.links;
    store(t); if (lib) after(); else if (isNew) pickItem(t.id); else refresh(); } });
  const sh = sheet(lib ? (isNew ? 'Nouvel article de bibliothèque' : 'Article de bibliothèque') : isNew ? 'Nouvel ouvrage' : 'Modifier l’ouvrage', [...dlists, field('Désignation', name),
    h('div', { class: 'mq-g2' }, field('Chapitre / lot', chap), field('Code', code)),
    field('Saisie sur le plan', toolSeg, used ? h('div', { class: 'muted', style: 'margin-top:5px' }, 'Le type de saisie ne change plus une fois des tracés faits.') : null),
    h('div', { class: 'mq-g2' }, field('Calcul de la quantité', calcBox), field('Unité', unit)), hBox,
    h('div', { class: 'mq-g2' }, field('Épaisseur E par défaut (m)', I('E', 'ex. 0,20')), field('Pertes / majoration (%)', I('K', '0'))), ddBox,
    lib ? null : netBox,
    h('div', { class: 'sec' }, 'Marché'),
    h('div', { class: 'mq-g2' }, field('Prix unitaire HT (€)', I('pu', 'facultatif')), lib ? field('Temps unitaire (h par unité)', I('tu', 'ex. 0,45')) : h('label', { style: 'display:flex;align-items:center;font-size:14.5px;cursor:pointer;align-self:center', title: 'Compté à part dans le récapitulatif et les exports' }, hm, 'Hors marché (travaux supplémentaires)')),
    lib ? null : h('div', { class: 'mq-g2' }, field('Quantité du marché', I('qm', 'pour l’écart marché / métré')), field('Temps unitaire (h par unité)', I('tu', 'ex. 0,45'))),
    h('div', { class: 'sec' }, 'Approvisionnement'),
    h('div', { class: 'mq-g2' }, field('Conditionnement', I('cu', 'ex. plaque 2,50 × 1,20')), field('Contenance, en ' + (t.unit || 'unité de l’ouvrage'), I('cq', 'ex. 3'))),
    lib ? null : h('div', { class: 'sec' }, 'Assemblage : chaque mesure compte aussi pour'), lib ? null : lkBox,
    h('div', { class: 'sec' }, 'Descriptif'), note,
    lib ? null : h('div', { class: 'sec' }, 'Aspect sur le plan'),
    lib ? null : h('div', { class: 'mq-g2' }, field('Couleur', sw), field('Calque', layer)), lib ? null : lookBox], acts);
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
function addItems(list, ids) { // ids : reçoit les identifiants créés
  let n = 0, ord = (P.mqi || []).length; const ex = new Set((P.mqi || []).map(i => noAcc((i.chap || '') + '|' + i.name)));
  for (const d of list) { if (ex.has(noAcc((d.chap || '') + '|' + d.name))) continue; const o = { id: uid(), chap: d.chap || '', code: d.code || '', name: d.name, unit: d.unit, tool: d.tool, formula: d.formula || defF(d.tool), H: d.H || '', E: d.E || '', K: d.K || '', pu: d.pu || '', color: d.color || nextColor(), ord: ord++ }; for (const k of OPT) if (has(d[k]) && d[k] !== false) o[k] = d[k]; if (d.src) o.src = d.src; upsert('mqi', o); n++; if (ids) ids.push(o.id); }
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
