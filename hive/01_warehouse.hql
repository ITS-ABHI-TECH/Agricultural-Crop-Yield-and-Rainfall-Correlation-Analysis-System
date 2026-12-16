CREATE DATABASE IF NOT EXISTS agriculture_analytics LOCATION '/agriculture/warehouse';
USE agriculture_analytics;
CREATE EXTERNAL TABLE IF NOT EXISTS grouped_input
(region string, yr int, crop string, x double, y double, districts int)
ROW FORMAT DELIMITED FIELDS TERMINATED BY '\t' STORED AS TEXTFILE LOCATION '/agriculture/processed/groups';
DROP TABLE IF EXISTS harvest;
CREATE TABLE harvest(region string,crop string,ha double,tonnes double,districts int)
PARTITIONED BY (yr int) CLUSTERED BY (crop) INTO 2 BUCKETS STORED AS ORC;
SET hive.exec.dynamic.partition.mode=nonstrict;
INSERT OVERWRITE TABLE harvest PARTITION(yr)
SELECT region,crop,x,y,districts,yr FROM grouped_input WHERE crop <> 'RAIN' AND x>0;
CREATE VIEW IF NOT EXISTS precipitation AS SELECT region,yr,x AS annual,y AS monsoon FROM grouped_input WHERE crop='RAIN';
DROP TABLE IF EXISTS pairs;
CREATE TABLE pairs STORED AS ORC AS
SELECT h.region,h.yr,h.crop,h.ha,h.tonnes,h.districts,h.tonnes/h.ha AS tpha,p.annual,p.monsoon
FROM harvest h JOIN precipitation p ON h.region=p.region AND h.yr=p.yr;
SHOW PARTITIONS harvest;
DESCRIBE FORMATTED harvest;
