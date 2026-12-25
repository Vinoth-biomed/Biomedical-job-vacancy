# BioMed TradeAI

A separate trading research workspace isolated under `trading/` in the Biomedical-job-vacancy repository. The existing job-vacancy application is not modified by this workspace.

## Current front-end modules
- Home dashboard and navigation
- Intraday trade planner and risk/reward calculator
- NSE/BSE stock watchlist and research workspace
- NIFTY, BANKNIFTY and SENSEX options-chain layout (requires authorized derivatives data)
- CSV historical-data backtesting using EMA 9/21 crossover, configured per-order brokerage, net P&L, return, trade count, win rate, profit factor and maximum drawdown
- Browser-local paper trade journal
- Position sizing / risk calculator
- Browser-local alert rules

## Data integrity
- Live NSE/BSE feed remains OFF. The interface must not display fabricated prices or pretend that sample values are live.
- Backtesting runs only on a CSV supplied by the user. Required column: `close`; optional date/time column. The current parser expects simple comma-separated rows and does not yet handle quoted CSV fields.
- Paper trades and alert rules are stored in the current browser's local storage. They do not sync across devices or users.
- The basic EMA test is educational and does not model taxes, slippage, corporate actions, liquidity, or survivorship bias.

## Remaining engineering work before production
1. Add a server-side backend and database (for example, Supabase) for accounts, persistent paper-trade journals, watchlists and alerts.
2. Add authentication, authorization, row-level security, input validation and audit logging.
3. Add a production-grade historical data import/normalization pipeline and expand strategy testing, fees, slippage, reports and export.
4. Add automated tests, accessibility checks, security review and deployment verification.
5. Connect a licensed market-data provider only after the user chooses a provider and supplies authorized credentials. This is intentionally not connected yet.

## Deployment
The app is intended to be served from the repository's GitHub Pages path `/trading/` once Pages deployment is configured and verified.

This is a research prototype, not investment advice, and it does not place broker orders or guarantee profits.


## Authentication and cloud sync (implemented)
- Email/password sign-up and sign-in are provided by Supabase Auth.
- The browser uses the project's public publishable key only; no service-role secret is shipped.
- A private `tradeai_user_state` row stores the signed-in user's browser paper-trade journal, watchlist and alert rules as JSON.
- Row Level Security restricts each state row to its owning authenticated user.
- State changes are synced to Supabase; a successful login restores the user's saved state on another browser.
- Email confirmation may be required depending on the project's Supabase Auth settings.

## Still not live / not production-certified
- Intraday and options quote streams, real-time candles, exchange top-20 movers and five-minute forecasts require a licensed, authenticated data provider. No live price or accuracy percentage is fabricated.
- The current scanner/backtest uses uploaded historical CSV data only.
- Paper trading is a manual simulation journal, not a broker-connected order simulator.
- Security review, browser/device testing, deployment verification and end-to-end acceptance tests remain required before production use.
