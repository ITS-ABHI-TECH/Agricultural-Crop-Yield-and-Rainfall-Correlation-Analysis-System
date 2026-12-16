# AgriPulse | Agricultural Crop Yield and Rainfall Correlation Analysis System

INT312 • Big Data Fundamentals • Lovely Professional University

A Hive-based analytics pipeline that correlates government open datasets on rainfall and crop yield to uncover relationships useful for agricultural planning.

[Open live dashboard](https://agripulse-kharif-int312.focusedegret8.chatgpt.site) · [Unit evidence](documentation/syllabus.md)
 
[Report](documentation/AgriPulse_Report.pdf) · [Presentation](documentation/AgriPulse_INT312.pptx) · [Execution evidence](results/job.log)

The [GitHub Pages dashboard](https://its-abhi-tech.github.io/Agricultural-Crop-Yield-and-Rainfall-Correlation-Analysis-System/) is prepared in the docs directory. Use the live dashboard above until Pages is enabled.

![Punjab rice and monsoon rainfall](documentation/correlation.jpg)

## Run the captured results first

From the extracted agripulse directory in VS Code, use Python 3.12. Run `python -m pip install -r requirements.txt`, then `python backend/app.py`. Open http://127.0.0.1:5050. The six analytical and methodology views use genuine timestamped Hive exports. Three local explorer pages also show saved logs. Live commands need the services below. The website only serves derived research results.

## Rebuild on Ubuntu or WSL2

Use an isolated, trusted Linux environment. Budget 4 cores, 12 GB RAM (16 preferred), 12 GB free disk and a Linux filesystem path without spaces. Keep all service ports private. These demonstration versions have no production security configuration. Use dedicated installations because setup writes their configuration and replaces Hive's bundled Guava with Hadoop's 27.0 jar. Do not use a shared cluster or an existing agriculture database. Rebuilds replace project tables and exports.

Install curl, tar, unzip, Python 3.10–3.12 with venv, and an x64 JDK 8 (tested Corretto 8u514). Point JAVA_HOME at the JDK directory. Run the following from the project root.

```bash
bash scripts/setup.sh
source scripts/env.sh
bash scripts/run_pipeline.sh
```

The pipeline fetches both mirrors, checks SHA-256, compiles the JAR, starts HDFS and YARN, runs one combined job then Hive and verification before Flask. The shell compiler uses the Hadoop classpath and bundled Commons CSV. Maven users may also run `mvn -f mapreduce/pom.xml package` and copy target/fields.jar into mapreduce. The delivered JAR was built by javac. For a running cluster skip start.sh and run process.sh, warehouse.sh and python tests/verify.py sequentially. Hive 3.1.3 uses local MR against HDFS and embedded Derby. Wait for each query to finish before starting another. No persistent HiveServer2 is needed.

## Optional stores

Use a second terminal with JAVA_HOME set. Use Python 3.9 for the Cassandra 4.1.5 shell, for example via uv python install 3.9. The standalone HBase 2.5.8 configuration uses a local filesystem and a temporary default root. Use a fresh lab directory for each dataset version to avoid residual rows.

```bash
source scripts/env.sh
export CQLSH_PYTHON="$(command -v python3.9)"
export MAX_HEAP_SIZE=512M HEAP_NEWSIZE=100M HBASE_HEAPSIZE=512
start-hbase.sh
cassandra
# Wait until both checks succeed
echo status | hbase shell -n
cqlsh -e 'DESCRIBE KEYSPACES'
bash scripts/secondary.sh
python tests/routes.py Storage Files Nodes Jobs 0 1 2 3 4 5 6 HBase Cassandra testH testC
```

Export CQLSH_PYTHON in the Flask terminal as well. Stop Flask with Ctrl+C. Run stop-hbase.sh, nodetool drain, then stop-server (or stop the dedicated Cassandra process with SIGTERM), and bash scripts/stop.sh. A single-node cluster gives no failover. If a hostname fails, verify localhost resolves and ports 9000, 9870, 45454 and 8088 are free. If Derby is locked, stop other Hive clients. A checksum failure means a mirror changed or returned HTML. Preserve the included results and inspect the source before updating checksums. If a service is unavailable use its recorded log, clearly identifying it as recorded.

## Repository guide and findings

- scripts and hadoop configure the pseudo-distributed Hadoop 3.3.6 node. config.py generates absolute paths at startup.
- mapreduce contains Fields.java, a Java 8 JAR and Apache Commons CSV 1.10.0 (Apache 2.0). hive contains warehouse and analysis HQL. hbase and cassandra contain the optional stores.
- backend contains Flask and local Chart.js 4.4.7 (MIT). tests checks the outputs and endpoints. results contains recorded evidence, TSV exports and the CQL import. documentation covers sources, presentation and testing.
- 285 matched groups produced 42 Pearson scores with at least eight years each. Punjab maize annual r was 0.520 over 14 years. A coefficient is a historical association, sensitive to incomplete district reporting and other factors.
- [Source register](documentation/sources.md). Raw data is excluded. 
