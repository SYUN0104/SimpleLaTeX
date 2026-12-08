import re, glob, csv, collections, json
auth = {}
for ag in 'ABC':
    txt = open(f'authors/agent-{ag}-test-items.md', encoding='utf-8').read()
    for blk in re.split(r'\n(?=### T-)', txt):
        m = re.match(r'### (T-\d+)', blk)
        if not m: continue
        ver = re.search(r'^- Verified in running app:\s*(.*)$', blk, re.M)
        notes = re.search(r'^- Notes:\s*(.*)$', blk, re.M)
        man = re.search(r'manual-only|Manual-only', blk)
        auth[(ag, m.group(1))] = dict(ver=ver.group(1).strip() if ver else '', notes=notes.group(1).strip() if notes else '')
res = {}
for p in glob.glob('results/part-*.tsv'):
    for ln in open(p, encoding='utf-8').read().splitlines()[1:]:
        f = ln.split('\t'); res[f[0]] = f
out = []
for r in csv.DictReader(open('shuffled-test-items.map.tsv', encoding='utf-8'), delimiter='\t'):
    vid = 'V-%04d' % int(r['line'])
    a = auth.get((r['agent'], r['id']), {})
    out.append(dict(vid=vid, agent=r['agent'], tid=r['id'], stmt=r['statement'], verdict=res[vid][1], actual=res[vid][2], note=res[vid][3], aver=a.get('ver','??'), anotes=a.get('notes','')))
json.dump(out, open('results/lead/joined.json','w',encoding='utf-8'), ensure_ascii=False, indent=0)
c = collections.Counter()
for o in out:
    v = o['aver'].lower()
    k = 'pass' if 'observed pass' in v else 'fail' if 'fail' in v else 'notrun' if v.startswith('no') else v[:40]
    o['ak'] = k
    c[(o['verdict'], k)] += 1
for k, n in sorted(c.items()): print(k, n)
json.dump(out, open('results/lead/joined.json','w',encoding='utf-8'), ensure_ascii=False, indent=0)
