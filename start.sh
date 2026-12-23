#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"
if ! command -v node >/dev/null 2>&1; then echo "ERROR: Node.js is not installed. See BEGINNER_GUIDE.md section B."; exit 1; fi
if [ ! -d node_modules ]; then echo "Dependencies missing. Running npm install…"; npm install; fi
npm run start
