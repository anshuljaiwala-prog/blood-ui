# Unified Bot Model

Status: accepted

Every tracked bot in `multi-market-bot-tracker` is modeled as a single entity that performs **both analysis and execution**, emitting one linked `Signal → OrderIntent → Order → Fill` chain joined by `correlation_id`. We explicitly rejected splitting bots into separate `analysis` and `execution` kinds because the target fleet combines decision-making and order routing inside each bot, and a split model breaks end-to-end attribution (delay cost, execution cost, and signal accuracy) into disconnected logs.

## Consequences

- Every bot must satisfy one event contract rather than two separate schemas.
- Tracker code never embeds strategy or agent logic; it only observes the emitted lifecycle and enforces safety controls.
