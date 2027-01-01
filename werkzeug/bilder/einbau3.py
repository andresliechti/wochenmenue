# fertige Bilder nachbearbeiten und in die App legen; überspringt bereits eingebaute
import os,sys,bau2_namen as N
from PIL import Image
import numpy as np
from fertig import name,W
s=open('post2.py').read()
def look(src,dst):
    c=s.replace("for k in sys.argv[1:]:","for k in ['x']:").replace("Image.open('n_'+k+'.png')","Image.open(SRC)").replace("save(k+'_f.jpg'","save(DST");exec(c,{'SRC':src,'DST':dst,'__name__':'x'})
def leg2(src,n):
    i=Image.open(src).convert('RGB');i.resize((900,600),Image.LANCZOS).save(W+n+'.webp',quality=76,method=6);w,h=i.size;q=int(h*.94);x=(w-q)//2;i.crop((x,(h-q)//2,x+q,(h-q)//2+q)).resize((168,168),Image.LANCZOS).save(W+'k/'+n+'.webp',quality=76,method=6)
neu=0
for f in sorted(os.listdir('neu')):
    if not f.startswith('f_'):continue
    n=f[2:-4];p='neu/'+f;o=W+n+'.webp'
    if n in N.AUS or (os.path.exists(o) and os.path.getmtime(o)>os.path.getmtime(p)):continue
    try:Image.open(p).load()
    except Exception:continue
    look(p,'/tmp/b.jpg');leg2('/tmp/b.jpg',n);neu+=1
print('neu',neu,'total',len([x for x in os.listdir(W) if x.endswith('.webp')]))
