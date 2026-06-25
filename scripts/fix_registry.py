import json

REGISTRY = r'C:\Users\ZEQ12\.claude\skill-manager\registry.json'

with open(REGISTRY, 'r', encoding='utf-8') as f:
    data = json.load(f)

skills = data.get('skills', {})
dirty = {k: v for k, v in skills.items() if isinstance(v.get('agentId'), dict)}
print(f'Dirty entries: {len(dirty)}')
for k, v in dirty.items():
    print(f'  {k}: agentId={v["agentId"]}')

# Fix: set agentId to the functionalCategory string
for k, v in dirty.items():
    old = v['agentId']
    v['agentId'] = old.get('functionalCategory', 'system-admin') if isinstance(old, dict) else 'system-admin'

with open(REGISTRY, 'w', encoding='utf-8') as f:
    json.dump(data, f, indent=2, ensure_ascii=False)

print('Fixed and saved.')
