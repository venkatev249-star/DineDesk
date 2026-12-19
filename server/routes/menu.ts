import { Router } from "express";
import { asc, eq } from "drizzle-orm";
import { getDb } from "../db.js";
import { menuItems, menuItemInputSchema } from "../../shared/schema.js";
import { requireRole } from "../auth.js";

export const menuRouter = Router();

function toSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

menuRouter.get("/", async (req, res) => {
  try {
    const db = await getDb();
    const includeUnavailable = req.query.all === "true" && req.user?.role === "admin";
    const items = await db
      .select()
      .from(menuItems)
      .orderBy(asc(menuItems.id));

    const filtered = includeUnavailable ? items : items.filter((item) => item.available);
    return res.json({ items: filtered });
  } catch (err) {
    console.error("Get menu error:", err);
    return res.status(500).json({ error: "Failed to load culinary collection" });
  }
});

menuRouter.get("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: "Invalid dish ID" });
    }
    const db = await getDb();
    const [item] = await db
      .select()
      .from(menuItems)
      .where(eq(menuItems.id, id))
      .limit(1);

    if (!item) {
      return res.status(404).json({ error: "Dish not found" });
    }
    return res.json({ item });
  } catch (err) {
    console.error("Get dish error:", err);
    return res.status(500).json({ error: "Failed to load dish details" });
  }
});

menuRouter.post("/", requireRole("admin"), async (req, res) => {
  try {
    const parsed = menuItemInputSchema.safeParse(req.body);
    if (!parsed.success) {
      return res
        .status(400)
        .json({ error: parsed.error.issues[0]?.message || "Invalid menu item" });
    }
    const db = await getDb();
    const slug = `${toSlug(parsed.data.name)}-${Date.now().toString().slice(-4)}`;
    const [created] = await db
      .insert(menuItems)
      .values({
        ...parsed.data,
        slug,
      })
      .returning();

    return res.status(201).json({ item: created });
  } catch (err) {
    console.error("Create menu item error:", err);
    return res.status(500).json({ error: "Failed to create dish" });
  }
});

menuRouter.patch("/:id", requireRole("admin"), async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: "Invalid dish ID" });
    }
    const parsed = menuItemInputSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      return res
        .status(400)
        .json({ error: parsed.error.issues[0]?.message || "Invalid update" });
    }

    const db = await getDb();
    const [updated] = await db
      .update(menuItems)
      .set(parsed.data)
      .where(eq(menuItems.id, id))
      .returning();

    if (!updated) {
      return res.status(404).json({ error: "Dish not found" });
    }
    return res.json({ item: updated });
  } catch (err) {
    console.error("Update menu item error:", err);
    return res.status(500).json({ error: "Failed to update dish" });
  }
});

menuRouter.delete("/:id", requireRole("admin"), async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: "Invalid dish ID" });
    }
    const db = await getDb();
    const [deleted] = await db
      .delete(menuItems)
      .where(eq(menuItems.id, id))
      .returning({ id: menuItems.id });

    if (!deleted) {
      return res.status(404).json({ error: "Dish not found" });
    }
    return res.json({ ok: true, id: deleted.id });
  } catch (err) {
    console.error("Delete menu item error:", err);
    return res.status(500).json({ error: "Failed to remove dish" });
  }
});
