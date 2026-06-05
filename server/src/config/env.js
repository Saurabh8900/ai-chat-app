import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

dotenv.config();

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

export const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: Number(process.env.PORT || 8080),
  mongoUri: process.env.MONGO_URI || "mongodb://127.0.0.1:27017/aiquanta",
  clientUrl: process.env.CLIENT_URL || "http://localhost:5173",
  apiUrl: process.env.API_URL || "http://localhost:8080",
  jwtSecret: process.env.JWT_SECRET || "dev-secret-change-me",
  googleClientId: process.env.GOOGLE_CLIENT_ID || "",
  googleClientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
  // Apple Sign In
  appleServiceId: process.env.APPLE_SERVICE_ID || "",
  appleTeamId: process.env.APPLE_TEAM_ID || "",
  appleKeyId: process.env.APPLE_KEY_ID || "",
  applePrivateKeyPath: process.env.APPLE_PRIVATE_KEY_PATH || "",
  applePrivateKey: process.env.APPLE_PRIVATE_KEY || "",
  allowDevLogin: process.env.ALLOW_DEV_LOGIN !== "false",
  uploadMaxMb: Number(process.env.UPLOAD_MAX_MB || 50),
  uploadsDir: process.env.UPLOADS_DIR || path.join(root, "uploads"),
  llmProvider: process.env.LLM_PROVIDER || "groq",
  llmModel: process.env.LLM_MODEL || "llama-3.1-8b-instant",
  ollamaUrl: process.env.OLLAMA_URL || "http://localhost:11434",
  openAiBaseUrl:
    process.env.OPENAI_COMPATIBLE_BASE_URL || "https://api.groq.com/openai/v1",
  openAiApiKey: process.env.OPENAI_COMPATIBLE_API_KEY || "",
  // Search configuration
  searchApiKey: process.env.SEARCH_API_KEY || "",
  searchEngineId: process.env.SEARCH_ENGINE_ID || ""
};
