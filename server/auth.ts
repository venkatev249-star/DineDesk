import crypto from "crypto";
import type { Request, Response, NextFunction, CookieOptions } from "express";
import { eq } from "drizzle-orm";
import { getDb } from "./db.js";
import { users } from "../shared/schema.js";

const AUTH_COOKIE_NAME = "dinedesk_session";
const TOKEN_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

let cachedEphemeralSecret: string | null = null;

export function getAuthSecret(): string {
  const configured = process.env.AUTH_SECRET?.trim();
  if (configured) {
    if (configured.length < 32) {
      if (process.env.NODE_ENV === "production") {
        throw new Error(
          "AUTH_SECRET must be at least 32 characters in production."
        );
      }
      console.warn(
        "Warning: AUTH_SECRET is shorter than 32 characters; use a stronger secret."
      );
    }
    return configured;
  }

  if (
    process.env.NODE_ENV === "production" &&
    process.env.ALLOW_EPHEMERAL_AUTH_SECRET !== "true"
  ) {
    throw new Error(
      "AUTH_SECRET environment variable is required when NODE_ENV=production."
    );
  }

  if (!cachedEphemeralSecret) {
    cachedEphemeralSecret = crypto.randomBytes(32).toString("hex");
    console.warn(
      "AUTH_SECRET not set; using an ephemeral random session secret for this process."
    );
  }
  return cachedEphemeralSecret;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, key] = storedHash.split(":");
  if (!salt || !key) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(key, "hex");
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

interface SessionPayload {
  uid: number;
  role: string;
  exp: number;
}

export function signSessionToken(userId: number, role: string): string {
  const payload: SessionPayload = {
    uid: userId,
    role,
    exp: Date.now() + TOKEN_TTL_MS,
  };
  const data = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getAuthSecret())
    .update(data)
    .digest("base64url");
  return `${data}.${sig}`;
}

export function verifySessionToken(token: string): SessionPayload | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  const expectedSig = crypto
    .createHmac("sha256", getAuthSecret())
    .update(data)
    .digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(data, "base64url").toString("utf8")
    ) as SessionPayload;
    if (
      typeof parsed.uid !== "number" ||
      !Number.isInteger(parsed.uid) ||
      parsed.uid <= 0 ||
      typeof parsed.role !== "string" ||
      typeof parsed.exp !== "number" ||
      parsed.exp < Date.now()
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function isHttpsRequest(req: Request): boolean {
  const forwardedProto = req.headers["x-forwarded-proto"];
  const proto = Array.isArray(forwardedProto)
    ? forwardedProto[0]
    : forwardedProto;
  return Boolean(
    req.secure ||
      (typeof proto === "string" && proto.split(",")[0].trim() === "https")
  );
}

export function getSessionCookieOptions(req: Request): CookieOptions {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttpsRequest(req),
    path: "/",
  };
}

export function setAuthCookie(req: Request, res: Response, token: string) {
  res.cookie(AUTH_COOKIE_NAME, token, {
    ...getSessionCookieOptions(req),
    maxAge: TOKEN_TTL_MS,
  });
}

export function clearAuthCookie(req: Request, res: Response) {
  res.clearCookie(AUTH_COOKIE_NAME, getSessionCookieOptions(req));
}

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: string;
  phone: string | null;
  dietaryNotes: string | null;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export async function attachUser(
  req: Request,
  _res: Response,
  next: NextFunction
) {
  try {
    const bearer = req.headers.authorization?.startsWith("Bearer ")
      ? req.headers.authorization.slice(7)
      : undefined;
    const token = req.cookies?.[AUTH_COOKIE_NAME] || bearer;
    if (!token) return next();

    const payload = verifySessionToken(token);
    if (!payload) return next();

    const db = await getDb();
    const [found] = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
        phone: users.phone,
        dietaryNotes: users.dietaryNotes,
      })
      .from(users)
      .where(eq(users.id, payload.uid))
      .limit(1);

    if (found) {
      req.user = found;
    }
  } catch {
    // Ignore invalid auth gracefully for public routes
  }
  next();
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.user) {
    return res.status(401).json({ error: "Authentication required" });
  }
  next();
}

export function requireRole(...roles: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }
    if (!roles.includes(req.user.role)) {
      return res
        .status(403)
        .json({ error: "Insufficient permissions for this workspace" });
    }
    next();
  };
}
