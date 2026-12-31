"""Recorta las poses de una hoja con fondo blanco.
uso: python3 cut.py hoja.png nombre1,nombre2,... [alto]
Las poses se nombran de izquierda a derecha."""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd

src, names = sys.argv[1], sys.argv[2].split(',')
H = int(sys.argv[3]) if len(sys.argv) > 3 else 900
im = np.array(Image.open(src).convert('RGB')).astype(int)
white = (im.min(axis=2) > 228)
lab, n = nd.label(white)
border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
bgm = np.isin(lab, list(border))
fg = ~bgm
fg = nd.binary_opening(fg, iterations=1)
cl, m = nd.label(fg)
sizes = nd.sum(fg, cl, range(1, m + 1))
order = np.argsort(sizes)[::-1]
big = [i + 1 for i in order[:len(names)]]
objs = nd.find_objects(cl)
big.sort(key=lambda i: objs[i - 1][1].start)
alpha_all = np.zeros(fg.shape, np.uint8)
for nm, b in zip(names, big):
    mask = cl == b
    sl = objs[b - 1]
    y0, y1, x0, x1 = sl[0].start, sl[0].stop, sl[1].start, sl[1].stop
    # piezas chicas dentro de la caja de esta pose (cintas, gotas)
    for j in range(1, m + 1):
        if j in big or sizes[j - 1] < 40:
            continue
        s2 = objs[j - 1]
        cy, cx = (s2[0].start + s2[0].stop) / 2, (s2[1].start + s2[1].stop) / 2
        if y0 - 20 <= cy <= y1 + 20 and x0 - 20 <= cx <= x1 + 20:
            # que no esté más cerca de otra pose grande
            near = min(big, key=lambda bb: abs((objs[bb-1][1].start + objs[bb-1][1].stop) / 2 - cx))
            if near == b:
                mask |= cl == j
    ys, xs = np.where(mask)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    a = nd.binary_fill_holes(mask)[y0:y1, x0:x1]
    rgba = np.dstack([im[y0:y1, x0:x1], (a * 255)]).astype(np.uint8)
    out = Image.fromarray(rgba, 'RGBA')
    if out.height > H:
        out = out.resize((round(out.width * H / out.height), H), Image.LANCZOS)
    out.save(f'poses/{nm}.png')
    print(nm, out.size)
