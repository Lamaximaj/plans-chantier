/* ---------- écart marché / métré, commande de matériaux, main-d'œuvre ---------- */
const rdn = (v, d = 3) => Math.round(v * 10 ** d) / 10 ** d;
const HJ = 7; // heures par jour-homme
function ecartRows(R) {
  const out = [];
  for (const r of R) { const it = r.it, qm = has(it.qm) ? num(it.qm) : null, pu = num(it.pu); if (it.mat || (qm == null && !r.lines.length)) continue; const e = qm == null ? r.totM : r.totM - qm;
    out.push({ Chapitre: it.chap || '', Code: it.code || '', Désignation: it.name + (qm == null && Math.abs(r.totM) > 1e-9 ? ' (absent du marché)' : ''), U: it.unit || '', 'Qté marché': qm == null ? '' : qm, 'Qté métrée': rdn(r.totM), Écart: rdn(e), 'Écart %': qm ? rdn(e / qm * 100, 1) : '', 'PU HT': pu || '', 'Marché HT': pu && qm != null ? rdn(qm * pu, 2) : '', 'Métré HT': pu ? rdn(r.totM * pu, 2) : '', 'Écart HT': pu ? rdn(e * pu, 2) : '', 'Hors marché': Math.abs(r.hmq) > 1e-9 ? rdn(r.totHM) : '', 'Hors marché HT': Math.abs(r.hmq) > 1e-9 && pu ? rdn(r.amountHM, 2) : '' }); }
  return out;
}
function cmdRows(R, byLv) { // conversion en unités de commande, arrondie au conditionnement supérieur — par niveau pour l'approvisionnement
  const lv = byLv ? levels().filter(L => R.some(r => num(r.it.cq) > 0 && r.by[L.id])) : [], out = [];
  for (const r of R) { const it = r.it, cq = num(it.cq); if (!(cq > 0) || !r.lines.length) continue; const k = 1 + num(it.K) / 100, o = { Chapitre: it.chap || '', Désignation: it.name, U: it.unit || '', 'Quantité retenue': rdn(r.tot), Conditionnement: it.cu || `par ${fnum(cq)} ${it.unit || ''}` };
    for (const L of lv) o[L.name] = r.by[L.id] ? Math.ceil(r.by[L.id] * k / cq - 1e-9) : ''; o['À commander'] = byLv && lv.length ? lv.reduce((a, L) => a + (o[L.name] || 0), 0) + (r.by[''] ? Math.ceil(r.by[''] * k / cq - 1e-9) : 0) : r.cmd; out.push(o); }
  return out;
}
function hrsRows(R, byLv) {
  const lv = byLv ? levels().filter(L => R.some(r => num(r.it.tu) > 0 && r.by[L.id])) : [], out = [];
  for (const r of R) { const it = r.it, tu = num(it.tu); if (!(tu > 0) || !r.lines.length) continue; const k = 1 + num(it.K) / 100, o = { Chapitre: it.chap || '', Désignation: it.name, U: it.unit || '', Quantité: rdn(r.tot), 'Temps unitaire (h)': tu };
    for (const L of lv) o[L.name + ' (h)'] = r.by[L.id] ? rdn(r.by[L.id] * k * tu, 1) : ''; o.Heures = rdn(r.hrs, 1); o['Jours-homme'] = rdn(r.hrs / HJ, 1); out.push(o); }
  return out;
}
function objTable(rows, sums = [], omit = []) { // tableau HTML à partir de lignes { colonne: valeur }, avec chapitres et totaux des colonnes demandées
  if (!rows.length) return null; const cols = Object.keys(rows[0]).filter(c => c !== 'Chapitre' && !omit.includes(c)), isN = c => rows.some(r => typeof r[c] === 'number');
  const fmt = (c, v) => v === '' || v == null ? '' : typeof v !== 'number' ? v : / HT$/.test(c) ? fmtEur(v) : c === 'Écart %' ? (v > 0 ? '+' : '') + fq(v, 1) + ' %' : Number.isInteger(v) ? v.toLocaleString('fr-FR') : fq(v, Math.abs(v * 100 - Math.round(v * 100)) > 1e-6 ? 3 : 2);
  const tb = h('table', { class: 'mq-t' }, h('tr', null, cols.map(c => h('th', { class: isN(c) ? 'r' : '' }, c)))); let chap = null;
  for (const r of rows) { const ch = r.Chapitre || 'Sans chapitre'; if ('Chapitre' in r && ch !== chap) { chap = ch; tb.append(h('tr', { class: 'ch' }, h('td', { colspan: cols.length }, ch))); }
    tb.append(h('tr', null, cols.map(c => h('td', { class: isN(c) ? 'r' : '', style: (c === 'Écart' || c === 'Écart HT' || c === 'Écart %') && typeof r[c] === 'number' && Math.abs(r[c]) > 1e-9 ? `color:${r[c] > 0 ? 'var(--danger)' : '#2F9E44'};font-weight:650` : '' }, fmt(c, r[c]))))); }
  if (sums.length) tb.append(h('tr', { class: 'tt' }, cols.map((c, i) => h('td', { class: isN(c) ? 'r' : '' }, sums.includes(c) ? fmt(c, rdn(rows.reduce((a, r) => a + (typeof r[c] === 'number' ? r[c] : 0), 0), 2)) : i === 0 ? 'Total' : ''))));
  return tb;
}
const SUMS = { e: ['Marché HT', 'Métré HT', 'Écart HT', 'Hors marché HT'], c: [], h: ['Heures', 'Jours-homme'] };
function suiviSheets(wb, R) { // onglets Excel ajoutés quand il y a matière
  const add = (name, rows, w) => { if (!rows.length) return; const ws = XLSX.utils.json_to_sheet(rows); ws['!cols'] = Object.keys(rows[0]).map((c, i) => ({ wch: w[i] || 12 })); XLSX.utils.book_append_sheet(wb, ws, name); };
  if (R.some(r => has(r.it.qm))) add('Écart marché', ecartRows(R), [22, 9, 44, 6, 11, 11, 10, 9, 10, 13, 13, 13, 12, 15]);
  if (R.some(r => r.done)) add('Avancement', avRows(R, sits().slice(-1)[0]), [22, 9, 44, 6, 11, 11, 13, 10, 13, 13, 14, 11, 13, 13]);
  add('Commande', cmdRows(R, true), [22, 40, 6, 15, 24]); add('Main-d’œuvre', hrsRows(R, true), [22, 40, 6, 11, 16]);
}
