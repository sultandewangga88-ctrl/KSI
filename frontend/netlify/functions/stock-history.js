// Proxy data harga saham -> Twelve Data. API key hanya ada di environment variable Netlify, tidak pernah di frontend.
const PERIODS = {
  "1D": { interval: "15min", size: 26, ttl: 60 },
  "1W": { interval: "1h", size: 35, ttl: 120 },
  "1M": { interval: "1day", size: 22, ttl: 900 },
  "3M": { interval: "1day", size: 66, ttl: 900 },
  "6M": { interval: "1day", size: 130, ttl: 900 },
  "1Y": { interval: "1day", size: 252, ttl: 900 },
  "5Y": { interval: "1week", size: 260, ttl: 3600 },
  "ALL": { interval: "1month", size: 600, ttl: 3600 }
};
// Kode bursa di Twelve Data. Verifikasi di https://twelvedata.com/exchanges bila ada bursa yang gagal.
const EXCHANGES = { IDX: "IDX", NYSE: "NYSE", NASDAQ: "NASDAQ", LSE: "LSE", TSE: "JPX", HKEX: "HKEX", SSE: "SSE" };
const cache = new Map(); // cache instance hangat, menghemat kredit API

const reply = (status, body, ttl = 0) => ({
  statusCode: status,
  headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": ttl ? `public, max-age=${ttl}` : "no-store" },
  body: JSON.stringify(body)
});

exports.handler = async (event) => {
  const q = event.queryStringParameters || {};
  const symbol = String(q.symbol || "").toUpperCase();
  const period = String(q.period || "");
  const exchange = String(q.exchange || "");
  if (!/^[A-Z0-9.\-]{1,12}$/.test(symbol) || !PERIODS[period] || !EXCHANGES[exchange]) {
    return reply(400, { ok: false, code: "BAD_REQUEST", message: "Parameter tidak valid." });
  }
  const apiKey = process.env.TWELVE_DATA_API_KEY;
  if (!apiKey) return reply(503, { ok: false, code: "NO_KEY", message: "API key data saham belum dipasang di Netlify." });

  const p = PERIODS[period];
  const ck = `${symbol}|${exchange}|${period}`;
  const hit = cache.get(ck);
  if (hit && Date.now() - hit.t < p.ttl * 1000) return reply(200, hit.body, p.ttl);

  const url = new URL("https://api.twelvedata.com/time_series");
  url.search = new URLSearchParams({
    symbol, exchange: EXCHANGES[exchange], interval: p.interval, outputsize: String(p.size),
    order: "ASC", timezone: "exchange", apikey: apiKey
  }).toString();

  let data;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    data = await res.json();
  } catch (e) {
    return reply(502, { ok: false, code: "UPSTREAM", message: "Penyedia data tidak merespons. Coba lagi sebentar." });
  }

  if (!data || data.status === "error" || !Array.isArray(data.values) || !data.values.length) {
    const c = Number(data && data.code);
    if (c === 429) return reply(429, { ok: false, code: "RATE_LIMIT", message: "Batas permintaan data tercapai. Coba lagi dalam 1 menit." });
    if (c === 401) return reply(502, { ok: false, code: "BAD_KEY", message: "API key data saham tidak valid." });
    return reply(404, { ok: false, code: "NOT_COVERED", message: "Saham/bursa ini tidak tersedia di paket data saat ini (paket gratis umumnya hanya NYSE dan NASDAQ)." });
  }

  const body = {
    ok: true,
    source: "Twelve Data",
    symbol,
    exchange: (data.meta && data.meta.exchange) || EXCHANGES[exchange],
    currency: data.meta && data.meta.currency,
    interval: p.interval,
    fetchedAt: new Date().toISOString(),
    points: data.values.map(v => ({ datetime: v.datetime, open: v.open, high: v.high, low: v.low, close: v.close, volume: v.volume }))
  };
  cache.set(ck, { t: Date.now(), body });
  return reply(200, body, p.ttl);
};
