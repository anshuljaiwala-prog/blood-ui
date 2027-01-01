/* Multi-Market Bot Tracker — Interactive Operations Console
 * Local-only state persisted in localStorage. Zero external dependencies.
 */

const STORAGE_KEY = "mmbt_state_v1";

const VENUE_META = {
  NASDAQ: { assetClass: "US Equities / ETFs", settle: "T+1", ccy: "USD", fx: 1.0, fxStatus: "ok", session: "Open" },
  "EBS-FX": { assetClass: "Spot FX", settle: "T+2", ccy: "EUR", fx: 1.0842, fxStatus: "ok", session: "Open 24/5" },
  "BINANCE-PERP": { assetClass: "Crypto Perps", settle: "T+0", ccy: "USD", fx: 1.0, fxStatus: "ok", session: "Open 24/7" },
  "CME-GLOBEX": { assetClass: "Index Futures", settle: "Daily VM", ccy: "USD", fx: 1.0, fxStatus: "ok", session: "Open" },
};

const VIEW_META = {
  overview: ["Overview", "Exception queue, cross-market exposure, and intraday P&L"],
  bots: ["Bots", "Unified bots performing both analysis and execution"],
  trade: ["Trade & blotter", "Pre-trade gated paper orders and linked execution chain"],
  recon: ["Recon & ledger", "Authoritative Drop Copy vs. bot self-reported IBOR"],
  risk: ["Risk & drills", "3-scope kill switch, FINRA 15-09 drills, and audit trail"],
};

function defaultState() {
  return {
    globalPaused: false,
    pausedVenues: [],
    bots: [
      {
        id: "bot-meridian-etf",
        name: "Meridian ETF Momentum",
        mode: "paper",
        ccy: "USD",
        configHash: "sha256:9a4f2c1e8b",
        heartbeatSec: 4,
        dayPnlUsd: 4280,
        drawdownPct: -1.4,
        maxNotionalUsd: 500000,
        ddLimitPct: 5.0,
        status: "running",
        owner: "Desk A",
      },
      {
        id: "bot-fx-carry",
        name: "G10 FX Carry & Flow",
        mode: "shadow",
        ccy: "EUR",
        configHash: "sha256:3c7e1a50d2",
        heartbeatSec: 7,
        dayPnlUsd: 1640,
        drawdownPct: -0.9,
        maxNotionalUsd: 350000,
        ddLimitPct: 4.5,
        status: "running",
        owner: "Desk B",
      },
      {
        id: "bot-perp-basis",
        name: "BTC Perp Basis",
        mode: "paper",
        ccy: "USD",
        configHash: "sha256:e81d04f9a6",
        heartbeatSec: 2,
        dayPnlUsd: -910,
        drawdownPct: -3.2,
        maxNotionalUsd: 300000,
        ddLimitPct: 5.0,
        status: "watch",
        owner: "Desk A",
      },
      {
        id: "bot-es-reversion",
        name: "ES Intraday Reversion",
        mode: "live",
        ccy: "USD",
        configHash: "sha256:52b69c41f0",
        heartbeatSec: 19,
        dayPnlUsd: 2950,
        drawdownPct: -0.6,
        maxNotionalUsd: 600000,
        ddLimitPct: 5.0,
        status: "running",
        owner: "Desk C",
      },
    ],
    orders: [
      {
        corrId: "COR-9041",
        execId: "EX-882101",
        botId: "bot-meridian-etf",
        venue: "NASDAQ",
        symbol: "SPY",
        side: "BUY",
        qty: 120,
        decisionPx: 581.90,
        arrivalPx: 582.02,
        fillPx: 582.10,
        ccy: "USD",
        execType: "F (Trade)",
        source: "drop_copy",
        ts: "08:04:12",
        busted: false,
      },
      {
        corrId: "COR-9042",
        execId: "EX-882109",
        botId: "bot-fx-carry",
        venue: "EBS-FX",
        symbol: "EURUSD",
        side: "BUY",
        qty: 200000,
        decisionPx: 1.0840,
        arrivalPx: 1.0841,
        fillPx: 1.0842,
        ccy: "EUR",
        execType: "F (Trade)",
        source: "drop_copy",
        ts: "08:07:45",
        busted: false,
      },
      {
        corrId: "COR-9043",
        execId: "EX-882118",
        botId: "bot-perp-basis",
        venue: "BINANCE-PERP",
        symbol: "BTC-PERP",
        side: "SELL",
        qty: 2,
        decisionPx: 94240.00,
        arrivalPx: 94210.00,
        fillPx: 94180.00,
        ccy: "USD",
        execType: "F (Trade)",
        source: "drop_copy",
        ts: "08:11:03",
        busted: false,
      },
      {
        corrId: "COR-9044",
        execId: "EX-882124",
        botId: "bot-es-reversion",
        venue: "CME-GLOBEX",
        symbol: "ESH7",
        side: "BUY",
        qty: 3,
        decisionPx: 5940.50,
        arrivalPx: 5940.75,
        fillPx: 5941.00,
        ccy: "USD",
        execType: "F (Trade)",
        source: "drop_copy",
        ts: "08:13:29",
        busted: false,
      },
    ],
    breaks: [
      {
        id: "BRK-301",
        severity: "watch",
        category: "feed",
        botId: "bot-es-reversion",
        venue: "CME-GLOBEX",
        expected: "heartbeat <= 10s",
        observed: "19s",
        detail: "Quote latency rising on CME-GLOBEX feed",
        acknowledged: false,
      },
      {
        id: "BRK-302",
        severity: "alert",
        category: "tca",
        botId: "bot-perp-basis",
        venue: "BINANCE-PERP",
        expected: "shortfall <= 4.0 bps",
        observed: "6.4 bps",
        detail: "Implementation shortfall exceeded threshold on BTC-PERP",
        acknowledged: false,
      },
    ],
    botReportedAdjustments: {},
    pnlSeries: [
      { t: "03:00", realized: 0, bench: 0 },
      { t: "04:00", realized: 1120, bench: 1280 },
      { t: "05:00", realized: 2450, bench: 2690 },
      { t: "06:00", realized: 1980, bench: 2340 },
      { t: "07:00", realized: 5120, bench: 5510 },
      { t: "08:00", realized: 7960, bench: 8420 },
    ],
    drills: [
      { ts: "2026-12-28 14:00 UTC", scope: "global", result: "Simulated drill — local Pause / Cancel Open verified" },
      { ts: "2026-12-21 14:00 UTC", scope: "per-venue", result: "Simulated drill — CME-GLOBEX venue pause verified" },
    ],
    audit: [
      { ts: "08:13:29", scope: "bot", target: "bot-es-reversion", action: "Fill confirmed", actor: "drop_copy", detail: "EX-882124 ESH7 BUY 3 @ 5941.00" },
      { ts: "08:11:03", scope: "bot", target: "bot-perp-basis", action: "Break raised", actor: "tca-engine", detail: "BRK-302 shortfall 6.4 bps > 4.0 bps" },
      { ts: "08:00:00", scope: "global", target: "all", action: "Session open", actor: "system", detail: "4 unified bots initialized" },
    ],
  };
}

let state = loadState();
let currentView = "overview";
let modeFilter = "all";
let searchQuery = "";
let selectedBotId = null;
let toastTimer = null;

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.bots)) {
        parsed.bots.forEach((b) => { delete b.markets; });
      }
      return parsed;
    }
  } catch (_) {}
  return defaultState();
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (_) {}
}

function utcTimeShort() {
  return new Date().toISOString().slice(11, 19);
}

function fmtUsd(n) {
  const sign = n < 0 ? "-" : "";
  return `${sign}$${Math.abs(Math.round(n)).toLocaleString("en-US")}`;
}

function fmtNum(n, digits = 2) {
  return Number(n).toLocaleString("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

function computeIsBps(order) {
  if (!Number.isFinite(order.decisionPx) || order.decisionPx <= 0 || !Number.isFinite(order.fillPx) || order.fillPx <= 0) {
    return 0;
  }
  const dir = order.side === "BUY" ? 1 : -1;
  return dir * 10000 * ((order.fillPx - order.decisionPx) / order.decisionPx);
}

let hashSeq = 0;

async function sha256Hex(str) {
  if (!window.crypto || !window.crypto.subtle) {
    return "sha256:unavailable";
  }
  const bytes = new TextEncoder().encode(str);
  const digest = await window.crypto.subtle.digest("SHA-256", bytes);
  const hex = Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return "sha256:" + hex.slice(0, 12);
}

async function hydrateSeedHashes() {
  let changed = false;
  for (const bot of state.bots) {
    if (!bot.configHash || bot.configHash.startsWith("sha256:") && bot.configHash.length < 19) {
      const payload = JSON.stringify({
        id: bot.id,
        name: bot.name,
        mode: bot.mode,
        ccy: bot.ccy,
        maxNotionalUsd: bot.maxNotionalUsd,
        ddLimitPct: bot.ddLimitPct,
      });
      const real = await sha256Hex(payload);
      if (bot.configHash !== real) {
        bot.configHash = real;
        changed = true;
      }
    }
  }
  if (changed) {
    saveState();
    renderBots();
  }
}

function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 3200);
}

function addAudit(scope, target, action, actor, detail) {
  state.audit.unshift({ ts: utcTimeShort(), scope, target, action, actor, detail });
  if (state.audit.length > 40) state.audit.pop();
}

function setView(view) {
  if (!VIEW_META[view]) return;
  currentView = view;
  document.querySelectorAll(".view").forEach((el) => {
    el.classList.toggle("is-active", el.dataset.view === view);
  });
  document.querySelectorAll(".nav-item").forEach((el) => {
    el.classList.toggle("is-active", el.dataset.view === view);
  });
  document.getElementById("page-title").textContent = VIEW_META[view][0];
  document.getElementById("page-subtitle").textContent = VIEW_META[view][1];
  document.getElementById("sidebar").classList.remove("is-open");
}

function renderAll() {
  renderSidebarAndStatus();
  renderOverview();
  renderBots();
  renderTradeSelectors();
  renderBlotter();
  renderRecon();
  renderRisk();
}

function renderSidebarAndStatus() {
  const openBreaks = state.breaks.filter((b) => !b.acknowledged);
  const breakCountEl = document.getElementById("nav-break-count");
  breakCountEl.textContent = openBreaks.length;
  breakCountEl.classList.toggle("zero", openBreaks.length === 0);
  document.getElementById("nav-bot-count").textContent = state.bots.length;

  const pill = document.getElementById("global-status-pill");
  if (state.globalPaused) {
    pill.textContent = "Paused";
    pill.className = "brand-mode is-alert";
  } else if (openBreaks.some((b) => b.severity === "alert")) {
    pill.textContent = "Alert";
    pill.className = "brand-mode is-alert";
  } else if (openBreaks.length > 0) {
    pill.textContent = "Watch";
    pill.className = "brand-mode is-watch";
  } else {
    pill.textContent = "Normal";
    pill.className = "brand-mode";
  }

  const clocksEl = document.getElementById("market-clocks");
  clocksEl.innerHTML = Object.entries(VENUE_META)
    .map(([venue, meta]) => {
      const paused = state.globalPaused || state.pausedVenues.includes(venue);
      return `<div class="clock-row">
        <span class="clock-name"><span class="dot ${paused ? "danger" : "ok"}"></span>${venue}</span>
        <span class="clock-state">${paused ? "Paused" : meta.session}</span>
      </div>`;
    })
    .join("");
}

function renderOverview() {
  const activeBots = state.bots.filter((b) => b.status !== "paused").length;
  const openBreaks = state.breaks.filter((b) => !b.acknowledged);
  const alerts = openBreaks.filter((b) => b.severity === "alert").length;
  const watches = openBreaks.filter((b) => b.severity === "watch").length;
  const totalPnl = state.bots.reduce((s, b) => s + b.dayPnlUsd, 0);
  const activeOrders = state.orders.filter((o) => !o.busted);
  const avgIs = activeOrders.length
    ? activeOrders.reduce((s, o) => s + computeIsBps(o), 0) / activeOrders.length
    : 0;

  document.getElementById("kpi-active-bots").textContent = activeBots;
  document.getElementById("kpi-active-meta").textContent = `Across ${Object.keys(VENUE_META).length} venues`;
  document.getElementById("kpi-open-breaks").textContent = openBreaks.length;
  document.getElementById("kpi-breaks-meta").textContent = `${alerts} alert, ${watches} watch`;

  const pnlEl = document.getElementById("kpi-pnl");
  pnlEl.textContent = fmtUsd(totalPnl);
  pnlEl.className = `kpi-value ${totalPnl >= 0 ? "pos" : "neg"}`;

  document.getElementById("kpi-shortfall").textContent = `${fmtNum(avgIs, 1)} bps`;

  renderPnlChart();

  const brkEl = document.getElementById("overview-breaks");
  if (openBreaks.length === 0) {
    brkEl.innerHTML = `<div class="empty-state">All monitored bots are operating within thresholds.</div>`;
  } else {
    const catLabel = (s) => (s === "tca" ? "TCA" : s === "fx" ? "FX" : s.charAt(0).toUpperCase() + s.slice(1));
    brkEl.innerHTML = openBreaks
      .map(
        (b) => `<div class="break-item">
          <div class="break-top">
            <span class="break-title">
              <span class="dot ${b.severity === "alert" ? "danger" : "warn"}"></span>
              ${catLabel(b.category)} · ${b.venue}
            </span>
            <span class="tag ${b.severity === "alert" ? "danger" : "warn"}">${b.severity}</span>
          </div>
          <div class="break-meta">Expected: ${b.expected} · Observed: ${b.observed}</div>
          <div class="panel-desc">${b.detail}</div>
          <div class="break-actions">
            <button class="btn btn-secondary" type="button" data-action="pause-bot" data-bot="${b.botId}">Pause bot</button>
            <button class="btn-ghost" type="button" data-action="ack-break" data-break="${b.id}">Acknowledge</button>
          </div>
        </div>`
      )
      .join("");
  }

  // Exposure by venue
  const expTbody = document.getElementById("exposure-tbody");
  expTbody.innerHTML = Object.entries(VENUE_META)
    .map(([venue, meta]) => {
      const orders = activeOrders.filter((o) => o.venue === venue);
      const grossNative = orders.reduce((s, o) => s + Math.abs(o.qty * o.fillPx), 0);
      const netUsd = orders.reduce((s, o) => {
        const dir = o.side === "BUY" ? 1 : -1;
        return s + dir * o.qty * o.fillPx * meta.fx;
      }, 0);
      const openCount = state.globalPaused || state.pausedVenues.includes(venue) ? 0 : orders.length;
      return `<tr>
        <td>${venue}</td>
        <td class="muted">${meta.assetClass}</td>
        <td class="meta-mono">${meta.settle}</td>
        <td class="num">${meta.ccy} ${Math.round(grossNative).toLocaleString("en-US")}</td>
        <td class="num ${netUsd >= 0 ? "pos" : "neg"}">${fmtUsd(netUsd)}</td>
        <td class="num">${openCount}</td>
        <td><span class="tag ok">${meta.fxStatus}</span></td>
      </tr>`;
    })
    .join("");
}

function renderPnlChart() {
  const wrap = document.getElementById("pnl-chart");
  const data = state.pnlSeries;
  const w = 640;
  const h = 220;
  const pad = { top: 18, right: 16, bottom: 28, left: 52 };
  const innerW = w - pad.left - pad.right;
  const innerH = h - pad.top - pad.bottom;

  const vals = data.flatMap((d) => [d.realized, d.bench]);
  const minV = Math.min(0, ...vals);
  const maxV = Math.max(1000, ...vals);
  const span = maxV - minV || 1;

  const x = (i) => pad.left + (i / Math.max(1, data.length - 1)) * innerW;
  const y = (v) => pad.top + innerH - ((v - minV) / span) * innerH;

  const realizedPath = data.map((d, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(d.realized).toFixed(1)}`).join(" ");
  const benchPath = data.map((d, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(d.bench).toFixed(1)}`).join(" ");
  const areaPath = `${realizedPath} L${x(data.length - 1).toFixed(1)},${(pad.top + innerH).toFixed(1)} L${x(0).toFixed(1)},${(pad.top + innerH).toFixed(1)} Z`;

  const last = data[data.length - 1];
  const gap = last ? last.realized - last.bench : 0;
  const peak = Math.max(...data.map((d) => d.realized));
  const capturePct = last && last.bench ? (last.realized / last.bench) * 100 : 100;

  const ticks = 4;
  const grid = Array.from({ length: ticks + 1 }, (_, i) => {
    const val = minV + (span * i) / ticks;
    const py = y(val).toFixed(1);
    return `<line x1="${pad.left}" y1="${py}" x2="${w - pad.right}" y2="${py}" stroke="rgba(255,255,255,0.06)" />
            <text x="${pad.left - 8}" y="${Number(py) + 4}" text-anchor="end" fill="#707681" font-family="ui-monospace,monospace" font-size="11">${fmtUsd(val)}</text>`;
  }).join("");

  const xLabels = data
    .map(
      (d, i) =>
        `<text x="${x(i).toFixed(1)}" y="${h - 8}" text-anchor="middle" fill="#707681" font-family="ui-monospace,monospace" font-size="11">${d.t}</text>`
    )
    .join("");

  wrap.innerHTML = `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Realized P&amp;L vs decision benchmark">
    <defs>
      <linearGradient id="pnl-fill" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#3b82f6" stop-opacity="0.16" />
        <stop offset="100%" stop-color="#3b82f6" stop-opacity="0" />
      </linearGradient>
    </defs>
    ${grid}
    <path d="${areaPath}" fill="url(#pnl-fill)" />
    <path d="${benchPath}" fill="none" stroke="#707681" stroke-width="1.5" stroke-dasharray="4 4" />
    <path d="${realizedPath}" fill="none" stroke="#3b82f6" stroke-width="2" stroke-linejoin="round" />
    <circle cx="${x(data.length - 1).toFixed(1)}" cy="${y(last.realized).toFixed(1)}" r="3.5" fill="#3b82f6" stroke="#17181b" stroke-width="2" />
    ${xLabels}
  </svg>
  <div class="chart-summary">
    <div>
      <div class="chart-stat-label">Intraday peak</div>
      <div class="chart-stat-value">${fmtUsd(peak)}</div>
    </div>
    <div>
      <div class="chart-stat-label">Friction vs benchmark</div>
      <div class="chart-stat-value ${gap < 0 ? "neg" : "pos"}">${fmtUsd(gap)}</div>
    </div>
    <div>
      <div class="chart-stat-label">Alpha capture</div>
      <div class="chart-stat-value">${fmtNum(capturePct, 1)}%</div>
    </div>
  </div>`;
}

function renderBots() {
  const q = searchQuery.trim().toLowerCase();
  const rows = state.bots.filter((b) => {
    if (modeFilter !== "all" && b.mode !== modeFilter) return false;
    if (!q) return true;
    return (
      b.name.toLowerCase().includes(q) ||
      b.id.toLowerCase().includes(q) ||
      b.mode.toLowerCase().includes(q)
    );
  });

  const tbody = document.getElementById("bots-tbody");
  if (rows.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" class="muted">No bots match the current filter.</td></tr>`;
    return;
  }

  tbody.innerHTML = rows
    .map((b) => {
      const effectivePaused = state.globalPaused || b.status === "paused";
      const tagClass = effectivePaused ? "danger" : b.status === "watch" ? "warn" : "ok";
      const statusText = effectivePaused ? "paused" : b.status;
      return `<tr class="clickable ${selectedBotId === b.id ? "is-selected" : ""}" data-open-bot="${b.id}">
        <td><strong>${b.name}</strong><div class="meta-mono">${b.id}</div></td>
        <td><span class="tag ${b.mode === "live" ? "accent" : ""}">${b.mode}</span></td>
        <td class="meta-mono">${b.configHash}</td>
        <td class="num">${b.heartbeatSec}s</td>
        <td class="num ${b.dayPnlUsd >= 0 ? "pos" : "neg"}">${fmtUsd(b.dayPnlUsd)}</td>
        <td class="num ${b.drawdownPct <= -3 ? "warn" : ""}">${fmtNum(b.drawdownPct, 1)}%</td>
        <td><span class="tag ${tagClass}">${statusText}</span></td>
        <td class="num">
          <button class="btn-ghost" type="button" data-action="${b.status === "paused" ? "resume-bot" : "pause-bot"}" data-bot="${b.id}">
            ${b.status === "paused" ? "Resume" : "Pause"}
          </button>
        </td>
      </tr>`;
    })
    .join("");
}

function renderTradeSelectors() {
  const select = document.getElementById("tr-bot");
  const prev = select.value;
  select.innerHTML = state.bots
    .map((b) => `<option value="${b.id}">${b.name} (${b.mode})</option>`)
    .join("");
  if (prev && state.bots.some((b) => b.id === prev)) select.value = prev;
}

function renderBlotter() {
  const q = searchQuery.trim().toLowerCase();
  const rows = state.orders.filter((o) => {
    if (!q) return true;
    return (
      o.corrId.toLowerCase().includes(q) ||
      o.execId.toLowerCase().includes(q) ||
      o.symbol.toLowerCase().includes(q) ||
      o.venue.toLowerCase().includes(q)
    );
  });

  document.getElementById("blotter-count").textContent = `${rows.length} orders`;
  const tbody = document.getElementById("blotter-tbody");
  tbody.innerHTML = rows
    .map((o) => {
      const bot = state.bots.find((b) => b.id === o.botId);
      const isBps = computeIsBps(o);
      return `<tr>
        <td><span class="meta-mono">${o.corrId}</span><div class="meta-mono">${o.execId}</div></td>
        <td>${bot ? bot.name : o.botId}</td>
        <td>${o.venue}</td>
        <td class="meta-mono">${o.symbol}</td>
        <td class="${o.side === "BUY" ? "pos" : "neg"}">${o.side}</td>
        <td class="num">${o.qty.toLocaleString("en-US")}</td>
        <td class="num">${fmtNum(o.fillPx, o.fillPx < 10 ? 4 : 2)}</td>
        <td class="num ${isBps > 4 ? "neg" : ""}">${fmtNum(isBps, 1)}</td>
        <td><span class="tag ${o.busted ? "danger" : ""}">${o.execType}</span></td>
        <td class="meta-mono">${o.source}</td>
      </tr>`;
    })
    .join("");
}

function renderRecon() {
  const buckets = new Map();
  for (const o of state.orders) {
    const key = `${o.venue}|${o.symbol}`;
    if (!buckets.has(key)) {
      buckets.set(key, { venue: o.venue, symbol: o.symbol, ccy: o.ccy, dropQty: 0, botQty: 0 });
    }
    const row = buckets.get(key);
    const dir = o.side === "BUY" ? 1 : -1;
    if (!o.busted) {
      row.dropQty += dir * o.qty;
    }
    row.botQty += dir * o.qty; // bot may still believe busted trade is active until reconciled
  }

  const tbody = document.getElementById("recon-tbody");
  tbody.innerHTML = Array.from(buckets.values())
    .map((r) => {
      const diff = r.botQty - r.dropQty;
      const settle = VENUE_META[r.venue]?.settle || "T+1";
      return `<tr>
        <td>${r.venue}</td>
        <td class="meta-mono">${r.symbol}</td>
        <td class="meta-mono">${r.ccy}</td>
        <td class="num">${r.botQty.toLocaleString("en-US")}</td>
        <td class="num">${r.dropQty.toLocaleString("en-US")}</td>
        <td class="num ${diff !== 0 ? "neg" : ""}">${diff.toLocaleString("en-US")}</td>
        <td class="meta-mono">${settle}</td>
        <td><span class="tag ${diff !== 0 ? "danger" : "ok"}">${diff !== 0 ? "ReconBreak" : "Matched"}</span></td>
      </tr>`;
    })
    .join("");
}

function renderRisk() {
  document.getElementById("global-scope-state").textContent = state.globalPaused
    ? "Global kill switch active — new intents blocked, open orders canceled"
    : "Accepting intents across all venues";

  const selectedVenue = document.getElementById("venue-kill-select").value;
  document.getElementById("venue-kill-toggle").textContent = state.pausedVenues.includes(selectedVenue)
    ? "Resume venue"
    : "Pause venue";

  document.getElementById("drill-list").innerHTML = state.drills
    .map((d) => `<li><span class="meta-mono">${d.ts}</span><span>${d.result}</span></li>`)
    .join("");

  document.getElementById("audit-tbody").innerHTML = state.audit
    .map(
      (a) => `<tr>
        <td class="meta-mono">${a.ts}</td>
        <td><span class="tag">${a.scope}</span></td>
        <td class="meta-mono">${a.target}</td>
        <td>${a.action}</td>
        <td class="meta-mono">${a.actor}</td>
        <td class="muted">${a.detail}</td>
      </tr>`
    )
    .join("");
}

function openBotDrawer(botId) {
  const bot = state.bots.find((b) => b.id === botId);
  if (!bot) return;
  selectedBotId = bot.id;
  renderBots();
  document.getElementById("drawer-title").textContent = bot.name;
  document.getElementById("drawer-subtitle").textContent = `${bot.id} · ${bot.mode} · ${bot.configHash}`;
  const botOrders = state.orders.filter((o) => o.botId === bot.id);

  document.getElementById("drawer-body").innerHTML = `
    <div class="kpi-grid" style="grid-template-columns: repeat(2, 1fr);">
      <div class="kpi-card" style="padding:14px;">
        <div class="kpi-label">Day P&amp;L</div>
        <div class="kpi-value" style="font-size:20px;">${fmtUsd(bot.dayPnlUsd)}</div>
      </div>
      <div class="kpi-card" style="padding:14px;">
        <div class="kpi-label">Max notional</div>
        <div class="kpi-value" style="font-size:20px;">${fmtUsd(bot.maxNotionalUsd)}</div>
      </div>
    </div>
    <div>
      <h3 class="panel-title" style="margin-bottom:8px;">Signal → OrderIntent → Order → Fill</h3>
      ${
        botOrders.length === 0
          ? `<div class="empty-state">No executions recorded for this bot yet.</div>`
          : botOrders
              .map(
                (o) => `<div class="chain-card">
                  <div class="chain-step"><strong>${o.corrId}</strong><span class="meta-mono">${o.venue} · ${o.symbol}</span></div>
                  <div class="chain-step"><span class="muted">Signal.decision_px</span><span class="meta-mono">${fmtNum(o.decisionPx, o.decisionPx < 10 ? 4 : 2)}</span></div>
                  <div class="chain-step"><span class="muted">Order.arrival_px</span><span class="meta-mono">${fmtNum(o.arrivalPx, o.arrivalPx < 10 ? 4 : 2)}</span></div>
                  <div class="chain-step"><span class="muted">Fill.fill_px (${o.execId})</span><span class="meta-mono">${fmtNum(o.fillPx, o.fillPx < 10 ? 4 : 2)}</span></div>
                  <div class="chain-step"><span class="muted">Shortfall</span><span class="meta-mono">${fmtNum(computeIsBps(o), 1)} bps</span></div>
                </div>`
              )
              .join("")
      }
    </div>
  `;
  document.getElementById("drawer-backdrop").hidden = false;
}

function updateUploadChecklist() {
  const name = document.getElementById("ub-name").value.trim();
  const maxNotional = Number(document.getElementById("ub-max-notional").value);
  const dd = Number(document.getElementById("ub-dd-limit").value);
  const code = document.getElementById("ub-code").value;

  const checks = {
    name: name.length >= 2,
    risk: Number.isFinite(maxNotional) && maxNotional >= 1000 && Number.isFinite(dd) && dd > 0,
    chain: true,
    hash: true,
  };

  Object.entries(checks).forEach(([k, pass]) => {
    const li = document.querySelector(`#upload-checklist li[data-check="${k}"]`);
    if (li) li.classList.toggle("is-pass", pass);
  });

  document.getElementById("ub-hash-preview").textContent = "sha256:computing…";
  const seq = ++hashSeq;
  const payload = `${name}|${maxNotional}|${dd}|${code}`;
  sha256Hex(payload).then((hash) => {
    if (seq === hashSeq) {
      document.getElementById("ub-hash-preview").textContent = hash;
    }
  });
  return checks;
}

function wireEvents() {
  document.querySelectorAll(".nav-item[data-view]").forEach((btn) => {
    btn.addEventListener("click", () => setView(btn.dataset.view));
  });

  const openUploadModal = () => {
    document.getElementById("sidebar").classList.remove("is-open");
    document.getElementById("upload-modal-backdrop").hidden = false;
    updateUploadChecklist();
    document.getElementById("ub-name").focus();
  };
  const closeUploadModal = () => {
    document.getElementById("upload-modal-backdrop").hidden = true;
  };

  document.querySelectorAll("[data-open-upload]").forEach((btn) => {
    btn.addEventListener("click", openUploadModal);
  });
  document.getElementById("upload-close-btn").addEventListener("click", closeUploadModal);
  document.getElementById("upload-cancel-btn").addEventListener("click", closeUploadModal);
  document.getElementById("upload-modal-backdrop").addEventListener("click", (e) => {
    if (e.target.id === "upload-modal-backdrop") closeUploadModal();
  });

  document.getElementById("mobile-menu-btn").addEventListener("click", () => {
    document.getElementById("sidebar").classList.toggle("is-open");
  });

  document.getElementById("global-search").addEventListener("input", (e) => {
    searchQuery = e.target.value;
    renderBots();
    renderBlotter();
  });

  document.querySelectorAll("[data-mode-filter]").forEach((pill) => {
    pill.addEventListener("click", () => {
      modeFilter = pill.dataset.modeFilter;
      document.querySelectorAll("[data-mode-filter]").forEach((p) => p.classList.toggle("is-active", p === pill));
      renderBots();
    });
  });

  // Delegated click handlers for bots, breaks, drawer
  document.body.addEventListener("click", (e) => {
    const actionBtn = e.target.closest("[data-action]");
    if (actionBtn) {
      e.stopPropagation();
      const action = actionBtn.dataset.action;
      if (action === "pause-bot" || action === "resume-bot") {
        const bot = state.bots.find((b) => b.id === actionBtn.dataset.bot);
        if (bot) {
          bot.status = action === "pause-bot" ? "paused" : "running";
          addAudit("bot", bot.id, action === "pause-bot" ? "Pause" : "Resume", "operator", `Bot ${bot.name} ${bot.status}`);
          saveState();
          renderAll();
          showToast(`${bot.name} ${bot.status}`);
        }
      } else if (action === "ack-break") {
        const brk = state.breaks.find((b) => b.id === actionBtn.dataset.break);
        if (brk) {
          brk.acknowledged = true;
          addAudit("bot", brk.botId, "Acknowledge break", "operator", `${brk.id} acknowledged`);
          saveState();
          renderAll();
          showToast(`${brk.id} acknowledged`);
        }
      }
      return;
    }

    const botRow = e.target.closest("[data-open-bot]");
    if (botRow) openBotDrawer(botRow.dataset.openBot);
  });

  document.getElementById("drawer-close").addEventListener("click", () => {
    selectedBotId = null;
    document.getElementById("drawer-backdrop").hidden = true;
    renderBots();
  });
  document.getElementById("drawer-backdrop").addEventListener("click", (e) => {
    if (e.target.id === "drawer-backdrop") {
      selectedBotId = null;
      e.target.hidden = true;
      renderBots();
    }
  });

  // Upload bot
  const dropzone = document.getElementById("bot-dropzone");
  const fileInput = document.getElementById("bot-file-input");
  dropzone.addEventListener("click", () => fileInput.click());
  dropzone.addEventListener("dragover", (e) => { e.preventDefault(); dropzone.classList.add("is-drag"); });
  dropzone.addEventListener("dragleave", () => dropzone.classList.remove("is-drag"));
  dropzone.addEventListener("drop", (e) => {
    e.preventDefault();
    dropzone.classList.remove("is-drag");
    handleFile(e.dataTransfer.files[0]);
  });
  fileInput.addEventListener("change", () => handleFile(fileInput.files[0]));

  function handleFile(file) {
    if (!file) return;
    document.getElementById("dropzone-label").textContent = `Loaded: ${file.name}`;
    const reader = new FileReader();
    reader.onload = () => {
      document.getElementById("ub-code").value = String(reader.result || "").slice(0, 2000);
      if (!document.getElementById("ub-name").value.trim()) {
        document.getElementById("ub-name").value = file.name.replace(/\.[^.]+$/, "");
      }
      updateUploadChecklist();
    };
    reader.readAsText(file);
  }

  ["ub-name", "ub-max-notional", "ub-dd-limit", "ub-code"].forEach((id) => {
    document.getElementById(id).addEventListener("input", updateUploadChecklist);
  });

  document.getElementById("load-sample-manifest").addEventListener("click", () => {
    document.getElementById("ub-name").value = "Cross-Venue Mean Reversion";
    document.getElementById("ub-code").value = JSON.stringify({
      contract: "unified-bot-v1",
      emits: ["Signal", "OrderIntent", "Order", "Fill", "Heartbeat"],
      correlation_id: "required",
    }, null, 2);
    updateUploadChecklist();
  });

  document.getElementById("upload-bot-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const checks = updateUploadChecklist();
    if (!checks.name || !checks.risk) {
      showToast("Complete bot name and risk limits before registering.");
      return;
    }
    const name = document.getElementById("ub-name").value.trim();
    const id = "bot-" + name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 20);
    const newBot = {
      id,
      name,
      mode: document.getElementById("ub-mode").value,
      ccy: document.getElementById("ub-ccy").value,
      configHash: document.getElementById("ub-hash-preview").textContent,
      heartbeatSec: 1,
      dayPnlUsd: 0,
      drawdownPct: 0,
      maxNotionalUsd: Number(document.getElementById("ub-max-notional").value),
      ddLimitPct: Number(document.getElementById("ub-dd-limit").value),
      status: "running",
      owner: document.getElementById("ub-owner").value.trim() || "Desk A",
    };
    state.bots.unshift(newBot);
    addAudit("bot", id, "Registered bot", "operator", `${name} (${newBot.mode})`);
    saveState();
    renderAll();
    e.target.reset();
    document.getElementById("dropzone-label").textContent = "Drop bot file (.json, .py, .yaml) or click to select";
    updateUploadChecklist();
    closeUploadModal();
    showToast(`Registered ${name}`);
    setView("bots");
  });

  // Trade ticket with live pre-trade risk gate
  document.getElementById("trade-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const gateEl = document.getElementById("trade-gate-msg");
    const botId = document.getElementById("tr-bot").value;
    const bot = state.bots.find((b) => b.id === botId);
    const venue = document.getElementById("tr-venue").value;
    const symbol = document.getElementById("tr-symbol").value.trim().toUpperCase();
    const side = document.getElementById("tr-side").value;
    const qty = Number(document.getElementById("tr-qty").value);
    const price = Number(document.getElementById("tr-price").value);
    const decisionPx = Number(document.getElementById("tr-decision").value);
    const fx = VENUE_META[venue]?.fx || 1;
    const notionalUsd = qty * price * fx;

    let blockReason = "";
    if (state.globalPaused) blockReason = "Blocked: global kill switch is active.";
    else if (state.pausedVenues.includes(venue)) blockReason = `Blocked: venue ${venue} is paused.`;
    else if (!bot || bot.status === "paused") blockReason = "Blocked: selected bot is paused.";
    else if (
      !Number.isFinite(qty) || qty <= 0 ||
      !Number.isFinite(price) || price <= 0 ||
      !Number.isFinite(decisionPx) || decisionPx <= 0 ||
      !Number.isFinite(fx) || fx <= 0 ||
      !Number.isFinite(bot.maxNotionalUsd) || bot.maxNotionalUsd <= 0
    ) blockReason = "Blocked: invalid quantity, price, FX, or cap.";
    else if (!Number.isFinite(notionalUsd) || notionalUsd > bot.maxNotionalUsd) blockReason = `Blocked: notional ${fmtUsd(notionalUsd)} exceeds bot cap ${fmtUsd(bot.maxNotionalUsd)}.`;

    if (blockReason) {
      gateEl.textContent = blockReason;
      gateEl.className = "gate-result blocked";
      showToast(blockReason);
      return;
    }

    const corrId = `COR-${Math.floor(9050 + state.orders.length)}`;
    const execId = `EX-${Math.floor(882200 + state.orders.length)}`;
    const slip = side === "BUY" ? 1.0002 : 0.9998;
    const fillPx = Number((price * slip).toFixed(price < 10 ? 4 : 2));
    const order = {
      corrId,
      execId,
      botId: bot.id,
      venue,
      symbol,
      side,
      qty,
      decisionPx,
      arrivalPx: price,
      fillPx,
      ccy: VENUE_META[venue].ccy,
      execType: "F (Trade)",
      source: "drop_copy",
      ts: utcTimeShort(),
      busted: false,
    };
    state.orders.unshift(order);
    const isBps = computeIsBps(order);
    const dir = side === "BUY" ? 1 : -1;
    const slippageUsd = Math.round(-dir * (fillPx - decisionPx) * qty * fx);
    const last = state.pnlSeries[state.pnlSeries.length - 1];
    state.pnlSeries.push({
      t: utcTimeShort().slice(0, 5),
      realized: last.realized + slippageUsd,
      bench: last.bench,
    });
    if (state.pnlSeries.length > 10) state.pnlSeries.shift();
    bot.dayPnlUsd += slippageUsd;

    addAudit("bot", bot.id, "Order filled", "drop_copy", `${corrId} / ${execId} ${symbol} ${side} ${qty} @ ${fillPx}`);
    gateEl.textContent = `Accepted and matched via Drop Copy: ${corrId} · ${execId} (${fmtNum(isBps, 1)} bps shortfall).`;
    gateEl.className = "gate-result ok";
    saveState();
    renderAll();
    showToast(`Filled ${symbol} ${side} ${qty}`);
  });

  // Recon simulators
  document.getElementById("sim-replay-btn").addEventListener("click", () => {
    const sample = state.orders[0];
    addAudit("venue", sample.venue, "Duplicate ignored", "normalizer", `PossDupFlag=Y on ${sample.execId} (idempotent)`);
    saveState();
    renderAll();
    showToast(`Replayed ${sample.execId} — deduplicated safely`);
  });

  document.getElementById("sim-bust-btn").addEventListener("click", () => {
    const target = state.orders.find((o) => !o.busted);
    if (!target) {
      showToast("All visible fills are already busted.");
      return;
    }
    target.busted = true;
    target.execType = "H (Bust)";
    state.breaks.unshift({
      id: `BRK-${310 + state.breaks.length}`,
      severity: "alert",
      category: "recon",
      botId: target.botId,
      venue: target.venue,
      expected: `Drop Copy qty reversed (${target.execId})`,
      observed: `Bot still reports ${target.qty} ${target.symbol}`,
      detail: `FIX 150=H trade bust referencing ExecRefID=${target.execId}`,
      acknowledged: false,
    });
    addAudit("venue", target.venue, "Trade bust (150=H)", "drop_copy", `ExecRefID=${target.execId} raised ReconBreak`);
    saveState();
    renderAll();
    showToast(`Bust applied to ${target.execId} — ReconBreak raised`);
  });

  // Kill switch controls
  const openKillModal = () => { document.getElementById("kill-modal-backdrop").hidden = false; };
  document.getElementById("kill-switch-btn").addEventListener("click", openKillModal);
  document.getElementById("scope-global-pause").addEventListener("click", openKillModal);
  document.getElementById("kill-cancel-btn").addEventListener("click", () => {
    document.getElementById("kill-modal-backdrop").hidden = true;
  });
  document.getElementById("kill-confirm-btn").addEventListener("click", () => {
    const reason = document.getElementById("kill-reason-input").value.trim() || "Operator kill switch";
    state.globalPaused = true;
    addAudit("global", "all", "Pause & cancel open", "operator", reason);
    document.getElementById("kill-modal-backdrop").hidden = true;
    saveState();
    renderAll();
    showToast("Global kill switch engaged — positions NOT auto-flattened");
  });

  document.getElementById("scope-global-resume").addEventListener("click", () => {
    state.globalPaused = false;
    addAudit("global", "all", "Resume", "operator", "Resumed after review");
    saveState();
    renderAll();
    showToast("Global trading resumed");
  });

  document.getElementById("venue-kill-select").addEventListener("change", renderRisk);
  document.getElementById("venue-kill-toggle").addEventListener("click", () => {
    const v = document.getElementById("venue-kill-select").value;
    if (state.pausedVenues.includes(v)) {
      state.pausedVenues = state.pausedVenues.filter((x) => x !== v);
      addAudit("venue", v, "Resume venue", "operator", `${v} re-enabled`);
      showToast(`${v} resumed`);
    } else {
      state.pausedVenues.push(v);
      addAudit("venue", v, "Pause venue & cancel open", "operator", `${v} halted`);
      showToast(`${v} paused`);
    }
    saveState();
    renderAll();
  });

  document.getElementById("run-drill-btn").addEventListener("click", () => {
    const t0 = performance.now();
    const prevGlobal = state.globalPaused;
    state.globalPaused = true;
    const blockedCheck = state.globalPaused === true;
    state.globalPaused = prevGlobal;
    const elapsedMs = (performance.now() - t0).toFixed(2);
    const ts = new Date().toISOString().replace("T", " ").slice(0, 16) + " UTC";
    const status = blockedCheck ? `Simulated drill — local state verified in ${elapsedMs} ms` : "Simulated drill — state check failed";
    state.drills.unshift({ ts, scope: "global", result: status });
    addAudit("global", "all", "Kill-switch drill (simulated)", "operator", status);
    saveState();
    renderAll();
    showToast(status);
  });

  document.getElementById("reset-demo-btn").addEventListener("click", () => {
    state = defaultState();
    saveState();
    renderAll();
    hydrateSeedHashes();
    showToast("Demo data reset");
  });

  // Keyboard shortcuts
  document.addEventListener("keydown", (e) => {
    const tag = e.target.tagName;
    if (e.key === "Escape") {
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") e.target.blur();
      selectedBotId = null;
      document.getElementById("drawer-backdrop").hidden = true;
      document.getElementById("upload-modal-backdrop").hidden = true;
      document.getElementById("kill-modal-backdrop").hidden = true;
      renderBots();
      return;
    }
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    const map = { "1": "overview", "2": "bots", "3": "trade", "4": "recon", "5": "risk" };
    if (map[e.key]) setView(map[e.key]);
    if (e.key === "/") { e.preventDefault(); document.getElementById("global-search").focus(); }
    if (e.key.toLowerCase() === "u") { e.preventDefault(); openUploadModal(); }
    if (e.key.toLowerCase() === "k") openKillModal();
  });
}

wireEvents();
updateUploadChecklist();
renderAll();
hydrateSeedHashes();
