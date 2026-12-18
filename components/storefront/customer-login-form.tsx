"use client";

import React, { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, KeyRound, Mail, RotateCw } from "lucide-react";
import {
  requestCustomerOtpAction,
  verifyCustomerOtpAction,
} from "@/lib/actions/storefront";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function CustomerLoginForm({ nextPath }: { nextPath: string }) {
  const router = useRouter();
  const [step, setStep] = useState<"email" | "otp">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const [devPreviewCode, setDevPreviewCode] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setTimeout(() => {
      setCooldown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  function sendOtp(targetEmail: string) {
    setFeedback(null);
    startTransition(async () => {
      const res = await requestCustomerOtpAction(targetEmail);
      if (!res.ok) {
        setFeedback({ ok: false, message: res.message });
        return;
      }
      setDevPreviewCode(res.data?.devPreviewCode ?? null);
      setFeedback({ ok: true, message: res.message });
      setStep("otp");
      setCooldown(60);
    });
  }

  function handleRequestSubmit(e: React.FormEvent) {
    e.preventDefault();
    sendOtp(email);
  }

  function handleVerifySubmit(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    startTransition(async () => {
      const res = await verifyCustomerOtpAction({ email, code });
      if (!res.ok) {
        setFeedback({ ok: false, message: res.message });
        return;
      }
      setStep("email");
      setEmail("");
      setCode("");
      setCooldown(0);
      setDevPreviewCode(null);
      setFeedback(null);
      router.replace(nextPath);
      router.refresh();
    });
  }

  return (
    <div className="border border-border bg-card p-6 sm:p-10 space-y-6">
      <div className="space-y-2 text-center">
        <p className="text-[11px] uppercase tracking-[0.24em] text-gold-deep">
          Client Verification
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-normal text-foreground">
          {step === "email" ? "Sign In with Email" : "Enter Verification Code"}
        </h1>
        <p className="text-sm text-muted-foreground text-pretty">
          {step === "email"
            ? "We will send a one-time 6-digit code to verify your email and protect your orders."
            : `Enter the 6-digit code sent to ${email.trim().toLowerCase()}. Valid for 10 minutes.`}
        </p>
      </div>

      {feedback ? (
        <div
          className={`border px-4 py-3 text-xs text-pretty ${
            feedback.ok
              ? "bg-success-bg border-success-border text-success-fg"
              : "bg-danger-bg border-danger-border text-danger-fg"
          }`}
        >
          {feedback.message}
        </div>
      ) : null}

      {devPreviewCode ? (
        <div className="border border-warning-border bg-warning-bg px-4 py-3 text-xs text-warning-fg space-y-1 text-pretty">
          <p className="font-medium">Local Preview Code (until Resend is connected):</p>
          <p className="font-mono text-base font-semibold tracking-[0.22em]">
            {devPreviewCode}
          </p>
        </div>
      ) : null}

      {step === "email" ? (
        <form onSubmit={handleRequestSubmit} className="space-y-5">
          <div className="space-y-1.5">
            <Label htmlFor="customer-email">Email Address</Label>
            <Input
              id="customer-email"
              type="email"
              autoComplete="email"
              required
              autoFocus
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>

          <Button
            type="submit"
            size="lg"
            className="w-full text-xs uppercase tracking-[0.18em]"
            disabled={isPending}
          >
            <Mail className="h-4 w-4" />
            {isPending ? "Sending Code..." : "Send Verification Code"}
          </Button>
        </form>
      ) : (
        <form
          onSubmit={handleVerifySubmit}
          autoComplete="off"
          className="space-y-5"
        >
          <div className="space-y-1.5">
            <Label htmlFor="otp-code">6-Digit Code</Label>
            <Input
              id="otp-code"
              name="one-time-code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="\d{6}"
              maxLength={6}
              required
              autoFocus
              value={code}
              onChange={(e) =>
                setCode(e.target.value.replace(/\D/g, "").slice(0, 6))
              }
              placeholder="000000"
              className="h-12 text-center font-mono text-xl tracking-[0.38em]"
            />
          </div>

          <Button
            type="submit"
            size="lg"
            className="w-full text-xs uppercase tracking-[0.18em]"
            disabled={isPending || code.length !== 6}
          >
            <KeyRound className="h-4 w-4" />
            {isPending ? "Verifying..." : "Verify & Continue"}
          </Button>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
            <button
              type="button"
              disabled={isPending}
              onClick={() => {
                setStep("email");
                setCode("");
                setDevPreviewCode(null);
                setFeedback(null);
              }}
              className="inline-flex items-center gap-1 text-muted-foreground hover:text-primary cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Change email
            </button>

            <button
              type="button"
              disabled={isPending || cooldown > 0}
              onClick={() => sendOtp(email)}
              className="inline-flex items-center gap-1 text-primary hover:text-gold-deep disabled:opacity-50 cursor-pointer"
            >
              <RotateCw className="h-3.5 w-3.5" />
              {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend code"}
            </button>
          </div>
        </form>
      )}

      <div className="border-t border-border pt-4 text-center">
        <Link
          href="/products"
          className="text-xs text-muted-foreground hover:text-primary underline underline-offset-4"
        >
          Continue browsing jewellery
        </Link>
      </div>
    </div>
  );
}
