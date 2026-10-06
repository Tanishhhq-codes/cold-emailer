import fs from "fs";
import { CONTACTS_PATH } from "./paths";
import type { Contact, ContactStats } from "./types";

export function readContacts(): Contact[] {
  if (!fs.existsSync(CONTACTS_PATH)) return [];
  const raw = fs.readFileSync(CONTACTS_PATH, "utf-8");
  return JSON.parse(raw) as Contact[];
}

export function writeContacts(contacts: Contact[]): void {
  fs.writeFileSync(CONTACTS_PATH, JSON.stringify(contacts, null, 2), "utf-8");
}

export function getContactStats(contacts: Contact[]): ContactStats {
  return {
    total: contacts.length,
    pending: contacts.filter((c) => c.status === "pending").length,
    sent: contacts.filter((c) => c.status === "sent").length,
    failed: contacts.filter((c) => c.status === "failed").length,
    skipped: contacts.filter((c) => c.status === "skipped").length,
  };
}

export function updateContact(
  id: number,
  updates: Partial<Contact>
): Contact | null {
  const contacts = readContacts();
  const index = contacts.findIndex((c) => c.id === id);
  if (index === -1) return null;
  contacts[index] = { ...contacts[index], ...updates };
  writeContacts(contacts);
  return contacts[index];
}

export function addContact(input: {
  name: string;
  email: string;
  title?: string;
  company?: string;
}): Contact {
  const contacts = readContacts();
  const maxId = contacts.reduce((max, c) => Math.max(max, c.id), 0);
  const nextId = maxId + 1;
  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();

  if (contacts.some((c) => c.email === email)) {
    throw new Error("A contact with this email already exists");
  }

  const contact: Contact = {
    id: nextId,
    sno: nextId,
    name,
    firstName: name.split(" ")[0],
    email,
    title: input.title?.trim() || "Contact",
    company: input.company?.trim() || "",
    status: "pending",
  };

  contacts.push(contact);
  writeContacts(contacts);
  return contact;
}
