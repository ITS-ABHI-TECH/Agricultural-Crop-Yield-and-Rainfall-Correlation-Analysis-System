from pathlib import Path
import sys,shutil
sys.path.insert(0,'backend')
from app import app
d=Path(sys.argv[1])
shutil.copytree('backend/static',d/'static',dirs_exist_ok=True)
shutil.move(d/'static/index.html',d/'index.html')
r=app.test_client().get('/data')
assert r.status_code==200
(d/'data.json').write_bytes(r.data)
f=d/'static/app.js'
s=f.read_text().replace("queries=await(await fetch('/queries')).json();","").replace("fetch('/data')","fetch('/data.json')").replace("pages.map((t,i)=>","pages.map((t,i)=>[5,6,7].includes(i)?'':").replace("HIVE EXPORT","READ-ONLY HIVE EXPORT")
s=s[:s.index(' if(page>=5)')]+s[s.index(' if(!p.length)'):]
s=s[:s.index('async function runCmd')]+s[s.index('async function init'):]
f.write_text(s)
