import os
from PIL import Image
from fertig import W
from post4 import look
neu=0
for f in sorted(os.listdir('neu4')):
    if not f.startswith('f_'):continue
    n=f[2:-4];p='neu4/'+f;o=W+n+'.webp'
    if os.path.exists(o) and os.path.getmtime(o)>os.path.getmtime(p):continue
    try:i=look(p)
    except Exception:continue
    i.resize((900,600),1).save(W+n+'.webp',quality=76,method=6);w,h=i.size;q=int(h*.86);x=(w-q)//2;y=(h-q)//2;i.crop((x,y,x+q,y+q)).resize((168,168),1).save(W+'k/'+n+'.webp',quality=78,method=6);neu+=1
print('neu',neu)
