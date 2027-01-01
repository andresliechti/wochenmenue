# fertige Bilder (out/<id>.jpg) als WebP in die App legen, Name = Titel
import json,re,unicodedata,sys,os
from PIL import Image
W='/home/claude/wochenmenue/bilder/';os.makedirs(W+'k',exist_ok=True)
T={i:r['titel'] for i,r in json.load(open('/home/claude/wochenmenue-daten/woche.json'))['rezepte'].items()}
def name(t):
    t=''.join(c for c in unicodedata.normalize('NFD',t.lower()) if not 0x300<=ord(c)<=0x36f);return re.sub(r'[^a-z0-9]+','-',re.sub(r'^bio[- ]','',t)).strip('-')
def leg(src,titel):
    i=Image.open(src).convert('RGB');n=name(titel);i.resize((900,600),Image.LANCZOS).save(W+n+'.webp',quality=76,method=6);w,h=i.size;q=int(h*.94);x=(w-q)//2;i.crop((x,(h-q)//2,x+q,(h-q)//2+q)).resize((168,168),Image.LANCZOS).save(W+'k/'+n+'.webp',quality=76,method=6)
if __name__=='__main__':
    for f in sorted(os.listdir('out')):
        if f.endswith('.jpg') and f[:-4] in T:leg('out/'+f,T[f[:-4]])
    for k,t in(('bolognese','Spaghetti Bolognese'),('shakshuka','Shakshuka'),('lachs','Lachs aus dem Steamer mit Reis und Broccoli')):leg(k+'_f.jpg',t)
    print(len(os.listdir(W))-1)
