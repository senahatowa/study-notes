# python3 contact_sheet.py deck.pdf outdir [列=3] [dpi=70]
# 全ページを小さな画像にし、9ページずつ1枚に並べる。目での通し確認（流れ・バランス・色・写真）に使う。
import glob, os, subprocess, sys
from PIL import Image
pdf, out = sys.argv[1], sys.argv[2]; cols = int(sys.argv[3]) if len(sys.argv) > 3 else 3; dpi = sys.argv[4] if len(sys.argv) > 4 else '70'
os.makedirs(out, exist_ok=True)
subprocess.run(['pdftoppm', '-r', dpi, '-png', pdf, os.path.join(out, 'p')], check=True)
fs = sorted(glob.glob(os.path.join(out, 'p-*.png')), key=lambda f: int(f.rsplit('-', 1)[1][:-4]))
per = cols * 3
for k in range(0, len(fs), per):
    ims = [Image.open(f) for f in fs[k:k + per]]; w, h = ims[0].size
    rows = (len(ims) + cols - 1) // cols
    s = Image.new('RGB', (w * cols, h * rows), 'white')
    for i, im in enumerate(ims): s.paste(im, ((i % cols) * w, (i // cols) * h))
    s.save(os.path.join(out, f'sheet_{k + 1:03d}-{k + len(ims):03d}.png'))
for f in fs: os.remove(f)
print(len(fs), 'pages ->', out)
