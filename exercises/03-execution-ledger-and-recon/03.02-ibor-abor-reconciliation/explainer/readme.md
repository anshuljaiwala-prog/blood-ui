# IBOR vs. Drop Copy Reconciliation

Reconcile bot self-reported orders, fills, and positions against the authoritative `Drop Copy` stream (ADR 0002). Separate unexpected intraday `ReconBreak` items (ghost fills, unbooked busts) from expected `ABOR` settlement-timing differences.
