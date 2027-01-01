# Multi-Market Bot Tracker

Independent planning and research workspace for a **multi-market trading & analysis bot tracker**, sitting alongside `meridian/`, `rebalancer/`, and `bot-tracker/` (Bot Hangar).

This tracker is strictly a **read-only observer + explicit kill-switch control plane**. Every tracked bot is modeled as a **unified bot** that performs **both analysis and execution**, emitting a single linked `Signal → OrderIntent → Order → Fill` chain across markets, asset classes, and currencies.

## Contents

- [PLAN.md](PLAN.md) — phased MVP-first architecture and implementation plan (single local process, SQLite WAL, zero speculative infrastructure).
- [GLOSSARY.md](GLOSSARY.md) — canonical domain vocabulary for this bounded context (no implementation details).
- [docs/multi-market-bot-tracking-research.md](docs/multi-market-bot-tracking-research.md) — verified primary-source research (regulatory mandates, FIX 4.4/5.0 drop copy, IBOR vs. ABOR, TCA, markouts, DSR/CUSUM/SPRT, and audit corrections).
- [docs/adr/](docs/adr/) — architectural decision records:
  - [0001-unified-bot-model.md](docs/adr/0001-unified-bot-model.md)
  - [0002-drop-copy-truth-source.md](docs/adr/0002-drop-copy-truth-source.md)
  - [0003-pause-and-cancel-only-kill-switch.md](docs/adr/0003-pause-and-cancel-only-kill-switch.md)
- [exercises/](exercises/) — 7-stage pipeline-organized plan scaffold (`explainer/` stubs plus `problem/` + `solution/` stubs for core math/reconciliation exercises). No implementation code yet.
