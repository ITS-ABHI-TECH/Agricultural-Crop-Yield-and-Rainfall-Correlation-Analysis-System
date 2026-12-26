import csv,subprocess,os,datetime,time
from pathlib import Path
from flask import Flask,send_from_directory,jsonify,request,abort
app=Flask(__name__)
base=Path(__file__).resolve().parents[1]
root=base/'results'
def rows(folder,keys):
    files=sorted((root/folder).glob('[0-9]*'))
    if not files:raise FileNotFoundError(folder)
    for file in files:
        with file.open() as f:
            for line in csv.reader(f,delimiter='\t'):
                if len(line)!=len(keys.split()): raise ValueError('schema')
                yield {k:v if k in ('state','crop','period') else float(v) for k,v in zip(keys.split(),line)}
@app.get('/')
def home():return app.send_static_file('index.html')
@app.get('/reliability')
def reliability_page():
    from reliability import page
    return page()
@app.get('/data')
def data():
    try:
        return jsonify(p=list(rows('pairs','state year crop area tonnes districts yield annual monsoon')),
            c=list(rows('coefficients','state crop period n r sd cv start end mean avg')),
            generated=(root/'generated').read_text().strip(),audit=(root/'audit.txt').read_text())
    except (OSError,ValueError):return jsonify(error='Hive export missing or invalid. Run the pipeline.'),503
commands={'Storage':['hdfs','dfsadmin','-report'],'Files':['hdfs','dfs','-ls','-R','/agriculture'],
'Nodes':['yarn','node','-list'],'Jobs':['yarn','application','-list','-appStates','ALL'],
'HBase':['hbase','shell','-n','hbase/filters.hbase'],'Cassandra':['cqlsh','-f','cassandra/queries.cql']}
queries=['SHOW DATABASES','SHOW TABLES','SHOW PARTITIONS harvest','DESCRIBE FORMATTED harvest','DESCRIBE FORMATTED grouped_input','SELECT * FROM coefficients LIMIT 35','SELECT * FROM pairs LIMIT 30']
@app.get('/queries')
def choices():return jsonify(queries)
@app.get('/log/<name>')
def log(name):
    if name not in ['job','storage','hive','hbase','cassandra']:abort(404)
    return send_from_directory(root,name+'.log',mimetype='text/plain')
@app.post('/run/<name>')
def run(name):
    if request.headers.get('X-Agri')!='local' or request.host.split(':')[0] not in ['localhost','127.0.0.1']:abort(403)
    cmd=commands.get(name)
    if name.isdecimal() and int(name)<len(queries):
        cmd=['hive','-S','-e','USE agriculture_analytics; '+queries[int(name)]+';']
    if name in ['testH','testC']:
        cmd=['hbase','shell','-n','hbase/demo.hbase'] if name=='testH' else ['cqlsh','-f','cassandra/demo.cql']
    if not cmd:abort(404)
    t=time.monotonic()
    try:
        result=subprocess.run(cmd,cwd=base,stdin=subprocess.DEVNULL,capture_output=True,text=True,timeout=100)
        return jsonify(output=(result.stdout or result.stderr)[-12000:],ok=result.returncode==0,seconds=round(time.monotonic()-t,2))
    except (OSError,subprocess.TimeoutExpired) as e:return jsonify(output='Unavailable • '+str(e),ok=False)
if __name__=='__main__':app.run(host='127.0.0.1',port=5050)
