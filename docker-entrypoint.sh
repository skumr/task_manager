#!/bin/bash
set -euo pipefail

java -jar /task_manager/demo.jar &
backend_pid=$!

cd /task_manager/frontend
npm run preview -- --host 0.0.0.0 --port 5173 &
frontend_pid=$!

trap 'kill $backend_pid $frontend_pid 2>/dev/null || true' EXIT INT TERM
wait -n "$backend_pid" "$frontend_pid"
