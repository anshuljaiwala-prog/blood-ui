# Drop Copy as Primary Truth Source

Status: accepted

Intraday positions, fills, and open-order state in the tracker's **IBOR** are governed by the independent venue/broker **Drop Copy** (or exchange REST/WS fill ledger), never by a bot's self-reported logs. Any disagreement between bot self-reports and the drop copy raises a `ReconBreak` rather than silently overwriting either record.

## Consequences

- We must ingest and normalize a separate venue-side stream, including FIX `ExecRefID` (Tag 19) for trade busts/corrects and `PossDupFlag` (Tag 43) for reconnect replays.
- Intraday `IBOR` breaks are explicitly separated from expected settlement-date timing differences against `ABOR` (`T+0` / `T+1` / `T+2`).
