"use client";

import React, { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Send } from "lucide-react";
import { z } from "zod";
import { contactSchema } from "@/lib/validations";
import { submitContactAction } from "@/lib/actions/storefront";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type ContactValues = z.infer<typeof contactSchema>;

export function ContactForm() {
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(
    null
  );
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
  });

  function onSubmit(values: ContactValues) {
    startTransition(async () => {
      const res = await submitContactAction(values);
      setResult(res);
      if (res.ok) reset();
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {result ? (
        <div
          className={`p-4 border text-xs flex items-center gap-2 ${
            result.ok
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-red-50 border-red-200 text-red-800"
          }`}
        >
          {result.ok ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : null}
          {result.message}
        </div>
      ) : null}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="name">Your Name</Label>
          <Input id="name" placeholder="Full Name" {...register("name")} />
          {errors.name ? (
            <p className="text-xs text-red-700">{errors.name.message}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="email">Email Address</Label>
          <Input
            id="email"
            type="email"
            placeholder="you@example.com"
            {...register("email")}
          />
          {errors.email ? (
            <p className="text-xs text-red-700">{errors.email.message}</p>
          ) : null}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="phone">Phone (Optional)</Label>
          <Input id="phone" placeholder="+91 ..." {...register("phone")} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="subject">Subject</Label>
          <Input
            id="subject"
            placeholder="Rate quote / Private viewing / Sizing"
            {...register("subject")}
          />
          {errors.subject ? (
            <p className="text-xs text-red-700">{errors.subject.message}</p>
          ) : null}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="message">Message</Label>
        <Textarea
          id="message"
          rows={5}
          placeholder="Share the design number (e.g. Sutra0015) or questions about purity and customization..."
          {...register("message")}
        />
        {errors.message ? (
          <p className="text-xs text-red-700">{errors.message.message}</p>
        ) : null}
      </div>

      <Button type="submit" size="lg" disabled={isPending}>
        <Send className="h-4 w-4" />
        {isPending ? "Sending Inquiry..." : "Send Concierge Inquiry"}
      </Button>
    </form>
  );
}
