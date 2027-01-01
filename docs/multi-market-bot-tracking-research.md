# How Quants & Hedge Funds Track Multi-Market Bots

Verified primary-source research on regulatory controls, execution telemetry normalization, IBOR/ABOR reconciliation, signal-to-fill attribution, TCA, and statistical decay monitoring for bots that perform **both analysis and execution across multiple markets**.

This document was independently audited against primary sources. Every correction and exclusion from earlier notes is logged explicitly in [Section 7](#7-verification-audit-log).

---

## 1. Regulatory & Industry Risk-Control Mandates

### 1.1 MiFID II — Commission Delegated Regulation (EU) 2017/589 (RTS 6)
- **Primary Source:** EUR-Lex, CELEX `32017R0589` (`http://data.europa.eu/eli/reg/2017/589/oj`; Level 1 Directive `32014L0065`, Article 17).
- **Article 12 (*Kill functionality*):** Investment firms must be able to immediately cancel, as an emergency measure, any or all unexecuted orders submitted to any or all connected trading venues. Per ESMA guidance, a single action by authorized staff must withdraw a targeted subset or all resting orders across venues, and compliance staff must have direct access or instant contact lines to personnel authorized to trigger the kill switch.
- **Article 16 (*Real-time monitoring*):** Continuous real-time monitoring of all algorithmic trading activity across markets, asset classes, and products for disorderly trading or market abuse — performed both by the responsible traders **and** by an independent risk-control function hierarchically separated from the trading desk, with periodically tested emergency/out-of-hours contact procedures.

### 1.2 SEC Rule 15c3-5 (Market Access Rule, 17 CFR § 240.15c3-5)
- **Primary Source:** U.S. SEC (adopted November 2010), `https://www.sec.gov/` (`17 CFR 240.15c3-5`).
- **Pre-Trade Financial Controls:** Automated controls preventing orders exceeding pre-set credit/capital thresholds or appearing erroneous (fat-finger size, extreme price deviation vs. NBBO/price collars).
- **Pre-Trade Regulatory Controls:** Blocking restricted securities, enforcing pre-order rules (e.g., short-sale locates), restricting market-access technology to authorized personnel, and routing **immediate post-trade execution reports** to surveillance personnel.
- **Governance:** Direct and exclusive broker-dealer control over risk parameters (even with third-party software), written procedures retained under SEA Rule 17a-4, regular control testing, and an **annual CEO certification**.

### 1.3 FINRA Regulatory Notice 15-09 (Algorithmic Trading Supervision)
- **Primary Source:** FINRA (March 26, 2015), `https://www.finra.org/`, supporting FINRA Rules 3110 and 2010.
- **Core Control Domains:** Software development/peer review and strict version control, pre-production stress testing (high volatility / message bursts), automated circuit breakers and layered kill switches, pre-/post-trade controls aligned with Rule 15c3-5, and market-abuse surveillance — explicitly covering spoofing/layering (**FINRA Rule 5210**) and wash/self-trades (**FINRA Rule 6140**).
- **Related Evolution:** Regulatory Notice 16-21 established Securities Trader registration requirements for associated persons designing/modifying algorithmic strategies.

### 1.4 FIA Automated Trading Risk Controls & Drop Copy Framework
- **Primary Source:** Futures Industry Association (`https://www.fia.org/`):
  - *Best Practices for Automated Trading Risk Controls and System Safeguards* (**July 2024**).
  - *Drop Copy Recommendations* (**September 2013**).
- **Core Controls:** Pre-trade limits (max order size, intraday position limits, price collars), message throttles, Cancel-on-Disconnect (CoD), kill switches, and **near real-time Drop Copy reconciliation** against internal OMS/bot state.

---

## 2. Telemetry Normalization & Multi-Market Settlement

### 2.1 FIX 4.4 / 5.0 SP2 `ExecutionReport` (`35=8`) & Replay Semantics
- **Primary Source:** FIX Trading Community (`https://www.fixtrading.org/`).
- **Canonical Identifiers & Lifecycle Tags:**
  - `ClOrdID` (Tag `11`): client/bot-assigned order ID.
  - `OrderID` (Tag `37`): venue/broker-assigned order ID.
  - `ExecID` (Tag `17`): unique execution event ID for **idempotent de-duplication**.
  - `ExecRefID` (Tag `19`): **required** on trade corrects (`150=G`) and trade cancels/busts (`150=H`), pointing to the original `ExecID`.
  - `ExecType` (Tag `150`): event that triggered the report (replaces deprecated FIX 4.2 `ExecTransType` Tag `20`):
    - `0` = New, `1` = Partial Fill, `2` = Fill, `4` = Canceled, `8` = Rejected
    - **`C` = Expired**, **`D` = Restated** (requires `ExecRestatementReason` Tag `378`)
    - `F` = Trade, **`G` = Trade Correct**, **`H` = Trade Cancel (Bust)**
  - `OrdStatus` (Tag `39`): resulting order state (`CumQty` Tag `14` and `LeavesQty` Tag `151` adjusted on busts/corrects).
  - `CopyMsgIndicator` (Tag `797`): `Y` for drop-copy messages (persists on `ResendRequest` `35=2` replays).
  - `PossDupFlag` (Tag `43`): `Y` on retransmitted messages after `ResendRequest` (`35=2`), retaining original `MsgSeqNum` (Tag `34`).

### 2.2 Multi-Market Settlement Calendars
- **U.S. Equities / ETFs (`T+1`):** Under amended **SEC Rule 15c6-1**, effective **May 28, 2024**, standard settlement moved from `T+2` to **`T+1`** (paired with Rule 15c6-2 same-day affirmation; Canada and Mexico shifted May 27, 2024).
- **Cross-Market Requirement:** Track explicit per-instrument settlement dates and cash ladders across `T+1` equities/ETFs, `T+2` spot FX (plus roll), `T+0` 24×7 crypto, and futures daily variation margin.

---

## 3. Reconciliation (IBOR vs. ABOR) & Venue Safeguards

### 3.1 IBOR vs. ABOR Truth-Source Split
- **IBOR (Investment Book of Record):** Real-time intraday positions, cash, and risk on a **trade-date** basis, fed by venue/broker **Drop Copies**.
- **ABOR (Accounting Book of Record):** Official general ledger maintained on a **settlement-date**, accrual-inclusive basis for NAV, fees, and audits.
- **Reconciliation Rule:** Separate *expected* timing breaks (trade-date vs. settlement-date) from *unexpected* `ReconBreak` items (ghost fills, unbooked busts, missing fees, bad mappings).

### 3.2 Exchange Safeguard Reference (CME Globex)
- **Cancel-on-Disconnect (CoD):** Enabled **by default** on CME Globex iLink sessions. On involuntary disconnect, automatically sweeps active resting day orders tied to the session/trader ID (GTC/GTD generally excluded depending on config). On reconnect, clients submit a retransmit request to ingest cancel acknowledgments.
- **Self-Match Prevention (SMP):** Matching-engine control preventing accidental wash trades across commonly owned accounts using an SMP ID (iLink 2 Tag `7928` / iLink 3 Tag `2362`) and instruction (Tag `8000`: cancel resting, aggressing, or both; **defaults to canceling resting**).

---

## 4. Signal-to-Fill Attribution, TCA & Markouts

For unified bots that perform **both analysis and execution**, every fill must link back to its initiating analysis event (`correlation_id`) to decompose total performance cleanly:

1. **Alpha / decision benchmark:** `Signal.decision_px` at `as_of`.
2. **Perold (1988) — Implementation Shortfall** (*Journal of Portfolio Management*, 14(3), 4–9, `DOI: 10.3905/jpm.1988.409150`):
   - **Delay cost:** price move from `decision_px` to order arrival (`arrival_px`).
   - **Execution cost:** explicit fees/commissions/rebates/borrow/funding plus implicit spread and market impact (`arrival_px` → `fill_px`).
   - **Opportunity cost:** P&L missed on unfilled/canceled residual quantity.
3. **Almgren & Chriss (2000) — Optimal Execution** (*Journal of Risk*, 3(2), 5–39): separates expected **permanent** vs. **temporary** market impact and frames the cost/variance frontier via urgency (λ).
4. **Post-Trade Markouts & Adverse Selection:**
   - Measure signed mid-price markouts at fixed horizons (e.g., `1s / 10s / 60s / 600s / 1d`):
     $$\mathrm{MO}_i(h) = s_i \cdot 10^4 \cdot \frac{p_{\text{mid},t_i+h} - p_{\text{mid},t_i}}{p_{\text{mid},t_i}}$$
   - Verified recent research:
     - Cheung, C. H., Feng, G., Srinivas, S., & Ramakrishnan, B. (2026). *Adverse Selection and Fill Timing in Limit Orders: A Dynamic Competing-Risks Framework.* `https://arxiv.org/abs/2612.12087`
     - Jafree, A. R., Jain, K., & Firoozye, N. (2025). *When AI Trading Agents Compete: Adverse Selection of Meta-Orders by Reinforcement Learning-Based Market Making.* `https://arxiv.org/abs/2510.27334`

---

## 5. Statistical Decay & Quickest Changepoint Detection

- **Bailey & López de Prado (2014) — Deflated Sharpe Ratio (DSR):** *Journal of Portfolio Management*, 40(5), 94–107. Raises the Sharpe hurdle to the expected maximum across N research trials while adjusting for skewness, kurtosis, and sample length — requires persisting the research trial counter N per bot family.
- **Quickest Changepoint Detection (SPRT & CUSUM):**
  - **Wald (1945):** Sequential Probability Ratio Test (SPRT) using accumulated log-likelihood ratios for online hypothesis testing.
  - **Page (1954 / 1955):** CUSUM — repeated SPRT with a reflecting barrier at zero for unknown-time mean/regime shifts.
  - **Lorden (1971):** Asymptotic minimax optimality of CUSUM (subsequently shown strictly optimal by Moustakides, 1986).
  - **López de Prado (2018):** *Advances in Financial Machine Learning* (Wiley) — practical event-driven symmetric CUSUM filters on strategy residuals.

---

## 6. Multi-Manager Pod-Shop Practices (Post-MVP Extensions)

- **Center Book & Internal Netting:** Central book aggregates intents across bots, netting opposing longs/shorts internally to cut commissions, double-crossed spreads, borrow costs, and margin consumption.
- **Factor Neutralization:** Separate intended idiosyncratic alpha from unintended factor drift (beta, momentum, value, size, sector, FX).
- **Graduated Drawdown Leashes:** Commonly cited multi-manager pod-shop thresholds enforce automated soft reduction (e.g., 50% capital cut at `-5%` drawdown) and hard halt/review (around `-7.5%` to `-8%`), tracking overshoot separately for gap moves.

---

## 7. Verification Audit Log

Corrections and exclusions applied relative to the earlier note in `bot-tracker/docs/multi-market-bot-tracking-research.md`:

| Item | Action | Reason |
| :--- | :--- | :--- |
| FIX `ExecType` (`Tag 150`) listed `C = Restated` | **Corrected** | FIX 4.4 / 5.0 SP2 defines `150=C` as **`Expired`** and `150=D` as **`Restated`** (with `ExecRestatementReason` Tag `378`). Added `ExecRefID` (Tag `19`) and `PossDupFlag` (Tag `43`). |
| `ssrn.7499418` (*Wang & Long, 2026*) | **Excluded** | Could not be found or verified in public search; dropped to keep zero unverified citations. |
| `arxiv:2612.12087` & `arxiv:2510.27334` | **Verified & completed** | Confirmed both preprints exist; restored full exact titles and author names. |
| Settlement / ABOR / Rule 15c6-1 | **Added** | Added `IBOR` vs. `ABOR` distinction and U.S. equities/ETFs `T+1` effective May 28, 2024. |
| Venue safeguards & surveillance | **Added** | Added CME Globex CoD/SMP specifics and FINRA Rules `5210` (spoofing) and `6140` (self-trades/wash). |
| Changepoint primary citations | **Added** | Added Wald (1945), Page (1954/1955), and Lorden (1971) alongside López de Prado (2018). |
