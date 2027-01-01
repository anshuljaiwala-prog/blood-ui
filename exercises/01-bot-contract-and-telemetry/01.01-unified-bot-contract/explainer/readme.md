# Unified Bot Contract & Correlation Chain

Defines the single contract every bot emits — `Signal → OrderIntent → Order → Fill` linked by `correlation_id` — plus `Heartbeat` and `config_hash` changes. No `analysis` vs. `execution` bot split (see ADR 0001).
