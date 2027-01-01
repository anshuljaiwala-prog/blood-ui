# Perold Implementation Shortfall Attribution

Trace each `correlation_id` from `Signal.decision_px` (`as_of`) through `arrival_px` to `fill_px` and unfilled residuals, decomposing P&L gap into delay cost, execution cost (spread, impact, fees, rebates, borrow, funding/FX roll), and opportunity cost.
