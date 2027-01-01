# 3-Scope Kill Switch (Pause & Cancel Open Only)

Implement the audited `ControlCommand` seam across `per-bot`, `per-venue`, and `global` scopes executing `pause` and `cancel_open` only (ADR 0003). Flattening open positions always requires explicit human confirmation. Also model venue-side Cancel-on-Disconnect checks.
