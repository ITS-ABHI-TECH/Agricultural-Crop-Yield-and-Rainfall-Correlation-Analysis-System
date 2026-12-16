# Data register • 16 December 2026

Original government catalogue references

- https://data.gov.in/resource/district-wise-season-wise-crop-production-statistics-1997 (district and season crop statistics, agriculture ministry series)
- https://data.gov.in/catalog/rainfall-india (India Meteorological Department rainfall series)
- https://www.data.gov.in/government-open-data-license-india (check applicability to the particular release)

Acquired copies

- https://www.kaggle.com/datasets/abhinand05/crop-production-in-india • crop_production.csv. State_Name, District_Name, Crop_Year, Season, Crop, Area, Production. Use hectares and metric tonnes for selected cereals and groundnut. Exclude crops with different production conventions such as coconut and cotton.
- https://github.com/rajiv8/Rainfall-Prediction/blob/master/rainfall%20in%20india%201901-2015.csv • rain.csv. Subdivision, year, 12 monthly, annual, Jan–Feb, Mar–May, Jun–Sep and Oct–Dec measurements in mm. Use the reported totals to avoid rounding differences. No code copied.

The mirrors are public downloads. Government catalogue identity and column compatibility do not certify byte equivalence, historical boundaries, units of individual entries or mirror redistribution rights. No government checksum or complete mirror license chain was obtained. Cite the original agencies and mirrors. Raw data is excluded from distribution. See scripts/checksums for the exact local hashes and results/storage.log for file sizes.

The seven-name whitelist excludes combined or split subdivisions. It limits boundary mismatches by starting in 2001 after several state reorganisations. Names are proxies, not polygon verification. Jharkhand contributes rainfall but no eligible Kharif group. The six matched states are Arunachal Pradesh, Bihar, Chhattisgarh, Himachal Pradesh, Punjab and Uttarakhand. Crops are rice, maize, bajra, jowar and groundnut. Exact state-year association is appropriate for exploration only. No spatial interpolation. Calendar-year rainfall may include rain after harvest. The data are not a balanced panel. Missing districts change composition. A stored zero production remains zero. Incomplete numeric values, nonpositive area and inconsistent rainfall totals are excluded. No imputation.
