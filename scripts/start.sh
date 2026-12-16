set -eu
source scripts/env.sh
mkdir -p results
cp "$HADOOP_HOME"/etc/hadoop/{log4j.properties,capacity-scheduler.xml,hadoop-env.sh} hadoop/
python3 scripts/config.py
test -d .store/dfs/name || hdfs namenode -format -nonInteractive >results/format.log 2>&1
hdfs --daemon start namenode
hdfs --daemon start datanode
yarn --daemon start resourcemanager
yarn --daemon start nodemanager
hdfs dfsadmin -safemode wait
