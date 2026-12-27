import dotenv from "dotenv";

dotenv.config();

export const ENV = {
  PORT: Number(process.env.PORT || 4000),
  FRONTEND_URL: process.env.FRONTEND_URL || "http://localhost:3000",
  AUTH_SECRET:
    process.env.AUTH_SECRET ||
    "tandoori-nights-paignton-local-dev-secret-key-2026-change-in-prod",
  NODE_ENV: process.env.NODE_ENV || "development",
};
