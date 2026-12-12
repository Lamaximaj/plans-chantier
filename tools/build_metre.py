#!/usr/bin/env python3
"""Assemble pc/metre.js à partir de pc/src/metre/*.js (une seule portée, ordre alphabétique)."""
import glob, sys
D = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/pc'
HEAD = '''/* Plans Chantier — mode Métré (PC). FICHIER GÉNÉRÉ depuis src/metre/*.js (build_metre.py) : modifier les sources.
   P.mqi : ouvrages { id, chap, code, name, unit, tool: count|len|area, formula, H, hk, E, K, pu, color, dec, ord, layer, hm, dd, dmin, lw, ls, fo, rw, sym, sz, u }
   P.mqm : mesures  { id, no, itemId, levelId, scope, tool: count|len|area|man, shape: pt|poly|rect|circle, pts: [[X,Y]…] en mètres (repère chantier),
                      closed, holes: [[[X,Y]…]], op: [{ t, n, at, w, h }], label, mult, neg, hm, H, E, adj, expr, sc, u }
   P.mqx : réglages du métré { id, k: open|layer|…, … } ; P.levels[i] : hsd, hsp, ed (coupe)
   Formules : N nombre · L longueur · S surface · P périmètre · H hauteur · E épaisseur · HSD HSP PL HE ED (coupe) · NO SO LO (ouvertures) */
(() => {
'use strict';
if (window.COMPAGNON) return;

'''
parts = sorted(glob.glob(f'{D}/src/metre/*.js'))
open(f'{D}/metre.js', 'w').write(HEAD + '\n'.join(open(p).read().rstrip('\n') + '\n' for p in parts) + '})();\n')
print('metre.js :', len(parts), 'parties')
