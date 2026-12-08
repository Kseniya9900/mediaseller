"""Run from the project folder with Python 3 and internet access. Downloads original artwork, no tracing or resampling."""
from pathlib import Path
from urllib.request import Request, urlopen
import json, re
root=Path(__file__).resolve().parent
folder=root/'assets'/'brand-originals';folder.mkdir(parents=True,exist_ok=True)
index=root/'index.html';page=index.read_text(encoding='utf-8')
for item in json.loads((root/'brand-sources.json').read_text(encoding='utf-8')):
    for url in [item['url'],item['backup']]:
        if not url:continue
        try:
            with urlopen(Request(url,headers={'User-Agent':'Mozilla/5.0'}),timeout=15) as r:data=r.read()
            if b'<svg' in data[:2000].lower():ext='svg'
            elif data.startswith(b'\x89PNG\r\n\x1a\n'):ext='png'
            elif data.startswith(b'\xff\xd8'):ext='jpg'
            else:raise ValueError('Not a recognized image')
            target=folder/(item['slug']+'.'+ext);target.write_bytes(data)
            page=page.replace('src="'+item['url']+'"','src="assets/brand-originals/'+target.name+'"')
            print('OK',item['slug']);break
        except Exception as exc:print(item['slug'],exc)
    else:print('Not downloaded:',item['slug'],item['source'])
index.write_text(page,encoding='utf-8')
