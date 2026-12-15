#!/bin/bash
npx serve -s dist -p 3000 > /dev/null 2>&1 &
SERVE_PID=$!
sleep 3
echo "Running Lighthouse..."
npx lighthouse http://localhost:3000 --chrome-flags="--headless --no-sandbox" --output=json --output-path=./report.json
kill $SERVE_PID
cat ./report.json | grep -i "score" | head -n 30
