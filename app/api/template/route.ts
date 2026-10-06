import { NextRequest, NextResponse } from "next/server";
import { readTemplate, writeTemplate } from "@/lib/template";
import type { EmailTemplate } from "@/lib/types";

export async function GET() {
  return NextResponse.json(readTemplate());
}

export async function PUT(request: NextRequest) {
  const body = (await request.json()) as EmailTemplate;

  if (!body.subject?.trim() || !body.body?.trim()) {
    return NextResponse.json(
      { error: "Subject and body are required" },
      { status: 400 }
    );
  }

  writeTemplate(body);
  return NextResponse.json(body);
}
