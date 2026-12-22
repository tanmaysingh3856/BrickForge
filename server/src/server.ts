import express from "express";
import cors from "cors";
import { config } from "./config/index.js";
import { router } from "./routes.js";
import { errorMiddleware } from "./middleware/error.middleware.js";
import { rateLimiter } from "./middleware/rate-limiter.js";

const app = express();

// Trust proxy headers from Railway/Vercel so req.ip reflects real client.
app.set("trust proxy", 1);

// ---- Middleware ----
app.use(cors({ origin: config.corsOrigin }));
app.use(express.json({ limit: "256kb" }));
app.use("/api", rateLimiter);

// ---- Routes ----
app.use("/api", router);

// ---- Health check ----
app.get("/health", (_req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// ---- Error handler ----
app.use(errorMiddleware);

// ---- Start ----
app.listen(config.port, () => {
    console.log(`🧱 BrickForge API running on http://localhost:${config.port}`);
});

export default app;
