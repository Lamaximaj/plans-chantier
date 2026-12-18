/* ---------- contrôles automatiques du métré ---------- */
function polyOf(m) { const p = m.pts || []; if (m.shape === 'circle' && p.length > 1) { const r = dist(p[0], p[1]), o = []; for (let i = 0; i < 24; i++) o.push([p[0][0] + r * Math.cos(i * Math.PI / 12), p[0][1] + r * Math.sin(i * Math.PI / 12)]); return o; } return p; }
const inPolyW = (x, y, p) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
const segX = (a, b, c, d) => { const o = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]), e = 1e-7; return o(a, b, c) * o(a, b, d) < -e && o(c, d, a) * o(c, d, b) < -e; };
function selfX(p) { const n = p.length; for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) { if (i === 0 && j === n - 1) continue; if (segX(p[i], p[(i + 1) % n], p[j], p[(j + 1) % n])) return true; } return false; }
function overlap(a, b) { // deux contours se recouvrent : arêtes qui se croisent, ou l'un dans l'autre
  const bb = p => [Math.min(...p.map(q => q[0])), Math.min(...p.map(q => q[1])), Math.max(...p.map(q => q[0])), Math.max(...p.map(q => q[1]))], A = bb(a), B = bb(b); if (A[2] <= B[0] + .02 || B[2] <= A[0] + .02 || A[3] <= B[1] + .02 || B[3] <= A[1] + .02) return false;
  for (let i = 0; i < a.length; i++) for (let j = 0; j < b.length; j++) if (segX(a[i], a[(i + 1) % a.length], b[j], b[(j + 1) % b.length])) return true;
  const cen = p => [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length], ca = cen(a), cb = cen(b); return inPolyW(ca[0], ca[1], b) || inPolyW(cb[0], cb[1], a);
}
function checks() {
  const G = [], grp = (sev, title, hint) => { const g = { sev, title, hint, rows: [] }; G.push(g); return g; }, R = recap('all'), HV = ['H', 'HSD', 'HSP', 'PL', 'HE'], lbl = m => `${mLvLong(m)}${m.no ? ' · n°' + m.no : ''}${m.label ? ' · ' + m.label : ''}`;
  const ms = meas().filter(m => { const it = itemById(m.itemId); return it && !varOff(it); });
  const g0 = grp(2, 'Tracés à revoir après une mise à jour de plan', 'Le plan a changé à cet endroit entre deux indices. Corrigez le tracé, puis clic droit › Marquer comme revu.'); for (const m of ms) if (m.rv) g0.rows.push({ t: `${itemById(m.itemId).name} — ${lbl(m)}`, m });
  const g1 = grp(2, 'Hauteur manquante', 'La formule utilise une hauteur qui vaut zéro : renseignez la coupe du niveau ou la hauteur de l’ouvrage.');
  for (const m of ms) { const it = itemById(m.itemId); if (m.tool === 'man' || !usesAny(it.formula, HV)) continue; const lids = grpOf(m) && !m.scope ? grpN(grpOf(m)).map(x => x[0]) : [m.levelId]; for (const lid of lids) { const v = vars(m, it, lid); if (usedVars(it.formula).some(k => HV.includes(k) && !(num(v[k]) > 0))) { g1.rows.push({ t: `${it.name} — ${grpOf(m) && !m.scope ? lvName(lid) + ' · ' : ''}${lbl(m)}`, m }); break; } } }
  const g2 = grp(2, 'Quantité nulle ou négative', 'Tracé trop court, ou déductions supérieures au tracé.');
  for (const m of ms) { const it = itemById(m.itemId); if (m.neg || m.tool === 'man') continue; const q = qty(m, it); if (!(q > 1e-6)) g2.rows.push({ t: `${it.name} — ${lbl(m)} : ${fqi(q, it)} ${it.unit || ''}`, m }); }
  const g3 = grp(2, 'Tracés en double', 'Même ouvrage, même tracé : la quantité est comptée deux fois.'), seen = new Map();
  for (const m of ms) { if (m.tool === 'man') continue; const k = m.itemId + '|' + mKey(m) + '|' + JSON.stringify(m.pts); if (seen.has(k)) g3.rows.push({ t: `${itemById(m.itemId).name} — ${lbl(m)} (identique au n°${seen.get(k).no || '?'})`, m }); else seen.set(k, m); }
  const g4 = grp(1, 'Surfaces qui se chevauchent', 'Deux surfaces du même ouvrage se recouvrent : la partie commune est comptée deux fois.'), areas = ms.filter(m => m.tool === 'area' && !m.neg && (m.pts || []).length > 1);
  for (let i = 0; i < areas.length; i++) for (let j = i + 1; j < areas.length; j++) { const a = areas[i], b = areas[j]; if (a.itemId !== b.itemId || mKey(a) !== mKey(b)) continue; const pa = a.shape === 'rect' && a.pts.length === 2 ? [a.pts[0], [a.pts[1][0], a.pts[0][1]], a.pts[1], [a.pts[0][0], a.pts[1][1]]] : polyOf(a), pb = b.shape === 'rect' && b.pts.length === 2 ? [b.pts[0], [b.pts[1][0], b.pts[0][1]], b.pts[1], [b.pts[0][0], b.pts[1][1]]] : polyOf(b); if (pa.length > 2 && pb.length > 2 && overlap(pa, pb)) g4.rows.push({ t: `${itemById(a.itemId).name} — ${lbl(a)} et ${lbl(b)}`, m: b }); }
  const g5 = grp(1, 'Contours qui se recoupent', 'Le contour se croise lui-même : la surface calculée est fausse.');
  for (const m of areas) if (m.shape !== 'circle' && m.pts.length > 3 && selfX(m.pts)) g5.rows.push({ t: `${itemById(m.itemId).name} — ${lbl(m)}`, m });
  const g6 = grp(1, 'Unité et formule incohérentes', 'Ouvrage au m² tracé en linéaire sans hauteur, ou au mètre tracé en surface.');
  for (const it of items()) { if (varOff(it)) continue; const u = noAcc(it.unit || '').replace(/\s/g, ''), f = it.formula || ''; if (/^m(2|²)$/.test(u) && it.tool === 'len' && !usesAny(f, HV.concat(['S', 'E', 'DV', 'DH', 'LV', 'LT']))) g6.rows.push({ t: `${it.name} : au m², mais la formule « ${f || 'L'} » ne multiplie par aucune hauteur`, it }); else if (/^(ml|m|mlin)$/.test(u) && it.tool === 'area' && !usesAny(f, ['P', 'L'])) g6.rows.push({ t: `${it.name} : au mètre, mais tracé en surface avec la formule « ${f || 'S'} »`, it }); }
  const g7 = grp(1, 'Écart de plus de 10 % avec le marché', 'Quantité métrée très différente de la quantité du marché.');
  for (const r of R) { const qm = num(r.it.qm); if (!has(r.it.qm) || !(qm > 0) || !r.lines.length || varOff(r.it)) continue; const e = (r.totM - qm) / qm * 100; if (Math.abs(e) > 10) g7.rows.push({ t: `${r.it.name} : ${fqi(r.totM, r.it)} métré pour ${fqi(qm, r.it)} au marché (${e > 0 ? '+' : ''}${fq(e, 0)} %)`, it: r.it }); }
  const g8 = grp(1, 'Au marché mais pas métré', 'Ouvrage présent dans la DPGF, sans aucun tracé.');
  for (const r of R) if (has(r.it.qm) && num(r.it.qm) > 0 && !r.lines.length && !r.it.mat && !varOff(r.it)) g8.rows.push({ t: `${r.it.name} : ${fqi(num(r.it.qm), r.it)} ${r.it.unit || ''} au marché`, it: r.it });
  const g9 = grp(1, 'Surface différente de celle écrite sur le plan', 'Écart de plus de 3 % entre le contour tracé et la surface lue dans le local.');
  for (const m of ms) { if (!has(m.sp) || m.tool !== 'area') continue; const s = geo(m).S, sp = num(m.sp); if (sp > 0 && Math.abs(s - sp) > Math.max(.5, .03 * sp)) g9.rows.push({ t: `${m.label || itemById(m.itemId).name} — ${mLvLong(m)} : ${fq(s)} m² tracés, ${fq(sp)} m² sur le plan`, m }); }
  const g10 = grp(1, 'Sans prix unitaire', 'Ouvrages métrés sans prix : le montant est incomplet.');
  if (R.some(r => num(r.it.pu))) for (const r of R) if (r.lines.length && Math.abs(r.tot) > 1e-9 && !num(r.it.pu) && !r.it.mat && !varOff(r.it)) g10.rows.push({ t: `${r.it.name} : ${fqi(r.tot, r.it)} ${r.it.unit || ''}`, it: r.it });
  const g11 = grp(0, 'Niveau peut-être oublié', 'L’ouvrage est métré aux niveaux voisins mais pas à celui-ci.');
  for (const r of R) { if (varOff(r.it)) continue; const lv = Object.keys(r.by).filter(id => id && levelById(id)), ords = lv.map(lvOrd); if (lv.length < 2) continue; const lo = Math.min(...ords), hi = Math.max(...ords); for (const L of levels()) if (L.ord > lo && L.ord < hi && !r.by[L.id] && levelsWithPlan().some(x => x.id === L.id)) g11.rows.push({ t: `${r.it.name} : rien au ${L.name}`, it: r.it, lv: L.id }); }
  const g12 = grp(0, 'Tracés masqués mais comptés', 'Ces ouvrages sont masqués à l’écran (calque ou ouvrage) : ils restent dans les quantités.'), hid = new Map();
  for (const m of ms) { const it = itemById(m.itemId); if (itemOff(it)) hid.set(it, (hid.get(it) || 0) + 1); } for (const [it, n] of hid) g12.rows.push({ t: `${it.name} : ${n} tracé${n > 1 ? 's' : ''}`, it });
  const g13 = grp(0, 'Ouvrages en double', 'Deux ouvrages portent le même nom et la même unité.'), nm = new Map();
  for (const it of items()) { const k = noAcc(it.name) + '|' + noAcc(it.unit || '') + '|' + (it.chap || ''); if (nm.has(k)) g13.rows.push({ t: `${it.name} (${it.chap || 'sans chapitre'})`, it }); else nm.set(k, it); }
  return G.filter(g => g.rows.length);
}
function checksSheet() {
  const G = checks(), n2 = G.filter(g => g.sev === 2).reduce((a, g) => a + g.rows.length, 0), n1 = G.filter(g => g.sev === 1).reduce((a, g) => a + g.rows.length, 0), n0 = G.filter(g => g.sev === 0).reduce((a, g) => a + g.rows.length, 0), COL = ['#868E96', '#F08C00', 'var(--danger)'];
  const go = r => { closeAllSheets(); if (r.m) { const m = meas().find(x => x.id === r.m.id); if (!m) return; S.itemId = m.itemId; S.sel = m.id; S.multi.clear(); S.hidden.delete(m.itemId); if (m.tool !== 'man') focusM(m); refresh(); } else if (r.it) { S.itemId = r.it.id; if (r.lv) gotoLevel(r.lv, true); refresh(); if (!r.lv) itemSheet(itemById(r.it.id)); } };
  const body = G.length ? [h('p', { style: 'margin:0 0 12px;font-size:15px' }, h('b', { style: `color:${n2 ? 'var(--danger)' : '#2F9E44'}` }, n2 ? `${n2} erreur${n2 > 1 ? 's' : ''} à corriger` : 'Aucune erreur bloquante'), ` · ${n1} point${n1 > 1 ? 's' : ''} à vérifier · ${n0} remarque${n0 > 1 ? 's' : ''}`),
    ...G.sort((a, b) => b.sev - a.sev).flatMap(g => [h('div', { class: 'sec', style: `display:flex;align-items:center;gap:8px` }, h('i', { style: `width:10px;height:10px;border-radius:50%;background:${COL[g.sev]};display:inline-block` }), `${g.title} (${g.rows.length})`), h('p', { class: 'muted', style: 'margin:0 0 4px;font-size:13px' }, g.hint),
      ...g.rows.slice(0, 40).map(r => h('button', { class: 'list-btn', style: 'padding:9px 10px', onclick: () => go(r) }, h('span', null, r.t), ic('chev', 'chev'))), g.rows.length > 40 ? h('p', { class: 'muted', style: 'margin:4px 0' }, `… et ${g.rows.length - 40} autres`) : null])]
    : [h('p', { style: 'margin:0;line-height:1.5' }, h('b', { style: 'color:#2F9E44' }, 'Aucune anomalie détectée. '), 'Hauteurs, doublons, chevauchements, unités, écarts avec le marché, prix, niveaux oubliés : tout est cohérent.')];
  sheet('Contrôles du métré', body, [{ label: 'Fermer', cls: 'pri' }], { wide: true });
}
