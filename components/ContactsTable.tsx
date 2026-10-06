"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatusBadge } from "@/components/ui/badge";
import type { Contact, ContactStatus } from "@/lib/types";
import { Eye, Send, SkipForward } from "lucide-react";
import { TemplatePreview } from "./TemplatePreview";
import type { EmailTemplate } from "@/lib/types";

interface ContactsTableProps {
  contacts: Contact[];
  template: EmailTemplate;
  onRefresh: () => void;
}

export function ContactsTable({ contacts, template, onRefresh }: ContactsTableProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<ContactStatus | "all">("all");
  const [previewContact, setPreviewContact] = useState<Contact | null>(null);
  const [sendingId, setSendingId] = useState<number | null>(null);

  const filtered = useMemo(() => {
    return contacts.filter((c) => {
      const q = search.toLowerCase();
      const matchesSearch =
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.company.toLowerCase().includes(q);
      const matchesStatus = statusFilter === "all" || c.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [contacts, search, statusFilter]);

  const sendOne = async (id: number) => {
    setSendingId(id);
    try {
      const res = await fetch("/api/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const data = await res.json();
      if (!res.ok) alert(data.error ?? "Send failed");
      onRefresh();
    } finally {
      setSendingId(null);
    }
  };

  const skipOne = async (id: number) => {
    await fetch("/api/contacts", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status: "skipped" }),
    });
    onRefresh();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <Input
          placeholder="Search name, email, company..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="sm:max-w-xs"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as ContactStatus | "all")}
          className="h-10 rounded-md border border-input bg-background px-3 text-sm"
        >
          <option value="all">All statuses</option>
          <option value="pending">Pending</option>
          <option value="sent">Sent</option>
          <option value="failed">Failed</option>
          <option value="skipped">Skipped</option>
        </select>
        <span className="text-sm text-muted-foreground self-center">
          {filtered.length} contacts
        </span>
      </div>

      <div className="rounded-xl border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 border-b">
              <tr>
                <th className="px-4 py-3 text-left font-medium">SNo</th>
                <th className="px-4 py-3 text-left font-medium">Name</th>
                <th className="px-4 py-3 text-left font-medium">Email</th>
                <th className="px-4 py-3 text-left font-medium">Title</th>
                <th className="px-4 py-3 text-left font-medium">Company</th>
                <th className="px-4 py-3 text-left font-medium">Status</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((contact) => (
                <tr key={contact.id} className="border-b hover:bg-muted/30">
                  <td className="px-4 py-3 text-muted-foreground">{contact.sno}</td>
                  <td className="px-4 py-3 font-medium">{contact.name}</td>
                  <td className="px-4 py-3 text-muted-foreground">{contact.email}</td>
                  <td className="px-4 py-3 max-w-[180px] truncate">{contact.title}</td>
                  <td className="px-4 py-3 max-w-[160px] truncate">{contact.company}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={contact.status} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        title="Preview"
                        onClick={() => setPreviewContact(contact)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      {contact.status === "pending" && (
                        <>
                          <Button
                            variant="ghost"
                            size="icon"
                            title="Send"
                            disabled={sendingId === contact.id}
                            onClick={() => sendOne(contact.id)}
                          >
                            <Send className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            title="Skip"
                            onClick={() => skipOne(contact.id)}
                          >
                            <SkipForward className="h-4 w-4" />
                          </Button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {previewContact && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="bg-background rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-semibold">Email Preview — {previewContact.name}</h3>
              <Button variant="outline" size="sm" onClick={() => setPreviewContact(null)}>
                Close
              </Button>
            </div>
            <TemplatePreview template={template} sampleContact={previewContact} />
          </div>
        </div>
      )}
    </div>
  );
}
