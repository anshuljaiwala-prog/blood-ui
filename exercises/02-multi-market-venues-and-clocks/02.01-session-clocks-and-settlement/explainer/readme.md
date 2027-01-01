# Market Session Clocks & Settlement Calendars

Model venue-specific trading hours (session-based equities/ETFs vs. FX vs. 24/7 crypto) so closed markets do not trigger false stall alerts, and attach explicit settlement dates (`T+1` U.S. equities per SEC Rule 15c6-1, `T+2` FX, `T+0` crypto, daily variation margin futures).
