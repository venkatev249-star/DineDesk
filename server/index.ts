import "dotenv/config";
import express from "express";
import cookieParser from "cookie-parser";
import path from "path";
import fs from "fs";
import { closeDb, getDb, getDbMode, pingDb } from "./db.js";
import { attachUser, getAuthSecret } from "./auth.js";
import { seedDatabase } from "./seed.js";
import { authRouter } from "./routes/auth.js";
import { menuRouter } from "./routes/menu.js";
import { ordersRouter } from "./routes/orders.js";
import { reservationsRouter } from "./routes/reservations.js";
import { adminRouter } from "./routes/admin.js";

async function startServer() {
  // Validate auth secret policy on startup
  getAuthSecret();

  await getDb();
  await seedDatabase();

  const app = express();
  app.set("trust proxy", 1);
  app.disable("x-powered-by");

  app.use((_req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "DENY");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader(
      "Permissions-Policy",
      "camera=(), microphone=(), geolocation=()"
    );
    next();
  });

  app.use(express.json({ limit: "2mb" }));
  app.use(cookieParser());
  app.use(attachUser);

  // Health endpoint with live DB liveness ping for Google Cloud Run / Cloud SQL
  app.get("/api/health", async (_req, res) => {
    const health = await pingDb();
    const statusCode = health.ok ? 200 : 503;
    res.status(statusCode).json({
      status: health.ok ? "ok" : "error",
      service: "dinedesk",
      database: health.mode,
      latencyMs: health.latencyMs,
      timestamp: new Date().toISOString(),
    });
  });

  app.use("/api/auth", authRouter);
  app.use("/api/menu", menuRouter);
  app.use("/api/orders", ordersRouter);
  app.use("/api/reservations", reservationsRouter);
  app.use("/api/admin", adminRouter);

  const isProd = process.env.NODE_ENV === "production";

  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPublic = path.resolve(process.cwd(), "dist", "public");
    app.use(express.static(distPublic));
    app.get("*", (req, res, next) => {
      if (req.path.startsWith("/api/")) return next();
      const indexHtml = path.join(distPublic, "index.html");
      if (fs.existsSync(indexHtml)) {
        return res.sendFile(indexHtml);
      }
      return res.status(404).send("Application build not found");
    });
  }

  const port = Number(process.env.PORT || 5000);
  const server = app.listen(port, "0.0.0.0", () => {
    console.log(
      `DineDesk server running on http://localhost:${port} (${getDbMode()} mode)`
    );
  });

  const shutdown = async (signal: string) => {
    console.log(`Received ${signal}; shutting down DineDesk server...`);
    server.close(async () => {
      await closeDb();
      process.exit(0);
    });
    setTimeout(async () => {
      await closeDb();
      process.exit(1);
    }, 10_000).unref();
  };

  process.on("SIGINT", () => void shutdown("SIGINT"));
  process.on("SIGTERM", () => void shutdown("SIGTERM"));
}

startServer().catch((err) => {
  console.error("Failed to start DineDesk server:", err);
  process.exit(1);
});
