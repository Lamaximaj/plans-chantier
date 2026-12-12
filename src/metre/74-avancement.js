/* ---------- avancement et situations de travaux ---------- */
const AV_COL = v => v >= 100 ? '#2F9E44' : v > 0 ? '#F08C00' : '#868E96';
const sits = () => mqx('sit').sort((a, b) => (a.date || '').localeCompare(b.date || '') || (a.u || 0) - (b.u || 0));
function setAv(ms, v) { v = Math.max(0, Math.min(100, Math.round(num(v)))); for (const m of ms) setM(m.id, a => { if (v > 0) a.av = v; else delete a.av; }); if (!S.avView) { S.avView = true; toast('Vue avancement : vert = fait, orange = en cours, gris = à faire (clic droit dans le vide pour la quitter)'); } refresh(); }
function avMenu(ms) { const cur = ms.length === 1 ? num(ms[0].av) : -1; return [...[0, 25, 50, 75, 100].map(v => ({ label: v + ' %' + (v === 100 ? ' — terminé' : v === 0 ? ' — à faire' : ''), on: cur === v, f: () => setAv(ms, v) })), { label: 'Autre pourcentage…', f: () => ask('Avancement', 'Pourcentage réalisé (0 à 100)', String(cur > 0 ? cur : 50), 'number').then(v => { if (v != null && v !== '') setAv(ms, v); }) }]; }
function avRows(R, sit) { // sit : dernière situation figée, pour le cumul précédent et la période
  const out = [];
  for (const r of R) { const it = r.it; if (!r.lines.length || it.mat) continue; const pu = num(it.pu), prev = sit ? num((sit.q || {})[it.id]) : 0, o = { Chapitre: it.chap || '', Code: it.code || '', Désignation: it.name, U: it.unit || '', Quantité: rdn(r.tot), Réalisé: rdn(r.done), 'Avancement %': r.tot ? rdn(r.done / r.tot * 100, 1) : '', 'PU HT': pu || '', 'Montant HT': pu ? rdn(r.amount, 2) : '', 'Réalisé HT': pu ? rdn(r.done * pu, 2) : '' };
    if (sit) { o['Cumul précédent'] = rdn(prev); o['Période'] = rdn(r.done - prev); o['Précédent HT'] = pu ? rdn(prev * pu, 2) : ''; o['Période HT'] = pu ? rdn((r.done - prev) * pu, 2) : ''; } out.push(o); }
  return out;
}
function sitFreeze(after) {
  const R = recap('all'), n = sits().length + 1, d = new Date(), def = `Situation n° ${n} — ${d.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}`;
  ask('Figer la situation', 'Nom de la situation', def).then(v => { if (!v) return; const q = {}; let tot = 0; for (const r of R) if (r.done) { q[r.it.id] = rdn(r.done, 4); tot += r.done * num(r.it.pu); }
    xPut({ id: uid(), k: 'sit', name: v, date: stamp(), q, tot: rdn(tot, 2) }); toast('Situation figée : la prochaine période repart de ce cumul'); if (after) after(); });
}
function sitsSheet(after) {
  const ss = sits(); if (!ss.length) return toast('Aucune situation figée pour l’instant');
  const sh = sheet('Situations figées', ss.map(s => h('div', { class: 'mq-lay' }, h('b', { style: 'flex:1' }, s.name), h('span', { class: 'muted', style: 'white-space:nowrap' }, `${(s.date || '').split('-').reverse().join('/')} · ${fmtEur(num(s.tot))} cumulés`), h('button', { class: 'mq-mini', title: 'Supprimer cette situation', onclick: () => { removeItem('mqx', s.id); sh.close(); if (sits().length) sitsSheet(after); if (after) after(); } }, ic('trash')))), [{ label: 'Fermer', cls: 'pri' }]);
}
function avTable(R) {
  const last = sits().slice(-1)[0], rows = avRows(R, last); if (!rows.length) return null;
  const totM = rows.reduce((a, r) => a + (r['Montant HT'] || 0), 0), totD = rows.reduce((a, r) => a + (r['Réalisé HT'] || 0), 0);
  const head = h('p', { style: 'margin:0 0 10px;font-size:15px' }, totM ? h('b', null, `${fq(totD / totM * 100, 1)} % réalisé`) : h('b', null, 'Avancement'), totM ? ` — ${fmtEur(totD)} sur ${fmtEur(totM)}` : ' (renseignez les prix pour un avancement financier)', last ? h('span', { class: 'muted' }, ` · période depuis « ${last.name} »`) : null);
  return h('div', null, head, objTable(rows, ['Montant HT', 'Réalisé HT', 'Précédent HT', 'Période HT'], ['PU HT', 'Cumul précédent', 'Précédent HT'].concat(last ? [] : [])));
}
