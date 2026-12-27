import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
import { hashPassword } from "./password.js";

export type DeliveryZone = "paignton_3mi" | "torquay";

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: "customer";
  defaultAddress: string;
  defaultPostcode: string;
  deliveryZone: DeliveryZone;
  dietaryPreferences: string[];
}

export interface StoredUserRecord extends UserAccount {
  passwordHash: string;
  createdAt: string;
  updatedAt: string;
}

export interface PasswordResetRecord {
  token: string;
  userId: string;
  email: string;
  expiresAt: number;
  used: boolean;
}

interface AuthDatabase {
  users: StoredUserRecord[];
  resetTokens: PasswordResetRecord[];
  revokedJtis: { jti: string; exp: number }[];
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_DIR = path.resolve(__dirname, "../../data");
const DB_PATH = path.join(DB_DIR, "auth-db.json");

export function inferZoneFromPostcode(postcode: string): DeliveryZone | null {
  const clean = postcode.trim().toUpperCase();
  if (
    clean.startsWith("TQ3") ||
    clean.startsWith("TQ4") ||
    clean.startsWith("TQ5")
  ) {
    return "paignton_3mi";
  }
  if (clean.startsWith("TQ1") || clean.startsWith("TQ2")) {
    return "torquay";
  }
  return null;
}

function createInitialSeed(): AuthDatabase {
  const now = new Date().toISOString();
  return {
    users: [
      {
        id: "usr-cust-1",
        name: "Oliver Bennett",
        email: "oliver@example.com",
        phone: "07700 900123",
        role: "customer",
        defaultAddress: "8 Manor Road, Preston, Paignton",
        defaultPostcode: "TQ3 2HT",
        deliveryZone: "paignton_3mi",
        dietaryPreferences: ["Medium Spice"],
        passwordHash: hashPassword("Tandoori123!"),
        createdAt: now,
        updatedAt: now,
      },
      {
        id: "usr-cust-2",
        name: "Sophie Trembath",
        email: "sophie@example.com",
        phone: "07712 458921",
        role: "customer",
        defaultAddress: "14 Marine Drive, Preston, Paignton",
        defaultPostcode: "TQ3 2NS",
        deliveryZone: "paignton_3mi",
        dietaryPreferences: ["Mild Spice"],
        passwordHash: hashPassword("Paignton123!"),
        createdAt: now,
        updatedAt: now,
      },
      {
        id: "usr-cust-3",
        name: "Claire Harris",
        email: "claire@example.com",
        phone: "07901 334872",
        role: "customer",
        defaultAddress: "42 Belgrave Road, Torquay",
        defaultPostcode: "TQ2 5HS",
        deliveryZone: "torquay",
        dietaryPreferences: [],
        passwordHash: hashPassword("Torquay123!"),
        createdAt: now,
        updatedAt: now,
      },
    ],
    resetTokens: [],
    revokedJtis: [],
  };
}

function readDb(): AuthDatabase {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const initial = createInitialSeed();
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), "utf8");
    return initial;
  }
  try {
    const raw = fs.readFileSync(DB_PATH, "utf8");
    const parsed = JSON.parse(raw) as AuthDatabase;
    if (!Array.isArray(parsed.users)) {
      throw new Error("Invalid auth DB");
    }
    return {
      users: parsed.users,
      resetTokens: Array.isArray(parsed.resetTokens) ? parsed.resetTokens : [],
      revokedJtis: Array.isArray(parsed.revokedJtis) ? parsed.revokedJtis : [],
    };
  } catch {
    const fresh = createInitialSeed();
    fs.writeFileSync(DB_PATH, JSON.stringify(fresh, null, 2), "utf8");
    return fresh;
  }
}

function writeDb(db: AuthDatabase): void {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }
  const nowSec = Math.floor(Date.now() / 1000);
  db.revokedJtis = db.revokedJtis.filter((r) => r.exp > nowSec);
  const tmpPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), "utf8");
  fs.renameSync(tmpPath, DB_PATH);
}

export function sanitizeUser(record: StoredUserRecord): UserAccount {
  return {
    id: record.id,
    name: record.name,
    email: record.email,
    phone: record.phone,
    role: record.role,
    defaultAddress: record.defaultAddress,
    defaultPostcode: record.defaultPostcode,
    deliveryZone: record.deliveryZone,
    dietaryPreferences: record.dietaryPreferences,
  };
}

export function findUserByEmail(email: string): StoredUserRecord | null {
  const db = readDb();
  const normalized = email.trim().toLowerCase();
  return db.users.find((u) => u.email.toLowerCase() === normalized) ?? null;
}

export function findUserById(id: string): StoredUserRecord | null {
  const db = readDb();
  return db.users.find((u) => u.id === id) ?? null;
}

export function createUser(input: {
  name: string;
  email: string;
  phone: string;
  postcode: string;
  defaultAddress?: string;
  password: string;
}): StoredUserRecord {
  const db = readDb();
  const normalizedEmail = input.email.trim().toLowerCase();
  if (db.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
    throw new Error("EMAIL_EXISTS");
  }

  const upperPostcode = input.postcode.trim().toUpperCase();
  const zone: DeliveryZone =
    inferZoneFromPostcode(upperPostcode) ?? "paignton_3mi";
  const now = new Date().toISOString();

  const newUser: StoredUserRecord = {
    id: `usr-${randomUUID()}`,
    name: input.name.trim(),
    email: normalizedEmail,
    phone: input.phone.trim(),
    role: "customer",
    defaultAddress: input.defaultAddress?.trim() || "Preston, Paignton",
    defaultPostcode: upperPostcode,
    deliveryZone: zone,
    dietaryPreferences: [],
    passwordHash: hashPassword(input.password),
    createdAt: now,
    updatedAt: now,
  };

  db.users.push(newUser);
  writeDb(db);
  return newUser;
}

export function updateUserRecord(
  userId: string,
  patch: Partial<{
    name: string;
    phone: string;
    defaultAddress: string;
    defaultPostcode: string;
    deliveryZone: DeliveryZone;
    dietaryPreferences: string[];
    passwordHash: string;
  }>
): StoredUserRecord | null {
  const db = readDb();
  const idx = db.users.findIndex((u) => u.id === userId);
  if (idx === -1) return null;

  const current = db.users[idx];
  const updatedPostcode = patch.defaultPostcode
    ? patch.defaultPostcode.trim().toUpperCase()
    : current.defaultPostcode;
  const inferredZone = patch.defaultPostcode
    ? inferZoneFromPostcode(updatedPostcode) ?? current.deliveryZone
    : patch.deliveryZone ?? current.deliveryZone;

  const updated: StoredUserRecord = {
    ...current,
    ...patch,
    defaultPostcode: updatedPostcode,
    deliveryZone: inferredZone,
    updatedAt: new Date().toISOString(),
  };

  db.users[idx] = updated;
  writeDb(db);
  return updated;
}

export function createPasswordResetToken(
  email: string
): PasswordResetRecord | null {
  const db = readDb();
  const normalized = email.trim().toLowerCase();
  const user = db.users.find((u) => u.email.toLowerCase() === normalized);
  if (!user) return null;

  const token = `rst-${randomUUID().replace(/-/g, "").slice(0, 20)}`;
  const record: PasswordResetRecord = {
    token,
    userId: user.id,
    email: user.email,
    expiresAt: Date.now() + 1000 * 60 * 15,
    used: false,
  };

  db.resetTokens = db.resetTokens.filter(
    (t) => !t.used && t.expiresAt > Date.now() && t.userId !== user.id
  );
  db.resetTokens.push(record);
  writeDb(db);
  return record;
}

export function consumePasswordResetToken(
  token: string,
  newPassword: string
): boolean {
  const db = readDb();
  const reset = db.resetTokens.find(
    (t) => t.token === token.trim() && !t.used && t.expiresAt > Date.now()
  );
  if (!reset) return false;

  const userIdx = db.users.findIndex((u) => u.id === reset.userId);
  if (userIdx === -1) return false;

  db.users[userIdx] = {
    ...db.users[userIdx],
    passwordHash: hashPassword(newPassword),
    updatedAt: new Date().toISOString(),
  };
  reset.used = true;
  writeDb(db);
  return true;
}

export function revokeTokenJti(jti: string, exp: number): void {
  const db = readDb();
  if (!db.revokedJtis.some((r) => r.jti === jti)) {
    db.revokedJtis.push({ jti, exp });
    writeDb(db);
  }
}

export function isTokenJtiRevoked(jti: string): boolean {
  const db = readDb();
  return db.revokedJtis.some((r) => r.jti === jti);
}
