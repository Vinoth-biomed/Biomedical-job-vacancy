import express from "express";

const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "32kb" }));

const PORT = Number(process.env.PORT || 8080);
const YAHOO_BASE = "https://query1.finance.yahoo.com/v8/finance/chart";
const SYMBOLS = {
  NIFTY: "^NSEI",
  BANKNIFTY: "^NSEBANK",
  SENSEX: "^BSESN"
};
const cache = new Map();
const CACHE_MS = 25_000;

app.get("/health", (_req, res) => {
  res.json({
    ok: true,
    service: "BioMed TradeAI market-data bridge",
    provider: "Yahoo Finance chart endpoint (unofficial)",
    authenticationRequired: false,
    interval: "1m",
    mode: "delayed/unofficial snapshot polling; not a guaranteed real-time feed",
    tradingOrdersEnabled: false
  });
});

app.get("/api/market/candles", async (req, res) => {
  const key = String(req.query.symbol || "NIFTY").toUpperCase();
  const symbol = SYMBOLS[key];
  if (!symbol) return res.status(400).json({ ok: false, error: "Supported symbols: NIFTY, BANKNIFTY, SENSEX" });

  const cached = cache.get(key);
  if (cached && Date.now() - cached.at < CACHE_MS) {
    res.set("Cache-Control", "no-store");
    return res.json({ ...cached.data, cached: true });
  }

  const url = new URL(YAHOO_BASE + "/" + encodeURIComponent(symbol));
  url.searchParams.set("range", "1d");
  url.searchParams.set("interval", "1m");
  url.searchParams.set("includePrePost", "false");

  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; BioMedTradeAI/1.0)",
        "Accept": "application/json"
      },
      signal: AbortSignal.timeout(12_000)
    });
    if (!response.ok) throw new Error("Upstream HTTP " + response.status);
    const payload = await response.json();
    const result = payload?.chart?.result?.[0];
    if (!result?.timestamp?.length) {
      const upstreamError = payload?.chart?.error?.description || "No intraday candles returned for this symbol.";
      return res.status(502).json({ ok: false, error: upstreamError, symbol: key });
    }
    const q = result.indicators?.quote?.[0] || {};
    const candles = result.timestamp.map((time, i) => ({
      time,
      open: q.open?.[i] ?? null,
      high: q.high?.[i] ?? null,
      low: q.low?.[i] ?? null,
      close: q.close?.[i] ?? null,
      volume: q.volume?.[i] ?? null
    })).filter(c => [c.open,c.high,c.low,c.close].every(v => Number.isFinite(v)));

    const meta = result.meta || {};
    const data = {
      ok: true,
      symbol: key,
      yahooSymbol: symbol,
      currency: meta.currency || "INR",
      exchange: meta.fullExchangeName || meta.exchangeName || "Unknown",
      interval: "1m",
      provider: "Yahoo Finance (unofficial)",
      dataMode: "unofficial intraday snapshot; delay/availability not guaranteed",
      fetchedAt: new Date().toISOString(),
      marketPrice: meta.regularMarketPrice ?? candles.at(-1)?.close ?? null,
      previousClose: meta.chartPreviousClose ?? meta.previousClose ?? null,
      candles
    };
    cache.set(key, { at: Date.now(), data });
    res.set("Cache-Control", "no-store");
    return res.json(data);
  } catch (error) {
    return res.status(502).json({
      ok: false,
      symbol: key,
      error: "Market data provider did not return a usable response.",
      detail: process.env.NODE_ENV === "development" ? String(error?.message || error) : undefined
    });
  }
});

app.use((_req, res) => res.status(404).json({ ok: false, error: "Not found" }));

app.listen(PORT, "0.0.0.0", () => {
  console.log("BioMed TradeAI market-data bridge listening on " + PORT);
});
