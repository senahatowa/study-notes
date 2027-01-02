# python3 shrink_pdf.py in.pdf out.pdf [dpi=140] [jpeg品質=48] [最小の長辺px=0]
# 画像を「実際に表示される大きさ × dpi」まで縮めてJPEGにし直す。10MB未満にしてプレビューできるようにする。
# 縮めすぎると画質が荒れる。出したあと check_images と目で確かめる。
import pikepdf, io, os, sys, math
from pikepdf import PdfImage, Matrix
a = sys.argv[1:] + [None] * 5
src, dst = a[0], a[1]
dpi, q, FLOOR = float(a[2] or 140), int(a[3] or 48), int(a[4] or 0)
p = pikepdf.open(src)
need = {}
def walk(obj, res, ctm):
    stack = []; m = ctm
    for operands, op in pikepdf.parse_content_stream(obj):
        o = str(op)
        if o == 'q': stack.append(m)
        elif o == 'Q': m = stack.pop() if stack else ctm
        elif o == 'cm': m = Matrix(*[float(x) for x in operands]) @ m
        elif o == 'Do':
            xs = res.get('/XObject', {}); x = xs.get(operands[0])
            if x is None: continue
            if x.get('/Subtype') == '/Image':
                w = math.hypot(m.a, m.b); h = math.hypot(m.c, m.d)
                k = x.objgen; px = max(w, h) / 72 * dpi
                need[k] = max(need.get(k, 0), px, 1)
            elif x.get('/Subtype') == '/Form':
                fm = Matrix(*[float(v) for v in x.get('/Matrix', [1,0,0,1,0,0])]) @ m
                walk(x, x.get('/Resources', res), fm)
for pg in p.pages:
    walk(pg, pg.obj.get('/Resources', {}), Matrix())
for o in list(p.objects):
    if isinstance(o, pikepdf.Stream) and o.get('/PatternType') == 1:
        try: walk(o, o.get('/Resources', {}), Matrix(*[float(v) for v in o.get('/Matrix', [1,0,0,1,0,0])]))
        except Exception as e: print('pat', e)
for o in p.objects:
    if isinstance(o, pikepdf.Stream) and o.get('/Subtype') == '/Image':
        if o.get('/ImageMask') or o.get('/BitsPerComponent', 8) != 8 or '/SMask' in o: continue
        raw = len(o.read_raw_bytes())
        if raw < 6000: continue
        try: im = PdfImage(o).as_pil_image()
        except Exception: continue
        if im.mode not in ('RGB', 'L'): im = im.convert('RGB')
        tgt = max(need.get(o.objgen, 1400), FLOOR)
        # ratio by long side vs displayed long side
        if max(im.size) > tgt:
            r = tgt / max(im.size); im = im.resize((max(1,int(im.width * r)), max(1,int(im.height * r))), resample=3)
        buf = io.BytesIO(); im.save(buf, 'JPEG', quality=q, optimize=True, progressive=True); b = buf.getvalue()
        if len(b) < raw:
            o.write(b, filter=pikepdf.Name.DCTDecode); o.Width, o.Height = im.width, im.height
            o.ColorSpace = pikepdf.Name.DeviceRGB if im.mode == 'RGB' else pikepdf.Name.DeviceGray
            if '/DecodeParms' in o: del o['/DecodeParms']
p.save(dst, compress_streams=True, object_stream_mode=pikepdf.ObjectStreamMode.generate, recompress_flate=True)
print('MB', round(os.path.getsize(dst) / 1e6, 2), 'imgs', len(need))
