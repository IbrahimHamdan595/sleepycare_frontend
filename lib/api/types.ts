// Auth Types
export interface TokenResponse {
  access_token: string;
  token_type: string;
}

export interface UserRead {
  id: string;
  name: string;
  email: string;
  role: string;
  provider: string;
  created_at: string;
  orders_count: number;
}

export interface UserCreate {
  name: string;
  email: string;
  password: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  new_password: string;
}

// Product Types
export interface ProductRead {
  id: string;
  name: string;
  description: string | null;
  price: number;
  stock: number;
  image_url: string | null;
  category_id: string | null;
}

export interface ProductCreate {
  name: string;
  description?: string | null;
  price: number;
  stock: number;
  image_url?: string | null;
  category_id?: string | null;
}

export interface ProductUpdate {
  name?: string | null;
  description?: string | null;
  price?: number | null;
  stock?: number | null;
  image_url?: string | null;
  category_id?: string | null;
}

// Category Types
export interface CategoryRead {
  id: string;
  name: string;
  description: string | null;
  icon: string | null;
}

export interface CategoryCreate {
  name: string;
  description?: string | null;
  icon?: string | null;
}

export interface CategoryUpdate {
  name?: string | null;
  description?: string | null;
  icon?: string | null;
}

// Order Types
// Prices are set by the server from its own product list.
export interface OrderItemCreate {
  product_id: string;
  quantity: number; // 1 to 10,000
}

export interface OrderItemRead {
  product_id: string;
  /** The name when it was bought; null on orders placed before names were saved. */
  product_name: string | null;
  quantity: number;
  unit_price: number;
}

export interface ShippingInfo {
  full_name: string;
  phone: string;
  address: string;
  city: string;
  governorate: string;
  notes?: string | null;
}

export interface OrderCreate {
  items: OrderItemCreate[];
  shipping: ShippingInfo;
  payment_method: 'cash_on_delivery';
}

export interface OrderRead {
  id: string;
  user_id: string;
  status: string;
  subtotal: number;
  delivery_fee: number;
  tax: number;
  /** What the customer pays the courier. */
  total_amount: number;
  payment_method: string;
  /** Null on orders placed before addresses were saved. */
  shipping: ShippingInfo | null;
  created_at: string; // ISO 8601 datetime string
  items: OrderItemRead[];
  /** Only in admin responses. */
  customer?: { name: string; email: string };
}

export interface OrderUpdate {
  status?: string;
}

// Cart Types (for frontend use)
export interface CartItem {
  product_id: string;
  quantity: number;
}

// Transaction Types
export interface TransactionCreate {
  order_id: string;
  amount: number;
  payment_method: string;
  status?: string;
}

export interface TransactionRead {
  id: string;
  order_id: string;
  amount: number;
  payment_method: string;
  status: string;
  created_at: string;
}

// Partner Types
export interface PartnerRead {
  id: string;
  name: string;
  icon: string;
  created_at: string;
  updated_at: string;
}

export interface PartnerCreate {
  name: string;
  icon: string;
}

export interface PartnerUpdate {
  name?: string | null;
  icon?: string | null;
}

// Upload Types
export interface PresignedUrlRequest {
  filename: string;
  content_type: string;
}

export interface PresignedUrlResponse {
  upload_url: string;
  file_url: string;
  key: string;
}
