
require('dotenv').config();

const YAHOO_BASE = 'https://query1.finance.yahoo.com/v8/finance/chart/';

const STOCK_PROVIDERS = {
  IDX: 'yahoo',
  TSE: 'yahoo',
  HKEX: 'yahoo',
  NYSE: 'alphavantage',
  NASDAQ: 'alphavantage',
  LSE: 'alphavantage',
  SSE: 'alphavantage'
};

const PERIOD_CONFIG = {
  '1D': { yahooRange: '1d', yahooInterval: '5m', avFunction: 'TIME_SERIES_INTRADAY', avInterval: '5min' },
  '1W': { yahooRange: '5d', yahooInterval: '15m', avFunction: 'TIME_SERIES_INTRADAY', avInterval: '15min' },
  '1M': { yahooRange: '1mo', yahooInterval: '1d', avFunction: 'TIME_SERIES_DAILY' },
  '3M': { yahooRange: '3mo', yahooInterval: '1d', avFunction: 'TIME_SERIES_DAILY' },
  '6M': { yahooRange: '6mo', yahooInterval: '1d', avFunction: 'TIME_SERIES_DAILY' },
  '1Y': { yahooRange: '1y', yahooInterval: '1d', avFunction: 'TIME_SERIES_DAILY' },
  '5Y': { yahooRange: '5y', yahooInterval: '1wk', avFunction: 'TIME_SERIES_WEEKLY' },
  'ALL': { yahooRange: 'max', yahooInterval: '1mo', avFunction: 'TIME_SERIES_MONTHLY' }
};

const YAHOO_SYMBOLS = {
  BBCA: 'BBCA.JK',
  BBRI: 'BBRI.JK',
  '7203': '7203.T',
  '6758': '6758.T',
  '0700': '0700.HK',
  '9988': '9988.HK'
};

const ALPHA_SYMBOLS = {
  HSBA: 'HSBA.LON',
  AZN: 'AZN.LON',
  '600519': '600519.SHH',
  '601318': '601318.SHH'
};

function getYahooSymbol(ticker) {
  return YAHOO_SYMBOLS[ticker] || ticker;
}

function getAlphaSymbol(ticker) {
  return ALPHA_SYMBOLS[ticker] || ticker;
}

async function fetchYahoo(ticker, period) {
  const config = PERIOD_CONFIG[period];
  const symbol = getYahooSymbol(ticker);

  const url = new URL(
    encodeURIComponent(symbol),
    YAHOO_BASE
  );

  url.searchParams.set('range', config.yahooRange);
  url.searchParams.set('interval', config.yahooInterval);

  const response = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0' }
  });

  if (!response.ok) {
    throw new Error(`Yahoo Finance HTTP ${response.status}`);
  }

  const json = await response.json();
  const result = json.chart?.result?.[0];

  if (!result) {
    throw new Error(json.chart?.error?.description || 'Data Yahoo Finance tidak tersedia.');
  }

  const timestamps = result.timestamp || [];
  const quotes = result.indicators?.quote?.[0];

  if (!quotes) {
    throw new Error('Data harga Yahoo Finance kosong.');
  }

  const points = timestamps.map((timestamp, i) => ({
    datetime: new Date(timestamp * 1000).toISOString().replace('T', ' ').slice(0, 19),
    open: quotes.open?.[i],
    high: quotes.high?.[i],
    low: quotes.low?.[i],
    close: quotes.close?.[i],
    volume: quotes.volume?.[i] || 0
  })).filter(p =>
    [p.open, p.high, p.low, p.close].every(Number.isFinite)
  );

  return {
    ok: true,
    source: 'Yahoo Finance (unofficial endpoint)',
    symbol: result.meta.symbol,
    exchange: result.meta.exchangeName,
    currency: result.meta.currency,
    interval: config.yahooInterval,
    fetchedAt: new Date().toISOString(),
    points
  };
}

async function fetchAlphaVantage(ticker, period) {
  const config = PERIOD_CONFIG[period];
  const apiKey = process.env.ALPHAVANTAGE_API_KEY;

  if (!apiKey || apiKey === 'your_alphavantage_api_key_here') {
    throw new Error('ALPHAVANTAGE_API_KEY belum dikonfigurasi.');
  }

  const url = new URL('https://www.alphavantage.co/query');
  url.searchParams.set('function', config.avFunction);
  url.searchParams.set('symbol', getAlphaSymbol(ticker));
  url.searchParams.set('apikey', apiKey);

  if (config.avInterval) {
    url.searchParams.set('interval', config.avInterval);
    url.searchParams.set('outputsize', 'full');
  }

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Alpha Vantage HTTP ${response.status}`);
  }

  const json = await response.json();

  if (json.Note || json.Information || json['Error Message']) {
    throw new Error(json.Note || json.Information || json['Error Message']);
  }

  const seriesKey = Object.keys(json).find(key =>
    key.startsWith('Time Series')
  );

  if (!seriesKey) {
    throw new Error('Alpha Vantage tidak mengembalikan data harga.');
  }

  const points = Object.entries(json[seriesKey]).map(([datetime, row]) => ({
    datetime,
    open: Number(row['1. open']),
    high: Number(row['2. high']),
    low: Number(row['3. low']),
    close: Number(row['4. close']),
    volume: Number(row['5. volume'] || 0)
  })).filter(p =>
    [p.open, p.high, p.low, p.close].every(Number.isFinite)
  ).sort((a, b) => new Date(a.datetime) - new Date(b.datetime));

  return {
    ok: true,
    source: 'Alpha Vantage',
    symbol: getAlphaSymbol(ticker),
    interval: config.avInterval || config.avFunction,
    fetchedAt: new Date().toISOString(),
    points
  };
}

async function getMarketHistory(ticker, exchange, period = '1M') {
  const normalizedTicker = String(ticker || '').toUpperCase();
  const normalizedExchange = String(exchange || '').toUpperCase();
  const normalizedPeriod = String(period || '1M').toUpperCase();

  if (!PERIOD_CONFIG[normalizedPeriod]) {
    throw new Error('Periode grafik tidak valid.');
  }

  const provider = STOCK_PROVIDERS[normalizedExchange];

  if (!provider) {
    throw new Error('Bursa saham tidak didukung.');
  }

  const result = provider === 'yahoo'
    ? await fetchYahoo(normalizedTicker, normalizedPeriod)
    : await fetchAlphaVantage(normalizedTicker, normalizedPeriod);

  if (!result.points.length) {
    throw new Error('Tidak ada data historis untuk saham ini.');
  }

  return {
    ...result,
    ticker: normalizedTicker,
    exchangeCode: normalizedExchange,
    period: normalizedPeriod
  };
}

module.exports = { getMarketHistory };
