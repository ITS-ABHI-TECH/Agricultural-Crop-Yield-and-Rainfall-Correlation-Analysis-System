set -e
if [ -n "${JAVA_HOME:-}" ]; then source scripts/env.sh; fi
python backend/app.py
