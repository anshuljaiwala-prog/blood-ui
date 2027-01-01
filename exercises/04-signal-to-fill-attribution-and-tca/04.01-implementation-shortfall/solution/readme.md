# Solution: Decompose Signal-to-Fill Shortfall

Reference solution walkthrough converting each leg to its `native_ccy` basis points before aggregating in base currency via timestamped `FxRate` records, flagging `fx` breaks if any conversion rate is stale or missing.
