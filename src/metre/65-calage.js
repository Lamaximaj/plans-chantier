/* ---------- calage d'un ensemble de plans ---------- */
const scaleOf = pl => pl && pl.ppm > 0 ? Math.round(1000 / (pl.ppm * 25.4 / 72)) : 0;
const TXC = new Map();
async function planTexts(pl) { // textes du PDF, en points du plan
  const k = pl.blobId + '#' + pl.page; if (TXC.has(k)) return TXC.get(k);
  const page = await getPage(pl), vp = page.getViewport({ scale: 1 }), tc = await page.getTextContent(), out = [];
  for (const t of tc.items) { const s = (t.str || '').replace(/\s+/g, ' ').trim(); if (!s) continue; const [x, y] = vp.convertToViewportPoint(t.transform[4], t.transform[5]); out.push({ s, x, y, w: t.width || 0, h: t.height || Math.hypot(t.transform[2], t.transform[3]) || 0 }); }
  TXC.set(k, out); return out;
}
async function alignTo(ref, tgt) { // même repère chantier que la référence, d'après les textes présents une seule fois sur les deux plans
  const uniq = ts => { const m = new Map(); for (const t of ts) { if (t.s.length < 2 || /^[\d\s.,+-]{1,3}$/.test(t.s)) continue; m.set(t.s, m.has(t.s) ? null : t); } return m; };
  const A = uniq(await planTexts(ref)), B = uniq(await planTexts(tgt)), pairs = []; for (const [s, a] of A) { const b = B.get(s); if (a && b) pairs.push([toWorld(ref, a), b]); }
  if (pairs.length < 4) return null;
  const med = a => { const s = [...a].sort((x, y) => x - y); return s[s.length >> 1]; }, rs = [], st = Math.max(1, Math.round(pairs.length / 60));
  for (let i = 0; i < pairs.length; i += st) for (let j = i + st; j < pairs.length; j += st) { const dw = Math.hypot(pairs[i][0].X - pairs[j][0].X, pairs[i][0].Y - pairs[j][0].Y), dp = Math.hypot(pairs[i][1].x - pairs[j][1].x, pairs[i][1].y - pairs[j][1].y); if (dw > 2 && dp > 20) rs.push(dp / dw); }
  if (rs.length < 3) return null;
  const ppm = med(rs), rx = med(pairs.map(([w, p]) => p.x - w.X * ppm)), ry = med(pairs.map(([w, p]) => p.y - w.Y * ppm));
  const ok = pairs.filter(([w, p]) => Math.hypot(p.x - rx - w.X * ppm, p.y - ry - w.Y * ppm) / ppm < 0.15).length; // écart toléré : 15 cm
  if (ok < 4 || ok < pairs.length * .5) return null;
  return { ppm, ref: { x: rx, y: ry }, n: ok, of: pairs.length };
}
function calSetSheet() {
  const cur = V.pages[0] && V.pages[0].plan, pickd = new Set(), box = h('div'), log = h('div', { class: 'note', hidden: true, style: 'margin-top:10px;white-space:pre-line' });
  const all = () => lots().flatMap(l => l.detail ? [activePlan(l.id)].filter(Boolean) : levels().map(L => activePlan(l.id, L.id)).filter(Boolean));
  const refs = () => all().filter(p => isCal(p) && !isDet(p)); let refId = cur && isCal(cur) && !isDet(cur) ? cur.id : (refs()[0] || {}).id;
  const pname = p => `${(lotById(p.lotId) || {}).name || '?'} · ${isDet(p) ? p.lv || 'tous niveaux' : (levelById(p.levelId) || {}).name || '?'}`;
  const scIn = h('input', { type: 'number', value: String(scaleOf(cur) || 100), inputmode: 'numeric', style: 'width:92px;display:inline-block' });
  const refSel = h('span'), say = t => { log.hidden = false; log.textContent = t; };
  const done = n => { relayout(true); emitData(); render(); requestDraw(); if (n != null) toast(n + ' plan' + (n > 1 ? 's calés' : ' calé')); };
  const sel = () => all().filter(p => pickd.has(p.id)), need = () => { if (!pickd.size) { toast('Cochez au moins un plan'); return false; } return true; };
  const render = () => {
    const out = []; let lot = null; refSel.replaceChildren(selectEl(refs().map(p => [p.id, `${pname(p)} — 1/${scaleOf(p)}`]), refId || '', v => { refId = v; }));
    for (const p of all()) {
      if (p.lotId !== lot) { lot = p.lotId; const ids = all().filter(x => x.lotId === lot).map(x => x.id); out.push(h('div', { class: 'sec', style: 'cursor:pointer', title: 'Tout cocher / décocher', onclick: () => { const on = ids.every(i => pickd.has(i)); ids.forEach(i => on ? pickd.delete(i) : pickd.add(i)); render(); } }, (lotById(lot) || {}).name || '?')); }
      const ck = h('input', { type: 'checkbox', checked: pickd.has(p.id), 'data-plan': p.id, onchange: () => { ck.checked ? pickd.add(p.id) : pickd.delete(p.id); } });
      out.push(h('label', { style: 'display:flex;align-items:center;gap:6px;padding:6px 2px;border-bottom:1px solid var(--line);cursor:pointer;font-size:14.5px' }, ck, h('span', { style: 'flex:1' }, isDet(p) ? p.lv || 'Tous niveaux' : (levelById(p.levelId) || {}).name || '?', p.id === refId ? h('span', { class: 'muted' }, '  (référence)') : null),
        h('span', { class: 'muted' }, 'ind. ' + (p.indice || '?')), h('b', { style: `min-width:74px;text-align:right;font-weight:650${isCal(p) ? '' : ';color:#B76E00'}` }, isCal(p) ? '1/' + scaleOf(p) : 'non calé')));
    }
    box.replaceChildren(...out);
  };
  const applyScale = () => { if (!need()) return; const d = parseFloat(scIn.value); if (!(d > 0)) return toast('Échelle invalide'); const ppm = 1000 / d * 72 / 25.4, rf = P.plans.find(p => p.id === refId); let n = 0;
    for (const p of sel()) { const o = { ...p, ppm }; if (!o.ref) o.ref = rf && !isDet(p) && Math.abs(rf.w - p.w) < 2 && Math.abs(rf.h - p.h) < 2 ? { ...rf.ref } : { x: 0, y: 0 }; upsert('plans', o); n++; } done(n); say(`Échelle 1/${d} appliquée à ${n} plan${n > 1 ? 's' : ''}. L’origine des plans déjà calés n’a pas bougé.`); };
  const copyRef = () => { if (!need()) return; const rf = P.plans.find(p => p.id === refId); if (!rf) return toast('Choisissez un plan de référence calé'); let n = 0, skip = 0;
    for (const p of sel()) { if (p.id === rf.id) continue; if (isDet(p)) { skip++; continue; } upsert('plans', { ...p, ppm: rf.ppm, ref: { ...rf.ref } }); n++; } done(n); say(`Échelle 1/${scaleOf(rf)} et origine de « ${pname(rf)} » recopiées sur ${n} plan${n > 1 ? 's' : ''}.` + (skip ? ` ${skip} plan${skip > 1 ? 's' : ''} de détail laissé${skip > 1 ? 's' : ''} de côté.` : '') + ' Valable si ces plans ont le même cadrage que la référence : vérifiez un point connu.'); };
  const auto = async () => { if (!need()) return; const rf = P.plans.find(p => p.id === refId); if (!rf) return toast('Choisissez un plan de référence calé'); const lines = []; let n = 0; say('Lecture des textes des plans…');
    for (const p of sel()) { if (p.id === rf.id || isDet(p)) continue; let r = null; try { r = await alignTo(rf, p); } catch (e) { console.warn(e); }
      if (r) { upsert('plans', { ...p, ppm: r.ppm, ref: r.ref }); n++; lines.push(`✓ ${pname(p)} : 1/${Math.round(1000 / (r.ppm * 25.4 / 72))}, ${r.n} repères communs sur ${r.of}`); } else lines.push(`✗ ${pname(p)} : pas assez de textes communs avec la référence — plan laissé tel quel`); }
    done(n); say(lines.join('\n') || 'Aucun plan à aligner.'); };
  render();
  sheet('Caler un ensemble de plans', [h('p', { class: 'muted', style: 'margin:0 0 6px;font-size:13.5px;line-height:1.45' }, 'Cochez les plans, puis choisissez comment les caler. Pour caler un premier plan sur une cote connue : Menu › Caler un plan.'), box,
    h('div', { class: 'sec' }, 'Caler les plans cochés'),
    h('div', { class: 'row', style: 'gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:10px' }, h('span', null, 'Échelle 1 /'), scIn, h('button', { class: 'btn sm', onclick: applyScale }, 'Appliquer cette échelle')),
    h('div', { class: 'fld' }, h('span', null, 'Plan de référence'), refSel),
    h('div', { class: 'row', style: 'gap:8px;flex-wrap:wrap' }, h('button', { class: 'btn sm', onclick: copyRef, title: 'Pour des plans au même cadrage que la référence' }, 'Même échelle et même origine'), h('button', { class: 'btn sm dark', onclick: auto, title: 'Retrouve les textes communs (noms de locaux, axes) et superpose les plans' }, 'Aligner sur la référence (textes communs)')), log],
    [{ label: 'Fermer', cls: 'pri' }], { wide: true });
}
