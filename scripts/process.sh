set -euo pipefail
source scripts/env.sh
sha256sum -c scripts/checksums
a=/agriculture
hdfs dfs -mkdir -p $a/{raw/{crop,rainfall},processed,warehouse,results,reports} /tmp /user/$(id -un)
hdfs dfs -put -f data/crop_production.csv $a/raw/crop/
hdfs dfs -put -f data/rain.csv $a/raw/rainfall/
{ hdfs dfs -ls -R $a; hdfs dfs -du -h $a; hdfs fsck $a/raw -files -blocks -locations; yarn node -list; } >results/storage.log
if hdfs dfs -test -e $a/processed/groups; then hdfs dfs -rm -r $a/processed/groups; fi
HADOOP_CLASSPATH=$PWD/mapreduce/csv.jar hadoop jar mapreduce/fields.jar Fields -libjars "$PWD/mapreduce/csv.jar" $a/raw $a/processed/groups 2>&1 | tee results/job.log
hdfs dfs -cat "$a/processed/groups/part-*" > results/groups.tsv
