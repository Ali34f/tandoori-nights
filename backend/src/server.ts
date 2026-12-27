import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import { ENV } from "./config/env.js";
import authRoutes from "./routes/auth.js";

const app = express();

app.use(
  cors({
    origin: ENV.FRONTEND_URL,
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());

app.get("/health", (_req, res) => {
  res.status(200).json({
    status: "ok",
    service: "tandoori-nights-backend",
    timestamp: new Date().toISOString(),
  });
});

app.use("/api/auth", authRoutes);

app.listen(ENV.PORT, () => {
  console.log(
    `[tandoori-nights-backend] Listening on http://localhost:${ENV.PORT}`
  );
});
