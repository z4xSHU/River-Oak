import { NextRequest, NextResponse } from "next/server";
import { verifySession } from "@/lib/session";
import { listApplications, listRecentLogs } from "@/lib/db";

export async function GET(req: NextRequest) {
  if (!verifySession(req)) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  return NextResponse.json({
    applications: listApplications(),
    logs: listRecentLogs(30),
  });
}
