"""Build Voyages with Python 3.10 or later, without network access."""
import base64, hashlib, json, sys, zipfile
from pathlib import Path

root=Path(__file__).resolve().parent
out=root/'dist'
out.mkdir(exist_ok=True)
def read(path):return (root/path).read_text('utf-8-sig')
def digest(path):return hashlib.sha256(path.read_bytes()).hexdigest()
def encode(data):return json.dumps(data,ensure_ascii=False,separators=(',',':'))
def write(name,txt):(out/name).write_bytes(txt.encode())
def solo(index, row, images, factory):
 """Make a self-contained plugin with its own storage, controls and host markers."""
 slug = row['id']
 plugin = 'voyages-' + slug
 label = 'Voyages Solo · ' + row['name']
 entry = read('entry.js').replace('voyages-collection',plugin).replace('Voyages Collection',label)
 entry = entry.replace('hw-voyages-', 'hw-voyages-single-')
 entry = entry.replace("area:PALETTE_AREA,id,data:",f"area:PALETTE_AREA,id:'{plugin}-'+id,data:")
 entry = entry.replace("label:'Voyages · '+label",f"label:id.startsWith('show-')?'{label}':'{label} · '+label")
 entry = entry.replace("label:'Voyages · '+row.name",f"label:'{label}'")
 entry = entry.replace('Choose a Voyages scene','Choose '+label).replace("['voyages','theme',label]",f"['voyages','solo','theme','{row['name']}',label]")
 code = 'const voyageRows='+encode([row])+'\nconst voyageArt='+encode([images])+'\n'
 perihelion = read('scenes/0/scene.js')
 if index == 0:
  code += 'const phArt=voyageArt[0]\n'+perihelion+'\n'
  code += "function voyageKey(i,k){return {hero:'eva',prop:'ship',sky:'planet',land:'sun'}[k]||k}\n"
  code += "function voyageMount(host,index,prefs){return phMount(host,prefs)}\n"
 else:
  code += 'const voyageFactories=['+factory+']\n'
  code += perihelion[perihelion.index('const phCSS='):perihelion.index('const phCache=')]
  code += "function voyageKey(i,k){return k}\n"
  code += read('runtime.js').replace("if(m.id==='perihelion')return phMount(host,prefs)",'')+'\n'
 code = code.replace('data-voyages-', 'data-'+plugin+'-')
 license_text = read('LICENSE')
 script = "import { THEMES_AREA, PALETTE_AREA, requestTheme } from '@hermes/plugin-sdk'\n/* Original code only. Embedded artwork is excluded.\n"+license_text+"*/\n"+code+entry
 if len(script.encode()) > 16*1024**2:
  raise ValueError('Plugin exceeds the desktop limit')
 install = read('INSTALL.md')
 steps = install[install.index('## Install'):install.index('## Scene guide')]
 steps = steps.replace('voyages-collection',plugin).replace('Voyages Collection',label)
 steps = steps.replace('This collection has its own folder and IDs. If you already use the stand-alone Perihelion preview, the collection adds a separately named Voyages version.', 'If you already have Voyages Collection installed, it includes this scene. Installing both creates separate choices and settings.')
 steps = steps.replace('Search for Voyages, pick a scene',f'Search for Voyages Solo, pick {label}').replace('Search Voyages in',f'Search Voyages Solo {row["name"]} in')
 guide = f"# {label} 1.0.1\n\nA standalone theme for Hermes Desktop by HermesWatcher.\n\n"+steps
 guide += '## Scene guide\n\n'+row['tip']+'\n\n'
 guide += '\n'.join('- '+k.title()+' — '+v for k,v in row['actions'].items())
 guide += '\n\n## Artwork\n\n'+read('ARTWORK.md')+'\n## Code license\n\n'+license_text
 archive = out/('Voyages-'+row['name'].replace(' ','-')+'-v1.0.1.zip')
 with zipfile.ZipFile(archive,'w') as z:
  for name,data in [('README.md',guide),(plugin+'/plugin.js',script)]:
   info=zipfile.ZipInfo(name,(2026,12,22,0,0,0))
   info.create_system=3
   info.external_attr=0o100644<<16
   z.writestr(info,data,compress_type=zipfile.ZIP_STORED)
 return archive


def build(indices,preview):
 rows=[];images=[];functions=[]
 for i in indices:
  p=Path('scenes')/str(i)
  meta=json.loads(read(p/'meta.json'))
  assert meta['id']==meta['name'].lower().replace(' ','-')
  rows.append(meta)
  assets={f.stem:'data:image/webp;base64,'+base64.b64encode(f.read_bytes()).decode() for f in sorted((root/p).glob('*.webp'))}
  assert 'a' in assets and 'b' in assets
  images.append(assets)
  functions.append('null' if not i else 'function(){\n'+read(p/'scene.js')+'\nreturn draw\n}')
 code='const voyageRows='+encode(rows)+'\nconst voyageArt='+encode(images)+'\nconst voyageFactories=['+',\n'.join(functions)+']\n'
 code+='const phArt=voyageArt[0]\n'+read('scenes/0/scene.js')+'\n'
 code+="function voyageKey(i,k){return voyageRows[i].id==='perihelion'?({hero:'eva',prop:'ship',sky:'planet',land:'sun'}[k]||k):k}\n"
 code+=read('runtime.js')+'\n'
 page=read('preview.html').replace('/*CODE*/',code)
 if preview:
  write(str(indices[0])+'.html',page)
  return
 write('voyages.html',page)
 write('scenes.json',json.dumps(rows,ensure_ascii=False,indent=2)+'\n')
 license_text=read('LICENSE')
 script="import { THEMES_AREA, PALETTE_AREA, requestTheme } from '@hermes/plugin-sdk'\n/* Original code only. Embedded artwork is excluded.\n"+license_text+"*/\n"+code+read('entry.js')
 guide=read('INSTALL.md')+'\n\n'+'\n'.join('### '+m['name']+'\n\n'+m['tip']+'\n\n'+'\n'.join('- '+k.title()+' — '+v for k,v in m['actions'].items())+'\n' for m in rows)+'\n## Artwork\n\n'+read('ARTWORK.md')+'\n## Code license\n\n'+license_text
 if len(script.encode()) > 16*1024**2: raise ValueError('Plugin exceeds the desktop limit')
 if sys.argv[1:]==['--refresh-plugin']:
  (root/'plugin.js').write_bytes(script.encode())
 archive=out/'Voyages-Collection-v1.0.1.zip'
 with zipfile.ZipFile(archive,'w') as z:
  for name,data in [('README.md',guide),('voyages-collection/plugin.js',script)]:
   info=zipfile.ZipInfo(name,(2026,12,22,0,0,0));info.create_system=3;info.external_attr=0o100644<<16
   z.writestr(info,data,compress_type=zipfile.ZIP_STORED)
 for f in [archive,out/'voyages.html']:
  print(f.name,f.stat().st_size,digest(f));assert f.stat().st_size<=24*1024**2
 print('plugin.js',hashlib.sha256(script.encode()).hexdigest())
 releases=[archive,out/'voyages.html']+[solo(i,row,images[i],functions[i]) for i,row in enumerate(rows)]
 write('SHA256SUMS.txt',''.join(digest(f)+'  '+f.name+'\n' for f in releases))
if __name__=='__main__':
 preview=len(sys.argv)>1 and sys.argv[1]!='--refresh-plugin'
 build([int(sys.argv[1])] if preview else list(range(10)),preview)

