import crypto from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "sociofy_admin_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

function getExpectedPassword(): { password: string | null; isFallbackDev: boolean } {
  const configured = process.env.ADMIN_PASSWORD?.trim();
  if (configured) {
    return { password: configured, isFallbackDev: false };
  }
  if (process.env.NODE_ENV !== "production") {
    return { password: "sociofy-admin", isFallbackDev: true };
  }
  return { password: null, isFallbackDev: false };
}

function getSigningSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET?.trim() ||
    process.env.ADMIN_PASSWORD?.trim() ||
    "sociofy-local-dev-session-secret"
  );
}

export function verifyAdminPassword(input: string): {
  ok: boolean;
  error?: string;
  isFallbackDev: boolean;
} {
  const { password, isFallbackDev } = getExpectedPassword();
  if (!password) {
    return {
      ok: false,
      isFallbackDev: false,
      error:
        "ADMIN_PASSWORD is not configured in environment variables. Add ADMIN_PASSWORD in your hosting settings to enable login.",
    };
  }

  const a = Buffer.from(input, "utf8");
  const b = Buffer.from(password, "utf8");
  const match = a.length === b.length && crypto.timingSafeEqual(a, b);
  return {
    ok: match,
    isFallbackDev,
    error: match ? undefined : "Incorrect password. Please try again.",
  };
}

export function createAdminSessionToken(): string {
  const payload = JSON.stringify({
    role: "admin",
    exp: Date.now() + SESSION_TTL_MS,
  });
  const encoded = Buffer.from(payload, "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifyAdminSessionToken(token?: string | null): boolean {
  if (!token || !token.includes(".")) return false;
  const [encoded, providedSig] = token.split(".");
  if (!encoded || !providedSig) return false;

  const expectedSig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(encoded)
    .digest("base64url");

  const a = Buffer.from(providedSig, "utf8");
  const b = Buffer.from(expectedSig, "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return false;
  }

  try {
    const decoded = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as {
      exp?: number;
      role?: string;
    };
    return decoded.role === "admin" && typeof decoded.exp === "number" && decoded.exp > Date.now();
  } catch {
    return false;
  }
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const store = await cookies();
  const token = store.get(ADMIN_COOKIE_NAME)?.value;
  return verifyAdminSessionToken(token);
}

export function getAuthConfigStatus(): {
  hasConfiguredPassword: boolean;
  isFallbackDev: boolean;
} {
  const configured = Boolean(process.env.ADMIN_PASSWORD?.trim());
  return {
    hasConfiguredPassword: configured,
    isFallbackDev: !configured && process.env.NODE_ENV !== "production",
  };
}
