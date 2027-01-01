# Multi-Market Bot Tracker

Bounded context for observing unified multi-market trading bots, reconciling executions against independent venue records, attributing performance from signal to fill, and enforcing layered safety controls.

## Language

### Core Entities

**Bot**:
A single autonomous unit that performs both market analysis and trade execution and scans across all connected markets without restriction.
_Avoid_: Analysis bot, execution bot, strategy agent, worker

**Correlation ID**:
The shared identifier linking a single `Signal`, its `OrderIntent`, all resulting `Order` states, and every `Fill` into one traceable decision-to-execution chain.
_Avoid_: Trace ID, request ID, run ID

**Mode**:
The operational authority stage of a `Bot`: `shadow` (live data, simulated fills), `paper` (paper venue), or `live` (real capital).
_Avoid_: Environment, tier

**Venue**:
An exchange, broker, or execution destination with its own protocol, session calendar, settlement cycle, and drop-copy stream.
_Avoid_: Market, exchange (when referring generically to brokers or DEXs)

### Lifecycle & Truth

**Signal**:
An analysis output produced by a `Bot` at a specific `as_of` timestamp with a reference `decision_px` and target direction or weight.
_Avoid_: Thesis, prediction, call

**OrderIntent**:
The desired trade derived from a `Signal` before pre-trade risk checks or cross-bot netting determine whether it may be submitted.
_Avoid_: Proposal, draft order

**Drop Copy**:
An independent, venue- or broker-generated stream of order and execution reports that serves as the primary source of truth for fills and order states.
_Avoid_: Mirror log, bot log

**IBOR**:
Investment Book of Record — the real-time, intraday view of positions, cash, and exposure on a trade-date basis, driven by `Drop Copy` events.
_Avoid_: Ledger (unqualified), live book

**ABOR**:
Accounting Book of Record — the settled, accrual-inclusive general ledger used for official cash, fees, and NAV reconciliation on a settlement-date basis.
_Avoid_: Ledger (unqualified), back-office dump

**Native Currency**:
The exact currency in which an instrument, fill, fee, or cash balance is denominated at its `Venue`, preserved alongside any base-currency conversion.
_Avoid_: Local cash, raw currency

### Controls & Exceptions

**Break**:
An explicit, typed operational exception (`feed`, `recon`, `fx`, `risk`, `surveillance`, `tca`, or `decay`) comparing expected vs. observed state.
_Avoid_: Error, warning, alert (when referring to the underlying condition)

**ReconBreak**:
A `Break` raised when a `Bot`'s self-reported order, fill, position, or cash state disagrees with the authoritative `Drop Copy` beyond expected settlement-timing differences.
_Avoid_: Drift, mismatch

**Kill Switch**:
An audited emergency control scoped to `per-bot`, `per-venue`, or `global` that blocks new `OrderIntent` submissions (`Pause`) and cancels resting open orders (`Cancel Open`), without automatically flattening positions.
_Avoid_: Panic button, liquidator, auto-flatten

**Execution Cost**:
The realized friction between `arrival_px` and `fill_px`, including explicit fees, rebates, borrow, and funding or FX roll costs.
_Avoid_: Slippage (when explicit fees and carry are omitted)

**Markout**:
The signed mid-price move over a fixed horizon after a `Fill`, used to measure post-trade adverse selection.
_Avoid_: Post-trade return
