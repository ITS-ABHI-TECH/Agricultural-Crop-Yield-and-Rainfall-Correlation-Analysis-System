CREATE KEYSPACE IF NOT EXISTS agriculture WITH replication={'class':'SimpleStrategy','replication_factor':1};
USE agriculture;
CREATE TABLE IF NOT EXISTS history(region text,crop text,yr int,mm double,tpha double,PRIMARY KEY((region,crop),yr)) WITH CLUSTERING ORDER BY (yr DESC);
CREATE TABLE IF NOT EXISTS scores(crop text,period text,region text,r double,n int,PRIMARY KEY ((crop,period),region));
CREATE TABLE IF NOT EXISTS practice(id int PRIMARY KEY, label text);
CREATE INDEX IF NOT EXISTS label_idx ON practice(label);
