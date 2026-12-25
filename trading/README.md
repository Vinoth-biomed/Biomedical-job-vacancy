# AI Trading Intelligence

Separate prototype app inside the existing Biomedical-job-vacancy repository. All files are isolated under `trading/`; existing job-portal files are not modified.

## Open
Visit the repository's GitHub Pages site at `/trading/` after Pages deployment is configured.

## Current capabilities
- Dashboard navigation: Overview, Intraday, Stocks, Options, Backtesting, Portfolio, Risk Manager, Alerts
- NSE/BSE intraday workspace
- Separate NIFTY, BANK NIFTY and SENSEX options workspace
- Responsive dark interface
- Explicit disconnected-data state; no fabricated prices or trade signals

## Not yet connected
No market-data API, Supabase project, authentication, backtesting engine or broker integration is configured yet. Add only authorized market data. Use paper trading and validate strategies before considering real orders. This software does not guarantee profits and is not investment advice.
