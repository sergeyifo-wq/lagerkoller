from pathlib import Path
import json
root = Path(__file__).resolve().parents[1]
src = root/'app/src/content'
items = []
groups = []
for f in sorted((root/'source').glob('memes*.txt')):
    for line in f.read_text(encoding="utf-8").splitlines():
        if line.startswith('#'):
            ch = int(line.lstrip('# '))
            groups.append(ch)
            part = 0
            continue
        if not line.strip():continue
        part += 1
        rid = len(items)+1
        assert (ch-1)*4+part == rid, line
        name,top,bottom,q,a,b,c,joke,explain,real,cap,alt = map(str.strip,line.strip().split('|'))
        opt=[a,b,c]
        assert sum(o.startswith('*') for o in opt)==1 and len(set(opt))==3, q
        key = next(i for i,o in enumerate(opt) if o.startswith('*'))
        options = [o.lstrip('*').strip() for o in opt]
        items.append(dict(id=rid,ch=ch,part=part,name=name,top=top,bottom=bottom,q=q,options=options,key=key,joke=joke,explain=explain,real=real,cap=cap,alt=alt))
assert groups==list(range(1,17)) and len(items)==64
for k in ['name','q','top','bottom','joke','explain','real','cap']:
    assert len(set(m[k] for m in items))==64,k
assert len(set(s for m in items for s in [m['real'],m['cap']]))==128
for c in groups:
    l=json.loads((src/f'{c:02}.json').read_text('utf8'))
    assert len(l['sections'])==4 and len(l['terms'])==6
print(len(items),'Memes,',sum(len(m['options']) for m in items),'Optionen,',len(items)*2,'Aussagen')
(src/'memes.json').write_text(json.dumps(items,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
