import sys
sys.path.insert(0,'backend')
from app import app,queries
client=app.test_client()
for url in ['/','/queries','/data','/log/job','/log/storage','/log/hive','/log/cassandra','/log/hbase']:
 assert client.get(url).status_code==200,url
 print(url,'OK',flush=True)
assert client.post('/run/0').status_code==403
assert client.post('/run/drop',headers={'X-Agri':'local'}).status_code==404
for k in sys.argv[1:]:
 r=client.post('/run/'+k,headers={'X-Agri':'local'}).json
 print(k,r['ok'],r.get('seconds'),r['output'][-125:],flush=True)
