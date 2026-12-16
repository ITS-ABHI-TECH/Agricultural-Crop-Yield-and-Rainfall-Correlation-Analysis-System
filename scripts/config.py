from pathlib import Path
import os
def xml(name,props):
 Path('hadoop/'+name+'-site.xml').write_text('<configuration>\n'+''.join(f'<property><name>{k}</name><value>{v}</value></property>\n' for k,v in props.items())+'</configuration>')
xml('core',{'fs.defaultFS':'hdfs://localhost:9000','hadoop.tmp.dir':str(Path.cwd()/'.store')})
xml('hdfs',{'dfs.replication':1,'dfs.namenode.http-address':'localhost:9870','dfs.datanode.hostname':'localhost','dfs.client.use.datanode.hostname':'true','dfs.namenode.datanode.registration.ip-hostname-check':'false'})
xml('mapred',{'mapreduce.framework.name':'yarn','mapreduce.application.classpath':os.environ['HADOOP_HOME']+'/share/hadoop/mapreduce/*,'+os.environ['HADOOP_HOME']+'/share/hadoop/mapreduce/lib/*','mapreduce.map.memory.mb':768,'mapreduce.reduce.memory.mb':768,'yarn.app.mapreduce.am.resource.mb':1024,'mapreduce.map.java.opts':'-Xmx480m','mapreduce.reduce.java.opts':'-Xmx480m'})
xml('yarn',{'yarn.nodemanager.hostname':'localhost','yarn.nodemanager.address':'localhost:45454','yarn.resourcemanager.hostname':'localhost','yarn.nodemanager.aux-services':'mapreduce_shuffle','yarn.nodemanager.vmem-check-enabled':'false','yarn.nodemanager.pmem-check-enabled':'false','yarn.nodemanager.resource.memory-mb':4096,'yarn.scheduler.minimum-allocation-mb':256,'yarn.nodemanager.env-whitelist':'JAVA_HOME,HADOOP_COMMON_HOME,HADOOP_HDFS_HOME,HADOOP_CONF_DIR,HADOOP_YARN_HOME,HADOOP_HOME,PATH,LANG,TZ,HADOOP_MAPRED_HOME'})
