"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2, Save } from "lucide-react";
import { companySettingsSchema } from "@/lib/validations";
import { updateCompanySettingsAction } from "@/lib/actions/admin";
import type { Company, ThemePreset } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ImageUploader } from "@/components/admin/image-uploader";

type SettingsValues = z.input<typeof companySettingsSchema>;

const THEME_OPTIONS: Array<{
  value: ThemePreset;
  label: string;
  swatch: string;
  note: string;
}> = [
  {
    value: "emerald",
    label: "Atelier Emerald",
    swatch: "#132A22",
    note: "Deep forest velvet + warm ivory + burnished gold",
  },
  {
    value: "garnet",
    label: "Royal Garnet",
    swatch: "#3A151B",
    note: "Bridal maroon + warm ivory + burnished gold",
  },
  {
    value: "obsidian",
    label: "Deep Obsidian",
    swatch: "#1A1715",
    note: "Classic espresso charcoal + warm ivory + gold",
  },
];

export function SettingsForm({ company }: { company: Company }) {
  const router = useRouter();
  const [feedback, setFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  const [activeTheme, setActiveTheme] = useState<ThemePreset>(
    company.theme_preset ?? "emerald"
  );
  const [logoUrl, setLogoUrl] = useState(company.company_logo ?? "");

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isDirty },
  } = useForm<SettingsValues>({
    resolver: zodResolver(companySettingsSchema),
    defaultValues: {
      company_name: company.company_name,
      company_address: company.company_address,
      company_email: company.company_email,
      company_contact_number: company.company_contact_number,
      country_phone_code: company.country_phone_code,
      company_logo: company.company_logo ?? "",
      whatsapp_url: company.whatsapp_url ?? "",
      facebook_url: company.facebook_url ?? "",
      instagram_url: company.instagram_url ?? "",
      linkedin_url: company.linkedin_url ?? "",
      youtube_url: company.youtube_url ?? "",
      tagline: company.tagline,
      announcement_text: company.announcement_text,
      gst_number: company.gst_number ?? "",
      currency_symbol: company.currency_symbol,
      theme_preset: company.theme_preset ?? "emerald",
    },
  });

  function onSubmit(values: SettingsValues) {
    setFeedback(null);
    startTransition(async () => {
      const res = await updateCompanySettingsAction(values);
      setFeedback(res);
      if (res.ok) {
        reset(values);
        router.refresh();
      }
    });
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="rounded-lg border border-border bg-card p-6 sm:p-8 space-y-6"
    >
      {feedback ? (
        <div
          className={`rounded-md border px-4 py-3 text-xs flex items-center gap-2 ${
            feedback.ok
              ? "bg-success-bg border-success-border text-success-fg"
              : "bg-danger-bg border-danger-border text-danger-fg"
          }`}
        >
          {feedback.ok ? <CheckCircle2 className="h-4 w-4" /> : null}
          {feedback.message}
        </div>
      ) : null}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="space-y-1.5">
          <Label htmlFor="company_name">Store / Brand Name</Label>
          <Input id="company_name" {...register("company_name")} />
          {errors.company_name ? (
            <p className="text-xs text-destructive">
              {errors.company_name.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="tagline">Brand Tagline</Label>
          <Input id="tagline" {...register("tagline")} />
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="announcement_text">Top Announcement Bar Text</Label>
          <Input id="announcement_text" {...register("announcement_text")} />
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="company_address">Showroom Address</Label>
          <Textarea
            id="company_address"
            rows={2}
            {...register("company_address")}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="company_email">Contact Email</Label>
          <Input
            id="company_email"
            type="email"
            {...register("company_email")}
          />
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="country_phone_code">Code</Label>
            <Input
              id="country_phone_code"
              className="font-mono"
              {...register("country_phone_code")}
            />
          </div>
          <div className="space-y-1.5 col-span-2">
            <Label htmlFor="company_contact_number">Contact Phone</Label>
            <Input
              id="company_contact_number"
              className="font-mono"
              {...register("company_contact_number")}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="gst_number">GSTIN</Label>
          <Input
            id="gst_number"
            className="font-mono"
            {...register("gst_number")}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="currency_symbol">Currency Symbol</Label>
          <Input id="currency_symbol" {...register("currency_symbol")} />
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <input type="hidden" {...register("company_logo")} />
          <ImageUploader
            id="company_logo"
            label="Brand Icon / Logo"
            hint="Shown beside your company name (leave blank for default crest)"
            fit="contain"
            folder="branding"
            value={logoUrl}
            onChange={(nextUrl) => {
              setLogoUrl(nextUrl);
              setValue("company_logo", nextUrl, {
                shouldDirty: true,
                shouldValidate: true,
              });
            }}
            error={errors.company_logo?.message}
          />
        </div>
      </div>

      <div className="border-t border-border pt-5 space-y-3">
        <h3 className="text-sm font-semibold text-foreground">
          Storefront Signature Theme
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {THEME_OPTIONS.map((opt) => {
            const selected = activeTheme === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  setActiveTheme(opt.value);
                  setValue("theme_preset", opt.value, { shouldDirty: true });
                }}
                className={`text-left rounded-md border p-3.5 transition-all cursor-pointer ${
                  selected
                    ? "border-primary bg-muted ring-1 ring-primary"
                    : "border-border hover:border-input"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="h-5 w-5 rounded-full border border-black/15 shrink-0"
                    style={{ backgroundColor: opt.swatch }}
                  />
                  <span className="text-xs font-semibold text-foreground">
                    {opt.label}
                  </span>
                </div>
                <p className="text-[11px] text-muted-foreground mt-1.5">
                  {opt.note}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      <div className="border-t border-border pt-5 space-y-4">
        <h3 className="text-sm font-semibold text-foreground">Social Links</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="whatsapp_url">WhatsApp URL</Label>
            <Input id="whatsapp_url" {...register("whatsapp_url")} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="instagram_url">Instagram URL</Label>
            <Input id="instagram_url" {...register("instagram_url")} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="facebook_url">Facebook URL</Label>
            <Input id="facebook_url" {...register("facebook_url")} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="youtube_url">YouTube URL</Label>
            <Input id="youtube_url" {...register("youtube_url")} />
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <Button type="submit" disabled={isPending || !isDirty}>
          <Save className="h-4 w-4" />
          {isPending ? "Saving Settings..." : "Save Store Settings"}
        </Button>
      </div>
    </form>
  );
}
