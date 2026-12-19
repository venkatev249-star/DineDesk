import { Router } from "express";
import { and, count, desc, eq, inArray, type SQL } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "../db.js";
import {
  menuItems,
  orderItems,
  orders,
  createOrderSchema,
  ORDER_STATUSES,
} from "../../shared/schema.js";
import { requireAuth, requireRole } from "../auth.js";
import { buildPaginationMeta, parsePagination } from "../pagination.js";

export const ordersRouter = Router();

function generateOrderNumber(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `DD-${num}`;
}

async function attachOrderItems(orderRows: (typeof orders.$inferSelect)[]) {
  if (orderRows.length === 0) return [];
  const db = await getDb();
  const ids = orderRows.map((o) => o.id);
  const items = await db
    .select()
    .from(orderItems)
    .where(inArray(orderItems.orderId, ids));

  const map = new Map<number, typeof items>();
  for (const item of items) {
    const list = map.get(item.orderId) || [];
    list.push(item);
    map.set(item.orderId, list);
  }
  return orderRows.map((o) => ({
    ...o,
    items: map.get(o.id) || [],
  }));
}

ordersRouter.post("/", async (req, res) => {
  try {
    const parsed = createOrderSchema.safeParse(req.body);
    if (!parsed.success) {
      return res
        .status(400)
        .json({ error: parsed.error.issues[0]?.message || "Invalid order data" });
    }

    const db = await getDb();
    const itemIds = parsed.data.items.map((i) => i.menuItemId);
    const dbItems = await db
      .select()
      .from(menuItems)
      .where(inArray(menuItems.id, itemIds));

    const itemMap = new Map(dbItems.map((m) => [m.id, m]));
    let subtotalCents = 0;

    const preparedItems: {
      menuItemId: number;
      itemName: string;
      itemImage: string;
      unitPriceCents: number;
      quantity: number;
    }[] = [];

    for (const reqItem of parsed.data.items) {
      const found = itemMap.get(reqItem.menuItemId);
      if (!found || !found.available) {
        return res.status(400).json({
          error: `Selected dish (#${reqItem.menuItemId}) is currently unavailable`,
        });
      }
      subtotalCents += found.priceCents * reqItem.quantity;
      preparedItems.push({
        menuItemId: found.id,
        itemName: found.name,
        itemImage: found.imageUrl,
        unitPriceCents: found.priceCents,
        quantity: reqItem.quantity,
      });
    }

    const taxCents = Math.round(subtotalCents * 0.085);
    const serviceFeeCents =
      parsed.data.fulfillmentType === "delivery" ? 1200 : 0;
    const totalCents = subtotalCents + taxCents + serviceFeeCents;

    const [createdOrder] = await db
      .insert(orders)
      .values({
        orderNumber: generateOrderNumber(),
        userId: req.user?.id || null,
        customerName: parsed.data.customerName,
        customerEmail: parsed.data.customerEmail.toLowerCase(),
        customerPhone: parsed.data.customerPhone,
        fulfillmentType: parsed.data.fulfillmentType,
        tableOrAddress: parsed.data.tableOrAddress || null,
        paymentMethod: parsed.data.paymentMethod,
        paymentStatus:
          parsed.data.paymentMethod === "pay_at_table" ? "pending" : "paid",
        status: "placed",
        notes: parsed.data.notes || null,
        subtotalCents,
        taxCents,
        serviceFeeCents,
        totalCents,
      })
      .returning();

    const insertedItems = await db
      .insert(orderItems)
      .values(
        preparedItems.map((i) => ({
          ...i,
          orderId: createdOrder.id,
        }))
      )
      .returning();

    return res.status(201).json({
      order: {
        ...createdOrder,
        items: insertedItems,
      },
    });
  } catch (err) {
    console.error("Create order error:", err);
    return res.status(500).json({ error: "Failed to place order" });
  }
});

ordersRouter.get("/my", requireAuth, async (req, res) => {
  try {
    const db = await getDb();
    const { page, limit, offset } = parsePagination(req.query, {
      defaultLimit: 20,
      maxLimit: 100,
    });

    const whereClause = eq(orders.userId, req.user!.id);
    const [[{ total }], myOrders] = await Promise.all([
      db.select({ total: count() }).from(orders).where(whereClause),
      db
        .select()
        .from(orders)
        .where(whereClause)
        .orderBy(desc(orders.createdAt))
        .limit(limit)
        .offset(offset),
    ]);

    const enriched = await attachOrderItems(myOrders);
    return res.json({
      orders: enriched,
      pagination: buildPaginationMeta(page, limit, Number(total)),
    });
  } catch (err) {
    console.error("My orders error:", err);
    return res.status(500).json({ error: "Failed to fetch orders" });
  }
});

ordersRouter.get("/track/:orderNumber", async (req, res) => {
  try {
    const code = req.params.orderNumber.trim().toUpperCase();
    const db = await getDb();
    const [order] = await db
      .select()
      .from(orders)
      .where(eq(orders.orderNumber, code))
      .limit(1);

    if (!order) {
      return res.status(404).json({ error: "Order reference not found" });
    }
    const [enriched] = await attachOrderItems([order]);
    return res.json({ order: enriched });
  } catch (err) {
    console.error("Track order error:", err);
    return res.status(500).json({ error: "Failed to track order" });
  }
});

ordersRouter.get("/", requireRole("kitchen", "admin"), async (req, res) => {
  try {
    const db = await getDb();
    const { page, limit, offset } = parsePagination(req.query, {
      defaultLimit: 25,
      maxLimit: 100,
    });

    const statusParam =
      typeof req.query.status === "string" ? req.query.status.trim() : "";
    const conditions: SQL[] = [];

    if (statusParam === "active") {
      conditions.push(
        inArray(orders.status, ["placed", "confirmed", "preparing", "ready"])
      );
    } else if (
      statusParam &&
      (ORDER_STATUSES as readonly string[]).includes(statusParam)
    ) {
      conditions.push(eq(orders.status, statusParam));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [[{ total }], pageOrders] = await Promise.all([
      db.select({ total: count() }).from(orders).where(whereClause),
      db
        .select()
        .from(orders)
        .where(whereClause)
        .orderBy(desc(orders.createdAt))
        .limit(limit)
        .offset(offset),
    ]);

    const enriched = await attachOrderItems(pageOrders);
    return res.json({
      orders: enriched,
      pagination: buildPaginationMeta(page, limit, Number(total)),
    });
  } catch (err) {
    console.error("List orders error:", err);
    return res.status(500).json({ error: "Failed to load orders" });
  }
});

const statusUpdateSchema = z.object({
  status: z.enum(ORDER_STATUSES),
});

ordersRouter.patch(
  "/:id/status",
  requireRole("kitchen", "admin"),
  async (req, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: "Invalid order ID" });
      }
      const parsed = statusUpdateSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid status value" });
      }

      const db = await getDb();
      const [updated] = await db
        .update(orders)
        .set({
          status: parsed.data.status,
          updatedAt: new Date(),
        })
        .where(eq(orders.id, id))
        .returning();

      if (!updated) {
        return res.status(404).json({ error: "Order not found" });
      }
      const [enriched] = await attachOrderItems([updated]);
      return res.json({ order: enriched });
    } catch (err) {
      console.error("Update order status error:", err);
      return res.status(500).json({ error: "Failed to update order status" });
    }
  }
);
