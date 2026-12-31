from PIL import Image
import glob, json, re, sys
def kind(i):
  s='-'.join(i.split('-')[1:])
  if re.search(r'buds|band-|-band\b',s): return None
  if 'watch' in s: return 'watch'
  if re.search(r'(^|-)(i?pad|matepad|megapad|xpad|tab)(-|\d|$)|tablet|nokia-t\d+',s): return 'tablet'
  return 'phone'
out={}
for f in sorted(glob.glob('public/assets/models/*.webp')):
  k=f.split('/')[-1][:-5]
  if kind(k)!='phone': continue
  im=Image.open(f).convert('RGBA'); w,h=im.size; px=im.load()
  A=im.getchannel('A').load()
  cov=[sum(1 for y in range(0,h,3) if A[x,y]>200)/len(range(0,h,3)) for x in range(w)]
  x0=next((x for x in range(w-8) if all(cov[x+i]>.6 for i in range(8))), None)
  if x0 is None: continue
  L=[[0.3*px[x,y][0]+0.59*px[x,y][1]+0.11*px[x,y][2] if px[x,y][3]>200 else None for x in range(w)] for y in range(int(h*.2),int(h*.8))]
  best=(0,0)
  for x in range(x0+int(.15*h), min(w-3, x0+int(.40*h))):
    n=c=0
    for row in L:
      a,b=row[x-2],row[x+1]
      if a is None or b is None: continue
      n+=1; c+= abs(a-b)>28
    sc=c/max(n,1)
    if sc>best[0]: best=(sc,x)
  bw=best[1]-1-x0
  if bw < .18*h: continue
  # solid: a back fills its strip (side views and odd shots do not)
  sol=sum(1 for row in L for x in range(x0, x0+bw, 3) if row[x] is not None)/max(1,len(L)*len(range(x0,x0+bw,3)))
  if sol < .93: continue
  xm=x0+bw//2; vc=sum(1 for y in range(h) if A[xm,y]>200)/h
  if vc < .9: continue
  # front: a dark bezel at the very edge with a brighter screen just inside, on most rows
  fr=n2=0
  for row in L:
    xs=[x for x in range(x0, min(w, x0+8)) if row[x] is not None]
    if not xs: continue
    e=row[xs[0]+2] if xs[0]+2<w and row[xs[0]+2] is not None else row[xs[0]]
    ins=[row[x] for x in range(x0+int(.05*h), x0+int(.10*h)) if row[x] is not None]
    if not ins: continue
    n2+=1; fr+= (e<50 and sum(ins)/len(ins) > e+45)
  if n2 and fr/n2 > .45: continue
  if best[0]>=.55: out[k]=[round((x0)/w,4), round((best[1]-1-x0)/h,4)]  # back starts at x0, back-only width in units of photo height
json.dump(out,open(sys.argv[1],'w'),separators=(',',':'))
print(len(out))
