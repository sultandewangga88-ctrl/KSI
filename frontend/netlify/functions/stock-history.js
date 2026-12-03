
const YAHOO_BASE =
  'https://query1.finance.yahoo.com/v8/finance/chart/';

const ALPHA_BASE =
  'https://www.alphavantage.co/query';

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
  '1D': {
    yahooRange: '1d',
    yahooInterval: '5m',
    avFunction: 'TIME_SERIES_INTRADAY',
    avInterval: '5min'
  },
  '1W': {
    yahooRange: '5d',
    yahooInterval: '15m',
    avFunction: 'TIME_SERIES_INTRADAY',
    avInterval: '15min'
  },
  '1M': {
    yahooRange: '1mo',
    yahooInterval: '1d',
    avFunction: 'TIME_SERIES_DAILY'
  },
  '3M': {
    yahooRange: '3mo',
    yahooInterval: '1d',
    avFunction: 'TIME_SERIES_DAILY'
  },
  '6M': {
    yahooRange: '6mo',
    yahooInterval: '1d',
    avFunction: 'TIME_SERIES_DAILY'
  },
  '1Y': {
    yahooRange: '1y',
    yahooInterval: '1d',
    avFunction: 'TIME_SERIES_DAILY'
  },
  '5Y': {
    yahooRange: '5y',
    yahooInterval: '1wk',
    avFunction: 'TIME_SERIES_WEEKLY'
  },
  'ALL': {
    yahooRange: 'max',
    yahooInterval: '1mo',
    avFunction: 'TIME_SERIES_MONTHLY'
  }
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

const cache = new Map();

function reply(statusCode, body, ttl = 0) {
  return {
    statusCode,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': ttl > 0
        ? `public, max-age=${ttl}`
        : 'no-store'
    },
    body: JSON.stringify(body)
  };
}

function normalizeTicker(ticker) {
  return String(ticker || '')
    .trim()
    .toUpperCase();
}

function getYahooSymbol(ticker) {
  if (ticker.includes('.')) return ticker;
  return YAHOO_SYMBOLS[ticker] || ticker;
}

function getAlphaSymbol(ticker) {
  if (ticker.includes('.')) return ticker;
  return ALPHA_SYMBOLS[ticker] || ticker;
}

function makePoint(date, price) {
  const numericPrice = Number(price);

  if (!Number.isFinite(numericPrice)) return null;

  const timestamp = /^\d{4}-\d{2}-\d{2}/.test(String(date))
    ? Math.floor(new Date(date).getTime() / 1000)
    : Number(date);

  if (!Number.isFinite(timestamp)) return null;

  return {
    time: timestamp,
    timestamp,
    date: new Date(timestamp * 1000).toISOString(),
    price: numericPrice,
    close: numericPrice,
    value: numericPrice
  };
}

async function fetchYahoo(ticker, period, exchange) {
  const config = PERIOD_CONFIG[period];
  const symbol = getYahooSymbol(ticker);

  const url = new URL(
    encodeURIComponent(symbol),
    YAHOO_BASE
  );

  url.searchParams.set('range', config.yahooRange);
  url.searchParams.set('interval', config.yahooInterval);
  url.searchParams.set('events', 'history');

  const response = await fetch(url.toString(), {
    headers: {
      'User-Agent': 'Mozilla/5.0'
    },
    signal: AbortSignal.timeout(15000)
  });

  if (!response.ok) {
    throw new Error(`Yahoo Finance HTTP ${response.status}`);
  }

  const data = await response.json();

  if (data.chart?.error) {
    throw new Error(
      data.chart.error.description || 'Yahoo Finance gagal mengambil data.'
    );
  }

  const result = data.chart?.result?.[0];

  if (!result) {
    throw new Error('Data saham tidak ditemukan di Yahoo Finance.');
  }

  const timestamps = result.timestamp || [];
  const quotes = result.indicators?.quote?.[0]?.close || [];

  const points = timestamps
    .map((timestamp, index) => makePoint(timestamp, quotes[index]))
    .filter(Boolean);

  if (!points.length) {
    throw new Error('Yahoo Finance tidak mengembalikan data historis.');
  }

  return {
    ok: true,
    source: 'Yahoo Finance (unofficial endpoint)',
    symbol,
    exchange,
    currency: result.meta?.currency || null,
    interval: config.yahooInterval,
    fetchedAt: new Date().toISOString(),
    points
  };
}

async function fetchAlphaVantage(ticker, period, exchange) {
  const apiKey = process.env.ALPHAVANTAGE_API_KEY;

  if (!apiKey) {
    throw new Error('ALPHAVANTAGE_API_KEY belum diatur di Netlify.');
  }

  const config = PERIOD_CONFIG[period];
  const symbol = getAlphaSymbol(ticker);

  const params = new URLSearchParams({
    function: config.avFunction,
    symbol,
    apikey: apiKey
  });

    if (config.avInterval) {
    params.set('interval', config.avInterval);
  }

  if (
    config.avFunction === 'TIME_SERIES_INTRADAY' ||
    config.avFunction === 'TIME_SERIES_DAILY'
  ) {
    params.set('outputsize', 'compact');
  }
  
  const response = await fetch(
    `${ALPHA_BASE}?${params.toString()}`,
    { signal: AbortSignal.timeout(20000) }
  );

  if (!response.ok) {
    throw new Error(`Alpha Vantage HTTP ${response.status}`);
  }

  const data = await response.json();

  if (data.Note || data.Information || data['Error Message']) {
    throw new Error(
      data.Note ||
      data.Information ||
      data['Error Message']
    );
  }

  const seriesKey = Object.keys(data).find(key =>
    key.startsWith('Time Series')
  );

  if (!seriesKey) {
    throw new Error('Alpha Vantage tidak menyediakan data historis untuk simbol ini.');
  }

  const series = data[seriesKey];

  const points = Object.entries(series)
    .map(([date, values]) => {
      const close =
        values['4. close'] ??
        values['5. adjusted close'];

      return makePoint(date, close);
    })
    .filter(Boolean)
    .sort((a, b) => a.time - b.time);

  if (!points.length) {
    throw new Error('Data historis Alpha Vantage kosong.');
  }

  return {
    ok: true,
    source: 'Alpha Vantage',
    symbol,
    exchange,
    interval: config.avInterval || '1day',
    fetchedAt: new Date().toISOString(),
    points
  };
}

exports.handler = async function (event) {
  try {
    const params = event.queryStringParameters || {};

    const ticker = normalizeTicker(params.ticker);
    const exchange = String(params.exchange || '')
      .trim()
      .toUpperCase();

    const period = String(params.period || '1M')
      .trim()
      .toUpperCase();

    if (!ticker || !exchange) {
      return reply(400, {
        ok: false,
        message: 'Ticker dan exchange wajib diisi.'
      });
    }

    if (!STOCK_PROVIDERS[exchange]) {
      return reply(400, {
        ok: false,
        message: `Exchange ${exchange} belum didukung.`
      });
    }

    if (!PERIOD_CONFIG[period]) {
      return reply(400, {
        ok: false,
        message: 'Periode grafik tidak valid.'
      });
    }

    const cacheKey = `${ticker}:${exchange}:${period}`;
    const cached = cache.get(cacheKey);

    if (cached && cached.expiresAt > Date.now()) {
      return reply(200, cached.data, 60);
    }

    const provider = STOCK_PROVIDERS[exchange];

    const result = provider === 'yahoo'
      ? await fetchYahoo(ticker, period, exchange)
      : await fetchAlphaVantage(ticker, period, exchange);

    const output = {
      ...result,
      ticker,
      exchangeCode: exchange,
      period
    };

    const ttl = ['1D', '1W'].includes(period)
      ? 60
      : ['5Y', 'ALL'].includes(period)
        ? 3600
        : 900;

    cache.set(cacheKey, {
      data: output,
      expiresAt: Date.now() + ttl * 1000
    });

    return reply(200, output, ttl);

  } catch (error) {
    const message = error.message || 'Terjadi kesalahan mengambil data saham.';

    const isRateLimit =
      /rate limit|too many requests|call frequency|thank you for using alpha vantage/i
        .test(message);

    return reply(isRateLimit ? 429 : 502, {
      ok: false,
      code: isRateLimit
        ? 'RATE_LIMIT'
        : 'MARKET_DATA_ERROR',
      message
    });
  }
};
