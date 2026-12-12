/* ---------- copies ---------- */
function levelsWithPlan() { return levels().filter(L => P.plans.some(p => p.levelId === L.id && !p.archived && isCal(p) && !isDet(p))); }
/* transfert d'un niveau à l'autre : choix des niveaux cibles et des ouvrages, sans doublon, avec remplacement possible */
function copyLevelsSheet(ms, title) {
  ms = ms.filter(m => !m.scope && m.tool !== 'man' && itemById(m.itemId)); if (!ms.length) return toast('Rien à recopier : un plan de détail vaut déjà pour tous les niveaux');
  const src = new Set(ms.map(m => m.levelId)), lvs = new Set(), its = new Set(ms.map(m => m.itemId)); let repl = false;
  const row = (ck, ...kids) => h('label', { style: 'display:flex;align-items:center;gap:6px;padding:7px 2px;border-bottom:1px solid var(--line);cursor:pointer;font-size:14.5px' }, ck, ...kids);
  const lvRows = levelsWithPlan().filter(L => !(src.size === 1 && src.has(L.id))).map(L => { const n = meas().filter(m => !m.scope && m.levelId === L.id && its.has(m.itemId)).length, ck = h('input', { type: 'checkbox', 'data-lv': L.name, onchange: () => ck.checked ? lvs.add(L.id) : lvs.delete(L.id) }); return row(ck, h('span', { style: 'flex:1' }, L.name), h('span', { class: 'muted' }, n ? `${n} tracé${n > 1 ? 's' : ''} déjà là` : '')); });
  if (!lvRows.length) return toast('Aucun autre niveau n’a de plan calé');
  const itRows = [...its].map(id => itemById(id)).sort((a, b) => (a.chap || '').localeCompare(b.chap || '', 'fr') || a.name.localeCompare(b.name, 'fr')).map(i => { const n = ms.filter(m => m.itemId === i.id).length, ck = h('input', { type: 'checkbox', checked: true, onchange: () => ck.checked ? its.add(i.id) : its.delete(i.id) });
    return row(ck, h('i', { style: `width:12px;height:12px;border-radius:4px;background:${i.color};flex:none` }), h('span', { style: 'flex:1' }, i.name), h('span', { class: 'muted' }, `${n} tracé${n > 1 ? 's' : ''}`)); });
  const rk = h('input', { type: 'checkbox', onchange: () => repl = rk.checked });
  sheet(title || 'Recopier sur d’autres niveaux', [h('p', { class: 'muted', style: 'margin:0 0 8px;font-size:13.5px;line-height:1.45' }, 'Les tracés sont recopiés à la même position (repère du chantier) et prennent les hauteurs du niveau d’arrivée. Un tracé déjà présent à l’identique n’est pas doublé.'),
    h('div', { class: 'sec' }, 'Vers les niveaux'), ...lvRows, itRows.length > 1 ? h('div', { class: 'sec' }, 'Ouvrages à recopier') : null, ...(itRows.length > 1 ? itRows : []),
    h('label', { style: 'display:flex;align-items:center;font-size:14px;cursor:pointer;margin-top:12px' }, rk, 'Remplacer le métré déjà présent de ces ouvrages sur les niveaux d’arrivée')],
    [{ label: 'Annuler' }, { label: 'Recopier', cls: 'pri', onClick: () => {
      if (!lvs.size) { toast('Cochez au moins un niveau'); return false; } if (!its.size) { toast('Cochez au moins un ouvrage'); return false; }
      const sig = m => m.itemId + '|' + JSON.stringify(m.pts) + '|' + (m.label || ''); let n = 0, rm = 0, dup = 0;
      for (const id of lvs) {
        if (repl) for (const m of meas().filter(m => !m.scope && m.levelId === id && its.has(m.itemId) && m.tool !== 'man' && !ms.includes(m))) { put(null, m); rm++; }
        const have = new Set(meas().filter(m => !m.scope && m.levelId === id).map(sig));
        for (const m of ms) { if (m.levelId === id || !its.has(m.itemId)) continue; if (have.has(sig(m))) { dup++; continue; } const c = clone(m); c.id = uid(); c.levelId = id; if (itemById(c.itemId).hk) delete c.H; put(c, null); n++; } // la hauteur suit le niveau d'arrivée
      }
      toast(`${n} tracé${n > 1 ? 's créés' : ' créé'}` + (rm ? `, ${rm} remplacé${rm > 1 ? 's' : ''}` : '') + (dup ? `, ${dup} déjà présent${dup > 1 ? 's' : ''}` : '')); refresh(); } }]);
}
function copyLevelAll() { const L = levelById(V.levelId), here = meas().filter(m => !m.scope && m.levelId === V.levelId && m.tool !== 'man'); if (!here.length) return toast('Aucun tracé sur ce niveau'); copyLevelsSheet(here, `Recopier le métré du ${L ? L.name : 'niveau'}`); }
function copyItemsSheet(m) {
  const pickd = new Set(), its = items().filter(i => i.id !== m.itemId); if (!its.length) return toast('Créez d’abord un autre ouvrage');
  const list = its.map(i => { const ck = h('input', { type: 'checkbox', onchange: () => ck.checked ? pickd.add(i.id) : pickd.delete(i.id) }); return h('label', { style: 'display:flex;align-items:center;gap:6px;padding:8px 2px;border-bottom:1px solid var(--line);cursor:pointer;font-size:14.5px' }, ck, h('i', { style: `width:12px;height:12px;border-radius:4px;background:${i.color};flex:none` }), h('span', { style: 'flex:1' }, i.name), h('span', { class: 'muted' }, `${fLabel(i)} · ${i.unit || ''}`)); });
  sheet('Réutiliser ce tracé pour d’autres ouvrages', [h('p', { class: 'muted', style: 'margin:0 0 8px' }, 'Le même tracé est compté pour chaque ouvrage coché, avec la formule de l’ouvrage : une pièce donne le sol (S), les plinthes (P), la peinture des murs (P × H)…'), ...list],
    [{ label: 'Annuler' }, { label: 'Créer les lignes', cls: 'pri', onClick: () => { if (!pickd.size) { toast('Cochez au moins un ouvrage'); return false; } for (const id of pickd) { const c = clone(m); c.id = uid(); c.itemId = id; delete c.adj; delete c.H; delete c.E; put(c, null); } toast(pickd.size + ' ligne' + (pickd.size > 1 ? 's créées' : ' créée')); refresh(); } }]);
}
function moreSheet() {
  const L = levelById(V.levelId), here = meas().filter(m => !m.scope && m.levelId === V.levelId && m.tool !== 'man');
  const item = (icn, l, d, f) => h('button', { class: 'list-btn', onclick: () => { sh.close(); f(); } }, h('i', null, ic(icn)), h('span', { style: 'display:flex;flex-direction:column;gap:2px' }, l, h('span', { class: 'muted' }, d)), ic('chev', 'chev'));
  const sh = sheet('Métré', [h('div', { class: 'sec', style: 'margin-top:0' }, 'Ouvrages'),
    item('scale', 'Bibliothèque de prix', `${mqx('lib').length} article${mqx('lib').length > 1 ? 's' : ''} · prix, temps unitaires, import et export Excel`, priceLibSheet),
    item('layers', 'Ouvrages types', 'Cloisons, plafonds, sols, peinture, élec, plomberie…', libSheet),
    item('grid', 'Modules métier', 'Cloison, doublage, plafonds, carrelage, faïence, sol souple, béton, local : fournitures et finitions calculées', modsSheet),
    item('file', 'Lire un CCTP', 'PDF ou Word : les articles numérotés deviennent des ouvrages', cctpPick),
    item('upload', 'Importer une DPGF (Excel)', 'Chapitres, ouvrages, quantités et prix du marché', dpgfPick),
    item('download', 'Reporter le métré dans la DPGF', 'Les quantités métrées écrites dans le fichier d’origine', dpgfReturn),
    item('list', 'Nomenclature des réseaux vectorisés', 'Courants forts, courants faibles, SSI : quantités par niveau, sans rien tracer', nomenSheet),
    item('building', 'Tableau des locaux', 'Nom lu sur le plan, surface, périmètre, finitions de chaque pièce', locauxSheet),
    item('building', 'Blocs types (logement type × n)', `${mqx('grp').length} bloc${mqx('grp').length > 1 ? 's' : ''} · tracé une fois, compté n fois par niveau`, grpsSheet),
    h('div', { class: 'sec' }, 'Automatismes'),
    item('target', 'Pièce au clic', 'Ouvrage en surface, touche Z : un clic dans la pièce, son contour est tracé au nu des murs et nommé', () => { const it = itemById(S.itemId); if (it && it.tool === 'area') setTool('room'); else toast('Choisissez d’abord un ouvrage en surface (sol, plafond, local…), puis touche Z'); }),
    item('target', 'Comptage automatique de symboles', 'Ouvrage à l’unité, touche I : encadrez un symbole, tous les identiques sont comptés, à tous les niveaux', () => { const it = itemById(S.itemId); if (it && it.tool === 'count') setTool('like'); else toast('Choisissez d’abord un ouvrage compté à l’unité, puis touche I'); }),
    item('hash', 'Compter un texte du plan', 'Repères de portes, d’appareils ou de locaux, comptés par niveau', () => { const pg = V.pages.find(p => p.plan && isCal(p.plan)); if (pg) textCountSheet(pg, ''); else toast('Affichez d’abord un plan calé'); }),
    h('div', { class: 'sec' }, 'Suivi et fiabilité'),
    item('info', 'Contrôles du métré', 'Hauteurs manquantes, doublons, chevauchements, unités, écarts avec le marché, niveaux oubliés', checksSheet),
    item('flag', 'Avancement et situations', 'Pointer ce qui est fait, figer une situation, voir la période', () => { S.avView = true; refresh(); recapSheet('a'); }),
    item('swap', 'Comparer deux indices d’un plan', 'Zones modifiées en vert et rouge, tracés du métré à reprendre', cmpSheet),
    item('swap', 'Variantes', `${mqx('var').length} variante${mqx('var').length > 1 ? 's' : ''} · comparer des solutions sans dupliquer le métré`, variantsSheet),
    item('copy', 'Versions figées', `${mqx('ver').length} version${mqx('ver').length > 1 ? 's' : ''} · ce qui a bougé depuis, copie complète dans un fichier`, versionsSheet),
    h('div', { class: 'sec' }, 'Plans et tracés'),
    item('copy', `Recopier le métré du ${L ? L.name : 'niveau'} sur d’autres niveaux`, `${here.length} tracé${here.length > 1 ? 's' : ''} sur ce niveau · choix des ouvrages et des niveaux`, copyLevelAll),
    item('section', 'Coupe et hauteurs des niveaux', 'Sous dalle, sous plafond : le linéaire passe en surface tout seul', coupeSheet),
    item('door', 'Ouvertures à déduire', 'Portes, fenêtres, trappes : types et dimensions', opTypesSheet),
    item('layers', 'Calques et affichage', 'Masquer, verrouiller, isoler · épaisseurs de trait · fond de plan', layersSheet),
    item('target', 'Caler un ensemble de plans', 'Même échelle pour plusieurs plans, alignement automatique sur un plan de référence', calSetSheet),
    item('trash', `Effacer le métré du ${L ? L.name : 'niveau'}`, 'Les ouvrages sont conservés', () => { if (!here.length) return toast('Aucun tracé sur ce niveau'); confirmBox('Effacer le métré', `Effacer les ${here.length} tracés du ${L.name} ? (Ctrl+Z pour revenir en arrière)`, 'Effacer', () => { for (const m of here) put(null, m); S.sel = null; refresh(); }, true); }),
    item('info', 'Raccourcis et mode d’emploi', 'Clavier, souris, formules', helpSheet)]);
}
function helpSheet() {
  const rows = [['Clic', 'Poser un point'], ['Double-clic · Entrée · clic droit', 'Terminer le tracé'], ['Clic droit hors tracé', 'Menu : ouverture ici, insérer / supprimer un point, changer d’ouvrage, calque, recopier…'], ['Retour arrière', 'Retirer le dernier point'], ['Échap', 'Abandonner le tracé, puis revenir à la sélection'], ['Maj maintenue', 'Inverser l’ortho le temps d’un point'],
    ['V · P · R · C', 'Sélection · point par point · rectangle · cercle'], ['Maj+clic · B', 'Ajouter une mesure à la sélection · sélection par zone'], ['Chiffres pendant un tracé', 'Longueur exacte du segment, dans la direction de la souris — « 3,45<90 » fixe aussi l’angle'], ['G', 'Arc par trois points dans une polyligne'], ['T', 'Colonne (ouvrage de type réseau ou gaine)'], ['Z', 'Pièce au clic : le contour de la pièce est tracé tout seul (ouvrage en surface)'], ['I', 'Comptage automatique : encadrer un symbole, tous les identiques sont comptés'], ['Tab · Maj+Tab', 'Ouvrage suivant · précédent'], ['N', 'Nouvel ouvrage'],
    ['1 à 9', 'Poser une ouverture du type n sur un tracé (Alt+clic sur la pastille : la retirer)'], ['D', 'Trémie dans la surface sélectionnée'], ['X · M', 'Mesure sélectionnée : en déduction · hors marché'], ['F', 'Fermer la polyligne en cours'], ['F2', 'Saisir la localisation'],
    ['Ctrl+C · Ctrl+V', 'Copier la mesure sélectionnée · la coller sous la souris'], ['H · Maj+H', 'Masquer l’ouvrage sélectionné · tout afficher'], ['L · K · Q', 'Calques · coupe et hauteurs · récapitulatif'], ['O · A · E', 'Ortho · accrochage · étiquettes'], ['+ · −', 'Traits plus épais · plus fins'],
    ['Glisser un carré', 'Déplacer un point de la mesure sélectionnée'], ['Glisser un rond', 'Ajouter un point au milieu d’un segment'], ['Alt + clic sur un point', 'Retirer ce point'], ['Suppr', 'Effacer la mesure sélectionnée'], ['Ctrl+Z · Ctrl+Y', 'Annuler · rétablir'], ['Molette · glisser', 'Zoom · déplacement du plan'], ['Page préc. / suiv.', 'Changer de niveau']];
  sheet('Mode d’emploi du métré', [h('table', { class: 'mq-kbd', style: 'width:100%;border-collapse:collapse' }, rows.map(r => h('tr', null, h('td', null, r[0]), h('td', null, r[1])))),
    h('div', { class: 'sec' }, 'Formules'), h('p', { style: 'margin:0;font-size:14px;line-height:1.5' }, 'Variables : N nombre · L longueur · S surface (trémies déduites) · P périmètre · H hauteur · E épaisseur. Hauteurs du niveau, lues dans la coupe : HSD sous dalle · HSP sous plafond · PL plénum · HE hauteur d’étage · ED épaisseur de dalle. Ouvertures posées : NO nombre · SO surface · LO largeur cumulée. Opérations + − × / ^ et parenthèses. Fonctions : min(a;b), max(a;b), arrondi(x;n), sup(x), inf(x), racine(x), pi. Exemples : cloison L*H · cloison jusqu’à 20 cm au-dessus du plafond L*(HSP+0,20) · dalle S*E · peinture des murs P*H.'),
    h('div', { class: 'sec' }, 'Bon à savoir'), h('p', { style: 'margin:0;font-size:14px;line-height:1.5' }, 'Les tracés sont enregistrés dans le repère du chantier : ils restent en place quand un plan change d’indice et se retrouvent sur tous les lots du même niveau. Les ouvertures se déduisent toutes seules : en surface pour un ouvrage calculé avec une hauteur, en largeur pour une plinthe. Le métré se synchronise comme les constats.')], [{ label: 'Fermer' }], { wide: true });
}
