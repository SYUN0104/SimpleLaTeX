import json, re, math, collections, glob, sys
d = json.load(open('results/lead/joined.json', encoding='utf-8'))
# add steps/expected text from verifier parts
body = {}
for p in glob.glob('verifier/part-*.md'):
    for blk in re.split(r'\n(?=### V-)', open(p, encoding='utf-8').read()):
        m = re.match(r'### (V-\d{4})', blk)
        if m: body[m.group(1)] = blk
stop = set('the a an in of to and is it that with when after before on at by as be then for from or not no one should does do its this are while press pressed pressing typing typed type inside math'.split())
def toks(s): return [t for t in re.findall(r'[a-z\]+|[가-힣]+|\d+', s.lower()) if t not in stop and len(t) > 1]
docs = {o['vid']: collections.Counter(toks(o['stmt']) * 3 + toks(re.sub(r'(?s).*?- Steps:', '', body[o['vid']])[:600])) for o in d}
df = collections.Counter(t for c in docs.values() for t in c)
N = len(docs)
vec = {}
for k, c in docs.items():
    v = {t: (1 + math.log(n)) * math.log(N / df[t]) for t, n in c.items()}
    norm = math.sqrt(sum(x * x for x in v.values())) or 1
    vec[k] = {t: x / norm for t, x in v.items()}
def sim(a, b):
    va, vb = vec[a], vec[b]
    if len(va) > len(vb): va, vb = vb, va
    return sum(x * vb.get(t, 0) for t, x in va.items())
by = {o['vid']: o for o in d}
targets = sys.argv[1:] or [o['vid'] for o in d if o['verdict'] in ('FAIL', 'RECHECK', 'BLOCKED') or (o['verdict'], o['ak']) in (('PASS', 'fail'),)]
for t in targets:
    o = by[t]
    print(f"\n## {t} {o['agent']} {o['verdict']}/{o['ak']} | {o['stmt'][:120]}")
    sims = sorted(((sim(t, k), k) for k in vec if k != t), reverse=True)[:6]
    for s, k in sims:
        if s < 0.30: break
        q = by[k]
        print(f"   {s:.2f} {k} {q['agent']} {q['verdict']}/{q['ak']} | {q['stmt'][:110]}")
