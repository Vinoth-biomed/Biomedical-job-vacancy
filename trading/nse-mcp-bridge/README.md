# BioMed TradeAI — NSE MCP bridge (starter)

This small Node.js service checks connectivity to the **official NSE MCP** endpoint and discovers the tools/schema it publishes.

## Why this first step
- NSE says its MCP cash-market data is free, requires no account/API key, and is delayed approximately 1–3 minutes.
- NSE describes the MCP data as information/learning use; it is not intended for real-time trading, investment advice, or commercial products.
- This bridge is therefore **read-only tool discovery only**. It does not create BUY/SELL signals, automated strategies, or redistribute exchange data.

## Run
```bash
npm install
npm start
```

Environment:
- `PORT` (optional; defaults to 8080)
- `NSE_MCP_URL` (optional; defaults to `https://mcp.nseindia.in/cmmkt/mcp`)

## Endpoints
- `GET /health` — service health and source limitations.
- `GET /api/nse/tools` — connects to the official NSE MCP endpoint and returns the currently published tool names and input schemas.

## Not yet connected
This is not a market-price feed and must not be labelled "live connected". NSE's MCP page describes approximately 1–3 minute delayed cash-market information, with no tick-by-tick or order-book data. SENSEX/BSE and options data are not assumed to be included.

Before adding any market-data display or analysis, confirm the exact NSE tool schemas and applicable data-use terms for the intended app. Do not scrape NSE pages or bypass exchange licensing.

Official references:
- https://www.nse.in/nse-mcp
- https://www.nse.in/static/market-data/nse-data-policy
