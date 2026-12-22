"""Validate the installable archives, their scene membership and offline preview."""
import base64
import hashlib
import json
import shutil
import subprocess
import zipfile
from pathlib import Path

base = Path(__file__).resolve().parent
dist = base / 'dist'

def check(condition, message):
    if not condition:
        raise ValueError(message)

node = shutil.which('node')
check(node, 'Install Node.js 22 or later. The verifier uses it to load every plugin.')

def load(script, plugin, themes, label):
    run = subprocess.run([node, str(base / 'check_plugin.mjs'), plugin, str(themes)], input=script, capture_output=True)
    check(run.returncode == 0, label + ' does not load\n' + run.stderr.decode(errors='replace')[-1500:])

def inspect(name, plugin, themes=1):
    member = plugin + '/plugin.js'
    with zipfile.ZipFile(dist / name) as archive:
        check(archive.namelist() == ['README.md', member], name)
        check(archive.testzip() is None, 'ZIP CRC error in ' + name)
        script = archive.read(member)
        guide = archive.read('README.md').decode()
    check(len(script) <= 16 * 1024 ** 2, 'Plugin too large')
    check(("id:'" + plugin + "'").encode() in script, 'Plugin ID')
    load(script, plugin, themes, name)
    for notice in ['LICENSE', 'ARTWORK.md']:
        check((base / notice).read_text('utf-8').strip() in guide, notice)
    return script, guide

rows = json.loads((dist / 'scenes.json').read_bytes())
check(len(rows) == len({r['id'] for r in rows}) == 10, 'Registry')
singles = ['Voyages-' + r['name'].replace(' ', '-') + '-v1.0.1.zip' for r in rows]
collection = 'Voyages-Collection-v1.0.1.zip'
names = [collection, 'voyages.html', *singles]
sums = (dist / 'SHA256SUMS.txt').read_text().splitlines()
check(len(sums) == len(names), 'Expected twelve artifacts')
for line, name in zip(sums, names):
    check(line == hashlib.sha256((dist / name).read_bytes()).hexdigest() + '  ' + name, name)

pack, guide = inspect(collection, 'voyages-collection', 10)
check((base / 'plugin.js').read_bytes() == pack, 'Root plugin.js differs from the pack. Run python build.py --refresh-plugin and review the result.')
preview = (dist / 'voyages.html').read_bytes()
for i, row in enumerate(rows):
    folder = base / 'scenes' / str(i)
    check(row == json.loads((folder / 'meta.json').read_text('utf-8-sig')), 'Metadata')
    check(len(set(row['worlds'])) == 2 and len(row['actions']) == 9, row['id'])
    one, notes = inspect(singles[i], 'voyages-' + row['id'])
    check(row['name'] in guide and row['name'] in notes, 'Guide')
    for other in rows:
        token = ('"id":"' + other['id'] + '"').encode()
        check(token in pack and token in preview and (token in one) == (other == row), 'Scene membership')
    images = list(folder.glob('*.webp'))
    check(one.count(b'data:image/webp;base64,') == len(images), 'Artwork count')
    for image in images:
        raw = image.read_bytes()
        check(raw[8:12] == b'WEBP', str(image))
        encoded = base64.b64encode(raw)
        check(encoded in pack and encoded in preview and encoded in one, str(image))
print('Verified eleven ZIPs, ten themes, twenty destinations and the offline preview.')
