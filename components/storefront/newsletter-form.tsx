"use client";

import React, { useState, useTransition } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { subscribeNewsletterAction } from "@/lib/actions/storefront";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [feedback, setFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await subscribeNewsletterAction(email);
      setFeedback(res);
      if (res.ok) setEmail("");
    });
  }

  return (
    <form onSubmit={onSubmit} className="w-full max-w-md space-y-3">
      <div className="flex flex-col sm:flex-row gap-2">
        <Input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email for private previews"
          className="h-12 flex-1"
        />
        <Button
          type="submit"
          size="lg"
          disabled={isPending}
          className="text-xs uppercase tracking-[0.18em]"
        >
          {isPending ? "Joining..." : "Subscribe"}
          <ArrowRight className="h-3.5 w-3.5" />
        </Button>
      </div>
      {feedback ? (
        <p
          className={`text-xs flex items-center gap-1.5 ${
            feedback.ok ? "text-emerald-800" : "text-destructive"
          }`}
        >
          {feedback.ok ? <CheckCircle2 className="h-3.5 w-3.5" /> : null}
          {feedback.message}
        </p>
      ) : null}
    </form>
  );
}
