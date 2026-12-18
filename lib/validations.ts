import { z } from "zod";

export const adminLoginSchema = z.object({
  email: z.string().email("Enter a valid admin email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const companySettingsSchema = z.object({
  company_name: z.string().min(2, "Company name is required"),
  company_address: z.string().min(5, "Address is required"),
  company_email: z.string().email("Valid email is required"),
  company_contact_number: z.string().min(6, "Valid phone number is required"),
  country_phone_code: z.string().min(1, "Country code is required"),
  company_logo: z.string().optional().nullable(),
  whatsapp_url: z.string().optional().nullable(),
  facebook_url: z.string().optional().nullable(),
  instagram_url: z.string().optional().nullable(),
  linkedin_url: z.string().optional().nullable(),
  youtube_url: z.string().optional().nullable(),
  tagline: z.string().min(2, "Tagline is required"),
  announcement_text: z.string().min(4, "Announcement bar text is required"),
  gst_number: z.string().optional().nullable(),
  currency_symbol: z.string().min(1).max(4),
  theme_preset: z.enum(["emerald", "garnet", "obsidian"]).default("emerald"),
});

export const categoryInputSchema = z.object({
  name: z.string().min(2, "Category name must be at least 2 characters"),
  slug: z.string().optional(),
  description: z.string().optional().nullable(),
  image_url: z.string().optional().nullable(),
  is_featured: z.boolean().default(false),
  sort_order: z.coerce.number().int().min(0).default(0),
});

export const designInputSchema = z.object({
  design_no: z.string().min(2, "Design number is required"),
  item_name: z.string().min(2, "Product name is required"),
  item_group_name: z.string().min(2, "Item group is required"),
  category_id: z.coerce.number().int().positive().nullable().optional(),
  photo: z.string().url("Valid primary image URL is required"),
  icon_photo_url: z.string().optional().nullable(),
  extra_photos_text: z.string().optional(),
  gross_weight: z.string().min(1, "Gross weight is required"),
  less_weight: z.string().default("0.000"),
  carat_weight: z.string().default("0.000"),
  net_weight: z.string().min(1, "Net weight is required"),
  purity_name: z.string().optional().nullable(),
  purity: z.string().optional().nullable(),
  sale_rate: z.string().optional().nullable(),
  metal_type: z.string().default("Yellow Gold"),
  description: z.string().optional().nullable(),
  stock_qty: z.coerce.number().int().min(0).default(5),
  sku: z.string().optional().nullable(),
  is_featured: z.boolean().default(false),
  is_active: z.boolean().default(true),
});

export const checkoutSchema = z.object({
  customer_name: z.string().min(2, "Full name is required"),
  customer_email: z.string().email("Valid email address is required"),
  customer_phone: z.string().min(8, "Valid contact number is required"),
  shipping_address: z.string().min(6, "Street address is required"),
  city: z.string().min(2, "City is required"),
  state: z.string().min(2, "State is required"),
  pincode: z.string().min(4, "Postal / PIN code is required"),
  payment_method: z.enum(["bank_transfer", "upi_rtgs", "atelier_pickup", "atelier_quote"]),
  notes: z.string().optional(),
});

export const contactSchema = z.object({
  name: z.string().min(2, "Your name is required"),
  email: z.string().email("Valid email is required"),
  phone: z.string().optional(),
  subject: z.string().min(3, "Subject is required"),
  message: z.string().min(10, "Please share at least 10 characters"),
});

export const newsletterSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
});

export const customerOtpRequestSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
});

export const customerOtpVerifySchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Enter the 6-digit verification code"),
});

export const nonEmptyIdSchema = z
  .string()
  .trim()
  .min(1, "Invalid record identifier.")
  .max(128, "Invalid record identifier.");

export const positiveIntIdSchema = z
  .number()
  .int("Invalid category identifier.")
  .positive("Invalid category identifier.");

const optionalSaleRateSchema = z
  .string()
  .trim()
  .refine(
    (v) => v === "" || /^\d+(?:\.\d{1,2})?$/.test(v),
    "Enter a valid non-negative sale rate."
  )
  .nullable()
  .optional();

export const inventoryUpdateSchema = z.object({
  id: nonEmptyIdSchema,
  stockQty: z.number().int("Stock must be a whole number.").min(0).max(1000000),
  saleRate: optionalSaleRateSchema,
});

export const bulkInventoryUpdateSchema = z
  .array(
    z.object({
      id: nonEmptyIdSchema,
      stockQty: z
        .number()
        .int("Stock must be a whole number.")
        .min(0)
        .max(1000000),
      saleRate: optionalSaleRateSchema.transform((v) => v ?? null),
    })
  )
  .min(1, "Provide at least one inventory item to update.")
  .max(500, "Too many inventory updates in a single batch.");

export const designFlagToggleSchema = z.object({
  id: nonEmptyIdSchema,
  field: z.enum(["is_active", "is_featured"]),
  value: z.boolean(),
});

export const orderStatusUpdateSchema = z.object({
  id: nonEmptyIdSchema,
  status: z.enum([
    "pending",
    "confirmed",
    "crafting",
    "shipped",
    "delivered",
    "cancelled",
  ]),
  paymentStatus: z.enum(["pending", "paid", "refunded"]).optional(),
});

export const messageStatusUpdateSchema = z.object({
  id: nonEmptyIdSchema,
  status: z.enum(["unread", "read", "replied"]),
});

export const orderItemsListSchema = z
  .array(
    z.object({
      design_id: nonEmptyIdSchema,
      quantity: z.number().int("Quantity must be a whole number.").min(1).max(50),
    })
  )
  .min(1, "Your shopping bag is empty.")
  .max(50, "Too many line items in a single order.");
