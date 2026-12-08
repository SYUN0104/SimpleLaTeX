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
    b = body[v]
    title = b.splitlines()[0]
    steps = re.search(r'- Steps:\n((?:  .*\n?)+)', b)
    exp = re.search(r'- Expected: (.*)', b); chk = re.search(r'- Pass/Fail check: (.*)', b)
    pre = re.search(r'- Preconditions: (.*)', b).group(1)
    print(title); print('  PRE:', pre[:300])
    print('  STEPS:', ' / '.join(s.strip() for s in steps.group(1).splitlines())[:700] if steps else '')
    print('  EXP:', exp.group(1)[:300] if exp else '', '| CHECK:', chk.group(1)[:200] if chk else '')
    print('  >>', ' | '.join(res[v][1:])[:400]); print()
