-- Connect to the postgres maintenance database, not task_manager.
-- \gexec runs the CREATE only when that database is missing.
SELECT 'CREATE DATABASE task_manager'
WHERE NOT EXISTS (
    SELECT FROM pg_database WHERE datname = 'task_manager'
)\gexec
