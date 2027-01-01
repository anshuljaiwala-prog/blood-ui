# Problem: Classify Recon Breaks vs. Settlement Timing

Given a stream of bot self-reports, `drop_copy` `35=8` events (including a duplicate replay, a trade bust `150=H` with `ExecRefID`, and a `T+1` unsettled cash difference), output the exact list of `ReconBreak` records and confirm expected `ABOR` timing differences do **not** raise false breaks.
