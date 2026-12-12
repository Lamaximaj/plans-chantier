/* ---------- récapitulatif et exports ---------- */
function recapSheet(v0) {
  let scope = 'all', lines = false, byLv = false, view = typeof v0 === 'string' ? v0 : 'q'; const box = h('div');
  const EMPTY = { e: 'Aucune quantité de marché pour l’instant : importez la DPGF (elle apporte quantités et prix), ou saisissez « Quantité du marché » dans la fiche des ouvrages.', c: 'Aucun conditionnement renseigné : indiquez « Conditionnement » et « Contenance » dans la fiche d’un ouvrage (ex. plaque 2,50 × 1,20 = 3 m²), ou créez l’ouvrage avec un module métier.', h: 'Aucun temps unitaire renseigné : indiquez « Temps unitaire » dans la fiche des ouvrages (heures par unité).' };
  const render = () => {
    if (view === 'a') { const t = avTable(recap(scope)); return box.replaceChildren(t || h('p', { class: 'muted', style: 'line-height:1.5' }, 'Aucun métré à suivre pour l’instant. Pour pointer l’avancement : clic droit sur un tracé (ou une sélection) › Avancement.'), h('div', { class: 'row', style: 'gap:8px;margin-top:12px;flex-wrap:wrap' }, h('button', { class: 'btn', onclick: () => sitFreeze(render) }, 'Figer la situation'), sits().length ? h('button', { class: 'btn', onclick: () => sitsSheet(render) }, `Situations figées (${sits().length})`) : null, h('span', { class: 'muted', style: 'font-size:13px;align-self:center' }, 'Clic droit sur un tracé › Avancement pour pointer ce qui est fait.'))); }
    if (view !== 'q') { const R0 = recap(scope), rows = view === 'e' ? ecartRows(R0) : view === 'c' ? cmdRows(R0, byLv) : hrsRows(R0, byLv), ok = view === 'e' ? R0.some(r => has(r.it.qm)) : rows.length; return box.replaceChildren(ok ? objTable(rows, SUMS[view], view === 'e' ? ['Marché HT', 'Métré HT', 'Hors marché'] : []) : h('p', { class: 'muted', style: 'line-height:1.5' }, EMPTY[view])); }
    const R = recap(scope).filter(r => scope === 'all' || r.lines.length), lv = byLv ? levels().filter(L => R.some(r => r.by[L.id])) : [], anyPu = R.some(r => num(r.it.pu)), anyK = R.some(r => num(r.it.K)), anyHM = R.some(r => Math.abs(r.hmq) > 1e-9);
    const tb = h('table', { class: 'mq-t' }, h('tr', null, h('th', null, 'Code'), h('th', null, 'Désignation'), h('th', null, 'U'), ...lv.map(L => h('th', { class: 'r' }, L.name)), h('th', { class: 'r' }, 'Quantité'), anyHM ? h('th', { class: 'r', title: 'Part de la quantité comptée hors marché (travaux supplémentaires)' }, 'dont HM') : null, anyK ? h('th', { class: 'r' }, 'Pertes') : null, anyK ? h('th', { class: 'r' }, 'Retenu') : null, anyPu ? h('th', { class: 'r' }, 'PU HT') : null, anyPu ? h('th', { class: 'r' }, 'Montant HT') : null));
    const nc = 4 + lv.length + (anyHM ? 1 : 0) + (anyK ? 2 : 0) + (anyPu ? 2 : 0); let chap = null, tot = 0, totHM = 0;
    for (const r of R) {
      const it = r.it, ch = it.chap || 'Sans chapitre'; if (ch !== chap) { chap = ch; const st = R.filter(x => (x.it.chap || 'Sans chapitre') === ch).reduce((a, x) => a + x.amount, 0); tb.append(h('tr', { class: 'ch' }, h('td', { colspan: anyPu ? nc - 1 : nc }, ch), anyPu ? h('td', { class: 'r' }, st ? fmtEur(st) : '') : null)); }
      tot += r.amount; totHM += r.amountHM;
      tb.append(h('tr', null, h('td', null, it.code || ''), h('td', null, h('i', { class: 'sw', style: `background:${it.color}` }), it.name, it.hm ? h('span', { class: 'mq-hm' }, 'HM') : null), h('td', null, it.unit || ''), ...lv.map(L => h('td', { class: 'r' }, r.by[L.id] ? fqi(r.by[L.id], it) : '')), h('td', { class: 'r' }, h('b', null, fqi(r.raw, it))), anyHM ? h('td', { class: 'r' }, Math.abs(r.hmq) > 1e-9 ? fqi(r.hmq, it) : '') : null,
        anyK ? h('td', { class: 'r' }, num(it.K) ? fq(num(it.K), 0) + ' %' : '') : null, anyK ? h('td', { class: 'r' }, fqi(r.tot, it)) : null, anyPu ? h('td', { class: 'r' }, num(it.pu) ? fmtEur(num(it.pu)) : '') : null, anyPu ? h('td', { class: 'r' }, num(it.pu) ? fmtEur(r.amount) : '') : null));
      if (lines) for (const l of r.lines) tb.append(h('tr', { class: 'ln' }, h('td', null, l.m.no ? 'n°' + l.m.no : ''), h('td', { colspan: 2 + lv.length }, `${lineLv(l)}${l.m.label ? ' · ' + l.m.label : ''} — ${lineTxt(l, it)}`), h('td', { class: 'r' }, fqi(l.q, it)), anyHM ? h('td', { class: 'r' }, l.hm ? 'HM' : '') : null, anyK ? h('td', { colspan: 2 }) : null, anyPu ? h('td', { colspan: 2 }) : null));
    }
    if (anyPu) tb.append(h('tr', { class: 'tt' }, h('td', { colspan: nc - 1 }, 'Total HT'), h('td', { class: 'r' }, fmtEur(tot))));
    if (anyPu && totHM) tb.append(h('tr', null, h('td', { colspan: nc - 1 }, 'dont marché'), h('td', { class: 'r' }, fmtEur(tot - totHM))), h('tr', null, h('td', { colspan: nc - 1 }, 'dont hors marché'), h('td', { class: 'r' }, fmtEur(totHM))));
    box.replaceChildren(R.length ? tb : h('p', { class: 'muted' }, 'Aucune ligne de métré pour l’instant.'));
  };
  const ck = (l, get, set) => { const c = h('input', { type: 'checkbox', checked: get(), onchange: () => { set(c.checked); render(); } }); return h('label', { style: 'display:flex;align-items:center;font-size:14px;cursor:pointer' }, c, l); };
  const busy = async (b, f) => { try { await f(); } catch (e) { console.error(e); toast('Export impossible : ' + (e.message || e)); } };
  render();
  sheet('Récapitulatif du métré', [h('div', { style: 'margin-bottom:10px' }, segCtrl([['q', 'Quantités'], ['e', 'Écart marché'], ['a', 'Avancement'], ['c', 'Commande'], ['h', 'Main-d’œuvre']], view, v => { view = v; render(); })),
    h('div', { class: 'row', style: 'flex-wrap:wrap;gap:8px 18px;margin-bottom:12px' }, h('div', { style: 'min-width:260px' }, segCtrl([['all', 'Tous niveaux'], ['level', scopeLabel() + ' seul']], scope, v => { scope = v; render(); })),
    ck('Détail des lignes', () => lines, v => lines = v), ck('Ventilation par niveau', () => byLv, v => byLv = v)), box],
    [{ label: 'Copier (collage Excel)', cls: 'left', keep: true, onClick: () => { const R = recap(scope).filter(r => scope === 'all' || r.lines.length); const t = [['Chapitre', 'Code', 'Désignation', 'U', 'Quantité', 'PU HT', 'Montant HT'].join('\t'), ...R.map(r => [r.it.chap || '', r.it.code || '', r.it.name, r.it.unit || '', String(Math.round(r.tot * 1e3) / 1e3).replace('.', ','), num(r.it.pu) ? String(num(r.it.pu)).replace('.', ',') : '', num(r.it.pu) ? String(Math.round(r.amount * 100) / 100).replace('.', ',') : ''].join('\t'))].join('\n'); navigator.clipboard.writeText(t).then(() => toast('Tableau copié : collez-le dans Excel'), () => toast('Copie refusée par le navigateur')); } },
      { label: 'Retour DPGF', keep: true, onClick: dpgfReturn },
      { label: 'Excel', keep: true, onClick: () => busy(0, () => dl(xlsxBlob(scope), `Métré ${P.info.name} ${stamp()}.xlsx`)) },
      { label: 'PDF avec plans', keep: true, onClick: () => busy(0, async () => { toast('Préparation du PDF…', 8000); dl(await pdfBlob(scope, lines), `Métré ${P.info.name} ${stamp()}.pdf`); }) },
      { label: 'Fermer', cls: 'pri' }], { wide: true });
}
function xlsxBlob(scope = 'all') {
  const R = recap(scope).filter(r => scope === 'all' || r.lines.length), lv = levels().filter(L => R.some(r => r.by[L.id])), wb = XLSX.utils.book_new(), C = XLSX.utils.encode_col, rd = (v, d = 3) => Math.round(v * 10 ** d) / 10 ** d;
  const head = ['Chapitre', 'Code', 'Désignation', 'U', ...lv.map(L => L.name), 'Quantité', 'Pertes %', 'Quantité retenue', 'PU HT', 'Montant HT', 'dont qté hors marché', 'dont montant hors marché'], q = 4 + lv.length, r0 = 5;
  const aoa = [[`Métré — ${P.info.name}`], [`Édité le ${new Date().toLocaleDateString('fr-FR')} · ${scope === 'all' ? 'tous niveaux' : scopeLabel()}`], [], head];
  R.forEach((r, i) => { const n = r0 + i, d = decOf(r.it); aoa.push([r.it.chap || '', r.it.code || '', r.it.name, r.it.unit || '', ...lv.map(L => rd(r.by[L.id] || 0)), rd(r.raw), num(r.it.K), { t: 'n', v: rd(r.tot, Math.max(d, 2)), f: `ROUND(${C(q)}${n}*(1+${C(q + 1)}${n}/100),${Math.max(d, 2)})` }, num(r.it.pu) || '', { t: 'n', v: rd(r.amount, 2), f: `ROUND(${C(q + 2)}${n}*${C(q + 3)}${n},2)` }, r.hmq ? rd(r.totHM, Math.max(d, 2)) : '', r.hmq && num(r.it.pu) ? { t: 'n', v: rd(r.amountHM, 2), f: `ROUND(${C(q + 5)}${n}*${C(q + 3)}${n},2)` } : '']); });
  if (R.length) aoa.push([], ['', '', 'TOTAL HT', '', ...lv.map(() => ''), '', '', '', '', { t: 'n', v: rd(R.reduce((a, r) => a + r.amount, 0), 2), f: `SUM(${C(q + 4)}${r0}:${C(q + 4)}${r0 + R.length - 1})` }, '', { t: 'n', v: rd(R.reduce((a, r) => a + r.amountHM, 0), 2), f: `SUM(${C(q + 6)}${r0}:${C(q + 6)}${r0 + R.length - 1})` }]);
  const s1 = XLSX.utils.aoa_to_sheet(aoa); s1['!cols'] = [22, 9, 44, 6, ...lv.map(() => 10), 11, 9, 15, 11, 14, 18, 22].map(w => ({ wch: w })); XLSX.utils.book_append_sheet(wb, s1, 'Récapitulatif');
  const min = []; for (const r of R) for (const l of r.lines) { const m = l.m, v = vars(m, l.der || r.it, l.lv); min.push({ 'N°': m.no || '', Chapitre: r.it.chap || '', Code: r.it.code || '', Ouvrage: r.it.name, Niveau: l.g ? lvName(l.lv) : mLvLong(m), 'Bloc type': l.g ? `${l.g.name} × ${fnum(l.n)}` : '', Localisation: m.label || '', Saisie: TOOLS[m.tool], N: m.tool === 'man' ? '' : v.N, 'L (m)': m.tool === 'man' ? '' : rd(v.L), 'S (m²)': m.tool === 'man' ? '' : rd(v.S), 'P (m)': m.tool === 'man' ? '' : rd(v.P), 'H (m)': v.H || '', 'E (m)': v.E || '', Formule: l.der ? (l.lk.f || 'Q') : m.tool === 'man' ? String(m.expr ?? '') : fOf(r.it), 'Issu de': l.der ? l.der.name : '', Ouvertures: opTxt(m), Ajustement: m.adj || '', Coefficient: has(m.mult) ? num(m.mult) : 1, Déduction: m.neg ? 'oui' : '', 'Hors marché': l.hm ? 'oui' : '', Quantité: rd(l.q), Unité: r.it.unit || '' }); }
  const s2 = XLSX.utils.json_to_sheet(min.length ? min : [{ Ouvrage: 'Aucune ligne' }]); s2['!cols'] = [6, 22, 9, 36, 8, 16, 22, 10, 6, 9, 9, 9, 7, 7, 14, 22, 22, 16, 10, 9, 11, 11, 7].map(w => ({ wch: w })); XLSX.utils.book_append_sheet(wb, s2, 'Minute de métré');
  const loc = new Map(); for (const r of R) for (const l of r.lines) { const k = (l.m.label || '(sans localisation)') + '\u0001' + (l.g ? l.lv + '|' : mKey(l.m)) + '\u0001' + r.it.id; const e = loc.get(k) || { Localisation: l.m.label || '(sans localisation)', Niveau: l.g ? lvName(l.lv) : mLvLong(l.m), Chapitre: r.it.chap || '', Ouvrage: r.it.name, Quantité: 0, Unité: r.it.unit || '' }; e.Quantité = rd(e.Quantité + l.q); loc.set(k, e); }
  const s3 = XLSX.utils.json_to_sheet([...loc.values()].sort((a, b) => a.Localisation.localeCompare(b.Localisation, 'fr', { numeric: true })).concat(loc.size ? [] : [{ Localisation: 'Aucune ligne' }])); s3['!cols'] = [26, 8, 22, 40, 11, 7].map(w => ({ wch: w })); XLSX.utils.book_append_sheet(wb, s3, 'Par localisation');
  suiviSheets(wb, R);
  const ops = opTable(scope); if (ops.length) { const s4 = XLSX.utils.json_to_sheet(ops); s4['!cols'] = [26, 11, 11, 14, 38, 9, 18].map(w => ({ wch: w })); XLSX.utils.book_append_sheet(wb, s4, 'Ouvertures'); }
  const hs = levels().filter(L => num(L.hsd) > 0).reverse().map(L => { const v = lvVars(L.id); return { Niveau: L.name, 'Sous dalle (m)': v.HSD, 'Sous plafond (m)': num(L.hsp) || '', 'Dalle haute (m)': v.ED || '', 'Plénum (m)': v.PL || '', 'Hauteur d’étage (m)': v.HE }; });
  if (hs.length) { const s5 = XLSX.utils.json_to_sheet(hs); s5['!cols'] = [10, 14, 16, 15, 11, 19].map(w => ({ wch: w })); XLSX.utils.book_append_sheet(wb, s5, 'Hauteurs'); }
  return new Blob([XLSX.write(wb, { bookType: 'xlsx', type: 'array' })], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
function basePlan(levelId) { const cur = activePlan(V.lotId, levelId); if (cur && isCal(cur) && !isDet(cur)) return cur; for (const l of lots()) { if (l.detail) continue; const p = activePlan(l.id, levelId); if (p && isCal(p) && !isDet(p) && !p.vec) return p; } return null; }
async function snap(levelId, scope, ms) { // image du plan recadrée sur les tracés, avec les mesures dessinées
  const pl = scope ? activePlan(scope, levelId) : basePlan(levelId); if (!pl || !isCal(pl) || !ms.length) return null;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; const ext = (w, r = 0) => { const p = toPlanPt(pl, { X: w[0], Y: w[1] }); x0 = Math.min(x0, p.x - r); y0 = Math.min(y0, p.y - r); x1 = Math.max(x1, p.x + r); y1 = Math.max(y1, p.y + r); };
  for (const m of ms) { if (m.shape === 'circle' && m.pts.length > 1) ext(m.pts[0], dist(m.pts[0], m.pts[1]) * pl.ppm); else m.pts.forEach(w => ext(w)); }
  const pad = Math.max(x1 - x0, y1 - y0) * .1 + 45; x0 -= pad; y0 -= pad; x1 += pad; y1 += pad; const ar = 1.72; let w = x1 - x0, hh = y1 - y0; if (w / hh < ar) { const d = hh * ar - w; x0 -= d / 2; x1 += d / 2; } else { const d = w / ar - hh; y0 -= d / 2; y1 += d / 2; }
  x0 = Math.max(0, x0); y0 = Math.max(0, y0); x1 = Math.min(pl.w, x1); y1 = Math.min(pl.h, y1); w = x1 - x0; hh = y1 - y0; if (w < 5 || hh < 5) return null;
  const z = Math.min(2300 / w, 1500 / hh, 8), cv = h('canvas', { width: Math.round(w * z), height: Math.round(hh * z) }), c = cv.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, cv.width, cv.height);
  const page = await getPage(pl); await page.render({ canvasContext: c, viewport: page.getViewport({ scale: z, offsetX: -x0 * z, offsetY: -y0 * z }) }).promise;
  c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(0, 0, cv.width, cv.height); const zf = Math.max(1, cv.width / 1250), placed = [];
  for (const m of ms) { const it = itemById(m.itemId); if (it) drawM(c, m, it, wd => { const p = toPlanPt(pl, { X: wd[0], Y: wd[1] }); return { x: (p.x - x0) * z, y: (p.y - y0) * z }; }, { labels: true, z: zf, placed, ppu: pl.ppm * z }); }
  return { url: cv.toDataURL('image/jpeg', .84), w: cv.width, h: cv.height, plan: pl };
}
async function pdfBlob(scope = 'all', withLines = true) {
  const { jsPDF } = window.jspdf, doc = new jsPDF({ unit: 'mm', format: 'a4' }), M = 12, PH = 297, R = recap(scope).filter(r => scope === 'all' || r.lines.length); let y = M;
  const px = s => String(s ?? '').replace(/[  ]/g, ' ').replace(/−/g, '-').replace(/→/g, '=').replace(/[‘’]/g, '\'').replace(/œ/g, 'oe').replace(/Œ/g, 'OE');
  const anyPu = R.some(r => num(r.it.pu)), anyK = R.some(r => num(r.it.K));
  const cols = [['Code', 16, 'l'], ['Désignation', 186 - 16 - 11 - 22 - (anyK ? 34 : 0) - (anyPu ? 44 : 0), 'l'], ['U', 11, 'c'], ['Quantité', 22, 'r'], ...(anyK ? [['Pertes', 12, 'r'], ['Retenu', 22, 'r']] : []), ...(anyPu ? [['PU HT', 20, 'r'], ['Montant HT', 24, 'r']] : [])];
  const X = []; cols.reduce((a, c, i) => (X[i] = a, a + c[1]), M);
  const cell = (i, t, yy) => { const [, w, al] = cols[i]; t = px(t); if (al === 'r') doc.text(t, X[i] + w - 1.5, yy, { align: 'right' }); else if (al === 'c') doc.text(t, X[i] + w / 2, yy, { align: 'center' }); else doc.text(t, X[i] + 1.5, yy); };
  const thead = () => { doc.setFont('helvetica', 'bold'); doc.setFontSize(8); doc.setTextColor(94, 100, 112); cols.forEach((c, i) => cell(i, c[0], y + 4)); doc.setDrawColor(18); doc.setLineWidth(.4); doc.line(M, y + 5.6, 198, y + 5.6); y += 8; doc.setTextColor(18); };
  const need = hh => { if (y + hh > PH - M - 6) { doc.addPage('a4', 'portrait'); y = M; thead(); } };
  doc.setFont('helvetica', 'bold'); doc.setFontSize(17); doc.text(px('Métré — ' + P.info.name), M, y + 6); doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5); doc.setTextColor(94, 100, 112);
  doc.text(px(`Édité le ${new Date().toLocaleDateString('fr-FR')} · ${scope === 'all' ? 'tous niveaux' : scopeLabel()}${(META.author && META.author.name) ? ' · ' + META.author.name : ''}`), M, y + 12); doc.setTextColor(18); y += 18; thead();
  let chap = null, tot = 0;
  for (const r of R) {
    const it = r.it, ch = it.chap || 'Sans chapitre';
    if (ch !== chap) { chap = ch; need(14); doc.setFillColor(243, 244, 246); doc.rect(M, y, 186, 6.4, 'F'); doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.text(px(ch), M + 1.5, y + 4.4); const st = R.filter(x => (x.it.chap || 'Sans chapitre') === ch).reduce((a, x) => a + x.amount, 0); if (anyPu && st) doc.text(px(fmtEur(st)), 198 - 1.5, y + 4.4, { align: 'right' }); y += 8; }
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9); const nm = doc.splitTextToSize(px(it.name + (it.hm ? ' (hors marché)' : r.hmq ? ` (dont ${fqi(r.hmq, it)} hors marché)` : '')), cols[1][1] - 7), hh = nm.length * 4 + 2.2; need(hh);
    const c = /^#?([0-9a-f]{6})$/i.exec(it.color || ''); if (c) { const n = parseInt(c[1], 16); doc.setFillColor(n >> 16, (n >> 8) & 255, n & 255); doc.rect(X[1] + 1.5, y + 1.4, 2.6, 2.6, 'F'); }
    cell(0, it.code || '', y + 4); doc.text(nm, X[1] + 5.6, y + 4); cell(2, it.unit || '', y + 4); doc.setFont('helvetica', 'bold'); cell(3, fqi(r.raw, it), y + 4); doc.setFont('helvetica', 'normal'); let k = 4;
    if (anyK) { cell(k++, num(it.K) ? fq(num(it.K), 0) + ' %' : '', y + 4); cell(k++, fqi(r.tot, it), y + 4); } if (anyPu) { cell(k++, num(it.pu) ? fmtEur(num(it.pu)) : '', y + 4); cell(k++, num(it.pu) ? fmtEur(r.amount) : '', y + 4); }
    y += hh; tot += r.amount;
    if (withLines) { doc.setFontSize(7.6); doc.setTextColor(94, 100, 112); for (const l of r.lines) { need(3.8); doc.text(doc.splitTextToSize(px(`${l.m.no ? 'n°' + l.m.no + ' · ' : ''}${lineLv(l)}${l.m.label ? ' · ' + l.m.label : ''}${l.hm && !it.hm ? ' · hors marché' : ''} : ${lineTxt(l, it)}`), cols[1][1] + 6)[0], X[1] + 5.6, y + 2.6); cell(3, fqi(l.q, it), y + 2.6); y += 3.7; } doc.setTextColor(18); y += 1; }
    doc.setDrawColor(226, 228, 232); doc.setLineWidth(.15); doc.line(M, y, 198, y);
  }
  if (anyPu) { need(10); doc.setDrawColor(18); doc.setLineWidth(.4); doc.line(M, y + 1, 198, y + 1); doc.setFont('helvetica', 'bold'); doc.setFontSize(10.5); doc.text('Total HT', M + 1.5, y + 6.5); doc.text(px(fmtEur(tot)), 198 - 1.5, y + 6.5, { align: 'right' }); const thm = R.reduce((a, r) => a + r.amountHM, 0); if (thm) { y += 8; need(6); doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.text('dont hors marché', M + 1.5, y + 4.5); doc.text(px(fmtEur(thm)), 198 - 1.5, y + 4.5, { align: 'right' }); } }
  if (!R.length) { doc.setFont('helvetica', 'normal'); doc.setFontSize(10); doc.text('Aucune ligne de métré.', M, y + 5); }
  // plans annotés : une page paysage par niveau (et par plan de détail)
  const nos0 = S.nos; if (withLines) S.nos = true; // les repères du plan renvoient aux lignes du détail
  try {
  const groups = new Map(); for (const m of meas()) { if (m.tool === 'man' || (!m.levelId && !m.scope) || !inScope(m, scope) || !itemById(m.itemId)) continue; const k = mKey(m); (groups.get(k) || groups.set(k, []).get(k)).push(m); }
  for (const [k, ms] of [...groups].sort((a, b) => lvOrd(a[0].split('|')[0]) - lvOrd(b[0].split('|')[0]))) {
    const [lv, sc] = k.split('|'); let im = null; try { im = await snap(lv, sc, ms); } catch (e) { console.warn(e); } if (!im) continue;
    doc.addPage('a4', 'landscape'); const W = 297, H = 210; doc.setFont('helvetica', 'bold'); doc.setFontSize(13); doc.setTextColor(18); doc.text(px(sc ? scName(sc) + (im.plan.lv ? ' — ' + im.plan.lv : '') : lvName(lv)), M, M + 4);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(94, 100, 112); doc.text(px(`${P.info.name} · fond : ${(lotById(im.plan.lotId) || {}).name || ''} ind. ${im.plan.indice || '?'}`), W - M, M + 4, { align: 'right' }); doc.setTextColor(18);
    const by = new Map(); for (const m of ms) { const it = itemById(m.itemId); by.set(it.id, (by.get(it.id) || 0) + qty(m, it)); } const leg = [...by].map(([id, q]) => ({ it: itemById(id), q })).sort((a, b) => (a.it.chap || '').localeCompare(b.it.chap || '') || a.it.name.localeCompare(b.it.name));
    const lr = Math.ceil(leg.length / 3), lh = lr * 4.6 + 3, maxH = H - 2 * M - 9 - lh, iw0 = W - 2 * M, sc2 = Math.min(iw0 / im.w, maxH / im.h), iw = im.w * sc2, ih = im.h * sc2;
    doc.addImage(im.url, 'JPEG', M + (iw0 - iw) / 2, M + 8, iw, ih); doc.setDrawColor(200); doc.setLineWidth(.2); doc.rect(M + (iw0 - iw) / 2, M + 8, iw, ih);
    doc.setFontSize(8.5); leg.forEach((l, i) => { const cx = M + (i % 3) * (iw0 / 3), cy = M + 8 + ih + 5 + Math.floor(i / 3) * 4.6, c = /^#?([0-9a-f]{6})$/i.exec(l.it.color || ''); if (c) { const n = parseInt(c[1], 16); doc.setFillColor(n >> 16, (n >> 8) & 255, n & 255); doc.rect(cx, cy - 2.6, 3, 3, 'F'); }
      doc.setFont('helvetica', 'normal'); doc.text(doc.splitTextToSize(px(l.it.name), iw0 / 3 - 36)[0], cx + 4.5, cy); doc.setFont('helvetica', 'bold'); doc.text(px(fqi(l.q, l.it) + ' ' + (l.it.unit || '')), cx + iw0 / 3 - 6, cy, { align: 'right' }); });
  }
  } finally { S.nos = nos0; }
  const n = doc.getNumberOfPages(); for (let i = 1; i <= n; i++) { doc.setPage(i); const ps = doc.internal.pageSize; doc.setFont('helvetica', 'normal'); doc.setFontSize(7.5); doc.setTextColor(140); doc.text(`${i} / ${n}`, ps.getWidth() - M, ps.getHeight() - 6, { align: 'right' }); }
  return doc.output('blob');
}
