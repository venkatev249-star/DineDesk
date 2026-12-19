import { Router } from "express";
import { and, count, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "../db.js";
import {
  reservations,
  createReservationSchema,
  RESERVATION_STATUSES,
} from "../../shared/schema.js";
import { requireAuth, requireRole } from "../auth.js";
import { buildPaginationMeta, parsePagination } from "../pagination.js";

export const reservationsRouter = Router();

const TIME_SLOTS = [
  "17:30",
  "18:00",
  "18:30",
  "19:00",
  "19:30",
  "20:00",
  "20:30",
  "21:00",
  "21:30",
];

const MAX_TABLES_PER_SLOT = 6;

function generateConfirmationCode(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `RES-${num}`;
}

reservationsRouter.get("/availability", async (req, res) => {
  try {
    const date = String(req.query.date || "");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({ error: "Valid YYYY-MM-DD date required" });
    }

    const db = await getDb();
    const booked = await db
      .select()
      .from(reservations)
      .where(eq(reservations.reservationDate, date));

    const active = booked.filter((r) => r.status !== "cancelled");
    const slots = TIME_SLOTS.map((slot) => {
      const slotCount = active.filter((r) => r.timeSlot === slot).length;
      return {
        timeSlot: slot,
        remainingTables: Math.max(0, MAX_TABLES_PER_SLOT - slotCount),
        available: slotCount < MAX_TABLES_PER_SLOT,
      };
    });

    return res.json({ date, slots });
  } catch (err) {
    console.error("Availability error:", err);
    return res.status(500).json({ error: "Failed to check availability" });
  }
});

reservationsRouter.post("/", async (req, res) => {
  try {
    const parsed = createReservationSchema.safeParse(req.body);
    if (!parsed.success) {
      return res
        .status(400)
        .json({ error: parsed.error.issues[0]?.message || "Invalid booking" });
    }

    const db = await getDb();
    const existing = await db
      .select()
      .from(reservations)
      .where(
        and(
          eq(reservations.reservationDate, parsed.data.reservationDate),
          eq(reservations.timeSlot, parsed.data.timeSlot)
        )
      );

    const activeCount = existing.filter((r) => r.status !== "cancelled").length;
    if (activeCount >= MAX_TABLES_PER_SLOT) {
      return res.status(409).json({
        error: "That seating time has just filled. Please choose an adjacent slot.",
      });
    }

    const [created] = await db
      .insert(reservations)
      .values({
        confirmationCode: generateConfirmationCode(),
        userId: req.user?.id || null,
        customerName: parsed.data.customerName,
        customerEmail: parsed.data.customerEmail.toLowerCase(),
        customerPhone: parsed.data.customerPhone,
        reservationDate: parsed.data.reservationDate,
        timeSlot: parsed.data.timeSlot,
        guestCount: parsed.data.guestCount,
        seatingArea: parsed.data.seatingArea,
        occasion: parsed.data.occasion || null,
        specialRequests: parsed.data.specialRequests || null,
        status: "confirmed",
      })
      .returning();

    return res.status(201).json({ reservation: created });
  } catch (err) {
    console.error("Create reservation error:", err);
    return res.status(500).json({ error: "Failed to confirm reservation" });
  }
});

reservationsRouter.get("/my", requireAuth, async (req, res) => {
  try {
    const db = await getDb();
    const { page, limit, offset } = parsePagination(req.query, {
      defaultLimit: 20,
      maxLimit: 100,
    });

    const whereClause = eq(reservations.userId, req.user!.id);
    const [[{ total }], rows] = await Promise.all([
      db.select({ total: count() }).from(reservations).where(whereClause),
      db
        .select()
        .from(reservations)
        .where(whereClause)
        .orderBy(desc(reservations.createdAt))
        .limit(limit)
        .offset(offset),
    ]);

    return res.json({
      reservations: rows,
      pagination: buildPaginationMeta(page, limit, Number(total)),
    });
  } catch (err) {
    console.error("My reservations error:", err);
    return res.status(500).json({ error: "Failed to load reservations" });
  }
});

reservationsRouter.get("/lookup/:code", async (req, res) => {
  try {
    const code = req.params.code.trim().toUpperCase();
    const db = await getDb();
    const [found] = await db
      .select()
      .from(reservations)
      .where(eq(reservations.confirmationCode, code))
      .limit(1);

    if (!found) {
      return res.status(404).json({ error: "Reservation code not found" });
    }
    return res.json({ reservation: found });
  } catch (err) {
    console.error("Lookup reservation error:", err);
    return res.status(500).json({ error: "Failed to look up reservation" });
  }
});

reservationsRouter.post("/:id/cancel", requireAuth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: "Invalid reservation ID" });
    }
    const db = await getDb();
    const [existing] = await db
      .select()
      .from(reservations)
      .where(eq(reservations.id, id))
      .limit(1);

    if (!existing) {
      return res.status(404).json({ error: "Reservation not found" });
    }
    if (existing.userId !== req.user!.id && req.user!.role !== "admin") {
      return res.status(403).json({ error: "Not authorized to cancel this booking" });
    }

    const [updated] = await db
      .update(reservations)
      .set({ status: "cancelled" })
      .where(eq(reservations.id, id))
      .returning();

    return res.json({ reservation: updated });
  } catch (err) {
    console.error("Cancel reservation error:", err);
    return res.status(500).json({ error: "Failed to cancel reservation" });
  }
});

reservationsRouter.get("/", requireRole("admin"), async (req, res) => {
  try {
    const db = await getDb();
    const { page, limit, offset } = parsePagination(req.query, {
      defaultLimit: 25,
      maxLimit: 100,
    });

    const statusParam =
      typeof req.query.status === "string" ? req.query.status.trim() : "";
    const whereClause =
      statusParam &&
      (RESERVATION_STATUSES as readonly string[]).includes(statusParam)
        ? eq(reservations.status, statusParam)
        : undefined;

    const [[{ total }], rows] = await Promise.all([
      db.select({ total: count() }).from(reservations).where(whereClause),
      db
        .select()
        .from(reservations)
        .where(whereClause)
        .orderBy(desc(reservations.reservationDate), desc(reservations.createdAt))
        .limit(limit)
        .offset(offset),
    ]);

    return res.json({
      reservations: rows,
      pagination: buildPaginationMeta(page, limit, Number(total)),
    });
  } catch (err) {
    console.error("List reservations error:", err);
    return res.status(500).json({ error: "Failed to load reservations" });
  }
});

const reservationStatusSchema = z.object({
  status: z.enum(RESERVATION_STATUSES),
});

reservationsRouter.patch("/:id/status", requireRole("admin"), async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: "Invalid reservation ID" });
    }
    const parsed = reservationStatusSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid reservation status" });
    }

    const db = await getDb();
    const [updated] = await db
      .update(reservations)
      .set({ status: parsed.data.status })
      .where(eq(reservations.id, id))
      .returning();

    if (!updated) {
      return res.status(404).json({ error: "Reservation not found" });
    }
    return res.json({ reservation: updated });
  } catch (err) {
    console.error("Update reservation status error:", err);
    return res.status(500).json({ error: "Failed to update reservation" });
  }
});
