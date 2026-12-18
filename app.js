/* Sumidashi (墨出し, le traçage sur chantier) — anciennement « Plans Chantier ». Les identifiants techniques (base locale, dépôts, cache) gardent l'ancien nom.
   v1.0
   PWA hors ligne : plans multi-niveaux / multi-lots, calage, mesures, pings,
   constats avec photos, indices, rapports PDF par sous-traitant, récap pénalités,
   synchronisation via un dépôt GitHub privé. */
'use strict';
const APP_VERSION = '2.18.0';
/* DA GENBA : voix typographiques et pigment de l'outil pour le dessin sur la planche (le plan reste blanc, de jour comme de nuit) */
const FS = '"IBM Plex Sans", sans-serif', FC = '"IBM Plex Sans Condensed", "IBM Plex Sans", sans-serif', FM = '"IBM Plex Mono", monospace', INK = '#242C2B', PIG = '#7A4CC0';
/* --- installation (PC Chrome/Edge et Android, sans droits admin) --- */
const IS_IOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const IS_STANDALONE = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
let installEvt = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; });
addEventListener('appinstalled', () => { installEvt = null; toast('Application installée'); });
if (window.COMPAGNON && !IS_IOS && !document.querySelector('link[rel=manifest]')) { const l = document.createElement('link'); l.rel = 'manifest'; l.href = 'compagnon.webmanifest'; document.head.append(l); }
/* raccourci pour le bureau : simple fichier lien (.url Windows / .webloc Mac), pas d'exécutable ni de droits admin */
function desktopShortcut() {
  const base = location.href.replace(/[?#].*$/, ''), dir = base.replace(/[^/]*$/, '');
  const cfg = CD ? localStorage.getItem('cdcfg') : CP ? localStorage.getItem('cpcfg') : null;
  const url = cfg ? base + '?k=' + btoa(unescape(encodeURIComponent(cfg))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') : base;
  const ico = dir + 'icons/' + (CD ? 'conduc' : CP ? 'cp' : 'admin') + '.ico';
  const name = 'Plans ' + (P ? P.info.name : 'Chantier') + (CD ? ' - Conduc' : CP ? ' - Compagnons' : '');
  const mac = /Mac/i.test(navigator.platform) && !IS_IOS;
  const txt = mac ? `<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">\n<plist version="1.0"><dict><key>URL</key><string>${url.replace(/&/g, '&amp;')}</string></dict></plist>\n`
    : `[InternetShortcut]\r\nURL=${url}\r\nIconFile=${ico}\r\nIconIndex=0\r\n`;
  const a = h('a', { href: URL.createObjectURL(new Blob([txt], { type: 'application/octet-stream' })), download: name.replace(/[\\/:*?"<>|]/g, '') + (mac ? '.webloc' : '.url') });
  document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
  toast('Raccourci téléchargé : glissez-le sur le bureau');
}
async function installApp() {
  if (IS_STANDALONE() && (IS_IOS || /Android/i.test(navigator.userAgent))) return toast('Déjà installée — vous êtes dans l\'application');
  const pc = !IS_IOS && !/Android/i.test(navigator.userAgent);
  if (pc) {
    const P_ = t => h('p', { class: 'muted', style: 'margin:2px 0 0' }, t);
    const choice = (icn, t, d, f) => h('button', { class: 'list-btn', onclick: f }, h('i', null, ic(icn)), h('span', { style: 'display:flex;flex-direction:column;gap:2px;text-align:left' }, h('b', null, t), P_(d)), ic('chev', 'chev'));
    const sh = sheet('Installer sur ce PC', [
      IS_STANDALONE() ? h('div', { class: 'note' }, '✓ Déjà installée comme application sur ce PC.') : choice('download', 'Application (recommandé)', 'Fenêtre dédiée, icône dans le menu Démarrer et la barre des tâches ; cochez « Créer un raccourci sur le Bureau » si Edge le propose. Sans droits administrateur.', async () => {
        if (installEvt) { sh.close(); installEvt.prompt(); const r = await installEvt.userChoice.catch(() => null); installEvt = null; if (r && r.outcome === 'accepted') toast('Installation en cours…'); }
        else toast('Utilisez l\'icône d\'installation à droite de la barre d\'adresse (Chrome ou Edge)');
      }),
      choice('file', 'Raccourci sur le bureau', 'Un simple fichier lien à glisser sur le bureau : il ouvre l\'appli dans le navigateur. Aucun exécutable, aucune installation.', desktopShortcut),
      h('p', { class: 'muted', style: 'font-size:12.5px;margin-top:10px' }, 'Les plans restent disponibles hors connexion dans les deux cas.')], [{ label: 'Fermer' }]);
    return;
  }
  if (IS_STANDALONE()) return toast('Déjà installée — vous êtes dans l\'application');
  if (installEvt) { installEvt.prompt(); const r = await installEvt.userChoice.catch(() => null); installEvt = null; if (r && r.outcome === 'accepted') toast('Installation en cours…'); return; }
  const P_ = t => h('p', { style: 'font-size:14px;line-height:1.45' }, t);
  sheet('Installer l\'application', [
    IS_IOS ? P_('iPhone / iPad : dans Safari, bouton Partager › « Sur l\'écran d\'accueil ».')
      : /Android/i.test(navigator.userAgent) ? P_('Android : dans Chrome, menu ⋮ › « Installer l\'application » (pas « Ajouter à l\'écran d\'accueil »). L\'appli s\'ouvre alors en plein écran, sans la barre de Chrome. Si une ancienne icône existe, supprimez-la d\'abord.')
      : P_('PC : dans Chrome ou Edge, cliquez sur l\'icône d\'installation à droite de la barre d\'adresse (écran avec une flèche), ou menu ⋮ › « Caster, enregistrer et partager » › « Installer la page en tant qu\'application ». Aucun droit administrateur n\'est nécessaire : l\'appli s\'installe dans votre session, avec une icône dans le menu Démarrer et la barre des tâches.'),
    P_('Les plans restent disponibles hors connexion une fois installée.')], [{ label: 'Fermer' }]);
}

/* --- version Conduc (collègues conducteurs de travaux : toutes les fonctions, accès par lien) --- */
const CD = window.CONDUC ? (() => {
  try { const k = new URLSearchParams(location.search).get('k'); if (k) { const c = JSON.parse(decodeURIComponent(escape(atob(k.replace(/-/g, '+').replace(/_/g, '/'))))); if (c && c.o && c.r && c.t && c.p) { localStorage.setItem('cdcfg', JSON.stringify(c)); return c; } } } catch (e) { console.warn('lien', e); }
  try { return JSON.parse(localStorage.getItem('cdcfg')) || null; } catch { return null; }
})() : null;
if (window.CONDUC && !IS_IOS && !document.querySelector('link[rel=manifest]')) { const l = document.createElement('link'); l.rel = 'manifest'; l.href = 'conduc.webmanifest'; document.head.append(l); }

/* --- version Compagnon (lecture seule : plans + mesure) --- */
const CP = window.COMPAGNON ? (() => {
  try { const k = new URLSearchParams(location.search).get('k'); if (k) { const c = JSON.parse(decodeURIComponent(escape(atob(k.replace(/-/g, '+').replace(/_/g, '/'))))); if (c && c.o && c.r && c.t && c.f) { localStorage.setItem('cpcfg', JSON.stringify(c)); return c; } } } catch (e) { console.warn('lien', e); }
  try { return JSON.parse(localStorage.getItem('cpcfg')) || null; } catch { return null; }
})() : null;
const pdfjs = window.pdfjsLib || window['pdfjs-dist/build/pdf'];
pdfjs.GlobalWorkerOptions.workerSrc = 'vendor/pdf.worker.min.js';

/* ---------- utilitaires ---------- */
const $ = (s, r = document) => r.querySelector(s);
function h(tag, attrs, ...kids) {
  const e = document.createElement(tag);
  if (attrs) for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k === 'style') e.style.cssText = v;
    else if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2), v);
    else if (typeof v !== 'string' && k in e) e[k] = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat(3)) { if (c == null || c === false) continue; e.append(c.nodeType ? c : document.createTextNode(String(c))); }
  return e;
}
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const now = () => Date.now();
const fmtDate = t => t ? new Date(t).toLocaleDateString('fr-FR') : '';
const fmtDT = t => t ? new Date(t).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' }) : '';
const fmtEur = n => (Number(n) || 0).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
const fmtM = m => (m >= 100 ? m.toFixed(1) : m.toFixed(2)).replace('.', ',') + ' m';
const fmtMM = m => Math.round(m * 1000).toLocaleString('fr-FR').replace(/\u202f|\u00a0/g, ' ') + ' mm'; // plans de détail
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const isDesktop = () => matchMedia('(pointer:fine)').matches && innerWidth >= 900;
let toastT;
function toast(msg, ms = 2600) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), ms); }
const STATUS = { ouverte: 'Ouverte', levee: 'Levée', verifiee: 'Vérifiée' };
const TYPES = { afaire: 'À faire', reprendre: 'À reprendre', nc: 'Non-conformité', reserve: 'Réserve', info: 'Info / à vérifier', securite: 'Sécurité', qualite: 'Observation' };
const NATURES = [['afaire', 'À faire'], ['reprendre', 'À reprendre'], ['nc', 'Non-conformité'], ['reserve', 'Réserve'], ['info', 'Info / à vérifier'], ['securite', 'Sécurité']];
const COLORS = ['#d63031', '#0984e3', '#00a37a', '#e67e22', '#6c5ce7', '#e84393', '#2d3436'];


/* ---------- icônes (traits, style Lucide) ---------- */
const ICONS = {
  split: '<rect x="3" y="4" width="7.5" height="16" rx="1"/><rect x="13.5" y="4" width="7.5" height="16" rx="1"/>',
  theme: '<circle cx="12" cy="12" r="9"/><path d="M12 3v18M12 7.5h7.8M12 12h9M12 16.5h7.8"/>',
  undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>', grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  cloud: '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>', settings: '<path d="M21 4h-7M10 4H3M21 12h-9M8 12H3M21 20h-5M12 20H3M14 2v4M8 10v4M16 18v4"/>',
  hardhat: '<path d="M2 18a1 1 0 0 0 1 1h18a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1H3a1 1 0 0 0-1 1z"/><path d="M10 10V5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v5"/><path d="M4 15v-3a6 6 0 0 1 6-6M14 6a6 6 0 0 1 6 6v3"/>',
  briefcase: '<path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/><rect width="20" height="14" x="2" y="6" rx="2"/>',
  check: '<path d="M20 6 9 17l-5-5"/>', download: '<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/>',
  chain: '<path d="M3 18h18M3 14v8M12 14v8M21 14v8M3 6h7M14 6h7"/><circle cx="12" cy="6" r="2"/>', ortho: '<path d="M5 3v16h16"/><path d="M5 13h6v6"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h10"/>', 'chev-down': '<path d="m6 9 6 6 6-6"/>', chev: '<path d="m9 6 6 6-6 6"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', fit: '<path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3"/>',
  hand: '<path d="M18 11V6a2 2 0 0 0-4 0v5M14 10V4a2 2 0 0 0-4 0v6M10 10.5V6a2 2 0 0 0-4 0v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/>',
  ruler: '<path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z"/><path d="m14.5 12.5 2-2M11.5 9.5l2-2M8.5 6.5l2-2M17.5 15.5l2-2"/>',
  pin: '<path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12Z"/><circle cx="12" cy="10" r="2.5"/>',
  alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4M12 17h.01"/>',
  list: '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2M12 11h4M12 16h4M8 11h.01M8 16h.01"/>',
  folder: '<path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z"/>',
  building: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  scale: '<path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1ZM2 16l3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1ZM7 21h10M12 3v18M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/>',
  layers: '<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65M22 12.65l-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>',
  target: '<circle cx="12" cy="12" r="10"/><path d="M22 12h-4M6 12H2M12 6V2M12 22v-4"/>',
  file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4M10 13h4M10 17h4"/>',
  sync: '<path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>', upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
  camera: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3Z"/><circle cx="12" cy="13" r="3"/>',
  magnet: '<path d="m6 15-4-4 6.75-6.77a7.79 7.79 0 0 1 11 11L13 22l-4-4 6.39-6.36a2.14 2.14 0 0 0-3-3L6 15M5 8l4 4M12 15l4 4"/>',
  trash: '<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>', up: '<path d="m18 15-6-6-6 6"/>',
  share: '<path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8M16 6l-4-4-4 4M12 2v13"/>', download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
  locate: '<path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12Z"/><circle cx="12" cy="10" r="2.5"/>', pen: '<path d="M12 20h9M16.38 3.62a1 1 0 0 1 3 3L7.37 18.64a2 2 0 0 1-.86.5l-2.87.84a.5.5 0 0 1-.62-.62l.84-2.87a2 2 0 0 1 .5-.86Z"/>'
};
const ic = (n, cls = '') => { const w = document.createElement('span'); w.style.display = 'contents'; w.innerHTML = `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ''}</svg>`; return w.firstChild; };
function applyIcons(root = document) { root.querySelectorAll('[data-ic]').forEach(el => { if (!el.querySelector('svg')) el.prepend(ic(el.dataset.ic)); }); }

/* ---------- IndexedDB ---------- */
const DB = {
  db: null,
  open() { return new Promise((res, rej) => { const r = indexedDB.open(window.COMPAGNON ? 'plans-chantier-cp' : window.CONDUC ? 'plans-chantier-conduc' : 'plans-chantier', 1); r.onupgradeneeded = () => { const d = r.result; d.createObjectStore('kv'); d.createObjectStore('blobs'); }; r.onsuccess = () => { this.db = r.result; res(); }; r.onerror = () => rej(r.error); }); },
  tx(st, mode, fn) { return new Promise((res, rej) => { const t = this.db.transaction(st, mode); const rq = fn(t.objectStore(st)); t.oncomplete = () => res(rq && rq.result); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error); }); },
  get(st, k) { return this.tx(st, 'readonly', s => s.get(k)); },
  put(st, k, v) { return this.tx(st, 'readwrite', s => s.put(v, k)); },
  del(st, k) { return this.tx(st, 'readwrite', s => s.delete(k)); },
  keys(st) { return this.tx(st, 'readonly', s => s.getAllKeys()); }
};
const urlCache = new Map();
async function blobUrl(id) { if (!id) return null; if (urlCache.has(id)) return urlCache.get(id); const b = await DB.get('blobs', id); if (!b) return null; const u = URL.createObjectURL(b); urlCache.set(id, u); return u; }

/* ---------- données ---------- */
const COLL = ['levels', 'lots', 'sts', 'bareme', 'plans', 'pins', 'obs', 'phases', 'vecph', 'mqi', 'mqm', 'mqx'];
let META = null, P = null, PENDING = [];
const dataListeners = new Set();
function emitData() { for (const f of [...dataListeners]) try { f(); } catch (e) { console.error(e); } }

function newProject(name) {
  const t = now();
  const p = { id: uid(), info: { name, u: t }, del: {} };
  COLL.forEach(c => p[c] = []);
  ['SS1', 'RDC', 'R+1', 'R+2', 'R+3', 'R+4', 'R+5'].forEach((n, i) => p.levels.push({ id: uid(), name: n, ord: i, u: t }));
  [['Architecte', '#8A8F99'], ['Gros œuvre', '#7f8c8d'], ['CVC', '#0984e3'], ['Plomberie', '#00a37a'], ['Électricité', '#e67e22']]
    .forEach(([n, c], i) => p.lots.push({ id: uid(), name: n, color: c, ord: i, u: t }));
  ['Absence de port des EPI', 'Protection collective déposée / garde-corps manquant', 'Trémie non protégée', 'Échafaudage non conforme',
    'Travail en hauteur sans protection', 'Zone non balisée / non sécurisée', 'Stockage dangereux / encombrement', 'Défaut de nettoyage / déchets non évacués']
    .forEach((l, i) => p.bareme.push({ id: uid(), label: l, amount: 0, ref: '', ord: i, u: t }));
  return p;
}
let saveT = null;
function commit() { clearTimeout(saveT); saveT = setTimeout(async () => { await DB.put('kv', 'proj:' + P.id, P); scheduleSync(); }, 250); }
async function flush() { clearTimeout(saveT); await DB.put('kv', 'proj:' + P.id, P); }
/* Superplans personnels : un repère ou une forme n'est visible que de son auteur (même nom sur tous ses appareils).
   Les compagnons reçoivent ceux du conducteur qui gère la publication (P.pub.pinsBy). Sans auteur (repères d'avant la v2.15) : visibles de tous. */
const meKey = () => { const n = noAcc((META.author && META.author.name) || '').trim(); if (n) return n; if (!META.did) { META.did = uid(); saveMeta(); } return 'dev:' + META.did; };
const pinMine = pin => !!CP || !pin.by || pin.by === meKey();
const myPins = () => ((P && P.pins) || []).filter(pinMine);
const pubPins = () => (P.pins || []).filter(p => !p.by || p.by === (P.pub && P.pub.pinsBy));
function retagPins(oldKey) { const k = meKey(); if (!P || CP || oldKey === k) return; for (const p of [...(P.pins || [])]) if (p.by === oldKey) upsert('pins', { ...p, by: k }); if (P.pub && P.pub.pinsBy === oldKey) { P.pub.pinsBy = k; P.pub.u = now(); commit(); } requestDraw(); }
function claimPins() { if (CP || CD || !P || !P.pub || P.pub.pins === false || P.pub.pinsBy) return; P.pub.pinsBy = meKey(); P.pub.u = now(); commit(); } // version PC : ses superplans sont ceux que reçoivent les compagnons
function upsert(c, item) { item.u = now(); const a = P[c]; const i = a.findIndex(x => x.id === item.id); if (i >= 0) a[i] = item; else a.push(item); commit(); }
function removeItem(c, id) { P[c] = P[c].filter(x => x.id !== id); P.del[id] = now(); commit(); }
function touchInfo() { P.info.u = now(); commit(); }
const saveMeta = () => DB.put('kv', 'meta', META);
const byOrd = (a, b) => (a.ord ?? 0) - (b.ord ?? 0);
const levels = () => [...P.levels].sort(byOrd);
const lots = () => [...P.lots].sort(byOrd);
const levelById = id => P.levels.find(x => x.id === id);
const lotById = id => P.lots.find(x => x.id === id);
const stById = id => P.sts.find(x => x.id === id);
const barById = id => P.bareme.find(x => x.id === id);
const isDetLot = id => !!(lotById(id) || {}).detail;
// un plan de détail vaut pour tous les niveaux : sa planche est la même quel que soit le niveau affiché
const activePlan = (lotId, levelId) => P.plans.filter(p => p.lotId === lotId && (p.levelId === levelId || isDetLot(lotId)) && !p.archived).sort((a, b) => (b.at || 0) - (a.at || 0))[0] || null;
const basePlan = (lotId, levelId) => activePlan(lotId, levelId) || lots().filter(l => !l.detail).map(l => activePlan(l.id, levelId)).find(Boolean) || null;
const onDetail = () => isDetLot(V.lotId) && !!activePlan(V.lotId);
// lot d'étage vers lequel revenir en quittant les détails
function planLot(levelId) { const b = lotById(V.backLot); if (b && !b.detail) return b.id; const c = shownLots().filter(l => !l.detail); return (c.find(l => activePlan(l.id, levelId)) || c[0] || {}).id; }
function leaveDetail(levelId) { if (!isDetLot(V.lotId)) return false; const b = planLot(levelId); if (!b) return false; V.lotId = b; META.lastLot = b; saveMeta(); V.pages = []; return true; }
const FINGER_OFF = 85; // ≈ 1,5 cm au-dessus du doigt (iPhone)
const isCal = p => !!(p && p.ref && p.ppm > 0);
const toWorld = (pl, pt) => ({ X: (pt.x - pl.ref.x) / pl.ppm, Y: (pt.y - pl.ref.y) / pl.ppm });
const toPlanPt = (pl, W) => ({ x: pl.ref.x + W.X * pl.ppm, y: pl.ref.y + W.Y * pl.ppm });
async function addPending(id) { if (!PENDING.find(x => x.id === id)) { PENDING.push({ pid: P.id, id }); await DB.put('kv', 'pending', PENDING); } }
async function storeBlob(blob) { const id = uid(); await DB.put('blobs', id, blob); await addPending(id); return id; }

/* ---------- PDF ---------- */
const pdfCache = new Map();
function getPdf(blobId) {
  if (pdfCache.has(blobId)) { const pr = pdfCache.get(blobId); pdfCache.delete(blobId); pdfCache.set(blobId, pr); return pr; }
  const pr = (async () => {
    const blob = await DB.get('blobs', blobId);
    if (!blob) { const e = new Error('missing'); e.missing = true; throw e; }
    const data = new Uint8Array(await blob.arrayBuffer());
    return pdfjs.getDocument({ data, isEvalSupported: false }).promise;
  })();
  pdfCache.set(blobId, pr);
  pr.catch(() => pdfCache.delete(blobId));
  while (pdfCache.size > 4) { const [k, old] = pdfCache.entries().next().value; pdfCache.delete(k); setTimeout(() => old.then(d => d.destroy()).catch(() => { }), 4000); }
  return pr;
}
async function getPage(plan) { const d = await getPdf(plan.blobId); return d.getPage(plan.page); }

/* ================= VISIONNEUSE ================= */
const DEFK = 100 / (1000 / 100 * 72 / 25.4); // cm par point pour un plan supposé au 1:100
const BASEW = 1800, BASEAREA = 3.2e6, MAXDET = 9e6;
const V = { cv: null, ctx: null, W: 0, H: 0, dpr: 1, s: 0.1, tx: 0, ty: 0, lotId: null, pages: [], mode: 'nav', bmps: new Map(),
  details: [], detailT: null, snapOn: true, pinShape: localStorage.getItem('pshape') || 'point', rdraft: null, chain: localStorage.getItem('mchain') === '1', ortho: localStorage.getItem('mortho') === '1', snapMark: null, loupe: null, drag: null, detailGen: 0, detTask: null, measures: [], cur: null, mtype: 'len', cal: null, hl: null,
  filters: { status: 'open', type: '', st: '', level: '', lot: '' }, bounds: null };

function initViewer() {
  V.cv = $('#cv'); V.ctx = V.cv.getContext('2d');
  const ro = new ResizeObserver(() => { if (V.split) placeSplit(); resize(); }); ro.observe($('#vp')); addEventListener('resize', () => { if (V.split) placeSplit(); });
  resize();
  setupGestures();
}
function resize() {
  const r = $('#vp').getBoundingClientRect(); const ow = V.W, oh = V.H;
  V.dpr = Math.min(window.devicePixelRatio || 1, 3); V.W = r.width; V.H = r.height;
  V.cv.width = Math.round(V.W * V.dpr); V.cv.height = Math.round(V.H * V.dpr);
  if (ow && oh) { V.tx += (V.W - ow) / 2; V.ty += (V.H - oh) / 2; }
  viewChanged();
}
function gestureStart() { if (!V.busy) { V.busy = true; V.detailGen++; if (V.detTask) { try { V.detTask.cancel(); } catch { } V.detTask = null; } } }
function gestureEnd() { V.busy = false; requestDraw(); scheduleDetail(); }
function viewChanged() { V.detailGen++; if (V.detTask) { try { V.detTask.cancel(); } catch { } V.detTask = null; } requestDraw(); scheduleDetail(); if (V.mode === 'mesure' || V.mode === 'calage' || V.mode === 'ping' || V.mode === 'metre') { clearTimeout(V.snapT); V.snapT = setTimeout(prepareSnap, 400); } }

function relayout(keep = true) {
  const anchor = keep && V.pages.length ? centerAnchor() : null;
  if (!levelById(V.levelId)) V.levelId = defaultLevel();
  const lv = levels().filter(L => L.id === V.levelId); const pages = []; let y = 0; const sizes = []; // un seul niveau affiché à la fois
  for (const L of lv) { const pl = basePlan(V.lotId, L.id); if (pl) { const k = isCal(pl) ? 100 / pl.ppm : DEFK; sizes.push([pl.w * k, pl.h * k]); } }
  const defW = sizes.length ? Math.max(...sizes.map(s => s[0])) : 4000, defH = sizes.length ? Math.max(...sizes.map(s => s[1])) : 2800;
  const GAP = Math.max(300, defH * 0.1);
  for (const L of lv) {
    const pl = basePlan(V.lotId, L.id); let pg;
    if (pl) { const cal = isCal(pl); const k = cal ? 100 / pl.ppm : DEFK; const w = pl.w * k, hh = pl.h * k; pg = { level: L, plan: pl, k, w, h: hh, x: cal ? -pl.ref.x * k : -w / 2, y };
      // zone dessinée (coordonnées chantier, par niveau) : sert au cadrage, la feuille entière reste affichée
      const z = cal && !isDet(pl) && L.zone; if (z) { const x0 = Math.max(z.X0 * 100, pg.x), x1 = Math.min(z.X1 * 100, pg.x + w), oy = y + pl.ref.y * k, y0 = Math.max(oy + z.Y0 * 100, y), y1 = Math.min(oy + z.Y1 * 100, y + hh);
        if (x1 - x0 > (z.X1 - z.X0) * 30 && y1 - y0 > (z.Y1 - z.Y0) * 30) pg.zone = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }; } }
    else pg = { level: L, plan: null, k: 1, w: defW, h: defH * 0.35, x: -defW / 2, y };
    pages.push(pg); y += pg.h + GAP;
  }
  V.pages = pages; V.details = []; V.detailGen++; V.gap = 0;
  const xs = pages.map(p => p.x), xe = pages.map(p => p.x + p.w);
  V.bounds = { x0: Math.min(...xs, 0), x1: Math.max(...xe, 1), y0: 0, y1: Math.max(y, 1) };
  // libère les bitmaps inutiles
  const keepIds = new Set([...pages.filter(p => p.plan).map(p => p.plan.id), ...neighborPlans().map(p => p.id)]); { const o = supPlan(); if (o) keepIds.add(o.id); const o2 = splitPlan(); if (o2) keepIds.add(o2.id); }
  if (V.bmps.size > 16) for (const [id, b] of V.bmps) { if (!keepIds.has(id)) { if (b.cv) b.cv.width = 0; V.bmps.delete(id); } if (V.bmps.size <= 10) break; }
  $('#empty').hidden = P.plans.some(p => !p.archived);
  if (anchor) restoreAnchor(anchor); else fitView();
  claimPins(); renderLots(); renderPhaseBtn(); renderVecBtn(); renderSupBar(); renderSplitBar(); renderBackBtn(); lastLvl = null; viewChanged(); renderBases();
}
function scrRect(x, y, w, hh) { return { x: x * V.s + V.tx, y: y * V.s + V.ty, w: w * V.s, h: hh * V.s }; }
const scr = pg => scrRect(pg.x, pg.y, pg.w, pg.h);
const toLayout = (sx, sy) => ({ u: (sx - V.tx) / V.s, v: (sy - V.ty) / V.s });
function pageAt(sx, sy) { const { u, v } = toLayout(sx, sy); return V.pages.find(p => u >= p.x && u <= p.x + p.w && v >= p.y && v <= p.y + p.h) || null; }
function nearestPage(v) { let best = null, bd = Infinity; for (const p of V.pages) { const d = v < p.y ? p.y - v : v > p.y + p.h ? v - p.y - p.h : 0; if (d < bd) { bd = d; best = p; } } return best; }
const scrToPt = (pg, sx, sy) => { const { u, v } = toLayout(sx, sy); return { x: (u - pg.x) / pg.k, y: (v - pg.y) / pg.k }; };
const ptToScr = (pg, pt) => ({ x: (pg.x + pt.x * pg.k) * V.s + V.tx, y: (pg.y + pt.y * pg.k) * V.s + V.ty });
function centerPage() { const { v } = toLayout(V.W / 2, V.H / 2); return nearestPage(v); }
function centerAnchor() {
  const { u, v } = toLayout(V.W / 2, V.H / 2); const pg = nearestPage(v); if (!pg) return null;
  const a = { levelId: pg.level.id, s: V.s, fx: clamp((u - pg.x) / pg.w, -0.5, 1.5), fy: clamp((v - pg.y) / pg.h, -0.5, 1.5) };
  if (pg.plan && isCal(pg.plan)) a.W = toWorld(pg.plan, { x: (u - pg.x) / pg.k, y: (v - pg.y) / pg.k });
  return a;
}
function restoreAnchor(a) {
  const pg = V.pages.find(p => p.level.id === a.levelId); if (!pg) return fitView();
  let u, v;
  if (a.W && pg.plan && isCal(pg.plan)) { const pt = toPlanPt(pg.plan, a.W); u = pg.x + pt.x * pg.k; v = pg.y + pt.y * pg.k; }
  else { u = pg.x + a.fx * pg.w; v = pg.y + a.fy * pg.h; }
  V.s = a.s; V.tx = V.W / 2 - u * V.s; V.ty = V.H / 2 - v * V.s; clampView();
}
function fitTarget(pg) {
  pg = pg || V.pages.find(p => p.plan) || V.pages[0]; if (!pg || !V.W) return null;
  const f = curPhase(), pr = f ? phRects(f, pg) : []; const z = pr.length ? pr.reduce((a, q) => { const x0 = Math.min(a.x, q.x), y0 = Math.min(a.y, q.y); return { x: x0, y: y0, w: Math.max(a.x + a.w, q.x + q.w) - x0, h: Math.max(a.y + a.h, q.y + q.h) - y0 }; }) : pg.zone || pg; const side = P && P.plans.some(p => !p.archived) && !(pg.plan && isDet(pg.plan)) ? 62 : 0; // le rail des niveaux ne masque pas le plan
  const aw = Math.max(120, V.W - side), s = Math.min(aw * 0.96 / z.w, (V.H - 36) / z.h);
  return { s, tx: aw / 2 - (z.x + z.w / 2) * s, ty: V.H / 2 - (z.y + z.h / 2) * s };
}
function fitView(pg, anim) { const t = fitTarget(pg); if (!t) return; if (anim) animateTo(t.s, t.tx, t.ty); else { V.s = t.s; V.tx = t.tx; V.ty = t.ty; clampView(); } }
function defaultLevel() {
  const lv = levels(); const last = META.lastLevel && lv.find(L => L.id === META.lastLevel);
  return (last || lv.find(L => basePlan(V.lotId, L.id)) || lv[0] || {}).id;
}
function neighborPlans() { // niveaux voisins préchargés pour un changement de niveau instantané
  const lv = levels(), i = lv.findIndex(L => L.id === V.levelId); return [lv[i - 1], lv[i + 1]].filter(Boolean).map(L => basePlan(V.lotId, L.id)).filter(Boolean);
}
function gotoLevel(levelId, fit) {
  if (!levelById(levelId)) return;
  const a = fit || !V.pages.length ? null : centerAnchor();
  if (levelId !== V.levelId) { snapFade(); V.levelId = levelId; META.lastLevel = levelId; saveMeta(); }
  relayout(false); // cadrage d'ensemble…
  const pg = V.pages[0];
  if (a && pg && pg.plan) { a.levelId = levelId; restoreAnchor(a); viewChanged(); } // …ou même zone et même zoom qu'au niveau précédent
}
function stepLevel(d) { if (onDetail()) return; const lv = levels(), i = lv.findIndex(L => L.id === V.levelId); const L = lv[i + d]; if (L) gotoLevel(L.id); }
/* --- transitions : glissement entre niveaux, zoom progressif --- */
const REDUCED = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
let viewAnim = null;
function stopViewAnim() { if (viewAnim) { cancelAnimationFrame(viewAnim.raf); viewAnim = null; V.busy = false; } }
function runAnim(ms, frame, done) {
  stopViewAnim(); if (V.stopInert) V.stopInert();
  if (REDUCED() || !V.W || ms <= 0) { frame(1); done(); return; }
  const T0 = performance.now(); gestureStart();
  const step = t => { const p = Math.min(1, (t - T0) / ms); frame(1 - Math.pow(1 - p, 3)); requestDraw(); if (p < 1) viewAnim.raf = requestAnimationFrame(step); else { viewAnim = null; V.busy = false; done(); } };
  viewAnim = { raf: requestAnimationFrame(step) };
}
function animateTo(s, tx, ty, ms) {
  const o = { s: V.s, tx: V.tx, ty: V.ty }; V.s = s; V.tx = tx; V.ty = ty; clampView(); const t = { s: V.s, tx: V.tx, ty: V.ty }; Object.assign(V, o);
  const c0 = toLayout(V.W / 2, V.H / 2), c1 = { u: (V.W / 2 - t.tx) / t.s, v: (V.H / 2 - t.ty) / t.s }, s0 = V.s;
  if (ms == null) ms = clamp(240 + Math.hypot(c1.u - c0.u, c1.v - c0.v) * Math.min(s0, t.s) / 12, 260, 520);
  runAnim(ms, e => { const sc = s0 * Math.pow(t.s / s0, e); V.s = sc; V.tx = V.W / 2 - (c0.u + (c1.u - c0.u) * e) * sc; V.ty = V.H / 2 - (c0.v + (c1.v - c0.v) * e) * sc; },
    () => { V.s = t.s; V.tx = t.tx; V.ty = t.ty; viewChanged(); });
}
function animateZoom(f, sx, sy, ms = 240) {
  const { u, v } = toLayout(sx, sy); const [mn, mx] = sLimits(); const s0 = V.s, s1 = clamp(V.s * f, mn, mx);
  runAnim(ms, e => { V.s = s0 * Math.pow(s1 / s0, e); V.tx = sx - u * V.s; V.ty = sy - v * V.s; }, () => { clampView(); viewChanged(); });
}
function sLimits() { const b = V.bounds || { x0: 0, x1: 1000, y0: 0, y1: 1000 }; return [Math.min(V.W / (b.x1 - b.x0), V.H / (b.y1 - b.y0)) * 0.6, 60]; }
function clampView() {
  const b = V.bounds; if (!b) return; const [mn, mx] = sLimits(); V.s = clamp(V.s, mn, mx);
  V.tx = clamp(V.tx, V.W / 2 - b.x1 * V.s, V.W / 2 - b.x0 * V.s);
  V.ty = clamp(V.ty, V.H / 2 - b.y1 * V.s, V.H / 2 - b.y0 * V.s);
}
function zoomAt(f, sx, sy) { const { u, v } = toLayout(sx, sy); const [mn, mx] = sLimits(); V.s = clamp(V.s * f, mn, mx); V.tx = sx - u * V.s; V.ty = sy - v * V.s; clampView(); viewChanged(); }

/* --- rendu --- */
let drawQ = false;
function requestDraw() { if (!drawQ) { drawQ = true; requestAnimationFrame(draw); } }
function draw() {
  drawQ = false; const c = V.ctx; if (!c || !P) return;
  c.setTransform(V.dpr, 0, 0, V.dpr, 0, 0);
  c.fillStyle = BOARD; c.fillRect(0, 0, V.W, V.H);
  c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
  const lot = lotById(V.lotId);
  for (const pg of V.pages) {
    const r = scr(pg);
    if (r.x > V.W || r.y > V.H + 40 || r.x + r.w < 0 || r.y + r.h < -40) continue;
    if (pg.plan) {
      const full = r.x <= 0 && r.y <= 0 && r.x + r.w >= V.W && r.y + r.h >= V.H; // la feuille couvre l'écran : ni ombre ni arrondi à dessiner
      const rad = 0; // feuille à angle droit, sans ombre : un filet la délimite
      if (!full) { c.save(); roundRect(c, r.x, r.y, r.w, r.h, rad); c.clip(); }
      c.fillStyle = '#fff'; c.fillRect(r.x, r.y, r.w, r.h);
      const b = V.bmps.get(pg.plan.id); const vb = !!pg.plan.vec;
      if (b && b.cv) c.drawImage(b.cv, r.x, r.y, r.w, r.h);
      else { c.fillStyle = '#59635F'; c.font = '14px ' + FS; c.textAlign = 'center'; c.fillText(b && b.err === 'missing' ? 'Plan en cours de téléchargement…' : 'Chargement…', r.x + r.w / 2, r.y + Math.min(r.h / 2, 60)); c.textAlign = 'left'; }
      for (const d of V.details) if (d.planId === pg.plan.id) { const q = scrRect(d.x, d.y, d.w, d.h); c.drawImage(d.cv, q.x, q.y, q.w, q.h); }
      if (vb) { c.save(); c.beginPath(); c.rect(r.x, r.y, r.w, r.h); c.clip(); c.globalCompositeOperation = 'saturation'; c.fillStyle = '#808080'; c.fillRect(r.x, r.y, r.w, r.h);
        c.globalCompositeOperation = 'source-over'; c.fillStyle = 'rgba(255,255,255,.66)'; c.fillRect(r.x, r.y, r.w, r.h); c.restore(); } // fond architecte grisé
      drawPhases(c, pg, r); if (vb) drawVec(c, pg, r);
      if (!full) { c.restore(); c.strokeStyle = '#87938B'; c.lineWidth = 1; roundRect(c, r.x + .5, r.y + .5, r.w - 1, r.h - 1, rad); c.stroke(); }
    } else {
      c.setLineDash([6, 6]); c.strokeStyle = '#87938B'; c.strokeRect(r.x, r.y, r.w, r.h); c.setLineDash([]);
      c.fillStyle = '#59635F'; c.font = '14px ' + FS; c.textAlign = 'center';
      c.fillText(`Pas de plan ${lot ? lot.name : ''} au ${pg.level.name}`, r.x + r.w / 2, r.y + r.h / 2); c.textAlign = 'left';
    }
    // bandeau niveau
    const under = pg.plan && pg.plan.lotId !== V.lotId; const uncal = pg.plan && !isCal(pg.plan);
    const sub = !pg.plan ? '' : under ? 'fond ' + (lotById(pg.plan.lotId)?.name || '') : 'ind. ' + (pg.plan.indice || '?') + (uncal ? '  ·  non calé' : '');
    c.font = '700 13px ' + FC; const t1 = pg.plan && isDet(pg.plan) ? pg.plan.lv || 'Tous niveaux' : pg.level.name, w1 = c.measureText(t1).width; c.font = '500 12px ' + FS; const w2 = sub ? c.measureText(sub).width + 8 : 0;
    const bx = Math.max(r.x, 6), by = (V.gap || 0) * V.s >= 30 ? r.y - 25 : r.y + 5;
    if (by > -30 && by < V.H) { const bg = uncal ? '#fff' : (lot && lot.color) || INK, fg = uncal ? INK : fgOn(bg);
      c.fillStyle = bg; c.fillRect(bx, by, w1 + w2 + 16, 20); if (uncal) { c.setLineDash([4, 3]); c.lineWidth = 1.5; c.strokeStyle = INK; c.strokeRect(bx + .75, by + .75, w1 + w2 + 14.5, 18.5); c.setLineDash([]); } c.fillStyle = fg; c.font = '700 13px ' + FC; c.fillText(t1, bx + 8, by + 14.5);
      if (sub) { c.font = '500 12px ' + FS; c.fillText(sub, bx + 16 + w1, by + 14.5); } }
  }
  drawSup(c); drawFiles(c); drawElvMark(c);
  const mq = V.mode === 'metre' && window.MQ; if (!(mq && MQ.S.hideApp)) { drawMeasures(c); drawPins(c); drawObs(c); } if (mq) MQ.draw(c); drawCal(c); drawSnapAndLoupe(c);
  if (V.splitCur && V.splitCur.on === 'main' && V.split) drawCross(c, V.splitCur.x, V.splitCur.y);
  drawSplit(); updateLevelIndicator(); renderFoot();
  // fondu au changement de lot : l'ancienne vue s'efface dès que le nouveau plan est prêt
  if (V.fade) { const f = V.fade, t = performance.now();
    if (!f.t0) { const cp = centerPage(), b = cp && cp.plan && V.bmps.get(cp.plan.id); if (!cp || !cp.plan || (b && (b.cv || b.err)) || t - f.hold > 700) f.t0 = t; }
    const a = f.t0 ? 1 - (t - f.t0) / 200 : 1;
    if (a <= 0) { f.cv.width = 0; V.fade = null; } else { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = a; c.drawImage(f.cv, 0, 0); c.restore(); requestDraw(); } }
}


/* ================= SUPERPOSITION DE DEUX PLANS =================
   V.sup = { lotId, levelId (null : même niveau que le plan affiché), op (opacité 0..1), tint (plan superposé coloré en rouge) }
   Le plan superposé est posé dans le repère du chantier : les deux plans doivent être calés. */
const supPlan = () => { const s = V.sup; if (!s || !P) return null; const pl = activePlan(s.lotId, s.levelId || V.levelId); return pl && isCal(pl) && !isDet(pl) ? pl : null; };
function supPage() {
  const pg = V.pages[0], o = supPlan(); if (!o || !pg || !pg.plan || !isCal(pg.plan) || isDet(pg.plan) || o.id === pg.plan.id) return null;
  const k = 100 / o.ppm; return { level: pg.level, plan: o, k, w: o.w * k, h: o.h * k, x: -o.ref.x * k, y: pg.y + pg.plan.ref.y * pg.k - o.ref.y * k, sup: true };
}
let supCv = null;
function drawSup(c) {
  const sp = supPage(); if (!sp) return; const s = V.sup, r = scr(sp), base = scr(V.pages[0]); if (!(s.op > 0) || r.x > V.W || r.y > V.H || r.x + r.w < 0 || r.y + r.h < 0) return;
  const b = V.bmps.get(sp.plan.id), paint = cx => { if (b && b.cv) cx.drawImage(b.cv, r.x, r.y, r.w, r.h); for (const d of V.details) if (d.planId === sp.plan.id) { const q = scrRect(d.x, d.y, d.w, d.h); cx.drawImage(d.cv, q.x, q.y, q.w, q.h); } };
  c.save(); c.beginPath(); c.rect(base.x, base.y, base.w, base.h); c.clip(); c.globalAlpha = s.op;
  if (sp.plan.vec) drawVec(c, sp, r); // réseaux vectorisés : seuls les organes se superposent, pas leur fond
  else if (b && b.cv) { c.globalCompositeOperation = 'multiply'; // le blanc de la feuille superposée ne masque pas le plan du dessous
    if (s.tint) { const w = Math.round(V.W * V.dpr), hh = Math.round(V.H * V.dpr); if (!supCv) supCv = document.createElement('canvas'); if (supCv.width !== w || supCv.height !== hh) { supCv.width = w; supCv.height = hh; }
      const cx = supCv.getContext('2d'); cx.setTransform(V.dpr, 0, 0, V.dpr, 0, 0); cx.globalCompositeOperation = 'source-over'; cx.fillStyle = '#fff'; cx.fillRect(0, 0, V.W, V.H); cx.imageSmoothingQuality = 'high'; paint(cx);
      cx.globalCompositeOperation = 'lighten'; cx.fillStyle = '#E03131'; cx.fillRect(0, 0, V.W, V.H); c.drawImage(supCv, 0, 0, V.W, V.H); }
    else paint(c); }
  c.restore();
}
function setSup(v) { V.sup = v; if (!v && supCv) { supCv.width = 0; supCv = null; } renderSupBar(); renderBases(); viewChanged(); }
function renderSupBar() {
  const vp = $('#vp'); if (!vp) return; let bar = $('#supBar'); const s = V.sup, btn = $('#bSup'); if (btn) btn.classList.toggle('on', !!s);
  if (!s || !P) { if (bar) bar.remove(); return; }
  if (!bar) { bar = h('div', { id: 'supBar' }); for (const ev of ['pointerdown', 'pointermove', 'wheel', 'touchstart', 'touchmove', 'mousedown', 'dblclick']) bar.addEventListener(ev, e => e.stopPropagation()); vp.append(bar); }
  const o = supPlan(), pg = V.pages[0], lot = lotById(s.lotId), same = !s.levelId || s.levelId === V.levelId;
  const why = !pg || !pg.plan ? 'pas de plan affiché' : isDet(pg.plan) ? 'pas sur une feuille de détail' : !isCal(pg.plan) ? 'le plan affiché n’est pas calé' : !o ? `pas de plan calé au ${(levelById(s.levelId || V.levelId) || {}).name || ''}` : o.id === pg.plan.id ? 'c’est le plan affiché' : '';
  const rng = h('input', { type: 'range', min: 0, max: 100, step: 1, value: Math.round(s.op * 100), 'aria-label': 'Opacité du plan superposé', oninput: () => { s.op = rng.value / 100; pct.textContent = rng.value + ' %'; requestDraw(); } }), pct = h('span', { class: 'pct' }, Math.round(s.op * 100) + ' %');
  bar.replaceChildren(h('button', { class: 'nm', title: 'Choisir le plan superposé', onclick: () => supSheet('sup') }, h('i', { style: `background:${(lot && lot.color) || INK}` }), h('span', null, (lot ? lot.name : 'Plan') + (same ? '' : ' · ' + levelById(s.levelId).name)), why ? h('em', null, why) : null),
    rng, pct, h('button', { class: 'tg' + (s.tint ? ' on' : ''), title: 'Colorer le plan superposé en rouge', 'aria-pressed': s.tint ? 'true' : 'false', onclick: () => { s.tint = !s.tint; renderSupBar(); requestDraw(); } }, 'Rouge'),
    h('button', { class: 'x', title: 'Retirer la superposition', 'aria-label': 'Retirer la superposition', onclick: () => setSup(null) }, ic('x')));
}
function supSheet(kind = 'sup') {
  const two = kind === 'split', cur0 = two ? V.split : V.sup; // two : seconde vue côte à côte, sinon superposition
  if (!P) return; const pg = V.pages[0]; if (!pg || !pg.plan) return toast('Affichez d’abord un plan'); if (isDet(pg.plan)) return toast((two ? 'Les deux vues se font' : 'La superposition se fait') + ' entre plans de niveau, pas sur une feuille de détail'); if (!isCal(pg.plan)) return toast('Calez ce plan (point + échelle) pour pouvoir ' + (two ? 'ouvrir une seconde vue' : 'lui superposer un autre plan'));
  let lvSel = cur0 && cur0.levelId ? cur0.levelId : ''; const box = h('div');
  const sel = h('select', { onchange: () => { lvSel = sel.value; render(); } }, h('option', { value: '' }, `Même niveau que le plan affiché (${pg.level.name})`), ...levels().slice().reverse().filter(L => L.id !== V.levelId).map(L => h('option', { value: L.id }, L.name))); sel.value = lvSel;
  const pick = l => { if (two) setSplit({ lotId: l.id, levelId: lvSel || null }); else { const p0 = V.sup || {}; setSup({ lotId: l.id, levelId: lvSel || null, op: p0.op > 0 ? p0.op : .6, tint: !!p0.tint }); } sh.close(); };
  const render = () => { const lid = lvSel || V.levelId, rows = [];
    for (const [fam, ls] of lotFams()) { const ok = ls.filter(l => !l.detail).map(l => [l, activePlan(l.id, lid)]).filter(([l, p]) => p && isCal(p) && !isDet(p) && p.id !== pg.plan.id); if (!ok.length) continue; // le plan affiché lui-même est écarté
      rows.push(h('div', { class: 'sec' }, fam)); for (const [l, p] of ok) { const on = cur0 && cur0.lotId === l.id && (cur0.levelId || '') === lvSel;
        rows.push(h('button', { class: 'list-btn', onclick: () => pick(l) }, h('i', { style: `width:14px;height:14px;border-radius:50%;background:${l.color || INK};flex:none` }), h('span', { style: 'display:flex;flex-direction:column;gap:2px;text-align:left' }, h('b', null, l.name), h('span', { class: 'muted' }, 'ind. ' + (p.indice || '?') + (p.vec ? ' · réseaux seuls' : ''))), on ? ic('check') : ic('chev', 'chev'))); } }
    box.replaceChildren(...(rows.length ? rows : [h('p', { class: 'muted', style: 'margin:14px 0' }, 'Aucun autre plan calé à ce niveau.')])); };
  render();
  const base = `« ${(lotById(pg.plan.lotId) || {}).name || ''} ${pg.level.name} »`;
  const seg = h('div', { class: 'seg', style: 'margin-bottom:12px' }, h('button', { class: two ? '' : 'on', 'aria-pressed': two ? 'false' : 'true', onclick: () => { if (two) { sh.close(); supSheet('sup'); } } }, 'Superposer'), h('button', { class: two ? 'on' : '', 'aria-pressed': two ? 'true' : 'false', onclick: () => { if (!two) { sh.close(); supSheet('split'); } } }, 'Côte à côte'));
  const sh = sheet(two ? 'Deux vues côte à côte' : 'Superposer un plan', [seg, h('p', { class: 'muted', style: 'margin:0 0 10px;line-height:1.45' }, two ? `Le plan choisi s’ouvre à côté de ${base}, au même endroit et au même zoom. Les deux vues se déplacent ensemble.` : `Le plan choisi se pose par-dessus ${base}, à sa place dans le repère du chantier. L’opacité se règle ensuite sur le plan.`), field(two ? 'Niveau de la seconde vue' : 'Niveau du plan à superposer', sel), box],
    [cur0 ? { label: two ? 'Fermer la seconde vue' : 'Retirer la superposition', cls: 'danger left', onClick: () => two ? setSplit(null) : setSup(null) } : null, { label: 'Fermer' }].filter(Boolean));
}

/* ================= RÉSEAUX VECTORISÉS (CFO, CFA, appel malade, SSI) =================
   plan.vec = fichier JSON (blob) : sys (systèmes), leg (entrées de légende + symbole), org (organes en cm chantier) */
const VEC = new Map();
let vecOff = new Set(); try { vecOff = new Set(JSON.parse(localStorage.getItem('vecoff') || '[]')); } catch { }
const saveVecOff = () => { try { localStorage.setItem('vecoff', JSON.stringify([...vecOff])); } catch { } };
function vecData(pl) {
  if (!pl || !pl.vec) return null; let e = VEC.get(pl.vec); if (e) return e.st === 'ok' ? e : null;
  e = { st: 'load' }; VEC.set(pl.vec, e);
  (async () => {
    try {
      const b = await fetchBlob(pl.vec); if (!b) throw new Error('fichier absent');
      const D = JSON.parse(await b.text()); D.sysById = Object.fromEntries(D.sys.map(x => [x.id, x])); D.cnt = {};
      D.org.forEach((o, i) => { o.i = i; o.p = o.d ? new Path2D(o.d) : null; o.pf = o.f ? new Path2D(o.f) : null; D.cnt[o.l] = (D.cnt[o.l] || 0) + 1; });
      Object.assign(e, { st: 'ok', D });
    } catch (er) { e.st = 'err'; e.err = er.message; setTimeout(() => VEC.delete(pl.vec), 15000); }
    requestDraw(); renderVecBtn();
  })();
  return null;
}
const vecOrigin = pg => pg.y + pg.plan.ref.y * pg.k; // ordonnée (repère écran) de l'origine chantier ; en x l'origine est 0
const vecShown = (D, o) => !vecOff.has(D.leg[o.l].sys);
function drawVec(c, pg, r) {
  const e = vecData(pg.plan);
  if (!e) { const st = VEC.get(pg.plan.vec); c.fillStyle = '#59635F'; c.font = '500 13px ' + FS; c.textAlign = 'center';
    c.fillText(st && st.st === 'err' ? 'Réseaux indisponibles hors connexion' : 'Chargement des réseaux…', Math.max(r.x, 0) + Math.min(r.w, V.W) / 2, Math.max(r.y, 0) + 70); c.textAlign = 'left'; return; }
  const D = e.D, s = V.s, dpr = V.dpr, oy = vecOrigin(pg), lw = 1.4 / s;
  const x0 = -V.tx / s, x1 = (V.W - V.tx) / s, y0 = -V.ty / s - oy, y1 = (V.H - V.ty) / s - oy;
  const sel = V.vecSel && V.vecSel.vec === pg.plan.vec ? V.vecSel.i : -1, only = V.vecOnly && V.vecOnly.vec === pg.plan.vec ? V.vecOnly.l : null;
  c.save(); c.lineJoin = 'round'; c.lineCap = 'round'; c.textAlign = 'center'; c.textBaseline = 'middle';
  for (let pass = 0; pass < 2; pass++) for (const o of D.org) {
    if (!vecShown(D, o)) continue; const m = o.r + 30;
    if (o.x + m < x0 || o.x - m > x1 || o.y + m < y0 || o.y - m > y1) continue;
    const L = D.leg[o.l], col = D.sysById[L.sys].color, dim = only != null && only !== o.l;
    if ((pass === 0) !== dim) continue; // les organes estompés d'abord
    c.globalAlpha = dim ? .16 : 1; const R = o.r * s;
    if (R < 2.6) { c.setTransform(dpr, 0, 0, dpr, 0, 0); c.fillStyle = col; c.beginPath(); c.arc(V.tx + o.x * s, V.ty + (oy + o.y) * s, 2.2, 0, 7); c.fill(); continue; }
    c.setTransform(dpr * s, 0, 0, dpr * s, dpr * (V.tx + o.x * s), dpr * (V.ty + (oy + o.y) * s));
    if (o.p) { c.strokeStyle = 'rgba(255,255,255,.92)'; c.lineWidth = lw * 3.4; c.stroke(o.p); }
    if (o.pf) { c.fillStyle = col; c.fill(o.pf); }
    if (o.p) { c.strokeStyle = col; c.lineWidth = lw; c.stroke(o.p); }
    if (R > 5) for (const t of o.t || []) { c.save(); c.translate(t.x, t.y); if (t.v) c.rotate(-Math.PI / 2); c.font = `700 ${t.h}px ${FC}`; c.lineWidth = lw * 3; c.strokeStyle = 'rgba(255,255,255,.92)'; c.strokeText(t.s, 0, 0); c.fillStyle = col; c.fillText(t.s, 0, 0); c.restore(); }
  }
  c.globalAlpha = 1;
  if (sel >= 0) { const o = D.org[sel]; c.setTransform(dpr, 0, 0, dpr, 0, 0); const X = V.tx + o.x * s, Y = V.ty + (oy + o.y) * s, R = Math.max(o.r * s + 7, 13);
    c.lineWidth = 3; c.strokeStyle = '#fff'; c.beginPath(); c.arc(X, Y, R, 0, 7); c.stroke(); c.lineWidth = 2; c.strokeStyle = INK; c.setLineDash([5, 4]); c.beginPath(); c.arc(X, Y, R, 0, 7); c.stroke(); c.setLineDash([]); }
  c.restore(); c.setTransform(dpr, 0, 0, dpr, 0, 0);
}
function hitVec(x, y) {
  const pg = pageAt(x, y); if (!pg || !pg.plan || !pg.plan.vec) return null; const e = vecData(pg.plan); if (!e) return null;
  const s = V.s, X = (x - V.tx) / s, Y = (y - V.ty) / s - vecOrigin(pg); let best = null;
  for (const o of e.D.org) { if (!vecShown(e.D, o)) continue; const d = Math.hypot(o.x - X, o.y - Y), lim = Math.max(o.r * 1.15, 18 / s);
    if (d < lim && (!best || d / lim < best.q)) best = { o, q: d / lim }; }
  return best && { o: best.o, e, pg };
}
function legSvg(L, px = 64) {
  const ns = 'http://www.w3.org/2000/svg', sv = document.createElementNS(ns, 'svg'), pad = 4, w = L.w + pad * 2, hh = L.h + pad * 2, k = px / Math.max(w, hh);
  sv.setAttribute('viewBox', `${-pad} ${-pad} ${w} ${hh}`); sv.setAttribute('width', Math.round(w * k)); sv.setAttribute('height', Math.round(hh * k));
  for (const p of L.svg) { const e = document.createElementNS(ns, 'path'); e.setAttribute('d', p.d); e.setAttribute('fill', p.f || 'none'); e.setAttribute('stroke', p.s || 'none'); e.setAttribute('stroke-width', Math.max(p.w, 1.2)); e.setAttribute('stroke-linejoin', 'round'); sv.append(e); }
  for (const t of L.txt || []) { const e = document.createElementNS(ns, 'text'); e.setAttribute('x', t.x); e.setAttribute('y', t.y); e.setAttribute('font-size', t.h); e.setAttribute('font-family', 'IBM Plex Sans Condensed,Arial,sans-serif'); e.setAttribute('fill', t.c || '#000'); e.textContent = t.s; sv.append(e); }
  return sv;
}
async function openFt(f, btn) {
  if (f.u) { window.open(f.u, '_blank', 'noopener'); return; }
  const w = window.open('', '_blank'); if (btn) btn.disabled = true;
  try { const b = await fetchBlob(f.b); if (!b) { if (w) w.close(); return toast(navigator.onLine ? 'Fiche introuvable' : 'Fiche pas encore téléchargée — reconnectez-vous'); }
    const u = URL.createObjectURL(new Blob([b], { type: 'application/pdf' })); if (w) w.location = u; else window.open(u, '_blank'); }
  finally { if (btn) btn.disabled = false; }
}
async function vecFtIds(vecIds, R) { // fiches techniques citées par les fichiers réseaux
  const out = new Set();
  for (const id of vecIds) { try { let b = await DB.get('blobs', id); if (!b) { const r = await GH.req('GET', `${P.id}/blobs/${id}`, null, 'application/vnd.github.raw'); if (!r.ok) continue; b = new Blob([await r.arrayBuffer()]); await DB.put('blobs', id, b); }
    const D = JSON.parse(await b.text()); for (const L of D.leg || []) for (const f of L.ft || []) if (f.b) out.add(f.b); } catch { } }
  return [...out];
}
function vecHasLot(lotId) { return P.plans.some(p => p.lotId === lotId && p.vec && !p.archived); }
function renderVecBtn() {
  const b = $('#vecBtn'); if (!b) return; const pg = V.pages[0]; const on = P && V.lotId && vecHasLot(V.lotId); b.hidden = !on; if (!on) return;
  const e = pg && pg.plan && pg.plan.vec ? vecData(pg.plan) : null; const nOff = e ? e.D.sys.filter(x => vecOff.has(x.id)).length : 0;
  b.innerHTML = ''; b.append(ic('layers'), h('span', null, 'Légende & couches' + (nOff ? ` · ${nOff} masquée${nOff > 1 ? 's' : ''}` : '')));
  b.classList.toggle('on', !!(V.vecOnly));
}
function vecLayersSheet() {
  const pg = V.pages[0]; const e = pg && pg.plan && pg.plan.vec && vecData(pg.plan);
  if (!e) return toast(pg && pg.plan && pg.plan.vec ? 'Réseaux en cours de chargement…' : 'Pas de réseaux vectorisés à ce niveau');
  const D = e.D, box = h('div');
  const render = () => {
    box.innerHTML = '';
    if (V.vecOnly) box.append(h('button', { class: 'btn', style: 'margin-bottom:10px;width:100%', onclick: () => { V.vecOnly = null; requestDraw(); renderVecBtn(); render(); } }, ic('x'), 'Afficher à nouveau tous les organes'));
    for (const S of D.sys) {
      const legs = D.leg.filter(L => L.sys === S.id && D.cnt[L.id]); const n = legs.reduce((a, L) => a + D.cnt[L.id], 0); if (!n) continue;
      const cb = h('input', { type: 'checkbox', checked: !vecOff.has(S.id), onchange: () => { cb.checked ? vecOff.delete(S.id) : vecOff.add(S.id); saveVecOff(); requestDraw(); renderVecBtn(); render(); } });
      const det = h('details', { class: 'vec-sys' + (vecOff.has(S.id) ? ' off' : '') },
        h('summary', null, h('label', { class: 'vec-tg', onclick: ev => ev.stopPropagation() }, cb, h('i', { style: `background:${S.color}` }), h('b', null, S.name)), h('span', { class: 'muted' }, n + ' organes')),
        ...legs.sort((a, b) => D.cnt[b.id] - D.cnt[a.id]).map(L => h('button', { class: 'vec-row' + (V.vecOnly && V.vecOnly.l === L.id ? ' on' : ''), onclick: () => { V.vecOnly = V.vecOnly && V.vecOnly.l === L.id ? null : { vec: pg.plan.vec, l: L.id }; if (vecOff.has(L.sys)) { vecOff.delete(L.sys); saveVecOff(); } requestDraw(); renderVecBtn(); render(); } },
          h('span', { class: 'vec-ic' }, legSvg(L, 34)), h('span', { class: 'vec-tx' }, L.text), h('span', { class: 'vec-n' }, D.cnt[L.id]))));
      box.append(det);
    }
  };
  render();
  sheet('Réseaux · ' + (pg.level.name || ''), [h('p', { class: 'muted', style: 'margin:0 0 10px' }, 'Cochez les systèmes à afficher. Touchez un type pour ne montrer que lui. Sur le plan, touchez un organe pour voir sa légende.'), box,
    h('p', { class: 'muted', style: 'margin-top:12px;font-size:12px' }, 'Organes reconnus automatiquement à partir des plans d’exécution : en cas de doute, le plan d’origine fait foi.')], [{ label: 'Fermer' }]);
}
function vecSheet({ o, e, pg }) {
  const D = e.D, L = D.leg[o.l], S = D.sysById[L.sys]; V.vecSel = { vec: pg.plan.vec, i: o.i }; requestDraw();
  const src = lots().find(l => l.name === L.src); const srcPl = src && activePlan(src.id, pg.level.id);
  const same = D.cnt[o.l] || 0;
  const phKey = 'vp-' + noAcc(L.text).toLowerCase().replace(/[^a-z0-9]+/g, '-'); const mine = (P.vecph || []).find(v => v.id === phKey);
  const phBox = h('div', { class: 'vec-photo' });
  const renderPhoto = async () => {
    phBox.innerHTML = ''; let src = null, cap = '';
    if (mine && mine.blobId) { src = await blobUrl(mine.blobId) || (await fetchBlob(mine.blobId) && await blobUrl(mine.blobId)); cap = 'Photo ajoutée sur le chantier'; }
    else if (L.img && D.img && D.img[L.img]) { src = D.img[L.img];
      if (/^https?:/.test(src) && !navigator.onLine) { const c = await caches.match(src).catch(() => null); if (!c) src = null; } const f = (L.ft || []).find(x => x.b === L.img) || (L.ft || [])[0]; cap = (f && f.u ? (/chantillons/.test(f.e) ? 'Référence du tableau échantillons · photo fabricant' : 'Photo internet (référence indicative)') : 'Photo de la fiche technique') + (f ? ' · ' + f.t : ''); }
    if (src) phBox.append(h('img', { src, alt: L.text }), h('div', { class: 'muted vec-cap' }, cap));
    else phBox.append(h('div', { class: 'vec-noph' }, ic('camera'), h('span', null, 'Pas de photo : aucune fiche technique pour ce type')));
    if (!CP) { const inp = h('input', { type: 'file', accept: 'image/*', capture: 'environment', hidden: true, onchange: async () => { const f = inp.files[0]; if (!f) return; const b = await compressImage(f, 1200, .8); const id = await storeBlob(b);
        upsert('vecph', { id: phKey, label: L.text, blobId: id }); toast('Photo enregistrée pour « ' + L.text + ' »'); renderPhoto(); } });
      phBox.append(inp, h('button', { class: 'btn vec-phbtn', onclick: () => inp.click() }, ic('camera'), src ? 'Remplacer la photo' : 'Ajouter une photo de l\u2019appareil')); }
  };
  renderPhoto();
  const body = [ phBox,
    h('div', { class: 'vec-card' }, h('div', { class: 'vec-big' }, legSvg(L, 88)),
      h('div', { class: 'vec-info' }, h('span', { class: 'vec-chip', style: `--c:${S.color}` }, S.name), h('div', { class: 'vec-lab' }, L.text),
        (o.t || []).length ? h('div', { class: 'muted' }, 'Repère sur le plan : ', h('b', null, o.t.map(t => t.s).join(' · '))) : '')),
    h('div', { class: 'note', style: 'margin-top:12px' }, `Symbole et libellé tels qu’ils figurent dans la légende du plan ${L.src}${srcPl ? ' (ind. ' + (srcPl.indice || '?') + ')' : ''}.`),
    h('div', { class: 'vec-acts' },
      h('button', { class: 'btn', onclick: () => { V.vecOnly = V.vecOnly && V.vecOnly.l === o.l ? null : { vec: pg.plan.vec, l: o.l }; renderVecBtn(); requestDraw(); sh.close(); } }, ic('layers'), `Montrer les ${same} de ce type`),
      src && srcPl ? h('button', { class: 'btn', onclick: () => { sh.close(); V.vecSel = null; switchLot(src.id); } }, ic('file'), 'Voir sur le plan d’origine') : ''),
    h('div', { class: 'sec' }, 'Fiche technique'),
    (L.ft || []).length ? h('div', { class: 'vec-fts' }, ...L.ft.map(f => h('button', { class: 'list-btn', onclick: e => openFt(f, e.currentTarget) }, ic('file'),
      h('span', { style: 'display:flex;flex-direction:column;gap:2px;flex:1;text-align:left' }, f.t, h('span', { class: 'muted' }, f.u ? f.e : `n° ${f.n} · ind. ${f.i} · ${f.e}`)), ic('chev', 'chev'))))
      : h('p', { class: 'muted', style: 'margin:0' }, 'Aucune fiche technique sur Xybim ni sur le NAS pour ce type.')];
  const sh = sheet(L.text, body, [{ label: 'Fermer' }], { onClose: () => { if (V.vecSel && V.vecSel.i === o.i) { V.vecSel = null; requestDraw(); } } });
}
/* ================= PHASES (zones de travaux par niveau) ================= */
const PHCOL = ['#E17055', '#0984E3', '#00A37A', '#8E44AD', '#B76E00'];
const phases = () => [...(P.phases || [])].sort(byOrd);
function phView() { META.phaseView = META.phaseView || { id: null, mode: 'grey', lines: true }; return META.phaseView; }
const curPhase = () => { const v = phView(); return v.id ? (P.phases || []).find(f => f.id === v.id) || null : null; };
function phRects(f, pg) { // rectangles de la phase au niveau de la page, en coordonnées de mise en page
  if (!pg.plan || !isCal(pg.plan) || isDet(pg.plan)) return [];
  return ((f.zones || {})[pg.level.id] || []).map(([X0, Y0, X1, Y1]) => { const a = toPlanPt(pg.plan, { X: X0, Y: Y0 }), b = toPlanPt(pg.plan, { X: X1, Y: Y1 });
    const u0 = pg.x + Math.min(a.x, b.x) * pg.k, v0 = pg.y + Math.min(a.y, b.y) * pg.k; return { x: u0, y: v0, w: Math.abs(b.x - a.x) * pg.k, h: Math.abs(b.y - a.y) * pg.k }; });
}
function drawPhases(c, pg, r) {
  if (!(P.phases || []).length || !pg.plan || !isCal(pg.plan) || isDet(pg.plan)) return;
  const v = phView(), f = curPhase();
  if (f) { // isoler : tout ce qui n'est pas la phase est grisé ou masqué
    const R = phRects(f, pg).map(q => scrRect(q.x, q.y, q.w, q.h));
    c.save(); c.beginPath(); c.rect(r.x, r.y, r.w, r.h); for (const q of R) { c.moveTo(q.x, q.y); c.lineTo(q.x, q.y + q.h); c.lineTo(q.x + q.w, q.y + q.h); c.lineTo(q.x + q.w, q.y); c.closePath(); }
    c.fillStyle = v.mode === 'mask' ? '#ffffff' : 'rgba(214,218,224,.8)'; c.fill('evenodd'); c.restore();
  }
  if (!v.lines && !f) return;
  for (const g of phases()) {
    if (f && g.id !== f.id) continue;
    for (const q0 of phRects(g, pg)) {
      const q = scrRect(q0.x, q0.y, q0.w, q0.h); c.save(); c.setLineDash([10, 6]); c.lineWidth = 2.5; c.strokeStyle = g.color || '#E17055'; c.strokeRect(q.x, q.y, q.w, q.h); c.setLineDash([]);
      c.font = '700 13px ' + FC; const tw = c.measureText(g.name).width, lx = clamp(q.x + 6, 4, V.W - tw - 20), ly = clamp(q.y + 6, 4, V.H - 24);
      if (q.x + q.w > 0 && q.x < V.W && q.y + q.h > 0 && q.y < V.H) { c.fillStyle = g.color || '#E17055'; roundRect(c, lx, ly, tw + 14, 19, 1); c.fill(); c.fillStyle = fgOn(g.color); c.fillText(g.name, lx + 7, ly + 13.5); }
      c.restore();
    }
  }
}
function renderPhaseBtn() {
  const b = $('#phaseBtn'); if (!b) return; const has = P && (P.phases || []).length && !(lotById(V.lotId) || {}).detail; b.hidden = !has; if (!has) return;
  const f = curPhase(); b.innerHTML = ''; b.classList.toggle('on', !!f); if (f) { b.style.setProperty('--ph', f.color); b.style.setProperty('--phfg', fgOn(f.color)); } else { b.style.removeProperty('--ph'); b.style.removeProperty('--phfg'); }
  b.append(ic('layers'), h('span', null, f ? f.name + (phRects(f, V.pages[0] || {}).length ? '' : ' · hors niveau') : 'Phases'));
}
function setPhase(id) { const v = phView(); v.id = id; saveMeta(); renderPhaseBtn(); fitView(centerPage(), true); requestDraw(); }
function phaseSheet() {
  const v = phView(); const box = h('div');
  const render = () => {
    box.innerHTML = ''; const lv = V.pages[0] && V.pages[0].level;
    const opt = (id, name, color) => { const f = id && P.phases.find(x => x.id === id); const here = !f || !lv || ((f.zones || {})[lv.id] || []).length;
      return h('button', { class: 'list-btn' + (v.id === id ? ' on' : ''), onclick: () => { setPhase(id); render(); } }, h('i', { style: `background:${color};width:14px;height:14px;border-radius:50%;flex:none` }),
        h('span', { style: 'display:flex;flex-direction:column;gap:2px' }, name, h('span', { class: 'muted' }, !id ? 'Plans entiers' : here ? 'Isoler cette phase sur tous les lots' : 'Pas de ' + name.toLowerCase() + ' à ce niveau')), v.id === id ? ic('check', 'chev') : ''); };
    box.append(opt(null, 'Toutes les phases', '#C9CDD3'), ...phases().map(f => opt(f.id, f.name, f.color)));
  };
  render();
  const modeSeg = segCtrl([['grey', 'Grisé'], ['mask', 'Masqué']], v.mode, m => { v.mode = m; saveMeta(); requestDraw(); });
  const lines = h('input', { type: 'checkbox', checked: v.lines !== false, onchange: () => { v.lines = lines.checked; saveMeta(); requestDraw(); } });
  const edit = h('div');
  const rEdit = () => { edit.innerHTML = ''; edit.append(editList('phases', rEdit, [{ k: 'name', ph: 'Phase' }, { k: 'color', type: 'color', style: 'width:52px;flex:none' }], () => ({ name: 'Phase ' + (P.phases.length + 1), color: PHCOL[P.phases.length % PHCOL.length], zones: {} }), null)); };
  if (!CP) rEdit();
  sheet('Phases', [box, field('Hors de la phase isolée', modeSeg), h('label', { class: 'chk', style: 'display:flex;align-items:center;gap:8px;margin:12px 0' }, lines, 'Afficher les limites des phases'),
    CP ? '' : [h('div', { class: 'sec' }, 'Phases du chantier'), h('p', { class: 'muted', style: 'margin:-4px 0 8px' }, 'Pour tracer ou corriger une limite : Superplan › Rectangle, puis « Définir comme limite de phase ».'), edit]],
    [{ label: 'Fermer', onClick: () => { renderPhaseBtn(); requestDraw(); } }]);
}
function snapFade() { if (REDUCED() || !V.cv || !V.cv.width) return; try { const sn = document.createElement('canvas'); sn.width = V.cv.width; sn.height = V.cv.height; sn.getContext('2d').drawImage(V.cv, 0, 0); V.fade = { cv: sn, t0: 0, hold: performance.now() }; } catch { } }
function fgOn(hex) { const m = /^#?([0-9a-f]{6})$/i.exec(hex || ''); if (!m) return '#fff'; const n = parseInt(m[1], 16); const L = [n >> 16, (n >> 8) & 255, n & 255].map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * L[0] + .7152 * L[1] + .0722 * L[2] > .3 ? INK : '#fff'; }
function roundRect(c, x, y, w, hh, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + hh, r); c.arcTo(x + w, y + hh, x, y + hh, r); c.arcTo(x, y + hh, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
let lastLvl = null;
function updateLevelIndicator() { const pg = centerPage(); const n = pg && pg.plan && isDet(pg.plan) ? 'Détails' : pg ? pg.level.name : '—'; if (n !== lastLvl) { lastLvl = n; $('#lvlName').textContent = n; renderRail(); } }
/* pied d'écran (ordinateur) : plan affiché, indice, échelle, version — une donnée inconnue s'écrit « — » */
let lastFoot = null;
function renderFoot() {
  const el = $('#footInfo'); if (!el) return; const pg = V.pages.length ? centerPage() : null, p = pg && pg.plan, lot = p && lotById(p.lotId);
  const v = !p ? [] : [lot ? lot.name : 'Plan', isDet(p) ? (p.lv || 'Tous niveaux') : pg.level.name, 'indice ' + (p.indice || '—'), isCal(p) ? 'échelle 1/' + Math.round(1000 / (p.ppm * 25.4 / 72)) : 'non calé'], k = v.join('|');
  if (k === lastFoot) return; lastFoot = k;
  el.replaceChildren(...v.map((t, i) => i < 2 ? h('span', null, t) : h('b', null, t)));
  const fv = $('#footVer'); if (fv && !fv.textContent) fv.textContent = 'Sumidashi ' + APP_VERSION;
}
function themeSheet() {
  const opts = [['auto', 'Comme l\'appareil'], ['jour', 'Jour'], ['nuit', 'Nuit']];
  const seg = h('div', { class: 'seg' }); const paint = () => seg.replaceChildren(...opts.map(([k, l]) => h('button', { class: getTheme() === k ? 'on' : '', 'aria-pressed': getTheme() === k ? 'true' : 'false', onclick: () => { setTheme(k); paint(); } }, l)));
  paint(); sheet('Thème', [seg, h('p', { class: 'muted', style: 'margin:12px 0 0' }, 'Le plan reste sur fond blanc dans les deux thèmes : il n\'est jamais recoloré.')], [{ label: 'Fermer' }]);
}
let BOARD = '#EEF1EE'; const readBoard = () => { BOARD = getComputedStyle(document.documentElement).getPropertyValue('--board').trim() || '#EEF1EE'; }; readBoard();
addEventListener('themechange', () => { readBoard(); if (V && V.cv) requestDraw(); });
if (document.fonts && document.fonts.load) Promise.all(['500 12px "IBM Plex Mono"', '700 13px "IBM Plex Sans Condensed"', '500 12px "IBM Plex Sans"', '400 14px "IBM Plex Sans"'].map(f => document.fonts.load(f))).then(() => { if (V && V.cv) requestDraw(); }).catch(() => {});
function renderRail() {
  const r = $('#rail'); if (!r || !P) return; const cur = centerPage(); r.innerHTML = '';
  r.hidden = !P.plans.some(p => !p.archived) || !!(cur && cur.plan && isDet(cur.plan)); // un détail vaut pour tous les niveaux
  for (const L of levels()) r.append(h('button', { class: cur && cur.level.id === L.id ? 'on' : '', onclick: () => gotoLevel(L.id) }, L.name));
}

let baseBusy = false;
async function renderBases() {
  if (baseBusy) return; baseBusy = true;
  try {
    for (; ;) {
      const sp0 = supPage(), cur = [...V.pages, sp0 && !sp0.plan.vec ? sp0 : null, splitPage()].filter(p => p && p.plan && !V.bmps.has(p.plan.id)).map(p => p.plan), nb = neighborPlans().filter(p => !V.bmps.has(p.id));
      const pl = cur[0] || nb[0]; if (!pl) break; const entry = { cv: null, err: null }; V.bmps.set(pl.id, entry);
      try {
        const page = await getPage(pl); const vp1 = page.getViewport({ scale: 1 });
        const sc = Math.min(BASEW / vp1.width, Math.sqrt(BASEAREA / (vp1.width * vp1.height)));
        const vp = page.getViewport({ scale: sc }); const cv2 = document.createElement('canvas');
        cv2.width = Math.floor(vp.width); cv2.height = Math.floor(vp.height);
        const cx = cv2.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv2.width, cv2.height);
        await page.render({ canvasContext: cx, viewport: vp }).promise; entry.cv = cv2;
      } catch (e) { entry.err = e.missing ? 'missing' : (e.message || 'erreur'); console.warn('rendu', e); }
      requestDraw(); scheduleDetail();
    }
  } finally { baseBusy = false; }
}
function scheduleDetail() { clearTimeout(V.detailT); V.detailT = setTimeout(() => { if (!V.busy) renderDetail(); else scheduleDetail(); }, 90); }
async function renderDetail() {
  if (!P) return;
  const gen = ++V.detailGen; if (V.detTask) { try { V.detTask.cancel(); } catch { } V.detTask = null; }
  const out = [];
  const seen = new Set();
  for (const pg of [...V.pages, supPage(), splitPage()].filter(Boolean)) { // la feuille superposée et celle de la seconde vue se détaillent comme la feuille affichée
    if (pg.plan) { if (seen.has(pg.plan.id)) continue; seen.add(pg.plan.id); }
    if (!pg.plan) continue; const b = V.bmps.get(pg.plan.id); if (!b || !b.cv) continue;
    const r = scr(pg); const ix = Math.max(0, r.x), iy = Math.max(0, r.y), ix2 = Math.min(V.W, r.x + r.w), iy2 = Math.min(V.H, r.y + r.h);
    if (ix2 - ix < 2 || iy2 - iy < 2) continue;
    const dpr = V.dpr; const pxPerPt = V.s * pg.k * dpr, basePx = b.cv.width / pg.plan.w; if (pxPerPt < basePx * 1.15) continue;
    let f = 1; const area = (ix2 - ix) * (iy2 - iy) * dpr * dpr; if (area > MAXDET) f = Math.sqrt(MAXDET / area);
    const cw = Math.ceil((ix2 - ix) * dpr * f), ch = Math.ceil((iy2 - iy) * dpr * f);
    const rect = { x: (ix - V.tx) / V.s, y: (iy - V.ty) / V.s, w: (ix2 - ix) / V.s, h: (iy2 - iy) / V.s };
    try {
      const page = await getPage(pg.plan); if (gen !== V.detailGen) return;
      const vp = page.getViewport({ scale: pxPerPt * f, offsetX: (r.x - ix) * dpr * f, offsetY: (r.y - iy) * dpr * f });
      const cv = document.createElement('canvas'); cv.width = cw; cv.height = ch; const cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, cw, ch);
      V.detTask = page.render({ canvasContext: cx, viewport: vp }); await V.detTask.promise; V.detTask = null;
      if (gen !== V.detailGen) return;
      out.push({ cv, planId: pg.plan.id, ...rect });
      V.details = out.slice(); requestDraw();
    } catch (e) { if (e && e.name === 'RenderingCancelledException') return; }
  }
  if (gen === V.detailGen && !out.length) { V.details = []; requestDraw(); }
}

/* --- calques : constats, pings, mesures, calage --- */
function passFilter(o) {
  const f = V.filters;
  if (f.status === 'open' && o.status === 'verifiee') return false;
  if (f.status && f.status !== 'open' && o.status !== f.status) return false;
  if (f.type && (o.type === 'qualite' ? 'reprendre' : o.type) !== f.type) return false;
  if (f.st && (o.stId || '-') !== f.st) return false;
  if (f.level && o.levelId !== f.level) return false;
  if (f.lot && o.lotId !== f.lot) return false;
  return true;
}
function obsPt(o, pg) {
  if (!pg.plan) return null;
  if (isDet(pg.plan)) return o.pos && o.pos.lotId === pg.plan.lotId ? { x: o.pos.x, y: o.pos.y } : null;
  if (o.levelId !== pg.level.id) return null;
  if (o.W && isCal(pg.plan)) return toPlanPt(pg.plan, o.W);
  if (o.pos && o.pos.lotId === pg.plan.lotId) return { x: o.pos.x, y: o.pos.y };
  return null;
}
const STCOL = { ouverte: '#F01D4F', levee: '#F2A900', verifiee: '#1E9E6A' };
// forme par nature : rond = à faire, carré = à reprendre, losange = non-conformité, hexagone = réserve, rond creux = info, triangle = sécurité
function markerPath(c, type, x, y, r) {
  if (type === 'reprendre' || type === 'qualite') return roundRect(c, x - r * .92, y - r * .92, r * 1.84, r * 1.84, r * .34);
  c.beginPath();
  if (type === 'securite') { const R = r * 1.42; c.moveTo(x, y - R); c.lineTo(x + R * .93, y + R * .66); c.lineTo(x - R * .93, y + R * .66); c.closePath(); }
  else if (type === 'nc') { const R = r * 1.28; c.moveTo(x, y - R); c.lineTo(x + R, y); c.lineTo(x, y + R); c.lineTo(x - R, y); c.closePath(); }
  else if (type === 'reserve') { const R = r * 1.12; for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; c[i ? 'lineTo' : 'moveTo'](x + R * Math.cos(a), y + R * Math.sin(a)); } c.closePath(); }
  else c.arc(x, y, r, 0, 7);
}
function drawMarker(c, o, x, y, r = 12.5) {
  const col = STCOL[o.status] || '#F01D4F', hollow = o.type === 'info';
  c.lineJoin = 'round'; c.fillStyle = 'rgba(18,18,18,.2)'; markerPath(c, o.type, x, y + 2, r + 1.5); c.fill();
  markerPath(c, o.type, x, y, r); c.fillStyle = hollow ? '#fff' : col; c.fill(); c.lineWidth = hollow ? 3 : 2; c.strokeStyle = hollow ? col : '#fff'; c.stroke();
  c.fillStyle = hollow ? INK : '#fff'; c.font = `500 ${String(o.num).length > 2 ? 9.5 : 11}px ${FM}`; c.textAlign = 'center'; c.fillText(String(o.num), x, y + (o.type === 'securite' ? 6 : 4)); c.textAlign = 'left';
}
function shapeEl(type) { const cv = h('canvas', { width: 40, height: 40, style: 'width:20px;height:20px;vertical-align:-5px;margin-right:5px' }); const c = cv.getContext('2d'); c.scale(2, 2); markerPath(c, type, 10, type === 'securite' ? 11 : 10, 6.2); if (type === 'info') { c.lineWidth = 2; c.strokeStyle = '#5E6470'; c.stroke(); } else { c.fillStyle = '#5E6470'; c.fill(); } return cv; }
function markerEl(o, size = 38) { const cv = h('canvas', { width: size * 2, height: size * 2, style: `width:${size}px;height:${size}px;flex:none` }); const c = cv.getContext('2d'); c.scale(2, 2); drawMarker(c, o, size / 2, size / 2 - 1, 12.5); return cv; }
function obsClusters() { // pastilles proches à l'écran regroupées en une bulle
  const cl = [];
  for (const pg of V.pages) {
    if (!pg.plan) continue; const r = scr(pg); if (r.y > V.H + 60 || r.y + r.h < -60) continue;
    for (const o of P.obs) { const ol = (o.pos || {}).lotId; if (isDet(pg.plan) ? ol !== pg.plan.lotId : isDetLot(ol)) continue;
      if (!passFilter(o) && V.hl !== o.id) continue; const pt = obsPt(o, pg); if (!pt) continue;
      const p = ptToScr(pg, pt); if (p.x < -40 || p.y < -40 || p.x > V.W + 40 || p.y > V.H + 40) continue;
      const k = o.id === V.hl ? null : cl.find(q => !q.hl && Math.hypot(q.x - p.x, q.y - p.y) < 30);
      if (k) { k.items.push({ o, x: p.x, y: p.y }); const n = k.items.length; k.x += (p.x - k.x) / n; k.y += (p.y - k.y) / n; }
      else cl.push({ x: p.x, y: p.y, hl: o.id === V.hl, items: [{ o, x: p.x, y: p.y }] });
    }
  }
  return cl;
}
function drawObs(c) {
  V.obsCl = V.mode === 'obs' ? obsClusters() : [];
  for (const k of V.obsCl) {
    if (k.hl) { c.beginPath(); c.arc(k.x, k.y, 26, 0, 7); c.fillStyle = 'rgba(240,29,79,.22)'; c.fill(); }
    if (k.items.length === 1) { drawMarker(c, k.items[0].o, k.x, k.y); continue; }
    // bulle : nombre de constats, anneau aux couleurs des statuts
    const n = k.items.length; c.beginPath(); c.arc(k.x, k.y + 2, 19, 0, 7); c.fillStyle = 'rgba(18,18,18,.2)'; c.fill();
    c.beginPath(); c.arc(k.x, k.y, 17.5, 0, 7); c.fillStyle = '#fff'; c.fill();
    let a0 = -Math.PI / 2; c.lineWidth = 4;
    for (const stt of ['ouverte', 'levee', 'verifiee']) { const m = k.items.filter(it => it.o.status === stt).length; if (!m) continue; const a1 = a0 + m / n * Math.PI * 2; c.beginPath(); c.arc(k.x, k.y, 15.5, a0, a1); c.strokeStyle = STCOL[stt]; c.stroke(); a0 = a1; }
    c.beginPath(); c.arc(k.x, k.y, 12, 0, 7); c.fillStyle = INK; c.fill();
    c.fillStyle = '#fff'; c.font = '500 12px ' + FM; c.textAlign = 'center'; c.fillText(String(n), k.x, k.y + 4.5); c.textAlign = 'left';
  }
}
const isDet = pl => !!(pl && (pl.det || (lotById(pl.lotId) || {}).detail)); // plan de détail : échelle propre, sans repère chantier
function pinOnLevel(pin, levelId) { return pin.levels === 'all' || (Array.isArray(pin.levels) && pin.levels.includes(levelId)); }
function drawRect(c, a, b, color, label, dims, draft) {
  const x0 = Math.min(a.x, b.x), y0 = Math.min(a.y, b.y), w = Math.abs(b.x - a.x), hh = Math.abs(b.y - a.y);
  if (x0 > V.W + 50 || y0 > V.H + 50 || x0 + w < -50 || y0 + hh < -50) return;
  c.save(); c.globalAlpha = draft ? .12 : .18; c.fillStyle = color; c.fillRect(x0, y0, w, hh); c.globalAlpha = 1;
  if (draft) c.setLineDash([6, 4]); c.lineWidth = 2; c.strokeStyle = color; c.strokeRect(x0, y0, w, hh); c.setLineDash([]);
  const t = [label, dims].filter(Boolean).join('  ·  ');
  if (t) { c.font = '500 12px ' + FM; const tw = c.measureText(t).width; c.fillStyle = '#ffffffe6'; c.fillRect(x0, y0 - 20, tw + 10, 18); c.fillStyle = color; c.fillText(t, x0 + 5, y0 - 7); }
  c.restore();
}
function drawPins(c) {
  if (V.rdraft) { const pg = V.pages.find(p => p.plan && p.plan.id === V.rdraft.planId); if (pg) { const P2 = V.rdraft.pts.map(q => ptToScr(pg, q));
    if (P2.length === 2) { const a = toWorld(pg.plan, V.rdraft.pts[0]), b = toWorld(pg.plan, V.rdraft.pts[1]); drawRect(c, P2[0], P2[1], PIG, '', `${fmtM(Math.abs(b.X - a.X))} × ${fmtM(Math.abs(b.Y - a.Y))}`, true); }
    for (const q of P2) { c.beginPath(); c.arc(q.x, q.y, 6, 0, 7); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = PIG; c.stroke(); } } }
  for (const pg of V.pages) {
    if (!pg.plan || !isCal(pg.plan) || isDet(pg.plan)) continue;
    for (const pin of myPins()) {
      if (!pinOnLevel(pin, pg.level.id)) continue; const p = ptToScr(pg, toPlanPt(pg.plan, pin.W));
      if (pin.W2) { drawRect(c, p, ptToScr(pg, toPlanPt(pg.plan, pin.W2)), pin.color, pin.label, rectDims(pin), false); continue; }
      if (p.x < -60 || p.y < -60 || p.x > V.W + 200 || p.y > V.H + 60) continue;
      c.strokeStyle = pin.color; c.lineWidth = 2; c.beginPath(); c.moveTo(p.x - 7, p.y); c.lineTo(p.x + 7, p.y); c.moveTo(p.x, p.y - 7); c.lineTo(p.x, p.y + 7); c.stroke();
      c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x, p.y - 22); c.stroke();
      c.beginPath(); c.arc(p.x, p.y - 27, 7, 0, 7); c.fillStyle = pin.color; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke();
      if (pin.label) { c.font = '700 13px ' + FC; const tw = c.measureText(pin.label).width; c.fillStyle = '#ffffffdd'; c.fillRect(p.x + 10, p.y - 36, tw + 8, 18); c.fillStyle = pin.color; c.fillText(pin.label, p.x + 14, p.y - 23); }
    }
  }
}
function ppmAt(pl, pt) { // plans de détail : une planche peut porter plusieurs échelles (zones en points PDF)
  for (const z of pl.zs || []) { const [x0, y0, x1, y1] = z.r; if (pt.x >= x0 && pt.x <= x1 && pt.y >= y0 && pt.y <= y1) return z.ppm; }
  return pl.ppm;
}
function measureInfo(m, pl) {
  const pts = m.pts; const ppm = pts.length ? ppmAt(pl, pts[0]) : pl.ppm; pl = { ...pl, ppm }; const d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) / pl.ppm; let tot = 0; const segs = [];
  for (let i = 1; i < pts.length; i++) { const l = d(pts[i - 1], pts[i]); tot += l; segs.push(l); }
  let area = 0; if (m.type === 'area' && pts.length > 2) { for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; area += a.x * b.y - b.x * a.y; } area = Math.abs(area) / 2 / (pl.ppm * pl.ppm); }
  return { segs, tot, area };
}
function drawMeasures(c) {
  const all = [...V.measures]; if (V.cur) all.push(V.cur);
  for (const m of all) {
    const pg = V.pages.find(p => p.plan && p.plan.id === m.planId); if (!pg || !m.pts.length) continue;
    const sp = m.pts.map(pt => ptToScr(pg, pt)); const info = measureInfo(m, pg.plan);
    c.lineWidth = 2.5; c.strokeStyle = PIG; c.fillStyle = 'rgba(122,76,192,.14)';
    c.beginPath(); sp.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y));
    if (m.type === 'area' && sp.length > 2) { c.closePath(); c.fill(); }
    c.stroke();
    for (const p of sp) { c.beginPath(); c.arc(p.x, p.y, 4.5, 0, 7); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = PIG; c.lineWidth = 2; c.stroke(); }
    c.font = '500 12px ' + FM;
    const tag = (txt, x, y, bg = INK) => { const tw = c.measureText(txt).width; c.fillStyle = bg; roundRect(c, x - tw / 2 - 7, y - 10, tw + 14, 20, 3); c.fill(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText(txt, x, y + 4); c.textAlign = 'left'; };
    const fL = isDet(pg.plan) ? fmtMM : fmtM;
    if (m.type === 'len') {
      info.segs.forEach((l, i) => tag(fL(l), (sp[i].x + sp[i + 1].x) / 2, (sp[i].y + sp[i + 1].y) / 2 - 12));
      if (info.segs.length > 1) { const p = sp[sp.length - 1]; tag('Total ' + fL(info.tot), p.x, p.y + 22, PIG); }
    } else if (sp.length > 2) {
      const cx = sp.reduce((a, p) => a + p.x, 0) / sp.length, cy = sp.reduce((a, p) => a + p.y, 0) / sp.length;
      tag(isDet(pg.plan) ? info.area.toFixed(3).replace('.', ',') + ' m²' : info.area.toFixed(2).replace('.', ',') + ' m²', cx, cy, PIG);
    }
  }
}
function drawCal(c) {
  if (V.mode !== 'calage' || !V.cal) return; const pg = V.pages.find(p => p.plan && p.plan.id === V.cal.planId); if (!pg) return;
  const cross = (pt, col) => { const p = ptToScr(pg, pt); c.strokeStyle = col; c.lineWidth = 2; c.beginPath(); c.moveTo(p.x - 16, p.y); c.lineTo(p.x + 16, p.y); c.moveTo(p.x, p.y - 16); c.lineTo(p.x, p.y + 16); c.stroke(); c.beginPath(); c.arc(p.x, p.y, 8, 0, 7); c.stroke(); return p; };
  if (V.cal.ref) cross(V.cal.ref, '#d63031');
  if (V.cal.p1) { const a = cross(V.cal.p1, '#0984e3'); if (V.cal.p2) { const b = cross(V.cal.p2, '#0984e3'); c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); } }
}


/* --- accrochage aux objets (géométrie vectorielle du PDF) --- */
const snapCache = new Map(), snapReady = new Map();
function buildSnap(plan) {
  if (snapCache.has(plan.id)) return snapCache.get(plan.id);
  const pr = (async () => {
    const page = await getPage(plan); const vp = page.getViewport({ scale: 1 }); const ol = await page.getOperatorList(); const O = pdfjs.OPS;
    const mul = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
    let ctm = [1, 0, 0, 1, 0, 0], col = '', dash = 0; const stack = []; const segs = []; const sty = [], styIds = new Map(); // style du trait (couleur, tireté) de chaque segment
    const sid = () => { const k = col + (dash ? '|d' : ''); let i = styIds.get(k); if (i == null) { i = styIds.size; styIds.set(k, i); } return i; }, pop = () => { const t = stack.pop(); if (t) [ctm, col, dash] = t; else ctm = [1, 0, 0, 1, 0, 0]; };
    const P = (x, y) => { const m = mul(vp.transform, ctm); return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; };
    for (let i = 0; i < ol.fnArray.length && segs.length < 1.6e6; i++) {
      const fn = ol.fnArray[i], a = ol.argsArray[i];
      if (fn === O.save) stack.push([ctm, col, dash]);
      else if (fn === O.restore) pop();
      else if (fn === O.setStrokeRGBColor) col = a.length === 1 ? String(a[0]) : [a[0], a[1], a[2]].join(',');
      else if (fn === O.setDash) dash = a[0] && a[0].length ? 1 : 0;
      else if (fn === O.transform) ctm = mul(ctm, a);
      else if (fn === O.paintFormXObjectBegin) { stack.push([ctm, col, dash]); if (a[0]) ctm = mul(ctm, a[0]); }
      else if (fn === O.paintFormXObjectEnd) pop();
      else if (fn === O.constructPath) {
        const ops = a[0], c = a[1]; let k = 0, cur = null, first = null;
        const st = sid(), add = (p, q) => { if (Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) > 0.05) { segs.push(p[0], p[1], q[0], q[1]); sty.push(st); } };
        for (const op of ops) {
          if (op === O.moveTo) { cur = first = P(c[k], c[k + 1]); k += 2; }
          else if (op === O.lineTo) { const q = P(c[k], c[k + 1]); k += 2; if (cur) add(cur, q); cur = q; }
          else if (op === O.curveTo) { const q = P(c[k + 4], c[k + 5]); k += 6; if (cur) add(cur, q); cur = q; }
          else if (op === O.curveTo2 || op === O.curveTo3) { const q = P(c[k + 2], c[k + 3]); k += 4; if (cur) add(cur, q); cur = q; }
          else if (op === O.closePath) { if (cur && first) add(cur, first); cur = first; }
          else if (op === O.rectangle) { const x = c[k], y = c[k + 1], w = c[k + 2], hh = c[k + 3]; k += 4; const p1 = P(x, y), p2 = P(x + w, y), p3 = P(x + w, y + hh), p4 = P(x, y + hh); add(p1, p2); add(p2, p3); add(p3, p4); add(p4, p1); cur = first = p1; }
        }
      }
    }
    const S = new Float32Array(segs); const CELL = 6; const grid = new Map();
    const key = (i, j) => i * 100000 + j;
    for (let n = 0; n < S.length / 4; n++) {
      const x0 = S[4 * n], y0 = S[4 * n + 1], x1 = S[4 * n + 2], y1 = S[4 * n + 3];
      const L = Math.hypot(x1 - x0, y1 - y0), steps = Math.max(1, Math.ceil(L / CELL)); let last = -1;
      for (let t = 0; t <= steps; t++) { const x = x0 + (x1 - x0) * t / steps, y = y0 + (y1 - y0) * t / steps; const kk = key(Math.floor(x / CELL), Math.floor(y / CELL)); if (kk !== last) { let arr = grid.get(kk); if (!arr) grid.set(kk, arr = []); if (arr[arr.length - 1] !== n) arr.push(n); last = kk; } }
    }
    const res = { S, grid, CELL, key, C: Uint16Array.from(sty), styles: [...styIds.keys()] }; snapReady.set(plan.id, res); requestDraw(); return res;
  })();
  snapCache.set(plan.id, pr); pr.catch(() => snapCache.delete(plan.id));
  return pr;
}
function prepareSnap() { for (const pg of V.pages) if (pg.plan) { const r = scr(pg); if (r.x < V.W && r.y < V.H && r.x + r.w > 0 && r.y + r.h > 0) buildSnap(pg.plan); } }
function snapPt(pg, x, y) {
  const raw = scrToPt(pg, x, y);
  if (!V.snapOn || !pg.plan) return { pt: raw, kind: null };
  const D = snapReady.get(pg.plan.id); if (!D) { buildSnap(pg.plan); return { pt: raw, kind: null }; }
  const r = 16 / (V.s * pg.k); const { S, grid, CELL, key } = D; const seen = new Set(); const cand = [];
  const i0 = Math.floor((raw.x - r) / CELL), i1 = Math.floor((raw.x + r) / CELL), j0 = Math.floor((raw.y - r) / CELL), j1 = Math.floor((raw.y + r) / CELL);
  for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const arr = grid.get(key(i, j)); if (arr) for (const n of arr) if (!seen.has(n)) { seen.add(n); cand.push(n); } if (cand.length > 3000) break; }
  let best = null, bd = r, kind = null;
  for (const n of cand) { for (const e of [0, 2]) { const ex = S[4 * n + e], ey = S[4 * n + e + 1]; const d = Math.hypot(ex - raw.x, ey - raw.y); if (d < bd) { bd = d; best = { x: ex, y: ey }; kind = 'end'; } } }
  if (cand.length < 400) for (let a = 0; a < cand.length; a++) for (let b = a + 1; b < cand.length; b++) {
    const p = cand[a], q = cand[b]; const x1 = S[4 * p], y1 = S[4 * p + 1], x2 = S[4 * p + 2], y2 = S[4 * p + 3], x3 = S[4 * q], y3 = S[4 * q + 1], x4 = S[4 * q + 2], y4 = S[4 * q + 3];
    const den = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4); if (Math.abs(den) < 1e-6) continue;
    const t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / den, u = -((x1 - x2) * (y1 - y3) - (y1 - y2) * (x1 - x3)) / den;
    if (t < -0.001 || t > 1.001 || u < -0.001 || u > 1.001) continue;
    const ix = x1 + t * (x2 - x1), iy = y1 + t * (y2 - y1); const d = Math.hypot(ix - raw.x, iy - raw.y); if (d < bd) { bd = d; best = { x: ix, y: iy }; kind = 'end'; }
  }
  if (!best) { let bd2 = r * 0.6; for (const n of cand) { const x1 = S[4 * n], y1 = S[4 * n + 1], x2 = S[4 * n + 2], y2 = S[4 * n + 3]; const dx = x2 - x1, dy = y2 - y1, L2 = dx * dx + dy * dy; if (!L2) continue; let t = ((raw.x - x1) * dx + (raw.y - y1) * dy) / L2; t = clamp(t, 0, 1); const px = x1 + t * dx, py = y1 + t * dy; const d = Math.hypot(px - raw.x, py - raw.y); if (d < bd2) { bd2 = d; best = { x: px, y: py }; kind = 'line'; } } }
  return best ? { pt: best, kind } : { pt: raw, kind: null };
}
function orthoFix(m, i) {
  if (!V.ortho || m.pts.length < 2) return; const ref = m.pts[i > 0 ? i - 1 : 1], p = m.pts[i];
  m.pts[i] = Math.abs(p.x - ref.x) >= Math.abs(p.y - ref.y) ? { x: p.x, y: ref.y } : { x: ref.x, y: p.y };
}
function hitMeasurePoint(x, y) {
  const all = [...V.measures]; if (V.cur) all.push(V.cur);
  for (const m of all) { const pg = V.pages.find(p => p.plan && p.plan.id === m.planId); if (!pg) continue; for (let i = 0; i < m.pts.length; i++) { const p = ptToScr(pg, m.pts[i]); if (Math.hypot(p.x - x, p.y - y) < 24) return { m, i, pg }; } }
  return null;
}
function addMeasurePoint(x, y) {
  const pg = pageAt(x, y);
  if (!pg || !pg.plan) return null; if (!(pg.plan.ppm > 0)) { toast("Plan non calé : renseignez l'échelle (Menu › Caler un plan)"); return null; }
  const sp = snapPt(pg, x, y);
  const full = V.cur && V.cur.type === 'len' && !V.chain && V.cur.pts.length >= 2;
  if (!V.cur || V.cur.planId !== pg.plan.id || full) { if (V.cur && V.cur.pts.length > 1) V.measures.push(V.cur); V.cur = { planId: pg.plan.id, type: V.mtype, pts: [] }; }
  V.cur.pts.push(sp.pt); orthoFix(V.cur, V.cur.pts.length - 1); V.snapMark = sp.kind ? { pg, pt: sp.pt, kind: sp.kind } : null; requestDraw();
  return { m: V.cur, i: V.cur.pts.length - 1, pg };
}
function drawSnapAndLoupe(c) {
  if (V.snapMark) { const p = ptToScr(V.snapMark.pg, V.snapMark.pt); c.lineWidth = 2; c.strokeStyle = V.snapMark.kind === 'end' ? '#00a37a' : '#e67e22'; if (V.snapMark.kind === 'end') c.strokeRect(p.x - 7, p.y - 7, 14, 14); else { c.beginPath(); c.arc(p.x, p.y, 7, 0, 7); c.stroke(); } }
  if (V.loupe) {
    const R = 62, Z = 3; let cx = clamp(V.loupe.x, R + 4, V.W - R - 4), cy = V.loupe.y - 120;
    if (cy < R + 4) { cy = clamp(V.loupe.y, R + 4, V.H - R - 4); cx = V.loupe.x > V.W / 2 ? V.loupe.x - R - 40 : V.loupe.x + R + 40; }
    if (!V.lcv) V.lcv = document.createElement('canvas');
    const sz = Math.round(2 * R * V.dpr); V.lcv.width = sz; V.lcv.height = sz;
    const lc = V.lcv.getContext('2d'); const src = 2 * R / Z * V.dpr;
    lc.drawImage(V.cv, V.loupe.x * V.dpr - src / 2, V.loupe.y * V.dpr - src / 2, src, src, 0, 0, sz, sz);
    c.save(); c.beginPath(); c.arc(cx, cy, R, 0, 7); c.fillStyle = '#fff'; c.fill(); c.clip(); c.drawImage(V.lcv, cx - R, cy - R, 2 * R, 2 * R);
    c.strokeStyle = '#d63031'; c.lineWidth = 1; c.beginPath(); c.moveTo(cx - 14, cy); c.lineTo(cx + 14, cy); c.moveTo(cx, cy - 14); c.lineTo(cx, cy + 14); c.stroke(); c.restore();
    c.beginPath(); c.arc(cx, cy, R, 0, 7); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
  }
  if (V.drag && V.finger) {
    const t = ptToScr(V.drag.pg, V.drag.m.pts[V.drag.i]);
    c.save(); c.setLineDash([4, 4]); c.lineWidth = 1.5; c.strokeStyle = 'rgba(18,18,18,.55)'; c.beginPath(); c.moveTo(V.finger.x, V.finger.y - 22); c.lineTo(t.x, t.y + 9); c.stroke(); c.setLineDash([]);
    c.lineWidth = 2; c.strokeStyle = PIG; c.beginPath(); c.arc(t.x, t.y, 9, 0, 7); c.stroke(); c.beginPath(); c.moveTo(t.x - 15, t.y); c.lineTo(t.x - 5, t.y); c.moveTo(t.x + 5, t.y); c.lineTo(t.x + 15, t.y); c.moveTo(t.x, t.y - 15); c.lineTo(t.x, t.y - 5); c.stroke(); c.restore();
  }
}

/* --- gestes --- */
function setupGestures() {
  const el = V.cv; const pts = new Map(); let lpT = null, pinch = null, moved = false, t0 = 0, start = null, samples = [], inert = null;
  const stopInert = () => { if (inert) { cancelAnimationFrame(inert); inert = null; V.busy = false; } }; V.stopInert = stopInert;
  let lastTap = null;
  el.addEventListener('pointerdown', e => {
    if (V.mode === 'metre' && e.button === 2) { e.preventDefault(); if (window.MQ) { const r = el.getBoundingClientRect(); MQ.rclick({ x: e.clientX - r.left, y: e.clientY - r.top }, e); } return; } // clic droit : terminer le tracé, sinon menu
    V.lastEv = { alt: e.altKey, shift: e.shiftKey, ctrl: e.ctrlKey || e.metaKey };
    if (e.isPrimary || !pts.size) { pts.clear(); pinch = null; if (V.drag) { V.drag = null; V.loupe = null; V.finger = null; V.dragOff = null; } } // purge des doigts « fantômes » (iOS)
    try { el.setPointerCapture(e.pointerId); } catch { } stopInert(); stopViewAnim();
    const r = el.getBoundingClientRect(); const p = { x: e.clientX - r.left, y: e.clientY - r.top };
    pts.set(e.pointerId, p);
    if (pts.size === 1) {
      moved = false; t0 = performance.now(); start = { ...p }; samples = [{ ...p, t: t0 }]; clearTimeout(lpT);
      if (V.mode === 'metre' && window.MQ && e.button === 0 && MQ.down(p, e)) moved = true; // poignée d'une mesure du métré
      const rectMode = V.mode === 'ping' && V.pinShape === 'rect';
      if (!e.fwd && (V.mode === 'mesure' || rectMode)) {
        const hit = rectMode ? hitRectDraft(p.x, p.y) : hitMeasurePoint(p.x, p.y);
        const touch = e.pointerType !== 'mouse';
        if (hit) { const hp = ptToScr(hit.pg, hit.m.pts[hit.i]); V.drag = hit; V.dragOff = { x: hp.x - p.x, y: hp.y - p.y }; V.finger = touch ? { ...p } : null; V.loupe = { x: hp.x, y: hp.y }; moved = true; requestDraw(); }
        else lpT = setTimeout(() => { if (!moved && pts.size === 1 && !V.drag) { const off = touch ? -FINGER_OFF : 0; const a = rectMode ? addRectPoint(start.x, start.y + off) : addMeasurePoint(start.x, start.y + off); if (a) { V.drag = a; V.dragOff = { x: 0, y: off }; V.finger = touch ? { ...start } : null; moved = true; V.loupe = { x: start.x, y: start.y + off }; if (navigator.vibrate) navigator.vibrate(15); requestDraw(); } } }, 380);
      }
    }
    if (pts.size > 2) { for (const k of [...pts.keys()].slice(0, pts.size - 2)) pts.delete(k); }
    if (pts.size === 2 && Math.hypot(...(([a, b]) => [a.x - b.x, a.y - b.y])([...pts.values()])) < 25) { pts.delete([...pts.keys()][0]); }
    if (pts.size === 2) { clearTimeout(lpT); if (V.drag) { V.drag = null; V.loupe = null; } const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), s: V.s, m: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, tx: V.tx, ty: V.ty }; moved = true; }
  });
  el.addEventListener('mouseleave', () => { if (V.splitCur) { V.splitCur = null; requestDraw(); } });
  el.addEventListener('mousemove', e => { // réticule reporté dans la seconde vue ; survol d'une file qui a une élévation
    if (V.split) { const r = el.getBoundingClientRect(); V.splitCur = { x: e.clientX - r.left, y: e.clientY - r.top, on: 'pane' }; requestDraw(); }
    if (e.buttons || V.mode !== 'nav') { if (V.fileHover) { V.fileHover = null; el.style.cursor = ''; requestDraw(); } return; }
    const r = el.getBoundingClientRect(), hit = hitFile(e.clientX - r.left, e.clientY - r.top), k = hit ? hit.marks[0].key : null; if (k !== V.fileHover) { V.fileHover = k; el.style.cursor = k ? 'pointer' : ''; requestDraw(); } });
  el.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId)) return; const r = el.getBoundingClientRect(); const p = { x: e.clientX - r.left, y: e.clientY - r.top };
    const prev = pts.get(e.pointerId); pts.set(e.pointerId, p);
    if (pts.size >= 2 && pinch) {
      const [a, b] = [...pts.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); const m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      const [mn, mx] = sLimits(); const ns = clamp(pinch.s * d / pinch.d, mn, mx);
      const u = (pinch.m.x - pinch.tx) / pinch.s, v = (pinch.m.y - pinch.ty) / pinch.s;
      gestureStart(); V.s = ns; V.tx = m.x - u * ns; V.ty = m.y - v * ns; clampView(); requestDraw();
    } else if (pts.size === 1 && V.drag) {
      const o = V.dragOff || { x: 0, y: 0 }, q = { x: p.x + o.x, y: p.y + o.y }; if (V.finger) V.finger = { ...p };
      const sp = snapPt(V.drag.pg, q.x, q.y); V.drag.m.pts[V.drag.i] = sp.pt; if (V.drag.m !== V.rdraft) orthoFix(V.drag.m, V.drag.i); if (V.ortho && V.drag.m !== V.rdraft) sp.pt = V.drag.m.pts[V.drag.i]; V.snapMark = sp.kind ? { pg: V.drag.pg, pt: sp.pt, kind: sp.kind } : null; V.loupe = { x: q.x, y: q.y }; requestDraw();
    } else if (pts.size === 1 && window.MQ && MQ.dragging()) { MQ.move(p, e);
    } else if (pts.size === 1) {
      if (!moved && Math.hypot(p.x - start.x, p.y - start.y) > 8) { moved = true; clearTimeout(lpT); }
      if (moved) { gestureStart(); V.tx += p.x - prev.x; V.ty += p.y - prev.y; clampView(); requestDraw(); }
      samples.push({ ...p, t: performance.now() }); if (samples.length > 6) samples.shift();
    }
  });
  const end = e => {
    if (!pts.has(e.pointerId)) return; pts.delete(e.pointerId); clearTimeout(lpT);
    if (window.MQ && MQ.dragging() && pts.size === 0) { MQ.up(); return; }
    if (V.drag && pts.size === 0) { if (V.drag.m === V.rdraft) renderHint(); V.drag = null; V.loupe = null; V.finger = null; V.dragOff = null; requestDraw(); scheduleDetail(); return; }
    if (pts.size === 1) { pinch = null; const [p] = [...pts.values()]; samples = [{ ...p, t: performance.now() }]; return; }
    if (pts.size === 0) {
      pinch = null;
      if (!moved && (performance.now() - t0 < 600 || V.mode === 'metre') && e.type === 'pointerup') {
        if (V.mode !== 'nav') { if (!e.fwd) onTap(start.x, start.y); return; }
        const t = performance.now(); // navigation : double appui = zoom sur le point touché
        if (lastTap && t - lastTap.t < 330 && Math.hypot(start.x - lastTap.x, start.y - lastTap.y) < 40) { lastTap = null; animateZoom(2.2, start.x, start.y); return; }
        lastTap = { x: start.x, y: start.y, t }; if (!e.fwd && (hitPin(start.x, start.y) || hitVec(start.x, start.y) || V.vecSel || hitFile(start.x, start.y))) { lastTap = null; onTap(start.x, start.y); }
        return;
      }
      if (samples.length > 1) {
        const a = samples[0], b = samples[samples.length - 1]; const dt = b.t - a.t;
        if (dt > 0 && performance.now() - b.t < 80) {
          let vx = (b.x - a.x) / dt, vy = (b.y - a.y) / dt; let last = performance.now();
          const step = t => { const d = t - last; last = t; const k = Math.pow(0.93, d / 16); vx *= k; vy *= k; V.tx += vx * d; V.ty += vy * d; clampView(); requestDraw(); if (Math.hypot(vx, vy) > 0.03) inert = requestAnimationFrame(step); else { inert = null; gestureEnd(); } };
          inert = requestAnimationFrame(step); return;
        }
      }
      gestureEnd();
    }
  };
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  el.addEventListener('lostpointercapture', e => { if (pts.has(e.pointerId)) end({ pointerId: e.pointerId, type: 'pointercancel' }); });
  window.addEventListener('blur', () => { pts.clear(); pinch = null; });
  document.addEventListener('visibilitychange', () => { pts.clear(); pinch = null; });
  // iOS Safari : empêche la sélection / loupe système sur appui long
  el.addEventListener('contextmenu', e => e.preventDefault());
  for (const t of [el, $('#hint'), $('#tools'), $('#lots'), $('#top')]) t.addEventListener('touchstart', e => { if (e.cancelable && !(e.target.closest && e.target.closest('button,input,select,textarea'))) e.preventDefault(); }, { passive: false });
  el.addEventListener('touchstart', e => { if (e.cancelable) e.preventDefault(); }, { passive: false });
  document.addEventListener('selectstart', e => { if (!(e.target.closest && e.target.closest('input,textarea,select,[contenteditable]'))) e.preventDefault(); });
  el.addEventListener('wheel', e => {
    e.preventDefault(); stopInert(); stopViewAnim(); const r = el.getBoundingClientRect();
    const sx = e.clientX - r.left, sy = e.clientY - r.top;
    // la molette zoome toujours, sous le curseur (~10 % par cran, quels que soient la souris et le réglage d'affichage de Windows) ; pincement : zoom fin ;
    // Maj + molette, ou balayage horizontal au pavé tactile : déplacement
    const k = e.deltaMode === 1 ? 100 / 3 : e.deltaMode === 2 ? 300 : 1, dx = e.deltaX * k, dy = e.deltaY * k;
    if (e.ctrlKey || e.metaKey) zoomAt(Math.exp(-clamp(e.deltaY, -30, 30) * 0.006), sx, sy);
    else if (e.shiftKey || Math.abs(dx) > Math.abs(dy)) { V.tx -= e.shiftKey && !dx ? dy : dx; if (!e.shiftKey) V.ty -= dy; clampView(); viewChanged(); }
    else if (dy) zoomAt(Math.exp(-clamp(dy, -300, 300) * 0.00095), sx, sy);
  }, { passive: false });
  document.addEventListener('gesturestart', e => e.preventDefault());
  $('#zIn').onclick = () => animateZoom(1.4, V.W / 2, V.H / 2, 180);
  $('#zOut').onclick = () => animateZoom(1 / 1.4, V.W / 2, V.H / 2, 180);
  $('#zFit').onclick = () => fitView(centerPage(), true);
  document.addEventListener('keydown', e => {
    if (e.target.closest && e.target.closest('input,textarea,select') && !(e.key === 'Escape' && e.target.matches('input[type=checkbox],input[type=radio]'))) return;
    if (e.key === 'Escape') { const bds = document.querySelectorAll('.bd'); if (bds.length) bds[bds.length - 1].dispatchEvent(new CustomEvent('close')); else if (V.mode === 'metre' && window.MQ) MQ.esc(); else if (V.mode === 'nav' && V.elvBack) backFromElev(); else setMode('nav'); }
    if (e.key === 'PageUp') { e.preventDefault(); stepLevel(1); }
    if (e.key === 'PageDown') { e.preventDefault(); stepLevel(-1); }
    if (e.key === '+' || e.key === '=') animateZoom(1.4, V.W / 2, V.H / 2, 180);
    if (e.key === '-') animateZoom(1 / 1.4, V.W / 2, V.H / 2, 180);
  });
}
function hitObs(x, y) { let best = null, bd = 24; for (const k of V.obsCl || []) { const d = Math.hypot(k.x - x, k.y - y); if (d < bd) { bd = d; best = k; } } return best; }
function openCluster(k) {
  const spread = Math.max(...k.items.map(a => Math.hypot(a.x - k.x, a.y - k.y))); const [, mx] = sLimits();
  if (spread > 3 && V.s < mx * 0.8) return animateZoom(Math.min(3, 40 / spread + 1.2), k.x, k.y); // on zoome jusqu'à séparer les pastilles
  const sh = sheet(`${k.items.length} constats au même endroit`, k.items.map(({ o }) => h('div', { class: 'card', onclick: () => { sh.close(); obsSheet(o, false); } }, markerEl(o),
    h('div', { class: 'grow' }, h('div', { class: 't' }, `${TYPES[o.type] || ''} · ${STATUS[o.status]}`), h('div', { class: 'd' }, o.desc || '(sans description)')))), [{ label: 'Fermer' }]);
}
function addRectPoint(x, y) {
  const pg = pageAt(x, y); if (!pg || !pg.plan) return null;
  if (!isCal(pg.plan)) { toast('Calez ce plan (point + échelle) avant de poser un superplan'); return null; }
  const sp = snapPt(pg, x, y);
  if (!V.rdraft || V.rdraft.planId !== pg.plan.id || V.rdraft.pts.length >= 2) V.rdraft = { planId: pg.plan.id, pts: [] };
  V.rdraft.pts.push(sp.pt); V.snapMark = sp.kind ? { pg, pt: sp.pt, kind: sp.kind } : null; renderHint(); requestDraw();
  return { m: V.rdraft, i: V.rdraft.pts.length - 1, pg };
}
function finishRect() {
  const r = V.rdraft; if (!r || r.pts.length < 2) return; const pg = V.pages.find(p => p.plan && p.plan.id === r.planId); if (!pg) return;
  const a = toWorld(pg.plan, r.pts[0]), b = toWorld(pg.plan, r.pts[1]);
  if (Math.abs(a.X - b.X) < 0.02 || Math.abs(a.Y - b.Y) < 0.02) return toast('Rectangle trop petit');
  V.rdraft = null; V.snapMark = null; renderHint(); requestDraw();
  pinSheet({ id: uid(), W: { X: Math.min(a.X, b.X), Y: Math.min(a.Y, b.Y) }, W2: { X: Math.max(a.X, b.X), Y: Math.max(a.Y, b.Y) }, levels: 'all', label: '', color: COLORS[1] }, true, pg.level.id);
}
const rectDims = pin => `${fmtM(Math.abs(pin.W2.X - pin.W.X))} × ${fmtM(Math.abs(pin.W2.Y - pin.W.Y))}`;
function hitRectDraft(x, y) {
  const r = V.rdraft; if (!r) return null; const pg = V.pages.find(p => p.plan && p.plan.id === r.planId); if (!pg) return null;
  for (let i = 0; i < r.pts.length; i++) { const p = ptToScr(pg, r.pts[i]); if (Math.hypot(p.x - x, p.y - y) < 24) return { m: r, i, pg }; }
  return null;
}
function hitPin(x, y) {
  let best = null, bd = 22;
  for (const pg of V.pages) { if (!pg.plan || !isCal(pg.plan) || isDet(pg.plan)) continue; for (const pin of myPins()) { if (!pinOnLevel(pin, pg.level.id)) continue; const p = ptToScr(pg, toPlanPt(pg.plan, pin.W));
      if (pin.W2) { const q = ptToScr(pg, toPlanPt(pg.plan, pin.W2)); const x0 = Math.min(p.x, q.x), x1 = Math.max(p.x, q.x), y0 = Math.min(p.y, q.y), y1 = Math.max(p.y, q.y);
        if (x >= x0 - 8 && x <= x1 + 8 && y >= y0 - 26 && y <= y1 + 8) { const dd = Math.min(Math.abs(x - x0), Math.abs(x - x1), Math.abs(y - y0), Math.abs(y - y1), 21); if (!best || dd < bd) { bd = dd; best = pin; } } continue; } const d = Math.min(Math.hypot(p.x - x, p.y - y), Math.hypot(p.x - x, p.y - 27 - y)); if (d < bd) { bd = d; best = pin; } } }
  return best;
}
function onTap(x, y) {
  const pg = pageAt(x, y);
  if (V.mode === 'metre') { if (window.MQ) MQ.tap(x, y); return; }
  if (V.mode === 'nav') { const pin = hitPin(x, y); if (pin) return CP ? pinInfo(pin) : pinSheet(pin, false); const vo = hitVec(x, y); if (vo) return vecSheet(vo); if (V.vecSel) { V.vecSel = null; requestDraw(); return; } const fl = hitFile(x, y); if (fl) openFile(fl); return; }
  if (V.mode === 'mesure') {
    addMeasurePoint(x, y); return;
  }
  if (V.mode === 'ping') {
    if (V.pinShape === 'rect') { if (V.rdraft && V.rdraft.pts.length === 2 && hitRectDraft(x, y)) return; if (!V.rdraft || V.rdraft.pts.length < 2) { const pin = !V.rdraft && hitPin(x, y); if (pin) return pinSheet(pin, false); } addRectPoint(x, y); return; }
    const pin = hitPin(x, y); if (pin) return pinSheet(pin, false);
    if (!pg || !pg.plan) return; if (!isCal(pg.plan)) return toast('Calez ce plan (point + échelle) avant de poser un superplan');
    return pinSheet({ id: uid(), W: toWorld(pg.plan, scrToPt(pg, x, y)), levels: 'all', label: '', color: COLORS[1] }, true, pg.level.id);
  }
  if (V.mode === 'obs') {
    const k = hitObs(x, y); if (k) return k.items.length > 1 ? openCluster(k) : obsSheet(k.items[0].o, false);
    if (!pg || !pg.plan) return toast('Touchez un plan');
    const pt = scrToPt(pg, x, y);
    const no = { id: uid(), num: nextNum(), levelId: pg.level.id, lotId: V.lotId, pos: { x: pt.x, y: pt.y, lotId: pg.plan.lotId, planId: pg.plan.id },
      W: isCal(pg.plan) ? toWorld(pg.plan, pt) : null, type: 'afaire', stId: '', baremeId: '', amount: 0, desc: '', photos: [], status: 'ouverte', at: now(), author: META.author.name || '' };
    return obsSheet(no, true);
  }
  if (V.mode === 'calage') return calTap(pg, x, y);
}
function contractAmount(b, stId) { const m = b.amounts || {}; if (stId && m[stId] != null && m[stId] !== '') return Number(m[stId]); if (stId && Object.keys(m).length) return null; return b.amount ? Number(b.amount) : null; }
const nextNum = () => P.obs.reduce((m, o) => Math.max(m, o.num || 0), 0) + 1;

/* --- modes / barre d'outils --- */
function setMode(m) {
  const prevMode = V.mode;
  if (V.mode === 'mesure' && m !== 'mesure') { if (V.cur && V.cur.pts.length > 1) V.measures.push(V.cur); V.cur = null; }
  if (m !== 'calage') V.cal = null;
  if (m !== 'ping') V.rdraft = null;
  if (m === 'mesure' || m === 'calage' || m === 'ping' || m === 'metre') prepareSnap(); if (m !== 'mesure' && m !== 'ping' && m !== 'metre') V.snapMark = null;
  V.mode = m; document.querySelectorAll('#tools button[data-mode]').forEach(b => { b.classList.toggle('on', b.dataset.mode === m); b.setAttribute('aria-pressed', b.dataset.mode === m ? 'true' : 'false'); });
  if (window.MQ) MQ.mode(m, prevMode);
  if (V.split) placeSplit();
  renderHint(); requestDraw();
}
function renderHint() {
  const hint = $('#hintWrap'), txt = $('#hintTxt'), btns = $('#hintBtns'); btns.innerHTML = '';
  const B = (l, f, cls = '') => h('button', { class: 'btn sm ' + cls, onclick: f }, l);
  if (V.mode === 'nav' || V.mode === 'metre') { hint.hidden = true; return; }
  hint.hidden = false;
  $('#hint').classList.toggle('compact', V.mode === 'mesure' || V.mode === 'obs' || V.mode === 'ping');
  if (V.mode === 'mesure') {
    txt.textContent = '';
    const seg = h('div', { class: 'seg', style: 'min-width:150px' }, h('button', { class: V.mtype === 'len' ? 'on' : '', onclick: () => { V.mtype = 'len'; finishMeasure(); renderHint(); } }, 'Longueur'), h('button', { class: V.mtype === 'area' ? 'on' : '', onclick: () => { V.mtype = 'area'; finishMeasure(); renderHint(); } }, 'Surface'));
    const I = (name, title, f, cls = '') => h('button', { class: 'btn sm ib2 ' + cls, title, 'aria-label': title, onclick: f }, ic(name));
    const T = (k, on, off) => { V[k] = !V[k]; localStorage.setItem(k === 'chain' ? 'mchain' : 'mortho', V[k] ? '1' : '0'); if (k === 'chain') finishMeasure(); renderHint(); requestDraw(); toast(V[k] ? on : off); };
    btns.append(...[seg, I('ortho', V.ortho ? 'Ortho activé' : 'Ortho coupé', () => T('ortho', 'Ortho activé : traits horizontaux / verticaux', 'Ortho coupé'), V.ortho ? 'dark' : ''),
      V.mtype === 'len' ? I('chain', V.chain ? 'Cotation continue' : 'Cotation simple', () => T('chain', 'Cotation continue activée', 'Cotation simple (2 points)'), V.chain ? 'dark' : '') : null].filter(Boolean));
    btns.append(...[I('magnet', V.snapOn ? 'Accrochage activé' : 'Accrochage coupé', () => { V.snapOn = !V.snapOn; V.snapMark = null; renderHint(); requestDraw(); toast(V.snapOn ? 'Accrochage activé' : 'Accrochage coupé'); }, V.snapOn ? 'dark' : ''),
      (V.chain || V.mtype === 'area') ? I('plus', 'Nouvelle mesure', finishMeasure) : null, I('undo', 'Annuler le dernier point', undoPoint), I('trash', 'Effacer les mesures', () => { V.measures = []; V.cur = null; V.snapMark = null; requestDraw(); }, 'danger')].filter(Boolean));
  } else if (V.mode === 'ping') {
    const rect = V.pinShape === 'rect', d = V.rdraft ? V.rdraft.pts.length : 0;
    txt.textContent = !rect ? 'Touchez le plan.' : d === 0 ? '1er coin.' : d === 1 ? 'Coin opposé.' : 'Ajustez, validez.';
    const seg = segCtrl([['point', 'Point'], ['rect', 'Rectangle']], V.pinShape, v => { V.pinShape = v; localStorage.setItem('pshape', v); V.rdraft = null; renderHint(); requestDraw(); });
    const I = (name, title, f, cls = '') => h('button', { class: 'btn sm ib2 ' + cls, title, 'aria-label': title, onclick: f }, ic(name));
    btns.append(...[seg, rect ? I('magnet', V.snapOn ? 'Accrochage activé' : 'Accrochage coupé', () => { V.snapOn = !V.snapOn; V.snapMark = null; renderHint(); requestDraw(); }, V.snapOn ? 'dark' : '') : null,
      rect && d ? I('undo', 'Annuler le dernier coin', () => { V.rdraft.pts.pop(); if (!V.rdraft.pts.length) V.rdraft = null; V.snapMark = null; renderHint(); requestDraw(); }) : null,
      rect && d === 2 ? B([ic('check'), 'Valider'], finishRect, 'pri') : null].filter(Boolean));
  }
  else if (V.mode === 'obs') { txt.textContent = 'Touchez le plan pour un nouveau constat, ou une pastille pour l\'ouvrir.'; if (!CP) btns.append(B([ic('list'), 'Liste'], obsListSheet)); }
  else if (V.mode === 'calage') {
    const st = V.cal && V.cal.step; const pl = V.cal && P.plans.find(p => p.id === V.cal.planId);
    const where = pl ? ` (${levelById(pl.levelId)?.name} · ${lotById(pl.lotId)?.name})` : '';
    txt.textContent = !st || st === 'ref' ? `Calage${where} : touchez le point de référence commun à tous les plans (ex. intersection d'axes A/1).`
      : st === 'p1' ? 'Touchez le 1er point d\'une cote connue.' : st === 'p2' ? 'Touchez le 2e point de la cote.' : 'Renseignez l\'échelle.';
    btns.append(B('Annuler', () => setMode('nav')));
  }
}
function undoPoint() {
  if (!V.cur && V.measures.length) V.cur = V.measures.pop();
  if (V.cur) { V.cur.pts.pop(); if (!V.cur.pts.length) V.cur = null; }
  V.snapMark = null; requestDraw();
}
function finishMeasure() { if (V.cur && V.cur.pts.length > 1) V.measures.push(V.cur); V.cur = null; requestDraw(); }

/* --- lots --- */
const noAcc = t => (t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
function lotFam(l) {
  if (l.fam && l.fam.trim()) return l.fam.trim(); const n = noAcc(l.name);
  if (/\bssi\b|\bsdi\b|cmsi|incendie|desenfum/.test(n)) return 'SSI';
  if (/cfo|cfa|elec|courant|cable|appel malade|\bvdi\b/.test(n)) return 'Élec';
  if (/plomb|\bplb\b|cvc|chauff|ventil|clim|reserv|fluide|sanitaire/.test(n)) return 'Fluides';
  if (/archi|plafond|cloison|platr|\bcls\b|gros|\bgo\b|structure|beton|facade|menuis/.test(n)) return 'Archi';
  return 'Autres';
}
const lotHidden = l => /^masqu/i.test(l.fam || ''); // famille « Masqué » : lot absent du bandeau, toujours proposé comme « Lot concerné » d'un constat
const shownLots = () => lots().filter(l => !lotHidden(l));
function lotFams() { const m = new Map(); for (const l of shownLots()) { const f = lotFam(l); if (!m.has(f)) m.set(f, []); m.get(f).push(l); } return [...m.entries()]; } // dans l'ordre des lots
const lotHasPlan = l => P.plans.some(p => p.lotId === l.id && !p.archived);
function renderLots() {
  const nav = $('#lots'); nav.innerHTML = ''; const cur = lotById(V.lotId), fams = lotFams();
  const st = document.documentElement.style; st.setProperty('--lot', (cur && cur.color) || INK); st.setProperty('--lot-fg', fgOn((cur && cur.color) || INK));
  const chip = l => h('button', { class: 'chip' + (l.id === V.lotId ? ' on' : '') + (lotHasPlan(l) ? '' : ' dim'), onclick: () => switchLot(l.id) }, h('i', { style: 'background:' + l.color }), l.name);
  if (fams.length < 2 || shownLots().length <= 5) for (const l of shownLots()) nav.append(chip(l));
  else { // une famille à la fois : le bouton de gauche ouvre le choix des familles et de leurs lots
    const fam = cur && !lotHidden(cur) ? lotFam(cur) : fams[0][0];
    nav.append(h('button', { class: 'chip fam', onclick: lotPicker, 'aria-label': 'Changer de famille de lots' }, ic('grid'), fam, ic('chev-down')));
    for (const l of (fams.find(f => f[0] === fam) || fams[0])[1]) nav.append(chip(l));
  }
  const on = nav.querySelector('.on'); if (on) on.scrollIntoView({ inline: 'nearest', block: 'nearest' });
}
function lotPicker() {
  const sh = sheet('Lots', lotFams().map(([f, ls]) => [h('div', { class: 'tl' }, f, ls.every(l => l.detail) ? h('span', { style: 'font-weight:500;text-transform:none;letter-spacing:0;opacity:.75' }, ' — valables à tous les niveaux') : null), h('div', { class: 'lotgrid' }, ls.map(l =>
    h('button', { class: 'lotbtn' + (l.id === V.lotId ? ' on' : '') + (lotHasPlan(l) ? '' : ' dim'), onclick: () => { sh.close(); switchLot(l.id); } }, h('i', { style: 'background:' + l.color }), h('span', null, l.name))))]));
}
function switchLot(id) {
  if (id === V.lotId) return; const wasDet = V.pages.some(p => p.plan && isDet(p.plan)), nb = basePlan(id, V.levelId);
  if (!isDetLot(V.lotId)) V.backLot = V.lotId;
  snapFade(); V.lotId = id; META.lastLot = id; saveMeta(); relayout(!(wasDet || (nb && isDet(nb)))); // une planche de détail se recadre en entier
}

/* ================= DEUX VUES SYNCHRONISÉES =================
   V.split = { lotId, levelId (null : même niveau que le plan affiché) }. La seconde vue montre un autre plan au même endroit du chantier et au même zoom :
   elle partage la transformation de la vue principale (deux cadres de même taille), si bien que se déplacer dans l'une déplace l'autre.
   Les outils (mesure, constat, métré…) agissent dans la vue principale ; la seconde vue sert à naviguer et à lire. */
const splitPlan = () => { const s = V.split; if (!s || !P) return null; const pl = activePlan(s.lotId, s.levelId || V.levelId); return pl && isCal(pl) && !isDet(pl) ? pl : null; };
function splitPage() {
  const pg = V.pages[0], o = splitPlan(); if (!o || !pg || !pg.plan || !isCal(pg.plan) || isDet(pg.plan)) return null;
  const k = 100 / o.ppm; return { level: levelById(V.split.levelId) || pg.level, plan: o, k, w: o.w * k, h: o.h * k, x: -o.ref.x * k, y: pg.y + pg.plan.ref.y * pg.k - o.ref.y * k, split: true };
}
let splitEl = null;
function setSplit(v) { V.split = v; V.splitCur = null; placeSplit(); renderSplitBar(); renderBases(); viewChanged(); }
function buildSplit() {
  const cv = h('canvas', { id: 'cv2' }), main = V.cv;
  splitEl = h('div', { id: 'splitPane' }, cv, h('div', { id: 'splitMsg', hidden: '' }), h('div', { id: 'splitBar' })); document.body.append(splitEl);
  // les gestes faits dans la seconde vue sont rejoués dans la vue principale, au même endroit du cadre : une seule logique de déplacement
  const shift = e => { const a = main.getBoundingClientRect(), b = cv.getBoundingClientRect(); return { clientX: e.clientX - b.left + a.left, clientY: e.clientY - b.top + a.top }; };
  const fwd = e => { const ev = new PointerEvent(e.type, { cancelable: true, pointerId: e.pointerId + 1000, pointerType: e.pointerType, isPrimary: e.isPrimary, button: e.button, buttons: e.buttons, ctrlKey: e.ctrlKey, shiftKey: e.shiftKey, altKey: e.altKey, metaKey: e.metaKey, ...shift(e) }); ev.fwd = true; main.dispatchEvent(ev); };
  cv.addEventListener('pointerdown', e => { try { cv.setPointerCapture(e.pointerId); } catch { } fwd(e); });
  for (const t of ['pointermove', 'pointerup', 'pointercancel']) cv.addEventListener(t, fwd);
  cv.addEventListener('wheel', e => { e.preventDefault(); main.dispatchEvent(new WheelEvent('wheel', { cancelable: true, deltaX: e.deltaX, deltaY: e.deltaY, deltaMode: e.deltaMode, ctrlKey: e.ctrlKey, shiftKey: e.shiftKey, metaKey: e.metaKey, ...shift(e) })); }, { passive: false });
  cv.addEventListener('contextmenu', e => e.preventDefault()); cv.addEventListener('touchstart', e => { if (e.cancelable) e.preventDefault(); }, { passive: false });
  cv.addEventListener('mousemove', e => { const b = cv.getBoundingClientRect(); V.splitCur = { x: e.clientX - b.left, y: e.clientY - b.top, on: 'main' }; requestDraw(); });
  cv.addEventListener('mouseleave', () => { if (V.splitCur) { V.splitCur = null; requestDraw(); } });
}
function placeSplit() { // partage le cadre du plan en deux : côte à côte si l'écran est large, l'une sous l'autre sinon
  const vp = $('#vp'); vp.style.marginRight = ''; vp.style.marginBottom = '';
  const on = !!V.split && V.mode !== 'metre', b = $('#bSplit'); if (b) { b.classList.toggle('on', !!V.split); b.setAttribute('aria-pressed', V.split ? 'true' : 'false'); }
  if (!on) { if (splitEl) splitEl.hidden = true; return; }
  if (!splitEl) buildSplit();
  const r = vp.getBoundingClientRect(), side = r.width >= r.height, w = side ? Math.floor(r.width / 2) : r.width, hh = side ? r.height : Math.floor(r.height / 2);
  if (side) vp.style.marginRight = (r.width - w) + 'px'; else vp.style.marginBottom = (r.height - hh) + 'px';
  Object.assign(splitEl.style, { left: (side ? r.left + w : r.left) + 'px', top: (side ? r.top : r.top + hh) + 'px', width: (side ? r.width - w : r.width) + 'px', height: (side ? r.height : r.height - hh) + 'px' });
  splitEl.classList.toggle('below', !side); splitEl.hidden = false;
}
function renderSplitBar() {
  if (!splitEl || !V.split) return; const bar = $('#splitBar'), l = lotById(V.split.lotId), pl = splitPlan(), lv = levelById(V.split.levelId || V.levelId);
  bar.replaceChildren(h('button', { class: 'nm', title: 'Changer le plan de la seconde vue', onclick: () => supSheet('split') }, h('i', { style: `background:${(l && l.color) || INK}` }),
    h('span', null, [l ? l.name : 'Plan', lv ? lv.name : '', pl ? 'ind. ' + (pl.indice || '—') : ''].filter(Boolean).join(' · ')), ic('chev-down')),
    h('button', { class: 'x', 'aria-label': 'Fermer la seconde vue', title: 'Fermer la seconde vue', onclick: () => setSplit(null) }, ic('x')));
}
function splitWhy() { const pg = V.pages[0], l = lotById(V.split.lotId), lv = levelById(V.split.levelId || V.levelId);
  return !pg || !pg.plan ? 'Affichez un plan dans la vue principale.' : isDet(pg.plan) ? 'Une feuille de détail n’a pas de seconde vue : revenez à un plan de niveau.' : !isCal(pg.plan) ? 'Le plan affiché n’est pas calé : la seconde vue ne peut pas se placer.' : `Pas de plan « ${l ? l.name : '—'} » calé au ${lv ? lv.name : 'niveau'}.`; }
function drawCross(c, x, y) { c.save(); c.strokeStyle = PIG; c.lineWidth = 1.5; c.beginPath(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { c.moveTo(x + dx * 5, y + dy * 5); c.lineTo(x + dx * 22, y + dy * 22); } c.stroke(); c.beginPath(); c.arc(x, y, 1.5, 0, 7); c.fillStyle = PIG; c.fill(); c.restore(); }
function drawSplit() {
  if (!splitEl || splitEl.hidden) return; const cv = splitEl.firstChild, W = cv.clientWidth, H = cv.clientHeight, w = Math.round(W * V.dpr), hh = Math.round(H * V.dpr);
  if (cv.width !== w || cv.height !== hh) { cv.width = w; cv.height = hh; }
  const c = cv.getContext('2d'); c.setTransform(V.dpr, 0, 0, V.dpr, 0, 0); c.fillStyle = BOARD; c.fillRect(0, 0, W, H); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
  const sp = splitPage(), msg = $('#splitMsg'); if (!sp) { const t = splitWhy(); if (msg.textContent !== t) msg.textContent = t; msg.hidden = false; return; } msg.hidden = true;
  const r = scr(sp); c.fillStyle = '#fff'; c.fillRect(r.x, r.y, r.w, r.h); const b = V.bmps.get(sp.plan.id);
  if (b && b.cv) c.drawImage(b.cv, r.x, r.y, r.w, r.h); else { c.fillStyle = '#59635F'; c.font = '14px ' + FS; c.textAlign = 'center'; c.fillText(b && b.err === 'missing' ? 'Plan en cours de téléchargement…' : 'Chargement…', Math.max(r.x, 0) + Math.min(W, r.w) / 2, Math.max(r.y, 0) + 60); c.textAlign = 'left'; }
  for (const d of V.details) if (d.planId === sp.plan.id) { const q = scrRect(d.x, d.y, d.w, d.h); c.drawImage(d.cv, q.x, q.y, q.w, q.h); }
  if (sp.plan.vec) drawVec(c, sp, r);
  c.strokeStyle = '#87938B'; c.lineWidth = 1; c.strokeRect(r.x + .5, r.y + .5, r.w - 1, r.h - 1);
  if (V.splitCur && V.splitCur.on === 'pane') drawCross(c, V.splitCur.x, V.splitCur.y);
}

/* ================= FILES DE TRAME → ÉLÉVATIONS =================
   Sur un plan dont le lot porte ses files (lot.ax : { x: {A: X…}, y: {1: Y…} }, en mètres dans le repère du chantier), toucher une file ouvre
   l'élévation associée. Lien : lot de détail avec lot.elv = [{ f, z: [file, file], r: [x0, y0, x1, y1], o, k }] (r : partie de la feuille à cadrer ;
   o, k : abscisse feuille = o + X·k), sinon lu dans le nom du lot (« Élévation file 3 K/J », « Élévations files 1 et 2 »). */
function elevLinks() {
  const out = []; if (!P) return out;
  for (const l of shownLots()) {
    if (!l.detail || !P.plans.some(p => p.lotId === l.id && !p.archived)) continue;
    let ls = l.elv;
    if (!ls && /l[ée]vation|coupe sur file/i.test(l.name || '')) { const m = /files?\s+(\d+)(?:\s+et\s+(\d+))?(?:\s+([A-Z])\s*\/\s*([A-Z])\b)?/i.exec(l.name); if (m) ls = [m[1], m[2]].filter(Boolean).map(f => ({ f, z: m[3] ? [m[3].toUpperCase(), m[4].toUpperCase()] : null })); }
    for (const k of ls || []) out.push({ ...k, f: String(k.f), lot: l });
  }
  return out;
}
function fileMarks() { // files du plan affiché qui ont une élévation, avec leur position à l'écran
  if (V.mode !== 'nav' || !P) return []; const lot = lotById(V.lotId), ax = lot && !lot.detail && lot.ax; if (!ax) return [];
  const pg = V.pages.find(p => p.plan && p.plan.lotId === V.lotId && isCal(p.plan) && !isDet(p.plan)); if (!pg) return [];
  const L = elevLinks(), out = [], r = scr(pg), pl = pg.plan;
  for (const o of ['y', 'x']) for (const [f, v] of Object.entries(ax[o] || {})) {
    const links = L.filter(k => k.f === f); if (!links.length) continue;
    const s = ptToScr(pg, o === 'y' ? { x: 0, y: v * pl.ppm + pl.ref.y } : { x: v * pl.ppm + pl.ref.x, y: 0 });
    out.push({ f, o, key: o + f, pos: o === 'y' ? s.y : s.x, a: Math.max(o === 'y' ? r.x : r.y, 0), b: Math.min(o === 'y' ? r.x + r.w : r.y + r.h, o === 'y' ? V.W : V.H), links, pg, ax });
  }
  return out.filter(m => m.b > m.a && m.pos > -1 && m.pos < (m.o === 'y' ? V.H : V.W) + 1).sort((a, b) => a.o === b.o ? a.pos - b.pos : a.o < b.o ? 1 : -1);
}
function drawFiles(c) {
  V.fileTags = []; const M = fileMarks(); if (!M.length) return;
  c.save(); c.font = '700 12px ' + FC; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  for (const m of M) {
    const hot = V.fileHover === m.key; c.strokeStyle = PIG; c.globalAlpha = hot ? 1 : .45; c.lineWidth = hot ? 2.5 : 1.25; c.setLineDash(hot ? [] : [10, 5]);
    c.beginPath(); if (m.o === 'y') { c.moveTo(m.a, m.pos); c.lineTo(m.b, m.pos); } else { c.moveTo(m.pos, m.a); c.lineTo(m.pos, m.b); } c.stroke(); c.setLineDash([]); c.globalAlpha = 1;
    const t = 'File ' + m.f + (hot ? ' : ' + (m.links.length > 1 ? m.links.length + ' élévations' : 'élévation') : ''), w = c.measureText(t).width + 14; // le détail s'affiche au survol
    let x = m.o === 'y' ? m.a + 8 : m.pos - w / 2, y = m.o === 'y' ? m.pos - 10 : m.a + 34;
    for (let n = 0; n < 6; n++) { const g = V.fileTags.find(g => x < g.x + g.w + 4 && x + w + 4 > g.x && Math.abs(y - g.y) < 22); if (!g) break; if (m.o === 'y') x = g.x + g.w + 6; else y = g.y + 24; }
    c.fillStyle = PIG; c.fillRect(x, y, w, 20); if (hot) { c.strokeStyle = INK; c.lineWidth = 2; c.strokeRect(x - 1, y - 1, w + 2, 22); } c.fillStyle = '#fff'; c.fillText(t, x + 7, y + 14.5);
    V.fileTags.push({ x, y, w, h: 20, m });
  }
  c.restore();
}
function hitFile(x, y) {
  if (V.mode !== 'nav') return null; const tag = (V.fileTags || []).find(g => x >= g.x - 4 && x <= g.x + g.w + 4 && y >= g.y - 6 && y <= g.y + g.h + 6); if (tag) return { marks: [tag.m], X: null };
  const tol = matchMedia('(pointer:coarse)').matches ? 14 : 8;
  const near = fileMarks().map(m => ({ m, d: Math.abs((m.o === 'y' ? y : x) - m.pos), t: m.o === 'y' ? x : y })).filter(q => q.d <= tol && q.t >= q.m.a && q.t <= q.m.b).sort((a, b) => a.d - b.d);
  if (!near.length) return null; const o = near[0].m.o, marks = near.filter(q => q.m.o === o && q.d - near[0].d <= 6).map(q => q.m), pg = marks[0].pg, p0 = ptToScr(pg, { x: 0, y: 0 });
  const pt = { x: (x - p0.x) / (pg.k * V.s), y: (y - p0.y) / (pg.k * V.s) }, W = toWorld(pg.plan, pt);
  return { marks, X: o === 'y' ? W.X : W.Y }; // abscisse du point touché, le long de la file
}
function openFile(hit) {
  const ax = hit.marks[0].ax, along = hit.marks[0].o === 'y' ? ax.x || {} : ax.y || {};
  const zone = k => k.z && along[k.z[0]] != null && along[k.z[1]] != null ? [Math.min(along[k.z[0]], along[k.z[1]]), Math.max(along[k.z[0]], along[k.z[1]])] : null;
  // une élévation partielle (« K/J ») n'est proposée qu'au droit de sa zone, sauf si la file n'en a pas d'autre
  const links = [...hit.marks].sort((a, b) => a.f < b.f ? -1 : 1).flatMap(m => { if (hit.X == null) return m.links; const inz = m.links.filter(k => { const z = zone(k); return !z || (hit.X >= z[0] - 1.5 && hit.X <= z[1] + 1.5); }); return inz.length ? inz : m.links; });
  if (links.length === 1) return openElev(links[0], hit.X);
  const fs = [...new Set(links.map(k => k.f))];
  const sh = sheet((fs.length > 1 ? 'Files ' + fs.join(' et ') : 'File ' + fs[0]) + ' : élévations', links.map(k => { const pl = P.plans.find(p => p.lotId === k.lot.id && !p.archived);
    return h('button', { class: 'list-btn', onclick: () => { sh.close(); openElev(k, hit.X); } }, h('i', { style: 'font-family:var(--cond);font-weight:700' }, k.f),
      h('span', { style: 'display:flex;flex-direction:column;gap:2px;min-width:0' }, k.lot.name, h('span', { class: 'muted' }, ['indice ' + ((pl && pl.indice) || '—'), k.z ? 'entre les files ' + k.z.join(' et ') : '', pl && !isCal(pl) ? 'non calée' : ''].filter(Boolean).join(' · '))), ic('chev', 'chev')); }), [{ label: 'Fermer' }]);
}
function openElev(k, X) {
  closeAllSheets(); const back = { lotId: V.lotId, levelId: V.levelId, s: V.s, tx: V.tx, ty: V.ty };
  V.fileHover = null; V.cv.style.cursor = ''; V.elvBack = back; V.elvMark = null; switchLot(k.lot.id);
  const pg = V.pages.find(p => p.plan && p.plan.lotId === k.lot.id);
  if (pg && k.r) { // cadrage sur l'élévation de cette file, centrée sur le point touché
    const [x0, y0, x1, y1] = k.r, at = k.k && X != null, cx = at ? clamp(k.o + X * k.k, x0, x1) : (x0 + x1) / 2, cy = (y0 + y1) / 2, pp = pg.k * V.s;
    const f = Math.min(V.H * .94 / ((y1 - y0) * pp), V.W * .94 / ((at ? Math.min(x1 - x0, 30 * k.k) : x1 - x0) * pp));
    const c0 = ptToScr(pg, { x: cx, y: cy }); zoomAt(f, c0.x, c0.y); V.tx += V.W / 2 - c0.x; V.ty += V.H / 2 - c0.y; clampView(); viewChanged();
    if (at) V.elvMark = { lotId: k.lot.id, x: cx, y0, y1 };
  }
  renderBackBtn(); requestDraw();
}
function drawElvMark(c) { // repère du point touché sur le plan, reporté sur l'élévation
  const e = V.elvMark; if (!e || e.lotId !== V.lotId) return; const pg = V.pages.find(p => p.plan && p.plan.lotId === e.lotId); if (!pg) return;
  const a = ptToScr(pg, { x: e.x, y: e.y0 }), b = ptToScr(pg, { x: e.x, y: e.y1 }); c.save(); c.strokeStyle = PIG; c.globalAlpha = .7; c.lineWidth = 1.5; c.setLineDash([10, 5]); c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke();
  c.setLineDash([]); c.globalAlpha = 1; c.fillStyle = PIG; c.beginPath(); c.moveTo(a.x - 7, a.y - 12); c.lineTo(a.x + 7, a.y - 12); c.lineTo(a.x, a.y); c.closePath(); c.fill(); c.restore();
}
function renderBackBtn() {
  if (V.elvBack && (!isDetLot(V.lotId) || !lotById(V.elvBack.lotId))) { V.elvBack = null; V.elvMark = null; }
  let b = $('#backBtn'); if (!V.elvBack) { if (b) b.hidden = true; return; }
  if (!b) { b = h('button', { id: 'backBtn', class: 'phase-btn', onclick: backFromElev }); for (const ev of ['pointerdown', 'mousedown', 'touchstart', 'dblclick']) b.addEventListener(ev, e => e.stopPropagation()); $('#vp').append(b); }
  const l = lotById(V.elvBack.lotId); b.hidden = false; b.replaceChildren(ic('undo'), 'Retour au plan' + (l ? ' ' + l.name.replace(/^GO\s*[–-]\s*/, '').toLowerCase() : ''));
}
function backFromElev() {
  const b = V.elvBack; if (!b) return; V.elvBack = null; V.elvMark = null; switchLot(b.lotId); if (V.levelId !== b.levelId) gotoLevel(b.levelId, false);
  V.s = b.s; V.tx = b.tx; V.ty = b.ty; clampView(); viewChanged(); renderBackBtn();
}

/* ---------- calage ---------- */
function startCalage(plan) {
  closeAllSheets();
  if (plan) { if (V.lotId !== plan.lotId) { V.lotId = plan.lotId; relayout(true); } gotoLevel(plan.levelId, true); }
  setMode('calage'); V.cal = { planId: plan ? plan.id : null, step: 'ref' }; renderHint();
}
function calTap(pg, x, y) {
  if (!pg || !pg.plan) return;
  if (V.cal.planId && pg.plan.id !== V.cal.planId && V.cal.step !== 'ref') return toast('Touchez le même plan');
  const sp = snapPt(pg, x, y); const pt = sp.pt; V.snapMark = sp.kind ? { pg, pt, kind: sp.kind } : null;
  if (V.cal.step === 'ref') { V.cal.planId = pg.plan.id; V.cal.ref = pt; V.cal.step = 'scale'; renderHint(); requestDraw(); return scaleSheet(pg.plan); }
  if (V.cal.step === 'p1') { V.cal.p1 = pt; V.cal.step = 'p2'; renderHint(); requestDraw(); return; }
  if (V.cal.step === 'p2') {
    V.cal.p2 = pt; requestDraw();
    const inp = h('input', { type: 'number', step: '0.01', inputmode: 'decimal', placeholder: 'ex. 5,40' });
    const sh = sheet('Distance réelle', [h('label', { class: 'fld' }, h('span', null, 'Longueur de la cote (m)'), inp)], [
      { label: 'Annuler', onClick: () => setMode('nav') },
      { label: 'Valider', cls: 'pri', onClick: () => { const m = parseFloat(String(inp.value).replace(',', '.')); if (!(m > 0)) { toast('Distance invalide'); return false; } const d = Math.hypot(V.cal.p1.x - V.cal.p2.x, V.cal.p1.y - V.cal.p2.y); finishCal(d / m); } }]);
    setTimeout(() => inp.focus(), 100); return sh;
  }
}
function scaleSheet(plan) {
  const cur = plan.ppm ? Math.round(1000 / (plan.ppm * 25.4 / 72)) : 100;
  const inp = h('input', { type: 'number', value: String(cur), inputmode: 'numeric' });
  const body = [h('div', { class: 'note' }, 'Point de référence posé. Indiquez maintenant l\'échelle du plan.'),
    h('label', { class: 'fld' }, h('span', null, 'Échelle 1 / …'), inp),
    h('div', { class: 'muted' }, 'Valable si le PDF est à la taille réelle du tirage. Sinon, mesurez une cote connue (plus fiable).')];
  const acts = [{ label: 'Annuler', cls: 'left', onClick: () => setMode('nav') },
    { label: 'Mesurer une cote', onClick: () => { V.cal.step = 'p1'; renderHint(); } }];
  if (plan.ppm) acts.push({ label: 'Garder l\'échelle', onClick: () => finishCal(plan.ppm) });
  acts.push({ label: 'Valider 1/' , cls: 'pri', onClick: () => { const d = parseFloat(inp.value); if (!(d > 0)) { toast('Échelle invalide'); return false; } finishCal(1000 / d * 72 / 25.4); } });
  inp.addEventListener('input', () => { const b = [...document.querySelectorAll('.sh-f .pri')].pop(); if (b) b.textContent = 'Valider 1/' + inp.value; });
  const sh = sheet('Échelle du plan', body, acts, { onClose: () => { } });
  sh.box.querySelector('.sh-f .pri').textContent = 'Valider 1/' + inp.value;
  return sh;
}
function finishCal(ppm) {
  const pl = P.plans.find(p => p.id === V.cal.planId); if (!pl) return;
  pl.ref = { ...V.cal.ref }; pl.ppm = ppm; upsert('plans', pl);
  const lvl = levelById(pl.levelId); setMode('nav'); relayout(true);
  const pg = V.pages.find(p => p.plan && p.plan.id === pl.id); if (pg) { const p = toPlanPt(pl, { X: 0, Y: 0 }); const u = pg.x + p.x * pg.k, v = pg.y + p.y * pg.k; V.tx = V.W / 2 - u * V.s; V.ty = V.H / 2 - v * V.s; clampView(); viewChanged(); }
  toast(`Plan calé — ${lotById(pl.lotId)?.name} ${lvl?.name}`);
  // proposer le plan suivant non calé
  const next = P.plans.find(p => !p.archived && !isCal(p));
  if (next) setTimeout(() => confirmBox('Plan suivant à caler', `${lotById(next.lotId)?.name} · ${levelById(next.levelId)?.name} n'est pas calé. Le caler maintenant ?`, 'Caler', () => startCalage(next)), 400);
}

/* ================= FENÊTRES ================= */
const openSheets = [];
function sheet(title, body, actions = [], opts = {}) {
  const bd = h('div', { class: 'bd' });
  const foot = actions.length ? h('div', { class: 'sh-f' }) : null;
  const box = h('div', { class: 'sheet' + (opts.wide ? ' wide' : '') + (opts.full ? ' full' : '') },
    h('div', { class: 'sh-h' }, h('b', null, title), h('button', { class: 'ib', onclick: () => close(), 'aria-label': 'Fermer' }, ic('x'))),
    h('div', { class: 'sh-b' }, body), foot);
  const api = { box, close, body: box.querySelector('.sh-b'), foot, closed: false };
  for (const a of actions) foot.append(h('button', { class: 'btn ' + (a.cls || ''), onclick: async () => { const r = await (a.onClick && a.onClick()); if (r !== false && !a.keep) close(); } }, a.label));
  bd.append(box); $('#modalRoot').append(bd); openSheets.push(api);
  bd.addEventListener('pointerdown', e => { if (e.target === bd) bd._down = true; });
  bd.addEventListener('pointerup', e => { if (e.target === bd && bd._down && !opts.full) close(); bd._down = false; });
  bd.addEventListener('close', () => close());
  function close() { if (api.closed) return; api.closed = true; bd.remove(); const i = openSheets.indexOf(api); if (i >= 0) openSheets.splice(i, 1); if (api.listener) dataListeners.delete(api.listener); opts.onClose && opts.onClose(); }
  if (opts.onData) { api.listener = opts.onData; dataListeners.add(opts.onData); }
  return api;
}
function closeAllSheets() { [...openSheets].forEach(s => s.close()); }
const field = (label, el, extra) => h('div', { class: 'fld' }, h('span', null, label), el, extra);
function confirmBox(title, msg, okLabel, onOk, danger) { return sheet(title, h('p', null, msg), [{ label: 'Annuler' }, { label: okLabel, cls: danger ? 'danger' : 'pri', onClick: onOk }]); }
function ask(title, label, val = '', type = 'text') {
  return new Promise(res => { const inp = h('input', { type, value: val }); let done = false;
    sheet(title, field(label, inp), [{ label: 'Annuler' }, { label: 'OK', cls: 'pri', onClick: () => { done = true; res(inp.value.trim()); } }], { onClose: () => { if (!done) res(null); } });
    setTimeout(() => inp.focus(), 80); });
}
function segCtrl(opts, val, onChange, wrap) {
  const el = h('div', { class: 'seg' + (wrap ? ' wrap' : '') }); const render = () => { el.innerHTML = ''; for (const [k, l] of opts) el.append(h('button', { type: 'button', 'data-k': k, class: k === val ? 'on' : '', onclick: () => { val = k; render(); onChange(k); } }, l)); }; render(); return el;
}
function selectEl(opts, val, onChange) { const s = h('select', { onchange: () => onChange && onChange(s.value) }); for (const [k, l] of opts) s.append(h('option', { value: k, selected: k === val }, l)); s.value = val ?? ''; return s; }

/* --- constat --- */
function obsSheet(o, isNew) {
  const t = JSON.parse(JSON.stringify(o)); const lvl = levelById(t.levelId), lot = lotById(t.pos?.lotId || t.lotId);
  const stForLot = id => { const c = P.sts.filter(s => (s.lotIds || []).includes(id)); return c.length === 1 ? c[0].id : ''; };
  if (isNew && !t.stId) t.stId = stForLot(t.lotId);
  const stOpts = [['', '— Non attribué —'], ...[...P.sts].sort((a, b) => ((b.lotIds || []).includes(t.lotId) - (a.lotIds || []).includes(t.lotId)) || a.name.localeCompare(b.name)).map(s => [s.id, s.name + ((s.lotIds || []).length ? ' (' + s.lotIds.map(i => lotById(i)?.name).filter(Boolean).join(', ') + ')' : '')])];
  const amount = h('input', { type: 'number', step: '0.01', inputmode: 'decimal', value: String(t.amount || 0), oninput: () => t.amount = parseFloat(amount.value) || 0 });
  const free = h('input', { type: 'checkbox', checked: !!t.freeAmount, onchange: () => { t.freeAmount = free.checked; recalc(); } });
  const amountInfo = h('div', { class: 'muted', style: 'margin-top:4px' });
  function recalc() {
    const b = barById(t.baremeId); const st = stById(t.stId); const c = b ? contractAmount(b, t.stId) : null;
    if (!t.freeAmount) { t.amount = c ?? 0; amount.value = String(t.amount); }
    amount.disabled = !t.freeAmount && c != null;
    amountInfo.textContent = !b ? "Choisissez l'infraction : le montant du contrat s'applique automatiquement." : c != null ? `Montant du contrat${st ? ' ' + st.name : ''} : ${fmtEur(c)}${b.unit ? ' ' + b.unit : ''}${((b.refs || {})[t.stId] || b.ref) ? ' — ' + ((b.refs || {})[t.stId] || b.ref) : ''}` : `Pas de montant prévu au contrat${st ? ' de ' + st.name : ''} pour cette infraction : saisissez un montant libre.`;
  }
  const stSel = selectEl(stOpts, t.stId, v => { t.stId = v; if (t.type === 'securite') recalc(); });
  const lotSel = selectEl(lots().map(l => [l.id, l.name]), t.lotId, v => { t.lotId = v; const s2 = stForLot(v); if (s2) { t.stId = s2; stSel.value = s2; if (t.type === 'securite') recalc(); } });
  const barSel = selectEl([['', "— Choisir l'infraction —"], ...[...P.bareme].sort(byOrd).map(b => [b.id, b.label])], t.baremeId, v => { t.baremeId = v; recalc(); });
  const secBox = h('div', null, field('Infraction', barSel), field('Pénalité (€)', amount, h('div', null, amountInfo, h('label', { style: 'display:flex;align-items:center;font-size:13px;margin-top:6px' }, free, 'Montant libre'))));
  const setType = v => { t.type = v; secBox.style.display = v === 'securite' ? '' : 'none'; if (v === 'securite') recalc(); };
  const desc = h('textarea', { placeholder: 'Description du constat (dictée vocale possible avec le micro du clavier)', oninput: () => t.desc = desc.value }); desc.value = t.desc || '';
  const photos = h('div', { class: 'photos' });
  const file = h('input', { type: 'file', accept: 'image/*', multiple: true, style: 'display:none', onchange: async () => {
    for (const f of file.files) { try { const b = await compressImage(f); const id = await storeBlob(b); t.photos.push({ id }); } catch (e) { toast('Photo illisible'); } }
    file.value = ''; renderPhotos(); } });
  async function renderPhotos() {
    photos.innerHTML = '';
    for (const ph of t.photos) { const d = h('div', { class: 'ph' + (ph.ann ? ' ann' : ''), onclick: () => photoViewer(t, ph, renderPhotos) }); photos.append(d); blobUrl(ph.ann || ph.id).then(u => { if (u) d.style.backgroundImage = `url(${u})`; else d.textContent = '⏳'; }); }
    photos.append(h('div', { class: 'ph add', onclick: () => file.click() }, ic('camera'), 'Photo'));
  }
  renderPhotos();
  const body = [
    h('div', { class: 'muted', style: 'margin-bottom:10px' }, `${lvl ? lvl.name : '?'} · plan ${lot ? lot.name : '?'} · ${fmtDT(t.at)}${t.author ? ' · ' + t.author : ''}`),
    field('Nature', segCtrl(NATURES.map(([k, l]) => [k, [shapeEl(k), l]]), t.type === 'qualite' ? 'reprendre' : t.type, setType, true)),
    field('Lot concerné', lotSel), field('Sous-traitant concerné', stSel), secBox, field('Description', desc), field('Photos', photos), file];
  if (!isNew) {
    const info = h('div', { class: 'muted' });
    const upd = () => { info.textContent = [t.liftedAt ? 'Levée le ' + fmtDate(t.liftedAt) : '', t.verifiedAt ? 'Vérifiée le ' + fmtDate(t.verifiedAt) : ''].filter(Boolean).join(' · '); };
    upd();
    body.splice(1, 0, field('Statut', segCtrl([['ouverte', 'Ouverte'], ['levee', 'Levée'], ['verifiee', 'Vérifiée']], t.status, v => { t.status = v; if (v === 'levee' && !t.liftedAt) t.liftedAt = now(); if (v === 'verifiee') { t.verifiedAt = now(); if (!t.liftedAt) t.liftedAt = now(); } if (v === 'ouverte') { t.liftedAt = null; t.verifiedAt = null; } upd(); }), info));
  }
  setType(t.type);
  const acts = [];
  if (!isNew) {
    acts.push({ label: 'Supprimer', cls: 'danger left', keep: true, onClick: () => confirmBox('Supprimer le constat', `Supprimer le constat n°${t.num} ?`, 'Supprimer', () => { removeItem('obs', t.id); closeAllSheetsOf(sh); requestDraw(); emitData(); }, true) });
    acts.push({ label: 'Voir sur le plan', onClick: () => { closeAllSheets(); locateObs(t); } });
  } else acts.push({ label: 'Annuler' });
  acts.push({ label: 'Envoyer', onClick: () => {
    const st = stById(t.stId); if (!st) { toast('Choisissez le sous-traitant destinataire'); return false; }
    upsert('obs', t); requestDraw(); emitData();
    const box = h('div', null, h('p', { class: 'muted' }, 'Préparation du rapport…'));
    sheet('Envoyer à ' + st.name, box, [{ label: 'Fermer' }]);
    buildReport(st, [t]).then(blob => { box.innerHTML = ''; box.append(resultBox(blob, `Constat_${t.num}_${safeName(st.name)}_${dateTag()}.pdf`, st)); }).catch(e => { box.innerHTML = ''; box.append(h('p', { class: 'warn' }, 'Erreur : ' + e.message)); });
  } });
  acts.push({ label: 'Enregistrer', cls: 'pri', onClick: () => { if (t.type === 'securite' && !t.baremeId && !t.amount) toast('Constat sécurité sans pénalité'); upsert('obs', t); requestDraw(); emitData(); toast(isNew ? `Constat n°${t.num} enregistré` : 'Constat mis à jour'); } });
  const sh = sheet((isNew ? 'Nouveau constat' : 'Constat') + ' n°' + t.num, body, acts);
  return sh;
}
function closeAllSheetsOf(sh) { sh.close(); }
async function compressImage(file, max = 2048, q = 0.82) {
  let img; try { img = await createImageBitmap(file, { imageOrientation: 'from-image' }); }
  catch { img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = URL.createObjectURL(file); }); }
  const w = img.width, hh = img.height, r = Math.min(1, max / Math.max(w, hh));
  const cv = h('canvas', { width: Math.round(w * r), height: Math.round(hh * r) }); cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
  return new Promise(res => cv.toBlob(res, 'image/jpeg', q));
}
function photoViewer(t, ph, onChange) {
  const img = h('img', { class: 'imgview' }); blobUrl(ph.ann || ph.id).then(u => { if (u) img.src = u; });
  const acts = [{ label: 'Supprimer', cls: 'danger left', onClick: () => { t.photos = t.photos.filter(p => p !== ph); onChange(); } }];
  if (ph.ann) acts.push({ label: 'Voir l\'original', keep: true, onClick: async () => { img.src = await blobUrl(ph.id); } });
  if (isDesktop()) acts.push({ label: 'Annoter', cls: 'dark', onClick: () => annotate(ph, onChange) });
  acts.push({ label: 'Fermer' });
  sheet('Photo', img, acts, { wide: true });
}
function locateObs(o) {
  if (V.mode !== 'obs') setMode('obs');
  const dl = o.pos && isDetLot(o.pos.lotId) ? o.pos.lotId : null; // constat posé sur un plan de détail
  if (dl) { if (V.lotId !== dl) switchLot(dl); }
  else {
    const left = leaveDetail(o.levelId); if (left || (o.levelId !== V.levelId && levelById(o.levelId))) gotoLevel(o.levelId, true);
    const lotHas = l => activePlan(l, o.levelId);
    if (!lotHas(V.lotId) || (!o.W && o.pos && o.pos.lotId !== V.lotId)) { if (lotHas(o.lotId)) { V.lotId = o.lotId; relayout(true); } }
  }
  const pg = dl ? V.pages[0] : V.pages.find(p => p.level.id === o.levelId); if (!pg) return; const pt = obsPt(o, pg); if (!pt) return toast('Position non disponible sur ce lot');
  const u = pg.x + pt.x * pg.k, v = pg.y + pt.y * pg.k; const ns = isCal(pg.plan) ? V.W / 1800 : V.W / (pg.w / 5);
  V.hl = o.id; animateTo(ns, V.W / 2 - u * ns, V.H / 2 - v * ns);
  setTimeout(() => { if (V.hl === o.id) { V.hl = null; requestDraw(); } }, 3500);
}

/* --- annotation de photo (ordinateur) --- */
async function annotate(ph, onDone) {
  const src = await DB.get('blobs', ph.id); if (!src) return toast('Photo non disponible');
  const img = await createImageBitmap(src);
  const shapes = JSON.parse(JSON.stringify(ph.shapes || [])); let tool = 'arrow', color = '#e30613', cur = null;
  const cv = h('canvas'); const stage = h('div', { class: 'stage' }, cv);
  const lw = () => Math.max(3, img.width / 220);
  const bar = h('div', { class: 'bar' });
  const tools = [['arrow', '➜ Flèche'], ['circle', '◯ Cercle'], ['rect', '▭ Cadre'], ['free', '✎ Main levée'], ['text', 'T Texte']];
  const cols = ['#e30613', '#ffd400', '#0984e3', '#ffffff'];
  const renderBar = () => { bar.innerHTML = ''; tools.forEach(([k, l]) => bar.append(h('button', { class: k === tool ? 'on' : '', onclick: () => { tool = k; renderBar(); } }, l)));
    cols.forEach(c => bar.append(h('button', { class: 'col' + (c === color ? ' on' : ''), style: 'background:' + c, onclick: () => { color = c; renderBar(); } })));
    bar.append(h('button', { onclick: () => { shapes.pop(); paint(); } }, '↶ Annuler'), h('button', { onclick: () => { shapes.length = 0; paint(); } }, 'Tout effacer')); };
  renderBar();
  let sc = 1, ox = 0, oy = 0;
  function layoutCv() { const r = stage.getBoundingClientRect(); sc = Math.min(r.width / img.width, r.height / img.height); const w = img.width * sc, hh = img.height * sc; ox = (r.width - w) / 2; oy = (r.height - hh) / 2; const d = devicePixelRatio || 1; cv.width = w * d; cv.height = hh * d; cv.style.cssText = `left:${ox}px;top:${oy}px;width:${w}px;height:${hh}px`; paint(); }
  function paint() { const c = cv.getContext('2d'); const k = cv.width / img.width; c.setTransform(k, 0, 0, k, 0, 0); c.drawImage(img, 0, 0); for (const s of shapes) drawShape(c, s, lw()); if (cur) drawShape(c, cur, lw()); }
  const ip = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * img.width, y: (e.clientY - r.top) / r.height * img.height }; };
  cv.addEventListener('pointerdown', async e => { cv.setPointerCapture(e.pointerId); const p = ip(e);
    if (tool === 'text') { const txt = await ask('Texte', 'Texte à placer'); if (txt) { shapes.push({ t: 'text', c: color, a: p, txt }); paint(); } return; }
    cur = { t: tool, c: color, a: p, b: p, pts: [p] }; });
  cv.addEventListener('pointermove', e => { if (!cur) return; const p = ip(e); cur.b = p; if (cur.t === 'free') cur.pts.push(p); paint(); });
  cv.addEventListener('pointerup', () => { if (cur) { if (Math.hypot(cur.a.x - cur.b.x, cur.a.y - cur.b.y) > 4 || cur.t === 'free') shapes.push(cur); cur = null; paint(); } });
  const sh = sheet('Annoter la photo', h('div', { class: 'annot' }, bar, stage), [{ label: 'Annuler' }, { label: 'Enregistrer', cls: 'pri', onClick: async () => {
    const out = h('canvas', { width: img.width, height: img.height }); const c = out.getContext('2d'); c.drawImage(img, 0, 0); for (const s of shapes) drawShape(c, s, lw());
    const blob = await new Promise(r => out.toBlob(r, 'image/jpeg', 0.85)); ph.ann = shapes.length ? await storeBlob(blob) : null; ph.shapes = shapes; onDone(); toast('Annotation enregistrée — pensez à enregistrer le constat'); } }], { full: true });
  sh.body.style.padding = '0'; requestAnimationFrame(layoutCv);
}
function drawShape(c, s, lw) {
  c.strokeStyle = s.c; c.fillStyle = s.c; c.lineWidth = lw; c.lineCap = 'round'; c.lineJoin = 'round';
  const { a, b } = s;
  if (s.t === 'arrow') { const ang = Math.atan2(b.y - a.y, b.x - a.x), L = lw * 5; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); c.beginPath(); c.moveTo(b.x, b.y); c.lineTo(b.x - L * Math.cos(ang - 0.45), b.y - L * Math.sin(ang - 0.45)); c.lineTo(b.x - L * Math.cos(ang + 0.45), b.y - L * Math.sin(ang + 0.45)); c.closePath(); c.fill(); }
  else if (s.t === 'circle') { c.beginPath(); c.ellipse((a.x + b.x) / 2, (a.y + b.y) / 2, Math.abs(b.x - a.x) / 2 + 1, Math.abs(b.y - a.y) / 2 + 1, 0, 0, 7); c.stroke(); }
  else if (s.t === 'rect') { c.strokeRect(Math.min(a.x, b.x), Math.min(a.y, b.y), Math.abs(b.x - a.x), Math.abs(b.y - a.y)); }
  else if (s.t === 'free') { c.beginPath(); s.pts.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.stroke(); }
  else if (s.t === 'text') { const fs = lw * 7; c.font = `500 ${fs}px ${FS}`; c.lineWidth = lw * 1.2; c.strokeStyle = s.c === '#ffffff' || s.c === '#ffd400' ? '#000' : '#fff'; c.strokeText(s.txt, a.x, a.y); c.fillText(s.txt, a.x, a.y); }
}

/* --- ping --- */
function pinSheet(pin, isNew, curLevelId) {
  const t = JSON.parse(JSON.stringify(pin)); const label = h('input', { value: t.label || '', placeholder: 'ex. Trémie gaine palière', oninput: () => t.label = label.value });
  const colRow = h('div', { class: 'row', style: 'flex-wrap:wrap' });
  const rc = () => { colRow.innerHTML = ''; COLORS.forEach(c => colRow.append(h('button', { type: 'button', style: `width:34px;height:34px;border-radius:50%;border:${c === t.color ? '3px solid #f77f00' : '2px solid #fff'};background:${c};box-shadow:0 0 0 1px #c9d1dc;cursor:pointer`, onclick: () => { t.color = c; rc(); } }))); }; rc();
  const lvBox = h('div', { style: 'margin-top:8px' });
  const renderLv = () => { lvBox.innerHTML = ''; if (t.levels === 'all') return; for (const L of levels()) { const cb = h('input', { type: 'checkbox', checked: t.levels.includes(L.id), onchange: () => { t.levels = cb.checked ? [...t.levels, L.id] : t.levels.filter(x => x !== L.id); } }); lvBox.append(h('label', { style: 'display:inline-flex;align-items:center;margin:4px 14px 4px 0' }, cb, L.name)); } };
  const mode = segCtrl([['all', 'Tous les niveaux'], ['sel', 'Niveaux choisis']], t.levels === 'all' ? 'all' : 'sel', v => { t.levels = v === 'all' ? 'all' : (Array.isArray(pin.levels) ? pin.levels : [curLevelId].filter(Boolean)); renderLv(); });
  renderLv();
  const acts = [];
  if (!isNew) acts.push({ label: 'Supprimer', cls: 'danger left', onClick: () => { removeItem('pins', t.id); requestDraw(); } });
  acts.push({ label: 'Annuler' }, { label: 'Enregistrer', cls: 'pri', onClick: () => { if (Array.isArray(t.levels) && !t.levels.length) { toast('Choisissez au moins un niveau'); return false; } if (isNew && !t.by) t.by = meKey(); upsert('pins', t); requestDraw(); } });
  const setPhaseZone = () => { const ids = t.levels === 'all' ? P.levels.map(L => L.id) : t.levels; if (!ids.length) return toast('Choisissez au moins un niveau');
    const apply = f => { f.zones = f.zones || {}; for (const id of ids) f.zones[id] = [[t.W.X, t.W.Y, t.W2.X, t.W2.Y]]; upsert('phases', f); sh.close(); sh2.close(); renderPhaseBtn(); requestDraw(); toast(`${f.name} : limite enregistrée pour ` + (t.levels === 'all' ? 'tous les niveaux' : ids.length + ' niveau(x)')); };
    const sh2 = sheet('Limite de phase', [h('p', { class: 'muted' }, 'Le rectangle remplace la limite de la phase choisie sur les niveaux du report.'),
      ...phases().map(f => h('button', { class: 'list-btn', onclick: () => apply(f) }, h('i', { style: `background:${f.color};width:14px;height:14px;border-radius:50%;flex:none` }), f.name, ic('chev', 'chev'))),
      h('button', { class: 'list-btn', onclick: () => apply({ id: uid(), name: 'Phase ' + ((P.phases || []).length + 1), color: PHCOL[(P.phases || []).length % PHCOL.length], ord: (P.phases || []).length, zones: {} }) }, h('i', null, ic('plus')), 'Nouvelle phase', ic('chev', 'chev'))], [{ label: 'Annuler' }]); };
  // un rectangle peut aussi servir de cadrage : la vue d'ensemble des niveaux choisis se cale dessus (sur tous les lots)
  const setZone = () => { const ids = t.levels === 'all' ? P.levels.map(L => L.id) : t.levels; if (!ids.length) return toast('Choisissez au moins un niveau');
    for (const L of P.levels) if (ids.includes(L.id)) { L.zone = { X0: t.W.X, Y0: t.W.Y, X1: t.W2.X, Y1: t.W2.Y }; upsert('levels', L); }
    sh.close(); relayout(true); fitView(centerPage(), true); toast('Cadrage enregistré pour ' + (t.levels === 'all' ? 'tous les niveaux' : ids.length + ' niveau(x)')); };
  const sh = sheet((isNew ? 'Nouveau superplan' : 'Superplan') + (t.W2 ? ' — rectangle' : ''), [field('Libellé', label), field('Couleur', colRow), field('Report', mode), lvBox,
    h('div', { class: 'muted', style: 'margin-top:10px' }, t.W2 ? `Rectangle ${rectDims(t)}` : `Position : X ${t.W.X.toFixed(2).replace('.', ',')} m · Y ${(-t.W.Y).toFixed(2).replace('.', ',')} m depuis le point de référence`),
    t.W2 ? h('div', { class: 'row', style: 'flex-wrap:wrap;gap:8px;margin-top:10px' }, h('button', { class: 'btn sm', onclick: setZone }, ic('fit'), 'Utiliser comme cadrage des plans'), h('button', { class: 'btn sm', onclick: setPhaseZone }, ic('layers'), 'Définir comme limite de phase')) : ''], acts);
}

/* --- liste des constats --- */
function obsListSheet() {
  const f = V.filters; const box = h('div');
  const mk = (key, opts) => selectEl(opts, f[key], v => { f[key] = v; render(); requestDraw(); });
  const filters = h('div', { class: 'filters' },
    mk('status', [['open', 'Non vérifiées'], ['', 'Tous statuts'], ['ouverte', 'Ouvertes'], ['levee', 'Levées'], ['verifiee', 'Vérifiées']]),
    mk('type', [['', 'Toutes natures'], ...NATURES]),
    mk('st', [['', 'Tous ST'], ['-', 'Non attribué'], ...[...P.sts].sort((a, b) => a.name.localeCompare(b.name)).map(s => [s.id, s.name])]),
    mk('level', [['', 'Tous niveaux'], ...levels().map(l => [l.id, l.name])]),
    mk('lot', [['', 'Tous lots'], ...lots().map(l => [l.id, l.name])]));
  function render() {
    box.innerHTML = ''; const list = P.obs.filter(passFilter).sort((a, b) => b.num - a.num);
    const pen = list.filter(o => o.type === 'securite').reduce((a, o) => a + (o.amount || 0), 0);
    box.append(h('div', { class: 'sum' }, h('span', null, `${list.length} constat(s)`), h('span', null, 'Pénalités : ', h('b', null, fmtEur(pen)))));
    if (!list.length) box.append(h('p', { class: 'muted' }, 'Aucun constat pour ces filtres. Utilisez l\'outil Constat en bas de l\'écran.'));
    for (const o of list) {
      const th = h('div', { class: 'th' }); if (o.photos[0]) blobUrl(o.photos[0].ann || o.photos[0].id).then(u => u && (th.style.backgroundImage = `url(${u})`)); else th.style.display = 'none';
      const st = stById(o.stId);
      box.append(h('div', { class: 'card', onclick: () => obsSheet(o, false) },
        markerEl(o),
        h('div', { class: 'grow' }, h('div', { class: 't' }, `${levelById(o.levelId)?.name || '?'} · ${st ? st.name : 'Non attribué'}`),
          h('div', { class: 'd' }, o.desc || '(sans description)'),
          h('div', { class: 'muted' }, `${TYPES[o.type]} · ${STATUS[o.status]} · ${fmtDate(o.at)}${o.type === 'securite' && o.amount ? ' · ' + fmtEur(o.amount) : ''}`)),
        th,
        h('button', { class: 'ib', style: 'color:#14213d', title: 'Voir sur le plan', onclick: e => { e.stopPropagation(); closeAllSheets(); locateObs(o); } }, ic('locate'))));
    }
  }
  render();
  sheet('Constats', [filters, box], [{ label: 'Rapports', cls: 'dark left', onClick: () => reportSheet() }, { label: 'Fermer' }], { wide: true, onData: render });
}

/* --- menu --- */
function menuSheet() {
  if (CP) return cpMenu();
  const nOpen = P.obs.filter(o => o.status !== 'verifiee').length;
  const tile = (icn, l, f, badge) => h('button', { class: 'tile', onclick: () => { sh.close(); f(); } }, h('i', null, ic(icn), badge ? h('em', null, String(badge)) : ''), h('span', null, l));
  const sh = sheet(P.info.name, [h('div', { class: 'tiles' },
    tile('list', 'Constats', obsListSheet, nOpen), tile('file', 'Rapports', reportSheet), tile('target', 'Caler un plan', () => startCalage(null)),
    tile('layers', 'Plans et indices', plansSheet), window.MQ ? tile('calc', 'Métré', () => MQ.open()) : '',  tile('sync', 'Mises à jour Xybim', xybimSheet), tile('users', 'Sous-traitants', stSheet),
    tile('scale', 'Barème des pénalités', baremeSheet), tile('hardhat', 'Version compagnons', publishSheet), CD ? '' : tile('briefcase', 'Version Conduc', conducSheet),
    tile('cloud', 'Synchronisation', syncSheet), tile('settings', 'Réglages', settingsSheet), tile('info', 'Aide', helpSheet)),
    h('div', { class: 'muted', style: 'margin-top:14px;text-align:center' }, 'Sumidashi' + (CD ? ' · Conduc' : '') + ' · version ' + APP_VERSION)]);
}
function settingsSheet() {
  const item = (icn, l, d, f) => h('button', { class: 'list-btn', onclick: () => { sh.close(); f(); } }, h('i', null, ic(icn)), h('span', { style: 'display:flex;flex-direction:column;gap:2px' }, l, h('span', { class: 'muted' }, d)), ic('chev', 'chev'));
  const sh = sheet('Réglages', [item('building', 'Chantier', 'Nom, niveaux, lots et familles, émetteur des rapports', siteSheet), item('folder', 'Chantiers', 'Changer de chantier, en créer ou en récupérer un', projectsSheet),
    item('theme', 'Thème', 'Jour, Nuit ou comme l\'appareil', themeSheet),
    item('layers', 'Télécharger tous les plans', 'Hors connexion sur cet appareil, ou en PDF (.zip)', allPlansSheet),
    item('download', 'Installer l\'application', 'Sur ce téléphone ou cet ordinateur', installApp)]);
}
/* --- tous les plans : hors connexion et export .zip --- */
const CRC_T = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(u8) { let c = 0xFFFFFFFF; for (let i = 0; i < u8.length; i++) c = CRC_T[(c ^ u8[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
function makeZip(files) { // zip « stocké » (sans compression : les PDF le sont déjà)
  const enc = new TextEncoder(), parts = [], cen = []; let off = 0; const d = new Date();
  const dt = ((d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1)) & 0xFFFF, dd = (((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate()) & 0xFFFF;
  for (const f of files) {
    const nm = enc.encode(f.name), crc = crc32(f.data), sz = f.data.length;
    const lh = new DataView(new ArrayBuffer(30)); lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint16(10, dt, true); lh.setUint16(12, dd, true); lh.setUint32(14, crc, true); lh.setUint32(18, sz, true); lh.setUint32(22, sz, true); lh.setUint16(26, nm.length, true);
    parts.push(lh.buffer, nm, f.data);
    const ch = new DataView(new ArrayBuffer(46)); ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true); ch.setUint16(12, dt, true); ch.setUint16(14, dd, true); ch.setUint32(16, crc, true); ch.setUint32(20, sz, true); ch.setUint32(24, sz, true); ch.setUint16(28, nm.length, true); ch.setUint32(42, off, true);
    cen.push(ch.buffer, nm); off += 30 + nm.length + sz;
  }
  const csz = cen.reduce((a, b) => a + b.byteLength, 0), e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, csz, true); e.setUint32(16, off, true);
  return new Blob([...parts, ...cen, e.buffer], { type: 'application/zip' });
}
async function fetchBlob(id) {
  let b = await DB.get('blobs', id); if (b) return b;
  if (!GH.ok() || !navigator.onLine) return null;
  const r = await GH.req('GET', `${P.id}/blobs/${id}`, null, 'application/vnd.github.raw'); if (!r.ok) return null;
  b = new Blob([await r.arrayBuffer()], { type: 'application/pdf' }); await DB.put('blobs', id, b); return b;
}
function allPlansSheet() {
  const cur = P.plans.filter(p => !p.archived && !p.vec && activePlan(p.lotId, p.levelId)?.id === p.id);
  const off = h('div', { class: 'note' }, '…'), st = h('div', { class: 'note', style: 'margin-top:8px' }, '');
  const count = async () => { const have = new Set(await DB.keys('blobs')); const n = cur.filter(p => have.has(p.blobId)).length; off.textContent = n === cur.length ? `✓ Les ${cur.length} plans en vigueur sont disponibles hors connexion sur cet appareil.` : `${n} / ${cur.length} plans en vigueur disponibles hors connexion.`; return n; };
  count();
  const lotSel = selectEl([['', 'Tous les lots'], ...lots().filter(l => cur.some(p => p.lotId === l.id)).map(l => [l.id, l.name])], '', () => { });
  const arch = h('input', { type: 'checkbox' });
  const safe = t => (t || '').replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim();
  const sh = sheet('Télécharger tous les plans', [
    h('div', { class: 'sec' }, 'Hors connexion'), off,
    h('button', { class: 'btn', style: 'margin-top:8px', onclick: async e => { const b = e.currentTarget; b.disabled = true; let i = 0;
      for (const p of cur) { i++; off.textContent = `Téléchargement ${i} / ${cur.length}…`; if (!(await fetchBlob(p.blobId))) { off.textContent = navigator.onLine ? '⚠ Un plan n\'a pas pu être téléchargé.' : '⚠ Pas de réseau.'; b.disabled = false; return; } }
      await count(); b.disabled = false; relayout(true); } }, ic('download'), 'Tout rendre disponible hors connexion'),
    h('div', { class: 'sec' }, 'Enregistrer les PDF'), field('Lots', lotSel), h('label', { class: 'chk', style: 'display:flex;align-items:center;gap:8px;margin:8px 0' }, arch, 'Inclure les anciens indices'),
    h('p', { class: 'muted' }, 'Un fichier .zip avec un dossier par lot : « Niveau - ind. X - nom du plan.pdf ».'), st],
    [{ label: 'Fermer' }, { label: 'Créer le .zip', cls: 'pri', keep: true, onClick: async () => {
      const sel = P.plans.filter(p => !p.vec && (arch.checked || (!p.archived && activePlan(p.lotId, p.levelId)?.id === p.id)) && (!lotSel.value || p.lotId === lotSel.value));
      const byBlob = new Map(); for (const p of sel) if (!byBlob.has(p.blobId)) byBlob.set(p.blobId, p);
      const files = [], used = new Set(); let i = 0;
      for (const [id, p] of byBlob) {
        i++; st.textContent = `Préparation ${i} / ${byBlob.size}…`;
        const b = await fetchBlob(id); if (!b) { st.textContent = '⚠ Plan introuvable hors ligne : ' + (p.name || id) + ' — reconnectez-vous.'; return; }
        const lvl = levelById(p.levelId)?.name || '', lot = lotById(p.lotId)?.name || 'Lot';
        let nm = `${safe(lot)}/${safe(lvl)} - ind. ${safe(p.indice || '?')}${p.archived ? ' (archivé)' : ''} - ${safe((p.name || 'plan').replace(/\.pdf$/i, ''))}`.slice(0, 180) + '.pdf';
        while (used.has(nm)) nm = nm.replace(/\.pdf$/, ' (2).pdf'); used.add(nm);
        files.push({ name: nm, data: new Uint8Array(await b.arrayBuffer()) });
      }
      if (!files.length) { st.textContent = 'Aucun plan.'; return; }
      const zip = makeZip(files); st.textContent = `✓ ${files.length} plan(s), ${(zip.size / 1048576).toFixed(1).replace('.', ',')} Mo`;
      const lotN = lotSel.value ? ' ' + safe(lotById(lotSel.value)?.name) : '';
      sheet('Plans .zip', resultBox(zip, `Plans ${safe(P.info.name)}${lotN} ${new Date().toISOString().slice(0, 10)}.zip`, null), [{ label: 'Fermer' }]);
    } }]);
}
function levelPicker() {
  const det = isDetLot(V.lotId), lot = det ? planLot(V.levelId) : V.lotId; // depuis un détail : retour aux plans d'étage
  const sh = sheet(det ? 'Revenir aux plans d\'étage' : 'Aller au niveau', levels().map(L => h('button', { class: 'list-btn', onclick: () => { sh.close(); const left = leaveDetail(L.id); gotoLevel(L.id, left); } }, h('i', null, '▸'), L.name, h('span', { class: 'muted', style: 'margin-left:auto' }, activePlan(lot, L.id) ? 'ind. ' + (activePlan(lot, L.id).indice || '?') : 'pas de plan'))));
}

/* --- chantiers --- */
function projectsSheet() {
  const box = h('div');
  function render() {
    box.innerHTML = '';
    for (const pr of META.projects) box.append(h('button', { class: 'list-btn', onclick: () => { sh.close(); switchProject(pr.id); } }, h('i', null, pr.id === P.id ? '●' : '○'), pr.name));
  }
  render();
  const sh = sheet('Chantiers', [box, h('div', { class: 'row', style: 'margin-top:12px;flex-wrap:wrap' },
    h('button', { class: 'btn', onclick: async () => { const n = await ask('Nouveau chantier', 'Nom du chantier'); if (n) { const p = newProject(n); await DB.put('kv', 'proj:' + p.id, p); META.projects.push({ id: p.id, name: n }); await saveMeta(); sh.close(); switchProject(p.id); } } }, '+ Nouveau'),
    h('button', { class: 'btn', onclick: () => { sh.close(); remoteProjectsSheet(); } }, 'Récupérer depuis la synchro'),
    h('button', { class: 'btn danger', onclick: () => { if (META.projects.length < 2) return toast('Impossible de supprimer le seul chantier'); confirmBox('Supprimer de cet appareil', `Supprimer « ${P.info.name} » de cet appareil ? (les données synchronisées restent sur GitHub)`, 'Supprimer', async () => { const id = P.id; META.projects = META.projects.filter(x => x.id !== id); await DB.del('kv', 'proj:' + id); await saveMeta(); sh.close(); switchProject(META.projects[0].id); }, true); } }, 'Supprimer'))]);
}
async function switchProject(id) {
  if (P) await flush();
  P = await DB.get('kv', 'proj:' + id); if (!P) return; COLL.forEach(c => P[c] = P[c] || []); META.currentId = id; await saveMeta();
  V.measures = []; V.cur = null; V.bmps.clear(); V.pages = []; V.levelId = null;
  const last = META.lastLot && lotById(META.lastLot);
  const own = CP && P.cp && (P.cp.lotIds || []).map(lotById).find(l => l && !lotHidden(l) && lotHasPlan(l)); // version compagnons : on ouvre sur le lot de l'entreprise
  V.lotId = (last && !lotHidden(last)) ? last.id : own ? own.id : (shownLots().find(l => P.plans.some(p => p.lotId === l.id && !p.archived)) || shownLots()[0] || lots()[0] || {}).id;
  $('#pname').textContent = P.info.name; if (!CP && META.pub && !P.pub) pubCfg(); relayout(false); sync();
}
function syncProjectName() { const m = META.projects.find(x => x.id === P.id); if (m && m.name !== P.info.name) { m.name = P.info.name; saveMeta(); } $('#pname').textContent = P.info.name; }

/* --- chantier : niveaux / lots --- */
function editList(coll, render, fields, addDefaults, canDelete) {
  const box = h('div'); const items = [...P[coll]].sort(byOrd);
  items.forEach((it, i) => {
    const row = h('div', { class: 'edit-row' });
    for (const fd of fields) { const inp = h('input', { type: fd.type || 'text', value: String(it[fd.k] ?? ''), style: fd.style || '', placeholder: typeof fd.ph === 'function' ? fd.ph(it) : fd.ph || '', list: fd.list || null, title: fd.title || null, onchange: () => { it[fd.k] = fd.type === 'number' ? (parseFloat(inp.value) || 0) : inp.value; upsert(coll, it); emitData(); } }); row.append(inp); }
    row.append(h('button', { class: 'ib', title: 'Monter', onclick: () => { if (!i) return; const o = items[i - 1]; [o.ord, it.ord] = [i, i - 1]; upsert(coll, o); upsert(coll, it); render(); } }, ic('up')),
      h('button', { class: 'ib', title: 'Supprimer', onclick: () => { const why = canDelete ? canDelete(it) : null; confirmBox('Supprimer', why || `Supprimer « ${it.name || it.label} » ?`, 'Supprimer', () => { removeItem(coll, it.id); render(); emitData(); }, true); } }, ic('trash')));
    box.append(row);
  });
  box.append(h('button', { class: 'btn sm', onclick: () => { upsert(coll, { id: uid(), ord: items.length, ...addDefaults() }); render(); emitData(); } }, '+ Ajouter'));
  items.forEach((it, i) => { if (it.ord !== i) { it.ord = i; } });
  return box;
}
function siteSheet() {
  const name = h('input', { value: P.info.name, onchange: () => { P.info.name = name.value.trim() || P.info.name; touchInfo(); syncProjectName(); } });
  const an = h('input', { value: META.author.name || '', placeholder: 'Prénom Nom', onchange: () => { const o = meKey(); META.author.name = an.value; saveMeta(); retagPins(o); } });
  const ac = h('input', { value: META.author.company || '', placeholder: 'Société', onchange: () => { META.author.company = ac.value; saveMeta(); } });
  const lvBox = h('div'), lotBox = h('div');
  const rLv = () => { lvBox.innerHTML = ''; lvBox.append(editList('levels', rLv, [{ k: 'name', ph: 'Niveau' }], () => ({ name: 'Nouveau niveau' }), it => P.plans.some(p => p.levelId === it.id) ? `Des plans sont rattachés à ${it.name}. Supprimer quand même ?` : null)); relayout(true); };
  const rLot = () => { lotBox.innerHTML = ''; lotBox.append(editList('lots', rLot, [{ k: 'name', ph: 'Lot' }, { k: 'fam', ph: lotFam, list: 'famList', title: 'Famille (regroupement des lots)', style: 'width:118px;flex:none' }, { k: 'color', type: 'color', style: 'width:52px;flex:none' }], () => ({ name: 'Nouveau lot', color: '#6c5ce7' }), it => P.plans.some(p => p.lotId === it.id) ? `Des plans sont rattachés au lot ${it.name}. Supprimer quand même ?` : null)); renderLots(); };
  rLv(); rLot();
  sheet('Chantier', [field('Nom du chantier', name), h('div', { class: 'sec' }, 'Émetteur des rapports (cet appareil)'), h('div', { class: 'row' }, h('div', { class: 'grow' }, field('Nom', an)), h('div', { class: 'grow' }, field('Société', ac))),
    h('div', { class: 'sec' }, 'Niveaux (ordre de défilement, du haut vers le bas de l\'écran)'), lvBox,
    h('div', { class: 'sec' }, 'Lots / corps d\'état'), h('p', { class: 'muted', style: 'margin:-4px 0 8px' }, 'Nom, famille (regroupe les lots dans le bandeau ; vide = automatique ; « Masqué » = lot retiré du bandeau), couleur.'),
    P.levels.some(L => L.zone) ? h('button', { class: 'btn sm', style: 'margin:0 0 12px', onclick: e => { for (const L of P.levels) if (L.zone) { delete L.zone; upsert('levels', L); } e.target.remove(); relayout(true); toast('Cadrage supprimé : vue d\'ensemble sur la feuille entière'); } }, 'Supprimer le cadrage des plans') : '',
    h('datalist', { id: 'famList' }, ['Archi', 'Fluides', 'Élec', 'SSI', 'Autres', 'Masqué'].map(f => h('option', { value: f }))), lotBox], [{ label: 'Fermer', onClick: () => relayout(true) }]);
}

/* --- sous-traitants --- */
function stSheet() {
  const box = h('div');
  function render() {
    box.innerHTML = '';
    if (!P.sts.length) box.append(h('p', { class: 'muted' }, 'Aucun sous-traitant.'));
    for (const s of [...P.sts].sort((a, b) => a.name.localeCompare(b.name))) {
      const n = P.obs.filter(o => o.stId === s.id && o.status !== 'verifiee').length;
      box.append(h('div', { class: 'card', onclick: () => stEdit(s, render) }, h('div', { class: 'grow' }, h('div', { class: 't' }, s.name), h('div', { class: 'muted' }, [(s.lotIds || []).map(i => lotById(i)?.name).filter(Boolean).join(', '), s.email].filter(Boolean).join(' · ') || '—')), n ? h('span', { class: 'pill st-ouverte' }, n + ' ouvert(s)') : null));
    }
  }
  render();
  sheet('Sous-traitants', box, [{ label: '+ Ajouter', cls: 'pri', keep: true, onClick: () => stEdit({ id: uid(), name: '', lotIds: [], email: '', contact: '', phone: '', contract: '', penaltyNote: '' }, render, true) }, { label: 'Fermer' }], { onData: render });
}
function stEdit(s, after, isNew) {
  const t = JSON.parse(JSON.stringify(s)); const inp = (k, ph, type = 'text') => { const i = h('input', { type, value: t[k] || '', placeholder: ph, oninput: () => t[k] = i.value }); return i; };
  const lotsBox = h('div'); for (const l of lots()) { const cb = h('input', { type: 'checkbox', checked: (t.lotIds || []).includes(l.id), onchange: () => { t.lotIds = cb.checked ? [...(t.lotIds || []), l.id] : t.lotIds.filter(x => x !== l.id); } }); lotsBox.append(h('label', { style: 'display:inline-flex;align-items:center;margin:4px 14px 4px 0' }, cb, l.name)); }
  const note = h('textarea', { placeholder: 'ex. Art. 12.3 du contrat : 150 € HT par constat de non-port des EPI…', oninput: () => t.penaltyNote = note.value, style: 'min-height:70px' }); note.value = t.penaltyNote || '';
  const acts = [];
  if (!isNew) acts.push({ label: 'Supprimer', cls: 'danger left', onClick: () => { removeItem('sts', t.id); after(); } });
  acts.push({ label: 'Annuler' }, { label: 'Enregistrer', cls: 'pri', onClick: () => { if (!t.name.trim()) { toast('Nom obligatoire'); return false; } upsert('sts', t); after(); emitData(); } });
  sheet(isNew ? 'Nouveau sous-traitant' : t.name, [field('Raison sociale', inp('name', 'Entreprise')), field('Lot(s)', lotsBox), h('div', { class: 'row' }, h('div', { class: 'grow' }, field('Contact(s)', inp('contact', 'Nom ; nom'))), h('div', { class: 'grow' }, field('Téléphone', inp('phone', '06…', 'tel')))),
    field('E-mail(s) destinataire(s) des rapports', inp('email', 'a@ent.fr; b@ent.fr', 'email')), field('Référence du contrat', inp('contract', 'ex. Contrat ST n°…')), field('Pénalités prévues au contrat', note)], acts);
}

/* --- barème --- */
function baremeSheet() {
  const box = h('div'), grid = h('div', { style: 'overflow-x:auto' });
  const r = () => { box.innerHTML = ''; box.append(editList('bareme', r, [{ k: 'label', ph: 'Infraction' }, { k: 'unit', ph: 'unité (ex. par écart)', style: 'width:130px;flex:none' }], () => ({ label: 'Nouvelle infraction', unit: '', amount: 0, amounts: {} }))); rg(); };
  const rg = () => {
    grid.innerHTML = ''; const sts = [...P.sts].sort((a, b) => a.name.localeCompare(b.name)); const items = [...P.bareme].sort(byOrd);
    const tb = h('table', { class: 'grid' }, h('tr', null, h('th', null, 'Infraction'), sts.map(st => h('th', { style: 'text-align:center' }, st.name))));
    for (const it of items) {
      const tr = h('tr', null, h('td', { style: 'min-width:180px' }, it.label, it.unit ? h('div', { class: 'muted' }, it.unit) : null));
      for (const st of sts) {
        const v = (it.amounts || {})[st.id];
        const inp = h('input', { type: 'number', step: '0.01', value: v == null ? '' : String(v), placeholder: '—', title: ((it.refs || {})[st.id]) || '', style: 'width:84px;padding:6px;font-size:14px;text-align:right', onchange: () => { it.amounts = it.amounts || {}; if (inp.value === '') delete it.amounts[st.id]; else it.amounts[st.id] = parseFloat(inp.value); upsert('bareme', it); } });
        tr.append(h('td', { style: 'text-align:center' }, inp));
      }
      tb.append(tr);
    }
    grid.append(tb);
  };
  r();
  sheet('Barème des pénalités sécurité', [h('div', { class: 'note' }, 'Montants repris des contrats de sous-traitance (€ HT). Sur un constat sécurité, le montant du sous-traitant s\'applique automatiquement ; « Montant libre » reste possible. Case vide = pas prévu au contrat.'),
    h('div', { class: 'sec' }, 'Infractions'), box, h('div', { class: 'sec' }, 'Montants par sous-traitant (survol = article du contrat)'), grid], [{ label: 'Fermer' }], { wide: true, onData: rg });
}

/* --- plans & indices --- */
function plansSheet() {
  const box = h('div');
  function render() {
    box.innerHTML = '';
    for (const l of lots()) {
      box.append(h('div', { class: 'sec' }, h('span', { class: 'dot', style: 'background:' + l.color }), l.name, h('button', { class: 'btn sm pri', style: 'margin-left:auto;text-transform:none', onclick: () => importSheet(l.id, render) }, [ic('upload'), 'Importer un indice'])));
      const tb = h('table', { class: 'grid' }, h('tr', null, h('th', null, 'Niveau'), h('th', null, 'Indice'), h('th', null, 'Calage'), h('th', null, '')));
      let any = false;
      for (const L of l.detail ? levels().slice(0, 1) : levels()) {
        const pl = activePlan(l.id, L.id); if (!pl) continue; any = true;
        tb.append(h('tr', null, h('td', null, h('b', null, l.detail ? pl.lv || 'Tous niveaux' : L.name)), h('td', null, `${pl.indice || '?'} · ${pl.date ? fmtDate(pl.date) : ''}`),
          h('td', null, isCal(pl) ? h('span', { class: 'ok' }, 'Calé 1/' + Math.round(1000 / (pl.ppm * 25.4 / 72))) : h('span', { class: 'warn' }, 'À caler')),
          h('td', { style: 'text-align:right;white-space:nowrap' }, h('button', { class: 'btn sm', onclick: () => startCalage(pl) }, 'Caler'), ' ', h('button', { class: 'btn sm', onclick: () => openPdf(pl) }, 'PDF'))));
      }
      if (any) box.append(tb); else box.append(h('div', { class: 'muted' }, 'Aucun plan.'));
      const arch = P.plans.filter(p => p.lotId === l.id && p.archived); if (arch.length) {
        const groups = new Map(); for (const p of arch) { const k = p.blobId + '|' + p.indice; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(p); }
        const det = h('details', { style: 'margin-top:6px' }, h('summary', { class: 'muted', style: 'cursor:pointer' }, `Historique des indices (${groups.size})`));
        for (const g of [...groups.values()].sort((a, b) => (b[0].at || 0) - (a[0].at || 0))) det.append(h('div', { class: 'row', style: 'padding:5px 0;font-size:13px' }, h('span', { class: 'grow' }, `Ind. ${g[0].indice || '?'} du ${fmtDate(g[0].date)} — ${g.map(p => levelById(p.levelId)?.name).filter(Boolean).join(', ')} — remplacé`), h('button', { class: 'btn sm', onclick: () => openPdf(g[0]) }, 'PDF')));
        box.append(det);
      }
    }
  }
  render();
  sheet('Plans & indices', [h('div', { class: 'note' }, 'Un import par lot (PDF combiné de tous les niveaux). L\'indice précédent est archivé automatiquement ; constats et superplans sont conservés.'), box], [window.MQ && MQ.calSetSheet ? { label: 'Caler un ensemble de plans', cls: 'left', onClick: () => MQ.calSetSheet() } : null, { label: 'Fermer' }].filter(Boolean), { wide: true, onData: render });
}
async function openPdf(pl) { const b = await DB.get('blobs', pl.blobId); if (!b) return toast('PDF pas encore téléchargé'); const u = URL.createObjectURL(b); window.open(u + '#page=' + pl.page, '_blank'); }
function detectLevelId(name) {
  const up = name.toUpperCase(); const title = up.split(/_PLN_\d{4}_[A-Z0-9]_/)[1] || up;
  const norm = x => x.toUpperCase().replace(/[\s_.-]/g, '');
  let code = null, m;
  for (const src of [title, up]) {
    if (/\bS-?S?-?0?1\b|SS-?1|SOUS-?SOL/.test(src)) code = 'SS1';
    else if (/\bRDC\b|REZ/.test(src)) code = 'RDC';
    else if ((m = /\bR\+?0?([1-9])\b/.exec(src))) code = 'R+' + m[1];
    if (code) break;
  }
  if (!code) return '';
  const L = levels().find(l => norm(l.name) === norm(code) || (code === 'SS1' && /^(SS-?1|S-?1|S01)$/.test(norm(l.name))));
  return L ? L.id : '';
}
function detectIndice(name) { const m = /_PLN_\d{4}_([A-Z0-9])_/i.exec(name) || /ind(?:ice)?[\s._-]*([A-Z0-9]{1,3})\b/i.exec(name); return m ? m[1].toUpperCase() : ''; }
function importSheet(lotId, after) {
  let files = [], rows = [];
  const fileInp = h('input', { type: 'file', accept: 'application/pdf,.pdf', multiple: true });
  const lotSel = selectEl(lots().map(l => [l.id, l.name]), lotId, v => lotId = v);
  const ind = h('input', { placeholder: 'si absent du nom' }); const dt = h('input', { type: 'date', value: new Date().toISOString().slice(0, 10) });
  const copyCal = h('input', { type: 'checkbox', checked: true });
  const pagesBox = h('div', { class: 'pages' }); const info = h('div', { class: 'muted', style: 'margin:8px 0' });
  const rev = h('button', { class: 'btn sm', style: 'display:none', onclick: () => { const lv = levels(); const n = rows.length; rows.forEach((r, i) => { const L = lv[n - 1 - i]; r.sel.value = L ? L.id : ''; }); } }, 'Inverser l\'ordre');
  const destroyAll = () => files.forEach(f => f.pdf && f.pdf.destroy());
  fileInp.onchange = async () => {
    const list = [...fileInp.files]; if (!list.length) return; destroyAll(); files = []; rows = []; pagesBox.innerHTML = ''; info.textContent = 'Lecture…';
    const lv = levels(); let seq = 0;
    list.sort((a, b) => { const ia = lv.findIndex(l => l.id === detectLevelId(a.name)), ib = lv.findIndex(l => l.id === detectLevelId(b.name)); return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.name.localeCompare(b.name); });
    for (const f of list) {
      try {
        const buf = await f.arrayBuffer(); const pdf = await pdfjs.getDocument({ data: new Uint8Array(buf.slice(0)), isEvalSupported: false }).promise;
        const F = { name: f.name, buf, pdf, indice: detectIndice(f.name) }; files.push(F);
        for (let i = 1; i <= pdf.numPages; i++) {
          const auto = pdf.numPages === 1 ? detectLevelId(f.name) : '';
          const def = auto || (lv[seq] ? lv[seq].id : ''); seq++;
          const cv = h('canvas'); const sel = selectEl([['', '— ignorer —'], ...lv.map(L => [L.id, L.name])], def);
          rows.push({ F, page: i, sel });
          pagesBox.append(h('div', { class: 'pg' }, cv, h('div', { style: 'margin-bottom:4px;word-break:break-all' }, (list.length > 1 ? f.name.replace(/\.pdf$/i, '') : 'Page ' + i) + (F.indice ? ` · ind. ${F.indice}` : '')), sel));
          pdf.getPage(i).then(pg => { const v1 = pg.getViewport({ scale: 1 }); const vp = pg.getViewport({ scale: 300 / v1.width }); cv.width = vp.width; cv.height = vp.height; return pg.render({ canvasContext: cv.getContext('2d'), viewport: vp }).promise; }).catch(() => { });
        }
      } catch (e) { toast(f.name + ' illisible'); }
    }
    info.textContent = `${rows.length} page(s) — niveaux et indices déduits du nom des fichiers, à vérifier.`; rev.style.display = rows.length > 1 ? '' : 'none';
    if (!ind.value && files.length === 1 && files[0].indice) ind.value = files[0].indice;
  };
  sheet('Importer des plans', [field('Fichier(s) PDF : un PDF combiné ou un PDF par niveau', fileInp), h('div', { class: 'row' }, h('div', { class: 'grow' }, field('Lot', lotSel)), h('div', { class: 'grow' }, field('Indice', ind)), h('div', { class: 'grow' }, field('Date', dt))),
    h('label', { style: 'display:flex;align-items:center;font-size:14px;margin-bottom:8px' }, copyCal, 'Reprendre le calage de l\'indice précédent (si même format de page)'),
    h('div', { class: 'row' }, info, rev), pagesBox], [{ label: 'Annuler', onClick: destroyAll }, { label: 'Importer', cls: 'pri', onClick: async () => {
      if (!files.length) { toast('Choisissez un ou plusieurs PDF'); return false; }
      const map = rows.filter(r => r.sel.value); if (!map.length) { toast('Associez au moins une page'); return false; }
      const lvIds = map.map(r => r.sel.value); if (new Set(lvIds).size !== lvIds.length) { toast('Un niveau est associé à plusieurs pages'); return false; }
      const t = now(); let copied = 0; const blobOf = new Map();
      for (const r of map) {
        if (!blobOf.has(r.F)) blobOf.set(r.F, await storeBlob(new Blob([r.F.buf], { type: 'application/pdf' })));
        const page = await r.F.pdf.getPage(r.page); const vp = page.getViewport({ scale: 1 }); const prev = activePlan(lotId, r.sel.value);
        const pl = { id: uid(), lotId, levelId: r.sel.value, indice: r.F.indice || ind.value.trim(), date: dt.value ? new Date(dt.value).getTime() : t, blobId: blobOf.get(r.F), page: r.page, w: vp.width, h: vp.height, ref: null, ppm: null, archived: false, at: t, name: r.F.name };
        if (prev) { prev.archived = true; upsert('plans', prev); if (copyCal.checked && isCal(prev) && Math.abs(prev.w - pl.w) < 2 && Math.abs(prev.h - pl.h) < 2) { pl.ref = { ...prev.ref }; pl.ppm = prev.ppm; if (prev.zs) pl.zs = prev.zs; copied++; } if (prev.det) pl.det = true; if (prev.lv) pl.lv = prev.lv; } // un détail garde son échelle et ses niveaux concernés
        upsert('plans', pl);
      }
      destroyAll(); V.lotId = lotId; relayout(false); after && after(); emitData();
      toast(`${map.length} plan(s) importé(s)${copied ? ` — ${copied} calage(s) repris` : ''}`);
      const unc = P.plans.find(p => p.lotId === lotId && !p.archived && !isCal(p));
      if (unc) setTimeout(() => confirmBox('Calage', 'Certains plans de ce lot ne sont pas calés. Les caler maintenant ?', 'Caler', () => startCalage(unc)), 300);
    } }], { wide: true });
}

/* --- rapports --- */
function reportSheet() {
  const sts = [...P.sts].sort((a, b) => a.name.localeCompare(b.name));
  let stId = sts[0] ? sts[0].id : '-'; const sel = { ouverte: true, levee: true, verifiee: false, securite: true, autres: true };
  const stSel = selectEl([...sts.map(s => [s.id, s.name]), ['-', 'Non attribués']], stId, v => { stId = v; upd(); });
  const cb = (k, l) => { const c = h('input', { type: 'checkbox', checked: sel[k], onchange: () => { sel[k] = c.checked; upd(); } }); return h('label', { style: 'display:inline-flex;align-items:center;margin:4px 14px 4px 0' }, c, l); };
  const from = h('input', { type: 'date', onchange: () => upd() }), to = h('input', { type: 'date', onchange: () => upd() });
  const count = h('div', { class: 'note' }); const res = h('div');
  const pick = () => P.obs.filter(o => (o.stId || '-') === stId && sel[o.status] && (o.type === 'securite' ? sel.securite : sel.autres) && (!from.value || o.at >= new Date(from.value).getTime()) && (!to.value || o.at <= new Date(to.value).getTime() + 864e5)).sort((a, b) => a.num - b.num);
  function upd() { const l = pick(); const pen = l.filter(o => o.type === 'securite').reduce((a, o) => a + (o.amount || 0), 0); count.textContent = `${l.length} constat(s) sélectionné(s) — pénalités : ${fmtEur(pen)}`; res.innerHTML = ''; }
  upd();
  sheet('Rapports', [field('Sous-traitant', stSel), field('Statuts', h('div', null, cb('ouverte', 'Ouvertes'), cb('levee', 'Levées'), cb('verifiee', 'Vérifiées'))), field('Natures', h('div', null, cb('autres', 'Constats (à faire, à reprendre, NC, réserves, infos)'), cb('securite', 'Sécurité'))),
    h('div', { class: 'row' }, h('div', { class: 'grow' }, field('Du', from)), h('div', { class: 'grow' }, field('Au', to))), count, res,
    h('div', { class: 'sec' }, 'Récapitulatif pénalités (pour DGD)'), h('button', { class: 'btn', onclick: async () => { const b = recapXlsx(); res.innerHTML = ''; res.append(resultBox(b, `Recap_penalites_${safeName(P.info.name)}_${dateTag()}.xlsx`)); } }, 'Récap pénalités Excel (tous sous-traitants)')],
  [{ label: 'Fermer' }, { label: 'Générer le PDF', cls: 'pri', keep: true, onClick: async () => {
    const l = pick(); if (!l.length) return toast('Aucun constat sélectionné');
    const st = stById(stId); res.innerHTML = ''; res.append(h('p', { class: 'muted' }, 'Génération du rapport…'));
    try { const blob = await buildReport(st, l); const name = `Rapport_${safeName(st ? st.name : 'Non_attribues')}_${dateTag()}.pdf`; res.innerHTML = ''; res.append(resultBox(blob, name, st)); }
    catch (e) { console.error(e); res.innerHTML = ''; toast('Erreur : ' + e.message); }
  } }]);
}
const safeName = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w-]+/g, '_').slice(0, 40);
const dateTag = () => new Date().toISOString().slice(0, 10);
function resultBox(blob, name, st) {
  const file = new File([blob], name, { type: blob.type });
  const canShare = navigator.canShare && navigator.canShare({ files: [file] });
  const box = h('div', { class: 'note good' }, h('div', { style: 'margin-bottom:8px' }, 'Prêt : ', h('b', null, name)));
  const row = h('div', { class: 'row', style: 'flex-wrap:wrap' });
  if (canShare) row.append(h('button', { class: 'btn pri', onclick: async () => { try { await navigator.share({ files: [file], title: name, text: st ? `Rapport d'observations — ${P.info.name}` : name }); } catch (e) { if (e.name !== 'AbortError') toast('Partage impossible : ' + e.message); } } }, [ic('share'), 'Partager (Outlook…)']));
  row.append(h('button', { class: 'btn' + (canShare ? '' : ' pri'), onclick: () => { const a = h('a', { href: URL.createObjectURL(blob), download: name }); document.body.append(a); a.click(); a.remove(); } }, [ic('download'), 'Télécharger']));
  box.append(row);
  if (st && st.email) box.append(h('div', { style: 'margin-top:10px;font-size:13px' }, 'Destinataire : ', h('b', null, st.email), ' ',
    h('button', { class: 'btn sm', onclick: () => { navigator.clipboard && navigator.clipboard.writeText(st.email).then(() => toast('Adresse copiée')); } }, 'Copier')));
  return box;
}
async function imgData(id, max = 1100) {
  const b = await DB.get('blobs', id); if (!b) return null; const bmp = await createImageBitmap(b); const r = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const cv = h('canvas', { width: Math.round(bmp.width * r), height: Math.round(bmp.height * r) }); cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height);
  return { url: cv.toDataURL('image/jpeg', 0.8), w: cv.width, h: cv.height };
}
async function renderCrop(o) {
  const dl = o.pos && isDetLot(o.pos.lotId) ? o.pos.lotId : null; // constat posé sur un plan de détail : extrait pris sur ce détail
  const cands = (dl ? [activePlan(dl)] : [isDetLot(o.lotId) ? null : activePlan(o.lotId, o.levelId), ...lots().filter(l => !l.detail).map(l => activePlan(l.id, o.levelId))]).filter(Boolean);
  for (const pl of cands) {
    let pt = null; if (o.W && isCal(pl)) pt = toPlanPt(pl, o.W); else if (o.pos && o.pos.lotId === pl.lotId) pt = o.pos; if (!pt) continue;
    try {
      const page = await getPage(pl); const W = 900, H = 620; const regionW = isCal(pl) ? 24 * pl.ppm : pl.w / 4; const sc = W / regionW;
      const vp = page.getViewport({ scale: sc, offsetX: W / 2 - pt.x * sc, offsetY: H / 2 - pt.y * sc });
      const cv = h('canvas', { width: W, height: H }); const c = cv.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, W, H);
      await page.render({ canvasContext: c, viewport: vp }).promise;
      c.beginPath(); c.arc(W / 2, H / 2, 34, 0, 7); c.lineWidth = 5; c.strokeStyle = '#F01D4F'; c.stroke();
      c.beginPath(); c.arc(W / 2, H / 2, 15, 0, 7); c.fillStyle = '#F01D4F'; c.fill(); c.fillStyle = '#fff'; c.font = '500 16px ' + FM; c.textAlign = 'center'; c.fillText(String(o.num), W / 2, H / 2 + 6);
      c.strokeStyle = INK; c.lineWidth = 2; c.strokeRect(1, 1, W - 2, H - 2);
      return { url: cv.toDataURL('image/jpeg', 0.85), w: W, h: H, lot: lotById(pl.lotId)?.name, indice: pl.indice };
    } catch (e) { console.warn(e); }
  }
  return null;
}
async function buildReport(st, list) {
  const { jsPDF } = window.jspdf; const doc = new jsPDF({ unit: 'mm', format: 'a4' }); const PW = 210, PH = 297, M = 12, CW = PW - 2 * M;
  const T = s => String(s ?? '').replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/…/g, '...').replace(/[–—]/g, '-').replace(/ | /g, ' ').replace(/œ/g, 'oe').replace(/Œ/g, 'OE');
  const eur = n => T(fmtEur(n)).replace('€', 'EUR');
  const author = [META.author.name, META.author.company].filter(Boolean).join(' — ');
  let y = 0;
  const header = () => { doc.setFillColor(18, 18, 18); doc.rect(0, 0, PW, 20, 'F'); doc.setFillColor(240, 29, 79); doc.rect(0, 20, PW, 1.2, 'F'); doc.setTextColor(255); doc.setFont('helvetica', 'bold'); doc.setFontSize(13); doc.text(T("Rapport d'observations"), M, 9); doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.text(T(`${P.info.name} — émis le ${fmtDate(now())}`), M, 15); if (author) doc.text(T(author), PW - M, 15, { align: 'right' }); doc.setTextColor(20); y = 28; };
  const need = hh => { if (y + hh > PH - 14) { doc.addPage(); header(); } };
  header();
  // destinataire
  doc.setFontSize(14); doc.setFont('helvetica', 'bold'); doc.text(T(st ? st.name : 'Non attribué'), M, y + 1); y += 5;
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9);
  const hasSec = list.some(o => o.type === 'securite');
  const pen = list.filter(o => o.type === 'securite').reduce((a, o) => a + (o.amount || 0), 0);
  const cnt = s => list.filter(o => o.status === s).length;
  y += 2; doc.setFillColor(243, 246, 250); doc.rect(M, y, CW, 11, 'F'); doc.setFontSize(10);
  doc.text(T(`${list.length} constat(s) : ${cnt('ouverte')} ouvert(s), ${cnt('levee')} levé(s), ${cnt('verifiee')} vérifié(s)`), M + 3, y + 7);
  if (hasSec) { doc.setFont('helvetica', 'bold'); doc.text(T('Pénalités sécurité : ' + eur(pen)), PW - M - 3, y + 7, { align: 'right' }); doc.setFont('helvetica', 'normal'); } y += 16;
  // tableau récapitulatif
  const cols = hasSec ? [['N°', 10], ['Niveau', 16], ['Nature', 26], ['Statut', 18], ['Date', 20], ['Objet', 70], ['Pénalité', 26]] : [['N°', 10], ['Niveau', 16], ['Nature', 26], ['Statut', 18], ['Date', 20], ['Objet', 96]];
  const thead = () => { doc.setFillColor(18, 18, 18); doc.rect(M, y, CW, 6.5, 'F'); doc.setTextColor(255); doc.setFontSize(8.5); doc.setFont('helvetica', 'bold'); let x = M + 2; for (const [l, w] of cols) { doc.text(T(l), x, y + 4.5); x += w; } doc.setTextColor(20); doc.setFont('helvetica', 'normal'); y += 6.5; };
  thead();
  for (const o of list) {
    const vals = [String(o.num), levelById(o.levelId)?.name || '', TYPES[o.type] || '', STATUS[o.status], fmtDate(o.at), (o.desc || '(sans description)').replace(/\s*\n\s*/g, ' '), o.type === 'securite' ? eur(o.amount) : ''];
    doc.setFontSize(8.5); const oi = 5; const objL = doc.splitTextToSize(T(vals[oi]), cols[oi][1] - 3); const rh = Math.max(6.5, objL.length * 3.8 + 2.7);
    if (y + rh > PH - 16) { doc.addPage(); header(); thead(); }
    let x = M + 2; cols.forEach(([, w], i) => { if (i === oi) doc.text(objL, x, y + 4.5); else { let s = T(vals[i]); while (s.length > 3 && doc.getTextWidth(s) > w - 2) s = s.slice(0, -1); doc.text(s, x, y + 4.5); } x += w; });
    doc.setDrawColor(225); doc.line(M, y + rh, M + CW, y + rh); y += rh;
  }
  // détail
  for (const o of list) {
    const crop = await renderCrop(o); const photos = []; for (const ph of o.photos.slice(0, 6)) { const d = await imgData(ph.ann || ph.id); if (d) photos.push(d); }
    doc.setFontSize(9.5); const dl2 = doc.splitTextToSize(T(o.desc || '(sans description)'), CW - 4);
    need(14 + dl2.length * 4.5 + 62); y += 4;
    const col = { ouverte: [240, 29, 79], levee: [242, 169, 0], verifiee: [30, 158, 106] }[o.status];
    doc.setFillColor(...col); doc.rect(M, y, 3, 8, 'F'); doc.setFillColor(238, 241, 245); doc.rect(M + 3, y, CW - 3, 8, 'F');
    doc.setFont('helvetica', 'bold'); doc.setFontSize(10.5); doc.text(T(`N° ${o.num} — ${levelById(o.levelId)?.name || ''} — ${TYPES[o.type]} — ${STATUS[o.status]}`), M + 6, y + 5.5);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.text(T(fmtDT(o.at) + (o.liftedAt ? ' · levée ' + fmtDate(o.liftedAt) : '')), PW - M - 2, y + 5.5, { align: 'right' }); y += 12;
    doc.setFontSize(9.5); doc.text(dl2, M + 2, y); y += dl2.length * 4.5 + 1;
    if (o.type === 'securite') { const b = barById(o.baremeId); doc.setFont('helvetica', 'bold'); doc.text(T(`Infraction : ${b ? b.label : '—'}${b && b.ref ? ' (' + b.ref + ')' : ''} — Pénalité : ${eur(o.amount)}`), M + 2, y + 1); doc.setFont('helvetica', 'normal'); y += 6; }
    // images : plan de repérage + photos
    const H = 58; let x = M; const imgs = []; if (crop) imgs.push({ ...crop, cap: `Repérage — plan ${crop.lot || ''} ind. ${crop.indice || '?'}` }); photos.forEach((p, i) => imgs.push({ ...p, cap: 'Photo ' + (i + 1) }));
    for (const im of imgs) {
      let w = H * im.w / im.h, hh = H; if (w > CW) { w = CW; hh = w * im.h / im.w; }
      if (x + w > M + CW + 0.1) { x = M; y += H + 7; need(H + 8); }
      doc.addImage(im.url, 'JPEG', x, y, w, hh); doc.setFontSize(7.5); doc.setTextColor(110); doc.text(T(im.cap), x, y + hh + 3.5); doc.setTextColor(20); x += w + 4;
    }
    if (imgs.length) y += H + 8;
  }
  need(24); y += 4; doc.setDrawColor(240, 29, 79); doc.line(M, y, M + CW, y); y += 7;
  if (hasSec) { doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.text(T('Total des pénalités sécurité : ' + eur(pen)), M, y); doc.setFont('helvetica', 'normal'); y += 6; }
  doc.setFontSize(9); doc.text(doc.splitTextToSize(T("Merci de procéder à la levée des observations ouvertes et de nous en informer en retour."), CW), M, y);
  const n = doc.getNumberOfPages(); for (let i = 1; i <= n; i++) { doc.setPage(i); doc.setFontSize(7.5); doc.setTextColor(130); doc.text(T(`${P.info.name} — ${st ? st.name : ''}`), M, PH - 6); doc.text(`${i} / ${n}`, PW - M, PH - 6, { align: 'right' }); }
  return doc.output('blob');
}
function recapXlsx() {
  const rows = P.obs.filter(o => o.type === 'securite').sort((a, b) => (stById(a.stId)?.name || '~').localeCompare(stById(b.stId)?.name || '~') || a.num - b.num).map(o => {
    const st = stById(o.stId), b = barById(o.baremeId);
    return { 'Sous-traitant': st ? st.name : 'Non attribué', 'N°': o.num, 'Date': fmtDate(o.at), 'Niveau': levelById(o.levelId)?.name || '', 'Lot (plan)': lotById(o.lotId)?.name || '', 'Infraction': b ? b.label : '', 'Réf. contrat': (b && b.ref) || (st && st.contract) || '', 'Montant (€)': o.amount || 0, 'Statut': STATUS[o.status], 'Description': o.desc || '' };
  });
  const tot = new Map(); for (const r of rows) { const t = tot.get(r['Sous-traitant']) || { 'Sous-traitant': r['Sous-traitant'], 'Nb constats': 0, 'Total pénalités (€)': 0 }; t['Nb constats']++; t['Total pénalités (€)'] += r['Montant (€)']; tot.set(r['Sous-traitant'], t); }
  const wb = XLSX.utils.book_new();
  const s1 = XLSX.utils.json_to_sheet(rows.length ? rows : [{ 'Sous-traitant': 'Aucun constat sécurité' }]); s1['!cols'] = [24, 6, 11, 9, 14, 40, 16, 12, 10, 60].map(w => ({ wch: w }));
  const s2 = XLSX.utils.json_to_sheet([...tot.values()]); s2['!cols'] = [{ wch: 30 }, { wch: 12 }, { wch: 20 }];
  XLSX.utils.book_append_sheet(wb, s2, 'Totaux par ST'); XLSX.utils.book_append_sheet(wb, s1, 'Détail pénalités');
  const out = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  return new Blob([out], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}

/* ================= SYNCHRO GITHUB ================= */
const GH = {
  cfg() { return CP ? { owner: CP.o, repo: CP.r, token: CP.t, branch: 'main' } : META.sync; },
  ok() { const c = this.cfg(); return !!(c.owner && c.repo && c.token); },
  async req(method, path, body, accept, repo) {
    const c = { ...this.cfg(), ...(repo ? { repo } : {}) }; const br = c.branch || 'main';
    const url = `https://api.github.com/repos/${encodeURIComponent(c.owner)}/${encodeURIComponent(c.repo)}/contents/${path}` + (method === 'GET' ? `?ref=${encodeURIComponent(br)}&t=${Date.now()}` : '');
    return fetch(url, { method, cache: 'no-store', headers: { Authorization: 'Bearer ' + c.token, Accept: accept || 'application/vnd.github+json', ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body ? JSON.stringify({ ...body, branch: br }) : undefined });
  }
};
const b64Blob = blob => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result.slice(r.result.indexOf(',') + 1)); r.onerror = () => rej(r.error); r.readAsDataURL(blob); });
function decB64(b) { const bin = atob(b.replace(/\s/g, '')); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return new TextDecoder().decode(u); }
function stable(v) { if (Array.isArray(v)) return '[' + v.map(stable).join(',') + ']'; if (v && typeof v === 'object') return '{' + Object.keys(v).sort().map(k => JSON.stringify(k) + ':' + stable(v[k])).join(',') + '}'; return JSON.stringify(v === undefined ? null : v); }
function mergeP(a, b) {
  const out = { id: a.id, del: { ...(a.del || {}) } };
  for (const [k, v] of Object.entries(b.del || {})) out.del[k] = Math.max(out.del[k] || 0, v);
  out.info = ((b.info && b.info.u) || 0) > ((a.info && a.info.u) || 0) ? b.info : a.info;
  const pa = a.pub, pb = b.pub; const pp = ((pb && pb.u) || 0) > ((pa && pa.u) || 0) ? pb : pa; if (pp) out.pub = pp;
  const ca = a.conduc, cb = b.conduc; const cc = ((cb && cb.u) || 0) > ((ca && ca.u) || 0) ? cb : ca; if (cc) out.conduc = cc;
  for (const c of COLL) {
    const m = new Map(); for (const it of a[c] || []) m.set(it.id, it);
    for (const it of b[c] || []) { const e = m.get(it.id); if (!e || (it.u || 0) > (e.u || 0)) m.set(it.id, it); }
    out[c] = [...m.values()].filter(it => !((out.del[it.id] || 0) >= (it.u || 0))).sort((x, y) => x.id < y.id ? -1 : 1);
  }
  return out;
}
const canon = p => stable(mergeP(p, { del: {} }));
let syncing = false, syncAgain = false, syncT = null, lastSync = null, lastErr = '';
function scheduleSync() { setDot(); clearTimeout(syncT); syncT = setTimeout(sync, 1500); }
function setDot(state) {
  const d = $('#syncDot'); d.className = '';
  if (!META || !GH.ok()) return d.title = 'Synchro non configurée';
  if (state) { d.classList.add(state); d.title = state === 'err' ? 'Erreur : ' + lastErr : state === 'busy' ? 'Synchronisation…' : 'Synchronisé ' + fmtDT(lastSync); return; }
  if (!navigator.onLine || PENDING.length) { d.classList.add('wait'); d.title = navigator.onLine ? 'Envoi en attente' : 'Hors ligne — synchro au retour du réseau'; }
  else if (lastErr) d.classList.add('err'); else if (lastSync) d.classList.add('ok');
}
async function sync() {
  if (CP) return cpSync();
  if (!P || !GH.ok() || !navigator.onLine) { setDot(); return; }
  if (syncing) { syncAgain = true; return; }
  syncing = true; setDot('busy'); const pid = P.id;
  try {
    await flush();
    for (const b of PENDING.filter(x => x.pid === pid)) {
      const blob = await DB.get('blobs', b.id);
      if (blob) { const r = await GH.req('PUT', `${pid}/blobs/${b.id}`, { message: 'fichier ' + b.id, content: await b64Blob(blob) }); if (!r.ok && r.status !== 422) throw new Error('envoi fichier ' + r.status + ' ' + (await r.text()).slice(0, 80)); }
      PENDING = PENDING.filter(x => x.id !== b.id); await DB.put('kv', 'pending', PENDING);
    }
    const path = `${pid}/state.json`; let changed = false;
    for (let attempt = 0; attempt < 4; attempt++) {
      let remote = null, sha;
      const r = await GH.req('GET', path);
      if (r.status === 200) { const j = await r.json(); sha = j.sha; let txt = j.encoding === 'base64' && j.content ? decB64(j.content) : null; if (txt == null) { const r2 = await GH.req('GET', path, null, 'application/vnd.github.raw'); txt = await r2.text(); } remote = JSON.parse(txt); }
      else if (r.status !== 404) throw new Error('lecture ' + r.status + (r.status === 401 ? ' (jeton invalide)' : r.status === 404 ? '' : ''));
      if (pid !== P.id) return;
      const merged = remote ? mergeP(P, remote) : P;
      if (remote && canon(merged) !== canon(P)) { merged.del = merged.del || {}; P = merged; changed = true; await DB.put('kv', 'proj:' + P.id, P); }
      if (remote && canon(merged) === canon(remote)) break;
      const body = { message: 'maj ' + (META.author.name || 'appareil') + ' ' + new Date().toISOString(), content: await b64Blob(new Blob([JSON.stringify(P)])) }; if (sha) body.sha = sha;
      const pr = await GH.req('PUT', path, body);
      if (pr.ok) break; if (pr.status === 409 || pr.status === 422) continue; throw new Error('écriture ' + pr.status);
    }
    if (changed) { syncProjectName(); relayout(true); emitData(); }
    lastSync = now(); lastErr = ''; setDot('ok');
    downloadMissing(pid); autoPublish();
  } catch (e) { lastErr = e.message; console.warn('sync', e); setDot('err'); }
  finally { syncing = false; if (syncAgain) { syncAgain = false; setTimeout(sync, 400); } }
}
let dlBusy = false;
async function downloadMissing(pid) {
  if (dlBusy) return; dlBusy = true;
  try {
    const have = new Set(await DB.keys('blobs')); const need = [];
    for (const p of [...P.plans].sort((a, b) => a.archived - b.archived)) if (!have.has(p.blobId) && !need.includes(p.blobId)) need.push(p.blobId);
    for (const p of P.plans) if (p.vec && !p.archived && !have.has(p.vec) && !need.includes(p.vec)) need.push(p.vec);
    for (const o of P.obs) for (const ph of o.photos || []) for (const id of [ph.id, ph.ann]) if (id && !have.has(id) && !need.includes(id)) need.push(id);
    for (const v of P.vecph || []) if (v.blobId && !have.has(v.blobId) && !need.includes(v.blobId)) need.push(v.blobId);
    for (const id of need) {
      if (pid !== P.id || !navigator.onLine) break;
      const r = await GH.req('GET', `${pid}/blobs/${id}`, null, 'application/vnd.github.raw'); if (!r.ok) continue;
      const isPdf = P.plans.some(p => p.blobId === id); const buf = await r.arrayBuffer();
      await DB.put('blobs', id, new Blob([buf], { type: isPdf ? 'application/pdf' : 'image/jpeg' }));
      if (isPdf) { pdfCache.delete(id); for (const [k, b] of V.bmps) if (b.err === 'missing') V.bmps.delete(k); renderBases(); }
      emitData();
    }
  } catch (e) { console.warn('dl', e); } finally { dlBusy = false; }
}
async function remoteProjectsSheet() {
  if (!GH.ok()) { toast('Configurez d\'abord la synchronisation'); return syncSheet(); }
  const box = h('div', null, h('p', { class: 'muted' }, 'Recherche…')); sheet('Chantiers synchronisés', box, [{ label: 'Fermer' }]);
  try {
    const r = await GH.req('GET', ''); if (!r.ok) throw new Error('accès ' + r.status); const list = (await r.json()).filter(x => x.type === 'dir');
    box.innerHTML = ''; if (!list.length) box.append(h('p', { class: 'muted' }, 'Aucun chantier sur le dépôt.'));
    for (const d of list) {
      const local = META.projects.find(p => p.id === d.name);
      const btn = h('button', { class: 'list-btn', disabled: !!local }, h('i', null, ic(local ? 'folder' : 'download')), h('span', null, d.name), h('span', { class: 'muted', style: 'margin-left:auto' }, local ? 'déjà sur cet appareil' : ''));
      box.append(btn);
      GH.req('GET', `${d.name}/state.json`, null, 'application/vnd.github.raw').then(r2 => r2.ok ? r2.json() : null).then(st => {
        if (!st) return; btn.children[1].textContent = st.info?.name || d.name;
        if (!local) btn.onclick = async () => { await DB.put('kv', 'proj:' + st.id, st); META.projects.push({ id: st.id, name: st.info?.name || d.name }); await saveMeta(); closeAllSheets(); await switchProject(st.id); toast('Chantier récupéré — téléchargement des plans en cours'); };
      });
    }
  } catch (e) { box.innerHTML = ''; box.append(h('p', { class: 'warn' }, 'Erreur : ' + e.message)); }
}
function syncSheet() {
  const c = META.sync; const inp = (k, ph, type = 'text') => { const i = h('input', { type, value: c[k] || '', placeholder: ph, autocomplete: 'off', autocapitalize: 'off', spellcheck: false, onchange: () => { c[k] = i.value.trim(); saveMeta(); setDot(); } }); return i; };
  const status = h('div', { class: 'note' }); const upd = () => { status.textContent = !GH.ok() ? 'Non configurée — les données restent sur cet appareil.' : `${lastErr ? '⚠ Erreur : ' + lastErr : lastSync ? '✓ Synchronisé le ' + fmtDT(lastSync) : 'Pas encore synchronisé'} · ${PENDING.length} fichier(s) en attente d'envoi${navigator.onLine ? '' : ' · hors ligne'}`; };
  upd(); const iv = setInterval(upd, 1000);
  if (CD) { sheet('Synchronisation', [h('p', { class: 'muted' }, 'Version Conduc : les données sont partagées en temps réel avec l\'équipe du chantier via le lien d\'accès.'), status], [{ label: 'Fermer' }, { label: 'Synchroniser', cls: 'pri', keep: true, onClick: async () => { await sync(); upd(); if (!lastErr) toast('Synchronisé'); } }], { onClose: () => clearInterval(iv) }); return; }
  sheet('Synchronisation', [h('p', { class: 'muted' }, 'Les données (plans, constats, photos) sont partagées entre vos appareils via un dépôt GitHub privé. Sans réseau, tout reste consultable ; l\'envoi se fait au retour du réseau.'),
    field('Compte GitHub (propriétaire du dépôt)', inp('owner', 'ex. pierre-xxx')), field('Dépôt de données (privé)', inp('repo', 'ex. plans-chantier-data')), field('Branche', inp('branch', 'main')),
    field('Jeton d\'accès (fine-grained, Contents : lecture/écriture sur ce dépôt)', inp('token', 'github_pat_…', 'password')), status],
  [{ label: 'Fermer' }, { label: 'Synchroniser', cls: 'pri', keep: true, onClick: async () => { await sync(); upd(); if (!lastErr) toast('Synchronisé'); } }], { onClose: () => clearInterval(iv) });
}

/* --- aide --- */
/* guide d'utilisation : page guide.html (gardée hors ligne), affichée dans l'appli */
async function guideSheet() {
  const box = h('div', { class: 'guide' }, h('p', { class: 'muted' }, 'Chargement…'));
  sheet('Guide d\'utilisation', [box], [{ label: 'Fermer' }], { wide: true });
  try { const r = await fetch('guide.html'); if (!r.ok) throw new Error(r.status); const d = new DOMParser().parseFromString(await r.text(), 'text/html'); box.innerHTML = d.querySelector('main').innerHTML; }
  catch { box.replaceChildren(h('p', { class: 'warn' }, 'Guide indisponible hors connexion sur cet appareil : ouvrez l\'appli une fois avec du réseau.')); }
}
function helpSheet() {
  const P_ = t => h('p', null, t);
  const sh = sheet('Aide', [h('button', { class: 'list-btn', style: 'border-bottom:1px solid var(--line);margin-bottom:8px', onclick: () => { sh.close(); guideSheet(); } }, h('i', null, ic('file')), h('span', { style: 'display:flex;flex-direction:column;gap:2px' }, 'Guide d\'utilisation', h('span', { class: 'muted' }, 'Plans, mesure, superposition, Superplan, constats, métré')), ic('chev', 'chev')),
    h('div', { class: 'sec' }, 'Installer sur iPhone'), P_('Ouvrez l\'adresse de l\'appli dans Safari › bouton Partager › « Sur l\'écran d\'accueil ». L\'appli fonctionne ensuite hors connexion.'),
    h('div', { class: 'sec' }, 'Démarrage (sur PC)'), P_('1. Menu › Chantier : niveaux et lots. 2. Sous-traitants (e-mail, contrat). 3. Barème des pénalités. 4. Plans & indices : importer un PDF par lot et associer chaque page à un niveau. 5. Caler chaque plan : toucher le même point de référence sur tous les plans (ex. axe A/1) puis indiquer l\'échelle ou mesurer une cote connue.'),
    h('div', { class: 'sec' }, 'Sur le chantier'), P_('Un seul niveau est affiché : changez-en avec le rail des niveaux (à gauche sur PC, à droite sur téléphone) ou les touches Page préc. / Page suiv., en gardant le zoom. Pincez, touchez deux fois ou tournez la molette pour zoomer ; le bouton cadre revient à la vue d\'ensemble. Les lots sont regroupés par famille : le bouton de gauche de la rangée ouvre toutes les familles ; changer de lot garde la position. Constat : touchez le plan, choisissez le sous-traitant, prenez les photos, décrivez. Annotations des photos : sur ordinateur.'),
    h('div', { class: 'sec' }, 'Rapports'), P_('Menu › Rapports : un PDF par sous-traitant avec plan de repérage et photos, à partager vers Outlook. Récap Excel des pénalités pour le DGD.')], [{ label: 'Fermer' }]);
}

/* ================= VERSION CONDUC ================= */
async function bootConduc() {
  document.body.classList.add('cd');
  const msg = t => { const e = $('#empty'); e.hidden = false; const m = e.querySelector('.cp-msg'); if (m) m.textContent = t; $('#pname').textContent = 'Conduc'; };
  if (!CD) { applyIcons(); msg('Lien incomplet. Ouvrez le lien Conduc fourni par le conducteur de travaux.'); return false; }
  META.sync = { owner: CD.o, repo: CD.r, branch: 'main', token: CD.t }; await saveMeta();
  if (!META.projects.find(p => p.id === CD.p)) {
    applyIcons(); msg('Téléchargement du chantier…');
    try {
      const r = await GH.req('GET', `${CD.p}/state.json`, null, 'application/vnd.github.raw');
      if (r.status === 401 || r.status === 403 || r.status === 404) throw new Error('accès refusé — demandez un nouveau lien');
      if (!r.ok) throw new Error('erreur ' + r.status);
      const st = await r.json(); await DB.put('kv', 'proj:' + st.id, st);
      META.projects = META.projects.filter(p => p.id !== st.id); META.projects.push({ id: st.id, name: st.info?.name || CD.n || st.id }); META.currentId = st.id; await saveMeta();
    } catch (e) { msg('Impossible de charger le chantier : ' + (navigator.onLine ? e.message : 'pas de réseau')); return false; }
  }
  META.currentId = CD.p; await saveMeta();
  if (!META.author.name) setTimeout(conducWelcome, 600);
  return true;
}
function conducWelcome() {
  const an = h('input', { placeholder: 'Prénom Nom', autocomplete: 'name' }), ac = h('input', { value: 'Legendre', placeholder: 'Société' });
  sheet('Bienvenue', [h('p', { class: 'muted' }, 'Votre nom apparaîtra sur les constats et les rapports que vous créez. Les données sont partagées en temps réel avec l\'équipe du chantier.'), field('Votre nom', an), field('Société', ac)],
    [{ label: 'Plus tard' }, { label: 'Valider', cls: 'pri', onClick: () => { const o = meKey(); META.author.name = an.value.trim(); META.author.company = ac.value.trim(); saveMeta(); retagPins(o); toast('Bienvenue ' + (META.author.name || '')); } }]);
}
function conducCfg() { if (!P.conduc) P.conduc = { key: '', u: 0 }; return P.conduc; }
function conducLink() { const c = conducCfg(); const base = location.href.replace(/[?#].*$/, '').replace(/[^/]*$/, ''); return base + 'conduc.html?k=' + b64url(JSON.stringify({ o: META.sync.owner, r: META.sync.repo, t: c.key, p: P.id, n: P.info.name })); }
function conducSheet() {
  const c = conducCfg(); const box = h('div');
  const keyIn = h('input', { type: 'password', value: c.key, placeholder: 'github_pat_…', autocomplete: 'off', autocapitalize: 'off', spellcheck: false, onchange: () => { c.key = keyIn.value.trim(); c.u = now(); commit(); render(); } });
  const render = () => {
    box.innerHTML = ''; if (!c.key) { box.append(h('div', { class: 'note' }, 'Collez la clé Conduc pour générer le lien.')); return; }
    if (!META.sync.owner || !META.sync.repo) { box.append(h('div', { class: 'note' }, 'Configurez d\'abord la synchronisation.')); return; }
    const link = conducLink(); const q = qrMake(link);
    const qb = h('div', { style: 'background:#fff;border-radius:14px;padding:14px;display:flex;justify-content:center;margin-top:10px' }); qb.innerHTML = q.createSvgTag({ cellSize: 5, margin: 2, scalable: true }); const svg = qb.querySelector('svg'); if (svg) { svg.style.width = '100%'; svg.style.maxWidth = '280px'; svg.style.height = 'auto'; }
    box.append(qb, h('div', { class: 'row', style: 'flex-wrap:wrap;justify-content:center;gap:8px;margin-top:10px' },
      h('button', { class: 'btn', onclick: async () => { try { await navigator.clipboard.writeText(link); toast('Lien copié'); } catch { prompt('Lien', link); } } }, ic('file'), 'Copier le lien'),
      navigator.share ? h('button', { class: 'btn', onclick: () => navigator.share({ title: 'Plans ' + P.info.name + ' — Conduc', text: `Accès conducteur de travaux au chantier ${P.info.name} : ouvrez ce lien (Safari sur iPhone, Chrome ou Edge sur PC/Android) puis installez l'application.`, url: link }).catch(() => { }) }, ic('share'), 'Partager') : ''));
  };
  render();
  sheet('Version Conduc', [h('p', { class: 'muted' }, 'Pour vos collègues conducteurs de travaux : toutes les fonctions (plans, mesure, superplans, constats, rapports, paramétrage), sur le même chantier, synchronisé en temps réel. Le lien est personnel au chantier : ne le transmettez qu\'à l\'équipe.'),
    field('Clé Conduc (fine-grained, Contents : lecture/écriture sur plans-chantier-data et plans-chantier-compagnons)', keyIn), box,
    h('p', { class: 'muted', style: 'font-size:12.5px;margin-top:10px' }, 'Pour couper l\'accès : supprimez la clé sur GitHub, créez-en une nouvelle et renvoyez le lien.')], [{ label: 'Fermer' }]);
}

/* ================= MISES À JOUR XYBIM ================= */
function xybimSheet() {
  const status = h('div', { class: 'note' }, ''); const list = h('div'); let pend = [];
  const sel = new Set();
  const visaTxt = v => { const c = (v || []).filter(x => x[2]).map(x => `${x[0]} ${x[2]}`); return c.length ? 'Visas : ' + c.join(' · ') : 'Visas en attente'; };
  const parseD = d => { const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(d || ''); return m ? new Date(+m[3], m[2] - 1, +m[1]).getTime() : now(); };
  const run = async () => {
    list.innerHTML = ''; sel.clear();
    if (!GH.ok()) { status.textContent = 'Synchronisation GitHub non configurée.'; return; }
    if (!navigator.onLine) { status.textContent = 'Hors connexion.'; return; }
    status.textContent = 'Recherche des nouveaux indices…';
    try {
      const er = await GH.req('GET', `${P.id}/xybim/erreur.json`, null, 'application/vnd.github.raw');
      if (er.ok) { const e = await er.json(); status.textContent = `⚠ Vérification du ${fmtDT(e.at)} interrompue : ${e.message}`; return; }
      const r = await GH.req('GET', `${P.id}/xybim/maj.json`, null, 'application/vnd.github.raw');
      if (r.status === 404) { status.textContent = 'Aucune vérification Xybim disponible pour l\'instant (elle tourne chaque matin à 6 h 45).'; return; }
      if (!r.ok) throw new Error('erreur ' + r.status);
      const m = await r.json();
      pend = (m.items || []).filter(i => { const cur = activePlan(i.lotId, i.levelId); return cur && cur.id === i.prevPlanId; });
      status.textContent = `Xybim vérifié le ${fmtDT(m.checkedAt)} — ` + (pend.length ? `${pend.length} nouvel(s) indice(s) pour vos plans.` : 'tous vos plans importés sont à jour.');
      for (const i of pend) {
        sel.add(i);
        const cb = h('input', { type: 'checkbox', checked: true, onchange: () => cb.checked ? sel.add(i) : sel.delete(i) });
        list.append(h('label', { class: 'card', style: 'display:flex;gap:10px;align-items:flex-start;margin:8px 0;padding:10px 12px' }, cb,
          h('span', { style: 'display:flex;flex-direction:column;gap:3px' },
            h('b', null, `${lotById(i.lotId)?.name || i.lot} · ${levelById(i.levelId)?.name || ''} : ind. ${i.oldIndice} → ${i.indice}`),
            h('span', { class: 'muted', style: 'font-size:12.5px' }, `${i.titre || i.name} — déposé le ${i.deposeLe || '?'}`),
            h('span', { class: 'muted', style: 'font-size:12.5px' }, visaTxt(i.visas) + (i.flags & 2 ? ' · REFUSÉ' : '') + (i.flags & 4 ? ' · bloquant' : '')),
            h('span', { style: 'font-size:12.5px;color:' + (i.ref ? 'var(--ok)' : 'var(--ink)') }, i.ref ? '✓ ' + i.calNote : '⚠ ' + (i.calNote || 'à caler')))));
      }
    } catch (e) { status.textContent = '⚠ ' + e.message; }
  };
  sheet('Mises à jour Xybim', [h('p', { class: 'muted' }, 'Seuls les plans déjà importés sont suivis. Chaque nouvel indice est téléchargé et calé automatiquement sur l\'indice en place ; l\'ancien indice est archivé.'), status, list],
    [{ label: 'Fermer' }, { label: 'Rechercher', keep: true, onClick: run }, { label: 'Importer la sélection', cls: 'pri', keep: true, onClick: async () => {
      if (!sel.size) return toast('Rien à importer');
      const t = now(); let n = 0;
      for (const i of sel) {
        const prev = P.plans.find(p => p.id === i.prevPlanId); if (!prev || prev.archived) continue;
        prev.archived = true; upsert('plans', prev);
        upsert('plans', { id: uid(), lotId: i.lotId, levelId: i.levelId, indice: i.indice, date: parseD(i.deposeLe), blobId: i.blobId, page: i.page || 1, w: i.w, h: i.h, ref: i.ref, ppm: i.ppm, archived: false, at: t, name: i.name, calNote: i.calNote });
        n++;
      }
      relayout(true); emitData(); downloadMissing(P.id); toast(`${n} nouvel(s) indice(s) importé(s)`); run();
    } }]);
  run();
}

/* ================= PUBLICATION COMPAGNONS (PC) ================= */
const slugify = t => (t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'x';
const b64url = t => btoa(unescape(encodeURIComponent(t))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
function pubCfg() {
  if (!P.pub) { const m = META.pub || {}; P.pub = { repo: m.repo || 'plans-chantier-compagnons', key: m.key || '', pins: m.pins !== false, at: m.at || {}, u: m.key ? now() : 0 }; if (m.key) commit(); }
  P.pub.at = P.pub.at || {}; return P.pub;
}
function pubSave() { P.pub.u = now(); commit(); }
function pubTargets() {
  const out = [{ key: 'tous', name: 'Tout le chantier', lotIds: [] }];
  for (const s of [...P.sts].sort((a, b) => a.name.localeCompare(b.name))) if ((s.lotIds || []).length) out.push({ key: slugify(s.name), name: s.name, lotIds: s.lotIds });
  return out;
}
function pubState(t, pins) {
  // tous les plans en vigueur, dans chaque version : le lot de l'entreprise sert seulement de lot d'ouverture
  const plans = P.plans.filter(p => !p.archived && activePlan(p.lotId, p.levelId)?.id === p.id)
    .map(p => ({ id: p.id, lotId: p.lotId, levelId: p.levelId, indice: p.indice, date: p.date, blobId: p.blobId, page: p.page, w: p.w, h: p.h, ref: p.ref, ppm: p.ppm, name: p.name, at: p.at, u: p.u, ...(p.vec ? { vec: p.vec } : {}), ...(p.det ? { det: true } : {}), ...(p.zs ? { zs: p.zs } : {}), ...(p.lv ? { lv: p.lv } : {}) }));
  return { id: P.id, info: { name: P.info.name, u: 0 }, cp: { name: t.name, lotIds: t.lotIds }, del: {}, levels: P.levels, lots: P.lots.filter(l => plans.some(p => p.lotId === l.id)),
    sts: [], bareme: [], plans, pins: pins ? pubPins() : [], obs: [], phases: P.phases || [], vecph: plans.some(p => p.vec) ? (P.vecph || []) : [] };
}
const pubPath = t => `${P.id}/c/${t.key}.json`;
function pubLink(t) {
  const c = pubCfg(); const base = location.href.replace(/[?#].*$/, '').replace(/[^/]*$/, '');
  return base + 'compagnon.html?k=' + b64url(JSON.stringify({ o: META.sync.owner, r: c.repo, t: c.key, f: pubPath(t), n: t.name }));
}
async function publishAll(log) {
  const c = pubCfg(); if (!META.sync.owner || !META.sync.token) throw new Error('synchronisation non configurée');
  const R = c.repo; const targets = pubTargets(); const states = targets.map(t => [t, pubState(t, c.pins)]);
  const need = [...new Set(states.flatMap(([, st]) => st.plans.flatMap(p => p.vec ? [p.blobId, p.vec] : [p.blobId])))];
  need.push(...states.flatMap(([, st]) => (st.vecph || []).map(v => v.blobId)).filter(id => !need.includes(id)));
  need.push(...(await vecFtIds([...new Set(states.flatMap(([, st]) => st.plans.map(p => p.vec).filter(Boolean)))])).filter(id => !need.includes(id)));
  log('Vérification du dépôt compagnons…');
  const lr = await GH.req('GET', `${P.id}/blobs`, null, null, R);
  if (lr.status === 401 || lr.status === 403) throw new Error('le jeton de synchro n\'a pas accès au dépôt « ' + R + ' »');
  if (lr.status === 404) { const rr = await fetch(`https://api.github.com/repos/${encodeURIComponent(META.sync.owner)}/${encodeURIComponent(R)}`, { cache: 'no-store', headers: { Authorization: 'Bearer ' + META.sync.token, Accept: 'application/vnd.github+json' } }); if (!rr.ok) throw new Error('dépôt « ' + R + ' » inaccessible avec le jeton de synchro (' + rr.status + ')'); }
  const have = new Set(lr.ok ? (await lr.json()).map(x => x.name) : []);
  const todo = need.filter(id => !have.has(id)); let i = 0;
  for (const id of todo) {
    i++; log(`Envoi des plans ${i}/${todo.length}…`);
    let blob = await DB.get('blobs', id);
    if (!blob) { const r = await GH.req('GET', `${P.id}/blobs/${id}`, null, 'application/vnd.github.raw'); if (!r.ok) throw new Error('plan absent de cet appareil (' + id + ')'); blob = new Blob([await r.arrayBuffer()], { type: 'application/pdf' }); await DB.put('blobs', id, blob); }
    const r = await GH.req('PUT', `${P.id}/blobs/${id}`, { message: 'plan ' + id, content: await b64Blob(blob) }, null, R);
    if (!r.ok && r.status !== 422) throw new Error('envoi plan ' + r.status);
  }
  let n = 0;
  for (const [t, st] of states) {
    log(`Publication ${t.name}…`); const path = pubPath(t);
    for (let a = 0; a < 3; a++) {
      const g = await GH.req('GET', path, null, null, R); let sha;
      if (g.ok) { const j = await g.json(); sha = j.sha; try { if (j.content && stable(JSON.parse(decB64(j.content))) === stable(st)) break; } catch { } }
      const body = { message: 'publication ' + t.name, content: await b64Blob(new Blob([JSON.stringify(st)])) }; if (sha) body.sha = sha;
      const r = await GH.req('PUT', path, body, null, R); if (r.ok) { n++; break; } if (r.status === 409 || r.status === 422) continue; throw new Error('publication ' + r.status);
    }
    c.at[t.key] = now();
  }
  pubSave(); return { plans: todo.length, pubs: n };
}
// les versions compagnons suivent l'admin : republiées dès que les plans en vigueur changent
let pubBusy = false;
const pubSig = () => stable(pubTargets().map(t => [t.key, t.name, t.lotIds, pubState(t, P.pub.pins !== false).plans.map(p => p.id + ':' + p.u), P.lots.map(l => l.id + ':' + l.u), (P.phases || []).length, P.pub.pins !== false ? pubPins().map(p => p.id + ':' + p.u) : 0]));
async function autoPublish() {
  if (CP || pubBusy || !P || !P.pub || !P.pub.key || !META.sync.token) return;
  const sig = pubSig(), k = 'pubSig:' + P.id; if (META[k] === sig) return;
  pubBusy = true;
  try { await publishAll(() => { }); META[k] = sig; saveMeta(); } catch (e) { console.warn('publication compagnons', e); }
  finally { pubBusy = false; }
}
function publishSheet() {
  const c = pubCfg();
  const keyIn = h('input', { type: 'password', value: c.key, placeholder: 'github_pat_…', autocomplete: 'off', autocapitalize: 'off', spellcheck: false, onchange: () => { c.key = keyIn.value.trim(); pubSave(); } });
  const repoIn = h('input', { value: c.repo, autocapitalize: 'off', spellcheck: false, onchange: () => { c.repo = repoIn.value.trim(); pubSave(); } });
  const pinsCb = h('input', { type: 'checkbox', checked: c.pins !== false, onchange: () => { c.pins = pinsCb.checked; if (c.pins) c.pinsBy = meKey(); pubSave(); } });
  const list = h('div'); const status = h('div', { class: 'note' }, 'Chaque lien reçoit tous les plans en vigueur, republiés automatiquement après chaque synchronisation. Les compagnons voient les plans et la mesure. Aucun constat, photo, pénalité ou contact n\'est publié.');
  const render = () => {
    list.innerHTML = '';
    for (const t of pubTargets()) {
      const lotsTxt = 'tous les plans' + (t.lotIds.length ? ', ouvre sur ' + t.lotIds.map(id => lotById(id)?.name).filter(Boolean).join(', ') : '');
      list.append(h('button', { class: 'list-btn', onclick: () => { if (!c.key) return toast('Collez d\'abord la clé lecture seule'); if (!c.at[t.key]) return toast('Publiez d\'abord'); qrSheet(t); } },
        h('i', null, ic('share')), h('span', { style: 'display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:left' }, h('b', null, t.name), h('span', { class: 'muted', style: 'font-size:12px' }, lotsTxt + ' · ' + (c.at[t.key] ? 'publié le ' + fmtDT(c.at[t.key]) : 'jamais publié'))), ic('chev', 'chev')));
    }
  };
  render();
  sheet('Version compagnons', [h('p', { class: 'muted' }, 'Un lien / QR code par entreprise : plans de ses lots + mesure, hors connexion, en lecture seule. Republiez après chaque nouvel indice : les téléphones se mettent à jour seuls.'),
    field('Dépôt GitHub compagnons (privé)', repoIn), field('Clé lecture seule (fine-grained, Contents : Read-only sur ce dépôt uniquement)', keyIn),
    h('label', { class: 'chk', style: 'display:flex;align-items:center;gap:8px;margin:10px 0' }, pinsCb, 'Superplans visibles par les compagnons'),
    h('div', { class: 'sec' }, 'Liens à partager'), list, status],
  [{ label: 'Fermer' }, { label: 'Publier / mettre à jour', cls: 'pri', keep: true, onClick: async () => {
    if (!c.key) return toast('Collez d\'abord la clé lecture seule');
    try { const r = await publishAll(t => status.textContent = t); status.textContent = `✓ Publié — ${r.plans} plan(s) envoyé(s), ${r.pubs} lien(s) mis à jour.`; render(); toast('Publication terminée'); }
    catch (e) { status.textContent = '⚠ ' + e.message; }
  } }]);
}
function qrMake(text) { const q = qrcode(0, 'M'); q.addData(text, 'Byte'); q.make(); return q; }
function qrSheet(t) {
  const link = pubLink(t); const q = qrMake(link);
  const box = h('div', { style: 'background:#fff;border-radius:14px;padding:14px;display:flex;justify-content:center' }); box.innerHTML = q.createSvgTag({ cellSize: 5, margin: 2, scalable: true }); const svg = box.querySelector('svg'); if (svg) { svg.style.width = '100%'; svg.style.maxWidth = '300px'; svg.style.height = 'auto'; }
  sheet('QR code — ' + t.name, [box, h('p', { class: 'muted', style: 'text-align:center' }, 'À scanner avec l\'appareil photo, puis Partager › « Sur l\'écran d\'accueil ».'),
    h('div', { class: 'row', style: 'flex-wrap:wrap;justify-content:center;gap:8px' },
      h('button', { class: 'btn', onclick: async () => { try { await navigator.clipboard.writeText(link); toast('Lien copié'); } catch { prompt('Lien', link); } } }, ic('file'), 'Copier le lien'),
      navigator.share ? h('button', { class: 'btn', onclick: () => navigator.share({ title: 'Plans ' + P.info.name, text: `Plans ${P.info.name} — ${t.name} : ouvrez ce lien dans Safari puis « Sur l'écran d'accueil ».`, url: link }).catch(() => { }) }, ic('share'), 'Partager') : null,
      h('button', { class: 'btn dark', onclick: () => qrPoster(t, link, q) }, ic('download'), 'Affiche A4 (PDF)'))], [{ label: 'Fermer' }]);
}
function qrPoster(t, link, q) {
  const { jsPDF } = window.jspdf; const d = new jsPDF({ unit: 'mm', format: 'a4' });
  d.setFillColor(18, 18, 18); d.rect(0, 0, 210, 34, 'F'); d.setFillColor(240, 29, 79); d.rect(0, 34, 210, 2, 'F');
  d.setTextColor(255, 255, 255); d.setFont('helvetica', 'bold'); d.setFontSize(22); d.text('Plans du chantier', 15, 16); d.setFont('helvetica', 'normal'); d.setFontSize(13); d.text(P.info.name + ' — ' + t.name, 15, 26);
  const n = q.getModuleCount(), size = 130, cell = size / n, x0 = (210 - size) / 2, y0 = 52; d.setFillColor(0, 0, 0);
  for (let r = 0; r < n; r++) for (let col = 0; col < n; col++) if (q.isDark(r, col)) d.rect(x0 + col * cell, y0 + r * cell, cell + 0.02, cell + 0.02, 'F');
  d.setTextColor(18, 18, 18); d.setFontSize(13); let y = y0 + size + 16;
  for (const l of ['1. Scannez le QR code avec l\'appareil photo du téléphone.', '2. Ouvrez le lien (Safari sur iPhone, Chrome sur Android).', '3. iPhone : Partager > « Sur l\'écran d\'accueil ». Android : menu > « Ajouter à l\'écran d\'accueil ».', '4. Les plans restent disponibles sans réseau et se mettent à jour seuls.'])
    { const ls = d.splitTextToSize(l, 175); d.text(ls, 18, y); y += ls.length * 6 + 5; }
  d.setFontSize(9); d.setTextColor(94, 100, 112); d.text('Lecture seule — plans en vigueur et mesure. Ne pas diffuser hors du chantier.', 18, 285);
  const blob = d.output('blob'); sheet('Affiche A4', resultBox(blob, `QR plans ${slugify(P.info.name)} ${t.key}.pdf`, null), [{ label: 'Fermer' }]);
}

/* ================= MODE COMPAGNON (téléphone ouvrier) ================= */
function pinInfo(pin) {
  const lv = pin.levels === 'all' ? 'Tous les niveaux' : (pin.levels || []).map(id => levelById(id)?.name).filter(Boolean).join(', ');
  sheet('Superplan', [h('p', { style: 'font-size:17px;font-weight:600;margin:4px 0' }, pin.label || 'Sans libellé'), pin.W2 ? h('p', null, 'Rectangle ' + rectDims(pin)) : '', h('p', { class: 'muted' }, 'Reporté sur : ' + lv)], [{ label: 'Fermer' }]);
}
let cpLastOk = null;
async function cpSync() {
  if (!CP || !navigator.onLine) { setDot(); return; }
  if (syncing) return; syncing = true; setDot('busy');
  try {
    const r = await GH.req('GET', CP.f, null, 'application/vnd.github.raw');
    if (r.status === 401 || r.status === 403 || r.status === 404) throw new Error(r.status === 404 ? 'publication introuvable' : 'accès retiré — demandez un nouveau QR code');
    if (!r.ok) throw new Error('erreur ' + r.status);
    const st = await r.json(); const first = !P;
    if (first || stable(st) !== stable(P)) {
      P = st; COLL.forEach(c => P[c] = P[c] || []); await DB.put('kv', 'proj:' + P.id, P); META.projects = [{ id: P.id, name: P.info.name }]; META.currentId = P.id; await saveMeta();
      if (first) await switchProject(P.id); else { pdfCache.clear(); V.bmps.clear(); $('#pname').textContent = P.info.name; relayout(true); toast('Plans mis à jour'); }
      const used = new Set([...P.plans.flatMap(p => [p.blobId, p.vec].filter(Boolean)), ...(P.vecph || []).map(v => v.blobId)]); for (const k of await DB.keys('blobs')) if (!used.has(k) && !k.startsWith('xyb')) { await DB.del('blobs', k); urlCache.delete(k); }
    }
    cpLastOk = now(); lastSync = cpLastOk; lastErr = ''; setDot('ok');
    downloadMissing(P.id);
  } catch (e) { lastErr = e.message; console.warn('cp', e); setDot('err'); if (!P) cpEmpty('Impossible de charger les plans : ' + e.message); }
  finally { syncing = false; }
}
function cpEmpty(msg) { const e = $('#empty'); e.hidden = false; const t = e.querySelector('.cp-msg'); if (t) t.textContent = msg; }
function cpMenu() {
  const nPlans = P ? P.plans.length : 0; const have = h('span', { class: 'muted' }, '…');
  DB.keys('blobs').then(ks => { const s = new Set(ks); have.textContent = P ? `${P.plans.filter(p => s.has(p.blobId)).length}/${nPlans} plans disponibles hors connexion` : ''; });
  const status = h('div', { class: 'note' }, lastErr ? '⚠ ' + lastErr : cpLastOk ? '✓ À jour (' + fmtDT(cpLastOk) + ')' : navigator.onLine ? 'Vérification…' : 'Hors connexion — plans enregistrés utilisés');
  const sh = sheet(P ? P.info.name : 'Sumidashi', [h('p', { style: 'margin:2px 0 8px;font-weight:600' }, CP ? (P?.cp?.name || CP.n || '') : ''), have, status,
    h('button', { class: 'list-btn', onclick: async () => { status.textContent = 'Mise à jour…'; await cpSync(); status.textContent = lastErr ? '⚠ ' + lastErr : '✓ À jour'; } }, h('i', null, ic('sync')), 'Mettre à jour les plans', ic('chev', 'chev')),
    h('button', { class: 'list-btn', onclick: () => { sh.close(); guideSheet(); } }, h('i', null, ic('file')), 'Guide d\'utilisation', ic('chev', 'chev')),
    h('button', { class: 'list-btn', onclick: () => { sh.close(); themeSheet(); } }, h('i', null, ic('theme')), 'Thème', ic('chev', 'chev')),
    IS_STANDALONE() ? '' : h('button', { class: 'list-btn', onclick: () => { sh.close(); installApp(); } }, h('i', null, ic('download')), 'Installer l\'application', ic('chev', 'chev')),
    h('button', { class: 'list-btn', onclick: () => { sh.close(); cpHelp(); } }, h('i', null, ic('info')), 'Mode d\'emploi', ic('chev', 'chev')),
    h('div', { class: 'muted', style: 'margin-top:14px;text-align:center' }, 'Sumidashi · Compagnons · version ' + APP_VERSION)], [{ label: 'Fermer' }]);
}
function cpHelp() {
  const P_ = t => h('p', { style: 'font-size:14px;line-height:1.45' }, t);
  sheet('Mode d\'emploi', [h('div', { class: 'sec' }, 'Installer'), P_('iPhone : dans Safari, bouton Partager › « Sur l\'écran d\'accueil ». Android : menu ⋮ › « Ajouter à l\'écran d\'accueil ». Les plans restent consultables sans réseau.'),
    h('div', { class: 'sec' }, 'Naviguer'), P_('Le bandeau de droite change de niveau en gardant le zoom. Pincez ou touchez deux fois pour zoomer. Les pastilles en haut changent de lot en gardant la même zone ; le bouton de gauche ouvre les autres familles de lots. Le bandeau de droite change de niveau.'),
    h('div', { class: 'sec' }, 'Mesurer'), P_('Touchez « Mesurer », puis les points. L\'aimant accroche les traits du plan. Appui long ou glisser un point pour l\'ajuster avec la loupe. « Surface » pour une aire.'),
    h('div', { class: 'sec' }, 'Superplans'), P_('Les repères colorés (trémies, réservations…) sont reportés sur les niveaux concernés. Touchez-les pour lire le libellé.')], [{ label: 'Fermer' }]);
}
async function bootCompagnon() {
  document.body.classList.add('cp');
  META = (await DB.get('kv', 'meta')) || { projects: [], currentId: null, sync: {}, author: { name: '' } };
  applyIcons(); initViewer();
  document.querySelectorAll('#tools button[data-mode]').forEach(b => b.onclick = () => setMode(V.mode === b.dataset.mode && b.dataset.mode !== 'nav' ? 'nav' : b.dataset.mode));
  $('#bSup').onclick = () => supSheet('sup'); $('#bSplit').onclick = () => supSheet('split'); $('#bMenu').onclick = cpMenu; $('#lvlBtn').onclick = () => P && levelPicker(); $('#syncDot').onclick = cpMenu; $('#phaseBtn').onclick = phaseSheet; $('#vecBtn').onclick = vecLayersSheet;
  if (!CP) { cpEmpty('Lien incomplet. Scannez le QR code fourni par le conducteur de travaux.'); return; }
  if (META.currentId && await DB.get('kv', 'proj:' + META.currentId)) await switchProject(META.currentId);
  else { $('#pname').textContent = CP.n || 'Sumidashi'; cpEmpty('Téléchargement des plans…'); cpSync(); }
  addEventListener('online', () => sync()); addEventListener('offline', () => setDot());
  setInterval(() => { if (document.visibilityState === 'visible') sync(); }, 300000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') sync(); });
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { });
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    const hadCtrl = !!navigator.serviceWorker.controller; let reloaded = false;
    navigator.serviceWorker.register('sw.js').then(reg => { document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update().catch(() => { }); }); }).catch(e => console.warn('sw', e));
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (!hadCtrl || reloaded || openSheets.length) return; reloaded = true; location.reload(); });
  }
}

/* ================= DÉMARRAGE ================= */
async function boot() {
  await DB.open();
  if (window.COMPAGNON) return bootCompagnon();
  META = (await DB.get('kv', 'meta')) || { projects: [], currentId: null, sync: { owner: '', repo: '', branch: 'main', token: '' }, author: { name: '', company: '' } };
  PENDING = (await DB.get('kv', 'pending')) || [];
  if (window.CONDUC) { const ok = await bootConduc(); if (!ok) return; }
  if (!META.projects.length) { const p = newProject('Mon chantier'); await DB.put('kv', 'proj:' + p.id, p); META.projects.push({ id: p.id, name: p.info.name }); META.currentId = p.id; await saveMeta(); }
  applyIcons(); initViewer();
  document.querySelectorAll('#tools button[data-mode]').forEach(b => b.onclick = () => setMode(V.mode === b.dataset.mode && b.dataset.mode !== 'nav' ? 'nav' : b.dataset.mode));
  $('#bSup').onclick = () => supSheet('sup'); $('#bSplit').onclick = () => supSheet('split'); $('#bList').onclick = reportSheet; $('#phaseBtn').onclick = phaseSheet; $('#vecBtn').onclick = vecLayersSheet; $('#bMenu').onclick = menuSheet; $('#lvlBtn').onclick = levelPicker; $('#syncDot').onclick = syncSheet;
  $('#bEmptyImport').onclick = () => importSheet(V.lotId, null);
  await switchProject(META.currentId && META.projects.find(p => p.id === META.currentId) ? META.currentId : META.projects[0].id);
  addEventListener('online', () => sync()); addEventListener('offline', () => setDot());
  setInterval(() => { if (document.visibilityState === 'visible') sync(); }, 20000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') sync(); else flush(); });
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { });
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    const hadCtrl = !!navigator.serviceWorker.controller; let reloaded = false;
    navigator.serviceWorker.register('sw.js').then(reg => { document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update().catch(() => { }); }); }).catch(e => console.warn('sw', e));
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (!hadCtrl || reloaded) return; if (openSheets.length) { toast('Nouvelle version disponible — elle s\'appliquera à la prochaine ouverture'); return; } reloaded = true; flush().finally(() => location.reload()); });
  }
}
window.APP = { CP, CD, conducLink, publishAll, pubTargets, pubLink, cpSync, V, get P() { return P; }, get META() { return META; }, relayout, setMode, onTap, startCalage, finishCal, buildReport, recapXlsx, mergeP, gotoLevel, switchLot, obsListSheet, reportSheet, plansSheet, importSheet, locateObs, sync, upsert };
boot().catch(e => { console.error(e); alert('Erreur au démarrage : ' + e.message); });
