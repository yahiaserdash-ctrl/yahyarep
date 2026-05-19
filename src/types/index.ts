export type Role = "SUPER_ADMIN" | "SALES_MANAGER" | "INVENTORY_MANAGER";

export type OrderStatus =
  | "NEW"
  | "PENDING"
  | "PROCESSING"
  | "SHIPPING"
  | "DELIVERED"
  | "CANCELLED";

export type PaymentMethod = "CASH" | "BANK_TRANSFER";

export type DiscountType = "NONE" | "PERCENTAGE" | "FIXED" | "COUPON";

export type StockMovementType = "IN" | "OUT" | "ADJUSTMENT";

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  isActive: boolean;
  createdAt: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  address: string;
  city?: string;
  notes?: string;
  createdAt: string;
  _count?: { orders: number };
  totalSpent?: number;
}

export interface Category {
  id: string;
  nameAr: string;
  nameEn: string;
  isActive: boolean;
  _count?: { products: number };
}

export interface Product {
  id: string;
  nameAr: string;
  nameEn: string;
  basePrice: number;
  categoryId: string;
  category?: Category;
  isActive: boolean;
  inventory?: Inventory;
}

export interface Inventory {
  id: string;
  productId: string;
  quantity: number;
  lowStockThreshold: number;
  product?: Product;
}

export interface StockMovement {
  id: string;
  inventoryId: string;
  type: StockMovementType;
  quantity: number;
  reason?: string;
  createdAt: string;
}

export interface OrderItem {
  id?: string;
  productId: string;
  product?: Product;
  quantity: number;
  unitPrice: number;
  customPrice: number;
  subtotal: number;
}

export interface Order {
  id: string;
  customerId: string;
  customer?: Customer;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  discountType: DiscountType;
  discountValue: number;
  couponId?: string;
  totalBefore: number;
  totalAfter: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  items: OrderItem[];
  statusHistory?: OrderStatusHistory[];
}

export interface OrderStatusHistory {
  id: string;
  orderId: string;
  status: OrderStatus;
  changedBy?: string;
  note?: string;
  changedAt: string;
  user?: { name: string };
}

export interface Coupon {
  id: string;
  code: string;
  type: DiscountType;
  value: number;
  maxUses?: number;
  usedCount: number;
  isActive: boolean;
  expiresAt?: string;
}

export interface CreateOrderInput {
  customer: {
    name: string;
    phone: string;
    address: string;
    city?: string;
  };
  items: {
    productId: string;
    quantity: number;
    customPrice?: number;
  }[];
  paymentMethod: PaymentMethod;
  discountType: DiscountType;
  discountValue?: number;
  couponCode?: string;
  notes?: string;
}

export interface DashboardStats {
  totalOrdersToday: number;
  totalRevenueToday: number;
  totalOrdersMonth: number;
  totalRevenueMonth: number;
  ordersByStatus: Record<OrderStatus, number>;
  topProducts: { nameAr: string; nameEn: string; count: number; revenue: number }[];
  lowStockProducts: { nameAr: string; nameEn: string; quantity: number; threshold: number }[];
  revenueChart: { date: string; revenue: number; orders: number }[];
}

export interface ReportFilters {
  from: string;
  to: string;
  groupBy?: "day" | "week" | "month";
}

export interface SalesReport {
  period: string;
  orders: number;
  revenue: number;
  discounts: number;
  netRevenue: number;
}
