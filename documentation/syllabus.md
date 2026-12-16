# INT312 evidence and progress tracker

Mapping uses the six-unit outline in the project brief. No separate syllabus PDF was supplied. Commands assume README setup. The run was performed in Linux. Files in results are recorded evidence.

|Unit and scope|Code and command|Evidence and dashboard|Status|
|---|---|---|---|
|I • Types, volume, variety, velocity, veracity, value, setup|scripts/setup.sh, scripts/config.py, bash scripts/start.sh|Overview, storage.log|Two modest structured CSVs, semi-structured logs, historical batch, validation counters and planning insights. No streaming or large-scale claim. Components started individually.|
|II • HDFS namespace, blocks, storage, replication and file operations|scripts/process.sh, hdfs fsck /agriculture/raw -files -blocks -locations|Hadoop, storage.log|NameNode manages paths and block locations. DataNode stores bytes. Two files, one block each at replication one. No failover.|
|III • Map, shuffle, reduce, job driver, resource allocation and monitoring|mapreduce/src/main/java/Fields.java, bash scripts/process.sh|Hadoop, job.log and routes10688.txt|Executed. ResourceManager allocates containers, NodeManager launches them, ApplicationMaster coordinates tasks. Legacy JobTracker combined scheduling and job coordination. TaskTracker ran tasks on workers. Legacy model explained only.|
|IV • Database, external text, managed ORC, string/int/double, operators, DDL, DML, view, partitions, buckets, join, CORR and variability|hive/01_warehouse.hql and 02_analysis.hql, bash scripts/warehouse.sh|Hive queries, Correlation, Crop yield, Rainfall, Planning, hive.log, pairs and coefficients|Executed with embedded Derby and local Hive MR. Actual dynamic year writes and crop hashing. No remote HiveServer2.|
|V • Master, RegionServer, row keys, column families, TTL, CRUD, prefix and single-column filters, Java API|hbase/Load.java and *.hbase, bash scripts/secondary.sh|NoSQL, create.log, java-hbase.log, hbase.log|Standalone run. Master assigns regions and RegionServer handles reads and writes. WAL protects writes before MemStore flush to HFiles. Practice TTL configured, expiry not timed.|
|VI • Keyspace, wide rows, partition and clustering keys, CQL types, indexed lookup, range reads, CRUD, consistency, replication, compaction|cassandra/*.cql, results/load.cql, bash scripts/secondary.sh|NoSQL, cassandra.log|CQL executed. At RF 1 both ONE and QUORUM require one replica. Manual compaction invoked, no measured improvement. Gossip and multi-peer failure behaviour are theory.|

## Cassandra read and write paths

Peers gossip about membership and health. Any coordinator routes a partition key to replicas using its token. A write appends to a commit log and updates a memtable. Flushing writes immutable SSTables. A read reconciles memtable and candidate SSTable versions using timestamps, with Bloom filters helping skip absent keys. Compaction rewrites overlapping files and may discard eligible tombstones. History partitions by (region,crop) and sorts years descending. Scores partition by (crop,period) and cluster by region. The practice index is an isolated demonstration. Production queries specify the partition key.

## Phase record

1–2 brief reviewed and mirrors acquired, source identity caveat in sources.md. 3–7 HDFS, YARN, JAR and Hive run and verified. 8–11 both stores loaded, Flask routes and public export implemented. 12–13 numerical, service and desktop checks recorded, static site published, GitHub upload awaits an authorized repository. 14–15 report, slides and study pack included. Fresh Windows setup, mobile layout and a single uninterrupted installer run were not independently tested.
