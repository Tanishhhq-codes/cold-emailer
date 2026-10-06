"use client";

import { useCallback, useEffect, useState } from "react";
import { AddContactForm } from "@/components/AddContactForm";
import { ContactsTable } from "@/components/ContactsTable";
import type { Contact, EmailTemplate } from "@/lib/types";

export default function ContactsPage() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [template, setTemplate] = useState<EmailTemplate>({ subject: "", body: "" });
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    const [contactsRes, templateRes] = await Promise.all([
      fetch("/api/contacts"),
      fetch("/api/template"),
    ]);
    const contactsData = await contactsRes.json();
    const templateData = await templateRes.json();
    setContacts(contactsData.contacts);
    setTemplate(templateData);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (loading) {
    return (
      <div className="p-8">
        <p className="text-muted-foreground">Loading contacts...</p>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Contacts</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {contacts.length} contacts — from PDF or added manually
          </p>
        </div>
        <AddContactForm onAdded={fetchData} />
      </div>
      <ContactsTable contacts={contacts} template={template} onRefresh={fetchData} />
    </div>
  );
}
