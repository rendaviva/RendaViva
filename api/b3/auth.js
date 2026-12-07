import crypto from "node:crypto";
import { getB3Env, getB3OptinUrl } from "./_client.js";

export default async function handler(req, res) {
  if (req.method === "POST") {
    const { cpf, isPro } = req.body || {};
    if (!isPro) {
      return res
        .status(403)
        .json({ error: "Recurso exclusivo do RendaViva Pro." });
    }

    const digits = String(cpf || "").replace(/\D/g, "");
    if (digits.length !== 11) {
      return res.status(400).json({ error: "CPF inválido." });
    }

    const cpfHash = crypto
      .createHash("sha256")
      .update(digits)
      .digest("hex")
      .slice(0, 12);

    return res.status(200).json({
      status: "connected",
      environment: getB3Env(),
      consentId: `B3-${cpfHash}-${Date.now().toString().slice(-6)}`,
      optinUrl: getB3OptinUrl() || null,
    });
  }

  if (req.method === "DELETE") {
    return res.status(200).json({ revoked: true });
  }

  return res.status(405).json({ error: "Método não permitido." });
}
