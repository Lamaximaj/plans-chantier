/* ---------- comptage automatique : symboles identiques, textes ---------- */
const snapOf = async pl => snapReady.get(pl.id) || await buildSnap(pl);
function lenHist(D) { if (D.LH) return D.LH; const S = D.S, n = S.length / 4, H = new Uint32Array(60000); for (let i = 0; i < n; i++) H[Math.min(59999, Math.round(Math.hypot(S[4 * i + 2] - S[4 * i], S[4 * i + 3] - S[4 * i + 1]) * 20))]++; return D.LH = H; }
function segsIn(D, x0, y0, x1, y1) { // segments dont les deux extrémités sont dans la zone
  const { S, grid, CELL, key } = D, seen = new Set(), out = [];
  for (let i = Math.floor(x0 / CELL); i <= Math.floor(x1 / CELL); i++) for (let j = Math.floor(y0 / CELL); j <= Math.floor(y1 / CELL); j++) { const arr = grid.get(key(i, j)); if (arr) for (const n of arr) { if (seen.has(n)) continue; seen.add(n); const a = S[4 * n], b = S[4 * n + 1], c = S[4 * n + 2], d = S[4 * n + 3]; if (a >= x0 && a <= x1 && c >= x0 && c <= x1 && b >= y0 && b <= y1 && d >= y0 && d <= y1) out.push(n); } }
  return out;
}
function segNear(D, x, y, x2, y2, tol) { // le plan a-t-il un segment entre ces deux points ?
  const { S, grid, CELL, key } = D;
  for (let i = Math.floor((x - tol) / CELL); i <= Math.floor((x + tol) / CELL); i++) for (let j = Math.floor((y - tol) / CELL); j <= Math.floor((y + tol) / CELL); j++) { const arr = grid.get(key(i, j)); if (!arr) continue;
    for (const n of arr) { const a = S[4 * n], b = S[4 * n + 1], c = S[4 * n + 2], d = S[4 * n + 3]; if ((Math.abs(a - x) < tol && Math.abs(b - y) < tol && Math.abs(c - x2) < tol && Math.abs(d - y2) < tol) || (Math.abs(c - x) < tol && Math.abs(d - y) < tol && Math.abs(a - x2) < tol && Math.abs(b - y2) < tol)) return true; } }
  return false;
}
function symTemplate(D, bx) { // modèle : les traits entièrement dans le cadre, exprimés dans le repère du trait le plus rare
  const S = D.S, ids = segsIn(D, bx[0], bx[1], bx[2], bx[3]); if (ids.length < 2) return null; if (ids.length > 600) return { err: 'Cadre trop chargé : encadrez un seul symbole, au plus près' };
  const H = lenHist(D), seg = ids.map(n => { const a = [S[4 * n], S[4 * n + 1]], b = [S[4 * n + 2], S[4 * n + 3]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), q = Math.round(l * 20); let c = 0; for (let k = -2; k <= 2; k++) c += H[q + k] || 0; return { a, b, l, c }; });
  const cand = seg.filter(s => s.l >= 1.2).sort((p, q) => p.c - q.c || q.l - p.l); if (!cand.length) return { err: 'Symbole trop petit pour être reconnu' }; const A = cand[0], d = [(A.b[0] - A.a[0]) / A.l, (A.b[1] - A.a[1]) / A.l], nn = [-d[1], d[0]];
  const uv = p => [(p[0] - A.a[0]) * d[0] + (p[1] - A.a[1]) * d[1], (p[0] - A.a[0]) * nn[0] + (p[1] - A.a[1]) * nn[1]], T = seg.filter(s => s !== A).sort((p, q) => p.c - q.c).map(s => [...uv(s.a), ...uv(s.b)]);
  const us = [0, A.l, ...T.flatMap(t => [t[0], t[2]])], vs = [0, 0, ...T.flatMap(t => [t[1], t[3]])];
  return { T, la: A.l, ang: Math.atan2(d[1], d[0]), bb: [Math.min(...us), Math.min(...vs), Math.max(...us), Math.max(...vs)], n: seg.length, rare: A.c };
}
function symSearch(tp, D, o = {}) { // toutes les occurrences du modèle dans un plan : rotations et miroirs admis, échelle k
  const S = D.S, n = S.length / 4, k = o.k || 1, la = tp.la * k, tol = o.tol || .3, hits = [], T = tp.T, need = Math.ceil(T.length * (o.min || .85)), nq = Math.min(5, T.length), bb = tp.bb, uc = (bb[0] + bb[2]) / 2, vc = (bb[1] + bb[3]) / 2, mg = .4;
  let tested = 0;
  for (let i = 0; i < n; i++) {
    const x0 = S[4 * i], y0 = S[4 * i + 1], x1 = S[4 * i + 2], y1 = S[4 * i + 3], l = Math.hypot(x1 - x0, y1 - y0); if (Math.abs(l - la) > .15) continue; if (++tested > 150000) return { err: 'Symbole trop simple : il ressemble à trop de traits du plan' };
    for (const fl of [0, 1]) { const ox = fl ? x1 : x0, oy = fl ? y1 : y0, dx = (fl ? x0 - x1 : x1 - x0) / l, dy = (fl ? y0 - y1 : y1 - y0) / l;
      if (o.same) { let da = Math.abs(Math.atan2(dy, dx) - tp.ang); if (da > Math.PI) da = 2 * Math.PI - da; if (da > .06) continue; }
      for (const s of o.same ? [1] : [1, -1]) { const nx = -dy * s, ny = dx * s, P = (u, v) => [ox + k * (u * dx + v * nx), oy + k * (u * dy + v * ny)]; let ok = 0, bad = 0;
        for (let t = 0; t < T.length; t++) { const p = P(T[t][0], T[t][1]), q = P(T[t][2], T[t][3]); if (segNear(D, p[0], p[1], q[0], q[1], tol)) ok++; else bad++; if (t + 1 === nq && ok < nq - 1) break; if (bad > T.length - need) break; }
        if (ok < need) continue;
        if (!o.loose) { const cs = [P(bb[0] - mg, bb[1] - mg), P(bb[2] + mg, bb[1] - mg), P(bb[2] + mg, bb[3] + mg), P(bb[0] - mg, bb[3] + mg)], ins = segsIn(D, Math.min(...cs.map(c => c[0])), Math.min(...cs.map(c => c[1])), Math.max(...cs.map(c => c[0])), Math.max(...cs.map(c => c[1])));
          let cnt = 0; for (const m of ins) { let inb = true; for (const e of [0, 2]) { const px = S[4 * m + e] - ox, py = S[4 * m + e + 1] - oy, u = (px * dx + py * dy) / k, v = (px * nx + py * ny) / k; if (u < bb[0] - mg || u > bb[2] + mg || v < bb[1] - mg || v > bb[3] + mg) { inb = false; break; } } if (inb) cnt++; }
          if (cnt - (ok + 1) > Math.max(3, .5 * tp.n)) continue; } // trop de traits en plus : c'est un autre symbole
        const c = P(uc, vc); hits.push({ x: c[0], y: c[1], sc: ok / T.length }); } }
  }
  const r = Math.max(1.5, .5 * k * Math.min(bb[2] - bb[0], bb[3] - bb[1])), out = []; hits.sort((a, b) => b.sc - a.sc);
  for (const hh of hits) if (!out.some(q => Math.hypot(q.x - hh.x, q.y - hh.y) < r)) out.push(hh);
  return { hits: out };
}
const lvPlans = lotId => levels().map(L => ({ L, pl: activePlan(lotId, L.id) })).filter(x => x.pl && isCal(x.pl) && !x.pl.vec);
async function likeRun(pg, a, b) {
  const it = itemById(S.itemId); if (!it || it.tool !== 'count') return toast('Choisissez d’abord un ouvrage compté à l’unité'); const pl = pg.plan, p1 = toPlanPt(pl, { X: a[0], Y: a[1] }), p2 = toPlanPt(pl, { X: b[0], Y: b[1] }), bx = [Math.min(p1.x, p2.x), Math.min(p1.y, p2.y), Math.max(p1.x, p2.x), Math.max(p1.y, p2.y)];
  toast('Recherche des symboles identiques…'); const D = await snapOf(pl), tp = symTemplate(D, bx); if (!tp) return toast('Aucun trait dans ce cadre : encadrez entièrement un symbole du plan (PDF vectoriel)'); if (tp.err) return toast(tp.err);
  const det = isDet(pl), opt = { same: false, loose: false }, res = new Map(), box = h('div'); let all = false;
  const runOne = async x => { const D2 = x.pl.id === pl.id ? D : await snapOf(x.pl), r = symSearch(tp, D2, { ...opt, k: x.pl.ppm / pl.ppm }); res.set(x.L ? x.L.id : '', { x, r }); };
  const cur = { L: det ? null : pg.level, pl }, render = () => { const rows = [...res.values()], tot = rows.reduce((s, q) => s + (q.r.hits ? q.r.hits.length : 0), 0);
    box.replaceChildren(...[h('p', { style: 'margin:0 0 10px;font-size:15px' }, h('b', null, `${tot} symbole${tot > 1 ? 's' : ''} identique${tot > 1 ? 's' : ''}`), ` pour « ${it.name} » (modèle de ${tp.n} traits)`), rows.length > 1 || rows.some(q => q.r.err) ? h('table', { class: 'mq-t' }, h('tr', null, h('th', null, 'Niveau'), h('th', { class: 'r' }, 'Trouvés')), ...rows.sort((p, q) => lvOrd(p.x.L && p.x.L.id) - lvOrd(q.x.L && q.x.L.id)).map(q => h('tr', null, h('td', null, q.x.L ? q.x.L.name : 'Ce plan'), h('td', { class: 'r' }, q.r.err || String(q.r.hits.length))))) : null].filter(Boolean)); };
  const rerun = async () => { box.replaceChildren(h('p', { class: 'muted' }, 'Recherche…')); const xs = all && !det ? lvPlans(pl.lotId) : [cur]; res.clear(); for (const x of xs) { try { await runOne(x); } catch (e) { console.warn(e); res.set(x.L.id, { x, r: { err: 'plan illisible' } }); } } render(); };
  const ck = (l, k) => { const c = h('input', { type: 'checkbox', checked: opt[k], onchange: () => { opt[k] = c.checked; rerun(); } }); return h('label', { style: 'display:flex;align-items:center;gap:8px;margin:6px 0;cursor:pointer' }, c, l); };
  await rerun();
  sheet('Comptage automatique', [box, ck('Seulement dans la même orientation (ni rotation ni miroir)', 'same'), ck('Accepter des traits en plus (symbole posé sur un autre tracé)', 'loose'), h('p', { class: 'muted', style: 'margin:8px 0 0;font-size:13px;line-height:1.45' }, 'Le résultat devient un comptage ordinaire : vous pouvez ajouter ou retirer des points ensuite.')],
    [det ? null : { label: 'Chercher à tous les niveaux', cls: 'left', keep: true, onClick: () => { all = true; rerun(); } }, { label: 'Annuler' }, { label: 'Ajouter au métré', cls: 'pri', onClick: () => { let n = 0, first = null;
      for (const { x, r } of res.values()) { if (!r.hits || !r.hits.length) continue; const m = { id: uid(), itemId: it.id, levelId: det ? '' : x.L.id, scope: det ? pl.lotId : '', tool: 'count', shape: 'pt', pts: r.hits.map(q => { const w = toWorld(x.pl, { x: q.x, y: q.y }); return [r4(w.X), r4(w.Y)]; }), auto: 'sym' }; if (S.loc) m.label = S.loc; put(m, null); n += m.pts.length; if (x.pl.id === pl.id) first = m; }
      setTool('sel'); if (first) S.sel = first.id; refresh(); toast(n ? `${n} symbole${n > 1 ? 's comptés' : ' compté'} — Ctrl+Z pour annuler` : 'Aucun symbole à ajouter'); } }].filter(Boolean));
}
/* comptage d'un texte du plan (repère de porte, d'appareil, de local…) */
const textAt = (pl, pt) => { const ts = TXC.get(pl.blobId + '#' + pl.page); if (!ts) { planTexts(pl); return null; } return ts.find(t => pt.x >= t.x - 1 && pt.x <= t.x + (t.w || 0) + 1 && pt.y <= t.y + 1 && pt.y >= t.y - (t.h || 0) - 1) || null; };
async function textCountSheet(pg, s0) {
  const it = itemById(S.itemId), pl = pg.plan, det = isDet(pl); let q = s0 || '', exact = true; const res = [], box = h('div'), inp = h('input', { value: q, placeholder: 'ex. PF1, BAES, T2…', oninput: () => { q = inp.value; run(); } });
  const match = s => { const a = noAcc(s).trim(), b = noAcc(q).trim(); return b && (exact ? a === b : a.includes(b)); };
  const run = async () => { res.length = 0; if (q.trim()) for (const x of det ? [{ L: null, pl }] : lvPlans(pl.lotId)) { let ts = []; try { ts = await planTexts(x.pl); } catch (e) { console.warn(e); } const hs = ts.filter(t => match(t.s)); if (hs.length) res.push({ x, hs }); }
    const tot = res.reduce((a, r) => a + r.hs.length, 0); box.replaceChildren(...[h('p', { style: 'margin:10px 0;font-size:15px' }, h('b', null, `${tot} texte${tot > 1 ? 's' : ''} trouvé${tot > 1 ? 's' : ''}`), det ? '' : ' sur les plans de ce lot'), res.length ? h('table', { class: 'mq-t' }, h('tr', null, h('th', null, 'Niveau'), h('th', { class: 'r' }, 'Trouvés')), ...res.map(r => h('tr', null, h('td', null, r.x.L ? r.x.L.name : 'Ce plan'), h('td', { class: 'r' }, String(r.hs.length))))) : null].filter(Boolean)); };
  const ck = h('input', { type: 'checkbox', checked: true, onchange: () => { exact = ck.checked; run(); } }); await run();
  sheet('Compter un texte du plan', [field('Texte à compter', inp), h('label', { style: 'display:flex;align-items:center;gap:8px;cursor:pointer' }, ck, 'Texte exact (sinon : tout texte qui le contient)'), box, it && it.tool === 'count' ? null : h('p', { style: 'color:var(--danger);margin:8px 0 0' }, 'Pour l’ajouter au métré, choisissez d’abord un ouvrage compté à l’unité.')],
    [{ label: 'Fermer' }, it && it.tool === 'count' ? { label: `Ajouter à « ${it.name} »`, cls: 'pri', onClick: () => { let n = 0; for (const r of res) { const m = { id: uid(), itemId: it.id, levelId: det ? '' : r.x.L.id, scope: det ? pl.lotId : '', tool: 'count', shape: 'pt', pts: r.hs.map(t => { const w = toWorld(r.x.pl, { x: t.x + (t.w || 0) / 2, y: t.y - (t.h || 0) / 2 }); return [r4(w.X), r4(w.Y)]; }), auto: 'txt', label: q.trim() }; put(m, null); n += m.pts.length; } refresh(); toast(n ? `${n} repère${n > 1 ? 's comptés' : ' compté'} — Ctrl+Z pour annuler` : 'Rien à ajouter'); } } : null].filter(Boolean));
  setTimeout(() => { if (!s0) inp.focus(); }, 80);
}
