# Native Currency, FX Stamping & Stale Breaks

Keep every position, fill, fee, and cash balance in its `native_ccy`, converting to base reporting currency (`USD`) via timestamped `FxRate` records. Missing or stale FX raises an explicit `fx` `Break` — never `0` or a cached guess.
