import re, glob, sys
body = {}
for p in glob.glob('verifier/part-*.md'):
    for blk in re.split(r'\n(?=### V-)', open(p, encoding='utf-8').read()):
        m = re.match(r'### (V-\d{4})', blk)
        if m: body[m.group(1)] = blk
res = {}
for p in glob.glob('results/part-*.tsv'):
    for ln in open(p, encoding='utf-8').read().splitlines()[1:]:
        f = ln.split('\t'); res[f[0]] = f
for v in sys.argv[1:]:
    b = re.sub(r'\n- (Area|Source|Manual-only):.*', '', body[v]).strip()
    print(b); print('  >> RESULT:', ' | '.join(res[v][1:])[:600]); print()
