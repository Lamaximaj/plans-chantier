#!/usr/bin/env python3
"""Génère compagnon.html, conduc.html et les manifestes à partir d'index.html / manifest.webmanifest."""
import json, sys, os
D = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/pc'
import subprocess; subprocess.run([sys.executable, '/home/claude/build_metre.py', D], check=True)
s = open(f'{D}/index.html').read()
def sub(c, a, b):
    assert c.count(a) == 1, (a[:70], c.count(a)); return c.replace(a, b)
MAN = '<link rel="manifest" href="manifest.webmanifest">\n'
EMPTY_TXT = "<br>Importez un PDF par lot, combiné ou un fichier par niveau.</div>"
# --- compagnons : lecture seule, sans bibliothèques de rapport ---
c = sub(s, MAN, '')
c = c.replace('icons/admin-', 'icons/cp-')
c = sub(c, '''<b style="color:var(--ink);font-size:17px">Aucun plan pour l'instant</b>''' + EMPTY_TXT + '''
    <button class="btn pri" id="bEmptyImport"><span data-ic="upload"></span>Importer des plans</button>''',
        '''<b style="color:var(--ink);font-size:17px">Plans du chantier</b><br><span class="cp-msg">Chargement…</span></div>''')
c = sub(c, '<script src="vendor/jspdf.umd.min.js"></script>\n<script src="vendor/xlsx.mini.min.js"></script>\n<script src="vendor/qrcode.min.js"></script>\n', '<script>window.COMPAGNON = 1;</script>\n')
c = sub(c, '<script src="metre.js"></script>\n', '')
c = sub(c, '</style>', 'body.cp #tools button[data-mode=ping],body.cp #tools button[data-mode=obs],body.cp #bList{display:none}\n</style>')
open(f'{D}/compagnon.html', 'w').write(c)
# --- conduc : toutes les fonctions, accès par lien ---
c = sub(s, MAN, '')
c = sub(c, 'content="Sumidashi">', 'content="Conduc">')
c = c.replace('icons/admin-', 'icons/conduc-')
c = sub(c, EMPTY_TXT, '<br><span class="cp-msg">Importez un PDF par lot, combiné ou un fichier par niveau.</span></div>')
c = sub(c, '<script src="app.js"></script>', '<script>window.CONDUC = 1;</script>\n<script src="app.js"></script>')
open(f'{D}/conduc.html', 'w').write(c)
# --- manifestes ---
IV = '?v=3'  # à incrémenter quand les icônes changent : le navigateur recharge alors celles de l'appli installée
def icons(n): return [{'src': f'icons/{n}-192.png{IV}', 'sizes': '192x192', 'type': 'image/png'}, {'src': f'icons/{n}-512.png{IV}', 'sizes': '512x512', 'type': 'image/png'}, {'src': f'icons/{n}-512.png{IV}', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'maskable'}]
m = json.load(open(f'{D}/manifest.webmanifest')); m['icons'] = icons('admin'); json.dump(m, open(f'{D}/manifest.webmanifest', 'w'), ensure_ascii=False, indent=2)
for f, n, upd in [('compagnon.webmanifest', 'cp', {'id': './compagnon.html', 'name': 'Sumidashi · Compagnons', 'short_name': 'Sumidashi', 'start_url': './compagnon.html', 'description': 'Plans de chantier en lecture seule, hors ligne', 'theme_color': '#FFFFFF'}),
                  ('conduc.webmanifest', 'conduc', {'id': './conduc.html', 'name': 'Sumidashi · Conduc', 'short_name': 'Conduc', 'start_url': './conduc.html'})]:
    x = dict(m); x.update(upd); x['icons'] = icons(n); json.dump(x, open(f'{D}/{f}', 'w'), ensure_ascii=False, indent=2)
print('pages ok')
