import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { logEvent } from "@/lib/db";
import crypto from "crypto";

// ---------------------------------------------------------------------------
// ADMIN LOGIN
//
// Single-admin setup for this stage: the password lives in an environment
// variable (ADMIN_PASSWORD), never in the code. On success, a signed,
// short-lived session token is issued as an HTTP-only cookie.
//
// Try-limit: 5 failed attempts per 15 minutes per IP, then locked out.
// This is what stops a brute-force password-guessing attack.
// ---------------------------------------------------------------------------

const MAX_LOGIN_ATTEMPTS = 5;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const SESSION_MAX_AGE_SECONDS = 30 * 60; // 30 minutes, matches the architecture doc

function getSessionSecret() {
  const secret = process.env.SESSION_SECRET;
  if (!secret) throw new Error("SESSION_SECRET is not set");
  return secret;
}

function signToken(payload: string) {
  const hmac = crypto.createHmac("sha256", getSessionSecret());
  hmac.update(payload);
  return `${payload}.${hmac.digest("hex")}`;
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req.headers);

  const rl = checkRateLimit(`admin_login:${ip}`, MAX_LOGIN_ATTEMPTS, LOGIN_WINDOW_MS);
  if (!rl.allowed) {
    logEvent(ip, "admin_login_locked_out");
    return NextResponse.json(
      { error: "Too many failed attempts. Try again in 15 minutes." },
      { status: 429 }
    );
  }

  const { password } = await req.json().catch(() => ({ password: "" }));
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminPassword) {
    return NextResponse.json({ error: "Admin login is not configured." }, { status: 500 });
  }

  // Constant-time comparison to avoid leaking timing information
  const providedBuf = Buffer.from(password ?? "");
  const expectedBuf = Buffer.from(adminPassword);
  const isValid =
    providedBuf.length === expectedBuf.length &&
    crypto.timingSafeEqual(providedBuf, expectedBuf);

  if (!isValid) {
    logEvent(ip, "admin_login_failed");
    return NextResponse.json({ error: "Incorrect password." }, { status: 401 });
  }

  logEvent(ip, "admin_login_success");

  const expiresAt = Date.now() + SESSION_MAX_AGE_SECONDS * 1000;
  const token = signToken(`admin:${expiresAt}`);

  const res = NextResponse.json({ success: true });
  res.cookies.set("admin_session", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: SESSION_MAX_AGE_SECONDS,
    path: "/",
  });
  return res;
}
