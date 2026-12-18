"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Save } from "lucide-react";
import { designInputSchema } from "@/lib/validations";
import { createDesignAction, updateDesignAction } from "@/lib/actions/admin";
import type { Category, Design } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  GalleryUploader,
  ImageUploader,
} from "@/components/admin/image-uploader";

type DesignFormInput = z.input<typeof designInputSchema>;

export function DesignForm({
  categories,
  initialDesign,
}: {
  categories: Category[];
  initialDesign?: Design;
}) {
  const router = useRouter();
  const [feedback, setFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const [isFeatured, setIsFeatured] = useState(
    initialDesign?.is_featured ?? false
  );
  const [isActive, setIsActive] = useState(initialDesign?.is_active ?? true);
  const [primaryPhoto, setPrimaryPhoto] = useState(initialDesign?.photo ?? "");
  const [galleryUrls, setGalleryUrls] = useState<string[]>(
    initialDesign?.extra_photos ?? []
  );
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isDirty },
  } = useForm<DesignFormInput>({
    resolver: zodResolver(designInputSchema),
    defaultValues: {
      design_no: initialDesign?.design_no ?? "",
      item_name: initialDesign?.item_name ?? "",
      item_group_name: initialDesign?.item_group_name ?? "TOPS",
      category_id: initialDesign?.category_id ?? undefined,
      photo: initialDesign?.photo ?? "",
      icon_photo_url: initialDesign?.icon_photo_url ?? "",
      extra_photos_text: (initialDesign?.extra_photos ?? []).join("\n"),
      gross_weight: initialDesign?.gross_weight ?? "10.000",
      less_weight: initialDesign?.less_weight ?? "0.000",
      carat_weight: initialDesign?.carat_weight ?? "0.000",
      net_weight: initialDesign?.net_weight ?? "10.000",
      purity_name: initialDesign?.purity_name ?? "",
      purity: initialDesign?.purity ?? "",
      sale_rate: initialDesign?.sale_rate ?? "",
      metal_type: initialDesign?.metal_type ?? "Yellow Gold",
      description: initialDesign?.description ?? "",
      stock_qty: initialDesign?.stock_qty ?? 5,
      sku: initialDesign?.sku ?? "",
      is_featured: initialDesign?.is_featured ?? false,
      is_active: initialDesign?.is_active ?? true,
    },
  });

  function onSubmit(values: DesignFormInput) {
    setFeedback(null);
    startTransition(async () => {
      const payload = {
        ...values,
        category_id: values.category_id ? Number(values.category_id) : null,
      };
      const res = initialDesign
        ? await updateDesignAction(initialDesign.id, payload)
        : await createDesignAction(payload);

      setFeedback(res);
      if (res.ok) {
        router.push("/admin/products");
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
          className={`rounded-md border px-4 py-3 text-xs ${
            feedback.ok
              ? "bg-success-bg border-success-border text-success-fg"
              : "bg-danger-bg border-danger-border text-danger-fg"
          }`}
        >
          {feedback.message}
        </div>
      ) : null}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        <div className="space-y-1.5">
          <Label htmlFor="design_no">Design No *</Label>
          <Input id="design_no" placeholder="LT0018" {...register("design_no")} />
          {errors.design_no ? (
            <p className="text-xs text-destructive">
              {errors.design_no.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="item_name">Product Name *</Label>
          <Input
            id="item_name"
            placeholder="Ladies Tops"
            {...register("item_name")}
          />
          {errors.item_name ? (
            <p className="text-xs text-destructive">
              {errors.item_name.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="item_group_name">Item Group *</Label>
          <Input
            id="item_group_name"
            placeholder="TOPS / Mangalsutra / WATCH / BRACELET"
            {...register("item_group_name")}
          />
          {errors.item_group_name ? (
            <p className="text-xs text-destructive">
              {errors.item_group_name.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="category_id">Category</Label>
          <NativeSelect
            id="category_id"
            {...register("category_id")}
            className="h-11"
          >
            <option value="">Unassigned</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </NativeSelect>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="purity_name">Purity Name</Label>
          <Input
            id="purity_name"
            placeholder="22 KT"
            {...register("purity_name")}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="purity">Purity (%)</Label>
          <Input id="purity" placeholder="91.60" {...register("purity")} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="gross_weight">Gross Weight (g) *</Label>
          <Input
            id="gross_weight"
            className="font-mono"
            {...register("gross_weight")}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="less_weight">Less Weight (g)</Label>
          <Input
            id="less_weight"
            className="font-mono"
            {...register("less_weight")}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="net_weight">Net Weight (g) *</Label>
          <Input
            id="net_weight"
            className="font-mono"
            {...register("net_weight")}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="carat_weight">Carat Weight</Label>
          <Input
            id="carat_weight"
            className="font-mono"
            {...register("carat_weight")}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="sale_rate">Sale Rate (leave blank for Quote)</Label>
          <Input
            id="sale_rate"
            placeholder="15000.00"
            className="font-mono"
            {...register("sale_rate")}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="stock_qty">Stock Quantity</Label>
          <Input
            id="stock_qty"
            type="number"
            min={0}
            className="font-mono"
            {...register("stock_qty")}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="metal_type">Metal Tone</Label>
          <Input
            id="metal_type"
            placeholder="Yellow Gold"
            {...register("metal_type")}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="sku">SKU</Label>
          <Input
            id="sku"
            placeholder="RL-TOPS-LT0018"
            className="font-mono"
            {...register("sku")}
          />
        </div>
      </div>

      <div className="space-y-4 border-t border-border pt-5">
        <input type="hidden" {...register("photo")} />
        <ImageUploader
          id="photo"
          label="Primary Photo"
          required
          folder="products"
          value={primaryPhoto}
          onChange={(nextUrl) => {
            setPrimaryPhoto(nextUrl);
            setValue("photo", nextUrl, {
              shouldDirty: true,
              shouldValidate: true,
            });
          }}
          error={errors.photo?.message}
        />

        <input type="hidden" {...register("extra_photos_text")} />
        <GalleryUploader
          id="extra_photos_text"
          label="Gallery Photos"
          folder="products/gallery"
          urls={galleryUrls}
          onChange={(nextUrls) => {
            setGalleryUrls(nextUrls);
            setValue("extra_photos_text", nextUrls.join("\n"), {
              shouldDirty: true,
              shouldValidate: true,
            });
          }}
        />

        <div className="space-y-1.5">
          <Label htmlFor="description">Editorial Description</Label>
          <Textarea id="description" rows={3} {...register("description")} />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-8 border-t border-border pt-5">
        <div className="flex items-center gap-2.5">
          <Switch
            id="is_featured"
            checked={isFeatured}
            onCheckedChange={(checked) => {
              setIsFeatured(checked);
              setValue("is_featured", checked, { shouldDirty: true });
            }}
          />
          <Label htmlFor="is_featured" className="normal-case tracking-normal text-sm font-normal text-foreground cursor-pointer">
            Feature on Homepage
          </Label>
        </div>

        <div className="flex items-center gap-2.5">
          <Switch
            id="is_active"
            checked={isActive}
            onCheckedChange={(checked) => {
              setIsActive(checked);
              setValue("is_active", checked, { shouldDirty: true });
            }}
          />
          <Label htmlFor="is_active" className="normal-case tracking-normal text-sm font-normal text-foreground cursor-pointer">
            Active in Storefront
          </Label>
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/admin/products")}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={isPending || (Boolean(initialDesign) && !isDirty)}
        >
          <Save className="h-4 w-4" />
          {isPending
            ? "Saving..."
            : initialDesign
            ? "Save Changes"
            : "Create Product"}
        </Button>
      </div>
    </form>
  );
}
