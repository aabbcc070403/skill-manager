import urllib.request, json, urllib.parse

# Scan
req = urllib.request.Request('http://localhost:3001/api/scan', method='POST')
with urllib.request.urlopen(req) as resp:
    data = json.loads(resp.read())

skills = data['skills']
codex = [s for s in skills if s['source'] == 'codex']
print('Codex skills:')
for s in codex[:3]:
    sid = s['id']
    sname = s['name']
    print(f'  {sid} - {sname}')

# Try copy
skill_id = codex[0]['id']
print(f'\nTrying to copy: {skill_id}')
encoded_id = urllib.parse.quote(skill_id, safe='')
req2 = urllib.request.Request(
    f'http://localhost:3001/api/skills/{encoded_id}/copy',
    data=json.dumps({'targetPlatform': 'openclaw'}).encode(),
    headers={'Content-Type': 'application/json'},
    method='POST'
)
try:
    with urllib.request.urlopen(req2) as resp2:
        result = json.loads(resp2.read())
        print(f'Result: {json.dumps(result, indent=2)}')
except urllib.error.HTTPError as e:
    body = e.read().decode()
    print(f'Error {e.code}: {body}')
