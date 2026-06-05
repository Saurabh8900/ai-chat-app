import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import passport from "passport";
import { env } from "./config/env.js";
import { configureGoogleAuth } from "./auth/google.js";
import { chatStreamRoutes } from "./routes/chatStream.js";
import { authRoutes, configureAppleAuth } from "./routes/auth.js";
import { chatRoutes } from "./routes/chats.js";
import { exportRoutes } from "./routes/exports.js";
import { fileRoutes } from "./routes/files.js";
import { userRoutes } from "./routes/user.js";

export const app = express();
export const googleReady = configureGoogleAuth();
export const appleReady = configureAppleAuth();

app.use(
  cors({
    origin: function (origin, callback) {
      // Allow all localhost origins in development for any port
      if (!origin || env.nodeEnv !== "production" || origin === env.clientUrl) {
        callback(null, true);
      } else {
        callback(null, false);
      }
    },
    credentials: true
  })
);
app.use(express.json({ limit: "2mb" }));
app.use(cookieParser());
app.use(passport.initialize());

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    googleReady,
    appleReady,
    provider: env.llmProvider,
    model: env.llmModel
  });
});

app.use("/api/auth", authRoutes(googleReady, appleReady));
app.use("/api/chat", chatStreamRoutes);
app.use("/api/chats", chatRoutes);
app.use("/api/files", fileRoutes);
app.use("/api/exports", exportRoutes);
app.use("/api/user", userRoutes);

app.use((error, _req, res, _next) => {
  const status = error.status || 500;
  res.status(status).json({ error: error.message || "Server error" });
});
