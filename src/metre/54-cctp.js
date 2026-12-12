/* ---------- ouvrages lus dans un CCTP (PDF, Word .docx ou texte) ---------- */
const CCTP_SKIP = /g[ée]n[ée]ralit|^objet|documents?\b|^normes|r[èe]glement|prescriptions? (g[ée]n|techniques g)|consistance|limites? de prestation|coordination|^essais|r[ée]ception|garanti|nettoyage|[ée]chantillon|^[ée]tudes|plans d.ex|installation de chantier|hygi[èe]ne|s[ée]curit[ée]|d[ée]chets|connaissance des lieux|obligations|responsabilit|variantes?$|options?$|sp[ée]cifications g|pr[ée]sentation|d[ée]finition|pi[èe]ces [àa] fournir|d\.?o\.?e|tol[ée]rances|mise en (œ|oe)uvre$|qualit[ée] des mat|^mat[ée]riaux$|stockage|exigences|tra[çc]age|^d[ée]coupes|dossier|suj[ée]tions|^trous|dispositions|clauses|prestations dues|interfaces?/i;
const CCTP_KW = [[/plinthe|main courante|garde.corps|lisse|couvre.joint|corni[èe]re|joint de|bande|profil|goutti[èe]re|descente|canalisation|tube|tuyau|gaine|conduit|chemin de c[âa]ble|goulotte|c[âa]ble|caniveau|bordure|cl[ôo]ture|seuil|rive|solin|bavette|couvertine|acrot[èe]re|appui|tablette|habillage|soffite|retomb[ée]e|joue/i, 'len', 'ml', 'L'],
  [/bloc.porte|porte|fen[êe]tre|ch[âa]ssis|trappe|appareil|lavabo|vasque|wc|cuvette|douche|receveur|baignoire|[ée]vier|robinet|mitigeur|luminaire|prise|interrupteur|d[ée]tecteur|bouche|grille|radiateur|convecteur|extincteur|tableau|coffret|armoire|si[èe]ge|miroir|barre|patère|distributeur|[ée]quipement|signal[ée]tique|plaque de|bo[îi]te|regard|siphon|clapet|vanne|ventilo|caisson|moteur|pompe|ballon|chaudi[èe]re|disjoncteur|bloc autonome|baes|sir[èe]ne|d[ée]clencheur|r[ée]servation|carottage|percement|scellement/i, 'count', 'U', 'N'],
  [/cloison|doublage|contre.cloison|carreaux de pl|colonnes? techniques?|voile|mur |murs|fa[ïi]ence|rev[êe]tement mural|peinture (des |sur )?(murs|parois)|toile de verre|enduit (sur|des) (murs|parois)|bardage|protection murale|lambris|habillage mural|gaine technique|[ée]cran|pare.vue|ravalement/i, 'len', 'm²', 'L*H'],
  [/b[ée]ton|dalle|radier|fondation|semelle|longrine|poutre|poteau|remblai|d[ée]blai|terrassement|fouille|gros b[ée]ton/i, 'area', 'm³', 'S*E'],
  [/sol|plafond|chape|ragr[ée]age|carrelage|parquet|moquette|peinture|[ée]tanch[ée]it[ée]|isolation|isolant|plancher|dallage|toiture|couverture|enrob[ée]|rev[êe]tement|natte|sous.couche|primaire|r[ée]sine|nettoyage|d[ée]pose|d[ée]molition|faux.plafond|flocage/i, 'area', 'm²', 'S']];
function cctpGuess(title, body) { // unité et type de saisie : d'abord le mode de métré écrit dans l'article, sinon les mots du titre
  const m = /(?:mode de m[ée]tr[ée]|m[ée]tr[ée]|unit[ée](?: de mesure)?|compt[ée]e?s?|pay[ée]e?s?)\s*:?\s*(?:au|[àa] l[’']|[àa] la|par|en)?\s*(m[èe]tre carr[ée]|m²|m2|m[èe]tre lin[ée]aire|ml|m[èe]tre cube|m³|m3|unit[ée]|u\b|ensemble|ens\b|forfait|kg)/i.exec(body || '');
  if (m) { const u = noAcc(m[1]); if (/carr|m²|m2/.test(u)) return /cloison|doublage|mur|fa[ïi]ence|voile/i.test(title) ? ['len', 'm²', 'L*H'] : ['area', 'm²', 'S']; if (/lin|ml/.test(u)) return ['len', 'ml', 'L']; if (/cube|m³|m3/.test(u)) return ['area', 'm³', 'S*E']; if (/ens|forfait/.test(u)) return ['count', 'ens', 'N']; if (/kg/.test(u)) return ['count', 'kg', 'N']; return ['count', 'U', 'N']; }
  for (const [re, tool, unit, f] of CCTP_KW) if (re.test(title)) return [tool, unit, f];
  return ['count', 'U', 'N'];
}
async function cctpLines(file) { // lignes de texte du document ; pour un Word : { t, lv } avec le niveau de titre quand le style le donne
  const data = new Uint8Array(await file.arrayBuffer()), ext = (file.name.split('.').pop() || '').toLowerCase();
  if (ext === 'pdf') {
    const doc = await pdfjs.getDocument({ data }).promise, out = [];
    for (let p = 1; p <= doc.numPages; p++) { const tc = await (await doc.getPage(p)).getTextContent(), rows = new Map();
      for (const it of tc.items) { if (!it.str || !it.str.trim()) continue; const y = Math.round(it.transform[5] / 3); (rows.get(y) || rows.set(y, []).get(y)).push(it); }
      for (const y of [...rows.keys()].sort((a, b) => b - a)) out.push({ t: rows.get(y).sort((a, b) => a.transform[4] - b.transform[4]).map(i => i.str).join(' ').replace(/\s+/g, ' ').trim() }); }
    return out;
  }
  if (ext === 'docx') {
    const z = XLSX.CFB.read(data, { type: 'array' }), i = z.FullPaths.findIndex(f => /word\/document\.xml$/.test(f)); if (i < 0) throw new Error('document Word illisible');
    const xml = new TextDecoder().decode(new Uint8Array(z.FileIndex[i].content)), un = s => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, '’');
    return xml.split(/<\/w:p>/).map(p => { const t = un([...p.matchAll(/<w:t(?:\s[^>]*)?>([^<]*)<\/w:t>|<w:tab\/>|<w:br\/>/g)].map(m => m[1] != null ? m[1] : ' ').join('')).replace(/\s+/g, ' ').trim(), st = /<w:pStyle w:val="([^"]*)"/.exec(p), lv = st && /(?:titre|heading)\s*(\d)/i.exec(st[1]); return { t, lv: lv ? +lv[1] : 0 }; }).filter(l => l.t);
  }
  return new TextDecoder().decode(data).split(/\r?\n/).map(t => ({ t: t.replace(/\s+/g, ' ').trim() })).filter(l => l.t);
}
function parseCctp(lines) {
  // en-têtes et pieds de page : lignes répétées à l'identique, numéros de page, dates
  const freq = new Map(); for (const l of lines) freq.set(l.t, (freq.get(l.t) || 0) + 1); const rep = Math.max(4, lines.length / 400);
  lines = lines.filter(l => !(freq.get(l.t) >= rep && l.t.length > 3 && !l.lv) && !/^(page\s*)?\d{1,3}\s*\/\s*\d{1,3}$/i.test(l.t) && !/^\d{1,2}\/\d{1,2}\/\d{2,4}$/.test(l.t));
  const CODE = '((?:\\d{1,2}\\s*\\/\\s*)?\\d{1,2}(?:[.\\-]\\d{1,3}){0,5})', arts = [], cnt = []; let cur = null, pend = null;
  const reHead = new RegExp('^(?:art(?:icle)?\\.?\\s*)?' + CODE + '\\.?\\s*[-–—:]?\\s+(\\S.{2,170})$', 'i'), reCode = new RegExp('^(?:art(?:icle)?\\.?\\s*)?' + CODE + '\\.?$', 'i');
  const okCode = c => /\//.test(c) || /[.\-]/.test(c), norm = c => c.replace(/\s/g, '').replace(/-/g, '.');
  const push = (code, title) => { cur = { code: norm(code), title: title.replace(/\s*[:.]\s*$/, '').trim(), body: '' }; arts.push(cur); };
  for (const l of lines) {
    const t = l.t.replace(/[.·…_\s]{4,}\d{1,3}\s*$/, '').trim(); if (!t) continue; // ligne de sommaire : points de conduite et numéro de page retirés
    let m;
    if (pend) { const c = pend; pend = null; if (/[a-zA-ZÀ-ÿ]{3}/.test(t) && t.length < 170 && !reHead.test(t) && !reCode.test(t)) { push(c, t); continue; } } // numéro seul sur sa ligne : le titre est la ligne suivante
    if ((m = reCode.exec(t)) && okCode(m[1])) { pend = m[1]; continue; }
    if ((m = reHead.exec(t)) && okCode(m[1]) && /[a-zA-ZÀ-ÿ]{3}/.test(m[2]) && !/^\d+([.,]\d+)?\s*(m|cm|mm|kg|%|€|m²|ml|u|x|×)\b/i.test(m[1] + ' ' + m[2])) { push(m[1], m[2]); continue; }
    if ((m = /^(\d{1,2})\.?\s*[-–—:]?\s+([A-ZÀ-Ý][A-ZÀ-Ý0-9 '’\-–,/&()]{3,80})$/.exec(t)) && /[A-ZÀ-Ý]{4}/.test(m[2])) { push(m[1], m[2]); continue; } // titre de chapitre : numéro seul et majuscules
    if (l.lv >= 1 && t.length < 170) { cnt.length = l.lv; for (let i = 0; i < l.lv; i++) cnt[i] = cnt[i] || (i < l.lv - 1 ? 1 : 0); cnt[l.lv - 1]++; push(l.lv === 1 ? String(cnt[0]) : cnt.join('.'), t); continue; } // Word : numérotation automatique, reconstituée d'après les styles de titre
    if (cur) { if (!cur.body && cur.title === cur.title.toUpperCase() && t === t.toUpperCase() && /[A-ZÀ-Ý]{3}/.test(t) && t.length < 80 && cur.title.length < 120) cur.title += ' ' + t; else if (cur.body.length < 900) cur.body += (cur.body ? ' ' : '') + t; } // titre en majuscules sur plusieurs lignes
  }
  // un CCTP numérote d'une seule façon (avec ou sans préfixe de lot « 07/ ») : les numéros d'une autre forme sont des références de normes ou de produits
  const pre = c => (/^(\d{1,2})\//.exec(c) || [, ''])[1], pc = new Map(); for (const a of arts) pc.set(pre(a.code), (pc.get(pre(a.code)) || 0) + 1); const dom = [...pc].sort((x, y) => y[1] - x[1])[0];
  const kept = dom ? arts.filter(a => pre(a.code) === dom[0] && +a.code.replace(/^\d{1,2}\//, '').split('.')[0] <= 40) : arts;
  const last = new Map(); for (const a of kept) last.set(a.code, a); // sommaire puis corps : on garde la dernière occurrence, celle qui porte le texte
  const uniq = [...last.values()], key = c => c.replace(/^\d{1,2}\//, m => m.replace('/', '.')), codes = uniq.map(a => key(a.code)), out = [], cap = s => s === s.toUpperCase() ? s.charAt(0) + s.slice(1).toLowerCase() : s;
  for (const a of uniq) {
    const k = key(a.code); if (codes.some(c => c !== k && c.startsWith(k + '.'))) continue; // un titre qui a des sous-articles est un chapitre
    const parts = k.split('.'); let chap = ''; for (let i = parts.length - 1; i > 0 && !chap; i--) { const pk = parts.slice(0, i).join('.'), p = uniq.find(x => key(x.code) === pk); if (p) chap = p.code + ' ' + cap(p.title); }
    const [tool, unit, formula] = cctpGuess(a.title, a.body);
    out.push({ chap: chap.slice(0, 90), code: a.code, name: cap(a.title).slice(0, 140), unit, tool, formula, ...(formula === 'L*H' ? { hk: 'HSD' } : {}), note: a.body.slice(0, 600), skip: CCTP_SKIP.test(noAcc(a.title)) || CCTP_SKIP.test(noAcc(chap.replace(/^\S+\s/, ''))) });
  }
  return out;
}
function cctpPick() { const inp = h('input', { type: 'file', accept: '.pdf,.docx,.txt', onchange: async () => { const f = inp.files[0]; if (!f) return; toast('Lecture du CCTP…', 6000); try { cctpSheet(parseCctp(await cctpLines(f)), f.name); } catch (e) { console.error(e); toast('Fichier illisible : ' + (e.message || e)); } } }); inp.click(); }
function cctpSheet(list, fname) {
  if (!list.length) return toast('Aucun article numéroté trouvé dans ce document (ex. « 3.2.1 Cloisons de distribution »)', 5000);
  const on = new Set(list.filter(d => !d.skip).map((d, i) => list.indexOf(d))), tb = h('table', { class: 'mq-t' }), cnt = h('span');
  const upd = () => { cnt.textContent = `${on.size} article${on.size > 1 ? 's' : ''} retenu${on.size > 1 ? 's' : ''} sur ${list.length}`; };
  const TU = [['count|U|N', 'Comptage (U)'], ['len|ml|L', 'Linéaire (ml)'], ['len|m²|L*H', 'Linéaire × hauteur (m²)'], ['area|m²|S', 'Surface (m²)'], ['area|m²|P*H', 'Périmètre × hauteur (m²)'], ['area|m³|S*E', 'Volume (m³)'], ['count|ens|N', 'Ensemble'], ['count|kg|N', 'Poids (kg)']];
  tb.append(h('tr', null, h('th'), h('th', null, 'Article'), h('th', null, 'Désignation'), h('th', null, 'Saisie et unité')));
  let chap = null;
  list.forEach((d, i) => {
    if (d.chap !== chap) { chap = d.chap; const ids = list.map((x, j) => x.chap === chap ? j : -1).filter(j => j >= 0); tb.append(h('tr', { class: 'ch', style: 'cursor:pointer', title: 'Tout cocher / décocher', onclick: () => { const all = ids.every(j => on.has(j)); ids.forEach(j => { all ? on.delete(j) : on.add(j); const c = tb.querySelector(`[data-i="${j}"]`); if (c) c.checked = !all; }); upd(); } }, h('td', { colspan: 4 }, chap || 'Sans chapitre'))); }
    const ck = h('input', { type: 'checkbox', checked: on.has(i), 'data-i': i, onchange: () => { ck.checked ? on.add(i) : on.delete(i); upd(); } });
    const sel = selectEl(TU, TU.some(t => t[0] === `${d.tool}|${d.unit}|${d.formula}`) ? `${d.tool}|${d.unit}|${d.formula}` : 'count|U|N', v => { const [tool, unit, formula] = v.split('|'); d.tool = tool; d.unit = unit; d.formula = formula; if (formula === 'L*H') d.hk = 'HSD'; else if (formula === 'P*H') d.hk = 'HSP'; else delete d.hk; }); sel.style.cssText = 'padding:6px 8px;font-size:13px;border-radius:8px;min-width:205px';
    tb.append(h('tr', null, h('td', null, ck), h('td', null, d.code), h('td', { title: d.note || '' }, d.name, d.note ? h('div', { class: 'muted', style: 'font-size:12px;max-height:2.8em;overflow:hidden' }, d.note.slice(0, 150)) : null), h('td', null, sel)));
  });
  upd();
  const sh = sheet('Ouvrages lus dans le CCTP', [h('p', { class: 'muted', style: 'margin:0 0 10px;line-height:1.45' }, `${fname} — les articles numérotés deviennent des ouvrages, leurs titres parents des chapitres, et le début du texte est gardé comme descriptif. Le type de saisie est proposé d’après le mode de métré ou les mots du titre : vérifiez-le. Les articles de généralités sont décochés.`), tb],
    [{ label: 'Annuler', cls: 'left' }, { label: 'Importer', cls: 'pri', onClick: () => { if (!on.size) { toast('Cochez au moins un article'); return false; } const n = addItems([...on].sort((a, b) => a - b).map(i => list[i])); toast(n + ' ouvrage' + (n > 1 ? 's créés' : ' créé') + (n < on.size ? ` (${on.size - n} déjà présents)` : '')); refresh(); } }], { wide: true });
  sh.foot.insertBefore(h('span', { class: 'muted', style: 'margin-right:auto;align-self:center;font-size:13.5px' }, cnt), sh.foot.children[1]);
}
