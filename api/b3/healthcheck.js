import { getB3Env, requestB3Mtls } from "./_client.js";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Método não permitido." });
  }

  try {
    const data = await requestB3Mtls("/api/acesso/healthcheck", {
      method: "GET",
    });
    return res.status(200).json({
      ok: true,
      environment: getB3Env(),
      data,
    });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      environment: getB3Env(),
      error: err.message,
    });
  }
}
