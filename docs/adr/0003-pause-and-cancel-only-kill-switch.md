# Pause and Cancel-Open Only Kill Switch

Status: accepted

The default kill switch (scoped `per-bot`, `per-venue`, or `global`) executes only two automated actions: **Pause** (block new `OrderIntent` submissions) and **Cancel Open** (withdraw resting orders), recording every trigger in an immutable audit log. Automated position flattening/liquidation is intentionally excluded from the default kill switch because blind market exits in illiquid, halted, or multi-leg cross-market books can amplify losses; flattening always requires explicit human confirmation.

## Consequences

- Operators must have a clear UI/workflow showing residual open exposure after a kill switch fires.
- Kill-switch drills (per FINRA Notice 15-09) verify both `Pause` and `Cancel Open` round-trips across every connected venue.
