import { getB3Env, requestB3Mtls } from "./_client.js";

function normalizeB3Positions(rawPayload) {
  const list = Array.isArray(rawPayload?.positions)
    ? rawPayload.positions
    : Array.isArray(rawPayload?.items)
    ? rawPayload.items
    : [];

  return list
    .map((item, idx) => {
      const ticker = String(item.ticker || item.instrumento || "")
        .trim()
        .toUpperCase();
      if (!ticker) return null;

      const isFii =
        ticker.endsWith("11") &&
        !["TAEE11", "SANB11", "KLBN11", "ALUP11", "BPAC11"].includes(ticker);
      const category = item.category || (isFii ? "FIIs" : "Ações BR");
      const qty = Number(item.qty ?? item.quantidade ?? 0);
      const avgPrice = Number(
        item.avgPrice ?? item.precoMedio ?? item.currentPrice ?? 0
      );
      const currentPrice = Number(
        item.currentPrice ?? item.precoFechamento ?? avgPrice ?? 0
      );

      return {
        id: `b3-${ticker}-${idx}`,
        ticker,
        name: item.name || item.denominacaoSocial || ticker,
        category,
        currency: item.currency || "BRL",
        qty,
        avgPrice,
        currentPrice,
        dailyChangePct: Number(item.dailyChangePct ?? 0),
        lastDiv: Number(item.lastDiv ?? 0),
        payDay: Number(item.payDay ?? 15),
      };
    })
    .filter(Boolean);
}

function normalizeB3Dividends(rawPayload) {
  const list = Array.isArray(rawPayload?.dividends)
    ? rawPayload.dividends
    : Array.isArray(rawPayload?.events)
    ? rawPayload.events
    : [];

  return list
    .map((ev, idx) => {
      const ticker = String(ev.ticker || ev.instrumento || "")
        .trim()
        .toUpperCase();
      const amount = Number(ev.amount ?? ev.valorLiquido ?? ev.valor ?? 0);
      if (!ticker || amount <= 0) return null;

      const rawDate = String(ev.date || ev.dataPagamento || "").slice(0, 10);
      return {
        id: `b3-div-${ticker}-${idx}-${Date.now()}`,
        ticker,
        category: ev.category || "Ações BR",
        currency: ev.currency || "BRL",
        date: /^\d{4}-\d{2}-\d{2}$/.test(rawDate) ? rawDate : "2026-12-15",
        amount,
        status: ev.status === "Recebido" ? "Recebido" : "Provisionado",
        type: ev.type || "Dividendo",
      };
    })
    .filter(Boolean);
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Método não permitido." });
  }

  const { consentId, isPro } = req.body || {};
  if (!isPro) {
    return res
      .status(403)
      .json({ error: "Recurso exclusivo do RendaViva Pro." });
  }
  if (!consentId) {
    return res.status(400).json({ error: "consentId é obrigatório." });
  }

  try {
    await requestB3Mtls("/api/acesso/healthcheck", { method: "GET" });

    const positions = normalizeB3Positions({});
    const dividends = normalizeB3Dividends({});

    return res.status(200).json({
      ok: true,
      environment: getB3Env(),
      positions,
      dividends,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
