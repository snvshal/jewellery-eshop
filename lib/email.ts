import { DomainError } from "@/lib/errors";

export type OtpDeliveryResult = {
  deliveredVia: "resend" | "dev-preview";
  devPreviewCode?: string;
};

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function sendCustomerOtpEmail(input: {
  to: string;
  code: string;
  storeName: string;
}): Promise<OtpDeliveryResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const safeStoreName = escapeHtml(input.storeName);
  const from =
    process.env.RESEND_FROM_EMAIL?.trim() ||
    `${input.storeName} <onboarding@resend.dev>`;

  if (!apiKey) {
    if (process.env.NODE_ENV !== "production") {
      console.info(
        `[DEV OTP] Email: ${input.to} | Verification Code: ${input.code}`
      );
      return {
        deliveredVia: "dev-preview",
        devPreviewCode: input.code,
      };
    }

    console.error("Missing RESEND_API_KEY in production; OTP email blocked.");
    throw new DomainError(
      "Email verification is temporarily unavailable. Please try again shortly."
    );
  }

  let response: Response;
  try {
    response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [input.to],
        subject: `${input.code} is your ${input.storeName} sign-in code`,
        html: `
          <div style="font-family: Georgia, serif; max-width: 480px; margin: 0 auto; padding: 32px 24px; background: #faf7f2; color: #171614; border: 1px solid #e2d9c8;">
            <p style="font-size: 11px; letter-spacing: 0.22em; text-transform: uppercase; color: #8b682b; margin: 0 0 12px;">${safeStoreName}</p>
            <h1 style="font-size: 24px; font-weight: normal; margin: 0 0 16px;">Your Atelier Verification Code</h1>
            <p style="font-family: system-ui, sans-serif; font-size: 14px; line-height: 1.6; color: #686058; margin: 0 0 24px;">
              Enter this one-time code to access your orders and saved client profile. It expires in 10 minutes.
            </p>
            <div style="background: #ffffff; border: 1px solid #e2d9c8; padding: 18px; text-align: center; font-family: monospace; font-size: 32px; letter-spacing: 0.28em; font-weight: 600; color: #132a22; margin-bottom: 24px;">
              ${escapeHtml(input.code)}
            </div>
            <p style="font-family: system-ui, sans-serif; font-size: 12px; color: #686058; margin: 0;">
              If you didn&apos;t request this code, you can safely ignore this email.
            </p>
          </div>
        `,
      }),
    });
  } catch (err) {
    console.error("Resend OTP network error:", err);
    throw new DomainError(
      "Could not send verification email right now. Please try again shortly."
    );
  }

  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as {
      message?: string;
    };
    console.error("Resend OTP error:", body.message ?? response.statusText);
    throw new DomainError(
      "Could not send verification email right now. Please try again shortly."
    );
  }

  return { deliveredVia: "resend" };
}
