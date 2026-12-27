import { randomUUID } from "node:crypto";
import { Router } from "express";
import { z } from "zod";
import { ENV } from "../config/env.js";
import {
  SESSION_TTL_SECONDS,
  signSessionToken,
  verifySessionToken,
} from "../lib/jwt.js";
import { hashPassword, verifyPassword } from "../lib/password.js";
import {
  consumePasswordResetToken,
  createPasswordResetToken,
  createUser,
  findUserByEmail,
  findUserById,
  revokeTokenJti,
  sanitizeUser,
  updateUserRecord,
} from "../lib/store.js";
import {
  clearSessionCookie,
  extractRawToken,
  requireAuth,
  setSessionCookie,
  type AuthenticatedRequest,
} from "../middleware/auth.js";

const router = Router();

const registerBodySchema = z.object({
  name: z.string().trim().min(2, "Full name must be at least 2 characters"),
  email: z.string().trim().email("Please provide a valid email address"),
  phone: z.string().trim().min(8, "Please provide a valid UK phone number"),
  postcode: z.string().trim().min(4, "Please provide a valid postcode"),
  defaultAddress: z.string().trim().optional(),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

const loginBodySchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

const updateProfileSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").optional(),
  phone: z.string().trim().min(8, "Valid UK phone required").optional(),
  defaultAddress: z.string().trim().min(4, "Address is required").optional(),
  defaultPostcode: z.string().trim().min(4, "Postcode is required").optional(),
  dietaryPreferences: z.array(z.string()).optional(),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z.string().min(6, "New password must be at least 6 characters"),
});

const resetRequestSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
});

const confirmResetSchema = z.object({
  token: z.string().trim().min(6, "Reset token is required"),
  newPassword: z.string().min(6, "New password must be at least 6 characters"),
});

router.post("/register", (req, res) => {
  const parsed = registerBodySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: "Validation failed",
      details: parsed.error.flatten().fieldErrors,
    });
    return;
  }

  try {
    const userRecord = createUser(parsed.data);
    const token = signSessionToken(
      userRecord.id,
      userRecord.email,
      randomUUID()
    );
    setSessionCookie(res, token);
    res.status(201).json({
      message: "Account created successfully",
      user: sanitizeUser(userRecord),
      token,
      tokenType: "Bearer",
      expiresIn: SESSION_TTL_SECONDS,
    });
  } catch (err) {
    if (err instanceof Error && err.message === "EMAIL_EXISTS") {
      res
        .status(409)
        .json({ error: "An account with this email already exists" });
      return;
    }
    res.status(400).json({ error: "Invalid request payload" });
  }
});

router.post("/login", (req, res) => {
  const parsed = loginBodySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: "Validation failed",
      details: parsed.error.flatten().fieldErrors,
    });
    return;
  }

  const userRecord = findUserByEmail(parsed.data.email);
  if (
    !userRecord ||
    !verifyPassword(parsed.data.password, userRecord.passwordHash)
  ) {
    res.status(401).json({ error: "Invalid email or password" });
    return;
  }

  const token = signSessionToken(
    userRecord.id,
    userRecord.email,
    randomUUID()
  );
  setSessionCookie(res, token);
  res.status(200).json({
    message: "Signed in successfully",
    user: sanitizeUser(userRecord),
    token,
    tokenType: "Bearer",
    expiresIn: SESSION_TTL_SECONDS,
  });
});

router.post("/logout", (req, res) => {
  const rawToken = extractRawToken(req);
  if (rawToken) {
    const payload = verifySessionToken(rawToken);
    if (payload) {
      revokeTokenJti(payload.jti, payload.exp);
    }
  }
  clearSessionCookie(res);
  res.status(200).json({ message: "Signed out successfully" });
});

router.get("/me", requireAuth, (req: AuthenticatedRequest, res) => {
  res.status(200).json({ user: req.user });
});

router.patch("/profile", requireAuth, (req: AuthenticatedRequest, res) => {
  const parsed = updateProfileSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: "Validation failed",
      details: parsed.error.flatten().fieldErrors,
    });
    return;
  }

  const updated = updateUserRecord(req.user!.id, parsed.data);
  if (!updated) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  res.status(200).json({
    message: "Profile updated",
    user: sanitizeUser(updated),
  });
});

router.post(
  "/change-password",
  requireAuth,
  (req: AuthenticatedRequest, res) => {
    const parsed = changePasswordSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: "Validation failed",
        details: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    const userRecord = findUserById(req.user!.id);
    if (
      !userRecord ||
      !verifyPassword(parsed.data.currentPassword, userRecord.passwordHash)
    ) {
      res.status(401).json({ error: "Current password is incorrect" });
      return;
    }

    updateUserRecord(userRecord.id, {
      passwordHash: hashPassword(parsed.data.newPassword),
    });

    res.status(200).json({ message: "Password updated successfully" });
  }
);

router.post("/reset-password", (req, res) => {
  const parsed = resetRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: "Validation failed",
      details: parsed.error.flatten().fieldErrors,
    });
    return;
  }

  const record = createPasswordResetToken(parsed.data.email);
  const includePreviewToken = ENV.NODE_ENV !== "production";

  res.status(200).json({
    message:
      "If an account exists for that email, a password reset token has been generated (valid for 15 minutes).",
    ...(includePreviewToken && record
      ? {
          resetToken: record.token,
          expiresAt: new Date(record.expiresAt).toISOString(),
        }
      : {}),
  });
});

router.post("/reset-password/confirm", (req, res) => {
  const parsed = confirmResetSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: "Validation failed",
      details: parsed.error.flatten().fieldErrors,
    });
    return;
  }

  const updated = consumePasswordResetToken(
    parsed.data.token,
    parsed.data.newPassword
  );
  if (!updated) {
    res
      .status(400)
      .json({ error: "Invalid or expired password reset token" });
    return;
  }

  res
    .status(200)
    .json({ message: "Password has been reset. You can now sign in." });
});

export default router;
