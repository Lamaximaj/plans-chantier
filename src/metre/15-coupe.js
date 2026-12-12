/* ---------- coupe : hauteurs de chaque niveau ---------- */
function coupeSvg() {
  const ls = levels(), D = ls.map(L => ({ L, hsd: num(L.hsd), hsp: num(L.hsp), ed: num(L.ed), ok: num(L.hsd) > 0 })), W = 300, X0 = 64, X1 = 232;
  const tot = D.reduce((a, d) => a + (d.hsd || 2.6) + (d.ed || .22), 0) || 1, k = Math.min(64, Math.max(28, 440 / tot)), Hpx = tot * k + 34; let y = Hpx - 14, out = '';
  const T = (x, yy, t, o = '') => `<text x="${x}" y="${yy}" font-size="11" font-family="system-ui,-apple-system,Segoe UI,sans-serif" ${o}>${escH(t)}</text>`;
  out += `<rect x="${X0 - 14}" y="${y}" width="${X1 - X0 + 28}" height="6" fill="#5E6470"/>`;
  for (const d of D) {
    const hh = (d.hsd || 2.6) * k, ee = (d.ed || .22) * k, top = y - hh, cur = d.L.id === V.levelId;
    out += `<rect x="${X0}" y="${top}" width="${X1 - X0}" height="${hh}" fill="${cur ? '#FDE8EE' : '#fff'}" stroke="#121212" stroke-width="1.2" ${d.ok ? '' : 'stroke-dasharray="4 3"'}/>`;
    out += `<rect x="${X0 - 14}" y="${top - ee}" width="${X1 - X0 + 28}" height="${ee}" fill="${d.ed ? '#5E6470' : '#C9CDD3'}"/>`;
    if (d.ok && d.hsp > 0 && d.hsp < d.hsd) { const yp = y - d.hsp * k; out += `<line x1="${X0}" y1="${yp}" x2="${X1}" y2="${yp}" stroke="#1971C2" stroke-width="1.4" stroke-dasharray="6 4"/>` + T(X1 - 5, yp + 12, 'HSP ' + fq(d.hsp), 'text-anchor="end" fill="#1971C2"'); }
    out += T(8, y - hh / 2 + 4, d.L.name, `font-weight="${cur ? 800 : 700}" fill="${cur ? '#D0103E' : '#121212'}"`);
    out += `<line x1="${X1 + 12}" y1="${y}" x2="${X1 + 12}" y2="${top}" stroke="#121212" stroke-width="1"/><line x1="${X1 + 8}" y1="${y}" x2="${X1 + 16}" y2="${y}" stroke="#121212"/><line x1="${X1 + 8}" y1="${top}" x2="${X1 + 16}" y2="${top}" stroke="#121212"/>`;
    out += T(X1 + 20, y - hh / 2 + 4, d.ok ? fq(d.hsd) : '?', d.ok ? 'font-weight="700"' : 'fill="#B76E00" font-weight="700"');
    y = top - ee;
  }
  return `<svg viewBox="0 0 ${W} ${Hpx}" width="100%" style="max-width:${W}px;display:block;margin:0 auto" role="img" aria-label="Coupe schématique du bâtiment">${out}</svg>`;
}
function coupeSheet() {
  const box = h('div', { class: 'mq-cp' });
  const save = (id, k, v) => { const o = { ...levelById(id) }; if (v === '' || v == null) delete o[k]; else o[k] = Math.round(num(v) * 1000) / 1000; if (k === 'hsp' && num(o.hsp) > num(o.hsd) && num(o.hsd) > 0) toast('Sous plafond plus haut que sous dalle : vérifiez'); upsert('levels', o); render(); refresh(); };
  const copyTo = (L, all) => { let n = 0; for (const T of levels()) { if (T.id === L.id || (!all && num(T.hsd) > 0)) continue; const o = { ...T }; for (const k of ['hsd', 'hsp', 'ed']) { if (has(L[k])) o[k] = L[k]; else delete o[k]; } upsert('levels', o); n++; } toast(n + ' niveau' + (n > 1 ? 'x mis à jour' : ' mis à jour')); render(); refresh(); };
  const render = () => {
    const tb = h('table', null, h('tr', null, h('th', null, 'Niveau'), h('th', null, 'Sous dalle'), h('th', null, 'Sous plafond'), h('th', null, 'Dalle haute'), h('th', null, 'Plénum'), h('th', null, 'Étage'), h('th')));
    for (const L of levels().slice().reverse()) {
      const v = lvVars(L.id);
      const cell = (k, ph, title) => { const e = h('input', { value: has(L[k]) ? fq(num(L[k]), Math.abs(num(L[k]) * 100 - Math.round(num(L[k]) * 100)) > 1e-6 ? 3 : 2) : '', placeholder: ph, inputmode: 'decimal', 'data-lv': L.name, 'data-k': k, onchange: () => save(L.id, k, e.value.trim()), onkeydown: ev => { if (ev.key === 'Enter') e.blur(); } });
        return h('td', null, e, h('button', { class: 'mq-mini', title: 'Relever sur le plan par deux clics', onclick: () => startPick(`${title} — ${L.name}`, d => { save(L.id, k, d); coupeSheet(); }, coupeSheet) }, ic('ruler'))); };
      tb.append(h('tr', { class: L.id === V.levelId ? 'cur' : '' }, h('td', null, L.name), cell('hsd', 'ex. 2,50', 'Hauteur sous dalle'), cell('hsp', '—', 'Hauteur sous plafond'), cell('ed', 'ex. 0,20', 'Épaisseur de la dalle haute'),
        h('td', { class: 'muted' }, v.PL ? fq(v.PL) : '—'), h('td', { class: 'muted' }, v.HE ? fq(v.HE) : '—'),
        h('td', null, h('button', { class: 'mq-mini', title: 'Recopier ces hauteurs sur d’autres niveaux', disabled: !(num(L.hsd) > 0), onclick: ev => ctxMenu(ev.clientX, ev.clientY, [{ tt: 'Recopier les hauteurs du ' + L.name }, { label: 'Sur les niveaux sans hauteur', icon: 'copy', f: () => copyTo(L, false) }, { label: 'Sur tous les niveaux', icon: 'layers', f: () => copyTo(L, true) }]) }, ic('copy')))));
    }
    const n = (P.mqi || []).filter(i => i.hk || usesAny(fOf(i), ['HSD', 'HSP', 'PL', 'HE', 'ED'])).length, svg = h('div'); svg.innerHTML = coupeSvg();
    box.replaceChildren(svg, h('div', null, tb,
      h('p', { class: 'muted', style: 'margin:12px 0 0;line-height:1.45;font-size:13.5px' }, 'Hauteurs en mètres. Un ouvrage linéaire réglé sur « sous dalle », « sous plafond », « plénum » ou « hauteur d’étage » passe tout seul en surface, niveau par niveau : la cloison tracée au R+1 prend la hauteur du R+1.'),
      h('p', { class: 'muted', style: 'margin:6px 0 0;line-height:1.45;font-size:13.5px' }, 'Bouton règle : relever une hauteur par deux clics sur une coupe. Importez la coupe de l’architecte comme plan de détail, affichez-la, puis cliquez le bas et le haut.'),
      h('p', { style: 'margin:10px 0 0;font-size:13.5px' }, n ? `${n} ouvrage${n > 1 ? 's suivent' : ' suit'} ces hauteurs.` : 'Aucun ouvrage ne suit encore ces hauteurs : réglez « Hauteur » dans la fiche de l’ouvrage.'))); };
  render();
  sheet('Coupe et hauteurs des niveaux', box, [{ label: 'Fermer', cls: 'pri' }], { wide: true });
}
