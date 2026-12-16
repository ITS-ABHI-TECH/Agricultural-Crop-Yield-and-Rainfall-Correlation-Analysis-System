set -eu
mkdir -p data
curl -fLsS https://www.kaggle.com/api/v1/datasets/download/abhinand05/crop-production-in-india -o data/crop.zip
unzip -o data/crop.zip crop_production.csv -d data
curl -fLsS 'https://raw.githubusercontent.com/rajiv8/Rainfall-Prediction/master/rainfall%20in%20india%201901-2015.csv' -o data/rain.csv
sha256sum -c scripts/checksums
