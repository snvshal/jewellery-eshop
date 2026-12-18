"use server";

import { redirect } from "next/navigation";
import { revalidatePath, updateTag } from "next/cache";
import {
  clearCustomerSessionCookie,
  getCustomerSession,
  setCustomerSessionCookie,
} from "@/lib/auth";
import { getSafeErrorMessage } from "@/lib/errors";
import {
  checkoutSchema,
  contactSchema,
  customerOtpRequestSchema,
  customerOtpVerifySchema,
  newsletterSchema,
  orderItemsListSchema,
} from "@/lib/validations";
import { getCompany } from "@/lib/services/company";
import {
  requestCustomerOtpRecord,
  verifyCustomerOtpRecord,
} from "@/lib/services/customers";
import { createOrderRecord } from "@/lib/services/orders";
import {
  createContactMessageRecord,
  subscribeNewsletterRecord,
} from "@/lib/services/admin";
import type { Order } from "@/lib/types";

export type ActionResult<T = undefined> = {
  ok: boolean;
  message: string;
  data?: T;
};

export async function subscribeNewsletterAction(
  email: string
): Promise<ActionResult> {
  const parsed = newsletterSchema.safeParse({ email });
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message || "Invalid email address.",
    };
  }

  try {
    const { alreadySubscribed } = await subscribeNewsletterRecord(
      parsed.data.email
    );
    updateTag("messages");
    return {
      ok: true,
      message: alreadySubscribed
        ? "You are already on our private Atelier registry."
        : "Welcome to Raj Laxmi. You will receive our private previews.",
    };
  } catch (err) {
    console.error("Newsletter subscription error:", err);
    return {
      ok: false,
      message: getSafeErrorMessage(
        err,
        "Unable to update registry right now. Please try again."
      ),
    };
  }
}

export async function submitContactAction(input: {
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
}): Promise<ActionResult> {
  const parsed = contactSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message || "Please review your inquiry.",
    };
  }

  try {
    await createContactMessageRecord(parsed.data);
    updateTag("messages");
    return {
      ok: true,
      message:
        "Thank you. Our Surat concierge team will respond within 24 hours.",
    };
  } catch (err) {
    console.error("Contact inquiry submission error:", err);
    return {
      ok: false,
      message: getSafeErrorMessage(
        err,
        "Unable to send your inquiry right now. Please try again."
      ),
    };
  }
}

export async function requestCustomerOtpAction(
  email: string
): Promise<ActionResult<{ devPreviewCode?: string }>> {
  const parsed = customerOtpRequestSchema.safeParse({ email });
  if (!parsed.success) {
    return {
      ok: false,
      message:
        parsed.error.issues[0]?.message || "Enter a valid email address.",
    };
  }

  try {
    const company = await getCompany();
    const res = await requestCustomerOtpRecord({
      email: parsed.data.email,
      storeName: company.company_name,
    });

    if (!res.ok) {
      return { ok: false, message: res.message };
    }

    return {
      ok: true,
      message:
        res.delivery.deliveredVia === "resend"
          ? `Verification code sent to ${parsed.data.email.toLowerCase()}.`
          : "Email sender is in local preview mode until RESEND_API_KEY is added.",
      data: res.delivery.devPreviewCode
        ? { devPreviewCode: res.delivery.devPreviewCode }
        : undefined,
    };
  } catch (err) {
    console.error("Customer OTP request failed:", err);
    return {
      ok: false,
      message: getSafeErrorMessage(
        err,
        "Unable to send verification code right now. Please try again shortly."
      ),
    };
  }
}

export async function verifyCustomerOtpAction(input: {
  email: string;
  code: string;
}): Promise<ActionResult> {
  const parsed = customerOtpVerifySchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message:
        parsed.error.issues[0]?.message ||
        "Enter your email and 6-digit code.",
    };
  }

  try {
    const res = await verifyCustomerOtpRecord(parsed.data);
    if (!res.ok) {
      return { ok: false, message: res.message };
    }

    await setCustomerSessionCookie({
      customerId: res.customer?.id ?? null,
      email: res.email,
      name: res.customer?.name ?? null,
    });

    return { ok: true, message: "Signed in successfully." };
  } catch (err) {
    console.error("Customer OTP verification failed:", err);
    return {
      ok: false,
      message: getSafeErrorMessage(
        err,
        "Unable to verify your code right now. Please try again shortly."
      ),
    };
  }
}

export async function customerLogoutAction(): Promise<void> {
  await clearCustomerSessionCookie();
  revalidatePath("/login");
  redirect("/login");
}

export async function placeOrderAction(input: {
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_address: string;
  city: string;
  state: string;
  pincode: string;
  payment_method: "bank_transfer" | "upi_rtgs" | "atelier_pickup" | "atelier_quote";
  notes?: string;
  items: Array<{ design_id: string; quantity: number }>;
}): Promise<ActionResult<Order>> {
  const session = await getCustomerSession();
  if (!session) {
    return {
      ok: false,
      message: "Please sign in with your verified email before placing an order.",
    };
  }

  const parsed = checkoutSchema.safeParse({
    ...input,
    customer_email: session.email,
  });
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message || "Please complete all fields.",
    };
  }

  const itemsParsed = orderItemsListSchema.safeParse(input.items);
  if (!itemsParsed.success) {
    return {
      ok: false,
      message:
        itemsParsed.error.issues[0]?.message || "Your shopping bag is empty.",
    };
  }

  const mergedItems = Array.from(
    itemsParsed.data.reduce((acc, item) => {
      acc.set(item.design_id, (acc.get(item.design_id) ?? 0) + item.quantity);
      return acc;
    }, new Map<string, number>())
  ).map(([design_id, quantity]) => ({ design_id, quantity }));

  try {
    const order = await createOrderRecord({
      ...parsed.data,
      customer_email: session.email,
      items: mergedItems,
    });
    await setCustomerSessionCookie({
      customerId: order.customer_id ?? null,
      email: session.email,
      name: parsed.data.customer_name,
    });
    updateTag("orders");
    updateTag("customers");
    updateTag("designs");
    return {
      ok: true,
      message: `Order ${order.order_number} confirmed.`,
      data: order,
    };
  } catch (error) {
    console.error("Order placement failed:", error);
    return {
      ok: false,
      message: getSafeErrorMessage(
        error,
        "Unable to place your order right now. Please try again shortly."
      ),
    };
  }
}
