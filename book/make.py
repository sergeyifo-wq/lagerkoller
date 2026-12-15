from core import *
from front import front
stage=int(sys.argv[1]) if len(sys.argv)>1 else 4
result=(output/('Lagerkoller-Logistikmanagement-Nacht.pdf' if night_mode else 'Lagerkoller-Logistikmanagement.pdf')) if 'final' in sys.argv else (root/'check/book.pdf')
if web_mode:
 assert stage==168 and 'final' in sys.argv
 result=output/('logistikmanagement-nacht.pdf' if night_mode else 'logistikmanagement.pdf')
b=Book(result)
front(b)
if stage>4:
 from chapters import contents
 for l in ls:
  contents(b,l)
  if b.n>=stage:break
if stage>132:
 from workshop import labpages
 labpages(b)
if stage>140:
 from express import fastpages
 fastpages(b)
if stage>144:
 from mocks import mockpages
 mockpages(b)
if stage>156:
 from extras import endpages
 endpages(b)
if b.n==168:b.finish()
else:
 while b.n<N:
  b.start(clean=True)
 b.c.save()
 (root/'check/preview.json').write_text(json.dumps(dict(bounds=b.bounds,qrs=b.qrs,layout=b.layout,metrics=b.metrics),ensure_ascii=False),encoding='utf-8')
import pymupdf as fitz
f=fitz.open(result)
if web_mode:
 f[0].get_pixmap(matrix=fitz.Matrix(.86,.86)).save(root/('check/webbilder/nacht.png' if night_mode else 'check/webbilder/tag.png'))
if night_mode:(root/'check/nacht').mkdir(exist_ok=True)
for n in sys.argv[2:]:
 if n.isdigit():
  i=int(n)
  f[i-1].get_pixmap(matrix=fitz.Matrix(1.37,1.37)).save(root/(f'check/nacht/p{i}.png' if night_mode else f'check/p{i}.png'))
print(result.name,round(result.stat().st_size/1e6,2),'MB')
