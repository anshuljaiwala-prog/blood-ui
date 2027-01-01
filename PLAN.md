# Multi-Market Bot Tracker — General Plan

An MVP-first blueprint for tracking **unified multi-market bots** that perform **both analysis and execution** across multiple markets, asset classes, session clocks, and currencies.

Grounded in [docs/multi-market-bot-tracking-research.md](docs/multi-market-bot-tracking-research.md), [GLOSSARY.md](GLOSSARY.md), and [docs/adr/](docs/adr/).

---

## 1. Core Design Decisions

1. **Unified Bot Model ([ADR 0001](docs/adr/0001-unified-bot-model.md)):** Every tracked bot performs both analysis and execution. There is no `analysis` vs. `execution` bot split — every bot emits one linked chain: `Signal → OrderIntent → Order → Fill`, joined by `correlation_id`.
2. **Read-Only Observer + Single Control Seam:** The tracker embeds zero strategy, signal, or agent logic (separate from Bot Hangar in `bot-tracker/`). Its only outbound actions are explicit, audited kill-switch commands (`Pause` / `Cancel Open`).
3. **Venue Drop Copy as Truth Source ([ADR 0002](docs/adr/0002-drop-copy-truth-source.md)):** Bot self-reports are never trusted for positions, cash, or fills. Venue/broker drop copies (or exchange REST/WS fill ledgers) govern the intraday **IBOR**, and any mismatch raises a `ReconBreak`.
4. **Pause & Cancel-Open Kill Switch ([ADR 0003](docs/adr/0003-pause-and-cancel-only-kill-switch.md)):** Default kill-switch actions (`per-bot`, `per-venue`, `global`) only block new intents and cancel open orders. Flattening/liquidating positions always requires explicit human confirmation.
5. **Explicit `null` / `stale` — Never Guess:** Missing feeds, stale quotes, unpriced FX rates, or unconfirmed executions never default to `0` or a cached value. They surface as explicit typed `Break` records.
6. **IBOR vs. ABOR Separation:** Intraday trade-date tracking (**IBOR**) is kept distinct from settlement-date accounting (**ABOR**) across mixed market calendars (e.g., U.S. equities/ETFs `T+1`, FX `T+2`, crypto `T+0`, futures daily variation margin).
7. **Single-Node Simplicity First:** Start with one local process + append-only **SQLite (WAL mode)**. Defer Postgres, Kafka, Timescale, and Kubernetes until single-node throughput is empirically outgrown.

---

## 2. High-Level Architecture

```text
[Unified Multi-Market Bots]         [Venue Drop Copies / Broker Ledgers]
  (Signal, Intent, Order,             (35=8 ExecReport, Busts, Corrects,
   Heartbeat, ConfigChange)            Authoritative Fills & Cash)
              \                                    /
               v                                  v
            +---> [Ingestion & Normalizer Seam] <---+
                  (session clocks, native_ccy,
                   FX rate stamp, idempotency)
                                |
                        (canonical events)
                                v
        +----------------------------------------------+
        |   Append-Only Event Store (SQLite WAL)       |
        +----------------------------------------------+
          |          |              |                |
          v          v              v                v
   [Liveness &  [IBOR/ABOR    [Signal-to-Fill   [Surveillance,
    Data Gate]   Recon]        TCA & Health]     Risk & Decay]
          \          |              |                /
           v         v              v               v
        [Layered Kill-Switch Engine (per-bot / venue / global)]
                                |
                                v
            [Read-Only API + Exception-First Ops Console]
```

---

## 3. Canonical Data Model (Minimal)

Every event carries `event_id`, `bot_id`, `venue`, `asset_class`, `native_ccy`, `event_ts` (UTC), `ingest_ts` (UTC), and `source` (`bot` | `drop_copy` | `fx_feed` | `operator`).

| Entity | Essential Fields | Purpose |
| :--- | :--- | :--- |
| `Bot` | `bot_id`, `name`, `mode` (`shadow` \| `paper` \| `live`), `config_hash`, `market_scope` (`ALL`), `owner`, `status` | Registry, version audit, promotion ladder (scans all connected markets) |
| `Heartbeat` | `bot_id`, `ts`, `feed_age_ms`, `clock_skew_ms`, `error_count`, `queue_depth` | Liveness & silent-stall detection |
| `Signal` | `correlation_id`, `bot_id`, `as_of`, `symbol`, `venue`, `decision_px`, `score`, `target_weight`, `null_rate`, `data_freshness` | Analysis decision anchor for attribution |
| `OrderIntent` | `intent_id`, `correlation_id`, `bot_id`, `symbol`, `venue`, `side`, `qty`, `limit_px`, `urgency`, `ts` | Pre-trade risk gate & center-book netting input |
| `Order` | `cl_ord_id`, `order_id`, `intent_id`, `correlation_id`, `bot_id`, `venue`, `native_ccy`, `ord_status`, `exec_type`, `exec_ref_id`, `poss_dup`, `source` | Full FIX `35=8`-style lifecycle + replay/bust handling |
| `Fill` | `exec_id`, `order_id`, `correlation_id`, `bot_id`, `venue`, `symbol`, `native_ccy`, `side`, `qty`, `decision_px`, `arrival_px`, `fill_px`, `fees`, `rebates`, `exchange_ts`, `settle_date` | IBOR positioning, Perold IS, and markout base |
| `FxRate` | `pair`, `rate`, `ts`, `source`, `status` (`ok` \| `stale` \| `missing`) | Timestamped conversion to base reporting currency (`USD`) |
| `Break` | `break_id`, `severity` (`watch` \| `alert`), `category` (`feed` \| `recon` \| `fx` \| `risk` \| `surveillance` \| `tca` \| `decay`), `bot_id`, `venue`, `expected`, `observed`, `state`, `owner`, `ts` | Exception-only operations queue |
| `ControlCommand` | `cmd_id`, `scope` (`bot` \| `venue` \| `global`), `target_id`, `action` (`pause` \| `resume` \| `cancel_open`), `actor`, `reason`, `ts` | Immutable kill-switch audit log (RTS 6 Art. 12) |

*(Note: `flatten` is deliberately excluded from automated `ControlCommand` actions; see [ADR 0003](docs/adr/0003-pause-and-cancel-only-kill-switch.md).)*

---

## 4. End-to-End Tracking Capabilities

1. **Bot Contract & Liveness**
   - Validate every bot emits the unified `Signal → OrderIntent → Order → Fill` chain with `correlation_id`, `Heartbeat`, and `config_hash` changes.
   - Market-session awareness per exchange calendar (session-based equities/ETFs vs. FX vs. 24/7 crypto) so closed markets do not trigger false stall alerts.
2. **Multi-Market Normalization & Clocks**
   - Store all monetary amounts in `native_ccy`; convert to base reporting currency (`USD`) via timestamped `FxRate` records. Missing/stale FX raises an explicit `fx` break (never `0`).
   - Track per-instrument settlement dates (`T+0` / `T+1` / `T+2` / daily variation margin) for cash and margin ladders.
3. **Execution Ledger, Replay Safety & IBOR/ABOR Reconciliation**
   - Deduplicate reconnect replays using `(venue, exec_id)` and `poss_dup` (`Tag 43`).
   - Apply trade busts (`150=H`) and corrections (`150=G`) via `exec_ref_id` (`Tag 19`) and restatements (`150=D`) with explicit reason codes (`Tag 378`).
   - Reconcile bot self-reports against authoritative `drop_copy` events intraday (**IBOR**), separating unexpected `ReconBreak` items from expected settlement-timing differences (**ABOR**).
4. **Signal-to-Fill Attribution & TCA**
   - Attribute every trade end-to-end along one chain:
     - **Alpha / decision P&L** from `Signal.decision_px` (`as_of`)
     - **Delay cost** (`decision_px` → `arrival_px`)
     - **Execution cost** (`arrival_px` → `fill_px`, plus fees, rebates, borrow, funding/FX roll)
     - **Opportunity cost** (unfilled/canceled residual)
     - **Post-fill markouts** (`1s / 10s / 60s / 600s / 1d`) to surface venue/order-type adverse selection.
5. **Pre-Trade Risk, Surveillance & 3-Scope Kill Switch**
   - Pre-trade gates: fat-finger size/price collar, max weight/notional, credit/cash limit, stale-quote block, restricted list.
   - Cross-bot consolidated exposure (net/gross, factor/sector, FX overdraft) so two healthy bots cannot jointly breach a firm cap.
   - Lightweight surveillance rules: self-match/wash-trade detection (FINRA Rule 6140) and excessive cancel-to-fill / spoofing-pattern flags (FINRA Rule 5210).
   - 3-scope kill switch (`per-bot`, `per-venue`, `global`) executing `pause` and `cancel_open` only, plus a scheduled drill log (FINRA Notice 15-09).
6. **Health & Statistical Decay Detection**
   - Data/signal hygiene: `null_rate`, feed freshness, turnover/flip rate, rank correlation, rolling IC by market.
   - Strategy health: rolling live Sharpe vs. **Deflated Sharpe Ratio (DSR)** baseline accounting for research trial count `N`, plus **CUSUM / SPRT** changepoint detection on PnL and slippage residuals.
7. **Exception-First Operator Console & Drills**
   - Healthy bots remain quiet ("no green-wall blindness"). Home view surfaces active `Breaks` with exact `expected` vs. `observed` values and a single explicit remediation action (`Pause`, `Cancel Open`, `Reconcile`, `Acknowledge`).

---

## 5. Phased Delivery Roadmap (MVP-First)

| Phase | Scope | Verifiable Exit Criterion |
| :--- | :--- | :--- |
| **Phase 1 — Contract & Store** | Canonical event schemas (`correlation_id` chain) + append-only SQLite (WAL) store | Replaying duplicate `exec_id`, `poss_dup=Y`, or out-of-order `35=8` events produces identical state |
| **Phase 2 — Venues, Clocks & FX** | Adapter interface for 1 session-based market (equities/ETFs, `T+1`) + 1 continuous/multi-currency market (FX or 24/7 crypto) | Both emit normalized events with `native_ccy`, `settle_date`, session state, and explicit `stale`/`missing` FX flags |
| **Phase 3 — Recon & Ledger** | IBOR vs. drop-copy reconciler, bust/correct (`150=H`/`G`) handler, ABOR timing filter | Injected ghost fill, trade bust, and `T+1` timing gap produce the exact expected break vs. non-break classification |
| **Phase 4 — Risk, Surveillance & Kill Switch** | Cross-bot limits, wash/cancel-ratio rules, 3-scope `pause`/`cancel_open` switch + audit log | Simulated fat-finger, self-trade, stale quote, and drawdown breach each emit 1 typed `Break` and halt target scope without auto-flattening |
| **Phase 5 — Attribution & TCA** | Linked `decision_px → arrival_px → fill_px → markout` calculator + fee/funding accounting | Known injected delay and slippage decompose exactly into Perold IS buckets |
| **Phase 6 — Decay Detection** | `null_rate`/IC tracker, DSR tracker (with trial count `N`), CUSUM/SPRT alerts | Injected mean shift or slippage drift trips the sequential alert within target trade count |
| **Phase 7 — Ops Console & Drills** | Exception-first UI (read-only API + audited command endpoint) + kill-switch drill log | Healthy fleet renders quietly; injected break surfaces with one-click `Pause`/`Cancel Open` round-trip |

---

## 6. Explicit Non-Goals (MVP)

- No strategy logic, signal generation, or multi-agent reasoning inside the tracker (belongs in bots / Bot Hangar).
- No custom HFT matching engine or sub-millisecond networking.
- No automated position flattening/liquidation without explicit human confirmation.
- No distributed bus (Kafka / Kubernetes / Postgres cluster) until SQLite WAL is empirically outgrown.
- No direct real-money execution from the UI (only `shadow`/`paper` tracking first; live mode gated later behind explicit controls).

---

## 7. Exercise Plan Structure

See [exercises/](exercises/) for the 7-stage plan breakdown. Conceptual topics contain `explainer/readme.md`; core math/reconciliation topics also include `problem/readme.md` and `solution/readme.md` stubs.
