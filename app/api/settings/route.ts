import { NextRequest, NextResponse } from "next/server";
import { sendTestEmail } from "@/lib/email";
import { readSettings, resumeExists, writeSettings } from "@/lib/settings";

export async function GET() {
  const settings = readSettings();
  return NextResponse.json({
    gmailUser: settings.gmailUser,
    hasPassword: Boolean(settings.gmailAppPassword),
    resumeExists: resumeExists(),
    resumePath: "public/resume.pdf",
  });
}

export async function PUT(request: NextRequest) {
  const body = await request.json();
  const { gmailUser, gmailAppPassword } = body as {
    gmailUser?: string;
    gmailAppPassword?: string;
  };

  const updates: { gmailUser?: string; gmailAppPassword?: string } = {};
  if (gmailUser !== undefined) updates.gmailUser = gmailUser;
  if (gmailAppPassword !== undefined && gmailAppPassword !== "")
    updates.gmailAppPassword = gmailAppPassword;

  writeSettings(updates);
  return NextResponse.json({ success: true });
}

export async function POST(request: NextRequest) {
  const { action, testEmail, firstName } = (await request.json()) as {
    action: "test";
    testEmail?: string;
    firstName?: string;
  };

  if (action === "test") {
    const { gmailUser } = readSettings();
    const to = testEmail || gmailUser;

    if (!to) {
      return NextResponse.json({ error: "No email address configured" }, { status: 400 });
    }

    try {
      await sendTestEmail(to, firstName?.trim() || "Tanishiq");
      return NextResponse.json({
        success: true,
        message: `Full template test email sent to ${to} (with resume if attached)`,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Test failed";
      return NextResponse.json({ error: message }, { status: 500 });
    }
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
