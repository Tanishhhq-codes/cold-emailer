import { NextRequest, NextResponse } from "next/server";
import { addContact, getContactStats, readContacts, updateContact } from "@/lib/contacts";
import type { ContactStatus } from "@/lib/types";

export async function GET() {
  const contacts = readContacts();
  const stats = getContactStats(contacts);
  return NextResponse.json({ contacts, stats });
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { name, email, title, company } = body as {
    name?: string;
    email?: string;
    title?: string;
    company?: string;
  };

  if (!name?.trim() || !email?.trim()) {
    return NextResponse.json(
      { error: "Name and email are required" },
      { status: 400 }
    );
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email.trim())) {
    return NextResponse.json({ error: "Invalid email address" }, { status: 400 });
  }

  try {
    const contact = addContact({ name, email, title, company });
    return NextResponse.json({ contact }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to add contact";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function PATCH(request: NextRequest) {
  const body = await request.json();
  const { id, status, errorMessage } = body as {
    id: number;
    status?: ContactStatus;
    errorMessage?: string;
  };

  if (!id) {
    return NextResponse.json({ error: "Contact id required" }, { status: 400 });
  }

  const updates: Record<string, unknown> = {};
  if (status) updates.status = status;
  if (errorMessage !== undefined) updates.errorMessage = errorMessage;
  if (status === "sent") updates.sentAt = new Date().toISOString();

  const updated = updateContact(id, updates);
  if (!updated) {
    return NextResponse.json({ error: "Contact not found" }, { status: 404 });
  }

  return NextResponse.json({ contact: updated });
}
