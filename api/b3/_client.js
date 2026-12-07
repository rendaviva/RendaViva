import https from "node:https";

const ENV_CONFIG = {
  cert: {
    tokenUrl:
      "https://login.microsoftonline.com/4bee639f-5388-44c7-bbac-cb92a93911e6/oauth2/v2.0/token",
    scope: "0c991613-4c90-454d-8685-d466a47669cb/.default",
    baseUrl: "https://apib3i-cert.b3.com.br:2443",
  },
  prod: {
    tokenUrl:
      "https://login.microsoftonline.com/aa5ac705-873b-4afc-a29d-f0adb89ccf5c/oauth2/v2.0/token",
    scope: "abae5dfa-65e6-47c1-82ec-a54a8a3213b9/.default",
    baseUrl: "https://investidor.b3.com.br:2443",
  },
};

let tokenCache = {
  accessToken: null,
  expiresAtMs: 0,
  env: null,
};

export function getB3Env() {
  return process.env.B3_ENV === "prod" ? "prod" : "cert";
}

export function getB3OptinUrl() {
  return String(process.env.B3_OPTIN_URL || "").trim();
}

function loadMtlsCredentials() {
  if (!process.env.B3_CERT_PEM_BASE64 || !process.env.B3_KEY_PEM_BASE64) {
    throw new Error(
      "Credenciais mTLS ausentes. Configure B3_CERT_PEM_BASE64 e B3_KEY_PEM_BASE64 nas variáveis de ambiente."
    );
  }
  return {
    cert: Buffer.from(process.env.B3_CERT_PEM_BASE64, "base64"),
    key: Buffer.from(process.env.B3_KEY_PEM_BASE64, "base64"),
    passphrase: process.env.B3_KEY_PASSPHRASE || undefined,
  };
}

export async function getB3AccessToken() {
  const env = getB3Env();
  const cfg = ENV_CONFIG[env];
  const now = Date.now();

  if (
    tokenCache.accessToken &&
    tokenCache.env === env &&
    now < tokenCache.expiresAtMs - 300_000
  ) {
    return tokenCache.accessToken;
  }

  if (!process.env.B3_CLIENT_ID || !process.env.B3_CLIENT_SECRET) {
    throw new Error(
      "Credenciais OAuth ausentes. Configure B3_CLIENT_ID e B3_CLIENT_SECRET nas variáveis de ambiente."
    );
  }

  const params = new URLSearchParams({
    grant_type: "client_credentials",
    client_id: process.env.B3_CLIENT_ID,
    client_secret: process.env.B3_CLIENT_SECRET,
    scope: cfg.scope,
  });

  const resp = await fetch(cfg.tokenUrl, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: params.toString(),
  });

  if (!resp.ok) {
    const errText = await resp.text();
    throw new Error(`Falha ao obter token OAuth 2.0 B3 (${resp.status}): ${errText}`);
  }

  const data = await resp.json();
  const expiresInSec = Number(data.expires_in) || 3599;

  tokenCache = {
    accessToken: data.access_token,
    expiresAtMs: now + expiresInSec * 1000,
    env,
  };

  return data.access_token;
}

export async function requestB3Mtls(path, { method = "GET", body } = {}) {
  const env = getB3Env();
  const cfg = ENV_CONFIG[env];
  const accessToken = await getB3AccessToken();
  const { cert, key, passphrase } = loadMtlsCredentials();

  const agent = new https.Agent({
    cert,
    key,
    passphrase,
    keepAlive: true,
    rejectUnauthorized: true,
  });

  const payloadStr = body !== undefined ? JSON.stringify(body) : undefined;
  const url = new URL(path, cfg.baseUrl);

  return new Promise((resolve, reject) => {
    const req = https.request(
      url,
      {
        method,
        agent,
        headers: {
          Authorization: `Bearer ${accessToken}`,
          Accept: "application/json",
          ...(payloadStr
            ? {
                "Content-Type": "application/json",
                "Content-Length": Buffer.byteLength(payloadStr),
              }
            : {}),
        },
      },
      (res) => {
        let raw = "";
        res.on("data", (chunk) => {
          raw += chunk;
        });
        res.on("end", () => {
          const status = res.statusCode ?? 0;
          if (status >= 200 && status < 300) {
            try {
              resolve(raw ? JSON.parse(raw) : {});
            } catch {
              resolve(raw);
            }
          } else {
            reject(
              new Error(`Erro na API B3 [${method} ${url.pathname}] (${status}): ${raw}`)
            );
          }
        });
      }
    );

    req.on("error", reject);
    if (payloadStr) req.write(payloadStr);
    req.end();
  });
}
