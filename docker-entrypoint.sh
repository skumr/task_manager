#!/bin/bash
set -euo pipefail

: "${DB_USERNAME:?Set DB_USERNAME to your PostgreSQL role}"
: "${DB_PASSWORD:?Set DB_PASSWORD to your PostgreSQL password}"

export PGPASSWORD="$DB_PASSWORD"
psql \
    --host="${DB_HOST:-host.docker.internal}" \
    --port="${DB_PORT:-5432}" \
    --username="$DB_USERNAME" \
    --dbname=postgres \
    --file=/task_manager/db/create-database.sql \
    --set=ON_ERROR_STOP=1

java -jar /task_manager/demo.jar &
backend_pid=$!

cd /task_manager/frontend
npm run preview -- --host 0.0.0.0 --port 5173 &
frontend_pid=$!

trap 'kill $backend_pid $frontend_pid 2>/dev/null || true' EXIT INT TERM
wait -n "$backend_pid" "$frontend_pid"
