# Append-Only Store & Idempotent Ingestion

Design the single-node SQLite (WAL mode) append-only event log carrying `event_id`, `bot_id`, `venue`, `asset_class`, `native_ccy`, `event_ts`, `ingest_ts`, and `source`. Handle duplicate `exec_id` and `PossDupFlag` (Tag `43`) replays safely.
