"""Icônes d'application Sumidashi (DA GENBA) : cadre de feuille, repère de niveau, trait d'encre au pigment.
Trois pavés à angle droit, sans ombre ni dégradé : PC (encre), Conduc (pigment), Compagnons (papier).  usage : icones.py <dossier icons>"""
import sys, io, math, cairocffi as cairo
from PIL import Image
OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/pc/icons'
INK, PAPER, PIG, PIGL = '#242C2B', '#FFFFFF', '#5A3E7C', '#C4ACE8'
VAR = {'admin': dict(bg=INK, fg=PAPER, line=PIGL, edge=None), 'conduc': dict(bg=PIG, fg=PAPER, line=PAPER, edge=None), 'cp': dict(bg=PAPER, fg=INK, line=PIG, edge=INK)}
rgb = lambda h: tuple(int(h[i:i + 2], 16) / 255 for i in (1, 3, 5))
def render(S, v):
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, S, S); c = cairo.Context(s); k = S / 512
    c.set_source_rgb(*rgb(v['bg'])); c.paint()
    if v['edge']: w = max(10 * k, 1); c.set_source_rgb(*rgb(v['edge'])); c.set_line_width(w); c.rectangle(w / 2, w / 2, S - w, S - w); c.stroke()
    fw = max(24 * k, 1.3); lw = max(34 * k, 1.6)            # épaisseurs tenues aux petites tailles
    px = lambda val, w: (round(val * k - w / 2) + w / 2) if S <= 64 else val * k   # traits calés sur la grille de pixels en petit
    x0, x1 = px(136, fw), px(376, fw); y0, y1 = px(136, fw), px(376, fw)
    c.set_source_rgb(*rgb(v['fg'])); c.set_line_width(fw); c.set_line_join(cairo.LINE_JOIN_MITER); c.rectangle(x0, y0, x1 - x0, y1 - y0); c.stroke()
    yl = px(326, lw)
    c.move_to(196 * k, 196 * k); c.line_to(316 * k, 196 * k); c.line_to(256 * k, yl - lw / 2 + .2); c.close_path(); c.fill()       # repère de niveau : sa pointe touche le trait
    # le trait traverse le cadre : on le détache du cadre par un liseré de la couleur du fond
    g = max(10 * k, .8); c.set_source_rgb(*rgb(v['bg'])); c.rectangle(84 * k - g, yl - lw / 2 - g, 344 * k + 2 * g, lw + 2 * g); c.fill()
    c.set_source_rgb(*rgb(v['fg'])); c.move_to(196 * k + (316 - 196) * k * 0, 0); c.new_path()
    c.move_to(226 * k, yl - lw / 2 - g - .1); c.line_to(286 * k, yl - lw / 2 - g - .1); c.line_to(256 * k, yl - lw / 2 + .2); c.close_path(); c.fill()  # la pointe reste au contact
    c.set_source_rgb(*rgb(v['line'])); c.rectangle(84 * k, yl - lw / 2, 344 * k, lw); c.fill()
    b = io.BytesIO(); s.write_to_png(b); b.seek(0); return Image.open(b).convert('RGBA')
if __name__ == '__main__':
    for n, v in VAR.items():
        for S in (180, 192, 512): render(S, v).save(f'{OUT}/{n}-{S}.png')
        ims = [render(S, v) for S in (256, 128, 64, 48, 32, 24, 16)]
        ims[0].save(f'{OUT}/{n}.ico', format='ICO', sizes=[(i.width, i.height) for i in ims], append_images=ims[1:])
    print('icônes écrites dans', OUT)
