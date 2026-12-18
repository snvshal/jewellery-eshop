import crypto from "node:crypto";
import { requireAuthSecret } from "@/lib/auth";
import { sendCustomerOtpEmail, type OtpDeliveryResult } from "@/lib/email";
import { getSafeErrorMessage } from "@/lib/errors";
import { nowUtcTimestamp, sqlExecute, sqlOne } from "@/lib/sql";

const OTP_TTL_MS = 10 * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 1000;
const MAX_OTP_ATTEMPTS = 5;

export type CustomerProfile = {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string | null;
  city: string | null;
  state: string | null;
  pincode: string | null;
};

type OtpRow = {
  id: string;
  email: string;
  code_hash: string;
  attempts: number | string;
  expires_at: string;
  created_at: string;
};

function utcAfterMs(ms: number): string {
  return new Date(Date.now() + ms)
    .toISOString()
    .slice(0, 19)
    .replace("T", " ");
}

function parseUtcTimestamp(ts: string): number {
  return new Date(`${ts.replace(" ", "T")}Z`).getTime();
}

function hashOtpCode(email: string, code: string): string {
  return crypto
    .createHmac("sha256", requireAuthSecret("CUSTOMER_SESSION_SECRET"))
    .update(`${email.toLowerCase()}:${code}`)
    .digest("hex");
}

export async function requestCustomerOtpRecord(input: {
  email: string;
  storeName: string;
}): Promise<{ ok: true; delivery: OtpDeliveryResult } | { ok: false; message: string }> {
  const email = input.email.trim().toLowerCase();
  const now = nowUtcTimestamp();

  const latest = await sqlOne<OtpRow>(
    `SELECT id, email, code_hash, attempts, expires_at, created_at
     FROM email_otps
     WHERE lower(email) = lower(?) AND used_at IS NULL
     ORDER BY created_at DESC
     LIMIT 1`,
    [email]
  );

  if (latest) {
    const elapsed = Date.now() - parseUtcTimestamp(latest.created_at);
    if (elapsed >= 0 && elapsed < RESEND_COOLDOWN_MS) {
      const waitSeconds = Math.max(
        1,
        Math.ceil((RESEND_COOLDOWN_MS - elapsed) / 1000)
      );
      return {
        ok: false,
        message: `Please wait ${waitSeconds}s before requesting another code.`,
      };
    }
  }

  await sqlExecute(
    "UPDATE email_otps SET used_at = ? WHERE lower(email) = lower(?) AND used_at IS NULL",
    [now, email]
  );

  const code = crypto.randomInt(100000, 1000000).toString();
  const id = crypto.randomUUID();
  const codeHash = hashOtpCode(email, code);
  const expiresAt = utcAfterMs(OTP_TTL_MS);

  await sqlExecute(
    `INSERT INTO email_otps (id, email, code_hash, attempts, expires_at, created_at)
     VALUES (?, ?, ?, 0, ?, ?)`,
    [id, email, codeHash, expiresAt, now]
  );

  try {
    const delivery = await sendCustomerOtpEmail({
      to: email,
      code,
      storeName: input.storeName,
    });
    return { ok: true, delivery };
  } catch (err) {
    console.error("Customer OTP delivery failed:", err);
    await sqlExecute("UPDATE email_otps SET used_at = ? WHERE id = ?", [
      nowUtcTimestamp(),
      id,
    ]);
    return {
      ok: false,
      message: getSafeErrorMessage(
        err,
        "Could not send verification email right now. Please try again shortly."
      ),
    };
  }
}

export async function verifyCustomerOtpRecord(input: {
  email: string;
  code: string;
}): Promise<
  | {
      ok: true;
      email: string;
      customer: CustomerProfile | null;
    }
  | { ok: false; message: string }
> {
  const email = input.email.trim().toLowerCase();
  const code = input.code.trim();
  const now = nowUtcTimestamp();

  const row = await sqlOne<OtpRow>(
    `SELECT id, email, code_hash, attempts, expires_at, created_at
     FROM email_otps
     WHERE lower(email) = lower(?) AND used_at IS NULL
     ORDER BY created_at DESC
     LIMIT 1`,
    [email]
  );

  if (!row) {
    return {
      ok: false,
      message: "No active verification code found. Please request a new code.",
    };
  }

  const expiresAtMs = parseUtcTimestamp(row.expires_at);
  if (!Number.isFinite(expiresAtMs) || Date.now() >= expiresAtMs) {
    await sqlExecute("UPDATE email_otps SET used_at = ? WHERE id = ?", [
      now,
      row.id,
    ]);
    return {
      ok: false,
      message: "This code has expired. Please request a new verification code.",
    };
  }

  const attempts = Number(row.attempts ?? 0);
  if (attempts >= MAX_OTP_ATTEMPTS) {
    await sqlExecute("UPDATE email_otps SET used_at = ? WHERE id = ?", [
      now,
      row.id,
    ]);
    return {
      ok: false,
      message: "Too many incorrect attempts. Please request a new code.",
    };
  }

  const submittedHash = hashOtpCode(email, code);
  const valid =
    submittedHash.length === row.code_hash.length &&
    crypto.timingSafeEqual(
      Buffer.from(submittedHash, "utf8"),
      Buffer.from(row.code_hash, "utf8")
    );

  if (!valid) {
    const nextAttempts = attempts + 1;
    if (nextAttempts >= MAX_OTP_ATTEMPTS) {
      await sqlExecute(
        "UPDATE email_otps SET attempts = ?, used_at = ? WHERE id = ?",
        [nextAttempts, now, row.id]
      );
      return {
        ok: false,
        message: "Too many incorrect attempts. Please request a new code.",
      };
    }
    await sqlExecute("UPDATE email_otps SET attempts = ? WHERE id = ?", [
      nextAttempts,
      row.id,
    ]);
    return {
      ok: false,
      message: `Incorrect code. ${MAX_OTP_ATTEMPTS - nextAttempts} attempt(s) remaining.`,
    };
  }

  await sqlExecute("UPDATE email_otps SET used_at = ? WHERE id = ?", [
    now,
    row.id,
  ]);

  const customer = await getCustomerProfileByEmail(email);
  return { ok: true, email, customer };
}

export async function getCustomerProfileByEmail(
  email: string
): Promise<CustomerProfile | null> {
  return sqlOne<CustomerProfile>(
    `SELECT id, name, email, phone, address, city, state, pincode
     FROM customers
     WHERE lower(email) = lower(?)
     LIMIT 1`,
    [email.trim()]
  );
}
