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
