import crypto from "node:crypto";
import { cookies } from "next/headers";
import { io } from "next/cache";

export const ADMIN_COOKIE_NAME = "rl_admin_session";
export const CUSTOMER_COOKIE_NAME = "rl_customer_session";

export function requireAuthSecret(
  envName: "ADMIN_SESSION_SECRET" | "CUSTOMER_SESSION_SECRET"
): string {
  const value = process.env[envName]?.trim();
  if (!value) {
    throw new Error(`Missing required ${envName} environment variable.`);
  }
  return value;
}

export const ADMIN_ACCESS_ROLES = ["super_admin", "admin"] as const;

export type AdminSession = {
  adminId: string;
  email: string;
  name: string;
  role: string;
  exp: number;
};

export function isAllowedAdminRole(
  role: string | null | undefined,
  allowedRoles: readonly string[] = ADMIN_ACCESS_ROLES
): boolean {
  return Boolean(role && allowedRoles.includes(role));
}

export function hasAdminRole(
  session: AdminSession | null,
  allowedRoles: readonly string[] = ADMIN_ACCESS_ROLES
): session is AdminSession {
  return Boolean(session && isAllowedAdminRole(session.role, allowedRoles));
}

export type CustomerSession = {
  customerId: string | null;
  email: string;
  name: string | null;
  exp: number;
};

function signPayload(payloadB64: string, secret: string): string {
  return crypto
    .createHmac("sha256", secret)
    .update(payloadB64)
    .digest("base64url");
}

function createSignedToken<T extends { exp: number }>(
  payload: T,
  secret: string
): string {
  const payloadB64 = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  return `${payloadB64}.${signPayload(payloadB64, secret)}`;
}

function verifySignedToken<T extends { exp?: number }>(
  token: string | undefined,
  secret: string
): T | null {
  if (!token || !token.includes(".")) return null;
  const [payloadB64, sig] = token.split(".");
  if (!payloadB64 || !sig) return null;

  const expected = signPayload(payloadB64, secret);
  if (sig.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8")
    ) as T;
    if (!parsed.exp || parsed.exp < Date.now()) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<AdminSession | null> {
  await io();
  const store = await cookies();
  return verifySignedToken<AdminSession>(
    store.get(ADMIN_COOKIE_NAME)?.value,
    requireAuthSecret("ADMIN_SESSION_SECRET")
  );
}

export async function setAdminSessionCookie(
  session: Omit<AdminSession, "exp">
): Promise<void> {
  const store = await cookies();
  const token = createSignedToken<AdminSession>(
    { ...session, exp: Date.now() + 1000 * 60 * 60 * 24 * 7 },
    requireAuthSecret("ADMIN_SESSION_SECRET")
  );
  store.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearAdminSessionCookie(): Promise<void> {
  const store = await cookies();
  store.delete(ADMIN_COOKIE_NAME);
}

export async function getCustomerSession(): Promise<CustomerSession | null> {
  await io();
  const store = await cookies();
  return verifySignedToken<CustomerSession>(
    store.get(CUSTOMER_COOKIE_NAME)?.value,
    requireAuthSecret("CUSTOMER_SESSION_SECRET")
  );
}

export async function setCustomerSessionCookie(
  session: Omit<CustomerSession, "exp">
): Promise<void> {
  const store = await cookies();
  const maxAge = 60 * 60 * 24 * 30;
  const token = createSignedToken<CustomerSession>(
    { ...session, exp: Date.now() + 1000 * maxAge },
    requireAuthSecret("CUSTOMER_SESSION_SECRET")
  );
  store.set(CUSTOMER_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge,
  });
}

export async function clearCustomerSessionCookie(): Promise<void> {
  const store = await cookies();
  store.delete(CUSTOMER_COOKIE_NAME);
}
