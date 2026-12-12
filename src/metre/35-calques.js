/* ---------- calques et affichage ---------- */
function loadView() { const v = lsGet('mqview') || {}; S.hidL = new Set(v.hidL || []); S.hidden = new Set((v.hid || []).filter(id => itemById(id))); S.solo = null; S.viewFor = P.id; }
function saveView() { lsSet('mqview', { hidL: [...S.hidL], hid: [...S.hidden] }); }
function layerNames() { const ns = new Set(mqx('layer').map(l => l.name)); for (const it of P.mqi || []) ns.add(layerOf(it)); const ord = n => { const d = layerDef(n); return d && has(d.ord) ? d.ord : 1e6; }; return [...ns].sort((a, b) => ord(a) - ord(b) || a.localeCompare(b, 'fr', { numeric: true })); }
function setLayerDef(name, patch) { const d = layerDef(name) || { id: uid(), k: 'layer', name }; xPut({ ...d, ...patch }); }
function renameLayer(old, nw) {
  nw = (nw || '').trim(); if (!nw || nw === old) return;
  for (const it of [...(P.mqi || [])]) if (layerOf(it) === old) upsert('mqi', { ...it, layer: nw });
  const d = layerDef(old); if (d) xPut({ ...d, name: nw }); if (S.hidL.delete(old)) S.hidL.add(nw); if (S.solo === old) S.solo = nw; saveView();
}
function showAll() { S.hidL.clear(); S.hidden.clear(); S.solo = null; saveView(); refresh(); }
function layersSheet() {
  const box = h('div');
  const rng = (lab, min, max, step, get, set, fmt) => { const out = h('span', { class: 'muted', style: 'width:46px;text-align:right;flex:none' }, fmt(get())); const r = h('input', { type: 'range', min, max, step, value: get(), oninput: () => { set(parseFloat(r.value)); out.textContent = fmt(get()); requestDraw(); } }); return h('label', { class: 'mq-rng' }, h('span', null, lab), r, out); };
  const ck = (lab, get, set) => { const c = h('input', { type: 'checkbox', checked: get(), onchange: () => { set(c.checked); refresh(); } }); return h('label', { style: 'display:flex;align-items:center;font-size:14px;cursor:pointer;padding:5px 0' }, c, lab); };
  const render = () => {
    const rows = layerNames().map(n => {
      const its = (P.mqi || []).filter(i => layerOf(i) === n), nm = meas().filter(m => its.some(i => i.id === m.itemId)).length, off = layerOff(n), lock = layerLocked(n);
      return h('div', { class: 'mq-lay' + (off ? ' off' : ''), 'data-layer': n },
        h('button', { class: 'mq-mini' + (off ? '' : ' on'), title: off ? 'Afficher' : 'Masquer', onclick: () => { if (S.solo) S.solo = null; else if (off) S.hidL.delete(n); else S.hidL.add(n); saveView(); render(); refresh(); } }, ic(off ? 'eyeoff' : 'eye')),
        h('button', { class: 'mq-mini' + (lock ? ' on' : ''), title: lock ? 'Déverrouiller' : 'Verrouiller : ni sélection ni tracé', onclick: () => { setLayerDef(n, { lock: !lock }); render(); refresh(); } }, ic(lock ? 'lock' : 'unlock')),
        h('b', { title: 'Cliquer pour renommer', onclick: async () => { const v = await ask('Renommer le calque', 'Nom du calque', n); if (v) { renameLayer(n, v); render(); refresh(); } } }, n),
        h('span', { class: 'muted', style: 'font-size:12.5px;white-space:nowrap' }, `${its.length} ouvr. · ${nm} tracé${nm > 1 ? 's' : ''}`),
        h('button', { class: 'mq-mini' + (S.solo === n ? ' on' : ''), title: S.solo === n ? 'Ne plus isoler' : 'Isoler : afficher ce calque seul', onclick: () => { S.solo = S.solo === n ? null : n; render(); refresh(); } }, ic('target')),
        its.length ? null : h('button', { class: 'mq-mini', title: 'Supprimer ce calque vide', onclick: () => { const d = layerDef(n); if (d) removeItem('mqx', d.id); S.hidL.delete(n); saveView(); render(); } }, ic('trash')));
    });
    box.replaceChildren(...(rows.length ? rows : [h('p', { class: 'muted' }, 'Les calques apparaissent avec vos ouvrages : un calque par chapitre, modifiable dans la fiche de l’ouvrage.')]));
  };
  render();
  sheet('Calques et affichage', [h('p', { class: 'muted', style: 'margin:0 0 8px;font-size:13.5px;line-height:1.45' }, 'Œil : afficher ou masquer · cadenas : verrouiller · cible : isoler. Par défaut, le calque d’un ouvrage est son chapitre.'), box,
    h('div', { class: 'sec' }, 'Affichage'),
    rng('Épaisseur des traits', .4, 3, .1, () => S.lws, v => { S.lws = v; localStorage.setItem('mqlws', v); }, v => '× ' + fq(v, 1)),
    rng('Taille des étiquettes', .7, 1.8, .05, () => S.lbs, v => { S.lbs = v; localStorage.setItem('mqlbs', v); }, v => '× ' + fq(v, 2)),
    rng('Fond de plan estompé', 0, .85, .05, () => S.dim, v => { S.dim = v; localStorage.setItem('mqdim', v); }, v => Math.round(v * 100) + ' %'),
    ck('Numéros de repère sur les étiquettes', () => S.nos, v => { S.nos = v; localStorage.setItem('mqnos', v ? '1' : '0'); }),
    ck('Masquer constats, repères et cotes de l’appli pendant le métré', () => S.hideApp, v => { S.hideApp = v; localStorage.setItem('mqhapp', v ? '1' : '0'); })],
    [{ label: '+ Calque', cls: 'left', keep: true, onClick: async () => { const v = await ask('Nouveau calque', 'Nom du calque', ''); if (v && !layerNames().includes(v)) { setLayerDef(v, { ord: layerNames().length }); render(); } } },
      { label: 'Tout afficher', keep: true, onClick: () => { showAll(); render(); } }, { label: 'Fermer', cls: 'pri' }]);
}
