import json
with open(r'D:\Users\ZEQ12\skill-manager\scripts\scan_result.json', 'r', encoding='utf-8') as f:
    d = json.load(f)
skills = d.get('skills', [])
print(f'Total skills: {len(skills)}')
if skills:
    s = skills[0]
    print(f'First skill keys: {list(s.keys())}')
    print(f'platformAgent: {s.get("platformAgent", "MISSING")}')
    print(f'agentId: {s.get("agentId", "MISSING")}')
    print(f'source: {s.get("source", "MISSING")}')
    from collections import Counter
    pa = Counter(s.get('platformAgent', 'MISSING') for s in skills)
    print(f'By platformAgent: {dict(pa)}')
    src = Counter(s.get('source', 'MISSING') for s in skills)
    print(f'By source: {dict(src)}')
