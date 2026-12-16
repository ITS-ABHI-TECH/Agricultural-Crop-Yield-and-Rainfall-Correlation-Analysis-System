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
USE agriculture_analytics;
DROP TABLE IF EXISTS coefficients;
CREATE TABLE coefficients STORED AS ORC AS
SELECT region,crop,period_name,count(*) AS n,corr(mm,tpha) AS r,
stddev_pop(mm) AS rain_sd,stddev_pop(tpha)/avg(tpha) AS yield_cv,
min(yr) AS first_yr,max(yr) AS last_yr,avg(mm) AS mean_mm,avg(tpha) AS mean_yield
FROM pairs LATERAL VIEW stack(2,'Annual',annual,'Jun-Sep',monsoon) s AS period_name,mm
WHERE mm IS NOT NULL AND tpha IS NOT NULL
GROUP BY region,crop,period_name
HAVING count(*)>=8 AND stddev_pop(mm)>0 AND stddev_pop(tpha)>0;
INSERT OVERWRITE LOCAL DIRECTORY 'results/pairs' ROW FORMAT DELIMITED FIELDS TERMINATED BY '\t'
SELECT * FROM pairs ORDER BY region,crop,yr;
INSERT OVERWRITE LOCAL DIRECTORY 'results/coefficients' ROW FORMAT DELIMITED FIELDS TERMINATED BY '\t'
SELECT * FROM coefficients ORDER BY abs(r) DESC;
SELECT region,crop,yr,annual,tpha FROM
(SELECT *,avg(annual) over(partition by region,crop) avgr,avg(tpha) over(partition by region,crop) avgy FROM pairs) w
WHERE annual<avgr AND tpha<avgy ORDER BY region,crop,yr;
