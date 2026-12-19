import { Router } from "express";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "../db.js";
import { users, registerSchema, loginSchema } from "../../shared/schema.js";
import {
  hashPassword,
  verifyPassword,
  signSessionToken,
  setAuthCookie,
  clearAuthCookie,
  requireAuth,
} from "../auth.js";

export const authRouter = Router();

authRouter.post("/register", async (req, res) => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      return res
        .status(400)
        .json({ error: parsed.error.issues[0]?.message || "Invalid input" });
    }

    const db = await getDb();
    const email = parsed.data.email.toLowerCase();
    const [existing] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (existing) {
      return res
        .status(409)
        .json({ error: "An account with this email already exists" });
    }

    const [created] = await db
      .insert(users)
      .values({
        name: parsed.data.name,
        email,
        passwordHash: hashPassword(parsed.data.password),
        role: "customer",
        phone: parsed.data.phone || null,
      })
      .returning({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
        phone: users.phone,
        dietaryNotes: users.dietaryNotes,
      });

    const token = signSessionToken(created.id, created.role);
    setAuthCookie(req, res, token);
    return res.status(201).json({ user: created });
  } catch (err) {
    console.error("Register error:", err);
    return res.status(500).json({ error: "Failed to register account" });
  }
});

authRouter.post("/login", async (req, res) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res
        .status(400)
        .json({ error: parsed.error.issues[0]?.message || "Invalid credentials" });
    }

    const db = await getDb();
    const email = parsed.data.email.toLowerCase();
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (!user || !verifyPassword(parsed.data.password, user.passwordHash)) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const token = signSessionToken(user.id, user.role);
    setAuthCookie(req, res, token);
    return res.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        dietaryNotes: user.dietaryNotes,
      },
    });
  } catch (err) {
    console.error("Login error:", err);
    return res.status(500).json({ error: "Failed to sign in" });
  }
});

authRouter.post("/logout", (req, res) => {
  clearAuthCookie(req, res);
  res.json({ ok: true });
});

authRouter.get("/me", (req, res) => {
  if (!req.user) {
    return res.json({ user: null });
  }
  return res.json({ user: req.user });
});

const updateProfileSchema = z.object({
  name: z.string().trim().min(2),
  phone: z.string().trim().optional().nullable(),
  dietaryNotes: z.string().trim().optional().nullable(),
  newPassword: z.string().min(8).optional().or(z.literal("")),
});

authRouter.patch("/profile", requireAuth, async (req, res) => {
  try {
    const parsed = updateProfileSchema.safeParse(req.body);
    if (!parsed.success) {
      return res
        .status(400)
        .json({ error: parsed.error.issues[0]?.message || "Invalid profile data" });
    }

    const db = await getDb();
    const updates: Record<string, unknown> = {
      name: parsed.data.name,
      phone: parsed.data.phone || null,
      dietaryNotes: parsed.data.dietaryNotes || null,
    };
    if (parsed.data.newPassword && parsed.data.newPassword.length >= 6) {
      updates.passwordHash = hashPassword(parsed.data.newPassword);
    }

    const [updated] = await db
      .update(users)
      .set(updates)
      .where(eq(users.id, req.user!.id))
      .returning({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
        phone: users.phone,
        dietaryNotes: users.dietaryNotes,
      });

    return res.json({ user: updated });
  } catch (err) {
    console.error("Update profile error:", err);
    return res.status(500).json({ error: "Failed to update profile" });
  }
});
