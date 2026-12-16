set -eu
source scripts/env.sh
mkdir -p mapreduce/classes
javac -cp "$(hadoop classpath):mapreduce/csv.jar" -d mapreduce/classes mapreduce/src/main/java/Fields.java
jar cf mapreduce/fields.jar -C mapreduce/classes .
