import { NextRequest, NextResponse } from "next/server";
import { readContacts, updateContact } from "@/lib/contacts";
import { sendEmailToContact } from "@/lib/email";

export async function POST(request: NextRequest) {
  const { id } = (await request.json()) as { id: number };

  if (!id) {
    return NextResponse.json({ error: "Contact id required" }, { status: 400 });
  }

  const contacts = readContacts();
  const contact = contacts.find((c) => c.id === id);

  if (!contact) {
    return NextResponse.json({ error: "Contact not found" }, { status: 404 });
  }

  if (contact.status === "sent") {
    return NextResponse.json({ error: "Already sent" }, { status: 400 });
  }

  if (contact.status === "skipped") {
    return NextResponse.json({ error: "Contact is skipped" }, { status: 400 });
  }

  try {
    const result = await sendEmailToContact(contact);
    const updated = updateContact(id, {
      status: "sent",
      sentAt: new Date().toISOString(),
      errorMessage: undefined,
    });

    return NextResponse.json({ contact: updated, ...result });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Send failed";
    const updated = updateContact(id, { status: "failed", errorMessage: message });
    return NextResponse.json({ error: message, contact: updated }, { status: 500 });
  }
}
