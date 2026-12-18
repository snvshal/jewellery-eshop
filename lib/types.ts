export type ThemePreset = "emerald" | "garnet" | "obsidian";

export type Company = {
  id: string;
  company_logo: string | null;
  company_name: string;
  company_address: string;
  company_email: string;
  company_contact_number: string;
  country_phone_code: string;
  whatsapp_url: string | null;
  facebook_url: string | null;
  instagram_url: string | null;
  linkedin_url: string | null;
  youtube_url: string | null;
  tagline: string;
  announcement_text: string;
  gst_number: string | null;
  currency_symbol: string;
  theme_preset: ThemePreset;
  updated_at: string;
};

export type Category = {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  is_featured: boolean;
  sort_order: number;
  product_count?: number;
};

export type LessWeightItem = {
  item_id: number;
  item_type: string;
  weight: string;
  pcs: string;
  number: string;
  carat_weight: number;
  calculated_on_type: string;
  calculated_on: string;
};

export type Design = {
  id: string;
  design_no: string;
  slug: string;
  photo: string;
  icon_photo_url: string | null;
  attributes: string | null;
  gross_weight: string;
  less_weight: string;
  carat_weight: string;
  net_weight: string;
  less_weight_item: LessWeightItem[];
  less_weight_item_raw: string;
  created_at: string;
  purity_name: string | null;
  purity: string | null;
  sale_rate: string | null;
  sale_rate_number: number | null;
  item_name: string;
  item_group_name: string;
  extra_photos: string[];
  category_id: number | null;
  category_name: string | null;
  category_slug: string | null;
  description: string | null;
  metal_type: string;
  stock_qty: number;
  sku: string | null;
  is_featured: boolean;
  is_active: boolean;
  updated_at: string;
};

export type DesignFilterParams = {
  search?: string;
  categorySlug?: string;
  categoryId?: number;
  itemGroup?: string;
  purity?: string;
  metalType?: string;
  minPrice?: number;
  maxPrice?: number;
  minWeight?: number;
  maxWeight?: number;
  pricedOnly?: boolean;
  featuredOnly?: boolean;
  includeInactive?: boolean;
  sort?: "newest" | "price_asc" | "price_desc" | "weight_asc" | "weight_desc" | "name_asc";
  page?: number;
  perPage?: number;
};

export type PaginatedDesigns = {
  items: Design[];
  total: number;
  page: number;
  perPage: number;
  totalPages: number;
};

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "crafting"
  | "shipped"
  | "delivered"
  | "cancelled";

export type PaymentStatus = "pending" | "paid" | "refunded";

export type OrderItem = {
  id: string;
  order_id: string;
  design_id: string;
  design_no: string;
  item_name: string;
  photo: string;
  quantity: number;
  unit_price: number;
  net_weight: string;
  purity_name: string | null;
  is_quote_only: boolean;
};

export type Order = {
  id: string;
  order_number: string;
  customer_id: string | null;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_address: string;
  city: string;
  state: string;
  pincode: string;
  status: OrderStatus;
  payment_method: string;
  payment_status: PaymentStatus;
  subtotal: number;
  tax_amount: number;
  total_amount: number;
  notes: string | null;
  created_at: string;
  updated_at: string;
  items: OrderItem[];
};

export type Customer = {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string | null;
  city: string | null;
  state: string | null;
  pincode: string | null;
  created_at: string;
  order_count?: number;
  total_spent?: number;
};

export type ContactMessage = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  status: "unread" | "read" | "replied";
  created_at: string;
};

export type AdminDashboardStats = {
  totalDesigns: number;
  activeDesigns: number;
  lowStockDesigns: number;
  totalCategories: number;
  totalOrders: number;
  pendingOrders: number;
  totalRevenue: number;
  totalCustomers: number;
  unreadMessages: number;
  newsletterCount: number;
  recentOrders: Order[];
  lowStockItems: Design[];
  topOrderedDesigns: Array<{
    design_id: string;
    design_no: string;
    item_name: string;
    photo: string;
    units_ordered: number;
  }>;
};
