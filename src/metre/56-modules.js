/* ---------- modules métier : un ouvrage tracé, ses fournitures calculées (assemblage prêt à l'emploi) ----------
   Ratios courants de mise en œuvre, à ajuster dans la fiche de chaque fourniture. Formule d'un lien : Q = quantité de la mesure. */
const F = 'Fournitures';
const dn = v => String(Math.round(num(v) * 1e4) / 1e4).replace('.', ',');
const MODS = [
  { k: 'cloison', name: 'Cloison sur ossature', desc: 'Plaques, rails, montants, isolant, bandes, enduit, vis', params: [['name', 'Désignation', 'Cloison 98/48'], ['np', 'Parement', '1', [['1', '1 plaque par face'], ['2', '2 plaques par face']]], ['ent', 'Entraxe des montants (m)', '0,60'], ['dbl', 'Montants', '1', [['1', 'Simples'], ['2', 'Doublés']]], ['iso', 'Isolant', '1', [['1', 'Laine minérale'], ['0', 'Sans']]], ['ep', 'Épaisseur finie (m)', '0,098']],
    build: p => ({ main: { chap: 'Cloisons – doublages', name: p.name, unit: 'm²', tool: 'len', formula: 'L*H', hk: 'HSD', H: '2,50', rw: p.ep },
      comps: [['Plaque de plâtre BA13', 'm²', `Q*${2 * num(p.np)}`, { K: 8, cu: 'plaque 2,50 × 1,20', cq: 3 }], ['Rail d’ossature', 'ml', 'L*2', { K: 5, cu: 'barre de 3 m', cq: 3 }], ['Montant d’ossature', 'ml', `sup(L/${dn(p.ent)}+1)*H*${num(p.dbl)}`, { K: 5, cu: 'barre de 3 m', cq: 3 }],
        num(p.iso) ? ['Laine minérale (cloison)', 'm²', 'Q', { K: 5 }] : null, ['Bande à joint', 'ml', 'Q*3', { cu: 'rouleau de 150 m', cq: 150 }], ['Enduit à joint', 'kg', 'Q*0,7', { cu: 'sac de 25 kg', cq: 25 }], ['Vis à plaque', 'U', `Q*${24 * num(p.np)}`, { cu: 'boîte de 1000', cq: 1000 }]] }) },
  { k: 'doublage', name: 'Doublage sur ossature', desc: 'Plaques, fourrures, lisses, isolant', params: [['name', 'Désignation', 'Contre-cloison sur ossature'], ['np', 'Parement', '1', [['1', '1 plaque'], ['2', '2 plaques']]], ['ent', 'Entraxe des fourrures (m)', '0,60'], ['iso', 'Isolant', '1', [['1', 'Laine minérale'], ['0', 'Sans']]]],
    build: p => ({ main: { chap: 'Cloisons – doublages', name: p.name, unit: 'm²', tool: 'len', formula: 'L*H', hk: 'HSD', H: '2,50' },
      comps: [['Plaque de plâtre BA13', 'm²', `Q*${num(p.np)}`, { K: 8, cu: 'plaque 2,50 × 1,20', cq: 3 }], ['Fourrure', 'ml', `sup(L/${dn(p.ent)}+1)*H`, { K: 5, cu: 'barre de 3 m', cq: 3 }], ['Lisse / cornière', 'ml', 'L*2', { K: 5, cu: 'barre de 3 m', cq: 3 }],
        num(p.iso) ? ['Laine minérale (doublage)', 'm²', 'Q', { K: 5 }] : null, ['Bande à joint', 'ml', 'Q*1,5', { cu: 'rouleau de 150 m', cq: 150 }], ['Enduit à joint', 'kg', 'Q*0,35', { cu: 'sac de 25 kg', cq: 25 }]] }) },
  { k: 'plafond', name: 'Plafond en plaques de plâtre', desc: 'Plaques, fourrures, suspentes, cornière de rive', params: [['name', 'Désignation', 'Faux plafond plaque de plâtre'], ['ent', 'Entraxe des fourrures (m)', '0,60'], ['sus', 'Entraxe des suspentes (m)', '1,20'], ['iso', 'Isolant', '0', [['0', 'Sans'], ['1', 'Laine minérale']]]],
    build: p => ({ main: { chap: 'Plafonds', name: p.name, unit: 'm²', tool: 'area', formula: 'S' },
      comps: [['Plaque de plâtre BA13', 'm²', 'Q', { K: 8, cu: 'plaque 2,50 × 1,20', cq: 3 }], ['Fourrure', 'ml', `Q/${dn(p.ent)}`, { K: 5, cu: 'barre de 3 m', cq: 3 }], ['Suspente', 'U', `sup(Q/${dn(p.ent)}/${dn(p.sus)})`, {}], ['Cornière de rive', 'ml', 'P', { K: 5, cu: 'barre de 3 m', cq: 3 }],
        num(p.iso) ? ['Laine minérale (plafond)', 'm²', 'Q', { K: 5 }] : null, ['Bande à joint', 'ml', 'Q*1,5', { cu: 'rouleau de 150 m', cq: 150 }], ['Enduit à joint', 'kg', 'Q*0,35', { cu: 'sac de 25 kg', cq: 25 }]] }) },
  { k: 'dalles', name: 'Plafond en dalles sur ossature apparente', desc: 'Dalles, porteurs, entretoises, cornière, suspentes', params: [['name', 'Désignation', 'Plafond dalles 600 × 600'], ['fmt', 'Format', '0,36', [['0,36', '600 × 600'], ['0,72', '600 × 1200']]]],
    build: p => ({ main: { chap: 'Plafonds', name: p.name, unit: 'm²', tool: 'area', formula: 'S' },
      comps: [['Dalle de plafond', 'U', `sup(Q/${dn(p.fmt)})`, { K: 5 }], ['Porteur', 'ml', 'Q/1,2', { K: 5, cu: 'barre de 3,60 m', cq: 3.6 }], ['Entretoise 1200', 'ml', 'Q/0,6', { K: 5 }], num(p.fmt) < .5 ? ['Entretoise 600', 'ml', 'Q/1,2', { K: 5 }] : null, ['Cornière de rive', 'ml', 'P', { K: 5, cu: 'barre de 3 m', cq: 3 }], ['Suspente', 'U', 'sup(Q/1,44)', {}]] }) },
  { k: 'carrelage', name: 'Carrelage au sol', desc: 'Carreaux par pièce, colle, joint, plinthes', params: [['name', 'Désignation', 'Carrelage 60 × 60'], ['a', 'Largeur du carreau (cm)', '60'], ['b', 'Longueur du carreau (cm)', '60'], ['k', 'Chutes', '10', [['8', 'Pose droite : 8 %'], ['10', 'Pose droite, pièces découpées : 10 %'], ['15', 'Pose diagonale : 15 %']]], ['ct', 'Carreaux par carton', '4'], ['pl', 'Plinthes assorties', '1', [['1', 'Oui'], ['0', 'Non']]]],
    build: p => ({ main: { chap: 'Revêtements de sol', name: p.name, unit: 'm²', tool: 'area', formula: 'S' },
      comps: [[`Carreau ${dn(p.a)} × ${dn(p.b)}`, 'U', `sup(Q*${dn(1 + num(p.k) / 100)}/${dn(num(p.a) * num(p.b) / 1e4)})`, { cu: `carton de ${dn(p.ct)}`, cq: num(p.ct) }], ['Mortier-colle', 'kg', 'Q*5', { cu: 'sac de 25 kg', cq: 25 }], ['Joint de carrelage', 'kg', 'Q*0,5', { cu: 'sac de 5 kg', cq: 5 }],
        num(p.pl) ? ['Plinthe carrelage', 'ml', 'P-LO', { K: 5 }] : null] }) },
  { k: 'faience', name: 'Faïence murale', desc: 'Carreaux, colle, joint', params: [['name', 'Désignation', 'Faïence 20 × 60'], ['a', 'Largeur du carreau (cm)', '20'], ['b', 'Longueur du carreau (cm)', '60'], ['k', 'Chutes (%)', '10'], ['hh', 'Hauteur de pose (m)', '2,10']],
    build: p => ({ main: { chap: 'Revêtements muraux', name: p.name, unit: 'm²', tool: 'len', formula: 'L*H', H: p.hh },
      comps: [[`Carreau de faïence ${dn(p.a)} × ${dn(p.b)}`, 'U', `sup(Q*${dn(1 + num(p.k) / 100)}/${dn(num(p.a) * num(p.b) / 1e4)})`, {}], ['Colle à faïence', 'kg', 'Q*3,5', { cu: 'sac de 25 kg', cq: 25 }], ['Joint de carrelage', 'kg', 'Q*0,4', { cu: 'sac de 5 kg', cq: 5 }]] }) },
  { k: 'souple', name: 'Sol souple', desc: 'Ragréage, colle, remontées en plinthe', params: [['name', 'Désignation', 'Sol souple PVC'], ['rg', 'Ragréage (mm)', '3'], ['pl', 'Remontée en plinthe', '1', [['1', 'Oui'], ['0', 'Non']]]],
    build: p => ({ main: { chap: 'Revêtements de sol', name: p.name, unit: 'm²', tool: 'area', formula: 'S', K: 8 },
      comps: [['Ragréage', 'kg', `Q*${dn(1.6 * num(p.rg))}`, { cu: 'sac de 25 kg', cq: 25 }], ['Primaire d’accrochage', 'kg', 'Q*0,15', {}], ['Colle sol souple', 'kg', 'Q*0,3', { cu: 'seau de 20 kg', cq: 20 }], num(p.pl) ? ['Remontée en plinthe', 'ml', 'P-LO', {}] : null] }) },
  { k: 'dalle', name: 'Dalle ou dallage béton', desc: 'Volume, coffrage de rive, treillis, aciers', params: [['name', 'Désignation', 'Dalle béton'], ['e', 'Épaisseur (m)', '0,20'], ['r', 'Aciers (kg par m³)', '80'], ['ts', 'Treillis soudé', '1', [['1', '1 nappe'], ['2', '2 nappes'], ['0', 'Sans']]]],
    build: p => ({ main: { chap: 'Gros œuvre', name: p.name, unit: 'm³', tool: 'area', formula: 'S*E', E: p.e },
      comps: [['Coffrage de rive', 'm²', 'P*E', {}], num(p.ts) ? ['Treillis soudé', 'm²', `S*${dn(1.15 * num(p.ts))}`, { cu: 'panneau 2,40 × 6,00', cq: 14.4 }] : null, ['Aciers HA', 'kg', `Q*${dn(p.r)}`, {}], ['Béton prêt à l’emploi', 'm³', 'Q', { K: 3 }]] }) },
  { k: 'voile', name: 'Voile béton', desc: 'Volume, coffrage deux faces, aciers', params: [['name', 'Désignation', 'Voile béton'], ['e', 'Épaisseur (m)', '0,18'], ['r', 'Aciers (kg par m³)', '70']],
    build: p => ({ main: { chap: 'Gros œuvre', name: p.name, unit: 'm³', tool: 'len', formula: 'L*H*E', hk: 'HSD', H: '2,50', E: p.e, rw: p.e },
      comps: [['Coffrage de voile', 'm²', 'L*H*2-SO*2', {}], ['Aciers HA', 'kg', `Q*${dn(p.r)}`, {}], ['Béton prêt à l’emploi', 'm³', 'Q', { K: 3 }]] }) },
  { k: 'local', name: 'Local : sol, plinthes, murs, plafond', desc: 'Un contour de pièce donne quatre ouvrages de finition', params: [['name', 'Type de local', 'Local – Chambre'], ['sol', 'Sol', 'Sol souple'], ['pli', 'Plinthes', 'Plinthe'], ['mur', 'Murs', 'Peinture murs'], ['pla', 'Plafond', 'Peinture plafond']], fin: true,
    build: p => ({ main: { chap: 'Locaux', name: p.name, unit: 'm²', tool: 'area', formula: 'S', hk: 'HSP', H: '2,50', fo: '0.1', room: 1 },
      comps: [p.sol ? [p.sol, 'm²', 'S', { chap: 'Revêtements de sol', tool: 'area', formula: 'S' }] : null, p.pli ? [p.pli, 'ml', 'P-LO', { chap: 'Menuiseries intérieures', tool: 'area', formula: 'P', dd: 'L' }] : null,
        p.mur ? [p.mur, 'm²', 'P*H-SO', { chap: 'Peinture', tool: 'area', formula: 'P*H', hk: 'HSP', H: '2,50' }] : null, p.pla ? [p.pla, 'm²', 'S', { chap: 'Peinture', tool: 'area', formula: 'S' }] : null] }) }];
function modBuild(mod, p) { // crée l'ouvrage principal, ses fournitures et les liens ; réutilise ce qui existe déjà sous le même nom
  const b = mod.build(p), key = d => noAcc((d.chap || '') + '|' + d.name), find = d => (P.mqi || []).find(i => key(i) === key(d));
  const comps = b.comps.filter(Boolean).map(([name, unit, f, x]) => ({ d: { chap: F, name, unit, tool: 'count', formula: 'N', ...(mod.fin ? {} : { mat: true }), ...x }, f }));
  addItems(comps.map(c => c.d).filter(d => !find(d)));
  const links = comps.map(c => ({ id: (find(c.d) || {}).id, f: c.f })).filter(l => l.id), ex = find(b.main);
  if (ex) upsert('mqi', { ...ex, links: [...(ex.links || []).filter(l => !links.some(x => x.id === l.id)), ...links] }); else addItems([b.main]);
  const main = find(b.main); if (!ex && main) upsert('mqi', { ...main, links, ...(b.main.room ? { room: 1 } : {}) });
  return main;
}
function modSheet(mod) {
  const p = {}, flds = mod.params.map(([k, lab, def, opts]) => { p[k] = def; const e = opts ? selectEl(opts, def, v => p[k] = v) : h('input', { value: def, oninput: () => p[k] = e.value }); return field(lab, e); });
  const prev = h('div', { class: 'note', style: 'white-space:pre-line;font-size:13px' }), upd = () => { try { const b = mod.build(p); prev.textContent = `${b.main.name} — ${b.main.unit}, ${fLabel(b.main)}\n` + b.comps.filter(Boolean).map(c => `  + ${c[0]} (${c[1]}) = ${c[2]}`).join('\n'); } catch { prev.textContent = ''; } };
  const body = h('div', { oninput: upd, onchange: upd }, h('div', { class: 'mq-g2' }, flds), prev); upd();
  sheet(mod.name, [h('p', { class: 'muted', style: 'margin:0 0 10px;line-height:1.45;font-size:13.5px' }, mod.fin ? 'Tracez le contour de chaque pièce avec cet ouvrage : sol, plinthes, murs et plafond se calculent tout seuls (Q = surface, P périmètre, H hauteur sous plafond, ouvertures déduites).' : 'Vous tracez l’ouvrage ; ses fournitures se calculent à chaque mesure (Q = quantité de la mesure). Ratios courants, à ajuster dans la fiche de chaque fourniture.'), body],
    [{ label: 'Annuler' }, { label: 'Créer', cls: 'pri', onClick: () => { if (!String(p.name || '').trim()) { toast('Donnez une désignation'); return false; } const m = modBuild(mod, { ...p, name: String(p.name).trim() }); if (m) { toast('Créé : ' + m.name + ' et ' + (m.links || []).length + ' ouvrage' + ((m.links || []).length > 1 ? 's liés' : ' lié')); pickItem(m.id); } } }], { wide: true });
}
function modsSheet() {
  const sh = sheet('Modules métier', [h('p', { class: 'muted', style: 'margin:0 0 8px;line-height:1.45;font-size:13.5px' }, 'Un module crée un ouvrage à tracer et les quantités qui en découlent : fournitures à commander ou finitions d’un local.'),
    ...MODS.map(m => h('button', { class: 'list-btn', onclick: () => { sh.close(); modSheet(m); } }, h('i', null, ic(m.fin ? 'building' : 'grid')), h('span', { style: 'display:flex;flex-direction:column;gap:2px' }, m.name, h('span', { class: 'muted' }, m.desc)), ic('chev', 'chev')))], [{ label: 'Fermer' }]);
}
