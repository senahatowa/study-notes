from PIL import Image, ImageDraw, ImageFont, ImageFilter
import random
F='/tmp/claude-0/s/844182948011/scratchpad/fonts/'
W,H=1600,2560
NAVY=(19,33,59); NAVY2=(28,48,84); IVORY=(250,247,240); RED=(179,38,30); SLATE=(64,84,120)
def f(n,s): return ImageFont.truetype(F+n,s)
SER='NotoSerifCJKjp-Black.otf'; K='NotoSansCJKjp-Black.otf'; B='NotoSansCJKjp-Bold.otf'; M='NotoSansCJKjp-Medium.otf'
im=Image.new('RGB',(W,H),NAVY)
# vertical gradient navy
top=Image.new('RGB',(1,H))
for y in range(H):
    t=y/H; top.putpixel((0,y),tuple(int(NAVY2[i]*(1-t)+NAVY[i]*t) for i in range(3)))
im=top.resize((W,H)); d=ImageDraw.Draw(im)
def gold_grad(w,h):
    g=Image.new('RGB',(1,h)); stops=[(0,(236,205,130)),(0.45,(205,160,72)),(0.55,(190,143,58)),(1,(226,190,110))]
    for y in range(h):
        t=y/max(1,h-1)
        for (a,ca),(b,cb) in zip(stops,stops[1:]):
            if a<=t<=b:
                u=(t-a)/(b-a); g.putpixel((0,y),tuple(int(ca[i]*(1-u)+cb[i]*u) for i in range(3))); break
    return g.resize((w,h))
def text_fill(x,y,t,font,fill):
    if fill=='gold':
        bb=d.textbbox((x,y),t,font=font); w,h=bb[2]-bb[0]+4,bb[3]-bb[1]+4
        w,h=int(w),int(h); m=Image.new("L",(w,h),0); ImageDraw.Draw(m).text((x-int(bb[0])+2,y-int(bb[1])+2),t,font=font,fill=255)
        im.paste(gold_grad(w,h),(int(bb[0])-2,int(bb[1])-2),m)
    else: d.text((x,y),t,font=font,fill=fill)
def segs(y,parts,font):
    tw=sum(d.textlength(t,font=fo) for t,_,fo in [(p[0],p[1],p[2] if len(p)>2 else font) for p in parts]); x=(W-tw)/2
    for p in parts:
        t,c=p[0],p[1]; fo=p[2] if len(p)>2 else font
        text_fill(x,y,t,fo,c); x+=d.textlength(t,font=fo)
# label
lab='年商8桁の習い事教室を経営する先生へ'; lf=f(B,54); lw=d.textlength(lab,font=lf)
text_fill((W-lw)/2,150,lab,lf,'gold')
gx=im.copy()
for x1,x2 in [(150,(W-lw)/2-36),((W+lw)/2+36,W-150)]: d.rectangle([x1,184,x2,187],fill=(200,158,70))
# title
segs(300,[('卒業生が多い',IVORY)],f(SER,206))
segs(540,[('教室ほど、',IVORY)],f(SER,206))
segs(790,[('1億円','gold',f(SER,270)),('に近い',IVORY,f(SER,222))],None)
# graph: bars approaching ceiling, gold bar breaking through
base=1590; ceil=1320; x0=250; bw=120; gap=46
hs=[80,150,200,232,250]
for i,h in enumerate(hs):
    x=x0+i*(bw+gap); d.rounded_rectangle([x,base-h,x+bw,base],radius=10,fill=SLATE)
gxpos=x0+5*(bw+gap)
# ceiling dashed line with gap at gold bar
for x in range(150,W-150,44):
    if gxpos-30<x<gxpos+bw+20: continue
    d.line([x,ceil,x+26,ceil],fill=(214,206,190),width=5)
d.text((150,ceil-62),'天井',font=f(B,40),fill=(214,206,190))
# gold bar
gh=base-1185
bar=gold_grad(bw,gh); m=Image.new('L',(bw,gh),0); ImageDraw.Draw(m).rounded_rectangle([0,0,bw-1,gh-1],radius=10,fill=255)
im.paste(bar,(gxpos,1185),m)
d.line([150,base,W-150,base],fill=(120,135,165),width=3)
# subtitle
segs(1660,[('教える時間を増やさずに、次の桁へ。',IVORY)],f(B,64))
segs(1760,[('客単価',(214,206,190)),('100万円','gold'),('の講座を持つ習い事教室の経営',(214,206,190))],f(M,52))
# author
segs(1872,[('セナハ トワ',IVORY)],f(B,66))
# obi
d.rectangle([0,1990,W,H],fill=IVORY)
grad=gold_grad(W,14); im.paste(grad,(0,1990))
random.seed(3)
for _ in range(9000):
    x=random.randrange(W); y=random.randrange(2004,H); c=random.randint(236,248); d.point((x,y),fill=(c,c-3,c-10))
segs(2075,[('先生が教室に立たない日ほど、',NAVY)],f(B,86))
segs(2190,[('売上が立つ。',RED)],f(K,156))
segs(2420,[('833人を集め続けるか。100人に100万円を届けるか。',(110,110,110))],f(M,46))
im.save('/home/user/study-notes/kindle/cover.jpg',quality=95)
im.resize((800,1280),Image.LANCZOS).save('cover3_mid.jpg',quality=90)
im.resize((200,320),Image.LANCZOS).save('cover3_thumb.png')
