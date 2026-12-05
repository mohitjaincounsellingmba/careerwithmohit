// Shared server-side admin authentication helper (Web Crypto compatible: runs on Cloudflare Workers & Node 20+)

export interface AdminAuthEnv {
  ADMIN_USERNAME?: string;
  ADMIN_PASSWORD?: string;
  ADMIN_PASSWORD_HASH?: string;
  ADMIN_AUTH_SECRET?: string;
}

const DEFAULT_USERNAME = "careerwithmohit";
// SHA-256 hex digest fallback when ADMIN_PASSWORD / ADMIN_PASSWORD_HASH env vars are unset
const DEFAULT_PASSWORD_SHA256 =
  "f7025b27c4d9c71c294a886f2e46fb54cebb2ffc0863dc5ec951ad62b0355f26";

const encoder = new TextEncoder();

function toHex(bytes: ArrayBuffer | Uint8Array): string {
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  return Array.from(arr)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function timingSafeEqualStr(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

async function sha256Hex(input: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(input));
  return toHex(digest);
}

async function getSigningKey(env?: AdminAuthEnv): Promise<CryptoKey> {
  const secretSource =
    env?.ADMIN_AUTH_SECRET ||
    env?.ADMIN_PASSWORD_HASH ||
    env?.ADMIN_PASSWORD ||
    `cwm_hmac_${DEFAULT_PASSWORD_SHA256}`;

  return crypto.subtle.importKey(
    "raw",
    encoder.encode(secretSource),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

export async function verifyServerAdminCredentials(
  username: string,
  password: string,
  env?: AdminAuthEnv
): Promise<boolean> {
  const expectedUser = (env?.ADMIN_USERNAME || DEFAULT_USERNAME).trim();
  if (username.trim() !== expectedUser) {
    return false;
  }

  if (env?.ADMIN_PASSWORD) {
    return timingSafeEqualStr(password, env.ADMIN_PASSWORD);
  }

  const expectedHash = (env?.ADMIN_PASSWORD_HASH || DEFAULT_PASSWORD_SHA256).toLowerCase();
  const actualHash = await sha256Hex(password);
  return timingSafeEqualStr(actualHash, expectedHash);
}

export async function createSignedAdminToken(
  username: string,
  env?: AdminAuthEnv
): Promise<string> {
  const payloadObj = {
    username: username.trim(),
    authenticatedAt: Date.now(),
    expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000,
  };
  const payloadB64 = btoa(JSON.stringify(payloadObj))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

  const key = await getSigningKey(env);
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(payloadB64));
  return `${payloadB64}.${toHex(sig)}`;
}

export async function verifySignedAdminToken(
  token: string | null | undefined,
  env?: AdminAuthEnv
): Promise<boolean> {
  if (!token || typeof token !== "string") return false;
  const dotIdx = token.indexOf(".");
  if (dotIdx <= 0) return false;

  const payloadB64 = token.slice(0, dotIdx);
  const sigHex = token.slice(dotIdx + 1);
  if (!/^[a-f0-9]{64}$/i.test(sigHex)) return false;

  try {
    const key = await getSigningKey(env);
    const expectedSig = await crypto.subtle.sign("HMAC", key, encoder.encode(payloadB64));
    const expectedHex = toHex(expectedSig);
    if (!timingSafeEqualStr(sigHex.toLowerCase(), expectedHex)) {
      return false;
    }

    const padded = payloadB64.replace(/-/g, "+").replace(/_/g, "/");
    const padLen = (4 - (padded.length % 4)) % 4;
    const jsonStr = atob(padded + "=".repeat(padLen));
    const data = JSON.parse(jsonStr);

    const expectedUser = (env?.ADMIN_USERNAME || DEFAULT_USERNAME).trim();
    return (
      typeof data?.username === "string" &&
      data.username === expectedUser &&
      typeof data?.expiresAt === "number" &&
      data.expiresAt > Date.now()
    );
  } catch {
    return false;
  }
}

export function extractBearerToken(request: Request): string | null {
  const auth = request.headers.get("authorization") || "";
  if (auth.toLowerCase().startsWith("bearer ")) {
    return auth.slice(7).trim();
  }
  return null;
}

export async function isAdminRequestAuthorized(
  request: Request,
  env?: AdminAuthEnv
): Promise<boolean> {
  const token = extractBearerToken(request);
  return verifySignedAdminToken(token, env);
}
