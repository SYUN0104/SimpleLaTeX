import csv, glob, re, collections, sys
ids_expected = []
for p in sorted(glob.glob('verifier/part-*.md')):
    for line in open(p, encoding='utf-8'):
        m = re.match(r'### (V-\d{4})', line)
        if m: ids_expected.append(m.group(1))
rows = {}
dups = []; bad = []; verdicts = collections.Counter(); perpart = {}
for p in sorted(glob.glob('results/part-*.tsv')):
    with open(p, encoding='utf-8', newline='') as f:
        lines = f.read().splitlines()
    hdr = lines[0].split('\t')
    if hdr != ['id','verdict','actual','note']: bad.append((p,'header',hdr))
    c = collections.Counter()
    for ln in lines[1:]:
        if not ln.strip(): continue
        parts = ln.split('\t')
        if len(parts) != 4: bad.append((p,'fields',ln[:60]))
        vid, v = parts[0], parts[1]
        if vid in rows: dups.append(vid)
        rows[vid] = v; verdicts[v] += 1; c[v] += 1
    perpart[p] = dict(c)
missing = [i for i in ids_expected if i not in rows]
extra = [i for i in rows if i not in set(ids_expected)]
print('expected', len(ids_expected), 'rows', len(rows), 'dups', dups, 'missing', missing, 'extra', extra, 'bad', bad[:5])
print(dict(verdicts))
for p, c in perpart.items(): print(p, c)
