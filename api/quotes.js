const QUOTE_CACHE_TTL_MS = 20000; // 20 segundos por símbolo/mercado
const quoteCache = new Map();

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Método não permitido.' });
  }

  const rawSymbol = String(req.query?.symbol || '').trim().toUpperCase();
  const market = String(req.query?.market || '').trim().toUpperCase(); // 'BR' | 'US' | ''

  if (!rawSymbol) {
    return res.status(400).json({ error: 'Parâmetro symbol é obrigatório.' });
  }

  const isBrazilian =
    market === 'BR' ||
    rawSymbol.endsWith('.SA') ||
    /^[A-Z]{4}(3|4|5|6|11|12|13|14|39)$/.test(rawSymbol);

  const cacheKey = `${isBrazilian ? 'BR' : 'US'}:${rawSymbol}`;
  const now = Date.now();
  const cached = quoteCache.get(cacheKey);
  if (cached && cached.expiresAt > now) {
    res.setHeader('Cache-Control', 's-maxage=20, stale-while-revalidate=40');
    return res.status(200).json({ ...cached.payload, cached: true });
  }

  const brapiToken = String(process.env.VITE_BRAPI_TOKEN || process.env.BRAPI_TOKEN || '').trim();

  // 1. Para ativos brasileiros, tenta Brapi primeiro se houver token
  if (isBrazilian && brapiToken) {
    const cleanBr = rawSymbol.replace(/\.SA$/, '');
    try {
      const brRes = await fetch(
        `https://brapi.dev/api/quote/${encodeURIComponent(cleanBr)}?dividends=true&token=${encodeURIComponent(brapiToken)}`
      );
      if (brRes.ok) {
        const brData = await brRes.json();
        const q = brData?.results?.[0];
        if (q && typeof q.regularMarketPrice === 'number' && q.regularMarketPrice > 0) {
          let latestDiv = 0;
          const cashDivs = q?.dividendsData?.cashDividends;
          if (Array.isArray(cashDivs) && cashDivs.length > 0) {
            const candidate = cashDivs[0]?.rate ?? cashDivs[0]?.value;
            if (typeof candidate === 'number' && candidate > 0) {
              latestDiv = Number(candidate.toFixed(4));
            }
          }
          const payload = {
            symbol: cleanBr,
            price: Number(q.regularMarketPrice.toFixed(2)),
            changePct:
              typeof q.regularMarketChangePercent === 'number'
                ? Number(q.regularMarketChangePercent.toFixed(2))
                : 0,
            lastDiv: latestDiv,
            name: q.shortName || q.longName || cleanBr,
            currency: 'BRL',
            source: 'brapi'
          };
          quoteCache.set(cacheKey, { payload, expiresAt: now + QUOTE_CACHE_TTL_MS });
          res.setHeader('Cache-Control', 's-maxage=20, stale-while-revalidate=40');
          return res.status(200).json(payload);
        }
      }
    } catch {
      // fallback para Yahoo Finance abaixo
    }
  }

  // 2. Consulta direta no Yahoo Finance (sem proxy público, direto do servidor Vercel)
  const yahooSym = isBrazilian && !rawSymbol.endsWith('.SA') ? `${rawSymbol}.SA` : rawSymbol;
  const endpoints = [
    `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(yahooSym)}?interval=1d&range=5d`,
    `https://query2.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(yahooSym)}?interval=1d&range=5d`
  ];

  for (const url of endpoints) {
    try {
      const yRes = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; RendaViva/1.0)',
          Accept: 'application/json'
        }
      });
      if (!yRes.ok) continue;
      const parsed = await yRes.json();
      const meta = parsed?.chart?.result?.[0]?.meta;
      const price = meta?.regularMarketPrice;
      const prevClose = meta?.chartPreviousClose || meta?.previousClose;

      if (typeof price === 'number' && price > 0) {
        const changePct =
          typeof prevClose === 'number' && prevClose > 0
            ? Number((((price - prevClose) / prevClose) * 100).toFixed(2))
            : 0;

        const payload = {
          symbol: rawSymbol,
          price: Number(price.toFixed(2)),
          changePct,
          lastDiv: 0,
          name: meta?.shortName || meta?.longName || rawSymbol,
          currency: meta?.currency || (isBrazilian ? 'BRL' : 'USD'),
          source: 'yahoo'
        };
        quoteCache.set(cacheKey, { payload, expiresAt: now + QUOTE_CACHE_TTL_MS });
        res.setHeader('Cache-Control', 's-maxage=20, stale-while-revalidate=40');
        return res.status(200).json(payload);
      }
    } catch {
      // tenta próximo endpoint
    }
  }

  return res.status(404).json({ error: `Cotação não encontrada para ${rawSymbol}` });
}
