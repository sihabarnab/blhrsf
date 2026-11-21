import express, { Request, Response, NextFunction } from "express";
import crypto from "crypto";
import path from "path";
import { createServer as createViteServer } from "vite";

interface ScryptCredential {
  salt: string;
  hash: string;
}

// In-memory admin credential (used only when process.env.ADMIN_PASSCODE is not set)
let claimedCredential: ScryptCredential | null = null;
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString("hex");
const TOKEN_TTL_MS = 1000 * 60 * 60 * 24; // 24 hours

// Simple per-IP brute-force guard for admin login endpoints
const loginAttempts = new Map<string, { count: number; lockedUntil: number }>();

function hashWithSalt(passcode: string, saltHex: string): string {
  return crypto.scryptSync(passcode, saltHex, 64).toString("hex");
}

function timingSafeVerify(input: string, saltHex: string, expectedHashHex: string): boolean {
  const inputHashBuf = crypto.scryptSync(input, saltHex, 64);
  const expectedBuf = Buffer.from(expectedHashHex, "hex");
  if (inputHashBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(inputHashBuf, expectedBuf);
}

function verifyEnvPasscode(input: string, envPasscode: string): boolean {
  const staticSalt = "blhrsf-env-passcode-salt";
  const a = crypto.scryptSync(input, staticSalt, 64);
  const b = crypto.scryptSync(envPasscode, staticSalt, 64);
  return crypto.timingSafeEqual(a, b);
}

function signAdminToken(): string {
  const payload = {
    role: "executive_admin",
    iat: Date.now(),
    exp: Date.now() + TOKEN_TTL_MS,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const signature = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(encodedPayload)
    .digest("base64url");
  return `${encodedPayload}.${signature}`;
}

function verifyAdminToken(token: string): boolean {
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [encodedPayload, signature] = parts;
  const expectedSig = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(encodedPayload)
    .digest("base64url");
  const sigBuf = Buffer.from(signature, "utf8");
  const expBuf = Buffer.from(expectedSig, "utf8");
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return false;
  }
  try {
    const decoded = JSON.parse(Buffer.from(encodedPayload, "base64url").toString("utf8"));
    return Boolean(decoded?.role === "executive_admin" && typeof decoded?.exp === "number" && decoded.exp > Date.now());
  } catch {
    return false;
  }
}

function requireAdminBearer(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization || "";
  if (!authHeader.startsWith("Bearer ")) {
    res.status(401).json({ error: "অননুমোদিত অ্যাক্সেস। অনুগ্রহ করে অ্যাডমিন সেশন যাচাই করুন।" });
    return;
  }
  const token = authHeader.slice(7).trim();
  if (!verifyAdminToken(token)) {
    res.status(401).json({ error: "সেশনের মেয়াদ শেষ বা অবৈধ টোকেন।" });
    return;
  }
  next();
}

function getClientIp(req: Request): string {
  return req.ip || req.socket.remoteAddress || "unknown";
}

function checkRateLimit(ip: string): { allowed: boolean; retryAfterSec?: number } {
  const record = loginAttempts.get(ip);
  if (!record) return { allowed: true };
  if (record.lockedUntil > Date.now()) {
    return { allowed: false, retryAfterSec: Math.ceil((record.lockedUntil - Date.now()) / 1000) };
  }
  if (record.lockedUntil > 0 && record.lockedUntil <= Date.now()) {
    loginAttempts.delete(ip);
  }
  return { allowed: true };
}

function recordFailedAttempt(ip: string) {
  const current = loginAttempts.get(ip) || { count: 0, lockedUntil: 0 };
  const nextCount = current.count + 1;
  loginAttempts.set(ip, {
    count: nextCount,
    lockedUntil: nextCount >= 5 ? Date.now() + 60_000 : 0,
  });
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: "256kb" }));
  app.use(express.urlencoded({ extended: true }));

  // Health check endpoint for Cloud Run and container liveness probes
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", uptime: process.uptime() });
  });

  // Admin portal passcode status (never returns any secrets)
  app.get("/api/admin/status", (_req, res) => {
    const hasEnvPasscode = Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0);
    const hasClaimed = Boolean(claimedCredential);
    res.json({
      mode: "express",
      configured: hasEnvPasscode || hasClaimed,
      claimed: hasClaimed,
      source: hasEnvPasscode ? "env" : hasClaimed ? "claimed" : "unclaimed",
    });
  });

  // One-time first-run passcode claim when ADMIN_PASSCODE env var is not configured
  app.post("/api/admin/claim", (req, res) => {
    const hasEnvPasscode = Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0);
    if (hasEnvPasscode || claimedCredential) {
      res.status(409).json({
        error: "অ্যাডমিন পাসকোড ইতিমধ্যেই নির্ধারিত আছে। অনুগ্রহ করে পাসকোড দিয়ে লগইন করুন।",
      });
      return;
    }

    const passcode = typeof req.body?.passcode === "string" ? req.body.passcode.trim() : "";
    if (passcode.length < 8 || passcode.length > 128) {
      res.status(400).json({
        error: "নিরাপত্তার স্বার্থে পাসকোড কমপক্ষে ৮ অক্ষরের হতে হবে।",
      });
      return;
    }

    const salt = crypto.randomBytes(16).toString("hex");
    claimedCredential = {
      salt,
      hash: hashWithSalt(passcode, salt),
    };

    const token = signAdminToken();
    res.status(201).json({
      authorized: true,
      token,
      expiresIn: TOKEN_TTL_MS,
    });
  });

  // Timing-safe passcode verification issuing an HMAC-signed Bearer token
  app.post("/api/admin/login", (req, res) => {
    const ip = getClientIp(req);
    const rateCheck = checkRateLimit(ip);
    if (!rateCheck.allowed) {
      res.status(429).json({
        error: `অনেকবার ভুল প্রচেষ্টা হয়েছে। ${rateCheck.retryAfterSec} সেকেন্ড পর আবার চেষ্টা করুন।`,
      });
      return;
    }

    const passcode = typeof req.body?.passcode === "string" ? req.body.passcode.trim() : "";
    if (!passcode) {
      res.status(400).json({ error: "অনুগ্রহ করে গোপন পাসকোড প্রদান করুন।" });
      return;
    }

    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    if (!envPasscode && !claimedCredential) {
      res.status(409).json({
        error: "কোনো অ্যাডমিন পাসকোড সেট করা হয়নি। প্রথমে নতুন পাসকোড সেট করুন।",
        unclaimed: true,
      });
      return;
    }

    let valid = false;
    if (envPasscode && verifyEnvPasscode(passcode, envPasscode)) {
      valid = true;
    } else if (claimedCredential && timingSafeVerify(passcode, claimedCredential.salt, claimedCredential.hash)) {
      valid = true;
    }

    if (!valid) {
      recordFailedAttempt(ip);
      res.status(401).json({
        authorized: false,
        error: "গোপন পাসকোডটি সঠিক নয়। অনুগ্রহ করে সঠিক পাসকোড দিয়ে চেষ্টা করুন।",
      });
      return;
    }

    loginAttempts.delete(ip);
    const token = signAdminToken();
    res.json({
      authorized: true,
      token,
      expiresIn: TOKEN_TTL_MS,
    });
  });

  // Verify existing Bearer token
  app.post("/api/admin/verify", requireAdminBearer, (_req, res) => {
    res.json({ valid: true });
  });

  // Update in-memory claimed passcode (blocked if controlled by ADMIN_PASSCODE env var)
  app.post("/api/admin/change-passcode", requireAdminBearer, (req, res) => {
    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    if (envPasscode) {
      res.status(400).json({
        error: "ADMIN_PASSCODE এনভায়রনমেন্ট ভেরিয়েবল দ্বারা নিয়ন্ত্রিত। সার্ভার এনভায়রনমেন্ট থেকে পরিবর্তন করুন।",
      });
      return;
    }

    const newPasscode = typeof req.body?.newPasscode === "string" ? req.body.newPasscode.trim() : "";
    if (newPasscode.length < 8 || newPasscode.length > 128) {
      res.status(400).json({ error: "নতুন পাসকোড কমপক্ষে ৮ অক্ষরের হতে হবে।" });
      return;
    }

    const salt = crypto.randomBytes(16).toString("hex");
    claimedCredential = {
      salt,
      hash: hashWithSalt(newPasscode, salt),
    };
    const token = signAdminToken();
    res.json({ updated: true, token });
  });

  // Return JSON 404 for unknown API endpoints
  app.all("/api/*", (_req, res) => {
    res.status(404).json({ error: "API endpoint not found" });
  });

  // Vite middleware for development, static assets for production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true, host: "0.0.0.0", port: PORT },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
