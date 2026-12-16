D=${AGRITOOLS:-$HOME/agripulse-tools}
export HADOOP_HOME=${HADOOP_HOME:-$D/hadoop-3.3.6}
export HIVE_HOME=${HIVE_HOME:-$D/apache-hive-3.1.3-bin}
export PATH=$JAVA_HOME/bin:$HADOOP_HOME/bin:$HIVE_HOME/bin:$PATH
export HADOOP_CONF_DIR=$PWD/hadoop
export HADOOP_LOG_DIR=$PWD/results
export YARN_LOG_DIR=$PWD/results
export HADOOP_MAPRED_HOME=$HADOOP_HOME
export HADOOP_COMMON_HOME=$HADOOP_HOME HADOOP_HDFS_HOME=$HADOOP_HOME HADOOP_YARN_HOME=$HADOOP_HOME
export HADOOP_HEAPSIZE_MAX=512
export PATH="$PWD/.venv/bin:$D/hbase-2.5.8/bin:$D/apache-cassandra-4.1.5/bin:$PATH"
