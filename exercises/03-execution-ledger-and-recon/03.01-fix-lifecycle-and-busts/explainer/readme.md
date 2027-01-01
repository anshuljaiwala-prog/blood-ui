# FIX 4.4 / 5.0 ExecutionReport Lifecycle

Normalize venue protocols into FIX `35=8`-style lifecycle events: `ClOrdID` (11), `OrderID` (37), `ExecID` (17), `ExecRefID` (19), `OrdStatus` (39), `ExecType` (150: `C=Expired`, `D=Restated`, `G=Trade Correct`, `H=Trade Cancel/Bust`), `ExecRestatementReason` (378), and `PossDupFlag` (43).
