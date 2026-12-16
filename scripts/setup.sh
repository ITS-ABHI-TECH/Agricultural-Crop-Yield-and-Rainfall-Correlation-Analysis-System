set -eu
D=${AGRITOOLS:-$HOME/agripulse-tools}
mkdir -p "$D"
fetch(){ if [ ! -d "$D/$1" ]; then curl -fL --retry 2 "$2" -o "$D/$1.tar.gz"; tar xzf "$D/$1.tar.gz" -C "$D"; fi; }
fetch hadoop-3.3.6 https://archive.apache.org/dist/hadoop/common/hadoop-3.3.6/hadoop-3.3.6.tar.gz
fetch apache-hive-3.1.3-bin https://archive.apache.org/dist/hive/hive-3.1.3/apache-hive-3.1.3-bin.tar.gz
fetch hbase-2.5.8 https://archive.apache.org/dist/hbase/2.5.8/hbase-2.5.8-bin.tar.gz
fetch apache-cassandra-4.1.5 https://archive.apache.org/dist/cassandra/4.1.5/apache-cassandra-4.1.5-bin.tar.gz
cp hbase/hbase-site.xml "$D/hbase-2.5.8/conf/"
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
