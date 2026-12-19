import {
  pgTable,
  serial,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
} from "drizzle-orm/pg-core";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: text("role").notNull().default("customer"), // 'customer' | 'kitchen' | 'admin'
  phone: text("phone"),
  dietaryNotes: text("dietary_notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const menuItems = pgTable("menu_items", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  category: text("category").notNull(),
  description: text("description").notNull(),
  tastingNotes: text("tasting_notes"),
  pairingSuggestion: text("pairing_suggestion"),
  allergens: text("allergens"),
  priceCents: integer("price_cents").notNull(),
  imageUrl: text("image_url").notNull(),
  dietaryLabels: jsonb("dietary_labels").$type<string[]>().notNull().default([]),
  prepTimeMinutes: integer("prep_time_minutes").notNull().default(18),
  featured: boolean("featured").notNull().default(false),
  available: boolean("available").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  orderNumber: text("order_number").notNull().unique(),
  userId: integer("user_id").references(() => users.id, { onDelete: "set null" }),
  customerName: text("customer_name").notNull(),
  customerEmail: text("customer_email").notNull(),
  customerPhone: text("customer_phone").notNull(),
  fulfillmentType: text("fulfillment_type").notNull().default("dine_in"), // 'dine_in' | 'pickup' | 'delivery'
  tableOrAddress: text("table_or_address"),
  paymentMethod: text("payment_method").notNull().default("card"), // 'card' | 'apple_pay' | 'pay_at_table'
  paymentStatus: text("payment_status").notNull().default("paid"),
  status: text("status").notNull().default("placed"), // 'placed' | 'confirmed' | 'preparing' | 'ready' | 'completed' | 'cancelled'
  notes: text("notes"),
  subtotalCents: integer("subtotal_cents").notNull(),
  taxCents: integer("tax_cents").notNull(),
  serviceFeeCents: integer("service_fee_cents").notNull().default(0),
  totalCents: integer("total_cents").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const orderItems = pgTable("order_items", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  menuItemId: integer("menu_item_id").references(() => menuItems.id, {
    onDelete: "set null",
  }),
  itemName: text("item_name").notNull(),
  itemImage: text("item_image").notNull(),
  unitPriceCents: integer("unit_price_cents").notNull(),
  quantity: integer("quantity").notNull(),
});

export const reservations = pgTable("reservations", {
  id: serial("id").primaryKey(),
  confirmationCode: text("confirmation_code").notNull().unique(),
  userId: integer("user_id").references(() => users.id, { onDelete: "set null" }),
  customerName: text("customer_name").notNull(),
  customerEmail: text("customer_email").notNull(),
  customerPhone: text("customer_phone").notNull(),
  reservationDate: text("reservation_date").notNull(),
  timeSlot: text("time_slot").notNull(),
  guestCount: integer("guest_count").notNull(),
  seatingArea: text("seating_area").notNull().default("Main Dining Room"),
  occasion: text("occasion"),
  specialRequests: text("special_requests"),
  status: text("status").notNull().default("confirmed"), // 'confirmed' | 'seated' | 'completed' | 'cancelled'
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const MENU_CATEGORIES = [
  "Tasting Plates",
  "Artisanal Mains",
  "Chef's Signatures",
  "Accompaniments",
  "Patisserie",
  "Cellar & Botanicals",
] as const;

export const ORDER_STATUSES = [
  "placed",
  "confirmed",
  "preparing",
  "ready",
  "completed",
  "cancelled",
] as const;

export const RESERVATION_STATUSES = [
  "confirmed",
  "seated",
  "completed",
  "cancelled",
] as const;

export const SEATING_AREAS = [
  "Main Dining Room",
  "Chef's Counter",
  "Garden Terrace",
  "Private Salon",
] as const;

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Full name is required"),
  email: z.string().trim().email("Valid email address is required"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  phone: z.string().trim().optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Valid email address is required"),
  password: z.string().min(1, "Password is required"),
});

export const menuItemInputSchema = z.object({
  name: z.string().trim().min(2),
  category: z.string().trim().min(2),
  description: z.string().trim().min(10),
  tastingNotes: z.string().trim().optional().nullable(),
  pairingSuggestion: z.string().trim().optional().nullable(),
  allergens: z.string().trim().optional().nullable(),
  priceCents: z.number().int().positive(),
  imageUrl: z.string().trim().min(1),
  dietaryLabels: z.array(z.string()).default([]),
  prepTimeMinutes: z.number().int().min(1).max(180).default(18),
  featured: z.boolean().default(false),
  available: z.boolean().default(true),
});

export const createOrderSchema = z.object({
  customerName: z.string().trim().min(2),
  customerEmail: z.string().trim().email(),
  customerPhone: z.string().trim().min(5),
  fulfillmentType: z.enum(["dine_in", "pickup", "delivery"]).default("dine_in"),
  tableOrAddress: z.string().trim().optional().nullable(),
  paymentMethod: z.enum(["card", "apple_pay", "pay_at_table"]).default("card"),
  notes: z.string().trim().optional().nullable(),
  items: z
    .array(
      z.object({
        menuItemId: z.number().int().positive(),
        quantity: z.number().int().min(1).max(50),
      })
    )
    .min(1, "At least one item is required"),
});

export const createReservationSchema = z.object({
  customerName: z.string().trim().min(2),
  customerEmail: z.string().trim().email(),
  customerPhone: z.string().trim().min(5),
  reservationDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format"),
  timeSlot: z.string().trim().min(3),
  guestCount: z.number().int().min(1).max(20),
  seatingArea: z.string().trim().min(2).default("Main Dining Room"),
  occasion: z.string().trim().optional().nullable(),
  specialRequests: z.string().trim().optional().nullable(),
});

export type User = typeof users.$inferSelect;
export type MenuItem = typeof menuItems.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type OrderItem = typeof orderItems.$inferSelect;
export type Reservation = typeof reservations.$inferSelect;
