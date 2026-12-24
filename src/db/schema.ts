import {
  boolean,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const orderStatusEnum = pgEnum("order_status", [
  "created",
  "paid",
  "failed",
  "shipped",
  "delivered",
  "refunded",
]);

export type OrderStatus = (typeof orderStatusEnum.enumValues)[number];

export interface OrderLineComponent {
  productId: string;
  name: string;
  qty: number;
}

export interface OrderLineItem {
  productId: string;
  name: string;
  qty: number;
  unitPricePaise: number;
  shippingPaise: number;
  /** Populated for bundles so records show the exact physical boxes shipped. */
  bundleContents?: OrderLineComponent[];
}

export const products = pgTable("products", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  /** Price in paise (INR * 100), server-authoritative. */
  price: integer("price").notNull(),
  /** Shipping in paise (INR * 100). */
  shipping: integer("shipping").notNull().default(0),
  /** Available physical units. Bundles rely on component stock instead. */
  stock: integer("stock").notNull().default(0),
  /** Component product IDs for bundle SKUs (e.g. ["case-002", "case-0714"]). */
  bundleComponents: jsonb("bundle_components").$type<string[] | null>(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const orders = pgTable("orders", {
  id: uuid("id").defaultRandom().primaryKey(),
  customerName: text("customer_name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  shippingAddress: text("shipping_address").notNull(),
  items: jsonb("items").$type<OrderLineItem[]>().notNull(),
  /** Total amount in paise. */
  amount: integer("amount").notNull(),
  status: orderStatusEnum("status").notNull().default("created"),
  needsManualRefund: boolean("needs_manual_refund").notNull().default(false),
  statusNote: text("status_note"),
  razorpayOrderId: text("razorpay_order_id").notNull().unique(),
  razorpayPaymentId: text("razorpay_payment_id"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const webhookEvents = pgTable("webhook_events", {
  id: text("id").primaryKey(),
  eventType: text("event_type").notNull(),
  razorpayOrderId: text("razorpay_order_id"),
  processedAt: timestamp("processed_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});
