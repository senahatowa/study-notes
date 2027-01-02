# python3 pdf_check.py deck.pdf [上限MB]
# ページ数・半透明マスク(SMask)の数・ファイルサイズを確かめる。
# SMaskは影・ぼかし・半透明の重ねから生まれ、iPhoneなどで灰色の四角に見える。0であること。
import os, sys
import pikepdf
f = sys.argv[1]; lim = float(sys.argv[2]) if len(sys.argv) > 2 else 9.9
p = pikepdf.open(f)
sm = sum(1 for o in p.objects if isinstance(o, pikepdf.Dictionary) and o.get('/Type') == '/ExtGState' and '/SMask' in o)
mb = os.path.getsize(f) / 1e6
print(f'pages {len(p.pages)}  smask {sm}  size {mb:.2f}MB')
bad = []
if sm: bad.append('半透明マスクあり：影・ぼかし・半透明を消す（no_shadow.py）')
if mb > lim: bad.append(f'{lim}MBを超える：shrink_pdf.py で圧縮')
print('\n'.join(bad) if bad else 'pdf ok')
sys.exit(1 if bad else 0)
