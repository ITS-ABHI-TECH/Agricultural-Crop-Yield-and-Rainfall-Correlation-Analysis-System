set -euo pipefail
source scripts/env.sh
if test -e "$HIVE_HOME/lib/guava-19.0.jar"; then
 mv "$HIVE_HOME/lib/guava-19.0.jar" "$HIVE_HOME/lib/guava-19.0.bak"
 cp "$HADOOP_HOME"/share/hadoop/common/lib/guava-27*.jar "$HIVE_HOME/lib/"
fi
test -d metastore_db || schematool -dbType derby -initSchema >results/schema.log 2>&1
cat hive/0*.hql > results/run.hql
hive --hiveconf mapreduce.framework.name=local --hiveconf hive.execution.engine=mr --hiveconf hive.auto.convert.join=false --hiveconf hive.vectorized.execution.enabled=false -f results/run.hql >results/hive.log 2>&1
date -u +%FT%TZ > results/generated
hdfs dfs -put -f results/{pairs,coefficients} /agriculture/results/
