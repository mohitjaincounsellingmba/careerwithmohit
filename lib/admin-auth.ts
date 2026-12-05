const AUTH_KEY = "cwm_admin_token_v1";

export async function loginAdmin(
  username: string,
  password: string
): Promise<{ success: boolean; token?: string; error?: string }> {
  try {
    const res = await fetch("/api/admin-auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: username.trim(), password }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.success || !data?.token) {
      return {
        success: false,
        error: data?.error || "Invalid username or password. Please check your credentials.",
      };
    }
    saveAdminSession(data.token);
    return { success: true, token: data.token };
  } catch {
    return {
      success: false,
      error: "Unable to reach authentication service. Please try again.",
    };
  }
}

export function isSessionValid(token: string | null): boolean {
  if (!token) return false;
  const dotIdx = token.indexOf(".");
  if (dotIdx <= 0) return false;

  const payloadB64 = token.slice(0, dotIdx);
  const sigHex = token.slice(dotIdx + 1);
  if (!/^[a-f0-9]{64}$/i.test(sigHex)) return false;

  try {
    const padded = payloadB64.replace(/-/g, "+").replace(/_/g, "/");
    const padLen = (4 - (padded.length % 4)) % 4;
    const jsonStr = atob(padded + "=".repeat(padLen));
    const data = JSON.parse(jsonStr);
    if (typeof data.username === "string" && typeof data.expiresAt === "number" && data.expiresAt > Date.now()) {
      return true;
    }
  } catch {
    return false;
  }
  return false;
}

export function saveAdminSession(token: string): void {
  if (typeof window !== "undefined") {
    localStorage.setItem(AUTH_KEY, token);
    sessionStorage.setItem(AUTH_KEY, token);
  }
}

export function getAdminSession(): string | null {
  if (typeof window !== "undefined") {
    return localStorage.getItem(AUTH_KEY) || sessionStorage.getItem(AUTH_KEY);
  }
  return null;
}

export function clearAdminSession(): void {
  if (typeof window !== "undefined") {
    localStorage.removeItem(AUTH_KEY);
    sessionStorage.removeItem(AUTH_KEY);
  }
}
