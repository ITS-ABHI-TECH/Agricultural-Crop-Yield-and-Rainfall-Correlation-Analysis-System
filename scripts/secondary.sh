set -eu
hbase shell -n hbase/create.hbase </dev/null >results/create.log 2>&1
javac -cp "$(hbase classpath)" hbase/Load.java
java -cp "hbase:$(hbase classpath)" Load results/pairs/[0-9]* >results/java-hbase.log 2>&1
cat hbase/{demo,filters}.hbase | hbase shell -n >results/hbase.log 2>&1
cqlsh -f cassandra/schema.cql
cqlsh -f results/load.cql
cat cassandra/{demo,queries}.cql | cqlsh >results/cassandra.log
nodetool compact agriculture history
nodetool tablestats agriculture.history >>results/cassandra.log
