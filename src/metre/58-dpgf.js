/* ---------- DPGF : import (ouvrages, quantités et prix du marché) et retour des quantités métrées dans le fichier d'origine ---------- */
const UNIT_RE = /^(u|un|unité|unite|ens|ens\.|ft|forf|forfait|pce|pièce|piece|nb|ml|m|m2|m²|m3|m³|kg|t|h|j|l)$/i;
const isNum = v => typeof v === 'number' ? Number.isFinite(v) : /^-?[\d\s  ]+([.,]\d+)?$/.test(String(v ?? '').trim()) && /\d/.test(String(v));
function dpgfPick() { const inp = h('input', { type: 'file', accept: '.xlsx,.xlsm,.xls,.csv', onchange: async () => { const f = inp.files[0]; if (!f) return; try { dpgfSheet(parseDpgf(new Uint8Array(await f.arrayBuffer())), f.name); } catch (e) { console.error(e); toast('Fichier illisible : ' + (e.message || e)); } } }); inp.click(); }
function dpgfLayout(rows) { // repère les colonnes : unité, désignation, code, quantité, prix unitaire
  const nc = Math.max(0, ...rows.map(r => r.length)); let ucol = -1, un = 0;
  for (let c = 0; c < nc; c++) { const k = rows.filter(r => UNIT_RE.test(String(r[c] ?? '').trim())).length; if (k > un) { un = k; ucol = c; } }
  if (ucol < 0 || un < 2) return null; let dcol = -1, dl = 0;
  for (let c = 0; c < ucol; c++) { const tx = rows.map(r => String(r[c] ?? '').trim()).filter(s => s && !/^[\d.,\s]+$/.test(s)); const avg = tx.reduce((a, s) => a + s.length, 0) / (rows.length || 1); if (avg > dl) { dl = avg; dcol = c; } }
  if (dcol < 0) return null; let ccol = -1; for (let c = 0; c < dcol; c++) if (rows.filter(r => /^[\dA-Za-z][\w.\-]{0,11}$/.test(String(r[c] ?? '').trim())).length > un / 3) { ccol = c; break; }
  // quantité et prix : d'abord par l'en-tête, sinon par les colonnes de nombres qui suivent l'unité
  let qcol = -1, pcol = -1; const hd = rows.slice(0, 40).find(r => r.some(v => /^(d[ée]signation|libell[ée]|description)/i.test(String(v).trim())) || r.filter(v => /^(u|unit[ée]s?|q|qt[ée]s?\.?|quantit[ée]s?|p\.?\s?u\.?.*|prix.*)$/i.test(String(v).trim())).length >= 2);
  if (hd) for (let c = ucol + 1; c < nc; c++) { const t = noAcc(String(hd[c] ?? '')).trim(); if (qcol < 0 && /^(q|qt|qte|qtes|quant)/.test(t)) qcol = c; else if (pcol < 0 && /^(p\.?\s?u|prix\s*u|pu)/.test(t)) pcol = c; }
  const urows = rows.filter(r => UNIT_RE.test(String(r[ucol] ?? '').trim())), numc = []; for (let c = ucol + 1; c < nc; c++) if (urows.filter(r => isNum(r[c])).length >= Math.max(2, urows.length * .3)) numc.push(c);
  if (qcol < 0 && pcol < 0 && numc.length) { qcol = numc[0]; if (numc.length > 1) pcol = numc[1]; }
  if (qcol < 0 && pcol !== ucol + 1) qcol = ucol + 1; // à défaut, la quantité va dans la colonne qui suit l'unité
  return { ucol, dcol, ccol, qcol, pcol, un };
}
function parseDpgf(data) {
  const wb = XLSX.read(data, { type: 'array' }); let best = null;
  for (const n of wb.SheetNames) { const rows = XLSX.utils.sheet_to_json(wb.Sheets[n], { header: 1, defval: '' }), L = dpgfLayout(rows); if (L && (!best || L.un > best.un)) best = { ...L, rows, sheet: n }; }
  if (!best) throw new Error('aucune colonne « unité » reconnue (U, ml, m², m³…)');
  const out = []; let chap = '';
  best.rows.forEach((r, ri) => {
    const name = String(r[best.dcol] ?? '').replace(/\s+/g, ' ').trim(), unit = String(r[best.ucol] ?? '').trim(), code = best.ccol >= 0 ? String(r[best.ccol] ?? '').trim() : ''; if (!name || /^(désignation|designation|libellé|libelle|description)/i.test(name)) return;
    if (!UNIT_RE.test(unit)) { if (name.length < 90 && !/^(total|sous-total|montant|tva)/i.test(name)) chap = (code ? code + ' ' : '') + name; return; }
    const u = unit.toLowerCase().replace('m2', 'm²').replace('m3', 'm³'), nu = /^(m²)$/.test(u) ? 'm²' : /^(m³)$/.test(u) ? 'm³' : /^(ml|m)$/.test(u) ? 'ml' : /^(u|un|unité|unite|nb|pce|pièce|piece)$/.test(u) ? 'U' : unit;
    const tool = nu === 'm²' || nu === 'm³' ? 'area' : nu === 'ml' ? 'len' : 'count', d = { chap, code, name: name.slice(0, 140), unit: nu, tool, formula: nu === 'm³' ? 'S*E' : defF(tool), src: { s: best.sheet, r: ri, qc: best.qcol } };
    if (best.qcol >= 0 && isNum(r[best.qcol]) && num(r[best.qcol])) d.qm = num(r[best.qcol]); if (best.pcol >= 0 && isNum(r[best.pcol]) && num(r[best.pcol])) d.pu = num(r[best.pcol]);
    out.push(d);
  });
  return out;
}
function dpgfSheet(list, fname) {
  if (!list.length) return toast('Aucun ouvrage reconnu dans ce fichier');
  const chs = new Set(list.map(d => d.chap)).size, nq = list.filter(d => has(d.qm)).length, np = list.filter(d => has(d.pu)).length;
  const tb = h('table', { class: 'mq-t' }, h('tr', null, h('th', null, 'Chapitre'), h('th', null, 'Code'), h('th', null, 'Désignation'), h('th', null, 'U'), h('th', { class: 'r' }, 'Qté marché'), h('th', { class: 'r' }, 'PU HT'), h('th', null, 'Saisie')));
  for (const d of list.slice(0, 60)) tb.append(h('tr', null, h('td', null, d.chap), h('td', null, d.code), h('td', null, d.name), h('td', null, d.unit), h('td', { class: 'r' }, has(d.qm) ? fq(d.qm) : ''), h('td', { class: 'r' }, has(d.pu) ? fmtEur(d.pu) : ''), h('td', null, TOOLS[d.tool])));
  sheet('Importer la DPGF', [h('p', { class: 'muted', style: 'margin:0 0 10px;line-height:1.45' }, `${fname} : ${list.length} ouvrages dans ${chs} chapitre${chs > 1 ? 's' : ''}` + (nq ? `, ${nq} quantités du marché` : '') + (np ? `, ${np} prix` : '') + '. Le type de saisie est déduit de l’unité et reste modifiable. Les quantités du marché servent à l’écart marché / métré ; le métré pourra être reporté dans ce même fichier.' + (list.length > 60 ? ' Aperçu des 60 premiers.' : '')), tb],
    [{ label: 'Annuler' }, { label: `Importer ${list.length} ouvrages`, cls: 'pri', onClick: () => {
      const n = addItems(list.map(d => ({ ...d, src: { ...d.src, f: fname } }))); let up = 0; const ex = new Map((P.mqi || []).map(i => [noAcc((i.chap || '') + '|' + i.name), i]));
      for (const d of list) { const it = ex.get(noAcc((d.chap || '') + '|' + d.name)); if (!it) continue; const o = { ...it }; let ch = false; for (const k of ['qm', 'pu', 'code']) if (has(d[k]) && String(d[k]) !== String(it[k] ?? '')) { o[k] = d[k]; ch = true; } if (!it.src || it.src.r !== d.src.r || it.src.s !== d.src.s) { o.src = { ...d.src, f: fname }; ch = true; } if (ch) { upsert('mqi', o); up++; } } // ouvrages déjà là : quantités, prix et repère de ligne mis à jour
      toast(n + ' ouvrage' + (n > 1 ? 's importés' : ' importé') + (up - n > 0 ? `, ${up - n} mis à jour` : '')); refresh(); } }], { wide: true });
}
/* retour : les quantités métrées (part marché) sont écrites dans la colonne Quantité du fichier d'origine, mise en forme conservée */
function dpgfFill(data) {
  const wb = XLSX.read(data, { type: 'array' }), R = recap('all'), todo = new Map(); let miss = 0;
  const sheets = {}; for (const n of wb.SheetNames) sheets[n] = XLSX.utils.sheet_to_json(wb.Sheets[n], { header: 1, defval: '' });
  for (const r of R) { const it = r.it; if (!r.lines.length) continue; let sn = it.src && sheets[it.src.s] ? it.src.s : null, ri = -1, qc = it.src ? it.src.qc : -1; const key = s => noAcc(String(s ?? '')).replace(/\s+/g, ' ').trim().slice(0, 140);
    if (sn && it.src.r < sheets[sn].length && sheets[sn][it.src.r].some(v => key(v) === key(it.name))) ri = it.src.r;
    else for (const n of sn ? [sn] : wb.SheetNames) { const L = dpgfLayout(sheets[n]); if (!L) continue; const i = sheets[n].findIndex(row => key(row[L.dcol]) === key(it.name)); if (i >= 0) { sn = n; ri = i; if (!(qc >= 0)) qc = L.qcol; break; } }
    if (!sn || ri < 0 || !(qc >= 0)) { miss++; continue; }
    const d = Math.max(decOf(it), 2); (todo.get(sn) || todo.set(sn, []).get(sn)).push({ ref: XLSX.utils.encode_col(qc) + (ri + 1), row: ri + 1, col: qc, v: Math.round((r.raw - r.hmq) * 10 ** d) / 10 ** d });
  }
  if (!todo.size) return { n: 0, miss };
  const z = XLSX.CFB.read(data, { type: 'array' }), idx = p => z.FullPaths.findIndex(f => f.replace(/^Root Entry\//, '') === p), dec = i => new TextDecoder().decode(new Uint8Array(z.FileIndex[i].content)), enc = (i, s) => { const b = new TextEncoder().encode(s); z.FileIndex[i].content = b; z.FileIndex[i].size = b.length; };
  const wi = idx('xl/workbook.xml'), ri = idx('xl/_rels/workbook.xml.rels'); if (wi < 0 || ri < 0) throw new Error('classeur .xlsx attendu (pas .xls)');
  let wx = dec(wi); const rels = dec(ri), unesc = s => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, '\''); let n = 0;
  for (const [sn, cells] of todo) {
    const sm = [...wx.matchAll(/<sheet\b[^>]*>/g)].map(m => m[0]).find(t => unesc((/\bname="([^"]*)"/.exec(t) || [])[1] || '') === sn); if (!sm) { miss += cells.length; continue; }
    const rid = (/\br:id="([^"]*)"/.exec(sm) || [])[1], rel = [...rels.matchAll(/<Relationship\b[^>]*>/g)].map(m => m[0]).find(t => (/\bId="([^"]*)"/.exec(t) || [])[1] === rid); if (!rel) { miss += cells.length; continue; }
    const tg = (/\bTarget="([^"]*)"/.exec(rel) || [])[1], si = idx(tg.startsWith('/') ? tg.slice(1) : 'xl/' + tg); if (si < 0) { miss += cells.length; continue; }
    let x = dec(si);
    for (const c of cells) {
      const cellRe = new RegExp(`<c r="${c.ref}"((?:\\s[^>]*?)?)(?:/>|>[\\s\\S]*?</c>)`), m = cellRe.exec(x);
      if (m) { x = x.slice(0, m.index) + `<c r="${c.ref}"${m[1].replace(/\st="[^"]*"/, '')}><v>${c.v}</v></c>` + x.slice(m.index + m[0].length); n++; continue; }
      const rowRe = new RegExp(`<row\\b[^>]*\\br="${c.row}"[^>]*?(/>|>([\\s\\S]*?)</row>)`), rm = rowRe.exec(x); if (!rm) { miss++; continue; }
      const cell = `<c r="${c.ref}"><v>${c.v}</v></c>`;
      if (rm[1] === '/>') { x = x.slice(0, rm.index) + rm[0].slice(0, -2) + '>' + cell + '</row>' + x.slice(rm.index + rm[0].length); n++; continue; }
      const body = rm[2]; let at = body.length; for (const cm of body.matchAll(/<c r="([A-Z]+)\d+"/g)) if (XLSX.utils.decode_col(cm[1]) > c.col) { at = cm.index; break; } // les cellules d'une ligne restent rangées par colonne
      const b0 = rm.index + rm[0].indexOf('>') + 1; x = x.slice(0, b0 + at) + cell + x.slice(b0 + at); n++;
    }
    enc(si, x);
  }
  if (/<calcPr\b/.test(wx)) wx = wx.replace(/<calcPr\b([^>]*?)\/?>/, (m, a) => `<calcPr${a.replace(/\sfullCalcOnLoad="[^"]*"/, '')} fullCalcOnLoad="1"/>`); // les totaux se recalculent à l'ouverture
  else { const after = ['</definedNames>', '</externalReferences>', '</sheets>'].find(t => wx.includes(t)); if (after) wx = wx.replace(after, after + '<calcPr fullCalcOnLoad="1"/>'); }
  enc(wi, wx);
  return { n, miss, blob: new Blob([new Uint8Array(XLSX.CFB.write(z, { fileType: 'zip', type: 'array', compression: true }))], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }) };
}
function dpgfReturn() {
  if (!meas().length) return toast('Aucune ligne de métré à reporter');
  const inp = h('input', { type: 'file', accept: '.xlsx,.xlsm', onchange: async () => { const f = inp.files[0]; if (!f) return; try { const r = dpgfFill(new Uint8Array(await f.arrayBuffer())); if (!r.n) return toast('Aucun ouvrage du métré retrouvé dans ce fichier' + (r.miss ? ` (${r.miss} cherchés)` : '')); dl(r.blob, f.name.replace(/\.(xlsx|xlsm)$/i, '') + ' - quantités métrées.xlsx'); toast(`${r.n} quantité${r.n > 1 ? 's reportées' : ' reportée'}` + (r.miss ? `, ${r.miss} ouvrage${r.miss > 1 ? 's' : ''} non retrouvé${r.miss > 1 ? 's' : ''}` : ''), 5000); } catch (e) { console.error(e); toast('Report impossible : ' + (e.message || e)); } } });
  sheet('Reporter le métré dans la DPGF', h('p', { style: 'margin:0;line-height:1.5' }, 'Choisissez le fichier Excel de la DPGF (.xlsx). Les quantités métrées, hors travaux supplémentaires, sont écrites dans sa colonne « Quantité », ligne par ligne ; la mise en forme et les formules du fichier sont conservées. Vous récupérez une copie, l’original n’est pas modifié.'),
    [{ label: 'Annuler' }, { label: 'Choisir la DPGF…', cls: 'pri', onClick: () => inp.click() }]);
}
