import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import { connectDatabase } from "./config/db.js";
import { env, isProduction } from "./config/env.js";
import { errorHandler, notFound } from "./lib/http.js";
import { aiRoutes } from "./routes/ai.routes.js";
import { authRoutes } from "./routes/auth.routes.js";
import { learningRoutes } from "./routes/learning.routes.js";
import { progressRoutes } from "./routes/progress.routes.js";

const app = express();
const limiter = rateLimit({
  windowMs: 60_000,
  limit: 180,
  standardHeaders: "draft-7",
  legacyHeaders: false,
});
const aiLimiter = rateLimit({
  windowMs: 60_000,
  limit: 24,
  message: { message: "AI rate limit reached. Give it a minute and try again." },
});
const configuredOrigins = new Set(env.CLIENT_URL.split(",").map((origin) => origin.trim()));

function allowOrigin(origin?: string) {
  if (!origin || configuredOrigins.has(origin)) {
    return true;
  }

  // Vite takes the next available port in development. Keep direct API calls working locally.
  return !isProduction && /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin);
}

app.set("trust proxy", 1);
app.use(helmet());
app.use(
  cors({
    origin(origin, callback) {
      callback(null, allowOrigin(origin));
    },
    credentials: true,
  }),
);
app.use(limiter);
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, model: env.GEMINI_MODEL });
});
app.use("/api/auth", authRoutes);
app.use("/api/learning-paths", learningRoutes);
app.use("/api/ai", aiLimiter, aiRoutes);
app.use("/api/progress", progressRoutes);
app.use(notFound);
app.use(errorHandler);

connectDatabase()
  .then(() => {
    app.listen(env.PORT, () => console.log(`LearnForge API listening on ${env.PORT}`));
  })
  .catch((error) => {
    console.error("API startup failed", error);
    process.exit(1);
  });
