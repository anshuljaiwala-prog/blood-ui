# Solution: Classify Recon Breaks vs. Settlement Timing

Reference solution walkthrough: deduplicate by `(venue, exec_id)` ignoring `PossDupFlag=Y` duplicates, reverse original fill referenced by `ExecRefID` on `150=H`, diff net trade-date IBOR positions against bot self-reports, and exclude unsettled cash within the venue's settlement calendar window.
