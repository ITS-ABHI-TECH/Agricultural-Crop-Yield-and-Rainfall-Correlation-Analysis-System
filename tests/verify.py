import statistics as st,math,sys,re
from pathlib import Path
sys.path.insert(0,'backend')
from app import rows,root
p=list(rows('pairs','state year crop area tonnes districts yield annual monsoon'))
c=list(rows('coefficients','state crop period n r sd cv start end mean avg'))
g=[x.split('\t') for x in (root/'groups.tsv').read_text().splitlines()]
rain={(s,int(y)):(float(a),float(b)) for s,y,k,a,b,_ in g if k=='RAIN'}
crops={(s,int(y),k):(float(a),float(b)) for s,y,k,a,b,_ in g if k!='RAIN'}
assert len(p)==len({(x['state'],x['year'],x['crop']) for x in p})==sum((s,y) in rain for s,y,k in crops)
sql=['USE agriculture;']
for x in p:
 s,y,k=x['state'],int(x['year']),x['crop']
 assert crops[s,y,k]==(x['area'],x['tonnes']) and rain[s,y]==(x['annual'],x['monsoon'])
 assert math.isclose(x['yield'],x['tonnes']/x['area'])
 sql.append(f"INSERT INTO history(region,crop,yr,mm,tpha) VALUES('{s}','{k}',{y},{x['annual']},{x['yield']});")
errors=[]
for x in c:
 s,k,w=x['state'],x['crop'],x['period']
 v=[i for i in p if (i['state'],i['crop'])==(s,k)]
 assert len(v)==x['n']>=8
 delta=abs(st.correlation([i['annual' if w=='Annual' else 'monsoon'] for i in v],[i['yield'] for i in v])-x['r'])
 assert delta<1e-10
 errors.append(delta)
 sql.append(f"INSERT INTO scores(crop,period,region,r,n) VALUES('{k}','{w}','{s}',{x['r']},{int(x['n'])});")
(root/'load.cql').write_text('\n'.join(sql))
audit=re.search(r'\tCrop\n(.*?)\tShuffle Errors',(root/'job.log').read_text(),re.S).group(0).split('Shuffle')[0]
audit='Crop'+audit[5:].replace('\t\t','  ').replace('\t','').replace('=','   ')
audit+=f"\nMatched crop groups {len(p)} • unmatched {len(crops)-len(p)}\nRain years without crop records {len(set(rain)-{(i['state'],i['year']) for i in p})}\nVerified {len(c)} coefficients • maximum difference {max(errors):.2g}"
(root/'audit.txt').write_text(audit)
print(audit)
