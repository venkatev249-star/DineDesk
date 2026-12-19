import { Router } from "express";
import { count, desc, eq, gte, inArray, ne, sql, and } from "drizzle-orm";
import { getDb } from "../db.js";
import {
  menuItems,
  orderItems,
  orders,
  reservations,
  users,
} from "../../shared/schema.js";
import { requireRole } from "../auth.js";
import { buildPaginationMeta, parsePagination } from "../pagination.js";

export const adminRouter = Router();

adminRouter.use(requireRole("admin"));

adminRouter.get("/analytics", async (req, res) => {
  try {
    const db = await getDb();
    const { page, limit, offset } = parsePagination(
      {
        page: req.query.customersPage ?? req.query.page,
        limit: req.query.customersLimit ?? req.query.limit,
      },
      { defaultLimit: 20, maxLimit: 100 }
    );

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setHours(0, 0, 0, 0);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);

    const [
      [orderTotals],
      [customerCountRow],
      [activeResRow],
      [menuCountRow],
      topDishRows,
      categoryRows,
      recentOrderRows,
      customerRows,
    ] = await Promise.all([
      db
        .select({
          totalOrders: count(),
          nonCancelledCount: sql<number>`count(*) filter (where ${orders.status} <> 'cancelled')`,
          totalRevenueCents: sql<number>`coalesce(sum(case when ${orders.status} <> 'cancelled' then ${orders.totalCents} else 0 end), 0)`,
        })
        .from(orders),
      db
        .select({ value: count() })
        .from(users)
        .where(eq(users.role, "customer")),
      db
        .select({ value: count() })
        .from(reservations)
        .where(inArray(reservations.status, ["confirmed", "seated"])),
      db.select({ value: count() }).from(menuItems),
      db
        .select({
          name: orderItems.itemName,
          quantity: sql<number>`coalesce(sum(${orderItems.quantity}), 0)`,
          revenueCents: sql<number>`coalesce(sum(${orderItems.unitPriceCents} * ${orderItems.quantity}), 0)`,
        })
        .from(orderItems)
        .innerJoin(orders, eq(orderItems.orderId, orders.id))
        .where(ne(orders.status, "cancelled"))
        .groupBy(orderItems.itemName)
        .orderBy(
          desc(sql`coalesce(sum(${orderItems.unitPriceCents} * ${orderItems.quantity}), 0)`)
        )
        .limit(6),
      db
        .select({
          category: sql<string>`coalesce(${menuItems.category}, 'Other')`,
          revenueCents: sql<number>`coalesce(sum(${orderItems.unitPriceCents} * ${orderItems.quantity}), 0)`,
        })
        .from(orderItems)
        .innerJoin(orders, eq(orderItems.orderId, orders.id))
        .leftJoin(menuItems, eq(orderItems.menuItemId, menuItems.id))
        .where(ne(orders.status, "cancelled"))
        .groupBy(sql`coalesce(${menuItems.category}, 'Other')`)
        .orderBy(
          desc(sql`coalesce(sum(${orderItems.unitPriceCents} * ${orderItems.quantity}), 0)`)
        ),
      db
        .select({
          createdAt: orders.createdAt,
          totalCents: orders.totalCents,
        })
        .from(orders)
        .where(
          and(ne(orders.status, "cancelled"), gte(orders.createdAt, sevenDaysAgo))
        ),
      db
        .select({
          id: users.id,
          name: users.name,
          email: users.email,
          phone: users.phone,
          createdAt: users.createdAt,
        })
        .from(users)
        .where(eq(users.role, "customer"))
        .orderBy(desc(users.createdAt))
        .limit(limit)
        .offset(offset),
    ]);

    const totalOrders = Number(orderTotals?.totalOrders ?? 0);
    const nonCancelledCount = Number(orderTotals?.nonCancelledCount ?? 0);
    const totalRevenueCents = Number(orderTotals?.totalRevenueCents ?? 0);
    const avgOrderCents =
      nonCancelledCount > 0
        ? Math.round(totalRevenueCents / nonCancelledCount)
        : 0;
    const customerCount = Number(customerCountRow?.value ?? 0);
    const activeReservations = Number(activeResRow?.value ?? 0);
    const menuCount = Number(menuCountRow?.value ?? 0);

    const dailyMap = new Map<
      string,
      { date: string; revenueCents: number; orders: number }
    >();
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      dailyMap.set(key, { date: key, revenueCents: 0, orders: 0 });
    }
    for (const o of recentOrderRows) {
      const key = new Date(o.createdAt).toISOString().slice(0, 10);
      const entry = dailyMap.get(key);
      if (entry) {
        entry.revenueCents += Number(o.totalCents);
        entry.orders += 1;
      }
    }

    return res.json({
      summary: {
        totalRevenueCents,
        totalOrders,
        avgOrderCents,
        customerCount,
        activeReservations,
        menuCount,
      },
      topDishes: topDishRows.map((d) => ({
        name: d.name,
        quantity: Number(d.quantity),
        revenueCents: Number(d.revenueCents),
      })),
      categoryBreakdown: categoryRows.map((c) => ({
        category: c.category,
        revenueCents: Number(c.revenueCents),
      })),
      dailyRevenue: Array.from(dailyMap.values()),
      customers: customerRows,
      customersPagination: buildPaginationMeta(page, limit, customerCount),
    });
  } catch (err) {
    console.error("Analytics error:", err);
    return res.status(500).json({ error: "Failed to load analytics" });
  }
});

adminRouter.get("/sales-report.csv", async (req, res) => {
  try {
    const db = await getDb();
    const { limit, offset } = parsePagination(req.query, {
      defaultLimit: 1000,
      maxLimit: 5000,
    });

    const reportOrders = await db
      .select()
      .from(orders)
      .orderBy(desc(orders.createdAt))
      .limit(limit)
      .offset(offset);

    const header = [
      "Order Number",
      "Customer",
      "Email",
      "Fulfillment",
      "Payment Method",
      "Status",
      "Subtotal ($)",
      "Tax ($)",
      "Total ($)",
      "Created At",
    ].join(",");

    const lines = reportOrders.map((o) =>
      [
        o.orderNumber,
        `"${o.customerName.replace(/"/g, '""')}"`,
        o.customerEmail,
        o.fulfillmentType,
        o.paymentMethod,
        o.status,
        (o.subtotalCents / 100).toFixed(2),
        (o.taxCents / 100).toFixed(2),
        (o.totalCents / 100).toFixed(2),
        new Date(o.createdAt).toISOString(),
      ].join(",")
    );

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="dinedesk-sales-report.csv"'
    );
    return res.send([header, ...lines].join("\n"));
  } catch (err) {
    console.error("CSV export error:", err);
    return res.status(500).json({ error: "Failed to generate sales report" });
  }
});
