/* ---------- sélection multiple, transformations, blocs types ---------- */
const multi = () => [...S.multi].map(id => meas().find(m => m.id === id)).filter(Boolean);
const selAll = () => { const ms = multi(); if (ms.length) return ms; const m = selM(); return m ? [m] : []; };
function toggleMulti(m) { if (!S.multi.size && S.sel && S.sel !== m.id) S.multi.add(S.sel); if (S.multi.has(m.id)) S.multi.delete(m.id); else S.multi.add(m.id); S.sel = S.multi.has(m.id) ? m.id : [...S.multi][0] || null; if (S.multi.size < 2) S.multi.clear(); S.itemId = m.itemId; }
function boxSelect(k, a, b) { // sélection par zone : toutes les mesures affichées dont les points sont dans le rectangle
  const x0 = Math.min(a[0], b[0]), x1 = Math.max(a[0], b[0]), y0 = Math.min(a[1], b[1]), y1 = Math.max(a[1], b[1]);
  const ms = visible().filter(m => mKey(m) === k && !layerLocked(layerOf(itemById(m.itemId))) && m.pts.every(p => p[0] >= x0 && p[0] <= x1 && p[1] >= y0 && p[1] <= y1));
  S.multi = new Set(ms.map(m => m.id)); S.sel = ms.length ? ms[0].id : null; if (ms.length < 2) S.multi.clear(); toast(ms.length ? ms.length + ' mesure' + (ms.length > 1 ? 's sélectionnées' : ' sélectionnée') : 'Aucune mesure entièrement dans la zone');
}
function delSel() { const ms = selAll(); if (!ms.length) return; for (const m of ms) put(null, m); S.multi.clear(); S.sel = null; S.cnt = null; S.hole = false; refresh(); if (ms.length > 1) toast(ms.length + ' mesures effacées — Ctrl+Z pour revenir'); }
function mapPts(m, f) { const a = clone(m); a.pts = a.pts.map(f); if (a.holes) a.holes = a.holes.map(hl => hl.map(f)); for (const o of a.op || []) if (o.at) o.at = f(o.at); return a; }
function transformSel(kind) { // rotation d'un quart de tour ou miroir, autour du centre de la sélection
  const ms = selAll().filter(m => m.tool !== 'man'); if (!ms.length) return toast('Sélectionnez d’abord des mesures'); const all = ms.flatMap(m => m.pts), cx = (Math.min(...all.map(p => p[0])) + Math.max(...all.map(p => p[0]))) / 2, cy = (Math.min(...all.map(p => p[1])) + Math.max(...all.map(p => p[1]))) / 2;
  const f = kind === 'rot' ? p => [r4(cx - (p[1] - cy)), r4(cy + (p[0] - cx))] : kind === 'mx' ? p => [r4(2 * cx - p[0]), p[1]] : p => [p[0], r4(2 * cy - p[1])];
  for (const m of ms) put(mapPts(m, f), m); refresh();
}
function labelSel() { const ms = selAll(); if (!ms.length) return; ask('Localisation', ms.length > 1 ? `Localisation des ${ms.length} mesures` : 'Localisation', ms[0].label || '').then(v => { if (v == null) return; for (const m of ms) setM(m.id, a => { if (v) a.label = v; else delete a.label; }); refresh(); }); }
/* bloc type × n */
function grpSheet(ms, g0) {
  const g = g0 ? { ...g0, by: { ...(g0.by || {}) } } : { id: uid(), k: 'grp', name: '', by: {} }; ms = (ms || []).filter(m => !m.scope && m.tool !== 'man');
  if (!g0) { if (!ms.length) return toast('Sélectionnez les mesures du logement type (Maj+clic, ou sélection par zone : B)'); for (const m of ms) g.by[m.levelId] = 1; }
  const name = h('input', { value: g.name, placeholder: 'ex. Logement type T1', oninput: () => g.name = name.value }), inside = meas().filter(m => m.grp === g.id).length;
  const rows = levels().slice().reverse().map(L => { const e = h('input', { type: 'number', min: 0, step: 1, value: g.by[L.id] ?? '', placeholder: '0', style: 'width:90px;text-align:right;display:inline-block;padding:7px 9px;font-size:14px;border-radius:9px', oninput: () => { const n = parseInt(e.value, 10); if (n > 0) g.by[L.id] = n; else delete g.by[L.id]; } });
    return h('div', { style: 'display:flex;align-items:center;gap:10px;padding:5px 2px;border-bottom:1px solid var(--line)' }, h('b', { style: 'flex:1' }, L.name), e, h('span', { class: 'muted', style: 'width:42px' }, 'fois')); });
  const acts = [];
  if (g0) acts.push({ label: 'Dissoudre le bloc', cls: 'danger left', onClick: () => { for (const m of meas().filter(m => m.grp === g.id)) setM(m.id, a => { delete a.grp; }); removeItem('mqx', g.id); toast('Bloc dissous : les mesures ne comptent plus qu’une fois'); refresh(); } });
  acts.push({ label: 'Annuler' }, { label: g0 ? 'Enregistrer' : 'Créer le bloc', cls: 'pri', onClick: () => { g.name = (g.name || '').trim(); if (!g.name) { toast('Donnez un nom au bloc'); name.focus(); return false; } if (!Object.keys(g.by).length) { toast('Indiquez au moins un niveau'); return false; }
    xPut(g); for (const m of ms) setM(m.id, a => { a.grp = g.id; }); S.multi.clear(); refresh(); toast(`Bloc « ${g.name} » : compté ${Object.values(g.by).reduce((a, n) => a + num(n), 0)} fois`); } });
  sheet(g0 ? 'Bloc type' : 'Nouveau bloc type', [field('Nom du bloc', name), h('p', { class: 'muted', style: 'margin:0 0 8px;line-height:1.45;font-size:13.5px' }, `${g0 ? inside : ms.length} mesure${(g0 ? inside : ms.length) > 1 ? 's' : ''} tracée${(g0 ? inside : ms.length) > 1 ? 's' : ''} une seule fois. Indiquez combien de fois ce bloc existe à chaque niveau, le tracé d’origine compris : les quantités sont multipliées et prennent les hauteurs de chaque niveau.`), ...rows], acts);
  setTimeout(() => { if (!g0) name.focus(); }, 80);
}
function grpsSheet() {
  const gs = mqx('grp'); if (!gs.length) return toast('Aucun bloc type : sélectionnez les mesures d’un logement, puis clic droit › Bloc type × n');
  const sh = sheet('Blocs types', gs.map(g => { const n = meas().filter(m => m.grp === g.id).length, t = grpN(g).map(([id, k]) => `${lvName(id)} × ${k}`).join(' · ');
    return h('button', { class: 'list-btn', onclick: () => { sh.close(); grpSheet(null, g); } }, h('i', null, ic('building')), h('span', { style: 'display:flex;flex-direction:column;gap:2px' }, g.name, h('span', { class: 'muted' }, `${n} mesure${n > 1 ? 's' : ''} · ${t || 'aucun niveau'}`)), ic('chev', 'chev')); }), [{ label: 'Fermer' }]);
}
function selMenu(ms) {
  const g = ms.map(grpOf).find(Boolean), n = ms.length;
  return [{ tt: n + ' mesures sélectionnées' }, { label: 'Bloc type × n…', icon: 'building', f: () => g ? grpSheet(null, g) : grpSheet(ms) }, g ? { label: 'Retirer du bloc « ' + g.name + ' »', icon: 'minus', f: () => { for (const m of ms) setM(m.id, a => { delete a.grp; }); refresh(); } } : null,
    { label: 'Recopier sur d’autres niveaux…', icon: 'layers', f: () => copyLevelsSheet(ms) }, { label: 'Copier', icon: 'copy', k: 'Ctrl+C', f: copySel }, { sep: 1 },
    { label: 'Pivoter d’un quart de tour', icon: 'sync', f: () => transformSel('rot') }, { label: 'Miroir gauche / droite', icon: 'swap', f: () => transformSel('mx') }, { label: 'Miroir haut / bas', icon: 'swap', f: () => transformSel('my') },
    { label: 'Localisation…', icon: 'tag', k: 'F2', f: labelSel }, { label: 'Avancement', icon: 'flag', sub: () => avMenu(ms) }, { sep: 1 }, { label: `Supprimer les ${n} mesures`, icon: 'trash', da: true, k: 'Suppr', f: delSel }];
}
/* décalage parallèle d'un tracé (axe ↔ nu du mur) */
function offsetPts(p, d, closed) {
  const n = p.length, nrm = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dy / l, -dx / l]; }, out = [];
  if (closed) { let a = 0; for (let i = 0; i < n; i++) { const u = p[i], w = p[(i + 1) % n]; a += u[0] * w[1] - w[0] * u[1]; } if (a < 0) d = -d; } // contour fermé : positif = vers l'extérieur
  for (let i = 0; i < n; i++) { const prev = closed ? p[(i - 1 + n) % n] : p[i - 1], next = closed ? p[(i + 1) % n] : p[i + 1], n1 = prev ? nrm(prev, p[i]) : null, n2 = next ? nrm(p[i], next) : null, a = n1 || n2, b = n2 || n1, den = 1 + a[0] * b[0] + a[1] * b[1];
    const k = den > .15 ? 1 / den : 1; out.push([r4(p[i][0] + (a[0] + b[0]) * d * k), r4(p[i][1] + (a[1] + b[1]) * d * k)]); }
  return out;
}
function offsetSel(m) { if (!m || m.tool === 'count' || m.tool === 'man' || m.shape === 'circle' || m.shape === 'col') return toast('Décalage : pour une polyligne ou un polygone'); ask('Décaler le tracé', 'Distance en mètres (négatif : de l’autre côté)', '0,05').then(v => { const d = num(v); if (!v || !d) return; setM(m.id, a => { a.pts = offsetPts(a.pts, d, a.tool === 'area' || a.closed); }); refresh(); }); }
