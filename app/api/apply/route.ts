import { NextRequest, NextResponse } from "next/server";
import { applicationSchema } from "@/lib/validation";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { insertApplication, logEvent, getRecentSubmissionCount } from "@/lib/db";
import { notifyFounderOfNewApplication, confirmApplicationToApplicant } from "@/lib/email";

// Defense-in-depth limits (see architecture blueprint, Part 4 — Defense 1)
const MAX_SUBMISSIONS_PER_HOUR = 3;
const HOUR_MS = 60 * 60 * 1000;

const MAX_REQUESTS_PER_WINDOW = 10; // covers retries/validation errors, not just successes
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes

export async function POST(req: NextRequest) {
  const ip = getClientIp(req.headers);

  // ---- 1. General rate limit — blocks brute-force / scripted flooding ----
  const rl = checkRateLimit(`apply:${ip}`, MAX_REQUESTS_PER_WINDOW, WINDOW_MS);
  if (!rl.allowed) {
    logEvent(ip, "apply_rate_limited");
    return NextResponse.json(
      { error: "Too many requests. Please try again later." },
      { status: 429 }
    );
  }

  // ---- 2. Parse body safely ----
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    logEvent(ip, "apply_malformed_body");
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // ---- 3. Honeypot + schema validation (never trust client-side checks) ----
  const parsed = applicationSchema.safeParse(body);
  if (!parsed.success) {
    logEvent(ip, "apply_validation_failed", JSON.stringify(parsed.error.flatten().fieldErrors));
    return NextResponse.json(
      { error: "Please check your form and try again.", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  // Honeypot field was filled — silently pretend success so the bot doesn't adapt
  if (parsed.data.website && parsed.data.website.length > 0) {
    logEvent(ip, "apply_honeypot_triggered");
    return NextResponse.json({ success: true });
  }

  // ---- 4. Business-level submission cap (separate from raw request rate limit) ----
  const recentSubmissions = getRecentSubmissionCount(ip, HOUR_MS);
  if (recentSubmissions >= MAX_SUBMISSIONS_PER_HOUR) {
    logEvent(ip, "apply_submission_cap_reached");
    return NextResponse.json(
      { error: "You've reached the submission limit. Please try again later." },
      { status: 429 }
    );
  }

  // ---- 5. Persist to database ----
  const { businessName, annualRevenue, yearsOperating, primaryChallenge, successVision, priorAdvisors, contactEmail } =
    parsed.data;

  const id = insertApplication({
    businessName,
    annualRevenue,
    yearsOperating,
    primaryChallenge,
    successVision,
    priorAdvisors,
    contactEmail,
    ipAddress: ip,
  });

  logEvent(ip, "apply_submitted", id);

  // ---- 6. Notifications (never block the response on email failures) ----
  try {
    await notifyFounderOfNewApplication({ businessName, annualRevenue, yearsOperating, primaryChallenge, contactEmail });
    await confirmApplicationToApplicant(contactEmail, businessName);
  } catch (err) {
    console.error("Email send failed (application was still saved):", err);
  }

  return NextResponse.json({ success: true });
}
